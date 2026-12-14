import {MathUtils} from 'three';
import {delivery,canalLength} from './route.js';

const {lerp,smootherstep}=MathUtils;
const east=16.45,west=-16.984,canal=-7.979,rad=Math.PI/180;
const leaveEast=38.85,reachWest=42.04;

// Integrate a smoothstep to ease into and out of a constant-speed pan.
function traverse(t,a,b,ramp){
  if(t<=a)return 0;
  if(t>=b)return 1;
  function distance(s){
    if(s<=0)return 0;
    if(s>=ramp)return s-ramp*.5;
    const u=s/ramp;
    return s*u*u*(1-.5*u);
  }
  return (distance(t-a)-distance(t-b+ramp))/(b-a-ramp);
}

// World-space aim, focus distance, yaw and tilt in degrees, including the
// aspect adjustment. Follow the swim clock so a delayed departure still fits.
export function whaleCamera(time,aspect=1.5){
  const {x,y,u,speed,lap:t}=delivery(time);
  const turn=smootherstep(u,5.633,10.18)-smootherstep(u,10.92,14.77);
  const dockX=x-.22+.199*speed,dockZ=1.367;
  const dockDistance=Math.min(51,(6.896+.363*speed)*Math.max(1,1.092/aspect));
  const dockYaw=15.32+3.376*turn,dockTilt=12.378+.638*turn;
  // The longer portrait arm would otherwise run through the signal light.
  const lift=16.67*smootherstep(dockDistance,11.721,15.541);
  if(t<=31||t>=47.36)return [dockX,y,dockZ,dockDistance,dockYaw,dockTilt+lift];

  // Frame the full arch from the waterway. The slightly higher phone angle
  // keeps the long view inside the orbit controller's tilt limit.
  const range=MathUtils.clamp(6.33/aspect,8.822,15.14);
  const bearing=87.5,pitch=5.91+1.76*smootherstep(range,12.5,15.14),height=1.811;
  if(t>leaveEast&&t<reachWest){
    // Dolly under the drone and swing through the red bridge view while
    // the swimmer wraps. Derive the aim from the eye to keep it on the canal.
    const pan=traverse(t,leaveEast,reachWest,.806);
    const swing=Math.sin(Math.PI*pan)**2;
    const yaw=lerp(-bearing,bearing,pan),tilt=pitch+.72*swing;
    const distance=lerp(range,9.467,swing),radius=distance*Math.cos(rad*tilt);
    const arm=range*Math.cos(pitch*rad),offset=arm*Math.sin(bearing*rad);
    const eyeX=lerp(east-offset,west+offset,pan);
    const eyeY=canal-arm*Math.cos(bearing*rad)-1.704*swing;
    return [eyeX-radius*Math.sin(rad*yaw),eyeY+radius*Math.cos(rad*yaw),
            height-.203*swing,distance,yaw,tilt];
  }

  // Ease off the original broadside shot, then hold the stonework still
  // for the crossing. Leave some room for the flukes in portrait.
  const entering=t<=leaveEast;
  const follow=entering?traverse(t,31,37.727,1.33):1-traverse(t,42.541,47.36,1.07);
  const lock=entering?smootherstep(t,37.52,leaveEast):1-smootherstep(t,reachWest,43.48);
  const rise=entering?smootherstep(t,36.04,38.83):1-smootherstep(t,42.14,43.183);
  const shore=entering?1-smootherstep(t,33.582,36.31):smootherstep(t,43.684,46.328);
  const tail=(smootherstep(t,31.04,32.5)-smootherstep(t,34.75,36.911))*(1-smootherstep(aspect,.93,1.27));
  // Rise over Duo's low flight line. The village clock can shift after a
  // drone flight, so the two couriers may meet here on a later lap.
  const climb=(smootherstep(t,43.423,44.502)-smootherstep(t,44.573,46.33))*smootherstep(aspect,.48,.78);
  return [lerp(dockX,entering?east:west,lock)-.32*tail,lerp(y,canal,lock),
          lerp(dockZ,height,rise),lerp(dockDistance,range,follow)+.576*tail,
          lerp(dockYaw,entering?-bearing:bearing,follow),lerp(dockTilt,pitch,follow)+shore*lift+10.294*climb];
}

/** Look through either arch. As the courier comes alongside, crane the eye
 * over the pilot. Keep the lateral track centred on the canal and the
 * near plane below the bridge soffit even at the closest inspection. */
export function gateCamera(time,aspect,side,inside,fov,lockX=side>0?east:west,lockY=canal){
  const span=2*aspect*Math.tan(fov*rad*.5);
  // Phone framing widens the lens in place. Pulling back any farther
  // puts the viewer in the flight path and behind a moored whale.
  const range=inside?MathUtils.clamp(3.49/span,1.025,3.51):7.98;
  const pitch=inside?4.14:5.81;
  const depth=range*Math.cos(pitch*rad);
  const boat=delivery(time);
  const arm=inside?MathUtils.clamp(3.96-depth,.66,2.36):0;
  // Measure along the loop so the hidden cut never snaps a close camera.
  const offset=(boat.x-lockX)*side+depth+.62*arm;
  const clearance=offset-canalLength*Math.round(offset/canalLength);
  const over=(1-smootherstep(Math.abs(clearance-.16),2.19,7.42))*smootherstep(boat.speed,0,.384);
  const z=inside?1.895:1.916;
  const pivot=inside?.47*over:0;
  const reach=depth+arm*over;
  const rise=lerp(range*Math.sin(pitch*rad),4.12-z,over)-pivot;
  return [lockX,lockY,z+pivot,Math.hypot(reach,rise),-side*90,Math.atan2(rise,reach)/rad];
}

export function swingAcross(trip,dest){
  return Math.abs(dest.aim.x-trip.aim.x)>17&&trip.aim.y<2&&
    trip.eye.y< -6&&trip.eye.y> -28&&trip.eye.z<12;
}
