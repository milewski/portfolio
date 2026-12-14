// Check the independent lid movement against every phase of the badger's
// gesture. Work in the station frame. The browser handles texture decoding.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshBVH} from 'three-mesh-bvh';
import {parseReel,acting} from './reel.js';
import {watchPose} from './watch.js';

const test=process.argv.includes('--draft');
const arg=name=>process.argv.find(a=>a.startsWith(name+'='))?.split('=')[1];
const read=filename=>fs.readFileSync(new URL('../'+filename,import.meta.url));
const bytes=read('signal-watch.glb');
const loader=new GLTFLoader();
loader.register(()=>({name:'geometryOnly',loadTexture:async()=>new T.Texture()}));
const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const root=scene.children[0],movement=root.children[0];
const meta=movement.userData;
root.quaternion.identity();
root.position.fromArray(meta.station);
root.rotation.z=meta.yaw;
const Z=new T.Vector3(0,0,1);
if(arg('fit')){
  const [x,y,yaw,sz]=arg('fit').split(',').map(Number);
  if(sz)movement.scale.setScalar(sz);
  root.position.set(x,y,1.5374).applyAxisAngle(Z,T.MathUtils.degToRad(17)).add(new T.Vector3(-.518,15.894,0));
  root.rotation.z=T.MathUtils.degToRad(yaw+17);
}
const clip=animations[0],mix=new T.AnimationMixer(scene);
const action=mix.clipAction(clip).setLoop(T.LoopOnce,1);
action.clampWhenFinished=true;action.play();action.paused=true;
const parts=[];
scene.traverse(node=>{
  if(!node.isMesh)return;
  node.geometry.computeBoundingBox();
  node.geometry.boundsTree=new MeshBVH(node.geometry);
  parts.push(node);
});
function sample(time){
  action.time=time;mix.update(0);scene.updateMatrixWorld(true);
}
sample(meta.unlatched);
const portrait=parts.find(n=>n.material.map);
assert(portrait);
const face=new T.Vector3();
portrait.geometry.computeBoundingSphere();
portrait.localToWorld(face.copy(portrait.geometry.boundingSphere.center));
// Check not just physical intersections. Nothing the keeper does should
// come between the lens and the centre or perimeter of the miniature.
const views=new T.Box3(),probes=[];
for(const [w,h] of [[1360,860],[390,844],[844,390]]){
  const {eye}=watchPose(root,true,w/h,h);
  views.expandByPoint(eye);
  const pos=portrait.geometry.attributes.position;
  const rim=[];
  for(let i=0;i<pos.count;i++){
    const point=portrait.localToWorld(new T.Vector3().fromBufferAttribute(pos,i));
    if(point.distanceToSquared(face)>.012)rim.push(point);
  }
  assert.equal(rim.length,128);
  for(const end of [face,...rim.filter((_,i)=>i%4===0)]){
    views.expandByPoint(end);
    probes.push({eye,end});
  }
}
const meshes=JSON.parse(read('studies/mesh.json')).nodes;
const station=meshes.findIndex(n=>n.name==='Signal station');
const objs=meshes.map(n=>{
  const ob=new T.Object3D();ob.name=n.name;ob.position.fromArray(n.p);ob.rotation.set(...n.r,'ZYX');
  if(n.targets)ob.weights=n.targets.map(()=>0);
  return ob;
});
for(const [i,m] of meshes.entries())if(m.parent>=0)objs[m.parent].add(objs[i]);
const room=objs[station],stream=read('studies/mesh.dat'),rig=[];
room.traverse(o=>{
  const num=objs.indexOf(o),m=meshes[num];
  if(!m.count)return;
  const coordinates=new Float32Array(3*m.count);
  for(let i=0;i<m.count;i++)for(let j=0;j<3;j++)
    coordinates[3*i+j]=stream.readInt16LE(m.offset+16*i+2*j)*m.span/32760;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(coordinates,3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(stream.buffer,stream.byteOffset+m.offset+m.count*16,m.length),1));
  g.computeBoundingBox();
  const actor=o!==room&&o.name!=='Boot';
  const label=o.name+' #'+num;
  rig.push({g,o,label,actor});
});
const channel=read('studies/studio/town.reel'),play=acting(parseReel(channel.buffer,channel.byteOffset),objs);
const close=[];
const variable=child=>child.userData.movement==='Lid'||child.userData.movement==='Spring'||
  child.parent?.userData.movement==='Lid'||child.parent?.userData.movement==='Spring';
for(const [part,m] of parts.entries()){
  const poses=variable(m)&&!test?Array.from({length:122},(_,i)=>(i+48)/120):[0];
  if(test&&variable(m))poses.push(.77,.97,1.2);
  if(variable(m))poses.push(meta.unlatched);
  for(const time of new Set(poses)){
    sample(time);
    const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    const slot={part,time,box,mesh:m.geometry,mat:m.matrixWorld.clone()};
    close.push(slot);
  }
}
const zone=new T.Box3();
for(const obj of close)zone.union(obj.box);
const inverse=new T.Matrix4(),relative=new T.Matrix4(),delta=new T.Matrix4(),bounds=new T.Box3();
const counters=new Map();
const v=p=>p.toArray().map(x=>x.toFixed(4)).join(',');
let check=0,hits=0,rays=0,hidden=0;
const ray=new T.Ray(),to=new T.Vector3();
const duration=48,rate=Number(arg('rate')||60);
for(let f=0;f<duration*rate;f++){
  play(f/rate);
  room.updateMatrixWorld(true);
  inverse.copy(room.matrixWorld).invert();
  for(const {g,o,label,actor} of rig){
    if(f&&!actor)continue;
    relative.multiplyMatrices(inverse,o.matrixWorld);
    bounds.copy(g.boundingBox).applyMatrix4(relative);
    const view=bounds.intersectsBox(views),near=bounds.intersectsBox(zone);
    if(!near&&!view)continue;
    if(!g.boundsTree)g.boundsTree=new MeshBVH(g);
    const inv=delta.copy(relative).invert();
    if(view)for(const {eye,end} of probes){
      ray.origin.copy(eye).applyMatrix4(inv);
      ray.direction.subVectors(to.copy(end).applyMatrix4(inv),ray.origin);
      const far=ray.direction.length();
      ray.direction.normalize();rays++;
      if(g.boundsTree.raycastFirst(ray,T.DoubleSide,0,far-.0008)){
        if(hidden++===0)console.warn('Occlusion',label,f/rate,eye,end);
      }
    }
    if(!near)continue;
    for(const {part,box,mat,mesh,time} of close){
      if(!bounds.intersectsBox(box))continue;
      check++;
      const key=label+' vs '+part+' '+parts[part].material.name;
      if(test&&counters.has(key)&&counters.get(key).hits>7&&time!==meta.unlatched)continue;
      delta.copy(relative).invert().multiply(mat);
      if(!g.boundsTree.intersectsGeometry(mesh,delta))continue;
      const o=counters.get(key)||{hits:0,open:0,start:f/rate,first:time};
      o.hits++;hits++;
      if(time===meta.unlatched)o.open++;
      if(!counters.has(key)&&test){
        const points=[];
        g.boundsTree.bvhcast(mesh.boundsTree,delta,{intersectsTriangles(a,b){
          const line=new T.Line3();
          if(!a.intersectsTriangle(b,line))return false;
          const here=line.getCenter(new T.Vector3()).applyMatrix4(relative);
          here.sub(new T.Vector3(-.518,15.894,1.537)).applyAxisAngle(Z,-17*Math.PI/180);
          points.push(v(here));
          return points.length>=16;
        }});
        console.log(key,points.join(' '));
      }
      counters.set(key,o);
    }
  }
}
console.log('View centre in station',v(face),'bounds',v(zone.min),v(zone.max));
console.log(duration*rate,'station poses,',close.length,'part poses,',check,'close bounds,',hits,'intersections');
for(const [label,bad] of counters)console.log(label,bad);
console.log(rays,'sightline checks,',hidden,'obstructed');
if(!test){
  assert.equal(hits,0,'The lid needs more room');
  assert.equal(hidden,0,'Something crosses the portrait');
}
