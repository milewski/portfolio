// Closest surfaces to the bulb. Evaluate distances in the actual leg's frame.
import * as T from '../../web/node_modules/three/build/three.module.js';
import fs from 'node:fs';
import {concert} from '../../web/festival.js';
import {tracks} from '../../web/lanes.js';
const {nodes}=JSON.parse(fs.readFileSync('studies/mesh.json'));
const d=fs.readFileSync('studies/mesh.dat');
const rigs=[],slot={};
const obj=nodes.map((o,i)=>{
  const mesh=new T.Group();mesh.name=o.name;
  mesh.position.fromArray(o.p);mesh.rotation.set(...o.r,'ZYX');
  if(['jumbo','silk','courier','rider'].includes(o.anim?.[0])&&(o.anim[0]!=='courier'||o.anim[1]===2)){
    rigs.push({node:mesh,o,rest:mesh.quaternion.clone(),p:mesh.position.clone(),s:mesh.scale.clone()})
  }
  slot[o.name]=mesh;
  const interest=['ElePHPant • step','elePHPant • mount','elePHPant • trunk'];
  if(interest.includes(o.name)){
    const points=mesh.cloud=[];
    for(let i=0;i<o.count;i++){
      points.push(new T.Vector3(...[0,2,4].map(k=>d.readInt16LE(o.offset+i*16+k)*o.span/32760)));
    }
  }
  mesh.job=o.anim;
  return mesh;
});
nodes.forEach((a,i)=>{if(a.parent>=0)obj[a.parent].add(obj[i])});
const root=slot['Express • elePHPant'],orb=slot['Nova • held sphere'];
const groups=new Map(),ind=new T.Vector3(),to=new T.Vector3(),v=new T.Vector3();
const freq=60;
function register(key,diff,t,more){
 const prev=groups.get(key)||{diff:9999,num:0};
 if(prev.diff>diff){prev.diff=diff;prev.t=t.toFixed(3);prev.more=more();}
 if(diff<-.0005)prev.num++;
 groups.set(key,prev);
}
for(let i=0;i<48*freq;i++){
 const t=i/freq;
 const apply=concert(t,tracks[2](t));
 for(const {node,o,rest,p,s} of rigs){
   const [task,a,b,c]=o.anim;
   if(task==='rider')continue;
   node.position.copy(p);node.scale.copy(s);
   apply(task,a,b,c,node,p,rest);
 }
 root.updateMatrixWorld();
 orb.getWorldPosition(ind);
 const zone=t>=24&&t<35.42?'air':'lane';
 const pose=root.worldToLocal(ind.clone()).toArray().map(n=>n.toFixed(3)).join(' ');
 for(const m of obj)if(m.cloud){
   m.worldToLocal(to.copy(ind));
   let l=Infinity,hit;
   for(const p of m.cloud){const c=p.distanceToSquared(to);if(c<l){l=c;hit=p}}
   const key=(m.job?.join('.')||m.name)+' '+zone;
   register(key,Math.sqrt(l)-.3373,t,()=>[pose,hit.toArray().map(n=>n.toFixed(3)).join(' '),to.toArray().map(n=>n.toFixed(3)).join(' ')]);
 }
}
for(const [key,{num,diff,t,more}] of groups)console.log(key,num,diff.toFixed(4),t,more.join(' / '))
