// Exercise the narrow strip between the west abutment and the first
// crossmember in both directions, including the exact negative index
// that used to throw inside the live animation callback.
import {strict as assert} from 'node:assert';
import fs from 'node:fs';
import {contacts} from './contacts.js';
import {dub} from './dub.js';
import {Vector3,Group} from 'three';
const index=JSON.parse(fs.readFileSync(new URL('../studies/audio/locations.json',import.meta.url)));
const tag=()=>({obj:new Group(),point:new Vector3(),speed:1,visible:true,
  last:-1,count:0,offset:new Vector3()});
const src={cart:tag(),axle0:tag(),axle1:tag(),rigging:tag(),tassel:tag()};
for(const key of ['march','llama','php']){
  src[key]=tag();
  for(let i=0;i<4;i++)src[key+i]=tag();
}
const steps=[];
const sync=contacts(src,(id,where)=>{
  assert.equal(index[id]?.[2],0,'invalid contact '+id);
  steps.push([where,id]);
},()=>{});
for(const s of [src.axle0,src.axle1])s.point.set(-5.409,1.4,1);
sync.feet(0,false,-1);
for(const [i,x] of [-5.411,-5.409,-5.411].entries()){
  for(const s of [src.axle0,src.axle1])s.point.x=x;
  sync.feet(.2*(i+1),true,-1);
}
assert.deepEqual(steps.slice(0,4),[['axle0','joint2'],['axle1','joint0'],['axle0','joint0'],['axle1','joint1']]);
// Minimal audio graph. A bad voice may be skipped once in live playback,
// but an offline master must still fail if the bank is incomplete.
const param={setTargetAtTime(){},setValueAtTime(){},cancelScheduledValues(){}};
const make=()=>({connect(n){return n},disconnect(){},start(){},stop(){},
  threshold:{},ratio:{},knee:{},attack:{},release:{},gain:param,pan:param,
  frequency:param,playbackRate:param,delayTime:{},Q:{},getFloatTimeDomainData(){}});
const ctx={currentTime:0,sampleRate:48000,createDynamicsCompressor:make,
  createGain:make,createDelay:make,createBiquadFilter:make,createStereoPanner:make,
  createBufferSource:make,createAnalyser:make};
const bus=dub(ctx);bus.tape={index,buffer:{}};bus.frame(0);
const warn=console.warn;let warnings=0;
try{
  console.warn=()=>{warnings++};
  for(let i=0;i<3;i++)bus.hit('joint-1','steps',.25);
  bus.loop('notInBank','water',.3);
}finally{console.warn=warn}
assert.equal(warnings,2);
bus.hit('joint2','steps',.25);
assert.equal(bus.inspect().played,1);
assert.deepEqual(bus.inspect().missing,['joint-1','notInBank']);
const master=dub(ctx,true);master.tape={index,buffer:{}};master.frame(0);
assert.throws(()=>master.hit('joint-1','steps',.25),/Unexpected sound cue/);
console.log('Bridge contacts, missing voices and subsequent playback passed.');
