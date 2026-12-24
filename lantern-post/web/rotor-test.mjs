// Rehearse a tear at every stage of the printer, takeoff, flight and arrival.
// Compare the actual Blender reel with the blocking reference.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Quaternion} from 'three';
import {fastForward,villageDelta,duration} from './incident-score.js';
import {revolutions,rotorTime} from './rotor.js';
import {propeller} from './assembly.js';
import {parseReel,performanceDesk} from './reel.js';

const read=n=>readFileSync(new URL('../studies/'+n,import.meta.url));
const layout=JSON.parse(read('world.json')).nodes;
const data=read('studio/town.reel');
const town=parseReel(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
const prop=t=>layout[t.id].anim?.[0]==='quad'&&layout[t.id].anim[1]==='prop';
town.tracks=town.tracks.filter(prop);
assert.equal(town.tracks.length,4);
const objects=layout.map(()=>new Group());
const cast={stage:{origin:42,selected:[],extra:[]},tracks:[],frame:t=>t*60};
const desk=performanceDesk({objects,layout,world:new Group()},
  {town,cve:cast,bugs:cast,kraken:cast},{},{},{swarm:{},outbreak:{}});
const sample=new Group(),old=town.tracks.map(()=>new Quaternion());
const tau=Math.PI*2,phase=.918;
let peak=0,worst=0,reverse=0,first=0,last=0;
assert.equal(Math.round(revolutions(48)),119);
for(const origin of [-50,0,5.108,13,21.294,26.944,28.059,31,35.19,39,42,42.736,45.3,47.71,79.146]){
  for(let i=0;i<=Math.round(duration*60);i++){
    const sec=i/60,time=origin+villageDelta(sec),extra=fastForward(sec);
    const spin=rotorTime(time,extra);
    desk.animate(time-phase,.18,null,sec,-1,1.78,phase);
    for(const [j,tr] of town.tracks.entries()){
      const k=layout[tr.id].anim[2],q=objects[tr.id].quaternion;
      propeller(sample,k,spin);
      worst=Math.max(worst,q.angleTo(sample.quaternion));
      if(i){
        peak=Math.max(peak,q.angleTo(old[j]));
        // The sign of angular velocity is independent of quaternion sign.
        const dz=old[j].w*q.z-old[j].z*q.w;
        const sense=(k%2?1:-1)*Math.sign(q.dot(old[j]));
        reverse=Math.max(reverse,-dz*sense);
      }
      old[j].copy(q);
    }
    if(extra<1e-5||extra>47.99999){
      const drift=revolutions(spin)-revolutions(time-48*Math.floor(time/48));
      if(extra<1e-5)first=Math.max(first,Math.abs(drift-Math.round(drift)));
      else last=Math.max(last,Math.abs(drift-Math.round(drift)));
    }
  }
}
assert.ok(worst<.004,'Mismatch between Blender and blocking '+worst);
assert.ok(reverse<.0001,'Blade changed direction '+reverse);
assert.ok(peak<tau/6,'Blade crossed the three-blade alias limit '+peak);
assert.ok(Math.max(first,last)<.00003,'CVE joins changed rotor angle');
console.log('Kite • 15 CVE start points, maximum turn '+(peak*360/tau).toFixed(2)+'° per frame at 60 Hz, worst phase error '+(worst*360/tau).toFixed(3)+'°.');
