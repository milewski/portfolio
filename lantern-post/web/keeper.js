// Use Blender's own seven performances. Transform the carrier at the
// current street grade, with motion blended by distance walked, not fps.
import * as T from 'three';
import {prepare} from './paint-cast.js';
import {streetHeight} from './streets.js';
import {stops} from './footpaths.js';

const {abs,min,max,PI,floor,hypot,exp}=Math;
const {euclideanModulo:wrap,smoothstep:smooth}=T.MathUtils;
export const origin=new T.Vector3(stops[0].x,stops[0].y,streetHeight(stops[0].x,stops[0].y));

export function resident(file,world,names,paint){
  const {scene,animations,parser}=file;
  const root=scene.children[0],bench=root.children.find(o=>o.isMesh&&!o.isSkinnedMesh);
  const carrier=new T.Group();
  prepare(scene,names,paint);
  root.rotation.set(0,0,0);
  carrier.name='West terrace • visitor';
  for(const item of [...root.children])if(item!==bench)carrier.add(item);
  const skin=scene.children.find(o=>o.isSkinnedMesh);
  carrier.add(skin);
  root.add(carrier);
  world.add(scene);
  bench.rotation.z=PI;
  bench.position.copy(origin);
  // Three caches skinned bounds at the first frame. Include both the
  // seated pose and the high waving hand in the same local sphere.
  skin.boundingSphere=new T.Sphere(new T.Vector3(0,.18,.53),.913);
  const bones=skin.skeleton.bones,shoes=['Shoe.R','Shoe.L'].map(name=>bones.find(o=>o.userData.name===name));
  const mixer=new T.AnimationMixer(scene);
  const tracks=Object.fromEntries(animations.map(clip=>[clip.name,mixer.clipAction(clip).play()]));
  const stride=Object.fromEntries(parser.json.animations.map(a=>[a.name,a.extras.metres]));
  const soles=new T.Vector3(),gaze=new T.Vector3();
  let blend=0,sprint=0,phase=0,stamp=0,lastFoot=0;
  const attitude=new T.Quaternion(),up=new T.Vector3(0,0,1),normal=new T.Vector3();
  const spin=new T.Quaternion(),grade=new T.Quaternion();

  function pavement(p,dt){
    const h=(x,y)=>{
      const z=streetHeight(x,y);
      return z===null||abs(z-p.z)>.191?p.z:z;
    };
    normal.set(h(p.x-.121,p.y)-h(p.x+.121,p.y),h(p.x,p.y-.121)-h(p.x,p.y+.121),.242).normalize();
    attitude.setFromUnitVectors(up,normal);
    grade.slerp(attitude,1-exp(-21*dt));
  }
  function render(weights,times){
    for(const [name,a] of Object.entries(tracks)){
      a.enabled=weights[name]>0;
      if(!a.enabled)continue;
      a.setEffectiveWeight(weights[name]);
      // Clamp terminal poses just before LoopRepeat would wrap them.
      a.time=min(a.getClip().duration-1e-6,max(0,times[name]||0));
    }
    mixer.update(0);
  }
  const length=name=>tracks[name].getClip().duration;
  function seat(t){
    grade.identity();phase=stamp=blend=sprint=lastFoot=0;
    carrier.position.copy(origin);
    carrier.quaternion.setFromAxisAngle(up,PI);
    render({Seat:1},{Seat:wrap(t,length('Seat'))});
  }
  function live(mode,p,yaw,age,displacement,dt,roughSpeed,radio,seatTime){
    pavement(p,dt);
    carrier.position.copy(p);
    carrier.quaternion.copy(grade).multiply(spin.setFromAxisAngle(up,yaw));
    if(mode==='sit'||mode==='stand'||mode==='seat'){
      const id=mode==='seat'?'Seat':mode==='stand'?'Stand':'Sit';
      const t=mode==='seat'?wrap(age,length(id)):age;
      if(mode==='stand'){
        const rise=smooth(age,0,.323);
        render({Seat:1-rise,Stand:rise},{Seat:wrap(seatTime+age,length('Seat')),Stand:t});
      }else render({[id]:1},{[id]:t});
      blend=sprint=phase=lastFoot=0;
      return;
    }
    const moving=smooth(roughSpeed,0,.271);
    blend+=(moving-blend)*(1-exp(-18*dt));
    sprint+=(smooth(roughSpeed,1.03,1.72)-sprint)*(1-exp(-14*dt));
    let landing=false;
    if(displacement>1e-6){
      // Both clips start on the right heel. At gait changes the phase is
      // preserved even when the step spans different distances.
      phase+=displacement/(stride.Walk*(1-sprint)+stride.Run*sprint);
      const index=floor(2*phase);
      if(index!==lastFoot){stamp++;lastFoot=index;landing=true}
    }
    const u=wrap(phase,1);
    const wave=mode==='wave'?smooth(age,0,.174)*(1-smooth(age,length('Hello')-.192,length('Hello'))):0;
    const progress=blend*(1-wave);
    render({Breathe:1-progress-wave,Walk:progress*(1-sprint),Run:progress*sprint,Hello:wave},
      {Breathe:wrap(age,length('Breathe')),Walk:u*length('Walk'),Run:u*length('Run'),Hello:age});
    radio.step=stamp;
    if(landing){
      const shoe=shoes[lastFoot%2];
      shoe.updateWorldMatrix(true,false);
      soles.setFromMatrixPosition(shoe.matrixWorld);
      soles.z=p.z;radio.sole=soles;
    }
  }
  function centre(){
    const neck=bones.find(b=>b.userData.name==='Neck');
    neck.updateWorldMatrix(true,false);
    return gaze.setFromMatrixPosition(neck.matrixWorld);
  }
  return {seat,live,centre,length};
}
