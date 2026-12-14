// Blender blocking sheet for the transfer from the U1 to the launch bench.
// Units are metres, +Z up. A single pose drives the forks and the cargo.
import {Vector3,Quaternion,Euler} from 'three';
import {open,platform,autonomous} from './aviation.js';
import {quay,port,pickup,mat,bench,bay} from './lanes.js';
const {sin,cos,PI,max,min,floor,hypot,atan2}=Math,tau=2*PI;
const clamp=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
const smooth=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const gate=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const vector=()=>new Vector3();
const deg=PI/180,e=new Euler(),q=new Quaternion(),nose=vector();
const hotEnd=1.567+.859*1.217,u1=1.567+.859*.788,desk=1.064+.818+.028;
const frame=vector(),rotation=new Quaternion(),carriage={};
const cartContact=.351;
// Seat the two tines under the locating ribs, then lift vertically before
// retracting so the four feet clear both the PEI sheet and its brass rim.
export function dock(t,cart){
  const east=t<15;
  const palletHeight=east?u1:desk;
  const lift=east?gate(t,5.613,6.286,7.921,8.531):gate(t,22.529,23.046,24.876,25.538);
  const reach=east?gate(t,6.204,6.874,7.169,7.947):gate(t,23.036,23.812,24.171,24.949);
  const behind=east?gate(t,6.969,7.16,7.917,8.439):gate(t,22.629,23.068,23.844,24.096);
  const engage=east?smooth(t,6.87,6.969):1-smooth(t,24.096,24.178);
  const seated=palletHeight-quay+.031;
  const dist=mix(cartContact,east?2.055:1.927,reach);
  const z=mix(.821,seated,lift)+.119*behind-.007*lift*(1-engage);
  Object.assign(carriage,{z,dist});
  if(t<6.969){
    frame.set(pickup[0],pickup[1],surface(t));
    rotation.setFromEuler(e.set(0,0,-99*deg));
  }else if(t<=24.096){
    q.setFromEuler(e.set(cart.pitch,0,cart.yaw,'ZYX'));
    frame.set(0,-dist,z-.031).applyQuaternion(q);
    frame.x+=cart.x;frame.y+=cart.y;frame.z+=cart.z;
    rotation.copy(q).multiply(q.setFromEuler(e.set(0,0,PI/2)));
  }else{
    autonomous(t,frame,rotation);
  }
}
export function forks(role,j,node,p,home){
  const {z,dist}=carriage;
  node.quaternion.copy(home);
  if(role==='plunger')node.scale.z=max(.001,(z-.045-.702)/.69);
  if(role==='back')node.position.z=z-.093;
  if(role==='rail'){
    node.position.y=-dist;node.position.z=z-.0115;
  }
  if(role==='slide'){
    node.position.z=z-.012-.002*j;
    node.position.x=p.x+Math.sign(p.x)*(.024-.012*j);
    node.position.y=-.113-(dist-cartContact)*(.968*j+.57)/3;
  }
}
function surface(t){
  if(t>40)return mix(u1,hotEnd,smooth(t,46.74,47.984));
  return hotEnd-layerDepth(t)-(hotEnd-.161-u1)*smooth(t,5.506,6.257);
}

// Slicer clock. Traverse each print band clockwise, with the nozzle held
// at one height. The bed descends by the thickness of the deposited band.
const rotor=[[-.268,-.224],[.268,-.224],[.268,.224],[-.268,.224]];
const top=[0,.031,.063,.101,.131,.159];
function cycle(t){
  const z=clamp((t-.173)/5.226)*21;
  const i=floor(z),u=z-i;
  return [i,u];
}
function layerDepth(t){
  const [i,k]=cycle(t);
  if(!i)return k*.038;
  const j=min(3,floor((i-1)/5)),turn=(i-1)%5;
  const h=[.038,.063,.101,.131][j],dh=[.024,.03,.023,.011][j];
  if(i===21)return .161;
  if(!turn)return max(h,top[j+1]+k*dh);
  if(turn===1)return top[j+1]+mix(dh,top[j+2]-top[j+1]+.002,k);
  return top[j+2]+.002;
}
function nozzle(t){
  const [i,k]=cycle(t),move=1-smooth(t,5.398,5.693)+smooth(t,47.662,48);
  function trace(j,v){
    if(j<1||!((j-1)%5))return [.049*sin(tau*v),.201*sin(tau*v)];
    const s=(j-2)%5,A=rotor[s];
    const f=tau*v+atan2(-A[1],-A[0]);
    return [A[0]+.191*cos(f),A[1]+.191*sin(f)];
  }
  const [x,y]=trace(i,min(1,k*1.266)),[a,b]=trace(i+1,0);
  const v=smooth(k,.791,1);
  // -90 degrees on the U1. Local machine dimensions are scaled in Blender.
  nose.x=mix(-.478,mix(y,b,v)/.859,move)*.859;
  nose.y=mix(.117,-mix(x,a,v)/.859,move)*.859;
}
export function printing(t,task,a,b,node,p,home){
  node.quaternion.copy(home);
  if(task==='bed')node.position.z=surface(t)-1.051+.004295;
  if(task==='spool'){
    const v=clamp((t-.173)/5.226),turn=2*PI*clamp(4*v-a);
    node.rotateX(b*turn);
  }
  if(task==='tool'||task==='gantry'){
    nozzle(t);
    node.position.set(task==='tool'?nose.x:0,nose.y,0).applyQuaternion(home);
    node.position.z=p.z;
  }
}
export const benchBasis=new Quaternion().setFromEuler(e.set(0,0,9*deg));
const working=vector().set(bench[0],bench[1],1.064+.818).add(vector().set(-.38,.116,0).applyQuaternion(benchBasis));
const zaxis=new Vector3(0,0,1);
export function craft(t,kind,arg,node,p,home,tools){
  node.quaternion.copy(home);
  if(kind==='frame'){
    node.position.copy(frame);node.quaternion.copy(rotation);
    if(t>=47.29)node.scale.setScalar(.00001);
  }else if(kind==='hatch'){
    node.rotateY(arg*1.76*open(t));
  }else if(kind==='pad'){
    node.position.z=platform(t);
  }else if(kind==='layer'){
    const [j,k]=cycle(t);
    const grow=clamp(j-arg+k);
    if(!grow)node.scale.setScalar(.00001);
    else node.scale.z=grow;
  }else if(kind==='module'){
    if(t>=26.607&&t<47.29){
      node.position.copy(frame);node.quaternion.copy(rotation);
    }else{
      node.position.copy(tools.core).applyQuaternion(benchBasis).add(working);
      node.quaternion.copy(benchBasis).multiply(tools.seat);
    }
  }else if(kind==='prop'){
    const seconds=turnTime(t);
    const dir=arg%2?1:-1;
    node.quaternion.setFromAxisAngle(zaxis,dir*tau*seconds+arg*.937);
  }else if(kind==='link'){
    node.scale.setScalar(.0001+.9999*gate(t,27.489,27.57,46.418,46.519)*(.7+.29*cos(t*19)));
  }
}
function turnTime(t){
  const span=(x,n)=>x<=0?0:x>=n?x-.5*n:x*x*x/(n*n)*(1-.5*x/n);
  // 8.5 turns/s. Three blades per rotor, alternating handedness.
  return (span(t-29.831,1.252)-span(t-44.136,1.284))*119/(44.136-29.831+.016);
}
