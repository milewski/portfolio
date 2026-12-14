// Sketch poses for the first edit pass. From then on the .blend actions are the master.
import * as T from 'three';
import {advance} from './action.js';
import {puppet} from './mite-pose.js';
import {cues,duration} from './incident-score.js';
import {doors} from './shelter.js';
import {east,west} from './swarm-score.js';
import {sample} from './bake.mjs';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const mite=process.argv.includes('mite');
const dir=fileURLToPath(new URL(mite?'../studies/mite/':'../studies/',import.meta.url));
const data=JSON.parse(fs.readFileSync(dir+'mesh.json'));
const rigs=[];
const objects=data.nodes.map((o,id)=>{
  const node=new T.Group();node.name=o.name;
  node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  if(o.targets)node.weights=o.targets.map(()=>0);
  if(o.anim)rigs.push({o,id,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
  return node;
});
data.nodes.forEach((o,i)=>{if(o.parent>=0)objects[o.parent].add(objects[i])});
if(!mite)for(const bank of [west,east])doors(objects[0],bank).swing(-1);
const act=mite?puppet(objects):null;
sample({dir,data,objects,rate:60,duration:mite?duration:48,loop:!mite,
  pose:t=>mite?act(cues(t)):advance(rigs,t)});
