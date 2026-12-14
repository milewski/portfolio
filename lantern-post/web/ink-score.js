// The flight, hand-off points and split page live in the Blender actions.
// The player keeps its own camera and clock so an interruption can be skipped.
import {Vector3} from 'three';
import {PI,sin,cos,ease,gate,step,mix,clamp,bell,max} from './incident-score.js';
import {loading} from './freight.js';

export const inkDuration=24.8,delayInk=25;
const lap=t=>t-48*Math.floor((t+7.44)/48);
const start=3.26,hold=9.603,back=21.79;
const stall=(t,a,w)=>{
  const h=clamp((t-a)/w);
  return max(0,t-a-w)+w*h*h*h*(1-h*.5);
};
export function boarding(origin){const v=lap(origin);return v>=3.22&&v<4.127}
export function towage(t,origin){
  const align=origin-lap(origin)+start;
  if(t<1.841)return origin+t+(boarding(origin)?(align-origin)*step(t,.001,1.787):0);
  return align+t-stall(t,hold-start-.415,.83)+stall(t,back-.415,.83);
}
export const inkElapsed=(t,origin)=>towage(t,origin)-origin;
// On phones keep the whole catch in shot, then push in on the eye and the
// escape. Both cameras use the same gate so that the grab points stay pinned.
export function stageHeight(aspect,t){
  const tight=1-ease(aspect,.56,1.412);
  const close=6.17*gate(t,1.955,3.482,4.215,5.946)+3.92*gate(t,14.498,15.717,17.73,18.696);
  return Math.max(12,(19.867-tight*(3.461+close))/aspect);
}
export function inkCues(t,origin){
  const trip=origin-lap(origin);
  // Only the dock has to hit fixed marks. Every pedestrian, driver and
  // workshop action carries on from the state before the interruption.
  const quay=towage(t,origin),scene=origin+t;
  const curtain=boarding(origin)?0:gate(t,1.514,1.779,1.923,2.61);
  const fright=gate(t,4.284,5.168,18.225,18.74);
  const gasp=gate(t,5.316,5.567,15.923,16.293)+gate(t,18.411,18.684,19.051,19.393);
  const worry=gate(t,4.83,5.133,16.204,16.544);
  const run=gate(t,12.543,13.084,14.299,14.689)+gate(t,18.419,18.877,19.851,20.326);
  // The press finishes the fifth parcel and holds. The rollers restart
  // only when the normal timetable catches up, so no crate runs in reverse.
  const belt=t<20?quay+step(t,5.9,8.226)*1.576:
    trip+hold+1.576+stall(quay-trip,hold+1.426,.3);
  const darkness=gate(t,.796,3.549,20.569,23.218);
  const impacts=[4.833,5.244,10.31,11.341,12.284,13.09,14.47,17.319,18.907,19.796,21.625,22.761];
  let shock=0;
  for(let j=0;j<impacts.length;j++)
    shock+=bell(t,impacts[j],j===7?.338:.142)*[.69,.99,.364,.378,.794,.44,.418,1,.373,.837,.77,.273][j];
  return {t,origin,quay,swim:quay,scene,curtain,gasp,fright,worry,run,darkness,shock,
    handoff(b){
      const leap=bell(t,5.306,.174);
      b.pitch-=.114*leap;b.z+=.211*leap;
      b.phase+=run*12.57*t;b.speed+=run;b.run+=run;
      b.freight=loading(quay,b,belt);
    }};
}

export function inkCamera(cam){
  const eye=cam.clone(),goal=new Vector3(0,0,3),aim=new Vector3(),rel=new Vector3();
  eye.layers.enable(1);
  return ({t},origin)=>{
    const w=step(t,0,1.682)-step(t,22.913,inkDuration);
    const aspect=cam.aspect;
    const fov=360/PI*Math.atan(Math.tan(36.35*PI/360)*stageHeight(aspect,t)/12);
    aim.lerpVectors(origin,goal,w);
    rel.copy(cam.position).sub(origin);
    const a=Math.atan2(rel.x,-rel.y),b=Math.atan2(rel.z,Math.hypot(rel.x,rel.y));
    const r=mix(rel.length(),34.764,w)+origin.distanceTo(goal)*3.89*w*(1-w);
    const az=a+Math.atan2(sin(-a),cos(-a))*w;
    const el=mix(b,16*PI/180,w);
    eye.position.set(sin(az)*cos(el),-cos(az)*cos(el),sin(el)).multiplyScalar(r).add(aim);
    eye.fov=mix(cam.fov,fov,w);eye.aspect=aspect;eye.updateProjectionMatrix();
    eye.lookAt(aim);eye.updateMatrixWorld();
    return {eye,range:r};
  };
}
