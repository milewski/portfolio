// Sample each follow camera from the Blender reel. Picture and microphone
// read the same track, including any edits made to its focus keys.
import fs from 'node:fs';
import {Quaternion,Vector3} from 'three';
import {parseReel} from './reel.js';

export function flyalong(name='duo'){
  const id=name==='duo'?3:name==='march'?4:null;
  if(id===null)throw Error('Unknown follow camera '+name);
  const data=fs.readFileSync(new URL('../studies/studio/dolly.reel',import.meta.url));
  const reel=parseReel(data.buffer,data.byteOffset),track=reel.tracks.find(tr=>tr.id===id);
  if(!track||reel.fps!==60||reel.length!==2881)throw Error('Expected the 48-second '+name+' camera in dolly.reel');
  const aim=new Vector3(),back=new Vector3(),q=new Quaternion(),degrees=180/Math.PI;
  return time=>{
    const t=time%48;
    const v=track.sample(reel.frame(t)),radius=v[10];
    if(!(radius>0))throw Error('Missing focus distance for '+name+' at '+t);
    q.fromArray(v,3).normalize();
    back.set(0,0,1).applyQuaternion(q);
    aim.fromArray(v).addScaledVector(back,-radius);
    const pan=Math.atan2(back.x,-back.y)*degrees,tilt=Math.asin(back.z)*degrees;
    return [t,.254,[aim.x,aim.y,aim.z,radius,pan,tilt]];
  };
}
