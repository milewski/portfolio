// Validate the exported creature in Three.js against the runtime rig at
// every cue, including very small arm scales just before each grip lands.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';
import {acting,parseReel} from './reel.js';
import {duration} from './incident-score.js';

const data=JSON.parse(fs.readFileSync(new URL('../studies/mite/mesh.json',import.meta.url)));
const bytes=fs.readFileSync(new URL('../paper-mite.glb',import.meta.url));
const {issues}=await validateBytes(new Uint8Array(bytes),{maxIssues:2000});
assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages.slice(0,5)));
const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
assert.equal(animations.length,1);
assert.ok(Math.abs(animations[0].duration-duration)<.0001);
const mixer=new T.AnimationMixer(scene);
mixer.clipAction(animations[0]).play();
const named=new Map();
scene.traverse(o=>{if(o.userData.name)named.set(o.userData.name,o)});
const rig=data.nodes.map(o=>{
  const obj=new T.Group();obj.name=o.name;obj.rotation.set(...o.r,'ZYX');obj.position.fromArray(o.p);return obj;
});
data.nodes.forEach(({parent},i)=>{if(parent>=0)rig[parent].add(rig[i])});
const reel=fs.readFileSync(new URL('../studies/studio/mite.reel',import.meta.url));
const pose=acting(parseReel(reel.buffer,reel.byteOffset),rig);
let worst=0;
for(let i=0;i<Math.round(60*duration);i++){
  const t=i/60;
  mixer.setTime(t);
  pose(t);
  for(const node of rig){
    const actual=named.get(node.name);
    assert.ok(actual,node.name);
    const a=node.position.distanceTo(actual.position);
    const b=node.quaternion.angleTo(actual.quaternion.clone().normalize());
    const s=node.scale.distanceTo(actual.scale);
    assert.ok(Math.max(a,b,s)<.00019,'Rig mismatch '+node.name+' at '+t+' '+[a,b,s]);
    worst=Math.max(worst,a,b,s);
  }
}
console.log('GLB passed',data.nodes.length,'objects',Math.round(60*duration),'frames',animations[0].tracks.length,'channels, maximum error',worst);
