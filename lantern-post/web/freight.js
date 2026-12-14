// One clock drives the code, the switch contacts, the press, the crane and
// the six deck sockets. Seeking or replaying never creates a second parcel.
import * as T from 'three';
export const languages=['JavaScript','TypeScript','Rust','PHP','Flutter','Dart'];
export const readyAt=[-6.95,-3.75,-.55,4.25,9.05,13.85];
export const period=4.8,lockTime=40.56;
const {sin,cos,floor,PI}=Math;
const mod=(t,n)=>((t%n)+n)%n;
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,f)=>a+(b-a)*f;
function step(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
const pulse=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
const zeroOrder=[1,3,4,2,0,5];
let salt=0,lastTrip=NaN,current,next;
// Fixed seed for the film, Blender, GLB and proof frames. In the live
// viewer a new shuffle is dealt on each trip, including after rewinding.
export function seedFreight(value){salt=value|0;lastTrip=NaN}
export function manifest(trip){
  if(!salt)return zeroOrder;
  const order=[0,1,2,3,4,5];
  let s=(salt^Math.imul(trip+1,0x9e3779b1))|0;
  const shuffle=n=>{
    s=(s+0x6d2b79f5)|0;
    let x=Math.imul(s^(s>>>15),1|s);x^=x+Math.imul(x^(x>>>7),61|x);
    return floor(n*((x^(x>>>14))>>>0)/4294967296);
  };
  // Adjacent manifests always start with different languages.
  const first=mod((salt>>>0)+trip*5,6);
  order[0]=first;order[first]=0;
  for(let j=5;j>1;j--){
    const other=1+shuffle(j);[order[other],order[j]]=[order[j],order[other]];
  }
  return order;
}
const pivotX=-6.42,pivotY=-5.491,arm=2.2,bed=1.223,top=1.45,high=3.446;
const exitX=-11.492,stopX=pivotX-arm,width=.574,height=.483,clearance=.0001;
const tmp=new T.Vector3(),turn=new T.Euler(),base=new T.Vector3(),contact=new T.Vector3(),offset=new T.Vector3();
function deck(point,slot,boat){
  const x=-.526+width*(slot%3),z=top+height*floor(slot/3);
  point.set(x,0,z).applyEuler(turn.set(boat.roll,boat.pitch,boat.yaw,'ZYX'));
  point.x+=boat.x;point.y+=boat.y;point.z+=boat.z;
  return point;
}
function wheel(t){
  let truck=0,age=Infinity;
  for(const at of readyAt)if(t>=at){age=t-at;truck++}
  return {count:truck,elapsed:age,lift:pulse(age,0,.59,2.02,2.64),light:pulse(age,0,.19,1.68,1.947)};
}
// A long compile runs while the canal lock is busy. During the shore
// phase the two paws alternate, with one keystroke per text insertion.
function editor(t,order,incoming,count){
  const index=count%6;
  const lang=(count===6?incoming:order)[index];
  const end=count===6?readyAt[0]+48:readyAt[count];
  const span=index===1||index===2?3.2:4.8;
  const age=t-end+span;
  const building=age<0;
  const idle=building?mod(t-readyAt[5],5.6):0;
  const progress=building?clamp((t-readyAt[5])/(end-span-readyAt[5])):clamp((age-.36)/(span-.63));
  const pause=building?step(idle,2.2,2.85)-step(idle,4.66,5.53):pulse(age,.02,.23,.368,.614);
  const strokes=building?16:span===3.2?16:24;
  const hits=building?Math.min(15.99999,idle/2.4*16):Math.min(strokes-.00001,progress*strokes);
  const look=building?pulse(idle,2.13,2.91,4.49,5.58):pulse(age,0,.27,.6,.949);
  return {index,lang,age,progress,building,hits,strokes,pause,look};
}
export function loading(t,boat,production=t){
  const trip=floor((t+48-lockTime)/48),time=t-48*trip;
  if(trip!==lastTrip){current=manifest(trip);next=manifest(trip+1);lastTrip=trip}
  const station=Math.max(0,Math.min(5,floor(time/period)));
  const v=time-station*period;
  const beltTime=production-48*trip;
  const press=wheel(beltTime);
  const programming=editor(beltTime,current,next,press.count);
  const picked=pulse(v,.018,.463,.571,1.303);
  const lowered=pulse(v,2.426,3.134,3.344,3.937);
  const slew=pulse(v,1.237,2.502,3.856,4.787);
  // At contact the clamp follows both the roll and pitch of the whale.
  // It leaves vertically before the jib returns over the packing rollers.
  deck(base,station,boat);
  offset.set(0,0,height).applyEuler(turn);
  contact.copy(base).add(offset);
  const dx=pivotX-contact.x,dy=pivotY-contact.y;
  const aim=Math.atan2(dy,dx);
  const angle=slew*aim;
  const radius=mix(arm,Math.hypot(dx,dy),slew);
  const hook=high-(high-bed-height)*picked-(high-contact.z)*lowered;
  const lock=pulse(v,2.564,3.126,3.366,3.777);
  const onArm=v>=.48&&v<3.193;
  const loaded=time<0?0:Math.min(6,station+(v>=3.193?1:0));
  return {time,beltTime,trip,order:current,station,v,press,programming,angle,radius,hook,lock,loaded,onArm,
    ready:press.count-loaded-(onArm?1:0)};
}
export function placeCargo(node,index,boat){
  const f=boat.freight,slot=f.order.indexOf(index),age=f.beltTime-readyAt[slot],v=f.time-period*slot;
  const p=node.position;
  node.userData.aboard=false;
  if(f.override?.(node,slot))return;
  if(age<0){
    p.set(exitX,pivotY,.698);
    node.scale.setScalar(clearance);node.quaternion.identity();return;
  }
  if(v<.48){
    let stop=stopX-.928*slot;
    for(let i=0;i<slot;i++)stop+=.928*step(f.time-period*i,.996,1.946);
    p.set(mix(exitX,stop,step(age,.596,1.988)),pivotY,bed-.533*(1-step(age,.006,.59)));
    // Open inside the enclosure just before the rollers lift it into view.
    node.scale.setScalar(clearance+(1-clearance)*step(age,0,.062));
    node.quaternion.identity();
  }else if(v<3.193){
    node.rotation.set(boat.roll*f.lock,boat.pitch*f.lock,boat.yaw*f.lock,'ZYX');
    tmp.set(0,0,height).applyQuaternion(node.quaternion);
    p.set(pivotX-f.radius*cos(f.angle),pivotY-f.radius*sin(f.angle),f.hook).sub(tmp);
  }else{
    deck(p,slot,boat);
    node.rotation.set(boat.roll,boat.pitch,boat.yaw,'ZYX');
    const shrink=1-.99995*boat.hidden;
    p.x=mix(boat.x,p.x,shrink);p.y=mix(boat.y,p.y,shrink);p.z*=shrink;
    node.scale.setScalar(shrink);
    node.userData.aboard=true;
  }
}
export function finger(programming,side){
  const e=programming;
  const count=Math.max(0,e.hits-(side>0?1:0))*.5;
  const key=floor(count)%4,phase=count%1;
  const down=pulse(phase,.041,.133,.188,.303);
  const weight=step(phase,.379,.914);
  return {key,weight,down,rest:e.pause};
}
