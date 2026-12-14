// Sample the production and loading transforms. Check discrete manifests
// separately so a lucky first shuffle cannot hide a lost or repeated box.
import * as T from 'three';
import assert from 'node:assert/strict';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs';
import {inkCues,inkDuration,inkElapsed,boarding} from './ink-score.js';
import {delivery} from './route.js';
import {manifest,placeCargo,seedFreight,period,readyAt,languages} from './freight.js';
const count=languages.length;
const boxes=languages.map(()=>new T.Object3D());
const target=new T.Vector3(),cap=new T.Vector3();
for(const seed of [0,1,-907,0xdeadbeef]){
  seedFreight(seed);
  for(let j=-20;j<=20;j++){
    const order=manifest(j);
    assert.deepEqual([...order].sort(),[0,1,2,3,4,5]);
    if(seed)assert.notEqual(order[0],manifest(j-1)[0]);
    for(const [slot,at] of readyAt.entries()){
      const atDesk=delivery(j*48+at-.15).freight;
      assert.equal(atDesk.programming.lang,order[slot]);
      assert.equal(atDesk.programming.progress,1);
    }
  }
  for(let j=0;j<2;j++){
    const aboard=[];
    for(let frame=0;frame<=48*120;frame++){
      const t=j*48+frame/120,b=delivery(t),f=b.freight;
      let inFlight=0,loaded=0;
      for(const [index,node] of boxes.entries()){
        placeCargo(node,index,b);
        const slot=f.order.indexOf(index);
        const age=f.time-readyAt[slot],action=f.time-period*slot;
        if(age<0){assert.ok(node.scale.z<.001);continue}
        if(node.userData.aboard){
          loaded++;
          if(!aboard.includes(index))aboard.push(index);
          {
            target.set(node.position.x-b.x,node.position.y-b.y,node.position.z).divideScalar(node.scale.x);
            target.z-=b.z;
            target.applyQuaternion(node.quaternion.clone().invert());
            assert.ok(Math.abs(target.x-(-.526+.574*(slot%3)))<1e-6);
            assert.ok(Math.abs(target.z-(1.45+.483*Math.floor(slot/3)))<1e-6);
          }
        }else if(action>=.48){
          inFlight++;
          cap.set(0,0,.483).applyQuaternion(node.quaternion).add(node.position);
          target.set(-6.42-f.radius*Math.cos(f.angle),-5.491-f.radius*Math.sin(f.angle),f.hook);
          assert.ok(cap.distanceTo(target)<1e-6);
        }else if(action>-.14){
          assert.ok(Math.abs(node.position.x+8.62)<1e-6);
          assert.ok(Math.abs(node.position.z-1.223)<1e-6);
        }
      }
      assert.equal(loaded,f.loaded);
      assert.equal(inFlight,Number(f.onArm));
      assert.ok(f.ready>=0&&f.ready<=3);
      if(frame===0)assert.deepEqual([f.ready,f.loaded],[3,0]);
      if(f.time>28&&f.time<39)assert.deepEqual([f.ready,f.loaded],[0,6]);
    }
    assert.deepEqual(aboard,manifest(j));
  }
}
console.log('Six matching builds and one handoff at a time across 8 complete trips, 164 manifests');

// In the Great Pull Request the foreground is a separate annotated
// Blender take. Check real exported socket motion as well as the dock clocks.
const data=fs.readFileSync(new URL('../studies/theatre/sheets.glb',import.meta.url));
const {scene,animations}=await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const mixer=new T.AnimationMixer(scene);
const action=mixer.clipAction(animations[0]);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
const sockets=new Map();
scene.traverse(o=>{if(o.userData.Prop)sockets.set(o.userData.Prop,o)});
assert.deepEqual([...sockets.keys()].sort(),['Cargo 2','Cargo 3','Cargo 4','Moby','Redis','Waterwheel']);
const grab=(n,a)=>a>=n.userData.Catch&&a<n.userData.LetGo;
const cargo=[2,3,4].map(slot=>sockets.get('Cargo '+slot));
const position=new T.Vector3();
for(const node of sockets.values()){
  const {Prop,Catch,LetGo}=node.userData;
  assert(Catch<LetGo&&Catch>6.5&&LetGo<22);
  const bounds=new T.Box3();
  let distance=0;
  for(let i=Math.ceil(60*Catch);i<60*LetGo;i++){
    mixer.setTime(i/60);
    node.getWorldPosition(position);
    assert(position.toArray().every(Number.isFinite));
    if(i>Math.ceil(60*Catch))distance+=position.distanceTo(target);
    target.copy(position);bounds.expandByPoint(position);
  }
  assert(distance>4,Prop+' remains stuck');
  if(Prop.startsWith('Cargo')){
    // The third throw crosses low on the left, the others right and centre.
    const [time,x,y,z]=[[11.237,6.924,-10.676,3.471],[12.287,1.67,-11.503,-1.877],[11.778,-5.368,-11.079,-2.306]][Number(Prop.at(-1))-2];
    mixer.setTime(time);
    node.parent.getWorldPosition(position);
    assert(position.distanceTo(target.set(x,y,z))<.12,Prop+' missed its mark '+position.toArray());
    assert(bounds.min.z< -7.8&&bounds.min.y< -10,Prop+' never passed in front of the stage');
  }
}
for(const seed of [0,73,0xfa511]){
  seedFreight(seed);
  for(const origin of [3.22,3.26,4.121,99.49,147.237,1203.54]){
    assert.ok(boarding(origin));
    const order=manifest(Math.floor(origin/48)),seen=new Set(),stolen=new Set();
    let end=0,production=-Infinity;
    for(let i=0;i<=inkDuration*120;i++){
      const age=i/120,c=inkCues(age,origin);
      const b=delivery(c.swim);c.handoff(b);
      const f=b.freight;
      assert(Math.abs(origin+inkElapsed(age,origin)-c.quay)<.000001);
      assert.deepEqual(f.order,order);
      assert(f.beltTime>=production-1e-6,'A load moved backwards');
      production=f.beltTime;
      let carried=0,waiting=0;
      for(const [index,node] of boxes.entries()){
        placeCargo(node,index,b);
        const slot=order.indexOf(index);
        if(node.userData.aboard){seen.add(index);carried++}
        else if(node.scale.z>.001)waiting++;
        if(slot>=2&&slot<=4&&grab(cargo[slot-2],age)){
          assert(!node.userData.aboard&&node.scale.z>.995);
          stolen.add(index);
        }
      }
      assert.equal(carried,f.loaded);
      if(age>=8.3&&age<=21.7){
        assert.equal(carried,2);assert.equal(waiting,3);
        assert.equal(f.onArm,false);assert(Math.abs(f.radius-2.2)<.00001);
      }
      if(grab(sockets.get('Moby'),age))assert.equal(carried,2);
      end=c.quay;
    }
    assert.deepEqual(stolen,new Set(order.slice(2,5)));
    for(let t=end;t<end+18;t+=1/60){
      const b=delivery(t);
      boxes.forEach((node,i)=>{placeCargo(node,i,b);if(node.userData.aboard)seen.add(i)});
    }
    assert.deepEqual([...seen],order);
  }
}
console.log('Six Blender sockets and 18 interrupted trips kept two aboard, threw three and finished the same shipment');
