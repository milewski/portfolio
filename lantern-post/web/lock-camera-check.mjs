// Run with node web/lock-camera-check.mjs after exporting the village meshes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {angleFor} from './lens.js';
import {delivery} from './route.js';
import {whaleCamera,gateCamera,swingAcross} from './lock-camera.js';

const read=name=>fs.readFileSync(new URL('../studies/'+name,import.meta.url));
const {nodes}=JSON.parse(read('mesh.json')),bytes=read('mesh.dat');
const banks=['Signal station','Signal hut','Autumn garden','River walls','Millwrights’ wharf','East lock','West lock'];
const matrices=[];
const shore=[];
for(const o of nodes){
  const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(...o.r,'ZYX'));
  local.setPosition(...o.p);
  if(o.parent>=0)local.premultiply(matrices[o.parent]);
  matrices.push(local);
  if(!banks.includes(o.name))continue;
  const p=new Float32Array(o.count*3);
  for(let i=0;i<o.count;i++)for(let j=0;j<3;j++)
    p[i*3+j]=bytes.readInt16LE(o.offset+i*16+j*2)*o.span/32760;
  const indices=new Uint32Array(bytes.buffer,bytes.byteOffset+o.offset+o.count*16,o.length);
  const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3));
  geo.setIndex(new T.BufferAttribute(indices.slice(),1));
  geo.applyMatrix4(local);
  shore.push({name:o.name,bvh:new MeshBVH(geo)});
}
assert.equal(shore.length,banks.length,'Missing canal geometry');

const ratios=[320/844,390/844,.5,9/16,.6,.625,.7,.75,1,1.5,16/9,3440/1440,5120/1440];
const hz=120,rad=Math.PI/180,cam=new T.PerspectiveCamera();
const aim=new T.Vector3(),lens=new T.Sphere(cam.position,.35),ray=new T.Ray(cam.position);
cam.up.set(0,0,1);
let speed=0,spin=0,edge=0,margin=Infinity;
for(const aspect of ratios){
  cam.aspect=aspect;
  const last=new T.Vector3(),rotation=new T.Quaternion();
  assert.deepEqual(whaleCamera(0,aspect),whaleCamera(48,aspect));
  for(let i=0;i<=48*hz;i++){
    const t=i/hz,pose=whaleCamera(t,aspect);
    assert.equal(pose.length,6);
    assert(pose.every(Number.isFinite));
    const [x,y,z,d,yaw,tilt]=pose,a=rad*yaw,b=rad*tilt;
    aim.set(x,y,z);
    cam.position.set(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)).multiplyScalar(d).add(aim);
    cam.lookAt(aim);
    if(i){
      speed=Math.max(speed,last.distanceTo(cam.position)*hz);
      spin=Math.max(spin,rotation.angleTo(cam.quaternion)*hz/rad);
    }
    last.copy(cam.position);rotation.copy(cam.quaternion);
    const overview=rad*(66+6*T.MathUtils.smoothstep(z,0,3));
    const limit=T.MathUtils.lerp(1.51,overview,T.MathUtils.smoothstep(d,8,33));
    margin=Math.min(margin,tilt-(Math.PI*.5-limit)/rad);

    // Check the crown and springing points of the arch in screen space.
    if(i===38.5*hz||i===42.4*hz){
      const gate=t<40?16.45:-16.984;
      assert(Math.abs(x-gate)<.2&&Math.abs(y+7.979)<.1&&Math.abs(yaw+Math.sign(gate)*90)<6);
      cam.fov=angleFor(d,aspect);cam.updateProjectionMatrix();cam.updateMatrixWorld();
      for(const [dy,h] of [[-2.07,0],[2.07,0],[-2.07,2.76],[2.07,2.76],[0,4.18]]){
        const v=new T.Vector3(gate,-7.979+dy,h).project(cam);
        assert(v.z>0&&v.z<1);
        edge=Math.max(edge,Math.abs(v.x),Math.abs(v.y));
      }
    }
    // The camera looks across the houses during the turn. Only demand
    // a clear sightline to the swimmer while the view follows the boat.
    if(i%2||t<28&&i%hz)continue;
    cam.getWorldDirection(ray.direction);
    for(const {name,bvh} of shore){
      const where=name+' at '+t.toFixed(3)+'s, aspect '+aspect;
      assert(!bvh.intersectsSphere(lens),'Lens clipped '+where);
      if(t<38.85||t>42.04)assert(!bvh.raycastFirst(ray,T.DoubleSide,0,d-.2),'View blocked by '+where);
    }
  }
}
console.log('Moby Dock',ratios.length,'aspects, m/s',speed.toFixed(2),'°/s',spin.toFixed(2),
  'orbit margin',margin.toFixed(2),'° and outermost arch point',edge.toFixed(3));
assert(speed<8&&spin<80&&edge<1&&margin>0);

// The static arch stops also rise as the courier passes under them. Cover
// the entire shoulder move and verify the direct sight line into the gate.
let minHeight=Infinity,maxElevation=0,maxSpin=0;
for(const aspect of ratios)for(const side of [-1,1])for(const inside of [false,true]){
  let last;
  for(let i=0;i<48*60;i+=i<28*60?60:1){
    const t=i/60;
    const [x,y,z,d,yaw,tilt]=gateCamera(t,aspect,side,inside,angleFor(2,aspect)),a=yaw*rad,b=tilt*rad;
    aim.set(x,y,z);
    cam.position.set(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)).multiplyScalar(d).add(aim);
    cam.lookAt(aim);cam.getWorldDirection(ray.direction);
    const where=(inside?'Inside ':'Outside ')+side+' at '+t.toFixed(3)+'s, aspect '+aspect;
    if(last!==undefined)maxSpin=Math.max(maxSpin,60*Math.abs(tilt-last));
    last=tilt;
    const overview=rad*(66+6*T.MathUtils.smoothstep(z,0,3));
    assert(Math.PI/2-b<T.MathUtils.lerp(1.51,overview,T.MathUtils.smoothstep(d,8,33)),where);
    const dx=Math.abs(cam.position.x-delivery(t).x);
    if(dx<1.88)minHeight=Math.min(minHeight,cam.position.z);
    maxElevation=Math.max(maxElevation,cam.position.z);
    for(const {name,bvh} of shore){
      assert(!bvh.intersectsSphere(lens),'Lens clipped '+name+' '+where);
      assert(!bvh.raycastFirst(ray,T.DoubleSide,0,d-.2),'View blocked by '+name+' '+where);
    }
  }
}
console.log('Digital Haven',ratios.length*4,'cameras, minimum eye height over freight',minHeight.toFixed(2),
  'm, max elevation',maxElevation.toFixed(2),'m, peak tilt rate',maxSpin.toFixed(2),'°/s');
assert(minHeight>3.51&&maxSpin<47);

// Rehearse bracket-key changes from the moving dock and the opposite
// arch. In portrait the long orbit used to pass through the signal hut.
function position([x,y,z,r,yaw,tilt]){
  const a=yaw*rad,b=tilt*rad,aim=new T.Vector3(x,y,z);
  const eye=aim.clone().addScaledVector(new T.Vector3(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),r);
  return {aim,eye,a,b,r};
}
const clips=new Set();
for(const aspect of ratios)for(const side of [-1,1]){
  for(let base=0;base<48;base+=base<28?7:.25){
    const gate=(t,d,close)=>position(gateCamera(t,aspect,d,close,angleFor(2,aspect)));
    for(const trip of [position(whaleCamera(base,aspect)),gate(base,-side,false),gate(base,-side,true)]){
      for(let k=1;k<60;k+=2){
        const u=k/60,s=u<.5?4*u*u*u:1-4*(1-u)**3,arc=Math.sin(Math.PI*s);
        const dest=gate(base+u*.989,side,false);
        if(swingAcross(trip,dest)){
          lens.center.lerpVectors(trip.eye,dest.eye,s);
          lens.center.y-=1.56*arc*arc;lens.center.z+=1.82*arc;
        }else{
          const da=dest.a-trip.a,a=trip.a+Math.atan2(Math.sin(da),Math.cos(da))*s;
          const b=T.MathUtils.lerp(trip.b,dest.b,s);
          const r=T.MathUtils.lerp(trip.r,dest.r,s)+arc*trip.aim.distanceTo(dest.aim)*.173;
          lens.center.lerpVectors(trip.aim,dest.aim,s).addScaledVector(new T.Vector3(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),r);
        }
        for(const {name,bvh} of shore){
          if(bvh.intersectsSphere(lens)){
            clips.add([aspect,side,base,k,name,...lens.center.toArray()].join(' '));
            break;
          }
        }
      }
    }
  }
}
assert.equal(clips.size,0,'Gate transitions '+[...clips].slice(0,6).join(' / '));
console.log('Switching between the two portals and from Moby Dock cleared the canal buildings.');
