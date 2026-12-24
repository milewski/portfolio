// Run from lantern-post with node web/duo-airspace.mjs. --guide tests
// the animator's blocking before the next Blender export.
// The street, dispatch and quay clocks can have different offsets. Sweep
// every pair of phases here, leaving synchronised checks to clearance.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {acting,parseReel} from './reel.js';
import {advance} from './action.js';
import {angleFor} from './lens.js';

const guide=process.argv.includes('--guide'),hz=120,seconds=48;
// Keep a buffer for movement between subframes, even on a close flyby.
const clearance=.06;
const read=name=>fs.readFileSync(new URL('../studies/'+name,import.meta.url));
const {nodes}=JSON.parse(read('mesh.json')),bytes=read('mesh.dat');
const rigs=[],objects=[],groups={duo:[],letter:[],whale:[],cargo:[]};
const roots=new Map([['Duo • language courier','duo'],['Folded dispatch','letter'],['Moby Dock','whale']]);
const spray=new Set(['wash','lapping','bubble','exhale','blow']);

function shape(o){
  const pos=new Float32Array(3*o.count);
  for(let i=0;i<o.count;i++)for(let j=0;j<3;j++){
    pos[3*i+j]=bytes.readInt16LE(o.offset+16*i+2*j)*o.span/32760;
  }
  const index=new Uint32Array(bytes.buffer,bytes.byteOffset+o.offset+16*o.count,o.length);
  const deltas=(o.targets??[]).map((_,k)=>{
    const data=new Float32Array(bytes.buffer,bytes.byteOffset+o.morphOffset+k*24*o.count,3*o.count);
    return {data,bounds:new T.Box3().setFromArray(data)};
  });
  return {name:o.name,pos,index,deltas,box:new T.Box3().setFromArray(pos)};
}
for(const [i,o] of nodes.entries()){
  const parent=objects[o.parent],role=o.anim?.[0];
  const category=role==='freight'?'cargo':roots.get(o.name)??parent?.category;
  if((!category&&i!==0)||spray.has(role))continue;
  const node=objects[i]=new T.Group();
  node.category=category;node.name=o.name;
  parent?.add(node);
  node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  if(o.targets)node.weights=o.targets.map(()=>0);
  if(o.anim)rigs.push({o,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
  if(o.count&&category)groups[category].push({node,mesh:shape(o)});
}
for(const [name,parts] of Object.entries(groups))assert(parts.length,'Missing geometry for '+name);
assert.equal(groups.cargo.length,6);

// The manifest can assign any of the six crate meshes to any socket.
const crates=groups.cargo.map(p=>p.mesh),cargoBox=new T.Box3();
for(const mesh of crates)cargoBox.union(mesh.box);
function saved(){
  const src=read('studio/town.reel'),reel=parseReel(src.buffer,src.byteOffset);
  assert.equal(reel.tracks.length,nodes.length,'Rebuild the Blender animation for this mesh');
  assert.equal((reel.length-1)/reel.fps,seconds);
  reel.tracks=reel.tracks.filter(track=>objects[track.id]);
  return acting(reel,objects);
}
const pose=guide?t=>advance(rigs,t):saved();
function snapshot({node,mesh}){
  const matrix=node.matrixWorld.clone(),weights=node.weights?.slice();
  const cargo=node.category==='cargo';
  const box=(cargo?cargoBox:mesh.box).clone();
  // Add the bounds of each active shape key. Quantised reel weights
  // can be slightly negative, in which case their extrema reverse.
  for(const [k,{bounds}] of mesh.deltas.entries()){
    const w=weights[k];
    box.min.addScaledVector(w<0?bounds.max:bounds.min,w);
    box.max.addScaledVector(w<0?bounds.min:bounds.max,w);
  }
  box.applyMatrix4(matrix);
  if(node.category==='duo')box.expandByScalar(clearance);
  assert(Number.isFinite(box.min.x+box.min.y+box.min.z+box.max.x+box.max.y+box.max.z),node.name);
  return {box,matrix,weights,mesh,cargo};
}
const track={duo:[],letter:[],whale:[],cargo:[]};
for(let i=0;i<seconds*hz;i++){
  const time=i/hz;
  pose(time);
  objects[0].updateMatrixWorld();
  for(const [group,actors] of Object.entries(groups)){
    const parts=actors.map(snapshot),box=new T.Box3();
    for(const part of parts)box.union(part.box);
    track[group].push({time,parts,box});
  }
}

// Only pose vertices on close passes. Compare in world space so that
// nonuniform scale on a parent cannot distort the separation threshold.
function surfaces(part){
  return part.surfaces??=(part.cargo?crates:[part.mesh]).map(({pos,index,deltas,name})=>{
    const p=pos.slice();
    for(const [k,{data}] of deltas.entries()){
      const w=part.weights[k];
      for(let i=0;i<p.length;i++)p[i]+=w*data[i];
    }
    const points=new T.BufferAttribute(p,3).applyMatrix4(part.matrix);
    const geo=new T.BufferGeometry().setAttribute('position',points);
    geo.name=name;
    geo.setIndex(new T.BufferAttribute(index.slice(),1));
    geo.computeBoundingBox();
    return geo;
  });
}
const identity=new T.Matrix4(),expanded=new T.Box3();
function check(left,right,t,u){
  for(const x of surfaces(left))for(const y of surfaces(right)){
    if(!expanded.copy(x.boundingBox).expandByScalar(clearance).intersectsBox(y.boundingBox))continue;
    x.boundsTree??=new MeshBVH(x);
    y.boundsTree??=new MeshBVH(y);
    const hit=x.boundsTree.closestPointToGeometry(y,identity,{},null,clearance,clearance);
    if(hit&&hit.distance<clearance)throw Error(`${x.name} @ ${t.toFixed(4)}s vs ${y.name} @ ${u.toFixed(4)}s, gap ${hit.distance.toFixed(5)} < ${clearance}`);
  }
}
for(const group of ['letter','whale','cargo']){
  for(const a of track.duo)for(const b of track[group]){
    if(!a.box.intersectsBox(b.box))continue;
    for(const left of a.parts){
      if(!left.box.intersectsBox(b.box))continue;
      for(const right of b.parts)if(left.box.intersectsBox(right.box))check(left,right,a.time,b.time);
    }
  }
}
console.log(`Duo clear of dispatch, whale, pilot and all cargo permutations (${guide?'guide':'town.reel'}, ${seconds}s × ${seconds}s, ${hz} Hz, margin ${clearance}).`);

// The path can be unobstructed while a wing or toe still leaves the picture.
// Project the actual bent silhouettes through the saved flight camera, with
// the same close-up lens as the player. Work in camera space once per vertex
// and compare those slopes with the narrowest horizontal and vertical fields.
if(!guide){
  const src=read('studio/dolly.reel'),reel=parseReel(src.buffer,src.byteOffset);
  const lens=reel.tracks.find(t=>t.id===3);
  const crops=[320/844,390/844,1,1440/856,16/9,3440/1440,5120/1440];
  const eye=new T.Vector3(),q=new T.Quaternion(),unit=new T.Vector3(1,1,1);
  const view=new T.Matrix4(),local=new T.Matrix4();
  let edge=0,at;
  for(let frame=0;frame<reel.length-1;frame++){
    const {time,parts}=track.duo[frame*hz/reel.fps],key=lens.sample(frame),r=key[10];
    view.compose(eye.fromArray(key),q.fromArray(key,3).normalize(),unit).invert();
    let halfX=Infinity,halfY=Infinity;
    for(const aspect of crops){
      let y=Math.tan(angleFor(r,aspect)*Math.PI/360);
      if(aspect<1.108)y=Math.min(Math.tan(101*Math.PI/360),y*1.108/aspect);
      halfX=Math.min(halfX,y*aspect);halfY=Math.min(halfY,y);
    }
    for(const {matrix,mesh,weights} of parts){
      const m=local.multiplyMatrices(view,matrix).elements;
      const {pos,deltas}=mesh;
      for(let i=0;i<pos.length;i+=3){
        let x=pos[i],y=pos[i+1],z=pos[i+2];
        for(let j=0;j<deltas.length;j++){
          const w=weights[j],d=deltas[j].data;
          x+=w*d[i];y+=w*d[i+1];z+=w*d[i+2];
        }
        const depth=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
        const u=Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])/halfX;
        const v=Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])/halfY;
        if(!(depth>0))throw Error('Duo behind lens at '+time);
        const e=Math.max(u,v)/depth;
        if(e>edge){edge=e;at=time}
      }
    }
  }
  assert(edge>0&&edge<.96,'Clipped at '+at+' s (projected radius '+edge+')');
  console.log('All '+(reel.length-1)+' camera poses, '+crops.length+' crops. Minimum picture margin '+((1-edge)*50).toFixed(1)+'%');
}
