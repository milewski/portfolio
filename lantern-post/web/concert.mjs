// The short cut of the concert uses the same dolly and continuous clock
// as the 48 second walk. All editorial boundaries are on 60 Hz keys.
import {Vector3,Quaternion} from 'three';
import fs from 'node:fs';

export const first=20,last=40;
export const cuts=[1200,1407,1467,1597,1681,1815,1910,2237,2400];
const rad=180/Math.PI;
const eye=new Vector3(),q=new Quaternion(),v=new Vector3();
const read=name=>JSON.parse(fs.readFileSync(new URL('../studies/'+name+'-camera.json',import.meta.url)));
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const blend=(a,b,f)=>a.map((x,j)=>x+(b[j]-x)*f);
function aim(key){
  const d=key[8];
  eye.fromArray(key);q.fromArray(key,3).normalize();
  v.set(0,0,1).applyQuaternion(q);
  eye.addScaledVector(v,-d);
  return [eye.x,eye.y,eye.z,d,rad*Math.atan2(v.x,-v.y),rad*Math.asin(v.z)];
}
const light=t=>.212-.082*Math.sin(Math.PI*clamp((t-20)/15))+.252*ease((t-32.25)/7.75);
export function concert(replay=false){
  const keys=read(replay?'concert':'elephpant');
  return time=>{
    const frame=Math.round(Math.max(first,Math.min(last,time))*60);
    const t=frame/60,sun=light(t),walk=aim(keys[frame]);
    if(replay)return [t,sun,walk];
    const [x,y,z,d]=walk;
    const drift=(a,b,start,stop)=>blend(a,b,ease((t-start)/(stop-start)));
    let shot;
    if(frame<cuts[1]){
      // Leave room on the right as the conductor jumps for the organ.
      shot=drift([x-.014,y,z-.104,5.113,16.46,31.4],
                 [x-.129,y,z+.015+.126*ease((t-23)/.35),6.313+.737*ease((t-23)/.35),-9.94,16.13],20.37,22.55);
    }else if(frame<cuts[2]){
      // The keeper travels through the frame, coming to rest at the tuft.
      shot=drift([2.386,2.148,4.019,1.879,-4.46,13.89],
                 [2.391,2.112,3.977,1.477,-6.3,10.79],23.373,24.272);
    }else if(frame<cuts[3]){
      shot=drift([x-.147,y,z-.057,6.474,-11,15.43],
                 [x,y,z,6.375,5.3,7.7],24.321,26.83);
    }else if(frame<cuts[4]){
      shot=drift([2.936,3.189,3.727,3.195,18.917,19.21],
                 [2.994,3.122,3.744,2.75,12.62,13.35],26.226,28.29);
    }else if(frame<cuts[5]){
      shot=drift([x,y,z,6.241,-7.62,10.88],
                 [x+.08,y,z-.035,5.917,-1.87,7.32],27.817,30.39);
    }else if(frame<cuts[6]){
      // Lead the dive a little and hesitate while the droplets rise.
      const a=ease((t-30.21)/.537),b=ease((t-30.862)/.801);
      shot=[x+.077,y-.317,z-.876-.157*(1-a)-.035*b,4.084-.051*a+.123*b,7.21-4.47*b,10.28+.57*a+2.96*b];
    }else if(frame<cuts[7]){
      shot=drift([x+.087,y,z,6.124,-.91,8.75],
                 [x-.174,y,z+.251*ease((t-35.53)/.403),d+.264+.409*ease((t-35.5)/.37),-9.87,14.96],31.91,35.012);
    }else{
      shot=drift([x-.145,y,z-.151,4.386,-39.1,19.11],
                 [x-.111,y-.09,z-.128,5.214,-4.231,25.439],37.456,40.017);
    }
    return [t,sun,shot];
  };
}
