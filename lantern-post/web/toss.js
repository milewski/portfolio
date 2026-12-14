// The Blender shape keys and the parcel sockets share these three paths.
// Coordinate convention is the centre of a container, in the Kraken's space.
import {Vector3,Euler} from 'three';
import scene from '../source/sling.json' with {type:'json'};
import {PI,tau,step,ease,mix,gate,sin,cos,bell,clamp,max,min} from './incident-score.js';
export const [dockX,dockY]=scene.anchor;
export const slings=scene.arms;
export const rescueStart=20.291,rescuePeriod=2.82;
const snatch=slings.map(s=>({
  ...s,stages:[s.tap-1.238,s.tap-.484,s.tap,s.tap+.54,s.tap+1.124,s.tap+1.876,
    s.throw-.351,s.throw,s.throw+.272,s.throw+1.121],
  tow:rescueStart+(4-s.slot)*rescuePeriod
}));
const route=Array.from({length:6},(_,k)=>snatch.find(s=>s.slot===k));
const quayX=-6.42,quayY=-5.491,boom=2.2,angle=1.157;
const waterX=quayX-boom*cos(angle),waterY=quayY-boom*sin(angle);
const height=.2415;
const local=new Vector3(),offset=new Vector3(),r=new Euler();
const holdWeight=(t,i,k)=>{
  const a=snatch[i].stages;
  return step(t,a[k],a[k+1])-step(t,a[k+1],a[k+2]);
};
export function handWeights(t,i,w){
  let weight=0;
  for(let j=0;j<8;j++){
    const value=holdWeight(t,i,j);
    w[j+3]=value;weight+=value;
  }
  return clamp(weight);
}

function trolley(f,t){
  // Reverse the order of the recovery pass so each parcel can roll back
  // one more stop, leaving the loading end free for the next one.
  const age=(t-rescueStart)/rescuePeriod;
  if(age<0||age>=3)return;
  const p=age-Math.floor(age);
  f.angle=angle*gate(p,.001,.219,.496,.734);
  f.hook=3.446-(3.446-.345)*gate(p,.209,.339,.381,.489)
              -(3.446-1.706)*gate(p,.719,.823,.868,.987);
  f.radius=boom;
}
function centre(n,x,y,z,scale=1,a=0,b=0,c=0){
  n.quaternion.setFromEuler(r.set(a,b,c,'ZYX'));
  offset.set(0,0,height*scale).applyQuaternion(n.quaternion);
  n.position.set(x,y,z).sub(offset);
  n.scale.setScalar(scale);
}
export function releasePoint(s,u,out){
  const from=s.path[5],landX=s.land[0],landY=s.land[1];
  const z=mix(from[2],.102,u)+4*s.height*u*(1-u);
  return out.set(mix(dockX+from[0],landX,u),mix(dockY+from[1],landY,u),z);
}
function move(t,f,n,slot){
  const s=route[slot];
  if(!s||t<s.tap)return false;
  const elapsed=t-s.throw;
  const tow=(t-s.tow)/rescuePeriod;
  if(tow>=1.386)return false;
  if(elapsed<0){
    local.set(0,0,0);
    for(let j=0;j<6;j++)local.addScaledVector(offset.fromArray(s.path[j]),holdWeight(t,s.id,j+1));
    const bow=gate(t,s.tap+.47,s.tap+1.397,s.throw-.343,s.throw);
    centre(n,dockX+local.x,dockY+local.y,local.z,1,0,0,(s.id-1)*.178*bow);
  }else if(elapsed<s.flight){
    const u=elapsed/s.flight;
    releasePoint(s,u,local);
    const spin=tau*u;
    centre(n,local.x,local.y,local.z,1+.235*sin(PI*u),
      s.spin[0]*spin,s.spin[1]*spin,s.spin[2]*spin);
  }else if(tow<.354){
    const age=elapsed-s.flight,phase=t*3.91+2.345*s.id;
    const drift=ease(age,0,5.317);
    const towIn=step(tow,-1.427,.336);
    const x=mix(s.land[0],s.float[0],drift),y=mix(s.land[1],s.float[1],drift);
    const wobble=(1-towIn)*ease(age,0,.068);
    const bob=.1035+wobble*(.046*sin(phase)+.269*Math.exp(-2.237*age)*sin(11.747*age-PI*.967));
    centre(n,mix(x,waterX,towIn)+.084*wobble*sin(phase*.72),
      mix(y,waterY,towIn)+.146*wobble*cos(phase*.496),bob,
      1,wobble*.116*sin(phase),wobble*.19*cos(phase),wobble*.247*sin(.63*phase));
  }else if(tow<.849){
    centre(n,quayX-f.radius*cos(f.angle),quayY-f.radius*sin(f.angle),f.hook-height);
  }else{
    const x=mix(-8.62,-8.62-.928*(slot-2),step(tow,.927,1.373));
    centre(n,x,quayY,1.223+height);
  }
  return true;
}
export function recover(f,t){
  trolley(f,t);
  if(t>=7.445&&t<rescueStart+3.401*rescuePeriod)f.override=(n,slot)=>move(t,f,n,slot);
}
