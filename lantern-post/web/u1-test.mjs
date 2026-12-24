// Run after generating the town model, or supply an isolated layout path.
// Test the actual Three.js rigs, without needing a GPU or web server.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {printing,craft} from './assembly.js';
import {droneDepth} from './u1.js';
import {workshop,printEnd} from './toys-workshop.js';

const layout=process.argv[2]||new URL('../studies/studio/town.layout.json',import.meta.url);
const {nodes}=JSON.parse(fs.readFileSync(layout));
const rigs=nodes.filter(o=>['tool','bed','gantry','spool','quad'].includes(o.anim?.[0])).map(o=>{
  const node=new T.Group();
  node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  return {o,node,p:node.position.clone(),q:node.quaternion.clone()};
});
const find=(task,id,part)=>rigs.find(({o:{anim:[a,b,c]}})=>task===a&&id===b&&part===c);
const tools=Array.from({length:4},(_,i)=>find('tool',i));
const carrier=find('gantry','swapper'),bar=find('gantry'),bed=find('bed');
const row=tools.map(r=>r.p.clone());
const roll=tools.map((_,i)=>rigs.find(({o})=>o.anim[0]==='spool'&&o.anim[1]===i));
const local=(v,rig)=>v.clone().applyQuaternion(rig.q.clone().invert()).divideScalar(.859);
const close=(a,b,msg,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,msg+' '+a+' / '+b);
const EPS=.000008;
let samples=0,minHeadGap=Infinity,longestCable=0;
function endpoint({node},x,y,z){
  return new T.Vector3(x,y,z).multiplyScalar(.859).multiply(node.scale)
    .applyQuaternion(node.quaternion).add(node.position);
}

function check(stage){
  const where=local(carrier.node.position,carrier);
  const gantry=local(bar.node.position,bar);
  close(where.y,gantry.y,'gantry cross axis');
  close(gantry.x,0,'rail endpoints');
  const positions=tools.map(r=>local(r.node.position,r));
  const moving=[];
  for(const [index,tool] of tools.entries()){
    const p=positions[index];
    close(p.z,where.z,'fixed nozzle plane');
    assert.ok(p.x>=-.505&&p.x<=.505&&p.y>=-.541&&p.y<=.719,stage+' tool bounds '+p.toArray());
    if(tool.node.position.distanceTo(row[index])>EPS){
      moving.push(index);
      close(where.x,p.x,'swapper X');
      close(where.y,p.y,'swapper Y');
    }
    for(let j=0;j<index;j++){
      const q=positions[j];
      const gap=Math.max(Math.abs(p.x-q.x)-.270,Math.abs(p.y-q.y)-.171);
      minHeadGap=Math.min(gap,minHeadGap);
      assert.ok(gap>0,stage+' overlapping heads '+(j+1)+' and '+(index+1)+' '+gap);
    }
    // Each pair of leads has two swivel elbows and a straight span.
    const plug=find('tool',index,'plug'),inlet=find('tool',index,'inlet');
    const feed=find('tool',index,'feed');
    const gland=local(inlet.node.position,tool);
    close(gland.x,p.x,'head gland X');
    close(gland.y,p.y+.006,'head gland Y');
    for(const x of [-.019,.019]){
      const a=endpoint(plug,x,-.062,.167),b=endpoint(inlet,x,.062,.167);
      const c=endpoint(feed,x,0,0),d=endpoint(feed,x,-.034,0);
      close(a.distanceTo(c),0,stage+' open lead at reel '+index);
      close(b.distanceTo(d),0,stage+' open lead at head '+index);
      longestCable=Math.max(longestCable,c.distanceTo(d));
      assert.ok(c.z<2.41,stage+' cable outside frame');
    }
  }
  assert.ok(moving.length<=1,stage+' detached tools');
  samples++;
  return moving[0]??-1;
}

function native(time){
  for(const {o:{anim:[role,a,b]},p,q,node} of rigs){
    if(role==='quad'){
      if(a!=='layer')continue;
      node.scale.setScalar(1);
      craft(time,a,b,node,p,q);
    }else printing(time,role,a,b,node,p,q);
  }
}
function sweep(job,limit,expected,action){
  let prior,seen=[],holds=0;
  for(let frame=0;frame<=Math.ceil(limit*240);frame++){
    const t=frame/240;
    action(t);
    const active=check(job+' '+t);
    if(active!==-1&&seen.at(-1)!==active)seen.push(active);
    const turns=roll.map(({node})=>node.quaternion.clone());
    const pos=tools.map(r=>r.node.position.clone());
    const state={active,turns,pos,level:bed.node.position.z};
    if(prior){
      for(let i=0;i<4;i++){
        if(turns[i].angleTo(prior.turns[i])>.00001)assert.equal(active,i,job+' wrong spool '+t);
        assert.ok(pos[i].distanceTo(prior.pos[i])<.115,job+' jumped '+t);
      }
      if(active===-1&&prior.active===-1&&t>.45&&t<limit-.45){
        close(state.level,prior.level,job+' lowered while swapping');
        holds++;
      }
    }
    if(job==='drone'&&t>.173&&t<5.399){
      const h=droneDepth(t)*21,i=Math.floor(h),k=h-i;
      if(k>.001&&k<.999){
        assert.equal(active,i===0?0:i<6?1:i<16?2:3,'wrong tool for layer '+i);
        close(find('quad','layer',i).node.scale.z,k,'layer thickness');
      }
    }
    prior=state;
  }
  assert.deepEqual(seen,expected,job);
  assert.ok(holds>20,job+' missed docking pause');
  console.log(job,seen.map(i=>i+1).join(' → '),holds,'held samples');
}

sweep('drone',5.91,[0,1,2,3],native);
native(0);
const start=tools.map(r=>r.node.position.clone());
native(48-1e-7);
tools.forEach((r,i)=>close(start[i].distanceTo(r.node.position),0,'day seam',.00002));

const bytes=fs.readFileSync(new URL('../print-shop.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
const shop=workshop(gltf,{paint:new T.ShaderMaterial(),world:new T.Group(),rigs});
for(const [job,slots] of Object.entries({ship:[0,1,3,1,0],car:[1,0,1,3],rocket:[1,3,0,3]})){
  sweep(job,printEnd,slots,t=>shop.play(job,t));
  for(let j=53;j>=0;j--){
    shop.play(job,j*printEnd/53);
    check(job+' backwards');
  }
}
console.log(samples,'poses, min clearance',minHeadGap.toFixed(4),'longest lead',longestCable.toFixed(4));
