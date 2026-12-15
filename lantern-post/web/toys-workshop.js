// Native Blender actions run on separate clocks: the U1 carriage, the
// telescopic cradle, the sprung chassis and each drive shaft. Slicing only
// clips already-modelled surfaces where they meet the real brass nozzle.
import * as T from 'three';
import {courier,landed} from './toys-delivery.js';
import {streetHeight} from './streets.js';
import {roadPose,shipPose} from './toys-drive.js';
import {createToolchanger} from './u1.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const {PI,sin,cos,min,max,abs,atan2}=Math;
const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
const wrap=(t,n)=>t-Math.floor(t/n)*n;
const rad=PI/180;
const HEARTH=V(10.936,-3.241,1.567+.859*.788),YAW=-9*rad;
const Z=V(0,0,1),X=V(1,0,0);
const pose=new T.Quaternion().setFromAxisAngle(Z,YAW);
const parts={ship:'Tugboat',car:'Roadster',rocket:'Skylark'};
const roots=['ship','car','rocket'];
const intervals={ship:9.682,car:20.831,rocket:32.019};
const names={ship:'Toy tugboat',car:'RC roadster',rocket:'Skylark rocket'};

export const printEnd=3.87,release=6.272,liftoff=8.13,orbitDoor=11.938;
const slide=2.402;

function controls(gltf){
  const root=gltf.scene.children[0],links={},actions={},saved=[];
  root.quaternion.identity();
  root.traverse(object=>{if(object.userData.part)links[object.userData.part]=object});
  for(const track of gltf.animations[0].tracks){
    const at=track.name.lastIndexOf('.');
    const obj=root.getObjectByName(track.name.slice(0,at));
    const part=obj[track.name.slice(at+1)];
    const curve=track.createInterpolant();
    const motor=obj.userData.motor;
    const group=actions[motor]??(actions[motor]=[]);
    group.push({part,curve});
    saved.push([part,part.clone()]);
  }
  function sample(motor,age){
    const a=actions[motor];
    if(!a)return;
    for(let j=0;j<a.length;j++){
      const link=a[j];
      link.part.fromArray(link.curve.evaluate(age));
    }
  }
  return {root,links,sample,reset(){for(const [pose,home] of saved)pose.copy(home)}};
}

function villageMaterial(root,paint,namesList){
  const film=new T.ShaderMaterial({uniforms:{...paint.uniforms,u1Bead:{value:new T.Color()}},
    side:paint.side,blending:paint.blending,
    vertexShader:paint.vertexShader});
  film.fragmentShader=paint.fragmentShader
    .replace('void main(){','uniform vec3 u1Bead;\nvoid main(){ if (pos.z>2.61249) discard;')
    .replace('gl_FragColor=vec4(c,info.y/255.);',`
      float bead=smoothstep(2.601,2.6123,pos.z);
      c=mix(c,u1Bead,bead*.83);
      gl_FragColor=vec4(c,info.y/255.);`);
  const IDs={};
  const swatch=new T.Color();
  for(const kind of roots){
    const n=names[kind];
    IDs[kind]=namesList?(namesList.includes(n)?namesList.indexOf(n):namesList.push(n)-1):0;
  }
  const snap=namesList?max(0,namesList.indexOf('Snapmaker U1')):0;
  for(const part of root.children){
    const kind=part.userData.part==='PitLane'?'car':roots.find(k=>parts[k]===part.userData.part);
    part.traverse(o=>{
      if(kind)o.userData.toy=kind;
      if(!o.isMesh)return;
      const g=o.geometry;
      const color=g.getAttribute('color'),style=g.getAttribute('_lamp');
      const pigment=new Uint8Array(color.count*3),properties=new Uint8Array(color.count*4);
      for(let j=0;j<color.count;j++){
        swatch.fromBufferAttribute(color,j).convertLinearToSRGB();
        pigment[j*3]=Math.round(swatch.r*255);
        pigment[j*3+1]=Math.round(swatch.g*255);
        pigment[j*3+2]=Math.round(swatch.b*255);
        properties[j*4]=style.array[j*4];
        properties[j*4+1]=IDs[kind]??snap;
        properties[j*4+2]=247;
        properties[j*4+3]=Math.round(style.array[j*4+1]*.492);
      }
      g.setAttribute('pigment',new T.BufferAttribute(pigment,3,true));
      g.setAttribute('properties',new T.BufferAttribute(properties,4));
      o.material=paint;
    });
  }
  return film;
}

export function workshop(file,{paint,world,names:namesList,rigs}){
  const {root,links:l,sample,reset}=controls(file);
  const film=villageMaterial(root,paint,namesList);
  const crane=k=>k==='ship'?'Marina':'Driveway';
  const payload=k=>l[parts[k]];
  // Pre-toolchanger masters have a single unnumbered hot end. Keep it
  // in its authored pose instead of indexing a missing nozzle socket.
  const heads=rigs.filter(({o})=>o.anim?.[0]!=='tool'||Number.isInteger(o.anim[1]));
  const changer=createToolchanger(heads),bed=rigs.find(({o})=>o.anim?.[0]==='bed');
  const tmp=new T.Quaternion(),anchor=V(),offset=V(),upright=new T.Euler();
  const departure=new T.Quaternion(),released={};
  const cutting={};
  const voices={};
  let ambientRadio=null;
  for(const kind of roots){
    voices[kind]={toy:kind,ambient:true,space:false,position:payload(kind).position,
      age:0,load:0,steer:0,stamps:0,next:null};
  }
  l.PitLane.position.set(11.58,-17.605,1.627);
  world.add(root);
  // The cutter, plate and film edge share a clock. A tool exchange freezes
  // the slicer at the current height until the next nozzle reaches the part.
  function machine(job,t){
    const id=parts[job];
    const u=clamp(t/printEnd,0,1);
    sample('tool',2*changer.clock(job,u));
    const tip=l['Tool'+id].position,sheet=l['Bed'+id].position;
    changer.pose(job,u,tip);
    film.uniforms.u1Bead.value.copy(changer.bead);
    if(bed)bed.node.position.z=HEARTH.z+sheet.z-1.051+.004295;
    return sheet.z;
  }
  function station(job,t,level=0){
    const stage=crane(job),rig=l[stage];
    rig.visible=true;
    rig.position.copy(HEARTH);
    rig.quaternion.copy(pose);
    const progress=clamp((t-printEnd)*2/slide,0,2);
    sample('loader',progress);
    l[stage+'Payout'].visible=progress>.06;
    const raft=l[stage+'Raft'];
    raft.quaternion.identity();
    raft.position.z+=level;
    raft.updateWorldMatrix(true,false);
    raft.getWorldPosition(anchor);
    raft.getWorldQuaternion(departure);
    anchor.z+=.0225;
  }
  function clearRocket(t){
    // Release the four stays while the tray is on the dock. Swing the
    // spreader back to the header before ignition and gather the empty
    // raft after the booster clears it. These use the same rail action.
    const unwind=smooth(t,release,release+.48);
    const cable=1-unwind+smooth(t,liftoff+1.887,liftoff+2.248);
    const home=smooth(t,release+.48,liftoff-.33)-smooth(t,liftoff+1.15,liftoff+1.923);
    const away=smooth(t,liftoff+2.25,liftoff+3.581);
    if(away>=1)return;
    station('rocket',release-slide*(away+home*.739));
    if(away===0){
      const raft=l.DrivewayRaft,seat=released.rocket;
      raft.position.copy(seat.p);raft.position.z-=.0225;
      raft.parent.worldToLocal(raft.position);
      raft.parent.getWorldQuaternion(tmp).invert();
      raft.quaternion.copy(tmp).multiply(seat.q);
      l.DrivewayPayout.visible=cable>.029;
      l.DrivewayPayout.scale.z*=max(.004,cable);
    }
  }
  // Derive the release sockets from the actual evaluated animation,
  // including any future Blender edit to the winch or the berth.
  for(const kind of roots){
    station(kind,release);
    released[kind]={p:anchor.clone(),q:departure.clone()};
  }
  reset();
  for(const id of ['Driveway','Marina','Ascent','Toolpaths','SteamBurst','Plasma','Sled','Sling','Splash'])l[id].visible=false;
  for(const kind of roots)payload(kind).visible=false;
  function clipping(kind,cut){
    if(cutting[kind]===cut)return;
    cutting[kind]=cut;
    payload(kind).traverse(o=>{if(o.isMesh)o.material=cut?film:paint});
  }
  function animate(kind,t,drive,turn,axle){
    const loop=wrap(t,2);
    voices[kind].load=drive;
    voices[kind].steer=turn;
    if(kind==='ship'){
      l.Spindrift.visible=drive>.035;
      l.Spindrift.scale.setScalar(max(.061,min(1.096,.42+drive*.762)));
      // Keep delicate surface foam level, independent of the boat's roll.
      upright.setFromQuaternion(l.Tugboat.quaternion,'ZYX');
      l.Spindrift.quaternion.copy(l.Tugboat.quaternion).invert()
        .multiply(tmp.setFromAxisAngle(Z,upright.z));
      l.Spindrift.position.z=.005-l.Tugboat.position.z;
      sample('shaft',wrap(axle,2));sample('idle',loop);sample('spray',loop);
      sample('mast',1.8);
    }else if(kind==='car'){
      sample('axle',wrap(axle,2));
      sample('steer',1+turn);
      sample('suspension',loop);
      l.Springs.position.multiplyScalar(drive);
      l.Springs.quaternion.slerp(identity,1-drive);
    }
  }
  const identity=new T.Quaternion();
  function rest(kind){
    if(kind==='car'){
      sample('axle',0);sample('steer',1);sample('suspension',0);
    }else if(kind==='ship'){
      sample('idle',0);sample('shaft',0);sample('mast',0);l.Spindrift.visible=false;
    }else{
      l.Booster.visible=true;
      l.Booster.position.set(0,0,0);l.Booster.quaternion.identity();
      l.LiftEngine.visible=l.CruiseEngine.visible=false;
    }
  }
  function underHook(kind,t){
    const o=payload(kind);
    rest(kind);
    o.position.copy(anchor);
    o.quaternion.copy(departure);
    if(kind==='rocket'){
      const h=smooth(t,5.604,6.283);
      // A printed stack lies flat between the lips of the tray until it
      // clears the rail. The heel stays inside the blue locating cradle.
      const pitch=(1-h)*PI/2;
      o.quaternion.multiply(tmp.setFromAxisAngle(Z,-.5236*(1-h)));
      offset.set(0,.424*(1-h),.095*(1-h)).applyQuaternion(o.quaternion);
      o.position.add(offset);
      o.quaternion.multiply(tmp.setFromAxisAngle(X,pitch));
    }
  }
  function launch(t){
    const o=l.Skylark;
    const dt=t-liftoff;
    const f=clamp(dt*2/(orbitDoor-liftoff),0,2);
    sample('ascent',f);sample('flame',wrap(t,2));
    const seat=released.rocket;
    o.position.copy(l.AscentPath.position).applyQuaternion(seat.q).add(seat.p);
    o.quaternion.copy(seat.q).multiply(l.AscentPath.quaternion);
    l.SteamBurst.visible=dt>.114&&dt<1.671;
    if(l.SteamBurst.visible){
      l.SteamBurst.position.copy(seat.p);sample('steam',dt-.114);
    }
    l.Booster.position.copy(l.Handover.position);
    l.Booster.quaternion.copy(l.Handover.quaternion);
    l.Booster.visible=true;
    l.LiftEngine.visible=dt>=0&&f<1.32;
    l.LiftEngine.scale.z=.1+1.56*smooth(dt,0,.78);
    l.CruiseEngine.visible=f>1.274;
    l.CruiseEngine.scale.z=.1+.92*smooth(f,1.274,1.4);
    return o;
  }
  const rollOffset=(released.car.p.y+6.176)/(.103*PI);
  function away(kind,t){
    const o=payload(kind),s=released[kind];
    const t0=max(0,t-release);
    const f=smooth(t0,0,.972);
    o.position.copy(s.p);o.quaternion.copy(s.q);
    if(kind==='ship'){
      // The flagstaff unfolds once the hull is wet. Turn into the fairway
      // with a small bow wave, facing towards the red bridge.
      o.position.x+=mix(0, -.216, f)+.175*sin(f*PI);
      o.position.y-=.956*f;
      const yaw=mix(18.88*rad,-PI/2,f);
      const crest=sin(f*PI),launch=smooth(f,0,.216);
      shipPose(o.position,o.quaternion,t0-.972,yaw,1.32*crest,.072*crest);
      o.position.z=mix(s.p.z,o.position.z,launch);
      o.quaternion.slerp(s.q,1-launch);
      animate(kind,2*f,.79*crest,0,4*f);
      sample('mast',1+.56*f);
    }else{
      o.position.x=mix(s.p.x,10.54,f);
      o.position.y=mix(s.p.y,-6.176,f);
      const level=streetHeight(o.position.x,o.position.y,.28)??1.045;
      o.position.z=mix(s.p.z,level,smooth(f,.271,.69));
      roadPose(o.position,o.quaternion,mix(-4.5*rad,0,f));
      animate(kind,2*f,.68*sin(f*PI),.12*sin(f*PI),rollOffset*f);
    }
    return o;
  }
  function autoRun(kind,t){
    const o=payload(kind);
    if(kind==='ship'){
      const age=max(0,t-release);
      const curve=smooth(age,0,1.367),moor=smooth(age,3.712,7.228);
      const yaw=mix(18.88*rad,PI/2,curve);
      const s=released.ship.p;
      o.position.set(s.x+1.666*curve+3.267*moor,s.y-.414*sin(curve*PI)-.082*moor,0);
      const wet=smooth(curve,0,.163);
      const pace=.08*wet+.66*sin(curve*PI)+.87*sin(moor*PI);
      shipPose(o.position,o.quaternion,t,yaw,pace);
      o.position.z=mix(s.z,o.position.z,wet);
      o.quaternion.slerp(released.ship.q,1-wet);
      animate(kind,age,pace,0,age*1.24);
      sample('mast',1+.74*curve);
    }else{
      if(t<release+.972)return away(kind,t);
      const age=t-release-.972;
      const stage=smooth(age,0,6.842);
      const merge=clamp((stage-.711)/.213,0,1);
      const turn=smooth(merge,0,1);
      const x=10.54+1.04*turn;
      const y=-6.176-stage*11.429;
      const heading=atan2(1.04*6*merge*(1-merge)/.213,11.429);
      o.position.set(x,y,streetHeight(x,y,.27)??1.627);
      roadPose(o.position,o.quaternion,heading);
      const d=stage*11.429+turn*.236;
      animate(kind,t,.688*sin(stage*PI),sin(merge*2*PI)*.42,rollOffset+d/(.103*PI));
    }
    return o;
  }
  function play(kind,t,driver=null,ambient=false){
    const o=payload(kind);
    o.visible=t>=printEnd*7/60;
    clipping(kind,t<printEnd);
    if(t<=release){
      const height=machine(kind,t);
      station(kind,t,height);
      underHook(kind,t);
    }else{
      const aft=release+1.02;
      if(kind!=='rocket'&&t<aft+1.284)station(kind,release-clamp((t-aft)/1.284,0,1)*slide);
      if(kind==='rocket'){clearRocket(t);launch(t)}
      else if(ambient)autoRun(kind,t);
      else if(driver){
        o.position.copy(driver.p);
        o.quaternion.copy(driver.q);
        animate(kind,driver.time,driver.load,driver.steer,driver.axle+(kind==='car'?rollOffset:0));
      }else away(kind,t);
    }
    return o;
  }
  const relay=courier({l,rigs,parts,payload,sample,released,machine,clipping,rest,printEnd,paint});
  function deliver(kind,t,driver){
    if(t<landed){
      relay.rig(t,kind);return;
    }
    if(t<landed+1.39)relay.rig(t,kind);
    play(kind,release+t-landed,driver);
    if(t<landed+3.43){
      l.Driveway.visible=l.Marina.visible=false;
      l.Sled.visible=true;
      l.Sled.position.copy(released[kind].p);
      l.Sled.position.z-=.0225+(kind==='ship'?.18:.164)*smooth(t,landed+(kind==='rocket'?2.718:.521),landed+(kind==='rocket'?3.42:1.29));
      l.Sled.quaternion.copy(released[kind].q);
    }
  }
  function hide(){
    relay.restore();
    l.Plasma.visible=l.Splash.visible=l.Sled.visible=l.Sling.visible=false;
    ambientRadio=null;
    for(const kind of roots)payload(kind).visible=false;
    l.Driveway.visible=l.Marina.visible=l.SteamBurst.visible=false;
    sample('shutters',0);
  }
  function ambient(t,allowed,dry=false){
    hide();
    if(!allowed)return;
    const lap=wrap(t,48);
    sample('shutters',2*smooth(lap,32.63,33.42)*(1-smooth(lap,43.22,44.34)));
    for(const kind of roots){
      if(kind==='ship'&&dry)continue;
      const age=wrap(t-intervals[kind],48);
      const limit=kind==='ship'?13.326:kind==='car'?23.72:orbitDoor;
      if(age<limit){
        const voice=voices[kind];
        voice.age=age;voice.load=0;voice.steer=0;
        play(kind,age,null,true);
        // A toy sailing toward a portal can overlap the following print.
        // Preserve each emitter's own phase, distance and sonic history.
        voice.next=ambientRadio;
        ambientRadio=voice;
      }
    }
  }
  return {play,hide,ambient,payload,released,upperStage:l.Orbiter,deliver,relay,links:l,sample,
    get radio(){return ambientRadio}};
}
