// Compare the published PNG and both WebP animations with the actual
// moving silhouette from the GLB camera. Requires animated WebP in FFmpeg.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {AnimationMixer,Matrix4,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const asset=suffix=>fileURLToPath(new URL('../duolingo'+suffix,import.meta.url));
const bytes=fs.readFileSync(asset('.glb'));
const data=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const {scene,cameras,animations}=await new GLTFLoader().parseAsync(data,'');
assert.equal(cameras.length,1);
assert(cameras[0].isOrthographicCamera);
assert.equal(animations.length,1);
const [clip]=animations;
assert.equal(clip.duration,4);
// Check the closing keys directly. Playback would wrap at four seconds.
for(const tr of clip.tracks){
  assert.equal(tr.times.length,241,tr.name);
  assert(tr.times.every((t,i)=>t===Math.fround(i/60)),tr.name);
  assert(tr.values.every(Number.isFinite),tr.name);
  const n=tr.getValueSize();
  assert.deepEqual(tr.values.slice(0,n),tr.values.slice(-n),tr.name+' open seam');
}

const parts=new Map(),meshes=[];
scene.traverse(o=>{
  if(o.isMesh)meshes.push(o);
  if(o.userData.pivot!=null){
    assert.equal(o.userData.role,'duo');
    parts.set(o.userData.name,o);
  }
});
const pair=part=>[-1,1].map(side=>parts.get('Duo • '+part+' '+side));
const expected=['language courier','pitch and bank','schoolbag','calling','tail'].map(k=>'Duo • '+k);
for(const key of ['crest','eyelid','iris','squint','wing','leg','toes','zip pull']){
  expected.push('Duo • '+key+' -1','Duo • '+key+' 1');
}
assert.deepEqual([...parts.keys()].sort(),expected.sort(),'unexpected passengers or trailing cards');
const lids=pair('eyelid'),squints=pair('squint'),wings=pair('wing');
for(const wing of wings){
  assert.deepEqual(wing.userData.targetNames,['Catch the air','Feather the return']);
  assert.equal(wing.geometry.morphAttributes.position.length,2);
  for(const delta of wing.geometry.morphAttributes.position)assert(delta.array.some(n=>Math.abs(n)>.05));
}
const mixer=new AnimationMixer(scene),p=new Vector3(),vp=new Matrix4(),mvp=new Matrix4();
mixer.clipAction(clip).play();
const bounds=[],sweep=[0,0],rest=wings.map(o=>o.quaternion.clone()),weights=[[],[],[],[]];
let blink=false;
for(let f=0;f<240;f++){
  mixer.setTime(Math.fround(f/60));
  scene.updateMatrixWorld();
  if(!f)assert(lids.every(o=>o.scale.z>.95)&&squints.every(o=>o.scale.z<.05));
  if(lids.every(o=>o.scale.z<.05)&&squints.every(o=>o.scale.z>.95))blink=true;
  wings.forEach((wing,i)=>{
    sweep[i]=Math.max(sweep[i],rest[i].angleTo(wing.quaternion));
    wing.morphTargetInfluences.forEach((w,k)=>weights[2*i+k].push(w));
  });
  const box=[1,1,0,0];
  vp.multiplyMatrices(cameras[0].projectionMatrix,cameras[0].matrixWorldInverse);
  for(const mesh of meshes){
    mvp.multiplyMatrices(vp,mesh.matrixWorld);
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.getVertexPosition(i,p).applyMatrix4(mvp);
      const x=(1+p.x)/2,y=(1-p.y)/2;
      box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
    }
  }
  assert(Math.min(box[0],box[1],1-box[2],1-box[3])>.02,'camera crop at frame '+(f+1));
  bounds.push(box);
}
assert(blink&&Math.min(...sweep)>.65,'missing blink or wing articulation');
assert(weights.every(w=>Math.max(...w)-Math.min(...w)>.8),'insufficient feather bend');
console.log('Duo GLB:',clip.tracks.length,'tracks close at 4s, both wings, feather poses and blink verified');

const run=(program,...args)=>execFileSync(program,['-v','error',...args],{windowsHide:true,maxBuffer:65*1024*1024});
for(const [suffix,size,frames] of [['.png',2160,1],['.webp',320,120],['-loop.webp',720,120]]){
  const file=asset(suffix),label='duolingo'+suffix;
  const {streams,frames:keys}=JSON.parse(run('ffprobe','-show_entries',
    'stream=width,height,codec_name:frame=pts_time,duration_time','-of','json',file));
  assert.deepEqual([streams[0].width,streams[0].height,keys.length],[size,size,frames],label);
  if(frames>1){
    const webp=fs.readFileSync(file),at=webp.indexOf('ANIM');
    assert(at>0&&webp.readUInt16LE(at+12)===0,label+' must loop forever');
    for(const [i,k] of keys.entries()){
      assert(Math.abs(+k.pts_time-i/30)<.0011&&Math.abs(+k.duration_time-1/30)<.0011,label+' cadence '+i);
    }
  }else assert.equal(streams[0].codec_name,'png');
  const alpha=run('ffmpeg','-xerror','-i',file,'-vf','alphaextract','-fps_mode','passthrough',
    '-pix_fmt','gray','-f','rawvideo','pipe:1');
  const n=size*size;
  assert.equal(alpha.length,n*frames,label);
  let margin=size,error=0;
  const motion=[];
  for(let f=0;f<frames;f++){
    const box=[size,size,0,0],prev=(f+frames-1)%frames;
    let area=0,change=0;
    for(let i=0;i<n;i++){
      const a=alpha[f*n+i];
      change+=Math.abs(a-alpha[prev*n+i]);
      if(!a)continue;
      const x=i%size,y=Math.floor(i/size);
      margin=Math.min(margin,x,y,size-1-x,size-1-y);
      if(a<128)continue;
      area++;
      box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);
    }
    assert(area/n>.15&&margin>size*.02,label+' empty or clipped frame '+f);
    // WebP samples every other Blender key. A held or shifted pose
    // disagrees with the projected extrema even if its timing looks valid.
    error=Math.max(error,...box.map((edge,i)=>Math.abs(edge-size*bounds[f*2][i])));
    assert(error<2,label+' differs from GLB by '+error+' px at frame '+f);
    motion.push(change/n);
  }
  if(frames>1)assert(Math.min(...motion)>.04&&motion[0]<1.3*Math.max(...motion.slice(1)),label+' hold or seam');
  console.log(label,frames,'frame(s), minimum transparent border',margin,'px, camera error',error.toFixed(2),'px');
}
