// Blocking guides for the town takes. All live motion is read back from
// Blender. The asset identifiers here refer to pivots inside each master.
import * as T from 'three';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {advance} from './action.js';
import {sample} from './bake.mjs';
import {angleFor} from './lens.js';
import {swarm} from './swarm.js';
import {east,west,swarmDuration,swarmCamera} from './swarm-score.js';
import {doors} from './shelter.js';
import {inkDuration,inkCues,inkCamera} from './ink-score.js';
import {cues,duration as cveDuration,villageDelta} from './incident-score.js';
import {direction} from './incident-camera.js';
import {reactions} from './panic.js';
import {towpath} from './towpath.js';

const root=fileURLToPath(new URL('../studies/',import.meta.url));
const kind=process.argv[2];
if(!['bugs','kraken','cve'].includes(kind))throw Error('Use node web/episode.mjs bugs, kraken or cve');
const giant=kind==='kraken',issue=kind==='cve';
const dir=join(root,'story-'+kind);
fs.mkdirSync(dir,{recursive:true});
const data={kind,nodes:[],orders:[1,3,4,2,0,5],selected:[]};
const paints=new T.MeshBasicMaterial();
const loaded=new Map();
function stage(_,name='town'){
  const folder={town:'',bugs:'swarm/',rush:'rush/',towpath:'rush/'}[name];
  if(loaded.has(name))return loaded.get(name);
  const {nodes,techs,lights}=JSON.parse(fs.readFileSync(join(root,folder+'mesh.json')));
  if(!folder){data.techs=techs;data.lights=lights;data.count=nodes.length}
  const world=new T.Group(),rigs=[],objects=[];
  world.name={town:'Lantern Post',bugs:'Swarm assets',rush:'Runners',towpath:'Runners'}[name];
  for(const [index,o] of nodes.entries()){
    const node=new T.Group();
    if(o.targets)node.weights=o.targets.map(()=>0);
    node.name=o.name;node.userData.part=[folder.slice(0,-1)||'town',index];
    node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
    (objects[o.parent]||world).add(node);objects.push(node);
    if(o.anim)rigs.push({node,o,p:node.position.clone(),s:node.scale.clone(),q:node.quaternion.clone()});
    if(name==='bugs'&&o.count){
      const g=new T.BufferGeometry();g.userData.part=node.userData.part;node.add(new T.Mesh(g,paints));
    }
  }
  const result={world,rigs,objects,nodes};loaded.set(name,result);
  return result;
}
const town=stage(),{world,rigs}=town;
for(const bank of [east,west])doors(world,bank).swing(-1);
const uniforms={outbreak:{},swarm:{}};
const act=issue?reactions(town):giant?null:await swarm(world,rigs,paints,uniforms,stage(null,'rush').world,stage);
const dock=issue?await towpath(world,paints,stage):null;
const camera=new T.PerspectiveCamera(angleFor(33.5,16/9),16/9,.035,160);
const aim=new T.Vector3(0,.369,2.779);
const a=-2.83*Math.PI/180,b=22.46*Math.PI/180;
camera.up.set(0,0,1);
camera.position.set(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)).multiplyScalar(33.5).add(aim);
camera.lookAt(aim);
const guide=giant?inkCamera(camera):issue?direction(camera):swarmCamera(camera);
const garden=world.getObjectByName('Autumn garden'),station=world.getObjectByName('Signal station');
const duration=giant?inkDuration:issue?cveDuration:swarmDuration;
const rate=60,frames=Math.round(duration*rate);
const shots=[];
const origin=giant?3.26:issue?42:5.108;
data.origin=origin;
const selected=new Set(),compare=town.objects.map((o,i)=>({
  ob:o,i,p:new T.Vector3(),s:new T.Vector3(),q:new T.Quaternion(),w:o.weights?.slice()
}));
function pose(t,capture){
  act?.restore();
  const c=giant?inkCues(t,origin):null;
  const clock=c?c.scene:origin+(issue?villageDelta(t):t);
  const boat=advance(rigs,clock);
  if(capture)for(const item of compare){
    const {ob,i,p,q,s,w}=item;
    if(selected.has(i))continue;
    p.copy(ob.position);q.copy(ob.quaternion);s.copy(ob.scale);
    if(w)for(let j=0;j<w.length;j++)w[j]=ob.weights[j];
  }
  if(giant)advance(rigs,clock,.18,c);
  else if(issue){
    act.perform(cues(t),boat,origin,clock,.18);
    dock(t,16/9);
  }else act.perform(t,clock);
  if(capture)for(const {ob,i,p,q,s,w} of compare){
    if(!selected.has(i)&&(!ob.visible||!p.equals(ob.position)||!s.equals(ob.scale)||
      !q.equals(ob.quaternion)||w?.some((v,j)=>v!==ob.weights[j])))selected.add(i);
  }
  const {eye,range}=guide(c||t,aim);
  return [...eye.position.toArray(),...eye.quaternion.toArray(),eye.fov,range];
}

// Keep one reusable Blender model per glyph. Instance transforms have
// individual tracks, while the player batches them by shape for drawing.
const pools=[];
world.traverse(n=>{if(n.isInstancedMesh)pools.push({mesh:n,peak:0,slots:[]})});
if(pools.length)for(let i=0;i<=frames;i++){
  pose(i/rate,false);
  for(const p of pools)if(p.mesh.visible&&p.mesh.parent.visible)p.peak=Math.max(p.peak,p.mesh.count);
}
for(const pool of pools){
  const mesh=pool.mesh;
  const peak=pool.peak=mesh.names.size;
  for(let i=0;i<peak;i++){
    const slot=new T.Group();
    slot.name=mesh.name+' '+String(i+1).padStart(3,'0');
    slot.userData.part=mesh.geometry.userData.part;
    slot.userData.batch=mesh.name;
    slot.visible=false;mesh.parent.add(slot);pool.slots.push(slot);
  }
}
const objects=[...town.objects];
for(const [i,n] of town.nodes.entries()){
  data.nodes.push({name:n.name,part:['town',i],parent:n.parent});
}
function extras(node,parent){
  if(node.isMesh)return;
  const id=objects.length;objects.push(node);
  data.nodes.push({name:node.name,part:node.userData.part,batch:node.userData.batch,parent});
  for(const child of node.children)extras(child,id);
}
for(const n of world.children)if(n!==town.objects[0])extras(n,-1);
if(dock)data.runners=dock.runners.map(({o,s,time,scale})=>[objects.indexOf(o),s,time,scale]);
const matrix=new T.Matrix4();
sample({dir,data,rate,duration,objects,pose:t=>{
  shots.push(pose(t,true));
  for(const {mesh,slots} of pools){
    const count=mesh.visible&&mesh.parent.visible?mesh.count:0;
    for(const o of slots)o.visible=false;
    for(let i=0;i<count;i++){
      const o=slots[mesh.order[i]];o.visible=true;
      mesh.getMatrixAt(i,matrix);matrix.decompose(o.position,o.quaternion,o.scale);
      o.quaternion.normalize();
    }
  }
}});
data.selected=Array.from(selected).sort((a,b)=>a-b);
fs.writeFileSync(join(dir,'camera.json'),JSON.stringify(shots));
fs.writeFileSync(join(dir,'stage.json'),JSON.stringify(data));
console.log(kind,data.nodes.length,'pivots',data.selected.length,'alternate parts',shots.length,'camera marks',
  pools.map(p=>[p.mesh.name,p.peak]));
