import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const V=()=>new T.Vector3();
const clamp=T.MathUtils.clamp;
const smooth=(v,lo,hi)=>T.MathUtils.smoothstep(v,lo,hi);

// The working area is the two locks, the south walk and the waterfall.
// Keep the inspection point inside it. A zoomed-out view needs a smaller
// travel envelope so an off-centre scroll cannot pass the mountain ring.
// Sample the static Blender canopies once. Two short sweeps extend the
// height envelope past the boughs so the camera climbs before hitting them.
// No scene raycast, visibility toggles or per-frame traversal.
export function canopy(world){
  const width=241,half=(width-1)/2,step=.5;
  const map=new Float32Array(width*width);
  const at=V();
  world.updateMatrixWorld(true);
  for(const name of ['The valley','Autumn garden','River walls']){
    const root=world.getObjectByName(name);
    for(const mesh of root?.children||[]){
      if(!mesh.isMesh)continue;
      const {position:p,properties:m}=mesh.geometry.attributes;
      for(let i=0;i<p.count;i++){
        const kind=m.getX(i);
        if(kind!==2&&kind!==13)continue;
        at.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
        if(at.z<1.42)continue;
        const x=half+Math.round(at.x/step),y=half+Math.round(at.y/step);
        if(x<=0||y<=0||x>=width-1||y>=width-1)continue;
        const j=x+width*y;
        map[j]=Math.max(map[j],at.z+(kind===13?2:1.17));
      }
    }
  }
  for(const d of [1,-1]){
    for(let row=1;row<width-1;row++){
      const y=d>0?row:width-row-1;
      for(let col=1;col<width-1;col++){
        const i=(d>0?col:width-col-1)+width*y;
        const a=i-d*width;
        map[i]=Math.max(map[i],map[i-d]-.61,map[a]-.61,map[a-1]-.86,map[a+1]-.86);
      }
    }
  }
  return (x,y)=>{
    const a=clamp(x/step+half,0,width-1.001),b=clamp(y/step+half,0,width-1.001);
    const i=Math.floor(a),j=Math.floor(b),k=i+j*width;
    return T.MathUtils.lerp(T.MathUtils.lerp(map[k],map[k+1],a-i),
      T.MathUtils.lerp(map[k+width],map[k+width+1],a-i),b-j);
  };
}
const cameraShift=V();
export class VillageOrbit extends OrbitControls {
  // Move on the ground plane even when the target is on the waterline.
  // A close-up also has some screen-space lift for inspecting tall props.
  _panUp(distance,matrix){
    super._panUp(distance,matrix);
    const close=1-smooth(this.getDistance(),4,15);
    this._panOffset.z+=distance*close*matrix.elements[6]*.81;
  }
  update(dt){
    const range=this.getDistance(),wide=smooth(range,8,33);
    const overview=T.MathUtils.degToRad(66+6*smooth(this.target.z,0,3));
    this.maxPolarAngle=T.MathUtils.lerp(1.51,overview,wide);
    const changed=super.update(dt);
    const eye=this.object.position,p=this.target,r=this.getDistance();
    const aerial=smooth(r,18,38);
    cameraShift.set(
      clamp(p.x,-21.6+13*aerial,21.6-13*aerial)-p.x,
      clamp(p.y,-23.9+10*aerial,11.8-7*aerial)-p.y,
      Math.max(-p.z,.45-eye.z,Math.min(0,13.5-5*aerial-p.z))
    );
    if(cameraShift.lengthSq()>1e-16){
      // Clear only outward inertia. An immediate reversal at the shore
      // must move the camera on the very first drag event.
      for(const k of ['x','y','z'])if(this._panOffset[k]*cameraShift[k]<0)this._panOffset[k]=0;
      p.add(cameraShift);
      eye.add(cameraShift);
      this.object.updateMatrixWorld();
    }
    if(this.manual&&this.ceiling&&r>5){
      // Follow the orbit arc over a nearby tree instead of sliding the
      // subject away or leaving enough residual tilt to fight the mouse.
      const dx=eye.x-p.x,dy=eye.y-p.y,run=Math.hypot(dx,dy);
      const weight=smooth(r,5,11);
      let h=eye.z-p.z;
      for(let i=0;i<6&&run>1e-5;i++){
        const low=(this.ceiling(eye.x,eye.y)-p.z)*weight;
        if(low<=h+.001)break;
        h=Math.min(r*.972,low);
        const span=Math.sqrt(r*r-h*h)/run;
        eye.set(p.x+dx*span,p.y+dy*span,p.z+h);
        this._sphericalDelta.phi=Math.min(0,this._sphericalDelta.phi);
      }
      if(Math.abs(eye.z-p.z-r*Math.cos(this._spherical.phi))>.0001){
        this.object.lookAt(p);
        this.object.updateMatrixWorld();
      }
    }
    if(this._spherical.phi>=this.maxPolarAngle-1e-7&&this._sphericalDelta.phi>0)this._sphericalDelta.phi=0;
    return changed;
  }
}

// Keep the vertical picture when a monitor gets wider. At a workbench we
// gradually open the lens to keep the tools, hands and work in the same frame.
export function angleFor(distance,aspect,degrees=35){
  const narrow=Math.atan(clamp(.532/aspect,.315,.364))*360/Math.PI-34.968;
  const wide=smooth(aspect,1.89,3.45);
  return clamp(degrees+narrow+1.75*wide+(5.8+wide*2.6)*(1-smooth(distance,5.5,31)),20,68);
}

// The visible depth already knows about the surfaces actually drawn, including
// water, animated vertices and occlusion. A one-pixel pass avoids a CPU mesh
// intersection over the town. Store linear depth in three bytes, read async.
export function depthProbe(renderer,cam,target){
  const pixel=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uv={value:new T.Vector2()};
  const mat=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,blending:T.NoBlending,
    uniforms:{image:{value:target.depthTexture},labels:{value:target.texture},uvAt:uv,near:{value:cam.near},far:{value:cam.far}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D image,labels;uniform vec2 uvAt;uniform float near,far;
      void main(){
        float depth=textureLod(image,uvAt,0.).x;
        float linearZ=near*far/(far-depth*(far-near));
        float code=floor(min(linearZ,far)*65536.+.5);
        vec3 rgb=mod(floor(code/vec3(65536.,256.,1.)),256.);
        gl_FragColor=vec4(rgb/255.,textureLod(labels,uvAt,0.).a);
      }`
  });
  const scene=new T.Scene(),camera=new T.Camera();
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);plane.frustumCulled=false;scene.add(plane);
  return async (x,y)=>{
    uv.value.set(x/innerWidth,1-y/innerHeight);
    const previous=renderer.getRenderTarget();
    renderer.setRenderTarget(pixel);
    renderer.render(scene,camera);renderer.setRenderTarget(previous);
    const bytes=new Uint8Array(4);
    await renderer.readRenderTargetPixelsAsync(pixel,0,0,1,1,bytes);
    return {z:bytes[0]+bytes[1]/256+bytes[2]/65536,tech:bytes[3]};
  };
}

export function navigation({renderer,cam,orbit,target,lensAngle,quiet,onWheel,onPoint,onAnchor,mark}){
  const canvas=renderer.domElement,readDepth=depthProbe(renderer,cam,target);
  let id=0,slide=null,loading=false,accum=0,now=0,stamp=0;
  const cancel=()=>{id++;slide=null;loading=false;accum=0;now=0};
  function anchor(x,y){
    const dir=cam.getWorldDirection(V());
    const across=V().setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar((2*x/innerWidth-1)*cam.aspect);
    across.addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,1),1-2*y/innerHeight);
    const ray=dir.clone().addScaledVector(across,Math.tan(cam.fov*Math.PI/360));
    const origin=cam.position.clone(),home=orbit.target.clone(),prior=origin.distanceTo(home);
    return readDepth(x,y).then(({z,tech})=>{
      let point=origin.clone().addScaledVector(ray,z);
      const seen=z>cam.near&&z<cam.far-.4&&Math.abs(point.x)<37&&Math.abs(point.y)<33&&point.z>=-.025&&point.z<22;
      // A depth sample on the river can round just below its surface.
      if(seen)point.z=Math.max(0,point.z);
      else{
        z=prior;point.copy(origin).addScaledVector(ray,z);
        // Scrolling the sky should stay on the town instead of entering a ridge.
        if(point.length()>32||point.z<0||point.z>14){point.copy(orbit.target);across.set(0,0,0)}
      }
      return {dir,across,point,z,seen,tech,prior,x,y,home};
    });
  }
  const eye=V(),aim=V();
  function tick(time){
    if(!slide||slide.end===slide.scale)return;
    const a=slide,dt=Math.min(.09,Math.max(.001,(time-(now||time-16))*.001));now=time;
    const mix=quiet.matches?1:1-Math.exp(-dt*21);
    a.scale+=(a.end-a.scale)*mix;
    if(Math.abs(a.end-a.scale)<.00022)a.scale=a.end;
    const r=a.z*a.scale;
    const fraction=clamp((1-a.scale)*3.6,0,1);
    // Blend from the old focus plane to the actual visible surface at the
    // cursor, keeping a wide scene stable on the first small wheel movement.
    const radius=clamp(a.scale*(a.prior+(a.z-a.prior)*fraction),orbit.minDistance,orbit.maxDistance);
    const fov=lensAngle(radius);
    const half=Math.tan(fov*Math.PI/360);
    const lock=Math.pow(clamp(a.scale,.02,1),.19+.251*clamp((a.y/innerHeight-.5)*4,0,1));
    eye.copy(a.point).addScaledVector(a.dir,-r).addScaledVector(a.across,-r*half*lock);
    aim.copy(eye).addScaledVector(a.dir,radius);
    if(a.scale>1){
      // Retreat along the lens, not along a depth sample on a remote
      // ridge. The latter could translate the target past the entire town.
      aim.copy(a.home);
      eye.copy(aim).addScaledVector(a.dir,-radius);
    }
    orbit.target.copy(aim);cam.position.copy(eye);mark();
    if(a.scale===a.end)now=0;
  }
  function request(delta){
    const a=slide;
    const lo=Math.max(orbit.minDistance/Math.max(a.z,.001),.014);
    const hi=orbit.maxDistance/a.prior;
    // Wide screens need finer steps at arm's length. A normal wheel gesture
    // from the whale camera keeps the rider and the flukes together, with
    // the same maximum magnification still available on the next gestures.
    const near=1-smooth(Math.min(a.prior,a.z),6.4,15.7);
    const gain=.00104*(1-.426*near*smooth(cam.aspect,1.913,3.48));
    const next=clamp(a.end*Math.exp(delta*gain),Math.min(lo,1),Math.max(1,hi));
    if(next===a.end)return;
    a.end=next;stamp=performance.now();mark();
  }
  canvas.addEventListener('wheel',ev=>{
    if(!orbit.enabled)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    const {clientX:x,clientY:y}=ev;
    const delta=clamp(ev.deltaY*(ev.deltaMode===1?16:ev.deltaMode===2?innerHeight:1)*(ev.ctrlKey?3:1),-1500,1500);
    if(!delta)return;
    onWheel();
    if(slide&&Math.hypot(slide.x-x,slide.y-y)<28&&performance.now()-stamp<1500){request(delta);return}
    if(loading){accum+=delta;return}
    cancel();
    const ticket=id;
    accum=delta;loading=true;
    anchor(x,y).then(a=>{
      if(ticket!==id)return;
      slide={...a,scale:1,end:1};loading=false;
      onAnchor(a,accum<0);
      request(accum);accum=0;
    }).catch(err=>{if(ticket===id)cancel();console.warn('Depth read:',err.message)});
  },{passive:false,capture:true});
  canvas.addEventListener('dblclick',async ev=>{
    if(!orbit.enabled)return;
    cancel();const ticket=id;
    const a=await anchor(ev.clientX,ev.clientY);
    if(id!==ticket||!a.seen)return;
    const r=clamp(a.z*.395,2.43,8.6);
    onPoint({eye:a.point.clone().addScaledVector(a.dir,-r),aim:a.point},a);
  });
  addEventListener('resize',cancel);
  orbit.addEventListener('start',cancel);
  return {cancel,tick,anchor,move(delta){if(slide){slide.point.add(delta);slide.home.add(delta)}}};
}
