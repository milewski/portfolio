// node web/toys-test.mjs — no server or GPU required.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {validateBytes} from 'gltf-validator';
import {workshop,release,orbitDoor} from './toys-workshop.js';
import {driver,clearWater,cameraClearance,lowCeiling} from './toys-drive.js';
import {toysSound} from './toys-sound.js';
import {atlas} from './toys-orbit.js';
import {splashdown} from './toys-impact.js';
import {voyage,landed,releaseTime} from './toys-delivery.js';
import {streetHeight} from './streets.js';
import {setCrossingLift} from './promenade-paths.js';
import {promenade} from './promenade.js';
import {delivery} from './route.js';

async function open(name){
  const bytes=fs.readFileSync(new URL('../'+name+'.glb',import.meta.url));
  const report=await validateBytes(bytes);
  assert.equal(report.issues.numErrors,0,JSON.stringify(report.issues.messages.slice(0,3)));
  assert.equal(report.issues.numWarnings,0);
  return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
}
const [shop,earth]=await Promise.all([open('print-shop'),open('orbit')]);
const world=new T.Group(),paint=new T.ShaderMaterial();
const links=['bed','tool','gantry','spool'].map(task=>({
  node:new T.Group(),p:new T.Vector3(),q:new T.Quaternion(),o:{anim:[task,0,1]}
}));
const shopfront=workshop(shop,{paint,world,names:['','Snapmaker U1'],rigs:links});
// The exporter reads quaternion transforms. Check the axes in the GLB
// so an authored rotation cannot silently disappear in the game.
for(const [id,axis,direction] of [
  ['RoadsterKit',[1,0,0],[-1,0,0]],
  ['RoadsterKit',[0,0,1],[0,0,1]],
  ['SkylarkKit',[1,0,0],[0,0,1]],
  ['SkylarkKit',[0,0,1],[0,1,0]],
  ['NavigationKit',[1,0,0],[0,0,1]],
  ['NavigationKit',[0,0,1],[0,-1,0]]
]){
  const mounted=new T.Vector3(...axis).applyQuaternion(shopfront.links[id].quaternion);
  assert.ok(mounted.distanceTo(new T.Vector3(...direction))<1e-5,id+' mounting axis changed in export');
}
const marker=new T.Vector3(),last=new T.Vector3();
for(const kind of ['car','ship','rocket']){
  const end=kind==='rocket'?orbitDoor:release+.96;
  for(let i=0;i<Math.floor(end*120);i++){
    const t=i/120;
    shopfront.hide();
    const toy=shopfront.play(kind,t);
    toy.getWorldPosition(marker);
    assert.ok(marker.toArray().every(Number.isFinite));
    if(i>0)assert.ok(marker.distanceTo(last)<(t>10?.195:.127),`${kind} jumped at ${t}`);
    last.copy(marker);
    if(t<3.867&&kind!=='rocket'){
      const plate=links[0].node.position.z;
      assert.ok(Math.abs(marker.z-(plate+1.051-.004295+.0225))<1e-5,'raft slipped off PEI');
    }
  }
}
assert.ok(Math.abs(shopfront.released.ship.p.z+.074)<.002);
assert.ok(Math.abs(shopfront.released.car.p.z-1.069)<.003);
const speakers={},heard=new Set(),takes=new Set(),channels=new Set();
const bus={
  loop(sample,stem,gain,pan,rate,cut,slot){
    assert.ok(!channels.has(slot));
    assert.ok([gain,pan,rate,cut].every(Number.isFinite));
    channels.add(slot);heard.add(sample);
  },
  hit(sample,stem,gain,pan,rate){
    assert.ok([gain,pan,rate].every(Number.isFinite));
    takes.add(sample);
  }
};
const listener={measure(s){
  s.pan=Math.sign(s.point.x)*.25;s.distance=s.point.length();
  s.cut=14500;s.weight=1;
}};
for(let i=0;i<1440;i++){
  shopfront.ambient(i/30,true);
  channels.clear();
  toysSound(bus,listener,shopfront.radio,false,speakers);
  world.updateMatrixWorld();
  world.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
}
assert.deepEqual(Object.keys(speakers).sort(),['u1-car','u1-rocket','u1-ship']);
for(const key of ['paddling','cart','stepper','spray'])assert.ok(heard.has(key));
for(const key of ['sync','peep','stop','wake'])assert.ok(takes.has(key));
shopfront.ambient(16,false);
assert.equal(shopfront.radio,null);
assert.ok(['car','ship','rocket'].every(k=>!shopfront.payload(k).visible));

// Centreline of the new entrance reaches the broad road, even when a
// path crosses from the native dock to the lift in the middle of a step.
for(let j=0;j<=220;j++)assert.notEqual(streetHeight(10.54,-5.25-j*.05,.28),null);
for(const y of [1.391,4.881,-15.853]){
  for(let j=0;j<=100;j++)assert.notEqual(streetHeight(-5+j*.1,y,.28),null);
}
for(let i=0;i<104;i++){
  const y=-2.091-i*.04;
  const cx=-14.209-.122785*(y+3.534);
  assert.notEqual(streetHeight(cx,y,.28),null,'west arch blocked at '+y);
}
assert.equal(streetHeight(-14.82,-3.37,.28),null);
assert.equal(streetHeight(0,-3,.28),null);
assert.equal(streetHeight(0,3.56,.28),null);
assert.equal(streetHeight(10.9,-3.2,.28),null);
assert.equal(clearWater(0,-3),true);
assert.equal(clearWater(9.3,-1.67),false);
assert.equal(lowCeiling(10.54,-8.1,true),1);
assert.equal(lowCeiling(-14.20,-3.53,false),1);
assert.equal(lowCeiling(0,-8.61,true),0);
assert.ok(cameraClearance(10.54,-6.176,false)>2);
assert.ok(cameraClearance(11.55,-17.61,false)<0);
const gas={turn:0,forward:1,lift:0},neutral={turn:0,forward:0,lift:0};
const route=[];
for(const fps of [15,30,60,90,120,144]){
  const car=driver();
  car.reset(false,10.54,-6.176,0);
  for(let i=0;i<fps*2;i++)car.tick(1/fps,gas);
  assert.ok(car.p.y< -14.47&&car.p.y> -16.8);
  route.push(car.p.clone());
  for(let i=0;i<fps;i++)car.tick(1/fps,gas);
  assert.ok(car.p.y> -18.12);
  for(let i=0;i<fps;i++)car.tick(1/fps,{...gas,forward:-1});
  assert.ok(car.p.y> -16.89);
  const boat=driver();
  boat.reset(true,11.832,-8.68,-Math.PI/2);
  for(let i=0;i<fps*12;i++)boat.tick(1/fps,gas);
  assert.ok(boat.p.x< -15.3&&clearWater(boat.p.x,boat.p.y));
}
for(const p of route)assert.ok(p.distanceTo(route[0])<.04);
const elevator=driver();
elevator.reset(false,10.54,-7.918,0);
const low=elevator.p.z;
setCrossingLift(1,1.25);
elevator.tick(1/60,neutral);
assert.ok(Math.abs(elevator.p.z-low-1.25)<.0001);
setCrossingLift(1,0);

// Drive the production controller, using a moving aim point about one
// metre ahead. The test pilot can only use steering and throttle, so a
// gap or an impassable corner stalls the lap rather than teleporting it.
const marketLoop=[
  [10.54,-6.176],[10.54,-15.623],[0,-15.623],[-10.54,-15.623],[-10.54,-10.54],
  [-13.76,-6.44],[-14.07,-4.43],[-14.45,-1.89],[-14.27,3.744],[-13.41,4.131],
  [-6.147,4.416],[-4.192,4.88],[4.204,4.88],[6.814,4.38],[13.544,4.103],
  [14.324,3.77],[14.34,-3.672],[13.66,-5.01],[10.54,-5.15],[10.54,-7.119],
];
const redBridge=[
  [-14.106,-5.2],[-14.237,-3.1],[-14.42,1.36],[-14.17,3.375],[-13.646,3.94],[-6.464,3.93],
  [-5.929,3.618],[-5.87,1.828],[-5.578,1.383],[5.562,1.383],[5.96,1.801],[5.985,3.603],
  [6.646,4.071],[13.312,4.09],[14.214,3.362],[14.322,-4.356],[13.327,-5.168],[10.54,-5.2],
];
const beacon=[[-9.666,-15.717],[-1.08,-15.615],[-.141,-16.33],[0,-18.94],[0,-19.584]];
function lap(points,fps){
  const {atan2,sin,cos,abs,hypot,min,max}=Math;
  const miles=[0];
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i],[a,b]=points[i-1];
    miles.push(miles.at(-1)+hypot(x-a,y-b));
  }
  const car=driver();
  car.reset(false,...points[0],atan2(points[1][0]-points[0][0],points[0][1]-points[1][1]));
  let closest=0;
  for(let i=0;i<fps*80;i++){
    let best=Infinity,s=closest;
    const p=car.p;
    for(let j=1;j<points.length;j++){
      if(miles[j]<closest-1||miles[j-1]>closest+2)continue;
      const [x,y]=points[j-1],[a,b]=points[j],u=a-x,v=b-y;
      const h=max(0,min(1,(u*(p.x-x)+v*(p.y-y))/(u*u+v*v)));
      const d=hypot(x+h*u-p.x,y+h*v-p.y);
      if(d<best){best=d;s=miles[j-1]+(miles[j]-miles[j-1])*h}
    }
    closest=max(s,closest);
    if(closest>miles.at(-1)-.154)return;
    const aim=min(closest+1.157,miles.at(-1)),j=miles.findIndex(x=>x>=aim);
    const t=(aim-miles[j-1])/(miles[j]-miles[j-1]);
    const x=points[j-1][0]*(1-t)+points[j][0]*t,y=points[j-1][1]*(1-t)+points[j][1]*t;
    const angle=atan2(x-p.x,p.y-y)-car.yaw,z=p.z;
    car.tick(1/fps,{turn:min(1,max(-1,atan2(sin(angle),cos(angle))*1.68)),forward:.32});
    assert.ok(best<.31&&!car.blocked&&abs(p.z-z)<.055,'RC route obstructed at '+p.toArray());
    assert.ok(abs(streetHeight(p.x,p.y,.22)-p.z)<.018);
  }
  assert.fail('RC could not complete its lap');
}
for(const path of [marketLoop,redBridge,beacon])for(const fps of [15,30,60,120])lap(path,fps);
assert.equal(streetHeight(-11.58,-17.61,.22),null);

// Crossings use the same curves as the promenade. On either approach a
// car must wait for the deck and follow it without rolling while parked.
const bridge=promenade(await open('promenade'),{world,names:[''],paint});
const cab=driver();
for(const [sign,at,start] of [[1,36,10.54],[-1,43,-13.76]]){
  const x=sign>0?10.54:-12.15;
  const y=sign>0?-8.242:-8.49;
  cab.reset(false,x,y,0);
  const bottom=cab.p.z;
  let peak=bottom;
  for(let i=-4*30;i<=4*30;i++){
    const t=at+i/30;
    cab.tick(1/30,neutral);
    bridge.tick(t,-1,16/9,delivery(t));
    cab.yieldTo();
    assert.equal(cab.p.z,streetHeight(x,y,.28));
    peak=Math.max(peak,cab.p.z);
  }
  assert.ok(peak>bottom+1&&Math.abs(cab.p.z-bottom)<.05);
  bridge.tick(at,-1,16/9,delivery(at));
  cab.reset(false,start,-5.32,0);
  for(let i=0;i<90;i++)cab.tick(1/60,gas);
  assert.ok(cab.blocked&&cab.p.y> -6.17&&cab.p.z<1.1);
  bridge.tick(0,-1,16/9,delivery(0));
}

const globe=atlas(earth,shopfront.upperStage),eye=new T.PerspectiveCamera();
function frameGlobe(){
  for(const aspect of [.399,.46,1,2.4,3.56]){
    for(const camera of [0,1,2]){
      eye.aspect=aspect;
      eye.fov=globe.camera(eye,marker,camera,aspect);
      eye.lookAt(marker);eye.updateMatrixWorld();eye.updateProjectionMatrix();
      const centre=last.copy(globe.ship.position).project(eye);
      assert.ok(Math.abs(centre.x)<.82&&Math.abs(centre.y)<.82,'orbiter left the frame');
      assert.ok(eye.position.toArray().every(Number.isFinite));
      assert.ok(eye.position.length()>5.95);
    }
  }
}
globe.reset();globe.toggle();
for(let i=0;i<90*30;i++){
  globe.tick(1/30,neutral);
  const v=globe.inspect();
  assert.ok(Math.abs(globe.ship.position.length()-4.32-v.height)<.00001);
  assert.ok(Math.abs(new T.Vector3(...v.normal).dot(new T.Vector3(...v.tangent)))<1e-6);
  if(i%120===0)frameGlobe();
}
assert.equal(globe.visited,7);
assert.equal(globe.auto,false);
globe.reset();
for(let i=0;i<300;i++){
  globe.tick(1/60,{forward:1,turn:1,lift:i<48?-1:1});
  if(i%12===0)frameGlobe();
}
assert.equal(globe.height,5.22);
globe.toggle();
globe.tick(.01,{forward:1,turn:-1,lift:0});
assert.equal(globe.auto,false);
// The camera hands back control as soon as the lake is drained. Test the
// full refill at several frame rates with both automatic and early exits.
let previous=-1;
for(let i=0;i<=1800;i++){
  const current=voyage(i/60);
  assert.ok(current>previous && current-previous<1.01);
  previous=current;
}
assert.ok(Math.abs(voyage(releaseTime)-landed)<1e-8);
const landing=splashdown(shopfront,globe);
for(const fps of [15,30,60,144]){
  globe.reset();
  landing.start(0);
  let dry=false,refilled=false,washed=false,priorDrop=0,released=false;
  for(let frame=0;frame<27*fps;frame++){
    landing.tick(1/fps);
    shopfront.hide();landing.scene();
    if(landing.active){
      eye.up.set(0,0,1);
      const f=landing.camera(eye,marker,16/9);
      assert.ok(eye.position.toArray().every(Number.isFinite)&&Number.isFinite(f));
    }
    const hit=landing.impact;
    if(!hit)continue;
    assert.ok(hit.age>=0&&hit.x===0&&hit.y===-9.4);
    assert.ok(hit.drain>=0&&hit.drain<=1);
    if(hit.age<2.3)assert.ok(hit.drain>=priorDrop);
    if(hit.age>2.3&&hit.age<8){
      assert.equal(hit.drain,1);dry=true;
    }
    if(hit.age>=8)assert.ok(hit.drain<=priorDrop);
    if(hit.age>21){assert.equal(hit.drain,0);refilled=true}
    if(hit.age<1.6&&shopfront.links.Splash.visible)washed=true;
    if(hit.age>2.44)assert.ok(!shopfront.links.Splash.visible);
    if(landing.done || (fps===30&&landing.active&&hit.age>=1)){
      assert.ok(hit.age<2.4,'The camera waited for water to refill');
      if(fps!==30)assert.equal(hit.drain,1);
      landing.leave();
      released=true;
    }
    if(hit.age>2.4)assert.ok(released&&!landing.active);
    priorDrop=hit.drain;
  }
  assert.ok(dry&&refilled&&washed);
  assert.equal(landing.impact,null);
  landing.leave();
}
// A second rocket can return during a refill. Its descent must leave the
// current wake alone until the next impact, when it starts draining again.
globe.reset();
landing.start(0);
for(let i=0;i<480;i++)landing.tick(1/60);
assert.ok(landing.done&&landing.impact.drain===1);
landing.leave();
for(let i=0;i<390;i++)landing.tick(1/60);
const before=landing.impact.age;
landing.start(0);
for(let i=0;i<240;i++)landing.tick(1/60);
assert.ok(landing.airborne&&landing.impact.age>before);
let remaining=landing.impact.drain;
while(landing.airborne){
  remaining=landing.impact.drain;
  landing.tick(1/60);
}
assert.ok(landing.impact.age<.02);
assert.ok(Math.abs(landing.impact.drain-remaining)<.005);
landing.leave();
console.log('GLBs valid. Print, lifts, three road routes, canal, orbit, splashdown and refill passed.');
