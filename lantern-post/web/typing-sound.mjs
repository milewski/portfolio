// Drive the actual sound sheet from a film clock and a visitor taking
// over the keyboard. No audio device or renderer is needed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {acting,parseReel} from './reel.js';
import {ear} from './ear.js';
import {locations} from './locations.js';
import {outdoors} from './dub.js';
import {delivery} from './route.js';
import {chart,strike} from './typing-score.js';

const read=name=>fs.readFileSync(new URL('../studies/'+name,import.meta.url));
const {nodes}=JSON.parse(read('mesh.json')),index=JSON.parse(read('audio/locations.json'));
const rig=[],world=new Group();
for(const item of nodes){
  const o=new Group();o.name=item.name;
  o.position.fromArray(item.p);o.rotation.set(...item.r,'ZYX');
  if(item.targets)o.weights=item.targets.map(()=>0);
  (rig[item.parent]||world).add(o);rig.push(o);
}
const file=read('studio/town.reel'),play=acting(parseReel(file.buffer,file.byteOffset),rig);
play(0);
const keyboard=world.getObjectByName('ZSA Moonlander');
const centre=keyboard.localToWorld(new Vector3(0,.174,.068));
const camera=new PerspectiveCamera(34,16/9,.03,80);
camera.up.set(0,0,1);
camera.position.copy(keyboard.localToWorld(new Vector3(0,-.7,1.55)));
camera.lookAt(centre);camera.updateMatrixWorld();
const range=camera.position.distanceTo(centre);
const half=side=>side<0?'keysLeft':'keysRight';
const cap=e=>/^key[0-4]$/.test(e.id);
function listen(){
  const field=ear(world),events=[];
  let time;
  const room=locations(field,{
    frame:()=>true,loop(){},close(){},quiet(){},
    hit(id,bus,gain,pan,rate,cut,source,dry,radius){
      if(!['keysLeft','keysRight','unsloth'].includes(source))return;
      assert(bus==='work'&&!outdoors(bus),'typing leaked into ambience');
      assert.equal(index[id]?.[2],0,id+' must be a recorded one-shot');
      assert([gain,pan,rate,cut,dry,radius].every(Number.isFinite),id+' has invalid spatial controls');
      assert(gain>.004&&gain<.45&&rate>=.343&&rate<=2.881,'inaudible or excessive '+id);
      events.push({id,source,time,rate,pan,dry});
    }
  });
  function tick(audio,swim,typing,incident=''){
    time=swim;
    const boat=delivery(time);
    if(typing)boat.typing=typing;
    play(boat.lap);
    room.update(audio,camera,range,.25,time+8.3,boat,time+.18,time+4.17,incident,null);
  }
  return {tick,events,room,field};
}

// Compare at display cadence with the written 60 Hz frame numbers.
// Start between two keys so the two ends can't count a strike twice.
const lap=t=>((t%48)+48)%48;
assert.equal(chart.length,288);
const start=(chart[0].frame+chart[1].frame)/120;
const next=[...chart.slice(1),{...chart[0],frame:chart[0].frame+48*60}];
for(const [fps,speed] of [[15,1],[60,1],[144,1],[60,2],[30,.5]]){
  const {tick,events,field}=listen();
  for(let i=0;i<=48*fps/speed;i++){
    const t=start+i*speed/fps;
    tick(2+i/fps,t,fps===60?undefined:strike(lap(t)));
  }
  assert.equal(events.length,next.length,fps+' fps missed or doubled a key');
  let delay=0;
  events.forEach((e,i)=>{
    const {frame,side}=next[i],t=frame/60;
    assert(cap(e)&&e.source===half(side)&&e.pan*side>0,'wrong hand at '+t);
    assert(e.time>=t-1e-6&&e.time<=t+speed*Math.ceil(.024*fps)/fps+.001,'late switch at '+t);
    delay=Math.max(delay,(e.time-t)/speed);
  });
  assert(new Set(events.map(e=>e.id)).size>=3,'one repeated switch');
  assert(field.sources.unsloth.point.z>field.sources.keysLeft.point.z+.45,'voice at desk height');
  console.log(fps+' fps at '+speed+'x,',events.length,'Moonlander contacts, max delay',Math.round(delay*1000),'ms');
}

// Reuse the same state object as a live animator. A held key, a reaction
// or a return to the regular score must not repeat the previous attack.
const {tick,room,events}=listen();
const state={serial:20,side:-1,key:1,motion:'type',mood:0,guest:0,guestSide:1,rebuke:0};
let now=0;
function advance(change={},incident='',jump=0){
  const count=events.length;
  now+=.05;tick(now,now+jump,Object.assign(state,change),incident);
  return events.slice(count);
}
assert.equal(advance().length,0);
const normal=advance({serial:21})[0];
assert(cap(normal));
let force=0,pitch=1;
for(const mood of [1,2,3]){
  const guestSide=mood===2?-1:1;
  const guest=advance({motion:'hold',mood,guest:mood,guestSide}).filter(cap);
  assert(guest.length===1&&guest[0].source===half(guestSide)&&guest[0].rate>normal.rate);
  assert.equal(advance().length,0);
  const answer=advance({rebuke:mood});
  assert(answer.length&&answer.every(e=>e.source==='unsloth'));
  assert(answer[0].rate<pitch);pitch=answer[0].rate;
  assert.equal(advance().length,0);
  const erase=advance({motion:'erase',side:1,serial:state.serial+1}).filter(cap);
  assert(erase.length===1&&erase[0].dry>force&&erase[0].rate<normal.rate);
  force=erase[0].dry;
  assert.equal(advance({serial:state.serial+1}).filter(cap).length,1);
  const fix=advance({motion:'repair',side:-1,serial:state.serial+1});
  assert(fix.length===1&&cap(fix[0])&&fix[0].dry>normal.dry);
}
assert.equal(advance({motion:'type',guest:0,rebuke:0,mood:0,serial:53}).length,0);
assert.equal(advance({serial:54}).filter(cap).length,1);
const burst=[];
for(let i=1;i<=12;i++)burst.push(...advance({motion:'hold',guest:i,guestSide:i%2?1:-1}));
assert.equal(burst.filter(cap).length,12);
assert.equal(burst.filter(e=>e.id==='tick').length,1,'overlapping visitor accents');
room.pause();
assert.equal(advance({serial:55,motion:'type',guest:0}).length,0);
assert.equal(advance({serial:82},'',5).length,0);
assert.equal(advance({serial:22}).length,0);
assert.equal(advance({serial:24},'',.2).length,0);
for(const incident of ['kraken','bugs','cve']){
  assert.equal(advance({guest:1,rebuke:1,mood:1},incident).length,0);
  assert.equal(advance({motion:'erase',serial:state.serial+1},incident).length,0);
  assert.equal(advance({motion:'type',guest:0,rebuke:0,mood:0}).length,0);
}
console.log('Both halves, three visitor reactions, corrections, reset, pause, seeks and encounters verified.');
