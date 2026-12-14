// Use the same Blender camera as the Y shortcut. The microphone and
// picture sample this one track, including any edits to its focus keys.
import fs from 'node:fs';
import {Quaternion,Vector3} from 'three';
import {parseReel} from './reel.js';

export function flyalong(){
  const data=fs.readFileSync(new URL('../studies/studio/dolly.reel',import.meta.url));
  const reel=parseReel(data.buffer,data.byteOffset),duo=reel.tracks.find(tr=>tr.id===3);
  if(!duo||reel.fps!==60||reel.length!==2881)throw Error('Expected the 48-second Fly with Duo camera');
  const aim=new Vector3(),back=new Vector3(),q=new Quaternion(),degrees=180/Math.PI;
  return time=>{
    const t=time%48;
    const v=duo.sample(reel.frame(t)),radius=v[10];
    q.fromArray(v,3).normalize();
    back.set(0,0,1).applyQuaternion(q);
    aim.fromArray(v).addScaledVector(back,-radius);
    const pan=Math.atan2(back.x,-back.y)*degrees,tilt=Math.asin(back.z)*degrees;
    return [t,.254,[aim.x,aim.y,aim.z,radius,pan,tilt]];
  };
}
