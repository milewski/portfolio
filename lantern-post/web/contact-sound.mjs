// Evaluate the actual Blender reel without a renderer. A single hoof fall
// should fire only once, even on displays faster than the mixer tick.
import assert from 'node:assert/strict';
import {notes} from './nocturne.js';
import {whistles} from './duo.js';
import {locations} from './locations.js';
import {levelAt} from './spatial.js';
import {delivery} from './route.js';
import fs from 'node:fs';
import {parseReel,acting} from './reel.js';
import {ear} from './ear.js';
import * as T from 'three';
const {nodes}=JSON.parse(fs.readFileSync(new URL('../studies/mesh.json',import.meta.url),'utf8')),world=new T.Group(),objects=[];
for(const item of nodes){
  const node=new T.Group();node.name=item.name;
  node.position.fromArray(item.p);node.rotation.set(...item.r,'ZYX');
  if(item.targets)node.weights=item.targets.map(()=>0);
  (objects[item.parent]||world).add(node);
  objects.push(node);
}
const buf=fs.readFileSync(new URL('../studies/studio/town.reel',import.meta.url));
const reel=parseReel(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
const perform=acting(reel,objects);
const cam=new T.PerspectiveCamera(35,16/9);
cam.position.set(1,-9,4);cam.up.set(0,0,1);cam.lookAt(0,0,1);

const {sources,listen}=ear(world);
const beak=world.getObjectByName('Duo • calling'),wing=world.getObjectByName('Duo • wing 1');
perform(0);listen(cam,8,0,true);
// Keep the ear and the keyboard at the same distance on either side of the
// courier house. The path through the building should be darker and quieter.
const keyboard=sources.keysLeft.point.clone();
function towardKeyboard(sign){
  cam.position.copy(keyboard);cam.position.y+=sign*9.7;
  cam.lookAt(keyboard);listen(cam,9.7,0,true);
  const {weight,distance,cut,wall}=sources.keysLeft;
  return {weight,distance,cut,wall};
}
const open=towardKeyboard(-1),screened=towardKeyboard(1);
assert(Math.abs(open.distance-screened.distance)<1e-5);
assert(open.wall<.001&&screened.wall>.99);
assert(screened.weight<.5*open.weight&&screened.cut<.31*open.cut);
console.log('Keyboard cutoff',Math.round(open.cut),'Hz in front,',Math.round(screened.cut),'Hz behind the house');

// Sweep a centred source through the whole camera range. The mic must
// never get closer to it while the viewer is zooming out.
const falls=sources.falls;
let lastDistance=0,lastGain=Infinity,lastCut=Infinity;
for(let step=1;step<=512;step++){
  const range=step/8;
  cam.position.copy(falls.point);cam.position.y-=range;
  cam.lookAt(falls.point);listen(cam,range,0,true);
  const gain=levelAt(falls,.423,8.72);
  assert(falls.distance>lastDistance&&gain<lastGain&&falls.cut<lastCut,'Non-monotonic zoom at '+range);
  lastDistance=falls.distance;lastGain=gain;lastCut=falls.cut;
}
console.log('Monotonic distance, gain and brightness across 512 zoom positions');
towardKeyboard(1);

for(const fps of [15,24,30,60,120,'uneven']){
  // Put the sample window away from the last koi landing so a deliberately
  // delayed update on either side of midnight stays in the right cycle.
  let t=0;
  const uneven=fps==='uneven',start=uneven ? .65 : 0;
  const events=[];
  const room=locations(ear(world),{
    frame:()=>true,loop(){},close(){},quiet(){},
    hit(name,bus,gain,pan,rate,cut,source){
      assert([gain,pan,rate,cut].every(Number.isFinite),name);
      if(source==='sky'){
        assert.equal(bus,'nature');
        if(name.startsWith('duo'))assert(Math.abs(beak.quaternion.x)>.065,'Call with a closed beak');
        else assert(wing.weights[0]>=.45,'Wing rustle during a glide');
      }
      if(t>=start)events.push({t,name,source,bus});
    }
  });
  const tick=seconds=>{
    t=seconds;
    perform((t+48)%48);
    room.update(t+1,cam,9.7,.14,t,delivery(t),t+.18,t,'',null);
  };
  if(uneven){
    let seed=69333;
    const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let s=-1;s<start+48;s+=.025+next()/24+(next()<.025 ? .086 : 0))tick(s);
  }else for(let i=0;i<49*fps;i++)tick(i/fps-1);
  const from=(id,prefix='')=>events.filter(e=>e.source===id&&e.name.startsWith(prefix));
  const count=(id,prefix,n)=>assert.equal(from(id,prefix).length,n,[fps,id,prefix].join(' '));
  count('sky','duo',whistles.length);
  count('sky','pinion',64);
  assert(from('sky','duo').every((e,i)=>Math.abs(e.t-whistles[i])<.113));
  assert(from('sky','pinion').every((e,i,w)=>!i||e.t-w[i-1].t>.25));
  const march=events.filter(e=>/^march[0-3]$/.test(e.source));
  assert(march.every((e,i)=>e.bus==='steps'&&(!i||e.t>march[i-1].t)),'Doubled parade step');
  assert(march.every(e=>e.t<22.35||e.t>36.75),'Parade walking during the organ solo');
  for(const surface of ['Board','Stone']){
    const steps=march.filter(e=>e.name.startsWith('march'+surface));
    assert(new Set(steps.map(e=>e.name)).size>1,'Parade missing '+surface+' variations');
  }
  const calls=from('trunk').filter(e=>e.bus==='work');
  assert.deepEqual(calls.map(e=>e.name),['marchCall','marchBreath1','marchBreath0','marchEcho','marchBreath1']);
  assert(calls.every((e,i)=>Math.abs(e.t-[6.82,16.768,22.15,31.147,43.4][i])<.14));
  assert.deepEqual(from('saddle').map(e=>e.name),['marchSaddle0','marchSaddle1']);
  const links=from('trunk','marchChain');
  assert(links.length>1&&links.every(e=>e.bus==='steps'&&march.some(f=>f.t===e.t)));
  assert(from('phpHead').every(e=>!e.name.startsWith('march')));
  for(let i=0;i<4;i++){
    const pads=from('march'+i);
    assert(pads.length>1&&pads.every((e,j)=>!j||e.t-pads[j-1].t>.115));
    const k='koi'+i;
    count('pearl'+i,'pearl',14+2*i);
    count(k,'leap',4);count(k,'plunge',4);count(k,'drops',4);
    assert(from(k).every(f=>f.bus==='water'));
    assert(from('beak'+i,'flick').length>0);
    for(const kind of ['llama','php']){
      const id=kind+i,steps=from(id);
      count(id,kind,kind==='llama'?68:50);
      if(kind==='php')assert(steps.every(f=>f.t<23.84||f.t>35.72),'Footsteps while suspended');
      assert(steps.every((f,j)=>f.bus==='steps'&&(!j||f.t-steps[j-1].t>.115)));
      for(const surface of ['Board','Stone']){
        assert(new Set(from(id,kind+surface).map(f=>f.name)).size>1);
      }
    }
  }
  for(let i=0;i<2;i++){
    count('blade'+i,'scull',26);count('blade'+i,'drops',26);
    count('axle'+i,'joint',22);
  }
  for(const sample of ['bourdon','flute','piccolo'])
    count('organ',sample,notes.filter(item=>item.sample===sample).length);
  count('rigging','shackle',2);count('rigging','hemp',3);
  count('balloon','taffeta',7);count('nova','flick',1);
  count('catch','leap',4);count('catch','plunge',4);
  console.log(fps,'fps',events.filter(f=>f.bus==='water').length,'water cues,',events.filter(f=>f.bus==='steps').length,'foot, axle and timber cues');
  // Skipping or resuming playback may prime detectors, never replay old hits.
  for(const second of [72,101,145]){
    const size=events.length;
    tick(second);assert.equal(events.length,size);
    room.pause();tick(second+.04);assert.equal(events.length,size);
  }
}

// A pilot can stay out past the automatic return. The delivery cart
// waits, but the organ and its answer must continue on street time.
const replies=[];
const chase=locations(ear(world),{
  frame:()=>true,loop(){},close(){},
  hit(name,bus,gain,pan,rate,cut,source){
    if(source==='trunk'&&name==='marchEcho')replies.push(name);
  }
});
const radio={mode:'free',cart:47.6,turn:0,bank:0,lift:0,camera:'map'};
for(let i=0;i<30;i++){
  const t=30.76+i/60;
  perform(t);
  chase.update(t,cam,9.7,.14,t,delivery(t),t+.18,t,'',radio);
}
assert.deepEqual(replies,['marchEcho']);
