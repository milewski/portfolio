// Keep the pivot numbers of the complete harbour. Blender uses those same
// numbers when printing the smaller desk-only performance for the viewer.
import {Group} from 'three';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sample} from './bake.mjs';
import {isTypist,typeIncident} from './typing-pose.js';
import {rate,length,takes} from './typing-cues.js';

const root=fileURLToPath(new URL('../studies/',import.meta.url));
const dir=root+'story-typing/';
fs.mkdirSync(dir,{recursive:true});
const data=JSON.parse(fs.readFileSync(root+'mesh.json'));
const rigs=[];
data.nodes.forEach((o,id)=>{
  if(!isTypist(o))return;
  const node=new Group();
  node.name=o.name;node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  rigs.push({o,id,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
});
sample({dir,rate,duration:length/rate,data:{nodes:rigs.map(r=>r.o)},objects:rigs.map(r=>r.node),
  pose(t){
    const f=Math.round(t*rate);
    const cue=takes.findLast(c=>f>=c.offset);
    typeIncident(rigs,cue,f-cue.offset);
  }});
const path=dir+'poses.json',poses=JSON.parse(fs.readFileSync(path));
for(const row of [...poses.defaults,...poses.tracks])row.id=rigs[row.id].id;
poses.takes=takes;
fs.writeFileSync(path,JSON.stringify(poses));
