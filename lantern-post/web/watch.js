// A hunter case on the signal desk. The lid, dial, miniature and key are
// all Blender meshes. Advance the recorded latch and hinge only on demand.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {binary} from './kraken.js';

const V=(...p)=>new T.Vector3(...p);
const rad=T.MathUtils.degToRad;
const vertex=`
  varying vec3 tint,n,p;
  varying vec2 st;
  void main() {
    p=(modelMatrix*vec4(position,1.)).xyz;
    n=normalize(mat3(modelMatrix)*normal);
    #ifdef USE_COLOR
      tint=color.rgb;
    #else
      tint=vec3(1.);
    #endif
    st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`;
const fragment=`
  uniform float dusk,windowLight,mirror,wire,tag,metal,sunlight;
  uniform vec3 sunDir;
  varying vec3 tint,n,p;
  varying vec2 st;
  #ifdef PHOTO
    uniform sampler2D printMap;
  #endif
  void main(){
    vec3 N=normalize(n),V=normalize(cameraPosition-p);
    vec3 L=normalize(vec3(.38,.57,.72*mirror));
    vec3 T=normalize(vec3(-.81,.42,.53*mirror));
    float sky=max(dot(N,L),0.);
    float rim=pow(1.-clamp(dot(V,N),.0,1.),3.);
    float lamp=windowLight*(.86+.12*dusk);
    vec3 colour;
    #ifdef PHOTO
      // The softbox reflection sits at the edge of the glass, away from the face.
      vec3 img=texture2D(printMap,st).rgb;
      colour=sRGBTransferOETF(vec4(img,1.)).rgb;
      colour*=vec3(.994,.994,1.)*(.955+.054*sky+.044*lamp-.124*dusk);
      colour+=vec3(1.,.85,.63)*(.044*smoothstep(.76,.99,st.x+.33*st.y)+.087*rim);
    #else
      vec3 base=sRGBTransferOETF(vec4(tint,1.)).rgb;
      float daylight=(1.-dusk)*sunlight*max(.0,dot(N,sunDir));
      float light=.625+.215*sky+.184*daylight+.139*max(0.,dot(T,N));
      vec3 tintLight=mix(vec3(1.,.97,.947),vec3(.531,.611,.793),dusk);
      vec3 glow=vec3(1.,.662,.292)*lamp*(.142+.224*dusk)*(.51+.53*sky);
      colour=base*(light*tintLight+glow);
      float satin=pow(max(0.,dot(N,normalize(L+V))),18.);
      float glint=pow(max(0.,dot(N,normalize(T+V))),72.);
      vec3 reflected=reflect(-V,N);
      float stripe=pow(abs(sin(reflected.x*3.6+reflected.y*2.2+.63)),10.);
      colour+=vec3(1.,.843,.571)*(.025*satin+metal*(.128*satin+.416*glint+.147*stripe+.125*rim));
      colour+=vec3(.022,.017,.024)+vec3(.027,.018,.009)*sky;
    #endif
    if(wire>.5)colour=colour*.29+vec3(.75,.662,.34);
    gl_FragColor=vec4(colour,tag/255.);
  }
`;

// Shared by the interactive camera and the sightline rehearsal.
export function watchPose(basis,open,aspect,height){
  const aim=basis.localToWorld(open?V(.011,.116,.156):V(.022,.005,.057));
  const tilt=rad(open?30:51),angle=rad(open?8:16);
  const back=V(Math.sin(angle)*Math.cos(tilt),-Math.cos(angle)*Math.cos(tilt),Math.sin(tilt))
    .transformDirection(basis.matrixWorld);
  const safe=1+T.MathUtils.smoothstep(575-height,0,295)*.137;
  const range=open?Math.max(1.072*safe,.657/aspect):Math.max(1.223*safe,.698/aspect);
  return {aim,eye:aim.clone().addScaledVector(back,range)};
}

export async function readWatch(){
  // Decode directly from the GLB. No fetch, object URL or separate file is
  // required, even under the loopback server's restrictive content policy.
  const loader=new GLTFLoader();
  loader.register(parser=>({
    name:'EmbeddedEnamel',
    async loadTexture(i){
      const {textures,images}=parser.json;
      const {bufferView,mimeType}=images[textures[i].source];
      const bytes=await parser.getDependency('bufferView',bufferView);
      const pixels=await createImageBitmap(new Blob([bytes],{type:mimeType}),{
        colorSpaceConversion:'none',premultiplyAlpha:'none'
      });
      const texture=new T.Texture(pixels);
      texture.flipY=false;
      texture.needsUpdate=true;
      return texture;
    }
  }));
  return loader.parseAsync(await binary('timepiece'),'');
}

export function watch({scene,animations},{world,names,u,paint,params,clock,mark}){
  const id=names.push('Pocket watch')-1;
  // Use the same Z-up parent as the station, undoing the interchange basis.
  const basis=scene.children[0];
  basis.name='Watch • acoustic anchor';
  basis.quaternion.identity();
  const movement=basis.children[0];
  const {station,yaw,unlatched,close}=movement.userData;
  basis.position.fromArray(station);
  basis.rotation.z=yaw;
  world.getObjectByName('Signal station').add(scene);
  const materials=new Map();
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const source=m.material;
    const letter=(m.userData.movement??m.parent.userData.movement)==='Correspondence';
    const group=(letter?'paper':'watch')+source.uuid;
    if(!materials.has(group)){
      const picture=source.map;
      if(picture)picture.anisotropy=4;
      materials.set(group,new T.ShaderMaterial({
        uniforms:{...u,tag:{value:letter?0:id},metal:{value:source.metalness>.3?1:0},printMap:{value:picture}},
        defines:picture?{PHOTO:1}:{},vertexColors:!picture,
        vertexShader:vertex,fragmentShader:fragment,blending:T.NoBlending
      }));
    }
    m.material=materials.get(group);
  });
  const clip=animations[0],mixer=new T.AnimationMixer(scene);
  const track=mixer.clipAction(clip).setLoop(T.LoopOnce,1);
  track.clampWhenFinished=true;track.play();track.paused=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let opened=params.get('keepsake')==='open'&&!params.has('photo')&&!params.has('view')&&!params.has('frame');
  const hand=movement.children.find(c=>c.userData.movement==='Escape wheel');
  const resting=new T.Quaternion();
  let elapsed=opened?unlatched:0,delay=0;
  function apply(){
    track.time=elapsed;mixer.update(0);
    // The seconds hand should remain where it stopped during the closing motion.
    if(!opened&&elapsed&&hand)hand.quaternion.copy(resting);
  }
  apply();
  basis.updateWorldMatrix(true,true);
  const origin=basis.getWorldPosition(V());
  u.watchBase.value.set(origin.x,origin.y,origin.z,movement.scale.x);
  // A generous touch radius on the actual counter. Occluders, other
  // technologies and the adjacent barrel retain their own picking.
  function near(point){
    return Math.abs(point.z-origin.z)<.028&&origin.distanceToSquared(point)<.313**2;
  }
  function view(open=opened,aspect=1.5){
    return watchPose(basis,open,aspect,innerHeight);
  }
  function set(open,instant=false){
    if(opened===open&&!(instant&&elapsed))return;
    opened=open;
    if(instant||reduce.matches){
      elapsed=open?unlatched:0;delay=0;
      if(!instant)clock.latch?.(open?'lift':'shut');
    }else if(open){
      elapsed=.302;delay=.423;
    }else{
      if(hand)resting.copy(hand.quaternion);
      elapsed=close;delay=0;
      clock.latch?.('wind');
    }
    apply();mark();
  }
  function tick(dt,active){
    if(!active||document.hidden)return;
    if(!opened&&!elapsed)return;
    if(reduce.matches){
      if(elapsed!==(opened?unlatched:0)){
        elapsed=opened?unlatched:0;delay=0;apply();mark();
      }
      return;
    }
    if(delay>0){delay-=dt;if(delay>0)return;dt=-delay;delay=0}
    if(opened&&elapsed>=unlatched&&clock.paused)return;
    const prior=elapsed;
    elapsed+=dt;
    if(opened){
      if(prior<.513&&elapsed>=.513)clock.latch?.('lift');
      if(prior<1.174&&elapsed>=1.174)clock.latch?.('chime');
      if(elapsed>=close)elapsed=unlatched+(elapsed-close);
    }else{
      if(prior<7.607&&elapsed>=7.607)clock.latch?.('shut');
      if(elapsed>=clip.duration)elapsed=0;
    }
    apply();if(clock.paused)mark();
  }
  let wire=false;
  function sync(){
    if(wire===paint.wireframe)return;
    wire=paint.wireframe;
    for(const m of materials.values())m.wireframe=wire;
  }
  return {id,view,set,tick,near,sync,
    get opened(){return opened},
    get moving(){return opened?elapsed<unlatched:elapsed>0},
    get label(){return opened?'Milewski  ·  Click to close':'Pocket watch  ·  Click to open'}
  };
}
