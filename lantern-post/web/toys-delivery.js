// Relay sheet. The physical printer, forks, bench and Kite are the same
// actors as the drone build. Only the component sitting in the jig changes.
import * as T from 'three';
import {composition,shotCoordinates} from './making.js';
const {min,max,PI}=Math;
const Z=new T.Vector3(0,0,1),X=new T.Vector3(1,0,0);
const V=(...v)=>new T.Vector3(...v);
const {smoothstep:ease,lerp:mix,clamp}=T.MathUtils;
export const landed=36.4;
const sheet=[[0,0],[4.7,5.613],[6.152,7.94],[11.569,22.502],
  [13.076,24.946],[16.705,28.68],[22.836,landed]];
export const releaseTime=sheet.at(-1)[0];
export function voyage(t){
  if(t>=releaseTime)return landed+t-releaseTime;
  for(let i=1;i<sheet.length;i++){
    const [a,u]=sheet[i-1],[b,v]=sheet[i];
    if(t<=b)return mix(u,v,(t-a)/(b-a));
  }
}

export function courier({l,rigs,parts,payload,sample,released,machine,clipping,rest,printEnd,paint}){
  const find=(role,job)=>rigs.find(r=>r.o.anim?.[0]===role&&r.o.anim[1]===job)?.node;
  const frame=find('quad','frame'),deck=find('quad','module'),lift=find('postal','table');
  const carrier=find('courier',1),lamps=rigs.filter(r=>r.o.anim?.[0]==='quad'&&r.o.anim[1]==='layer');
  const rails=l.Sled,sling=l.Sling,arc=l.Skyway;
  const bench=V(-7.7805,-4.25,1.91),east=new T.Quaternion().setFromAxisAngle(Z,99*PI/180);
  const shift=new T.Quaternion().setFromAxisAngle(Z,PI/2);
  const axis=new T.Quaternion(),bearing=new T.Quaternion(),tip=V(),at=V(),wire=V();
  const kits={};
  let borrowed=false;
  for(const k of Object.keys(parts)){
    const board=l[parts[k]+'Kit'];
    kits[k]={board,p:board.position.clone(),q:board.quaternion.clone(),s:board.scale.clone()};
  }
  function restore(){
    if(!borrowed)return;
    if(frame)frame.visible=deck.visible=true;
    rails.visible=sling.visible=false;
    for(const {board,p,q,s} of Object.values(kits)){
      board.visible=true;
      board.position.copy(p);board.quaternion.copy(q);board.scale.copy(s);
    }
    l.NavigationKit.visible=true;
    borrowed=false;
  }
  function rig(t,job){
    const o=payload(job),rocket=job==='rocket',eastEnd=released[job];
    const {board,p,q,s}=kits[job];
    borrowed=true;
    rest(job);
    o.visible=t>=5.613*7/60;
    rails.visible=true;
    clipping(job,t<5.613);
    frame.visible=deck.visible=false;
    l.NavigationKit.visible=t>=26.597;
    const drop=job==='car'?.248:job==='ship'?.252:.095;
    const lowered=drop*(ease(t,24.917,25.607)-ease(t,28.118,28.994));
    const swing=clamp((t-29.39)/(landed-29.39),0,1);
    sample('airlift',swing*2);
    const progress=arc.position.x;
    if(t<=5.613){
      rails.position.set(10.936,-3.241,1.567+.859*.788+machine(job,printEnd*t/5.613));
      rails.quaternion.setFromAxisAngle(Z,-9*PI/180);
    }else if(t<6.969){
      rails.position.set(10.936,-3.241,1.567+.859*.788);
      rails.quaternion.setFromAxisAngle(Z,-9*PI/180);
    }else if(t<24.096){
      rails.position.copy(frame.position);
      rails.quaternion.copy(frame.quaternion).multiply(shift);
    }else{
      if(lift)lift.position.z-=lowered;
      rails.position.copy(bench).lerp(eastEnd.p,progress);
      rails.position.y+=arc.position.y;
      rails.position.z+=arc.position.z-lowered-.0225*progress;
      rails.quaternion.copy(east).slerp(eastEnd.q,progress).multiply(arc.quaternion);
    }
    o.position.copy(rails.position).add(wire.set(0,0,.0225).applyQuaternion(rails.quaternion));
    o.quaternion.copy(rails.quaternion);
    if(rocket){
      const tilt=1-ease(t,landed-.846,landed);
      o.quaternion.multiply(axis.setFromAxisAngle(Z,-.523599*tilt));
      o.position.add(wire.set(0,.424*tilt,.095*tilt).applyQuaternion(o.quaternion));
      o.quaternion.multiply(axis.setFromAxisAngle(X,PI/2*tilt));
    }
    // Place the removable board in the real soldering fixture. Its contact
    // plane stays 161 mm above the moving deck until the socket engages.
    board.visible=true;
    if(t<26.607){
      const seat=ease(t,25.848,26.607);
      tip.set(0,0,.12).applyQuaternion(deck.quaternion).add(deck.position);
      board.parent.worldToLocal(tip);
      board.position.copy(tip).lerp(p,seat);
      board.parent.getWorldQuaternion(bearing).invert().multiply(deck.quaternion);
      board.quaternion.copy(bearing).slerp(q,seat);
      board.scale.setScalar(.97).lerp(s,seat);
      // Print clipping is local to the new shell, never the loose PCB.
      board.traverse(obj=>{if(obj.isMesh)obj.material=paint});
    }else{
      board.position.copy(p);board.quaternion.copy(q);board.scale.copy(s);
    }
    if(t>=27.724){
      const approach=1-ease(t,27.724,29.347),liftOff=ease(t,landed,landed+1.362);
      const height=3.997*(approach+liftOff);
      sling.visible=true;
      sling.position.copy(rails.position);
      sling.position.y-=.877*approach;
      sling.position.z+=height;
      sling.quaternion.copy(rails.quaternion);
      at.set(0,0,.937).applyQuaternion(sling.quaternion).add(sling.position);
      for(const part of [deck,frame]){
        part.visible=true;
        part.position.copy(at);part.quaternion.copy(sling.quaternion).multiply(shift);
        part.scale.setScalar(1);
      }
      for(const r of lamps)r.node.scale.setScalar(1);
    }
  }
  function camera(t,job,eye,aim,aspect){
    if(t<27.724){
      let pose=composition(t,carrier.position,payload(job).position);
      if(t<5.67){
        const inOut=ease(t,0,5.613);
        pose=[10.932,-3.291,2.493,2.217+.326*inOut,-19.144+26*inOut,11.738+6.24*inOut,38.9];
      }else if(t>=25.174){
        const u=ease(t,25.174,27.724);
        pose=[-7.79,-4.171,2.146-.068*u,2.386-.41*u,14.53-16.7*u,29.41+11.63*u,42.392];
      }
      return shotCoordinates(pose,eye.position,aim,aspect);
    }
    const p=rails.position;
    const lift=ease(t,27.724,29.42);
    const sail=ease(t,29.5,32.3)-ease(t,34.37,36.348);
    const approach=ease(t,34.073,landed);
    const angle=mix(.58-.71*sail,.30,approach);
    aim.set(p.x,p.y,p.z+mix(.24,.63,lift)-.294*approach);
    const span=2.74+1.096*lift+3.471*sail-.94*approach;
    eye.position.set(p.x+angle*span,p.y-span,p.z+1.32+.63*lift+1.03*sail-.781*approach);
    return min(98,Math.atan(Math.tan(.371)*max(1,1.22/aspect))*360/PI);
  }
  return {rig,camera,restore};
}
