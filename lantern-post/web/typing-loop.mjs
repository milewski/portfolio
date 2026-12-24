// Record a single visit at 60 Hz using the same actions as the site.
// Blender reads this strip to render the transparent README animation.
import {Group} from 'three';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {sample} from './bake.mjs';
import {deskActions} from './typing-live.js';
import {delivery} from './route.js';
import {parseReel} from './reel.js';

const root=fileURLToPath(new URL('../studies/',import.meta.url));
const dir=root+'typing-loop/';
fs.mkdirSync(dir,{recursive:true});
function read(name){
  const bytes=fs.readFileSync(root+'studio/'+name+'.reel');
  return parseReel(bytes.buffer,bytes.byteOffset);
}
const shift=read('town'),take=read('typing'),rate=take.fps;
const {nodes}=JSON.parse(fs.readFileSync(root+'mesh.json'));
const ids=take.stage.selected,rigs=[],objects=[];
const shiftById=new Map(shift.tracks.map(tr=>[tr.id,tr]));
objects.length=nodes.length;
for(const id of ids){
  const o=nodes[id],node=objects[id]=new Group();
  node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  rigs.push({o,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone(),
    track:shiftById.get(id)});
}
const desk=deskActions({objects,rigs},take);
const taps=new Map([[66,'u'],[81,'h'],[88,'!'],[95,'!'],[101,'!']]);
const length=384;
sample({dir,rate,duration:length/rate,loop:true,data:{nodes:rigs.map(r=>r.o)},
  objects:rigs.map(r=>r.node),pose(t){
    const f=Math.round(t*rate);
    if(taps.has(f))assert(desk.press(1,taps.get(f)));
    const cut=desk.prepare(1/rate,true);
    // Change the underlying day clock only while the extra take is at
    // full weight. Both sides of the wrap then use adjacent shift poses.
    if(f===182)assert(cut?.part==='look'&&!cut.blend);
    const frame=(shift.length-1+44+f-(f<182?0:length))%(shift.length-1);
    for(const {node,track} of rigs){
      const v=track.sample(frame);
      node.position.fromArray(v);node.quaternion.fromArray(v,3).normalize();
      node.scale.fromArray(v,7);
    }
    desk.play(delivery(frame/rate),cut);
  }});
assert(!desk.active&&desk.inspect().erased===9&&desk.inspect().restored===4);
const path=dir+'poses.json',poses=JSON.parse(fs.readFileSync(path));
for(const row of [...poses.tracks,...poses.defaults])row.id=ids[row.id];
fs.writeFileSync(path,JSON.stringify(poses));
