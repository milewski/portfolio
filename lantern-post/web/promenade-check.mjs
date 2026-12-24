// Run with node web/promenade-check.mjs after exporting the Blender master.
// Add --lanes to sweep the rider and pedestrian surfaces through both routes.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import validator from 'gltf-validator';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {promenade} from './promenade.js';
import {promenadeHeight as h,promenadePlan as p} from './promenade-paths.js';
import {streetHeight} from './streets.js';
import {promenadeSound} from './promenade-sound.js';
import {delivery} from './route.js';
import {album} from './frames.js';
import {angleFor} from './lens.js';

const file=new Uint8Array(readFileSync(new URL('../promenade.glb',import.meta.url)));
const {issues}=await validator.validateBytes(file,{maxIssues:16});
assert.equal(issues.numErrors+issues.numWarnings,0,JSON.stringify(issues.messages));
const glb=await new GLTFLoader().parseAsync(file.buffer,'');
const world=new T.Group(),names=[''];
const express=new T.Group(),towpath=new T.Group(),timber=new T.Mesh(),runner=new T.Group();
express.name='South bank express';towpath.name='Towpath';runner.name='Letter';
towpath.add(timber);express.add(towpath,runner);world.add(express);
const show=promenade(glb,{world,names,paint:new T.MeshBasicMaterial()});
assert.equal(timber.visible,false);
assert.equal(show.riders.length,2);
assert.equal(show.pedestrians.length,4);
assert.ok(names.includes('Meituan')&&names.includes('Ele.me'));
const hits={},loops=new Set(),soles=[],point=new T.Vector3();
const head={measure(site){Object.assign(site,{distance:3,weight:1,cut:7200,pan:0})}};
const bus={
  hit(sample,stem,...args){assert.ok(args.every(Number.isFinite));hits[sample]=(hits[sample]||0)+1},
  loop(sample,stem,...args){assert.ok(args.slice(0,-1).every(Number.isFinite));loops.add(sample)}
};
const cables=[];
show.scene.traverse(part=>{
  if(part.userData.name?.includes(' · sole '))soles.push(part);
  if(part.userData.role==='Safety rail')cables.push(part);
});
assert.equal(cables.length,3);
assert.equal(soles.length,8);
const actors=[...show.pedestrians,...show.riders],last=actors.map(()=>new T.Vector3());
for(let i=0;i<=48*30;i++){
  const t=i/30,whale=delivery(t);
  show.tick(t,-1,16/9,whale);
  show.scene.updateMatrixWorld();
  promenadeSound(bus,head,show.riders,t,i===0);
  for(const shoe of soles){
    const above=shoe.getWorldPosition(point).z-p.elevation;
    assert.ok(above>.054&&above<.19,String(above));
  }
  for(const [j,actor] of actors.entries()){
    const loc=actor.position;
    if(i)assert.ok(loc.distanceTo(last[j])<.19,actor.name+' jumped at '+t);
    for(let k=0;k<j;k++)assert.ok(loc.distanceTo(actors[k].position)>.51,'crowd contact at '+t);
    last[j].copy(loc);
  }
  if(Math.abs(whale.x-10.54)<2.64)assert.ok(h(10.54,-8.39,.28)>4.91);
  if(Math.abs(whale.x+12.15)<2.49)assert.ok(h(-12.15,-8.49,.28)>4.91);
}
assert.ok(cables.every(n=>Math.abs(n.position.y)<1e-5),'rails did not return');
for(const name of ['drive','cart','lift'])assert.ok(loops.has(name));
assert.ok(hits.handbell>=7&&hits.shackle>=4&&hits.step0>100);
for(const [x,y] of [[-12.068,-7.979],[11.534,-7.979]]){
  show.tick(17,-1,1,null,{drone:{x,y,z:2.31}});
  assert.ok(h(x<0?-12.551:10.54,y,.28)>4.65);
}
show.tick(0,-1,1.78,null);
for(const [s,[x,y]] of [[-1,p.west],[1,p.east]]){
  for(let i=0;i<=160;i++){
    const cx=x+(s*p.lane-x)*Math.min(1,i/80),cy=y+(p.foot-y)*i/80;
    assert.notEqual(h(cx,cy,.28),null,JSON.stringify([cx,cy]));
  }
}
for(let k=-240;k<=240;k++)assert.notEqual(h(k*.05,p.waterfront,.28),null,String(k));
for(let k=0;k<=88;k++)assert.notEqual(h(0,p.waterfront-.045*k,.28),null,String(k));
// Both avatar and car must fit beneath the drone depot, while the
// keyboard stand, parcel pigeonholes and charging booth remain solid.
for(const radius of [.211,.28]){
  for(let i=0;i<=64;i++){
    const y=-5.673+i*.061;
    const x=-14.209-.122785*(y+3.534);
    assert.notEqual(streetHeight(x,y,radius),null,'west arch '+y);
  }
  assert.equal(streetHeight(-13.448,-3.534,radius),null);
  assert.equal(streetHeight(-12.98,-5.63,radius),null);
  assert.equal(h(11.58,-17.56,radius),null);
}
for(const ratio of [9/16,16/9,32/9]){
  runner.visible=true;
  runner.scale.setScalar(1);
  runner.position.set(12.4*(ratio>2?1.825:1),.31,.04);
  runner.rotation.set(0,0,0);
  show.tick(6,8.8,ratio,null);
  assert.ok(cables.every(n=>Math.abs(Math.abs(n.position.y)-.568)<.001),'missing evacuation ledge');
  assert.equal(express.position.y,p.waterfront);
  assert.equal(express.position.z,p.elevation);
  assert.ok(Math.abs(runner.position.x-p.lane)<.27&&runner.position.y>1.03);
  assert.ok(runner.visible&&runner.scale.x>.7);
}

// Match each imported actor to the gallery photograph of its actual pose.
// Looking at the object's origin alone misses clipped helmets and wheels.
const cast={
  '84-lantern-line':['Ele.me','Meituan'],
  '85-eleme':['Ele.me'],
  '86-meituan':['Meituan'],
  '87-captain-kettle':['Captain Kettle'],
  '88-pomelo-scout':['Pomelo Scout'],
  '89-nimbus-gardener':['Nimbus Gardener'],
  '90-dumpling-shift':['Clockwork Spindle'],
  '91-afternoon-tea':['Captain Kettle'],
  '92-east-lift':[]
};
const local=new T.Vector3(),shotBounds=new T.Box3();
for(const [id,labels] of Object.entries(cast)){
  const frame=album.find(row=>row.id===id);
  assert.equal(frame?.stop,34,id);
  const pose=new URLSearchParams(frame.pose);
  const [t,x,y,z,d,a,b]=['t','x','y','z','distance','yaw','tilt'].map(k=>Number(pose.get(k)));
  const cam=new T.PerspectiveCamera(angleFor(d,1.5),1.5,.052,200);
  const yaw=T.MathUtils.degToRad(a),tilt=T.MathUtils.degToRad(b);
  cam.up.set(0,0,1);
  cam.position.set(x+d*Math.sin(yaw)*Math.cos(tilt),y-d*Math.cos(yaw)*Math.cos(tilt),z+d*Math.sin(tilt));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();
  show.tick(t,-1,1.5,delivery(t));show.scene.updateMatrixWorld();
  for(const label of labels){
    const actor=actors.find(o=>o.userData.name===label);
    assert.ok(actor,label);
    shotBounds.makeEmpty();
    actor.traverseVisible(o=>{
      if(!o.isMesh)return;
      const points=o.geometry.attributes.position;
      for(let j=0;j<points.count;j++){
        local.fromBufferAttribute(points,j).applyMatrix4(o.matrixWorld).project(cam);
        shotBounds.expandByPoint(local);
      }
    });
    const {min,max}=shotBounds;
    assert.ok(min.x>-.96&&max.x<.96&&min.y>-.96&&max.y<.96&&min.z>0&&max.z<1,id);
    assert.ok(max.y-min.y>.53,id+' subject too small');
  }
  if(id==='92-east-lift')assert.ok(h(10.54,-8.39,.28)>4.91,'east lock too low for the load');
}

if(process.argv.includes('--lanes')){
  const {MeshBVH}=await import('three-mesh-bvh');
  const fixed=[],groups=actors.map(node=>({node,parts:[],bounds:new T.Box3()}));
  const all=[];
  show.scene.traverse(node=>{
    if(!node.isMesh)return;
    const tree=new MeshBVH(node.geometry,{maxLeafSize:12,indirect:true});
    const piece={node,tree,bounds:new T.Box3()};
    all.push(piece);
    const owner=groups.find(group=>group.node.getObjectById(node.id));
    (owner?.parts??fixed).push(piece);
  });
  const transform=new T.Matrix4(),edge=new T.Line3(),hit=new T.Vector3();
  function check(a,b,t,incident,deck){
    if(!a.bounds.intersectsBox(b.bounds))return;
    transform.copy(a.node.matrixWorld).invert().multiply(b.node.matrixWorld);
    a.tree.bvhcast(b.tree,transform,{intersectsTriangles(first,second){
      if(!first.intersectsTriangle(second,edge))return false;
      edge.getCenter(hit).applyMatrix4(a.node.matrixWorld);
      // Tyres and soles settle into the decking, including the brass studs.
      if(deck&&hit.z<p.elevation+.028)return false;
      const label=part=>part.node.userData.name??part.node.name;
      assert.fail([label(a),label(b),t,incident,hit.toArray()].join(' / '));
    }});
  }
  // The scare can start anywhere in the route. Test a complete loop at
  // rest and fully extended, then two live transitions while the rails move.
  runner.visible=false;
  const hz=30;
  for(const lane of [-1,8.8,'transition'])for(let i=0;i<48*hz;i++){
    const t=i/hz,incident=lane==='transition'?t%21:lane;
    show.tick(t,incident,16/9,delivery(t));
    show.scene.updateMatrixWorld();
    for(const part of all)
      part.bounds.copy(part.node.geometry.boundingBox).applyMatrix4(part.node.matrixWorld);
    for(const group of groups){
      group.bounds.makeEmpty();
      for(const part of group.parts)group.bounds.union(part.bounds);
    }
    for(const [j,a] of groups.entries()){
      for(const body of a.parts)for(const prop of fixed)check(body,prop,t,incident,true);
      for(let k=0;k<j;k++){
        const b=groups[k];
        if(!a.bounds.intersectsBox(b.bounds))continue;
        for(const body of a.parts)for(const other of b.parts)check(body,other,t,incident,false);
      }
    }
  }
  console.log('Both lanes and moving rails passed',3*48*hz,'poses across',all.length,'meshes');
}

console.log('Lantern Line · two landings, six loops, three incident cuts, both lifts, nine portraits and spatial foley passed',hits);
