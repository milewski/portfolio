// Check the files the viewer plays, including halfway between Blender keys.
// No guide curves are evaluated by this test. Positions are in metres.
import {strict as assert} from 'node:assert';
import fs from 'node:fs';
import {AnimationMixer,Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {parseReel} from './reel.js';
import {notes} from './nocturne.js';
import {balloonTime,balloonPeriod,impacts} from './tailwind.js';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url));
const pos=o=>o.getWorldPosition(new Vector3());
const pin=(o,x,y,z)=>o.localToWorld(new Vector3(x,y,z));
const marks=['Laravel','Laravel Horizon','Filament','Laravel Telescope','Laravel Pulse'];
const words=marks.map(n=>'Balloon • '+n);
function rig(get){
  const grip=get('PHP • grip'),fan=get('Balloon • keeper');
  const cords=words.map((name,i)=>[get('Balloon • line '+(i+1)),get(name)]);
  const stats={line:0,grip:0,speed:0};
  let previous;
  return {
    stats,
    check(){
      for(const [line,top] of cords){
        const gap=pos(top).distanceTo(pin(line,0,0,1));
        stats.line=Math.max(gap,stats.line);
        assert(line.scale.z>.24&&line.scale.z<1.43,'cord length');
      }
      const keeper=pos(fan);
      if(previous)stats.speed=Math.max(stats.speed,120*previous.distanceTo(keeper));
      previous=keeper;
      stats.grip=Math.max(stats.grip,keeper.distanceTo(pin(grip,0,-.021,.096)));
    }
  };
}
function report(label,stats){
  console.log(label,Object.entries(stats).map(([k,n])=>k+' '+(k==='speed'?n.toFixed(2)+' m/s':(n*1000).toFixed(3)+' mm')).join(', '));
  assert(stats.speed<11,'jumping ring');
  for(const k of ['line','grip'])assert(stats[k]<.001,k+' disconnected');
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
const seat=get('Composer • travelling seat');
const pieces=groups.filter(o=>o.name.startsWith('Nova • shard '));
assert.equal(pieces.length,20);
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
const assembled=pieces.map(o=>o.position.clone());
let bottom=10,apex=0,grounded=0;
for(let k=0;k<=48*120;k++){
  const t=k/120;
  show(k*.5);
  stage.check();
  if(t>23.01&&t<36.0){
    assert(pos(seat).distanceTo(new Vector3(3.04,3.242,3.532-.038*Math.exp(-(((t-23.05)/.094)**2))))<.0016,'organ seat at '+t);
    grounded++;
  }
  if(t<21.8||t>37.1)assert(pos(seat).distanceTo(pin(mount,0,.201,.594))<.0016,'out of the saddle at '+t);
  const altitude=pos(sphere).z-.335;
  bottom=Math.min(bottom,altitude);
  assert(pos(elephant).z>1.6,'PHP touched the road at '+t);
  if(impacts.every(at=>Math.abs(t-at)>2.2)){
    assert(sphere.position.distanceTo(new Vector3(-.038,-.411,-.701))<.0004,'loose grip');
    for(const [j,o] of pieces.entries())assert(o.position.distanceTo(assembled[j])<.0003,'open seam');
  }
  apex=Math.max(apex,pos(elephant).z);
}
for(const [i,[o]] of actors.entries())
  assert(o.matrixWorld.elements.every((v,j)=>Math.abs(v-first[i].elements[j])<.00035),o.name+' open seam');
report('Village',stage.stats);
assert(grounded>1500&&apex>2.9&&apex<3.5);
assert(bottom>-.007&&bottom<-.002);
for(const [i,at] of impacts.entries()){
  const runtime=[12.8,30.8][i];
  assert(Math.abs(balloonTime(runtime)-at)<.0001);
  assert(Math.abs(balloonTime(runtime+balloonPeriod)-at)<.0001);
  assert(Math.abs(balloonTime(runtime+48)-at)>1);
  const samples=[-.6,-.4,-.2,0].map(delta=>{show((at+delta)*60);return pos(sphere).z});
  for(let n=1;n<3;n++){
    const gravity=(samples[n-1]+samples[n+1]-2*samples[n])/.04;
    assert(Math.abs(gravity+9.81)<.05,'ballistic acceleration '+gravity);
  }
  assert(pos(elephant).z-pos(sphere).z>1.85);
  show((at+.412)*60);
  const scattered=pieces.filter((o,j)=>o.position.distanceTo(assembled[j])>.24);
  assert(scattered.length>=17,'incomplete shatter at '+at);
  console.log('Nova',runtime,'s,',samples[0].toFixed(2),'m to impact,',scattered.length,'fragments in flight');
}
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
  portrait.check();
  if(k===340)assert(eyes.every(o=>o.scale.z<.01));
}
report('Transparent glTF',portrait.stats);
