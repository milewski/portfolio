import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {binary} from './kraken.js';
import {realmPilot} from './realm-nav.js';
import {
  realmVertex,realmFragment,seaFragment,kiteVertex,kiteFragment,
  quadVertex,haloFragment,finishFragment
} from './realm-light.js';

const val=value=>({value});
const extent=(w,h,scale,limit)=>Math.max(2,Math.round(w*Math.min(scale,limit/Math.max(w,h))));
function material(uniforms,vertexShader,fragmentShader,vertexColors=false){
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,vertexColors,side:T.DoubleSide,
    blending:T.NoBlending,forceSinglePass:true});
}

// The airport layout travels in the GLB. Editing a tower's footprint,
// a ring position or a portal in Blender moves the corresponding trigger.
export function survey(source){
  source.updateWorldMatrix(true,true);
  const walls=[],rings=[],gates=[],emitters=[];
  let rail;
  source.traverse(node=>{
    const {clearance,checkpoint,gateway,emitter,track_radius}=node.userData;
    if(!clearance&&!checkpoint&&!gateway&&!emitter&&!track_radius)return;
    const {x,y,z}=node.getWorldPosition(new T.Vector3());
    if(clearance){
      const [rx,ry,base,top]=clearance;
      walls.push({x,y,rx,ry,base:z+base,top:z+top});
    }
    if(checkpoint)rings.push({id:checkpoint,x,y,z});
    if(gateway)gates.push({name:gateway,x,y,z:z+3.86});
    if(emitter)emitters.push(Object.assign(new T.Vector3(x,y,z),{
      id:emitter,node,reach:emitter==='relay'?38:emitter==='ray'?23:15
    }));
    if(track_radius)rail={x,y,z,r:track_radius};
  });
  if(gates.length!==2||!rail||!walls.length||rings.length!==5)throw Error('Invalid city airspace');
  return {walls,rings,gates,rail,emitters};
}

export async function readRealm(drone,wire){
  const loader=new GLTFLoader();
  return city(await loader.parseAsync(await binary('realm'),''),drone,wire);
}

export function city(file,drone,wire=val(0)){
  const source=file.scene.children[0];
  source.quaternion.identity();
  const stage=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera();
  stage.add(root);root.add(source);
  const layout=survey(source),pilot=realmPilot(layout);
  const sound={time:0,emitters:layout.emitters,pass:0};
  const mixer=new T.AnimationMixer(source);
  mixer.clipAction(file.animations[0]).play();
  const mirror=new T.WebGLRenderTarget(2,2);
  const h=new T.WebGLRenderTarget(2,2,{depthBuffer:false}),v=h.clone();
  const u={
    time:val(0),wire,flip:val(1),mirror:val(mirror.texture),rings:val(new T.Vector4()),
    lastRing:val(0),pitch:val(new T.Vector2()),outPitch:val(new T.Vector2())
  };
  const paint=material(u,realmVertex,realmFragment,true);
  const water=material(u,realmVertex,seaFragment,true);
  const kite=material(u,kiteVertex,kiteFragment);
  let sea;
  source.traverse(o=>{
    if(!o.isMesh)return;
    if(o.userData.landmark==='Mirror sea'){
      sea=o;o.material=water;o.renderOrder=3;
    }else o.material=paint;
  });
  const parts=[];
  // Reuse the exact, animated ESP32 frame, circuitry and rotors. Each
  // proxy shares both its vertex data and the live Blender pose.
  for(const body of drone){
    body.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const proxy=new T.Mesh(mesh.geometry,kite);
      proxy.matrixAutoUpdate=false;
      proxy.morphTargetInfluences=mesh.morphTargetInfluences;
      proxy.frustumCulled=false;
      parts.push({mesh,proxy});root.add(proxy);
    });
  }
  const taps={axis:val(new T.Vector2()),image:val(null),pick:val(true)};
  const grade={pitch:u.pitch,outPitch:u.outPitch,image:val(null),bloom:val(v.texture),flash:val(0),pass:val(0),halo:val(.551)};
  const screen=(uniforms,shader)=>new FullScreenQuad(new T.ShaderMaterial({
    uniforms,vertexShader:quadVertex,fragmentShader:shader,blending:T.NoBlending,depthTest:false,depthWrite:false
  }));
  const blur=screen(taps,haloFragment),finish=screen(grade,finishFragment);
  const size=new T.Vector2();
  // This pass is also used through the active arch. Use its actual off-axis
  // frustum for parallax and an opaque final alpha (the lock's picking ID).
  const portalFrame=new T.WebGLRenderTarget(2,2);
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI);
  const reflectedAt=new T.Vector3(),reflectedAim=new T.Quaternion();
  let elapsed=0,last=-1,windowSide=0;
  function draw(renderer,eye,target,mode,dt,output=null,door=null){
    const w=target.width,height=target.height;
    mirror.setSize(extent(w,height,.494,1152),extent(height,w,.494,1152));
    const dx=extent(w,height,.362,888),dy=extent(height,w,.362,888);
    h.setSize(dx,dy);v.setSize(dx,dy);
    if(output)size.set(output.width,output.height);else renderer.getDrawingBufferSize(size);
    u.pitch.value.set(1/w,1/height);
    u.outPitch.value.set(1/size.x,1/size.y);
    // Village lens settings and post processing stay untouched. The
    // skyline sits well beyond the village camera clipping distance.
    camera.copy(eye,false);
    if(door){
      const west=door.name==='west';
      camera.position.set((west?1:-1)*eye.position.x,door.y+(west?1:-1)*(5.43+eye.position.y),eye.position.z+.94);
      if(!west)camera.quaternion.premultiply(turn);
    }else{
      camera.far=460;camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    if(dt>0)elapsed+=dt;
    sound.time=elapsed;sound.pass=pilot.stamps.size;
    u.time.value=elapsed;
    const active=pilot.stamps;
    u.rings.value.set(+active.has(1),+active.has(2),+active.has(3),+active.has(4));
    u.lastRing.value=+active.has(5);
    mixer.setTime(elapsed%48);
    paint.wireframe=kite.wireframe=wire.value>.5;
    for(const body of drone)body.updateWorldMatrix(true,true);
    for(const {mesh,proxy} of parts){
      proxy.visible=!door&&mode!=='nose'&&!pilot.occluded&&mesh.visible;
      proxy.matrix.copy(mesh.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
    }
    // The entire stage reflects once into a small colour target. Only
    // the sea needs that texture, so its own surface is excluded.
    const side=door?door.name==='west'?-1:1:0;
    if(last<0||elapsed-last>=1/35||side!==windowSide||
       camera.position.distanceToSquared(reflectedAt)>.0025||Math.abs(camera.quaternion.dot(reflectedAim))<.99999){
      reflectedAt.copy(camera.position);reflectedAim.copy(camera.quaternion);
      windowSide=side;
      last=elapsed;
      sea.visible=false;u.flip.value=-1;root.scale.z=-1;
      renderer.setRenderTarget(mirror);renderer.setClearColor(0x0d1741,0);
      renderer.render(stage,camera);
      root.scale.z=1;u.flip.value=1;sea.visible=true;
    }
    renderer.setRenderTarget(target);renderer.setClearColor(0x0d1741,0);
    renderer.render(stage,camera);
    for(const src of sound.emitters)src.setFromMatrixPosition(src.node.matrixWorld);
    taps.axis.value.set(.94/dx,0);taps.image.value=target.texture;taps.pick.value=true;
    renderer.setRenderTarget(h);blur.render(renderer);
    taps.axis.value.set(0,.94/dy);taps.image.value=h.texture;taps.pick.value=false;
    renderer.setRenderTarget(v);blur.render(renderer);
    grade.image.value=target.texture;
    grade.pass.value=pilot.hit<0?0:Math.max(0,1-(pilot.time-pilot.hit)*2.45);
    renderer.setRenderTarget(output);finish.render(renderer);
  }
  function portal(renderer,eye,view,side,dt){
    const w=view.width,h=view.height;
    const door=layout.gates.find(g=>g.name===(side<0?'west':'east'));
    portalFrame.setSize(extent(w,h,1,1336),extent(h,w,1,1336));
    draw(renderer,eye,portalFrame,'gate',dt,view,door);
  }
  return {draw,portal,pilot,sound,layout};
}
