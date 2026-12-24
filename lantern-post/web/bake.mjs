// Share the sampler, quaternion sign continuity and seam checks between
// the continuous tour, the creature stage and the two one-shot stories.
import * as T from 'three';
import fs from 'node:fs';
import {join} from 'node:path';

export function sample({dir,rate,duration,data,objects,pose,loop=false}){
  const frames=Math.round(duration*rate)+1;
  const rigs=objects.map((node,id)=>{
    if(node.weights)node.keys=new Float32Array(frames*node.weights.length);
    return {node,id,track:new Float32Array(frames*10)};
  });
  let maxSeam=0,angleSeam=0,scaleSeam=0;
  const defaults=[];
  for(let frame=0;frame<frames;frame++){
    pose(frame/rate);
    for(const {node,track,id} of rigs){
      if(node.weights){
        node.keys.set(node.weights,frame*node.weights.length);
        if(loop&&frame===frames-1)for(let k=0;k<node.weights.length;k++)scaleSeam=Math.max(scaleSeam,Math.abs(node.weights[k]-node.keys[k]));
      }
      const j=frame*10;
      node.position.toArray(track,j);
      node.quaternion.toArray(track,j+3);
      if(j>0&&node.quaternion.dot(new T.Quaternion().fromArray(track,j-7))<0)
        for(let k=j+3;k<j+7;k++)track[k]*=-1;
      if(node.visible)node.scale.toArray(track,j+7);
      else track.fill(.00001,j+7,j+10);
      if(frame===0)defaults.push({id,pose:Array.from(track.subarray(0,10))});
      if(loop&&frame===frames-1){
        const seam=node.position.distanceTo(new T.Vector3().fromArray(track));
        maxSeam=Math.max(maxSeam,seam);
        angleSeam=Math.max(angleSeam,node.quaternion.angleTo(new T.Quaternion().fromArray(track,3).normalize()));
        scaleSeam=Math.max(scaleSeam,node.scale.distanceTo(new T.Vector3().fromArray(track,7)));
        if(seam>.02)console.log('Loop',id,data.nodes[id].name,seam.toFixed(3));
      }
    }
  }
  let offset=0,tracks=[];
  const out=fs.openSync(join(dir,'poses.dat'),'w');
  for(const {track,id,node} of rigs){
    if(node.weights&&node.keys.some(v=>Math.abs(v)>.00001)){
      if(!node.keys.every(Number.isFinite))throw Error('Invalid bend');
      tracks.push({id,offset,weights:node.weights.length});
      fs.writeSync(out,Buffer.from(node.keys.buffer));offset+=node.keys.byteLength;
    }
    if(!track.every(Number.isFinite))throw Error(data.nodes[id].name);
    const keys=[];
    for(let k=0;k<10;k++){
      for(let j=10;j<track.length;j+=10){
        if(Math.abs(track[k]-track[j+k])>1e-5){keys.push(k);break}
      }
    }
    if(!keys.length)continue;
    tracks.push({id,offset,keys});
    fs.writeSync(out,Buffer.from(track.buffer));offset+=track.byteLength;
  }
  fs.closeSync(out);
  fs.writeFileSync(join(dir,'poses.json'),JSON.stringify({rate,frames,tracks,defaults}));
  console.log({rate,frames,tracks:tracks.length,maxSeam,angleSeam,scaleSeam});
  if(Math.max(maxSeam,angleSeam,scaleSeam)>.001)throw Error('Check the end pose against the beginning');
}
