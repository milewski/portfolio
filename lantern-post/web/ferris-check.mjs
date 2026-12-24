// node web/ferris-check.mjs
// Check the actual Blender surfaces and recorded transformations, including
// the interpolation halfway between frames. No blocking code is called here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {acting,parseReel} from './reel.js';

const read=file=>fs.readFileSync(new URL('../studies/'+file,import.meta.url));
const {nodes}=JSON.parse(read('mesh.json')),data=read('mesh.dat'),clip=read('studio/town.reel');
const reel=parseReel(clip.buffer,clip.byteOffset);
assert.equal(reel.tracks.length,nodes.length,'Stale Blender take');
const objects=nodes.map((o,i)=>{
  const node=new T.Group();
  node.name=o.name;
  node.userData.index=i;
  return node;
});
for(const [i,o] of nodes.entries())if(o.parent>=0)objects[o.parent].add(objects[i]);
const all=key=>objects.filter((_,i)=>nodes[i].anim?.[0]==='postal'&&nodes[i].anim[1]===key);
const one=key=>{
  const list=all(key);
  assert.equal(list.length,1,key);
  return list[0];
};
const arms=all('arm'),feet=all('step'),booms=all('boom');
const grips=[one('grip'),one('wrench')],jaws=all('jaw'),tongs=all('spanner');
const head=one('head'),tray=one('tray'),radio=one('remote'),iron=one('iron'),glow=one('ember');
const deck=objects.find(o=>o.name==='Kite • flight deck');
const rotors=objects.filter((_,i)=>nodes[i].anim?.[0]==='quad'&&nodes[i].anim[1]==='prop');
for(const [parts,n] of [[arms,4],[feet,4],[booms,2],[jaws,2],[tongs,2],[rotors,4]])assert.equal(parts.length,n);
const geo=new Map(),parts=[head,...feet,...arms,...grips,...jaws,...tongs,deck,iron,radio];
// The same little-endian vertex stream as the standalone viewer, limited
// to the workshop. Both bearing faces have to touch, even at full reach.
for(const o of parts){
  const {offset,count,length,span}=nodes[o.userData.index];
  const p=new Float32Array(count*3);
  for(let i=0;i<count;i++)for(let j=0;j<3;j++)p[i*3+j]=data.readInt16LE(offset+i*16+j*2)*span/32760;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(data.buffer,data.byteOffset+offset+count*16,length),1));
  g.boundsTree=new MeshBVH(g);
  geo.set(o,g);
}
// A clearance gauge spans every blade angle. The rotor clock can run
// independently during a scare, so checking a single phase is insufficient.
const sweep=new T.CylinderGeometry(.173,.173,.022,52).rotateX(Math.PI/2).translate(0,0,.004);
sweep.boundsTree=new MeshBVH(sweep);
for(const rotor of rotors)geo.set(rotor,sweep);
const nearBlades=[head,...arms,...grips,...jaws,...tongs];
const active=new Set();
for(const o of [...parts,...rotors,...booms,tray,glow]){
  active.add(o.userData.index);
  o.traverseAncestors(a=>active.add(a.userData.index));
}
const order=[...active].sort((a,b)=>a-b);
const play=acting({...reel,tracks:reel.tracks.filter(tr=>active.has(tr.id))},objects);
const pin=(o,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);
const m=new T.Matrix4(),unit=new T.Vector3(1,1,1);
const touches=(a,b)=>geo.get(a).boundsTree.intersectsGeometry(geo.get(b),m.copy(a.matrixWorld).invert().multiply(b.matrixWorld));
const limbs=[-1,1].map((s,i)=>{
  const pair=arms.filter(o=>nodes[o.userData.index].anim[2]===s);
  const joint=index=>pair.find(o=>nodes[o.userData.index].anim[3]===index);
  return {shoulder:joint(0),elbow:joint(1),hand:grips[i]};
});
const turns=new Map(),hot=[];
let maxTurn=0,maxReach=0,lit=false;
const hz=2*reel.fps;
for(let f=0;f<=2*(reel.length-1);f++){
  const t=f/hz;
  play(t);
  for(const i of order)objects[i].updateWorldMatrix(false,false);
  for(const part of arms){
    assert(part.scale.distanceTo(unit)<.00001,'Arm stretched at '+t);
    if(!turns.has(part))turns.set(part,part.quaternion.clone());
    const last=turns.get(part);
    maxTurn=Math.max(maxTurn,last.angleTo(part.quaternion)*180/Math.PI);
    last.copy(part.quaternion);
  }
  for(const {shoulder,elbow,hand} of limbs){
    assert(pin(shoulder,0,0,.264).distanceTo(elbow.getWorldPosition(new T.Vector3()))<.0006,'Elbow slipped at '+t);
    const reach=pin(shoulder,0,0,0).distanceTo(pin(elbow,0,0,.294));
    maxReach=Math.max(maxReach,reach);
    assert(reach<.545,'Straightened arm at '+t);
    assert(touches(head,shoulder)&&touches(shoulder,elbow)&&touches(elbow,hand),'Detached arm at '+t);
  }
  assert(feet.filter(leg=>leg.position.z<.001).length>=2,'Unplanted feet at '+t);
  for(const leg of feet)assert(touches(leg,head),'Disconnected leg at '+t);
  if(t<16.974||(t>26.21&&t<28.338)||t>47.54)
    for(const jaw of tongs)assert(touches(jaw,iron),'Iron left grip at '+t);
  if(t>16&&t<27)for(const part of nearBlades)for(const disk of rotors)
    assert(!touches(part,disk),part.name+' in '+disk.name+' at '+t);
  if(t>16.486&&t<26.145)for(const jaw of jaws)assert(touches(jaw,deck),'Board slipped at '+t);
  if(t>30.424&&t<45.91)for(const jaw of [...jaws,...tongs])assert(touches(jaw,radio),'Radio slipped at '+t);
  for(const boom of booms){
    const axle=pin(boom,0,-Math.hypot(.671,.066),0);
    assert(axle.distanceTo(pin(tray,boom.position.x,0,0))<.001,'Tray pivot slipped at '+t);
  }
  if(!lit&&glow.scale.x>.98){
    const j=hot.length;
    const pad=new T.Vector3(j>=3&&j<7?-.094:.094,(j%4-1.4)*.019+.014,.161);
    const tip=deck.worldToLocal(pin(iron,0,0,0));
    assert(tip.distanceTo(pad)<.004,'Iron missed a pad at '+t);
    hot.push(t);
  }
  lit=glow.scale.x>.98;
}
assert(maxTurn<5,'Single half-frame turn of '+maxTurn+' degrees');
assert.equal(hot.length,12,'Expected one glow per solder joint');
console.log('Ferris',2*reel.length-1,'poses,',hot.length,'solder joints, max reach',maxReach.toFixed(3),'m, max half-frame turn',maxTurn.toFixed(2),'degrees');
