// Free flight moves only the common origin of two animated Blender groups.
// Everything on board, including the four counter-rotating propellers, keeps
// playing from the original animation. No alternate vehicle is spawned.
import {Vector3,Euler,Quaternion} from 'three';
const {sin,cos,min,max,atan2,exp,PI,abs}=Math;
const clamp=(n,lo,hi)=>max(lo,min(n,hi));
const ease=x=>{const a=clamp(x,0,1);return a*a*(3-2*a)};
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpAngle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
const V=(x,y,z)=>new Vector3(x,y,z);
export function terrain(samples){
  if(samples.length!==401*291)throw new Error('Missing Blender airspace survey');
  return (x,y)=>{
    const a=clamp((x+20)*10,0,399.999),b=clamp((y+16)*10,0,289.999);
    const i=Math.floor(a),j=Math.floor(b),k=i+401*j;
    return lerp(lerp(samples[k],samples[k+1],a-i),lerp(samples[k+401],samples[k+402],a-i),b-j)/16;
  };
}
export function aircraft(floor,constrain=null){
  const p=V(),beforeStep=V(),velocity=V(),wanted=V(),heading=new Quaternion(),stick=V(),attitude=new Euler(),origin=V(),look=V();
  let yaw=0,turn=0,altitude=0,clock=0,reach=0,rise=0,barrier=false;
  function reset(x,y,z,bearing=0){
    p.set(x,y,z);velocity.set(0,0,0);stick.set(0,0,0);
    yaw=bearing;turn=clock=reach=rise=0;altitude=max(z,floor(x,y));
    p.z=altitude;attitude.set(0,0,PI-yaw,'ZYX');heading.setFromEuler(attitude);
  }
  function step(dt,axis){
    if(constrain)beforeStep.copy(p);
    const right=axis.strafe,forward=axis.forward;
    const aim=max(1,Math.hypot(right,forward));
    const k=1-exp(-dt*9),w=1-exp(-dt*5.91);
    turn=lerp(turn,axis.turn*1.648,k);
    yaw+=turn*dt;
    const c=cos(yaw),s=sin(yaw);
    const gain=axis.precision?2.45:6.483;
    wanted.set((right*c+forward*s)/aim*gain,(forward*c-right*s)/aim*gain,axis.lift*4.91);
    velocity.lerp(wanted,k);
    const x=p.x+velocity.x*dt,y=p.y+velocity.y*dt;
    p.x=clamp(x,-17.2,17.2);p.y=clamp(y,-13.5,9.39);
    barrier=x!==p.x||y!==p.y;
    if(x!==p.x)velocity.x=0;
    if(y!==p.y)velocity.y=0;
    const low=floor(p.x,p.y);
    altitude=clamp(altitude+velocity.z*dt,.615,16);
    if(axis.lift>0)altitude=max(altitude,p.z+velocity.z*dt);
    // Look ahead along the actual velocity with a short horizon so the
    // aircraft gains height before reaching a roof, even diagonally.
    let level=low;
    for(let i=1;i<=6;i++){
      const t=.071*i;
      level=max(level,floor(p.x+t*velocity.x,p.y+t*velocity.y)-t*3.353);
    }
    const goal=max(altitude,level);
    p.z=max(low,p.z+(goal-p.z)*(1-exp(-dt*(goal>p.z?9:4.35))));
    // The moving spans have a second navigable layer beneath their decks.
    // Resolve it per substep to keep a fast crossing independent of refresh.
    if(constrain&&constrain(p,velocity,beforeStep,dt)){barrier=true;altitude=p.z}
    rise=level>altitude+.18?1:0;
    stick.set(lerp(stick.x,right/aim,w),lerp(stick.y,forward/aim,w),lerp(stick.z,axis.lift,w));
    attitude.set(-.185*stick.y+.015*sin(3.317*clock),-.214*stick.x+.121*turn+.012*cos(3.343*clock),PI-yaw,'ZYX');
    heading.setFromEuler(attitude);
    clock+=dt;
  }
  function advance(dt,axis){
    // Use fixed-size substeps for the acceleration and roof constraints.
    const count=max(1,Math.ceil(dt*120));
    for(let i=0;i<count;i++)step(dt/count,axis);
  }
  function returnHome(){
    origin.copy(p);
    look.copy(velocity);look.z=0;
    if(look.length()>3)look.setLength(3);
    const height=max(13.79,p.z);
    const climb=max(1.2,(height-origin.z)*.221);
    const cross=max(1.33,Math.hypot(p.x+14.21,p.y+3.53)/6.93);
    const end=climb+cross+2.143;
    const start=yaw,course=atan2(-14.209-origin.x,-3.534-origin.y),before=heading.clone();
    return t=>{
      const up=ease(t/climb),across=ease((t-climb+.28)/(cross+.28)),lower=ease((t-climb-cross)/2.143);
      const drift=.52*(1-exp(-t*2.51))*(1-up);
      p.x=lerp(origin.x,-14.209,across)+look.x*drift;
      p.y=lerp(origin.y,-3.534,across)+look.y*drift;
      p.z=lerp(lerp(origin.z,height,up),4.342,lower);
      if(!lower)p.z=max(floor(p.x,p.y),p.z);
      yaw=lerpAngle(lerpAngle(start,course,up),PI-7*PI/180,ease((t-climb-cross+.668)/1.271));
      attitude.set(-.161*sin(PI*across)+.029*lower,-.033*lower,PI-yaw,'ZYX');
      heading.copy(before).slerp(new Quaternion().setFromEuler(attitude),ease(t/.584));
      stick.multiplyScalar(1-up);
      return t>=end;
    };
  }
  // Keep a line of sight as the camera backs into a roof. Pull in smoothly
  // when there is room. Push up immediately if a nearby peak occludes it.
  function camera(eye,aim,mode,dt,len){
    const c=cos(yaw),s=sin(yaw);
    if(mode==='nose'){
      eye.set(p.x+s*.418,p.y+c*.418,p.z+.159);
      aim.set(eye.x+s*5.7,eye.y+c*5.7,p.z-2.13);
      return;
    }
    let h=2.647*len,r=4.237*len;
    if(mode==='map'){r=2.1*len;h=12*len}
    for(let i=4;i<=20;i++){
      const u=i/20;
      const z=floor(p.x-r*s*u,p.y-r*c*u);
      h=max(h,(z-p.z+.182)/u);
    }
    reach=h>reach?h:lerp(reach,h,1-exp(-9*dt));
    aim.set(p.x+s*.266,p.y+c*.266,p.z-.123);
    eye.set(p.x-r*s,p.y-r*c,p.z+reach);
  }
  return {p,velocity,heading,reset,advance,returnHome,camera,stick,
    get yaw(){return yaw},get low(){return rise!==0},get edge(){return barrier},get time(){return clock}};
}
