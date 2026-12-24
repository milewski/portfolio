// Compare the portable take and its transparent prints frame by frame.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {AnimationMixer,Matrix4,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const trial=process.argv.includes('--trial');
const home=new URL(trial?'../studies/march-sound/':'../',import.meta.url);
const asset=suffix=>fileURLToPath(new URL('composer-frankenphp'+suffix,home));
const bytes=fs.readFileSync(asset('.glb'));
const {scene,cameras,animations}=await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
assert.equal(cameras.length,1);
assert(cameras[0].isOrthographicCamera);
assert.equal(animations.length,1);
const [clip]=animations;
assert.equal(clip.duration,4);
for(const track of clip.tracks){
  const width=track.getValueSize();
  assert.equal(track.times.length,241,track.name);
  assert(track.times.every((t,i)=>t===Math.fround(i/60)),track.name);
  assert(track.values.every(Number.isFinite),track.name);
  assert.deepEqual(track.values.slice(0,width),track.values.slice(-width),track.name+' open seam');
}
const controls=[],meshes=[];
scene.traverse(o=>{
  if(o.isMesh)meshes.push(o);
  if(o.userData.pivot!=null)controls.push(o);
});
const all=name=>controls.filter(o=>o.userData.name===name);
assert(controls.every(o=>/^(FrankenPHP|Composer) • /.test(o.userData.name)));
const [root]=all('FrankenPHP • parade'),[rider]=all('Composer • travelling seat');
const feet=all('FrankenPHP • step'),arms=all('Composer • cue');
assert.equal(feet.length,4);
assert.equal(arms.length,2);
const soles=new Set();
for(const foot of feet)foot.traverse(o=>{if(o.isMesh)soles.add(o)});
assert(root.getObjectById(rider.id)&&arms.every(o=>rider.getObjectById(o.id)));
const [trunk]=all('FrankenPHP • trunk');
const horn=meshes.find(o=>o.morphTargetInfluences&&trunk.getObjectById(o.id));
assert(horn&&horn.morphTargetInfluences.length===6);
assert(horn.geometry.morphAttributes.position.every(a=>a.array.some(x=>Math.abs(x)>.04)));
const mixer=new AnimationMixer(scene),v=new Vector3(),vp=new Matrix4(),mvp=new Matrix4();
const lift=feet.map(()=>[]),rest=arms.map(o=>o.quaternion.clone()),arc=[0,0],hornKeys=[],bounds=[];
mixer.clipAction(clip).play();
for(let f=0;f<240;f++){
  mixer.setTime(Math.fround(f/60));
  scene.updateMatrixWorld();
  assert(root.position.length()<1e-6);
  arms.forEach((o,i)=>arc[i]=Math.max(arc[i],o.quaternion.angleTo(rest[i])));
  feet.forEach((o,i)=>{
    const {x,y}=o.quaternion;
    lift[i].push(o.position.z-.53*(1-2*(x*x+y*y)));
  });
  hornKeys.push(horn.morphTargetInfluences.slice());
  if(f%2)continue;
  const box=[1,1,0,0];
  let ground=Infinity;
  vp.multiplyMatrices(cameras[0].projectionMatrix,cameras[0].matrixWorldInverse);
  for(const m of meshes){
    const sole=soles.has(m),e=m.matrixWorld.elements;
    mvp.multiplyMatrices(vp,m.matrixWorld);
    for(let k=0;k<m.geometry.attributes.position.count;k++){
      m.getVertexPosition(k,v);
      // Check real toe contact in the GLB's Y-up world, including the
      // foot roll. The local pivot lift alone can't detect a floating rig.
      if(sole)ground=Math.min(ground,e[1]*v.x+e[5]*v.y+e[9]*v.z+e[13]);
      v.applyMatrix4(mvp);
      const x=.5+.5*v.x,y=.5-.5*v.y;
      box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
    }
  }
  assert(Math.abs(ground)<.025,'missing foot contact at frame '+(f+1));
  assert(Math.min(box[0],box[1],1-box[2],1-box[3])>.022,'cropped pair at frame '+(f+1));
  bounds.push(box);
}
assert(Math.min(...arc)>.24,'incomplete baton sweep');
for(const h of lift)assert.equal(h.filter((z,i)=>h.at(i-1)<.064&&z>=.064).length,5);
assert(hornKeys[0][0]>.72,'missing trunk salute');
for(let i=0;i<6;i++){
  const a=hornKeys.map(w=>w[i]);
  assert(Math.max(...a)-Math.min(...a)>.12,'static morph '+i);
}
console.log('Composer and FrankenPHP GLB',clip.tracks.length,'closed tracks, 5 strides, 6 moving trunk poses');

const run=(cmd,...args)=>execFileSync(cmd,['-v','error',...args],{windowsHide:true,maxBuffer:65*1024*1024});
for(const [suffix,size,frames] of [['.png',2160,1],['.webp',320,120],['-loop.webp',720,120]]){
  if(trial&&frames>1&&!process.argv.includes('--loop'))continue;
  const file=asset(suffix);
  const {streams,frames:keys}=JSON.parse(run('ffprobe','-show_entries',
    'stream=width,height,codec_name:frame=pts_time,duration_time','-of','json',file));
  assert.deepEqual([streams[0].width,streams[0].height,keys.length],[size,size,frames],file);
  if(frames===1)assert.equal(streams[0].codec_name,'png');
  else{
    const webp=fs.readFileSync(file),at=webp.indexOf('ANIM');
    assert(at>0&&webp.readUInt16LE(at+12)===0,file+' should repeat');
    for(const [i,k] of keys.entries()){
      assert(Math.abs(+k.pts_time-i/30)<.0011&&Math.abs(+k.duration_time-1/30)<.0011,file+' timing '+i);
    }
  }
  const pixels=run('ffmpeg','-xerror','-i',file,'-vf','alphaextract','-fps_mode','passthrough',
    '-pix_fmt','gray','-f','rawvideo','pipe:1');
  const n=size*size,changes=[];
  assert.equal(pixels.length,n*frames);
  let error=0,border=size;
  for(let f=0;f<frames;f++){
    const box=[size,size,0,0],prev=(f+frames-1)%frames;
    let area=0,change=0;
    for(let p=0;p<n;p++){
      const a=pixels[f*n+p];
      change+=Math.abs(a-pixels[prev*n+p]);
      if(!a)continue;
      const x=p%size,y=Math.floor(p/size);
      border=Math.min(border,x,y,size-1-x,size-1-y);
      if(a<128)continue;
      area++;
      box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
      box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);
    }
    assert(area/n>.13&&border>.02*size,file+' empty or cropped frame '+f);
    error=Math.max(error,...box.map((pos,i)=>Math.abs(pos-size*bounds[f][i])));
    assert(error<3,file+' silhouette differs from GLB by '+error+' pixels at '+f);
    changes.push(change/n);
  }
  if(frames>1)assert(Math.min(...changes)>.04&&changes[0]<1.3*Math.max(...changes.slice(1)),file+' hold or bad seam');
  console.log(size+'px',frames,'frames, minimum clear border',border,'px, camera error',error.toFixed(2),'px');
}
