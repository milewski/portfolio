// The reusable GLB is in place. Compare every animated local joint to
// the Blender take the village plays, including each of the three curls.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {AnimationMixer,Quaternion,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {parseReel} from './reel.js';

const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url));
async function open(filename){
  const bytes=read(filename);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
}
const {scene,cameras,animations}=await open('github-ollama.glb');
assert.equal(animations.length,1);
assert.equal(animations[0].duration,48);
assert.equal(cameras.length,1);
assert(cameras[0].isOrthographicCamera);
const mixer=new AnimationMixer(scene);
mixer.clipAction(animations[0]).play();
const file=read('studies/studio/town.reel');
const reel=parseReel(file.buffer,file.byteOffset);
const tracks=new Map(reel.tracks.map(tr=>[tr.id,tr]));
const parts=[],names=new Set(),tails=[],eyes=[];
scene.traverse(o=>{
  if(o.morphTargetInfluences)tails.push(o);
  if(o.userData.name==='Mona • eye')eyes.push(o);
  if(o.userData.pivot==null)return;
  parts.push(o);
  for(const tag of o.userData.technologies??[])names.add(tag);
});
assert.deepEqual([...names].sort(),['GitHub','Hugging Face','Ollama','Qwen']);
assert.equal(eyes.length,2);
assert(tails.length>0&&tails.every(o=>o.morphTargetInfluences.length===3));
assert.equal(parts.filter(o=>o.userData.name==='Hoof').length,4);
const position=new Vector3(),size=new Vector3(),rotation=new Quaternion();
let error=0,comparisons=0;
for(let frame=0;frame<2880;frame++){
  // glTF stores sample times in binary32. Hit the stored key exactly
  // instead of interpolating several microseconds across a blink.
  mixer.setTime(Math.fround(frame/60));
  for(const obj of parts){
    const {name,pivot}=obj.userData;
    if(name==='Express • Ollama'||name==='Ollama • footing'){
      assert(obj.position.length()<.00001&&Math.abs(obj.quaternion.w)>.99999);
      continue;
    }
    const v=tracks.get(pivot).sample(frame);
    error=Math.max(error,position.fromArray(v).distanceTo(obj.position),
      size.fromArray(v,7).distanceTo(obj.scale),
      1-Math.abs(rotation.fromArray(v,3).normalize().dot(obj.quaternion)));
    if(name==='Mona • tail'){
      for(const mesh of tails)for(let i=0;i<3;i++)
        error=Math.max(error,Math.abs(mesh.morphTargetInfluences[i]-v[i+10]));
    }
    assert(error<.00012,name+' frame '+frame+' error '+error);
    comparisons++;
  }
  if(frame===72)assert(eyes.every(o=>o.scale.z<.05));
  if(frame===1416)assert.equal(eyes.filter(o=>o.scale.z<.05).length,1);
}
console.log('Isolated ride and town match across 2,880 frames,',comparisons,
  'local poses and all three morph targets. Maximum difference',error);

// The short take contains one extra key at frame 289 for seamless looping.
// Validate that key directly. AnimationMixer wraps before sampling it.
const hello=await open('github-ollama-loop.glb');
assert.equal(hello.cameras.length,1);
assert(hello.cameras[0].isOrthographicCamera);
assert.equal(hello.animations.length,1);
const [clip]=hello.animations;
assert(Math.abs(clip.duration-4.8)<1e-5);
const repeatedEyes=[],feet=[];
for(const tr of clip.tracks){
  const n=tr.getValueSize();
  assert.equal(tr.times.length,289,tr.name);
  assert.deepEqual(tr.values.slice(0,n),tr.values.slice(-n),tr.name+' open seam');
  assert(tr.values.every(Number.isFinite));
  if(/^Hoof(_\d+)?\.position$/.test(tr.name)){
    // Local Y in this Z-up Blender parent is forward travel.
    const y=tr.values.filter((_,i)=>i%n===1);
    const centre=(Math.max(...y)+Math.min(...y))/2;
    feet.push(y.filter((v,i)=>i&&y[i-1]<=centre&&v>centre).length);
  }
  if(/Mona_•_eye(_\d+)?\.scale$/.test(tr.name))repeatedEyes.push(tr);
}
assert.deepEqual(feet,[7,7,7,7]);
assert.equal(repeatedEyes.length,2);
const closed=frame=>repeatedEyes.filter(tr=>tr.values[frame*3+2]<.05).length;
assert.equal(closed(158),1,'wink');
assert.equal(closed(229),2,'blink');
console.log('Greeting closes all',clip.tracks.length,'tracks with seven strides, a wink and a blink.');
