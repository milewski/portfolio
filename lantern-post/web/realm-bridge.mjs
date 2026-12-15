// Sweep the pilot against both moving Blender spans and the actual
// workstation. Invoked by realm-test.mjs with the current harbour survey.
import assert from 'node:assert/strict';
import {Box3,Group,Matrix4,MeshBasicMaterial,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {aircraft} from './piloting.js';
import {promenade} from './promenade.js';

function bench(read){
  const {nodes}=JSON.parse(read('studies/mesh.json'));
  const data=read('studies/mesh.dat'),objects=[],bounds=new Box3();
  const family=new Set(),p=new Vector3();
  for(const [i,part] of nodes.entries()){
    const o=objects[i]=new Group();
    o.position.fromArray(part.p);o.rotation.set(...part.r,'ZYX');
    objects[part.parent]?.add(o);
    if(part.name!=='West bank • test bench'&&!family.has(part.parent))continue;
    family.add(i);
    o.updateWorldMatrix(true,false);
    const k=part.span/32760;
    for(let j=0;j<part.count;j++){
      const a=part.offset+j*16;
      p.set(data.readInt16LE(a)*k,data.readInt16LE(a+2)*k,data.readInt16LE(a+4)*k);
      bounds.expandByPoint(p.applyMatrix4(o.matrixWorld));
    }
  }
  assert.ok(!bounds.isEmpty()&&bounds.max.z>2.5,'Workstation is absent');
  return bounds;
}

export async function bridgeDrill(read,tide){
  const data=read('promenade.glb'),world=new Group();
  const native=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const road=promenade(native,{world,names:[],paint:new MeshBasicMaterial()});
  const solids=[],desk=bench(read);
  let lifts=0;
  road.scene.traverse(o=>{
    if(o.userData.role==='Lock lift')lifts++;
    if(!o.isMesh||new Box3().setFromObject(o,true).max.y< -14)return;
    o.geometry.boundsTree=new MeshBVH(o.geometry,{maxLeafSize:12});
    solids.push(o);
  });
  assert.equal(lifts,2);
  const inv=new Matrix4(),v=new Vector3();
  let nearest=10,closest=10,frames=0;
  function check(p){
    road.tick(0,-1,16/9,undefined,{drone:p});
    world.updateMatrixWorld();
    closest=Math.min(closest,desk.distanceToPoint(p));
    for(const m of solids){
      v.copy(p).applyMatrix4(inv.copy(m.matrixWorld).invert());
      const hit=m.geometry.boundsTree.closestPointToPoint(v,{},0,nearest);
      if(hit)nearest=Math.min(nearest,hit.distance);
    }
    assert.ok(nearest>.58&&closest>.58,'Blocked route at '+p.toArray());
    frames++;
  }
  const input={forward:1,strafe:0,turn:0,lift:0,precision:false};
  for(const g of tide.mouths){
    const air=aircraft(tide.floor,tide.constrain);
    air.reset(-7.165,-8.454,3.841);
    const guide=tide.guide(air,g);
    for(let i=0;i<14*60&&!tide.crossing(air.p);i++){guide(i/60);check(air.p)}
    assert.equal(tide.crossing(air.p)?.name,g.name);
    tide.approach(air,g);
    for(let i=0;i<120&&!tide.crossing(air.p);i++){air.advance(1/60,input);check(air.p)}
    assert.equal(tide.crossing(air.p)?.name,g.name);
    tide.depart(air,g);
    const returning=tide.returnHome(air);
    let done=false;
    for(let i=0;i<16*60&&!done;i++){done=returning(i/60);check(air.p)}
    assert.ok(done,'Return route did not complete');
    // Hammer the ceiling from below, then descend from high above it.
    // Neither manoeuvre may put a propeller through the wooden deck.
    for(const lift of [1,-1]){
      tide.approach(air,g);
      if(lift<0)air.reset(air.p.x,air.p.y,13);
      for(let i=0;i<80;i++){
        air.advance(1/30,{...input,forward:0,lift});check(air.p);
      }
      assert.ok(lift>0?air.p.z<4:air.p.z>6);
    }
    for(const sign of [-1,1]){
      tide.approach(air,g);
      for(let i=0;i<72;i++){
        air.advance(1/24,{...input,forward:0,lift:sign,strafe:sign});
        check(air.p);
      }
    }
  }
  console.log(frames+' physical checks • at least '+nearest.toFixed(2)+' m from bridge geometry, '+closest.toFixed(2)+' m from workstation.');
}
