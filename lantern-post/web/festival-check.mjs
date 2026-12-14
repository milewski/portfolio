// Check the files the viewer plays, including halfway between Blender keys.
// No guide curves are evaluated by this test. Positions are in metres.
import {strict as assert} from 'node:assert';
import fs from 'node:fs';
import {AnimationMixer,Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {parseReel} from './reel.js';
import {notes} from './nocturne.js';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url));
const pos=o=>o.getWorldPosition(new Vector3());
const pin=(o,x,y,z)=>o.localToWorld(new Vector3(x,y,z));
const marks=['Laravel','Laravel Horizon','Filament','Laravel Telescope','Laravel Pulse'];
const words=marks.map(n=>'Balloon • '+n);
function rig(get){
  const grip=get('PHP • grip'),fan=get('Balloon • keeper');
  const cords=words.map((name,i)=>[get('Balloon • line '+(i+1)),get(name)]);
  const stats={line:0,grip:0,hook:0,speed:0};
  let previous;
  return {
    stats,
    check(held,hook,onKey){
      for(const [line,top] of cords){
        const gap=pos(top).distanceTo(pin(line,0,0,1));
        stats.line=Math.max(gap,stats.line);
        assert(line.scale.z>.24&&line.scale.z<1.43,'cord length');
      }
      const keeper=pos(fan);
      if(previous)stats.speed=Math.max(stats.speed,120*previous.distanceTo(keeper));
      previous=keeper;
      if(held)stats.grip=Math.max(stats.grip,keeper.distanceTo(pin(grip,0,-.021,.096)));
      else{
        const gap=keeper.distanceTo(pin(hook,0,-.036,.046));
        stats.hook=Math.max(stats.hook,gap);
        if(onKey)assert(gap<.0004,'off the socket at keyed frame');
      }
    }
  };
}
function report(label,stats){
  console.log(label,Object.entries(stats).map(([k,n])=>k+' '+(k==='speed'?n.toFixed(2)+' m/s':(n*1000).toFixed(3)+' mm')).join(', '));
  assert(stats.speed<11,'jumping ring');
  for(const k of ['line','grip'])assert(stats[k]<.001,k+' disconnected');
  // Between keys the hook tip describes a circular arc and the ring a
  // chord. The gap must remain under half the 9 mm wire radius.
  assert(stats.hook<.004,'hook left its eye');
}

const {nodes}=JSON.parse(read('studies/mesh.json'));
const stream=read('studies/studio/town.reel'),reel=parseReel(stream.buffer,stream.byteOffset);
const tracks=new Map(reel.tracks.map(t=>[t.id,t]));
const ids=nodes.map((o,i)=>[o,i]).filter(([o])=>['silk','jumbo','march'].includes(o.anim?.[0]));
const active=new Set();
for(const [,id] of ids)for(let i=id;i>=0;i=nodes[i].parent)active.add(i);
const groups=nodes.map((o,id)=>{
  const g=new Group();
  g.name=o.name;g.position.fromArray(o.p);g.rotation.set(...o.r,'ZYX');
  if(!active.has(id)&&o.name!=='Balloon • keeper')g.visible=false;
  return g;
});
for(const [i,g] of groups.entries())if(g.visible&&nodes[i].parent>=0)groups[nodes[i].parent].add(g);
const get=name=>groups.find(o=>o.name===name);
const stage=rig(get);
const sphere=get('Nova • held sphere'),elephant=get('Express • elePHPant');
const mount=get('FrankenPHP • mount');
const swing=get('Festival • clevis'),seat=get('Composer • travelling seat');
const organ=Array.from({length:10},(_,i)=>get('Composer • pipe '+(i+1)));
const valves=organ.map(o=>o.position.z);
const actors=Array.from(active,id=>[groups[id],tracks.get(id)]).filter(([,t])=>t);
function show(f){
  for(const [o,t] of actors){
    const a=t.sample(f);
    o.position.fromArray(a);o.quaternion.fromArray(a,3).normalize();o.scale.fromArray(a,7);
  }
  groups[0].updateMatrixWorld();
}
show(0);
const first=actors.map(([o])=>o.matrixWorld.clone());
let bottom=10,apex=0,before=0,after=0,grounded=0;
for(let k=0;k<=48*120;k++){
  const t=k/120;
  show(k*.5);
  stage.check(t>=23.878&&t<=35.696,swing,k%2===0);
  if(t>23.01&&t<36.0){
    assert(pos(seat).distanceTo(new Vector3(3.04,3.242,3.532-.038*Math.exp(-(((t-23.05)/.094)**2))))<.0016,'organ seat at '+t);
    grounded++;
  }
  if(t<21.8||t>37.1)assert(pos(seat).distanceTo(pin(mount,0,.201,.594))<.0016,'out of the saddle at '+t);
  const altitude=pos(sphere).z-.335;
  bottom=Math.min(bottom,altitude);
  if(altitude<0){
    if(!before)before=t;
    after=t;
  }
  apex=Math.max(apex,pos(elephant).z);
}
for(const [i,[o]] of actors.entries())
  assert(o.matrixWorld.elements.every((v,j)=>Math.abs(v-first[i].elements[j])<.00035),o.name+' open seam');
report('Village',stage.stats);
console.log('Orb',bottom.toFixed(4),'m, water from',before.toFixed(3),'to',after.toFixed(3),'s');
assert(grounded>1500&&apex>4.97&&apex<5.13);
assert(bottom>-.05&&bottom<-.016&&before>30.73&&after<30.91);
assert.equal(new Set(notes.map(n=>n.key)).size,10);
for(const n of notes){
  show(n.time*60);
  assert(organ[n.key].position.z-valves[n.key]>.089,'closed valve '+n.key+' at '+n.time);
}
console.log('All',notes.length,'notes open the correct pallet.');

const bytes=read('php-balloons.glb');
const {scene,cameras,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const clip=animations[0];
assert.equal(animations.length,1);
assert(clip.tracks.length>=50&&Math.abs(clip.duration-4.8)<.00001);
assert(cameras.length===1&&cameras[0].isOrthographicCamera);
assert(Math.abs(cameras[0].right/cameras[0].top-.75)<.0001);
for(const tr of clip.tracks){
  const n=tr.getValueSize();
  assert.equal(tr.times.length,289,tr.name);
  assert(tr.values.every(Number.isFinite));
  assert.deepEqual(tr.values.slice(0,n),tr.values.slice(-n),tr.name+' seam');
}
const names=new Set(),parts=new Map(),eyes=[];
scene.traverse(o=>{
  if(o.userData.pivot==null)return;
  const {name,pivot,technologies=[]}=o.userData;
  assert.equal(name,nodes[pivot].name);
  parts.set(name,o);
  if(name==='PHP • eyelid')eyes.push(o);
  for(const tag of technologies)names.add(tag);
});
assert.equal(eyes.length,2);
assert.deepEqual([...names].sort(),[...marks,'PHP','Laravel Nova'].sort());
const portrait=rig(name=>parts.get(name)),mixer=new AnimationMixer(scene);
mixer.clipAction(clip).play();
for(let k=0;k<=576;k++){
  mixer.setTime(k/120);
  scene.updateMatrixWorld();
  portrait.check(true);
  if(k===38)assert(eyes.every(o=>o.scale.z<.01));
}
report('Transparent glTF',portrait.stats);
