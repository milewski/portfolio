// Validate the actual skin delivered to Three, including the instep of the
// shoe as weight rolls through the forefoot and both ends of the seat take.
import {readFileSync} from 'node:fs';
import {validateBytes} from 'gltf-validator';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const bytes=Uint8Array.from(readFileSync(new URL('../mini-me.glb',import.meta.url)));
const {issues}=await validateBytes(bytes,{maxIssues:120});
const {scene,animations,parser}=await new GLTFLoader().parseAsync(bytes.buffer,'');
let body,bench;
scene.traverse(o=>{if(o.isSkinnedMesh)body=o;else if(o.isMesh)bench=o});
scene.children[0].rotation.set(0,0,0);
assert.ok(body&&bench);
const {skinIndex:indices,skinWeight:weights,position:pos}=body.geometry.attributes;
const bones=body.skeleton.bones;
const index=name=>bones.findIndex(b=>b.userData.name===name);
assert.equal(bones.length,21);
const shoes=[index('Shoe.R'),index('Shoe.L')];
const sole=[[],[]],seat=[],hands=[];
for(let i=0;i<pos.count;i++){
  const weight=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i);
  assert.ok(Math.abs(1-weight)<.0001);
  const id=indices.getX(i),foot=shoes.indexOf(id),name=bones[id].userData.name;
  if(foot>=0&&pos.getZ(i)<.007)sole[foot].push(i);
  if(/^(Hips|Thigh|Shin)/.test(name))seat.push(i);
  if(/^(Palm|Forearm)/.test(name))hands.push(i);
}
for(const patch of sole)assert.ok(patch.length>10);
const mixer=new T.AnimationMixer(scene),v=new T.Vector3();
function point(i){
  v.fromBufferAttribute(pos,i);
  return body.applyBoneTransform(i,v);
}
let frames=0;
assert.deepEqual(animations.map(a=>a.name),['Seat','Stand','Breathe','Walk','Run','Hello','Sit']);
for(const [k,clip] of animations.entries()){
  const action=mixer.clipAction(clip);
  action.setLoop(T.LoopOnce);action.clampWhenFinished=true;
  action.play();
  const n=Math.round(clip.duration*120),stride=parser.json.animations[k].extras.metres;
  let minZ=1,air=0,lift=0,settle=0,touch=0,benchHip=0,benchArm=0,benchHeel=0;
  const landing=[null,null];
  for(let j=0;j<=n;j++){
    mixer.setTime(Math.min(clip.duration-1e-6,j/120));
    scene.updateMatrixWorld(true);body.skeleton.update();frames++;
    const heights=[2,2];
    for(const [i,verts] of sole.entries()){
      for(const id of verts){
        const p=point(id);
        heights[i]=Math.min(heights[i],p.z);
        if(p.y>.326&&p.z<=.216)benchHeel=Math.max(benchHeel,p.y-.326);
      }
      if(stride){
        const phase=(j/n+.5*i)%1;
        const y=bones[shoes[i]].matrixWorld.elements[13]-stride*j/n;
        if(phase<(clip.name==='Run'?.267:.466)){
          touch=Math.max(touch,Math.abs(heights[i]));
          if(landing[i]!=null)settle=Math.max(settle,Math.abs(y-landing[i]));
          landing[i]=y;
        }else landing[i]=null;
      }
    }
    if(['Seat','Stand','Sit'].includes(clip.name)){
      for(const id of seat){
        const p=point(id);
        if(p.y>.326&&p.z>.16&&p.z<.22)benchHip=Math.max(benchHip,Math.min(.22-p.z,p.y-.326));
      }
      for(const id of hands){
        const p=point(id);
        if(p.y>.326&&p.z>.155&&p.z<.22)benchArm=Math.max(benchArm,Math.min(.22-p.z,p.y-.326));
      }
    }
    minZ=Math.min(minZ,...heights);air=Math.max(air,Math.min(...heights));lift=Math.max(lift,...heights);
  }
  assert.ok(minZ>-.0041,'Sneaker penetrated floor in '+clip.name);
  assert.ok(settle<.0021&&touch<.0041,'A planted heel slipped in '+clip.name);
  assert.ok(benchHip<.0005&&benchArm<.0005&&benchHeel<.0005,'Bench contact in '+clip.name);
  if(clip.name==='Walk')assert.ok(air<.001&&lift>.038);
  if(clip.name==='Run')assert.ok(air>.014&&lift>.08);
  if(clip.name==='Seat')assert.ok(minZ>.02&&lift>.06);
  action.stop();
  console.log(clip.name,Object.entries({minZ,air,lift,settle,touch,benchHip,benchArm,benchHeel}).map(([k,v])=>k+' '+(1000*v).toFixed(2)).join(', '));
}
console.log(frames,'poses,',bones.length,'bones,',pos.count,'weighted vertices');
assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages.slice(0,5)));
