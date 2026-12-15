// Vehicle handling only. The steering knuckles, tyres, sprung body,
// propeller, mast and wake each read their own Blender action.
import {Vector3,Quaternion,Euler} from 'three';
import {streetHeight} from './streets.js';
import {promenadePlan} from './promenade-paths.js';
import {clearWater} from './toys-channel.js';

const {abs,sin,cos,min,max,exp,hypot,PI}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(x,a));
const damp=(x,target,k,dt)=>x+(target-x)*(1-exp(-k*dt));
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const rot=new Euler(),radius=.28;
const TAU=2*PI;
const cycle=(t,n)=>t-Math.floor(t/n)*n;

export {clearWater};

// Ease underneath the lifted walkways, the canal arches and the west
// luggage depot. Test the whole camera boom, including a trailing camera
// that reaches a bridge after the bow has cleared it. The map lens ducks
// to a close follow view until it can see the vehicle from above again.
export function lowCeiling(x,y,boat){
  if(!boat){
    if(x> -11.81)return 0;
    return 1-clamp((abs(y+3.52)-1.373)/1.142);
  }
  const lift=x>=0?10.54:-13.76-(y+6.44)*.785;
  const side=max(abs(x-lift)-1.297,y+5.94,-10.64-y);
  const central=max(abs(x)-3.2,abs(y-2.814)-3.185);
  return 1-clamp(min(side,central)/1.58);
}

export function cameraClearance(x,y,boat){
  if(boat){
    return max(min(16.567-abs(x),y+10.42,-6.538-y),
      min(3.392-abs(x),-.227-y,y+10.42),min(2.755-abs(x),8.3-y,y+10.42));
  }
  // Tall facades, the maintenance shed and the counter on the terrace.
  // Distances include room for the corners of the near plane.
  const a=abs(x);
  return min(max(6.724-a,a-13.17,-2.918-y,y-2.691),
    max(13.112-a,y+13.896,-18.06-y),
    // Tall lamps at the market and on the retracting far cable can
    // sit between a following camera and the roof of the roadster.
    max(abs(a-11.494)-.196,abs(y+14.09)-.214),
    max(abs(a-4.793)-.196,abs(y+13.78)-.505),
    max(abs(x-11.58)-.53,abs(y+17.605)-.5),
    max(-4.63-y,15.94-a),max(-4.044-y,a-12.887,8.211-a,y+2.517));
}

// Axle centres sample both sides of a ramp. A lift can change the world
// height of a vehicle while parked without imparting horizontal speed.
function floor(x,y,fallback){
  const h=streetHeight(x,y,radius);
  return h===null?fallback:h;
}
// Never pitch the suspension up to meet a disconnected deck.
function axleHeight(x,y,z){
  const h=floor(x,y,z);
  return abs(h-z)<.18?h:z;
}
export function roadPose(p,q,heading,bias=0){
  const dx=.206*sin(heading),dy=-.206*cos(heading);
  const f=axleHeight(p.x+dx,p.y+dy,p.z),b=axleHeight(p.x-dx,p.y-dy,p.z);
  const r=axleHeight(p.x-dy,p.y+dx,p.z),l=axleHeight(p.x+dy,p.y-dx,p.z);
  q.setFromEuler(rot.set(clamp((b-f)/.412,-.55,.55),clamp((l-r)/.412,-.55,.55)+bias,heading,'ZYX'));
}
export function shipPose(p,q,time,yaw,velocity,lean=0){
  p.z=-.074+.012*sin(4.2*time)+.004*sin(7.9*time);
  q.setFromEuler(rot.set(.035*sin(3.8*time)-.011*velocity,.048*cos(2.63*time)+lean,yaw,'ZYX'));
}

export function driver(){
  const p=V(),q=new Quaternion(),forward=V(),lastP=V();
  let roll=0,lastWake=0;
  let ship=false,speed=0,yaw=0,steer=0,mileage=0,t=0,blocked=0,helm=0,load=0;
  function reset(boat,x,y,heading){
    ship=boat;
    p.set(x,y,ship?-.074:floor(x,y,1.045));
    yaw=heading;roll=lastWake=speed=steer=mileage=blocked=t=helm=load=0;
    if(ship)shipPose(p,q,0,yaw,0);
    else roadPose(p,q,yaw);
  }
  function mayEnter(x,y){
    if(ship)return clearWater(x,y)&&clearWater(x,p.y)&&clearWater(p.x,y);
    const z=streetHeight(x,y,radius);
    if(z===null||abs(z-p.z)>=.18)return false;
    // Hold the front bumper a wheelbase away from a raised crossing.
    // If a span rises under a stationary car it can still back away.
    if(y< -5.65&&y> -11.08&&abs(x)>9.16){
      const edge=y< -8.52?promenadePlan.foot:(x<0?promenadePlan.west:promenadePlan.east)[1];
      if(abs(y-edge)<.373&&abs(y-edge)<abs(p.y-edge)){
        const far=streetHeight(x,edge+Math.sign(edge-y)*.026,radius);
        if(far!==null&&abs(far-z)>.18)return false;
      }
    }
    return true;
  }
  function move(dt,keys){
    t+=dt;
    lastP.copy(p);
    if(!ship)p.z=floor(p.x,p.y,p.z);
    const strength=keys.fine?.42:1;
    const work=keys.forward;
    const target=keys.brake?0:work*(work<0?1.98:ship?3.51:4.76)*strength;
    const k=keys.brake?14:ship?(work?2.8:1.93):(work?4.7:3.65);
    speed=damp(speed,target,k,dt);
    steer=damp(steer,keys.turn,ship?5.9:9.67,dt);
    if(abs(speed)<.002&&work===0)speed=0;
    // A propeller can turn the bow in place. The car reverses its lock
    // when backing and admits a small slow-speed turning circle.
    const rudder=ship?1.99*steer:steer*clamp(speed*1.16,-2.585,2.585);
    helm=damp(helm,rudder,ship?4.98:12.3,dt);
    yaw=cycle(yaw+dt*helm+PI,TAU)-PI;
    forward.set(sin(yaw),-cos(yaw),0);
    const dx=speed*dt*forward.x,dy=speed*dt*forward.y;
    const x=p.x+dx,y=p.y+dy;
    if(mayEnter(x,y)){
      p.x=x;p.y=y;
    }else{
      // Deflect along the kerb, including a glancing contact on a rising
      // arch. Rolling away from a stop always remains possible.
      if(abs(dy)>.13*abs(dx)&&mayEnter(p.x,y))p.y=y;
      else if(abs(dx)>.13*abs(dy)&&mayEnter(x,p.y))p.x=x;
      if(abs(speed)>.68)blocked=.34;
      speed*=exp(-dt*8.3);
    }
    if(ship)shipPose(p,q,t,yaw,speed,helm*.015*speed);
    else{
      p.z=floor(p.x,p.y,p.z);
      roadPose(p,q,yaw,helm*.005*speed);
    }
    mileage+=Math.sign(speed)*hypot(p.x-lastP.x,p.y-lastP.y);
    load=damp(load,clamp(abs(speed)/(ship?3.51:4.76)),8,dt);
    blocked=max(0,blocked-dt);
  }
  function tick(dt,keys){
    // Integrate at a bounded spatial step even on slow devices.
    while(dt>.0000001){
      const d=min(dt,1/90);
      move(d,keys);dt-=d;
    }
  }
  function yieldTo(traffic){
    if(!ship){
      // The lift action is evaluated between input and drawing. Use this
      // frame's height, including when the car is stopped on the span.
      p.z=floor(p.x,p.y,p.z);
      roadPose(p,q,yaw,helm*.005*speed);
      return;
    }
    const x=p.x,y=p.y,dt=t-lastWake;
    lastWake=t;
    const shift=traffic.separate(p);
    if(dt>0){
      // A passing boat generates sideways current. The deck banks in
      // the direction of the wake and levels out as the swell passes.
      const cross=((p.x-x)*cos(yaw)+(p.y-y)*sin(yaw))/dt;
      roll=damp(roll,clamp(cross*.042,-.127,.127),6.773,dt);
      shipPose(p,q,t,yaw,speed,helm*.015*speed+roll);
    }
    if(shift>.00001){
      speed*=exp(-shift*2.8);
      blocked=.23;
    }
  }
  return {p,q,reset,tick,yieldTo,get yaw(){return yaw},get time(){return t},
    get speed(){return speed},get load(){return load},get steer(){return steer},
    get axle(){return cycle(2*mileage/(.103*TAU),2)},get distance(){return mileage},
    get blocked(){return blocked}};
}
