// Flight geometry, authoring metadata, animation continuity and navigation.
// Run with node web/realm-test.mjs from the project root.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';
import {Vector2,Vector3,AnimationMixer} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {survey} from './realm.js';
import {realmPilot,tideLocks} from './realm-nav.js';
import {terrain,aircraft} from './piloting.js';
import {realmSound} from './realm-sound.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const blob=read('digital-realm.glb');
const {issues}=await validateBytes(blob);
assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages.slice(0,3)));
const city=await new GLTFLoader().parseAsync(blob.buffer.slice(blob.byteOffset,blob.byteOffset+blob.byteLength),'');
const scene=city.scene.children[0];
scene.quaternion.identity();
const layout=survey(scene),take=city.animations[0];
assert.equal(take.duration,48);
assert.ok(layout.walls.length>=60);
assert.ok(layout.emitters.length>=5);
assert.deepEqual(layout.rings.map(b=>b.id).sort(),[1,2,3,4,5]);
assert.ok(take.tracks.length>=20);
for(const track of take.tracks){
  const size=track.getValueSize(),v=track.values;
  const quat=track.name.endsWith('.quaternion');
  let largest=0;
  for(let i=size;i<v.length;i+=size){
    let dot=0,step=0;
    for(let j=0;j<size;j++){
      dot+=v[i+j]*v[i-size+j];
      step+=(v[i+j]-v[i-size+j])**2;
    }
    largest=Math.max(largest,Math.sqrt(step));
    if(quat)assert.ok(dot>.972,track.name+' flips a quaternion');
  }
  assert.ok(largest<.68,track.name+' jumps at a key');
  const first=v.slice(0,size),last=v.slice(-size);
  const same=first.every((x,j)=>Math.abs(x-last[j])<.001);
  const antipodes=quat&&first.every((x,j)=>Math.abs(x+last[j])<.001);
  assert.ok(same||antipodes,track.name+' jumps at the join');
}
const player=new AnimationMixer(scene);
player.clipAction(take).play();
function soundPoint(which,t){
  const point=layout.emitters.find(e=>e.id===which);
  player.setTime(t);return point.node.getWorldPosition(new Vector3());
}
for(const id of ['ray','train']){
  assert.ok(soundPoint(id,0).distanceTo(soundPoint(id,4))>8,id+' is stationary');
}
// Use the actual village survey and gate locations. An edit to one bridge
// should leave the drill valid without updating hardcoded test coordinates.
const harbor=read('digital-haven.glb');
const doc=JSON.parse(harbor.toString('utf8',20,20+harbor.readUInt32LE(12)));
const door=doc.nodes.find(n=>n.extras?.landmark==='Locksmith').extras;
const gates=[-1,1].map(side=>({
  side,x:side===1?door.east:door.west,root:{position:{y:door.y}},
  uniforms:{extent:{value:new Vector2(door.width*2+.04,door.rise+door.spring+.022)}}
}));
const surface=terrain(read('studies/ceiling.bin')),tide=tideLocks(gates,surface);
const forward={forward:1,strafe:0,turn:0,lift:0,precision:false};
for(const gate of tide.mouths){
  const air=aircraft(tide.floor,tide.constrain);
  const pilot=realmPilot(layout);
  for(const hz of [15,30,60,90,144]){
    tide.approach(air,gate);
    for(let i=0;i<hz*2&&!tide.crossing(air.p);i++)air.advance(1/hz,forward);
    assert.equal(tide.crossing(air.p)?.name,gate.name);
    assert.ok(air.p.z<door.spring);
    assert.equal(tide.crossing(new Vector3(gate.x,gate.y,6.8)),undefined);
    assert.equal(tide.crossing(new Vector3(gate.x,gate.y+2.37,2.5)),undefined);
    air.reset(-14.209,-3.53,4.342);
    const guide=tide.guide(air,gate);
    for(let i=0;i<hz*14&&!tide.crossing(air.p);i++)guide(i/hz);
    assert.equal(tide.crossing(air.p)?.name,gate.name);
    const entry=layout.gates.find(g=>g.name===gate.name);
    pilot.reset(entry);
    let worst=100;
    for(let i=0;i<hz*14&&!pilot.exit;i++){
      pilot.advance(1/hz,forward);
      worst=Math.min(worst,pilot.clearance);
    }
    assert.equal(pilot.stamps.size,5,'Missed a ring');
    assert.equal(pilot.exit,gate.name==='east'?'west':'east');
    assert.ok(worst>.399,'Fuselage lost clearance');
    tide.depart(air,gate);
    assert.ok(air.p.x*gate.side<Math.abs(gate.x));
    assert.equal(tide.crossing(air.p),undefined);
  }
}
// Include separate mechanical lifts and workstation panels from the
// latest publication. The overhang is invisible to a heightmap alone.
const {bridgeDrill}=await import('./realm-bridge.mjs');
await bridgeDrill(read,tide);
// Exercise high climb, obstacle tangencies, the underside of the overhead
// exchange, camera pull-in, simultaneous strafe + turn, and an idle hover.
const pilot=realmPilot(layout),eye=new Vector3(),aim=new Vector3();
pilot.reset(layout.gates[0]);
const axes={...forward};
for(let step=0;step<3600;step++){
  const t=step/30;
  axes.strafe=Math.sign(Math.cos(t*.52));
  axes.turn=.72*Math.sin(t*.26);
  axes.lift=Math.sign(Math.cos(t*.349));
  axes.forward=Math.sign(Math.cos(t*.242));
  pilot.advance(1/30,axes);
  pilot.camera(eye,aim,['chase','map','nose'][Math.floor(t/3)%3],1/30,1+Math.cos(t)*.38);
  assert.ok(pilot.clearance>.397,'Clipping a solid at '+pilot.p.toArray());
  assert.ok(eye.z>0&&eye.distanceTo(aim)>.03&&Number.isFinite(eye.lengthSq()));
  if(pilot.exit)pilot.reset(layout.gates.find(g=>g.name===pilot.exit));
}
const loops=[],hits=[];
const bus={loop:(...a)=>loops.push(a),hit:(...a)=>hits.push(a)};
const head={mic:new Vector3(2,53,18),toward:new Vector3(0,1,0),up:new Vector3(0,0,1)};
const sound={time:1.5,pass:0,emitters:layout.emitters};
realmSound(bus,head,sound,true);
const close=loops.find(row=>row[6]==='havenRelay');
assert.ok(close[3]<0);
loops.length=0;
head.mic.set(-12,12,9);sound.pass++;
realmSound(bus,head,sound,false);
const remote=loops.find(row=>row[6]==='havenRelay');
assert.ok(remote[2]<close[2]&&remote[3]>0);
assert.ok(hits.some(row=>row[0]==='peep'));
console.log('City GLB, 48-second take, both portals and all five beacons passed at 15–144 Hz.');
console.log('Passed two minutes of collision tests and directional audio checks.');
