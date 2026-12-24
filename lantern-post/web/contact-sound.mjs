// Evaluate the actual Blender reel without a renderer. A single hoof fall
// should fire only once, even on displays faster than the mixer tick.
import assert from 'node:assert/strict';
import {notes} from './nocturne.js';
import {whistles} from './duo.js';
import {taps} from './tap-score.js';
import {locations} from './locations.js';
import {contacts,deck} from './contacts.js';
import {resident} from './keeper.js';
import {streetHeight} from './streets.js';
import {survey} from './realm.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {levelAt} from './spatial.js';
import {delivery} from './route.js';
import fs from 'node:fs';
import {parseReel,acting} from './reel.js';
import {ear} from './ear.js';
import {foleySet} from './foley-set.mjs';
import {promenadePlan as plan} from './promenade-paths.js';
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
const perform=acting(reel,objects,nodes);
const cam=new T.PerspectiveCamera(35,16/9);
cam.position.set(1,-9,4);cam.up.set(0,0,1);cam.lookAt(0,0,1);

const {sources,listen}=ear(world);
const cradle=world.getObjectByName('Ferris • radio cradle'),tip=world.getObjectByName('Ferris • hot tip');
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
    hit(name,bus,gain,pan,rate,cut,source,dry){
      assert([gain,pan,rate,cut].every(Number.isFinite),name);
      if(source==='tool'&&cradle)assert(tip.scale.x>.42,'Solder hit with a cold tip');
      if(source==='sky'){
        assert.equal(bus,'nature');
        if(name.startsWith('duo'))assert(Math.abs(beak.quaternion.x)>.065,'Call with a closed beak');
        else assert(wing.weights[0]>=.45,'Wing rustle during a glide');
      }
      if(t>=start)events.push({t,name,source,bus,dry});
    }
  });
  const tick=seconds=>{
    t=seconds;
    perform((t+48)%48,t);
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
  const answer=march.filter(e=>e.t>=22.35&&e.t<=36.75);
  assert.equal(answer.length,taps.length,'Extra steps or dropped taps at '+fps+' fps');
  for(const [i,[side,,,touch]] of taps.entries()){
    const tap=answer[i];
    assert.equal(tap.source,side<0?'march0':'march2');
    assert(tap.name.startsWith('marchBoard')&&tap.dry>=.067&&tap.dry<.14);
    assert(tap.t>=touch-1e-7&&tap.t<touch+(uneven?.158:Math.max(1/fps,.04)),[tap.t,touch,fps]);
  }
  for(const surface of ['Board','Stone']){
    const steps=march.filter(e=>e.name.startsWith('march'+surface));
    assert(new Set(steps.map(e=>e.name)).size>1,'Parade missing '+surface+' variations');
  }
  count('tool','flux',12);
  if(cradle){
    const moves=from('cradle');
    assert.deepEqual(moves.map(e=>e.name),['switch','stop','switch','stop']);
    for(const [i,at] of [28.766,30.022,46.311,47.536].entries())
      assert(Math.abs(moves[i].t-at)<.24,'Missed the radio cradle at '+at);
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
    count('php'+i,'php',0);
    for(const kind of ['llama']){
      const id=kind+i,steps=from(id);
      count(id,kind,68);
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
  count('rigging','shackle',3);count('rigging','hemp',2);
  count('balloon','taffeta',10);count('nova','flick',2);count('nova','glass',4);
  for(const [i,hit] of from('nova','flick').entries())
    assert(Math.abs(hit.t-[12.831,30.831][i])<.158,'Splash out of phase with the shattered shell');
  count('catch','leap',4);count('catch','plunge',4);
  console.log(fps,'fps',events.filter(f=>f.bus==='water').length,'water cues,',events.filter(f=>f.bus==='steps').length,'foot, axle and timber cues');
  // Skipping or resuming playback may prime detectors, never replay old hits.
  for(const second of [72,101,145]){
    const size=events.length;
    tick(second);assert.equal(events.length,size);
    room.pause();tick(second+.04);assert.equal(events.length,size);
  }
}

// In the middle of the organ solo the body stays still. Resample just
// the four exported feet to sweep display phase, speed and dropped frames.
{
  const mixer=ear(world);
  perform(24);mixer.listen(cam,8,0,true);
  const tracks=reel.tracks.filter(tr=>objects[tr.id].name==='FrankenPHP • step');
  assert.equal(tracks.length,4);
  const sample=acting({...reel,tracks},objects);
  let t,seed=813291,runs=0;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const heard=[];
  const sound=contacts(mixer.sources,(name,source)=>{
    if(/^march[0-3]$/.test(source))heard.push({t,source});
  },mixer.head.measure);
  // A stationary pose over the score must be silent even as the clock
  // crosses all eleven cues, just as when a performer is interrupted.
  for(t=23.5;t<34;t+=.03125)sound.feet(t,t>23.5,t);
  assert.equal(heard.length,0,'A tap without a lift');
  for(const uneven of [false,true]){
    for(const speed of [.33,.5,1,1.5,2]){
      for(const fps of [15,16,17,18,19,20,21,22,23,24,25,27,29,30,45,60,75,90,120,144,240]){
        for(let phase=0;phase<32;phase++){
          heard.length=0;
          let dt=uneven?.032:Math.ceil(.024*fps)/fps;
          let live=false;
          for(t=23.52+phase*speed*dt/32;t<34;t+=speed*dt){
            sample(t);
            sound.feet(t/speed,live,t);
            live=true;
            if(uneven)dt=.024+random()*.043+(random()<.025?.058:0);
          }
          assert.equal(heard.length,taps.length,'Short rebound at '+speed+'×, '+fps+' fps');
          for(let j=0;j<taps.length;j++){
            const [side,,,touch]=taps[j],error=(heard[j].t-touch)/speed;
            assert.equal(heard[j].source,side<0?'march0':'march2');
            assert(error>=-1e-7&&error<=(uneven?.1251:dt+.0001),'Landing drift '+error);
          }
          runs++;
        }
      }
    }
  }
  console.log(runs,'tempo and frame variations, all 11 taps on the correct pad');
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


// Live walk state comes from the avatar's own contact count. Simulate a
// change of pace and material, followed by pauses and jumps in the clock.
{
  const input=ear(world),hits=[],events=[];
  const walker={position:new T.Vector3(-1,-15.623,1.627),step:0,speed:0,ground:'wood',run:false,waving:false};
  const camera=new T.PerspectiveCamera(34,32/9);
  camera.up.set(0,0,1);camera.position.set(0,-19,3.12);camera.lookAt(0,-15.623,1.627);
  let clock=0;
  const mixer=locations(input,{
    frame:()=>true,loop(){},close(){},quiet(){},
    hit(name,bus,gain,pan,rate,cut,id,dry,reach){
      if(id!=='miniSole'&&id!=='miniCoat')return;
      const s=input.sources[id];
      assert.equal(bus,'steps');
      assert([gain,pan,rate,cut,dry,reach].every(Number.isFinite));
      assert.equal(gain,levelAt(s,dry,reach));
      const e={name,pan,dry,rate,gain,point:s.point.clone()};
      if(id==='miniCoat')events.push(e);
      else{
        assert.equal(s.contact,'steps');
        assert(s.point.equals(walker.sole??walker.position));
        hits.push(e);
      }
    }
  });
  const tick=(change={},walk=walker,advance=.037)=>{
    Object.assign(walker,change);
    clock+=advance;perform(clock);
    mixer.update(clock,camera,3.5,0,clock,delivery(clock),clock+.18,clock,'',{walk});
  };
  tick();tick({speed:.855});
  assert.equal(hits.length,0,'Motion before a shoe lands');
  tick({step:1});tick();tick();
  assert.equal(hits.length,1);
  assert(hits[0].pan<0&&/^step[0-2]$/.test(hits[0].name));
  walker.position.x=1;
  tick({step:2,run:true,speed:1.865,sole:new T.Vector3(1.075,-15.754,1.627)});
  assert.equal(hits.length,2);
  assert(hits[0].point.x<0&&hits[1].pan>0&&hits[1].dry>hits[0].dry&&hits[1].rate>hits[0].rate);
  assert.equal(hits[1].point.x,1.075);
  tick({step:3,ground:'stone',run:false,speed:0,sole:null});
  assert(/^llamaStone[0-3]$/.test(hits.at(-1).name));
  tick({waving:true});tick();tick();
  assert.equal(events.length,1,'Repeating wave rustle');
  assert(events[0].point.z>hits.at(-1).point.z+.5);
  mixer.pause();tick({step:4});tick({step:19},walker,1);
  tick({step:0});tick({},null);tick({step:11});tick({waving:false});
  assert.equal(hits.length,3,'Replayed steps on resume, seek, reset or return');
  assert.equal(events.length,1,'Replayed wave');
  tick({step:14});
  assert.equal(hits.length,4,'More than one contact after a delayed frame');
  console.log('Walking, running, waving, timber, stone, panning and delayed frames verified');
}

// Exercise the extra Blender takes used by both the live field and the
// stereo prints. Include a loop boundary and all overlapping U1 jobs.
{
  const rig=await foleySet(world,nodes,objects);
  const field=ear(world),footprints=new Map(),events=new Map(),beds=new Set(),taps=[];
  const bank=JSON.parse(fs.readFileSync(new URL('../studies/audio/locations.json',import.meta.url)));
  let t;
  const session=locations(field,{
    frame:()=>true,quiet(){},close(){},
    loop(sample,bus,gain,pan,rate,cut,slot,source){
      assert.equal(bank[sample]?.[2],1,sample);
      if(source?.startsWith('quay-')||source?.startsWith('u1-')||sample==='cooling'){
        assert(field.sources[source]?.point.isVector3,source);
        assert([gain,pan,rate,cut].every(Number.isFinite));
        if(gain>0)beds.add(source+':'+sample);
      }
    },
    hit(sample,bus,gain,pan,rate,cut,source,dry,radius){
      assert.equal(bank[sample]?.[2],0,sample);
      if(/^march[02]$/.test(source)&&t>22.35&&t<36.75)taps.push(t);
      if(!/^quay-|^u1-/.test(source))return;
      const s=field.sources[source];
      assert.equal(gain,levelAt(s,dry,radius));
      assert([gain,pan,rate,cut].every(Number.isFinite));
      if(source.startsWith('quay-shoe')){
        assert.equal(s.contact,'steps');
        assert.equal(s.point.z,plan.elevation);
        const old=footprints.get(source)??[];
        assert(t-(old.at(-1)??-1)>.35,'Repeated shoe strike');
        old.push(t);footprints.set(source,old);
      }else{
        const key=source+':'+sample;
        events.set(key,(events.get(key)??0)+1);
      }
    }
  });
  for(let i=0;i<=48*30;i++){
    t=i/30;
    perform(t);
    const boat=delivery(t);
    session.update(t,cam,9.7,.14,t,boat,t+.18,t,'',rig(t,boat));
  }
  assert.equal(footprints.size,8);
  for(const steps of footprints.values())assert.equal(steps.length,88);
  assert.equal(taps.length,11,'Ambient prints cut off the dance');
  for(const i of [0,1]){
    assert.equal(events.get('quay-scooter'+i+':handbell'),4);
    assert.equal(events.get('quay-hydraulic'+(i+2)+':shackle'),2);
    for(const bed of ['cart','drive'])assert(beds.has('quay-scooter'+i+':'+bed));
    assert(beds.has('quay-hydraulic'+(i+2)+':lift'));
  }
  for(const id of ['u1-rocket:sync','u1-car:stop','u1-ship:wake'])assert.equal(events.get(id),1,id);
  for(const id of ['u1-car:cart','u1-rocket:wind','u1-ship:paddling','fan:cooling','intake:cooling'])assert(beds.has(id),id);
  assert.equal(field.sources.tool.obj.name,'Ferris • iron');
  assert.equal(field.sources.fan.obj.name,'Astral • 2 / intake');
  assert.equal(field.sources.intake.obj.name,'Crosshair • intake 2');
  console.log('704 promenade contacts, 8 scooter bells, 4 lock stops, 3 ambient prints and both PC fans verified');
}

// Drive the live mixer across world boundaries. Use the animated source
// coordinates in the published GLBs, including the avatar's heel bones.
{
  const asset=name=>{
    const data=fs.readFileSync(new URL('../'+name+'.glb',import.meta.url));
    return new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  };
  const field=ear(world),hits=[],loops=new Map();
  let time=0,retired=0;
  const room=locations(field,{
    frame:()=>true,close(){},quiet(){retired++},
    loop(sample,bus,gain,pan,rate,cut,slot,id){
      if(id)loops.set(slot,id);
    },
    hit(sample,bus,gain,pan,rate,cut,id){
      hits.push({sample,id,point:field.sources[id]?.point.clone()});
    }
  });
  function tick(radio,dt=1/30){
    time+=dt;
    perform(time);loops.clear();
    room.update(time,cam,9.7,.14,time,delivery(time),time+.18,time,'',radio);
  }
  const count=(name,id)=>hits.filter(e=>e.sample===name&&e.id===id).length;
  const walker=resident(await asset('mini-me'),world,[''],new T.ShaderMaterial());
  const p=new T.Vector3(-1.52,4.91,1.52),walk={position:p,step:0,waving:false};
  walker.seat(0);tick({walk});
  const contacts=[];
  for(let i=0;i<120;i++){
    if(i===60)p.x=-9; // change from timber to the paved lane
    walk.run=i>=60;walk.speed=walk.run?1.865:.855;
    const distance=walk.speed/30;
    p.x+=distance;p.z=streetHeight(p.x,p.y);assert.notEqual(p.z,null);
    walker.live('walk',p,-Math.PI/2,time,distance,1/30,walk.speed,walk,0);
    walk.ground=deck(walk.sole??p)?'wood':'stone';
    if(walk.step>contacts.length)contacts.push([walk.sole.clone(),walk.ground]);
    tick({walk});
  }
  const shoes=hits.filter(e=>e.id==='miniSole');
  assert.equal(shoes.length,contacts.length);
  assert.deepEqual(new Set(contacts.map(([,k])=>k)),new Set(['wood','stone']));
  for(const [i,[sole,kind]] of contacts.entries()){
    assert(shoes[i].point.equals(sole),'Walking sound left the planted shoe');
    assert(shoes[i].sample.startsWith(kind==='wood'?'step':'llamaStone'));
  }

  cam.position.copy(keyboard);cam.position.y+=9.7;cam.lookAt(keyboard);
  tick(null);assert(field.sources.keysLeft.wall>.9);
  const file=await asset('digital-realm'),city=file.scene.children[0];
  city.quaternion.identity();
  const {emitters}=survey(city),mixer=new T.AnimationMixer(city);
  mixer.clipAction(file.animations[0]).play();
  const realm={time:0,pass:0,emitters},pilot={realm,mode:'free',camera:'chase',bank:0,lift:0,turn:0};
  const cityTick=(t,pass,dt)=>{
    realm.time=t;realm.pass=pass;mixer.setTime(t);
    for(const site of emitters)site.node.getWorldPosition(site);
    tick(pilot,dt);
  };
  hits.length=0;
  cityTick(0,0);assert.equal(retired,1);
  const tram=field.sources.havenTram.point.clone();
  for(const id of ['door0','door1','havenRelay','havenTram','havenWing']){
    assert.equal(loops.get(id),id);
    assert(emitters.includes(field.sources[id].point));
    assert.equal(field.sources[id].wall,0);
  }
  assert.equal(loops.get('havenRail'),'havenTram');
  cityTick(.78,1);cityTick(.84,1);
  room.pause();cityTick(.91,1);cityTick(4,2,.8);cityTick(4.04,1);
  assert(tram.distanceTo(field.sources.havenTram.point)>8);
  assert.equal(count('glass','havenRelay'),1);
  assert.equal(count('sync'),1,'Portal chime repeated on drone activation or resume');
  assert.equal(count('peep'),1,'Checkpoint repeated after a seek or reset');
  const rocket={toy:'rocket',position:keyboard,age:14,space:true,stamps:0,load:.82};
  tick(rocket);assert.equal(loops.get('u1-rocket-cable'),'u1-rocket');
  assert.equal(field.sources['u1-rocket'].wall,0,'Village walls muffled the rocket');
  rocket.stamps=1;tick(rocket);room.pause();tick(rocket);
  rocket.stamps=2;tick(rocket,.6);rocket.stamps=1;tick(rocket);
  assert.equal(count('sync'),2,'Orbit entry repeated on resume');
  assert.equal(count('handbell'),1,'Survey repeated on resume or reset');
  tick(null);assert(field.sources.keysLeft.wall>.9,'No walls on returning home');
  assert(![...loops.keys()].some(k=>/^(haven|u1-)/.test(k)));
  console.log(shoes.length+' animated heel contacts, moving city sources, arrival, pause and return verified');
}
