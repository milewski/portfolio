// Check both the structure and an actual three.js import of the interchange file.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationMixer,Vector3,DataTexture,SRGBColorSpace} from 'three';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';

const bytes=fs.readFileSync(new URL('../lantern-post.glb',import.meta.url));
const {issues}=await validateBytes(new Uint8Array(bytes),{maxIssues:2000});
assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages.slice(0,5)));
// Node has no browser image decoder. Decode the in-buffer print on stdin
// and give three the same RGBA channels that the browser receives.
const loader=new GLTFLoader();
loader.register(parser=>({
  name:'PackedMiniature',
  async loadTexture(index){
    const {textures,images}=parser.json;
    const image=images[textures[index].source];
    assert.equal(image.mimeType,'image/png');
    assert.equal(image.uri,undefined);
    const png=Buffer.from(await parser.getDependency('bufferView',image.bufferView));
    const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
    assert(w===h&&w>=128);
    assert(fs.readFileSync(new URL('../signal-watch.glb',import.meta.url)).includes(png));
    const pixels=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-pix_fmt','rgba','-f','rawvideo','pipe:1'],
      {input:png,maxBuffer:w*h*4+1024,windowsHide:true});
    assert.equal(pixels.length,w*h*4);
    return new DataTexture(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength),w,h);
  }
}));
const asset=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const {scene,animations}=asset;
assert.equal(animations.length,1);
assert.equal(animations[0].duration,48);
const mixer=new AnimationMixer(scene);
mixer.clipAction(animations[0]).play();
const named=new Map();
scene.traverse(obj=>{if(obj.userData.name)named.set(obj.userData.name,obj)});
for(const name of ['Moby Dock','ZSA Moonlander','FrankenPHP • parade','Traefik • line up','SQLite • dispatch ledger','Slonik • car badge']){
  assert(named.has(name),name+' was missing on import');
}
const watch=named.get('Watch • Case'),cover=named.get('Watch • Lid');
assert.equal(watch.parent,named.get('Signal station'));
assert.equal(cover.parent,watch);
const photo=cover.children.find(m=>m.material?.map);
assert.equal(photo.material.map.colorSpace,SRGBColorSpace);
assert.equal(photo.geometry.attributes.uv.count,photo.geometry.attributes.position.count);
assert(!animations[0].tracks.some(track=>track.name.includes('Watch')),'The main take opens the lid');
const frank=named.get('FrankenPHP • parade'),rider=named.get('Composer • travelling seat');
assert.equal(rider.parent,frank);
assert.equal(named.get('Composer • allegro').parent,rider);
assert.equal(named.get('Gramophone • mouth').parent,named.get('Gramophone • horn'));
const nose=named.get('FrankenPHP • trunk');
assert.equal(nose.morphTargetInfluences.length,4);
function checkMarch(t){
  mixer.setTime(t);scene.updateMatrixWorld(true);
  return {x:frank.getWorldPosition(new Vector3()),loud:nose.morphTargetInfluences[0],
    separation:rider.getWorldPosition(new Vector3()).distanceTo(frank.getWorldPosition(new Vector3()))};
}
const breath=checkMarch(5.35),call=checkMarch(7.017),solo=checkMarch(31.5),bow=checkMarch(39);
assert(call.x.distanceTo(breath.x)>2&&breath.loud<.1&&call.loud>.94);
assert(solo.loud>.89&&solo.separation>2.3&&call.separation<1.5&&bow.separation<1.5);
const owl=named.get('Duo • language courier'),wall=named.get('Post office • name stickers');
assert(owl&&wall&&!named.has('Swift')&&!named.has('Swallow wing'));
for(const letter of '拉斐尔')assert.equal(named.get('Sticker • '+letter).parent,wall);
mixer.setTime(5.119);
const above=owl.getWorldPosition(new Vector3()),corner=wall.getWorldPosition(new Vector3());
mixer.setTime(31.33);
assert(above.y>11&&owl.getWorldPosition(new Vector3()).y<2);
assert(corner.distanceTo(wall.getWorldPosition(new Vector3()))<.00001);
const water=asset.parser.json.materials.find(m=>m.name==='Canal');
assert(water?.alphaMode==='BLEND'&&water.pbrMetallicRoughness.baseColorFactor[3]<.5);
const bed=named.get('Beneath the canal');
for(const [id,label] of [['jQuery • tube set','jQuery'],['CorelDRAW • 3½ inch disk','CorelDRAW'],['JavaScript • field manual','JavaScript manual']]){
  const part=named.get(id);
  assert(part&&part.parent===bed&&part.userData.technologies.includes(label)&&part.position.z<-.9,id);
}
const fish=named.get('Minnow 01');
mixer.setTime(0);const start=fish.getWorldPosition(new Vector3());
mixer.setTime(4);
assert(start.distanceTo(fish.getWorldPosition(new Vector3()))>2);
const flukes=named.get('Moby • flukes');
assert.equal(flukes.morphTargetInfluences.length,4);
const whale=named.get('Moby Dock');
const at=t=>{
  mixer.setTime(t);scene.updateMatrixWorld(true);
  const p=whale.getWorldPosition(new Vector3());
  const tip=Array.from({length:flukes.geometry.attributes.position.count},(_,i)=>flukes.getVertexPosition(i,new Vector3()).z);
  return {p:p.toArray(),tip,weights:flukes.morphTargetInfluences.slice()};
};
const dock=at(5.867),kick=at(32.35),out=at(35.6);
const flex=dock.tip.reduce((best,z,i)=>Math.max(Math.abs(kick.tip[i]-z),best),0);
assert(kick.weights[2]>.5&&flex>.4);
const pos=new Vector3(),core=new Vector3();
for(let i=0;i<=2880;i+=5){
  mixer.setTime(i/60);scene.updateMatrixWorld(true);
  named.get('Kite • printed guards').getWorldPosition(pos);
  named.get('Kite • flight deck').getWorldPosition(core);
  if(i>26.607*60&&i<47.22*60)assert(pos.distanceTo(core)<.00031,'Split drone at frame '+i);
  if(i===240)assert(pos.x>10);
  if(i===1115)assert(Math.abs(pos.x)<1.99);
  if(i===2445)assert(pos.y>4.38);
  if(i===2700)assert(pos.distanceTo(new Vector3(-14.209,3.963,3.534))<.006);
}
assert(out.p[0]-dock.p[0]>10);
console.log('glTF verified',bytes.length,'bytes,',animations[0].tracks.length,'animated properties and',issues.numWarnings,'warnings');
console.log('Fluke travel',flex,'with drone print, handoff, flight and landing verified');
