// node web/footpaths-test.mjs [--sweep] [--geometry]   No server or GPU.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createFootpaths,footHeight,stops} from './footpaths.js';
import {streetHeight} from './streets.js';
import {parseReel} from './reel.js';
import {promenade} from './promenade.js';
import {promenadePlan as quay,setCrossingLift} from './promenade-paths.js';
import {structures} from './walk-survey.mjs';
import {delivery} from './route.js';

const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const floor=p=>streetHeight(p.x,p.y,.22);
const at=(x,y)=>new T.Vector3(x,y,streetHeight(x,y,.22));
const start=({x,y})=>at(x,y);
const {home,beacon}=Object.fromEntries(stops.map(s=>[s.id,s]));
assert.equal(new Set(stops.map(s=>s.id)).size,8);
assert.deepEqual(start(home).toArray(),[-11.58,-17.118,1.627]);
for(const stop of stops)assert.ok(Number.isFinite(floor(stop)),stop.label);

// A steering input cancels the guide immediately. Check the collision
// circle, a rejected target and a manual wall slide by the bench.
{
  const paths=createFootpaths(),p=start(home);
  assert.equal(paths.go(p,'depot'),true);
  assert.equal(paths.go(p,'missing'),false);
  assert.equal(paths.go(p,{x:0,y:-6}),false);
  assert.equal(paths.goal.id,'depot');
  const m=paths.step(p,.2,1.865,0,-1);
  assert.equal(m.blocked,true);
  assert.equal(paths.goal,null);
  assert.equal(paths.route.length,0);
  assert.ok(p.y>=-17.145);
  assert.ok(paths.step(p,.1,1.865,-1,-1).dx<0);
  assert.ok(paths.go(p,'home'));
  paths.cancel();
  assert.equal(paths.step(p,.2,1.865).speed,0);
  assert.equal(paths.goal,null);
}

// Check both ends of both spans, from the street and from on board.
for(const [index,[x,y]] of [quay.west,quay.east].entries()){
  const foot=Math.sign(x)*quay.lane;
  const middle={x:(foot+x)/2,y:(quay.foot+y)/2};
  for(const shore of [{x:foot,y:quay.foot-.52},{x,y:y+.5}]){
    for(const [a,b] of [[shore,middle],[middle,shore]]){
      const p=start(a),rest=p.z,paths=createFootpaths();
      setCrossingLift(index,3.92);
      const idle=paths.step(p,.1,0);
      assert.equal(idle.speed,0);
      assert.ok(Math.abs(p.z-rest-(a===middle?3.92:0))<1e-6);
      assert.ok(paths.go(p,b));
      let frame;
      for(let i=0;i<100;i++)frame=paths.step(p,.05,1.865);
      assert.ok(frame.waiting&&frame.speed===0,'walked off an open lift');
      assert.equal(paths.goal.id,'point');
      setCrossingLift(index,0);
      frame=paths.step(p,.05,1.865);
      assert.ok(frame.speed>0&&frame.speed<1.4,'jumped straight to running pace at the lip');
      for(let i=0;i<100&&paths.goal;i++)frame=paths.step(p,.05,1.865);
      assert.equal(frame.arrived,'point');
      assert.deepEqual(p,start(b));
    }
  }
}
{
  const paths=createFootpaths(),p=at(-10.54,-10.54);
  for(let i=0;i<119;i++)paths.step(p,1/30,1.865,0,1);
  assert.ok(p.y>quay.west[1]&&p.x< -13.2,'stalled on the diagonal rail');
}
// A held movement key can leave the walker a fraction of a millimetre
// from a corner. The next guide must still find a way out of the recess.
{
  const paths=createFootpaths(),p=at(-6.018998,5.145242);
  for(const end of [home,{x:12.322197,y:-16.989146},{x:5.597011,y:-16.81763}]){
    assert.ok(paths.go(p,end));
    for(let i=0;paths.goal&&i<500;i++)paths.step(p,.12,1.865);
    assert.deepEqual(p,start(end));
  }
}

const rates=[12,30,60,144];
// Predictable encounters isolate the steering from the looping Blender
// score. Sidestep oncoming walkers and slow down at a perpendicular lane.
for(const hz of rates){
  for(const guided of [true,false]){
    const walker=new T.Group(),p=at(-12.87,4.13);
    walker.position.copy(at(-9.75,4.13));
    const paths=createFootpaths({line:{pedestrians:[walker]}});
    if(guided)assert.ok(paths.go(p,{x:-7.5,y:4.13}));
    let closest=Infinity,detour=0;
    for(let i=0;i<7*hz;i++){
      walker.position.x=-9.75-.65*i/hz;
      paths.step(p,1/hz,.855,guided?0:1);
      closest=Math.min(closest,p.distanceTo(walker.position));
      detour=Math.max(detour,Math.abs(p.y-4.13));
    }
    assert.ok(closest>.42&&detour<.6);
    if(guided)assert.deepEqual(p,at(-7.5,4.13));
  }
  const walker=new T.Group(),p=at(0,quay.waterfront);
  walker.position.copy(at(-1.8,-16.627));
  const paths=createFootpaths({line:{pedestrians:[walker]}});
  assert.ok(paths.go(p,beacon.id));
  let closest=Infinity,slowest=1;
  for(let i=0;i<6*hz;i++){
    walker.position.x=-1.8+1.5*i/hz;
    const m=paths.step(p,1/hz,.855);
    if(i<2*hz)slowest=Math.min(slowest,m.speed);
    closest=Math.min(closest,p.distanceTo(walker.position));
  }
  assert.ok(closest>.34&&slowest<.5);
  assert.deepEqual(p,start(beacon));
}

// Use the same Blender file, action tracks and traffic actors as the
// viewer. Cache each tick of the 48-second loop to test every permutation.
const glb=await new GLTFLoader().parseAsync(Uint8Array.from(read('promenade.glb')).buffer,'');
const world=new T.Group(),line=promenade(glb,{world,names:[''],paint:new T.MeshBasicMaterial()});
const {nodes}=JSON.parse(read('studies/mesh.json')),raw=read('studies/studio/town.reel');
const reel=parseReel(raw.buffer,raw.byteOffset),actors=[...line.pedestrians,...line.riders];
const whale=new T.Group();
whale.name='Moby Dock';world.add(whale);
const swim=reel.tracks.find(t=>t.id===nodes.findIndex(n=>n.name===whale.name));
for(const [id,node] of nodes.entries()){
  if(node.anim?.[0]!=='courier')continue;
  const actor=new T.Group();
  actor.name=node.name;
  actor.track=reel.tracks.find(t=>t.id===id);
  assert.ok(actor.track);
  actors.push(actor);world.add(actor);
}
assert.equal(actors.length,10);
const checkBody=process.argv.includes('--geometry')?await geometryCheck():null;
function record(hz){
  const lane=[at(-12.15,-8.49),at(10.54,-8.49)];
  const stride=actors.length*3+2,count=48*hz;
  const samples=new Float64Array(count*stride);
  for(let i=0;i<count;i++){
    const t=i/hz;
    line.tick(t,-1,16/9,delivery(t));
    let k=i*stride;
    for(const p of lane)samples[k++]=floor(p)-p.z;
    for(const a of actors){
      if(a.track)a.position.fromArray(a.track.sample(reel.frame(t)));
      a.position.toArray(samples,k);k+=3;
    }
  }
  return frame=>{
    whale.position.fromArray(swim.sample(reel.frame((frame%count)/hz)));
    let k=(frame%count)*stride;
    setCrossingLift(0,samples[k++]);setCrossingLift(1,samples[k++]);
    for(const a of actors){a.position.fromArray(samples,k);k+=3}
  };
}
let journeys=0,frames=0,waiting=0,poses=0;
for(const hz of rates){
  setCrossingLift(0,0);setCrossingLift(1,0);
  const clock=record(hz);
  for(const from of stops)for(const to of stops){
    const t0=Math.round((journeys*3.837%48)*hz),speed=[.855,1.213,1.865][journeys%3];
    const label=from.id+' to '+to.id+' @ '+hz+' Hz';
    clock(t0);
    const p=start(from),paths=createFootpaths({world,line});
    assert.ok(paths.go(p,to.id),label);
    assert.equal(paths.goal.id,to.id);
    let m,pace=0;
    for(let tick=0;paths.goal&&tick<96*hz;tick++){
      clock(t0+tick);
      const lastZ=floor(p),x=p.x,y=p.y;
      pace+=(speed-pace)*(1-Math.exp(-18/hz));
      m=paths.step(p,1/hz,pace,0,0,journeys%2?(t0+tick)/hz:undefined);
      frames++;
      if(m.waiting)waiting++;
      assert.equal(m.blocked,false,label);
      assert.equal(m.dx,p.x-x);assert.equal(m.dy,p.y-y);
      assert.ok(m.speed<=speed+1e-7&&m.speed>=0,label);
      assert.equal(p.z,floor(p),label);
      assert.ok(Math.abs(p.z-lastZ)<.15,label);
      if(checkBody&&(!paths.goal||tick%Math.max(1,Math.floor(hz/15))===0)){
        checkBody(p,label);poses++;
      }
    }
    assert.equal(m.arrived,to.id,label);
    assert.equal(paths.route.length,0);
    assert.deepEqual(p,start(to),label);
    assert.equal(paths.step(p,1/hz,speed).arrived,null);
    journeys++;
  }
}
assert.ok(waiting>0);
console.log('Footpaths passed',journeys,'journeys,',frames,'frames,',waiting,'lift waits at',rates.join('/'),'Hz.');
if(checkBody)console.log('Verified clearance and ground support at',poses,'poses against the Blender meshes.');

if(process.argv.includes('--sweep')){
  setCrossingLift(0,0);setCrossingLift(1,0);
  const paths=createFootpaths();
  let count=0;
  for(let x=-16;x<16;x+=.1377)for(let y=-20.137;y<5.77;y+=.1377){
    const p=at(x,y);
    // The apron just south of the east bridge is fenced off on all
    // four sides. A .22 m walker cannot reach it from a village street.
    if(footHeight(x,y)===null||x>0&&x<7&&y<-.5&&y>-3.2)continue;
    assert.ok(paths.go(p,'home'),[x,y].join());
    for(let tick=0;tick<400&&paths.goal;tick++)paths.step(p,.2,1.865);
    assert.deepEqual(p,start(home),[x,y].join());
    count++;
  }
  console.log('All',count,'street samples returned to the exact seat.');
}

// Independent physical check. Decode the exported vertices, skipping
// actors and spray. Keep the moving platforms in their lowered frame and
// translate the test shape by the live Blender lift distance at each tick.
async function geometryCheck(){
  const {MeshBVH}=await import('three-mesh-bvh');
  const solids=[];
  function add(name,geometry,matrix){
    const g=geometry.clone().applyMatrix4(matrix);
    g.computeBoundingBox();
    const box=g.boundingBox;
    if(box.max.z<.45||box.min.z>5||box.max.x< -16||box.min.x>16||box.max.y< -21||box.min.y>6)return;
    const side=name==='West lock lift'?0:name==='East lock lift'?1:-1;
    const terrain=/bridge|paving|Spray walk|airmail|River walls|The valley|Autumn garden|Beacon footway|Signal station|lift|wharf|crossing/i;
    solids.push({name,box,side,toe:terrain.test(name) ? .074 : 0,tree:new MeshBVH(g)});
  }
  structures(nodes,world,line,add);
  const decks=[at(-12.15,-8.49),at(10.54,-8.49)];
  const bottom=new T.Vector3(),top=new T.Vector3(),axis=new T.Vector3(0,0,1);
  const shape=new T.Box3(),up=new T.Vector3(),q=new T.Quaternion(),local=new T.Triangle();
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1));
  const soles=[[0,0],[-.095,0],[.095,0],[0,-.095],[0,.095]];
  const radius=.22,head=1.08;
  // Ignore the tread of the shoes where the paving and cambered planks
  // rise above the interpolated walk plane. Furniture gets no allowance.
  function hitsBody(t,toe){
    local.copy(t);
    for(const v of [local.a,local.b,local.c])v.sub(bottom).applyQuaternion(q);
    if(Math.max(local.a.z,local.b.z,local.c.z)<toe||Math.min(local.a.z,local.b.z,local.c.z)>head)return false;
    let polygon=[local.a,local.b,local.c];
    for(const limit of [toe,head]){
      const clipped=[];
      let a=polygon.at(-1),inside=limit===toe?a.z>=limit:a.z<=limit;
      for(const b of polygon){
        const next=limit===toe?b.z>=limit:b.z<=limit;
        if(next!==inside)clipped.push(a.clone().lerp(b,(limit-a.z)/(b.z-a.z)));
        if(next)clipped.push(b);
        a=b;inside=next;
      }
      if(!clipped.length)return false;
      polygon=clipped;
    }
    // A disk intersects the clipped polygon if an edge enters its
    // radius, or a broad face covers its entire centre.
    let a=polygon.at(-1),inside=false;
    for(const b of polygon){
      const x=b.x-a.x,y=b.y-a.y;
      if((b.y>0)!==(a.y>0)&&a.x>a.y*x/y)inside=!inside;
      const u=Math.max(0,Math.min(1,-(a.x*x+a.y*y)/(x*x+y*y||1)));
      if((a.x+x*u)**2+(a.y+y*u)**2<radius*radius)return true;
      a=b;
    }
    return inside;
  }
  return (p,label)=>{
    // Match the keeper's contact normal including disconnected platforms.
    const h=(x,y)=>{
      const z=streetHeight(x,y);
      return z===null||Math.abs(z-p.z)>.191?p.z:z;
    };
    up.set(h(p.x-.121,p.y)-h(p.x+.121,p.y),h(p.x,p.y-.121)-h(p.x,p.y+.121),.242).normalize();
    q.setFromUnitVectors(up,axis);
    let supported=false;
    for(const {name,box,side,tree,toe} of solids){
      bottom.copy(p);
      if(side>=0)bottom.z-=floor(decks[side])-decks[side].z;
      top.copy(bottom).addScaledVector(up,head);
      shape.makeEmpty().expandByPoint(bottom).expandByPoint(top).expandByScalar(radius);
      if(!shape.intersectsBox(box))continue;
      if(!supported)for(const [dx,dy] of soles){
        ray.origin.set(p.x+dx,p.y+dy,bottom.z+.075);
        if(tree.raycastFirst(ray,T.DoubleSide,0,.15)){supported=true;break}
      }
      const hit=tree.shapecast({
        intersectsBounds:b=>b.intersectsBox(shape),
        intersectsTriangle:tri=>hitsBody(tri,toe),
      });
      if(hit)assert.fail(label+' hit '+name+' at '+p.toArray().join(','));
    }
    assert.ok(supported,label+' unsupported at '+p.toArray().join(','));
  };
}
