// Check the live acoustic sheet against both Blender takes, without a GPU
// or audio device. Keep the audio, street and swimming clocks independent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {haven} from './haven.js';
import {ear} from './ear.js';
import {locations} from './locations.js';
import {outdoors} from './dub.js';
import {delivery} from './route.js';
import {acting,parseReel} from './reel.js';

const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url));
const {nodes,techs}=JSON.parse(read('studies/mesh.json'));
const index=JSON.parse(read('studies/audio/locations.json'));
const world=new Group(),rig=[];
for(const item of nodes){
  const o=new Group();o.name=item.name;
  o.position.fromArray(item.p);o.rotation.set(...item.r,'ZYX');
  if(item.targets)o.weights=item.targets.map(()=>0);
  (rig[item.parent]||world).add(o);rig.push(o);
}
const file=read('studies/studio/town.reel');
const reel=parseReel(file.buffer,file.byteOffset),perform=acting(reel,rig);
const bytes=read('digital-haven.glb');
const city=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const extras=city.parser.json.nodes.map(n=>n.extras).filter(Boolean);
const times=key=>extras.flatMap(e=>e[key]??[]).sort((a,b)=>a-b);
const splashes=times('splashes'),receipts=times('accept');
assert(splashes.length>0&&receipts.length===6);
const {gates}=haven(city,{world,names:techs,u:{locks:{value:new Vector3()}}});
assert.deepEqual(world.userData.haven,{splashes,receipts});

const camera=new PerspectiveCamera(35,16/9,.03,90);
camera.up.set(0,0,1);
const mouths=['eastGate','westGate'];
const ambient=cue=>outdoors(cue.bus);
const note=cue=>Math.round(88+12*Math.log2(cue.rate));
function session(near){
  const listener=ear(world),events=[],beds=[];
  const site=listener.sources[near].point;
  camera.position.copy(site).add(new Vector3(-Math.sign(site.x)*3,-2,1));
  camera.lookAt(site);camera.updateMatrixWorld();
  const range=camera.position.distanceTo(site);
  let t;
  function record(list,id,bus,gain,pan,rate,cut,source){
    if(!mouths.includes(source))return;
    assert.equal(index[id]?.[2],Number(list===beds),id+' take type');
    assert([gain,pan,rate,cut].every(Number.isFinite)&&gain>0&&Math.abs(pan)<=1&&rate>0&&cut>0,id);
    list.push({t,id,bus,gain,pan,rate,cut,source,x:listener.sources.whale.point.x});
  }
  const room=locations(listener,{
    frame:()=>true,close(){},quiet(){},
    loop(id,bus,gain,pan,rate,cut,slot,source){record(beds,id,bus,gain,pan,rate,cut,source)},
    hit(...args){record(events,...args)}
  });
  function tick(now,swim,incident=''){
    t=swim;
    const boat=delivery(t);
    perform(boat.lap);
    room.update(now,camera,range,.4,t+7.87,boat,t+.18,t+3.72,incident,null);
  }
  return {room,tick,listener,events,beds};
}

for(const [near,fps] of [['eastGate',60],['westGate',15],['westGate',144]]){
  const {tick,listener,events,beds}=session(near);
  // Exact frame marks on a second lap can wrap one floating-point unit
  // below their GLB time. Check both sides of that boundary for lost hits.
  for(let i=0;i<=49*fps;i++)tick(2.37+i/fps,47+i/fps);
  const interval=Math.ceil(.024*fps)/fps;
  const close=cue=>cue.source===near;
  const at=(cue,time)=>assert(cue.t>=48+time-1e-7&&cue.t<48+time+.001+interval,
    cue.id+' heard at '+cue.t+' for mark '+(48+time));
  for(const [id,delay] of [['flick2',0],['drops3',.108]]){
    const hits=events.filter(e=>e.id===id);
    assert.equal(hits.length,splashes.length,id+' stream contacts at '+fps+' fps');
    hits.forEach((e,i)=>{
      at(e,splashes[i]+delay);
      assert(close(e)&&ambient(e)&&e.bus==='water'&&e.gain>.004,'stream splash at wrong gate');
    });
  }
  const music=events.filter(e=>!ambient(e));
  assert(music.every(e=>e.id==='glass'&&e.bus==='work'));
  const accepted=music.filter(e=>e.source==='eastGate').slice(3);
  assert.deepEqual(accepted.map(note),[81,85,86,90,93,98],'receipt melody at '+fps+' fps');
  accepted.forEach((e,i)=>at(e,receipts[i]));
  for(const [i,name] of mouths.entries()){
    const gate=gates.find(g=>g.side===(i?-1:1)).root.position,source=listener.sources[name].point;
    assert.equal(source.x,gate.x);assert.equal(source.y,gate.y);
    const bells=music.filter(e=>e.source===name&&!accepted.includes(e));
    assert.deepEqual(bells.map(note),i?[76,78,81,86]:[74,78,81],name+' crossing melody');
    // The final note lands as the saved whale pivot passes the aperture.
    const dx=bells.at(-1).x-gate.x;
    assert(dx>=0&&dx<3.1*interval,name+' missed the crossing');
    const wakes=events.filter(e=>e.source===name&&e.id==='wake');
    assert.equal(wakes.length,1);
    assert(ambient(wakes[0])&&wakes[0].t<bells.at(-1).t);
    assert(events.some(e=>e.source===name&&e.id==='glass'&&e.bus==='nature'&&ambient(e)));
    if(name===near)assert(bells.every(e=>e.gain>.004),'nearby chimes below mixer threshold');
  }
  const local=beds.filter(close),remote=beds.filter(e=>!close(e));
  assert(beds.every(b=>b.bus==='water'&&ambient(b)));
  assert(Math.max(...local.map(b=>b.gain))>3*local[0].gain,'missing water swell');
  assert(local[0].gain>20*remote[0].gain&&local[0].cut>remote[0].cut,'no distance falloff');
  assert(Math.abs(local[0].pan)<.001&&remote[0].pan*listener.sources[near].point.x<0,'gate stereo image');
  console.log(near,fps+' fps,',splashes.length,'splash pairs,',receipts.length,'receipts, two crossings');
}

// No catch-up after a pause, jump or encounter. The wind bells continue.
for(const kind of ['bugs','kraken','cve']){
  const {room,tick,events}=session('eastGate');
  tick(0,38);room.pause();tick(.1,38.58);tick(.2,5.84);
  for(let i=0;i<=38*30;i++)tick(.3+i/30,5.88+i/30,kind);
  tick(39,43.92);
  assert(events.length&&events.every(e=>e.bus==='nature'&&e.id==='glass'),kind+' replayed gate cues');
}
