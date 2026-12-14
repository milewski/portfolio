// Exercise the 48-second village performance. The in-place portrait omits
// the bridge slopes and the two jumps between the saddle and the organ.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Group,Vector3} from 'three';
import {acting,parseReel} from './reel.js';

const read=name=>fs.readFileSync(new URL('../studies/'+name,import.meta.url));
const {nodes}=JSON.parse(read('mesh.json'));
const file=read('studio/town.reel'),reel=parseReel(file.buffer,file.byteOffset);
assert.deepEqual([reel.edition,reel.fps,reel.length],['town',60,2881]);
const world=new Group(),rig=[];
for(const part of nodes){
  const g=new Group();
  g.name=part.name;
  g.position.fromArray(part.p);g.rotation.set(...part.r,'ZYX');
  if(part.targets)g.weights=part.targets.map(()=>0);
  (rig[part.parent]||world).add(g);
  rig.push(g);
}
const show=acting(reel,rig),get=name=>world.getObjectByName(name);
const pos=o=>new Vector3().setFromMatrixPosition(o.matrixWorld);
const root=get('FrankenPHP • parade'),saddle=get('FrankenPHP • saddle');
const trunk=get('FrankenPHP • trunk'),seat=get('Composer • travelling seat');
const feet=rig.filter(o=>o.name==='FrankenPHP • step');
const others=rig.filter((o,i)=>nodes[i].anim?.[0]==='courier'&&o!==root);
assert.equal(feet.length,4);
assert(others.length>=3);
assert.equal(new Set(feet.map(f=>f.parent)).size,4);
assert(feet.every(f=>f.parent.name==='FrankenPHP • instep'&&f.parent.parent===root));
assert.equal(seat.parent,root);
assert(seat.getObjectById(get('Composer • allegro').id));
assert.equal(trunk.weights.length,4);

const calls=[[6.45,7.46,.85,1],[16.134,17.936,.48,.64],[21.86,22.66,.35,.6],[30.79,31.89,.85,1],[43.08,43.98,.35,.6]];
const peaks=calls.map(()=>0),organ=new Vector3(3.04,3.242,3.532);
let nearest=Infinity,travel=0,old,turn=0,step=0,turnAt=0,stepAt=0,ride=0,concert=0;
let leap=0,arrival=0,returning=0;
for(let i=0;i<reel.length;i++){
  const t=i/reel.fps;
  show(t);world.updateMatrixWorld();
  const location=pos(root),rider=pos(seat);
  for(const o of others)nearest=Math.min(nearest,location.distanceTo(pos(o)));
  // Allow the cushion to compress as Composer lands, then check the
  // seated offset to within two millimetres for the rest of the journey.
  if(t<22.196||t>37.1){
    const cushion=new Vector3(0,0,.079).applyMatrix4(saddle.matrixWorld);
    ride=Math.max(ride,rider.distanceTo(cushion));
  }
  if(t>22.994&&t<36.006)concert=Math.max(concert,rider.distanceTo(organ));
  if(t>22.196&&t<22.994)arrival=Math.max(arrival,rider.z);
  if(t>36.006&&t<36.778)returning=Math.max(returning,rider.z);
  calls.forEach(([a,b],j)=>{
    if(t>=a&&t<=b)peaks[j]=Math.max(peaks[j],trunk.weights[0]);
  });

  // A lifted toe can cross the boundary between decks in one tick.
  // Measure both the local slope change and its effect on the upper leg.
  const legs=feet.map(f=>({q:f.parent.quaternion.clone(),p:pos(f)}));
  if(old){
    travel+=location.distanceTo(old.location);
    leap=Math.max(leap,rider.distanceTo(old.rider));
    legs.forEach(({q,p},j)=>{
      const angle=q.angleTo(old.legs[j].q)*180/Math.PI;
      const jump=p.distanceTo(old.legs[j].p);
      if(angle>turn){turn=angle;turnAt=t}
      if(jump>step){step=jump;stepAt=t}
    });
  }
  old={legs,location,rider};
}
console.log('Parade',travel.toFixed(2),'m, closest courier centres',nearest.toFixed(3),'m, saddle and organ offsets',
  ride.toFixed(5),concert.toFixed(4),'m, horn peaks',peaks.map(v=>v.toFixed(3)).join(', '));
console.log('Peak instep turn',turn.toFixed(2),'degrees at',turnAt.toFixed(3),'s, upper leg displacement',step.toFixed(4),'m at',stepAt.toFixed(3),'s');
assert(travel>40&&nearest>1.2,'broken march route or crowding');
assert(ride<.002&&concert<.045,'Composer missed his seat');
assert(leap<.105&&arrival>3.8&&returning>3.8,'broken jump to or from the organ');
calls.forEach(([a,,lo,hi],i)=>assert(peaks[i]>=lo&&peaks[i]<=hi,'trunk cue at '+a+'s'));
assert(turn>0&&step>0&&turn<8&&step<.11,'static leg or sudden movement on a deck transition');
