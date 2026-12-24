// Geometry and timing checks for the city in the locks. No GPU required.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OBB} from 'three/addons/math/OBB.js';
import {MeshBVH} from 'three-mesh-bvh';
import validator from 'gltf-validator';
import {visibleWindow,windowFrustum,sizeWindow} from './haven-window.js';
import {angleFor} from './lens.js';
import {delivery} from './route.js';
import {languages,placeCargo} from './freight.js';

const file=fs.readFileSync(new URL('../digital-haven.glb',import.meta.url));
const report=await validator.validateBytes(new Uint8Array(file));
assert.equal(report.issues.numErrors+report.issues.numWarnings,0);
const gltf=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
const source=gltf.scene.children[0],objects=source.children;
source.quaternion.identity();
const mixer=new T.AnimationMixer(source);
mixer.clipAction(gltf.animations[0]).play();
const landmark=name=>objects.find(o=>o.userData.landmark===name);
const {east,west,y:canal}=landmark('Locksmith').userData;
const crates=objects.filter(o=>o.userData.slot!=null);
const buildings=[];
source.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {layer,landmark:name}=mesh.userData;
  if(layer==='03 • Ferry'||['Astronomical twilight','Lagoon','Aperture','Locksmith'].includes(name))return;
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  buildings.push({mesh,bvh:new MeshBVH(mesh.geometry),inv:new T.Matrix4(),bounds:new T.Box3()});
});
assert.equal(crates.length,6);
const vessel=new T.Group();
const gate=new T.Matrix4().makeRotationZ(Math.PI/2).setPosition(canal,-east,0);
let error=0,angular=0;
for(const box of crates){
  const {language,collect,slot}=box.userData;
  const boat=delivery(collect);
  assert.equal(boat.freight.order[slot],languages.indexOf(language));
  placeCargo(vessel,languages.indexOf(language),boat);
  vessel.updateMatrix();
  vessel.matrix.premultiply(gate);
  mixer.setTime(collect);
  const q=new T.Quaternion().setFromRotationMatrix(vessel.matrix);
  error=Math.max(error,box.position.distanceTo(new T.Vector3().setFromMatrixPosition(vessel.matrix)));
  angular=Math.max(angular,box.quaternion.clone().normalize().angleTo(q));
}
console.log('Transfer across 6 sockets, maximum error (m/rad)',error,angular);

function oriented(mesh){
  const b=mesh.geometry.boundingBox;
  const obb=new OBB().fromBox3(b).applyMatrix4(mesh.matrixWorld);
  b.getCenter(obb.center).applyMatrix4(mesh.matrixWorld);
  // The stacked boxes share a face at release. Allow for the half-step
  // error in the village's 16-bit position channels (0.3 mm in metres).
  obb.halfSize.multiplyScalar(.9987);
  return obb;
}
const contacts=new Map();
function record(names,t){
  const label=names.join(' / ');
  if(!contacts.has(label))contacts.set(label,[t,t]);
  contacts.get(label)[1]=t;
}
const hz=120;
for(let i=38.8*hz;i<=42.5*hz;i++){
  const t=i/hz;
  mixer.setTime(t);source.updateMatrixWorld();
  const moving=crates.filter(o=>t>=o.userData.collect&&t<o.userData.accept);
  for(const {mesh,inv,bounds} of buildings){
    inv.copy(mesh.matrixWorld).invert();
    bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  }
  for(let j=0;j<moving.length;j++){
    const box=moving[j],{slot}=box.userData;
    const shape=box.geometry.boundingBox;
    const obb=oriented(box);
    const bounds=shape.clone().applyMatrix4(box.matrixWorld);
    for(const other of moving.slice(0,j)){
      const obb2=oriented(other);
      if(obb.intersectsOBB(obb2))record([slot,other.userData.slot],t);
    }
    for(const b of buildings){
      if(!b.bounds.intersectsBox(bounds))continue;
      if(b.bvh.intersectsBox(shape,b.inv.clone().multiply(box.matrixWorld)))record([slot,b.mesh.name],t);
    }
  }
}
assert(error<.0006&&angular<.0004);
assert.equal(contacts.size,0,JSON.stringify([...contacts]));
console.log('All six deliveries clear the other parcels, station and gyroscope at',hz,'Hz');

// A point on the glass and every point farther along the same ray must
// give the same texel. Test the whole rectangle, including reflected rays,
// very oblique views and crops for which no corner is on screen.
const meta=landmark('Locksmith').userData;
const extent=new T.Vector2(meta.width*2+.04,meta.spring+meta.rise+.022);
const camera=new T.PerspectiveCamera(41,1,.052,200),portal=new T.PerspectiveCamera();
camera.up.set(0,0,1);portal.up.set(0,0,1);portal.rotation.x=Math.PI/2;
const crop=new T.Vector4(),frustum=new T.Frustum(),pv=new T.Matrix4();
const pin=new T.Vector3(),ray=new T.Vector3(),visitor=new T.Vector3();
const canvas={width:2,height:2,setSize(w,h){this.width=w;this.height=h}};
let count=0,largest=0,mismatch=0;
for(const aspect of [320/844,390/844,.725,1,1.5,16/9,3440/1440,5120/1440]){
  for(const side of [-1,1])for(const angle of [-81,-49,-11,0,21,58,75]){
    const x=side>0?east:west,a=angle*Math.PI/180;
    for(const zoom of [.82,1.43,2.61,4.35,8.12,15.4,24.7])for(const b of [.073,.266,.721,1.27]){
      const aimZ=angle<0?.879:2.11;
      visitor.set(zoom*Math.cos(b)*Math.sin(a),-zoom*Math.cos(b)*Math.cos(a),aimZ+zoom*Math.sin(b));
      camera.position.set(x+side*visitor.y,canal-side*visitor.x,visitor.z);
      camera.aspect=aspect;camera.fov=angleFor(zoom,aspect);
      camera.lookAt(x,canal,aimZ);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      assert(visibleWindow(frustum,side,x,canal,extent,crop));
      assert(crop.z>0&&crop.w>0);
      sizeWindow(canvas,crop,1440/(zoom*Math.tan(camera.fov*Math.PI/360)*2),5632,8784000);
      assert(canvas.width>=128&&canvas.height>=128&&canvas.width<=5632&&canvas.height<=5632);
      largest=Math.max(largest,canvas.width*canvas.height);
      windowFrustum(portal,visitor,crop);
      for(let i=0;i<=18;i++)for(let j=-18;j<=18;j++){
        const px=(i/18-.5)*extent.x,pz=extent.y*j/18;
        pin.set(x,canal-side*px,pz).applyMatrix4(pv);
        if(Math.max(Math.abs(pin.x),Math.abs(pin.y),Math.abs(pin.z))>1)continue;
        const u=(px-crop.x)/crop.z,v=(Math.abs(pz)-crop.y)/crop.w;
        assert(u>=-1e-8&&u<=1+1e-8&&v>=-1e-8&&v<=1+1e-8,'A visible point was cropped');
        ray.set(px,0,Math.abs(pz)).sub(visitor).multiplyScalar(2.36).add(visitor).project(portal);
        mismatch=Math.max(mismatch,Math.abs(.5+.5*ray.x-u),Math.abs(.5+.5*ray.y-v));
        count++;
      }
    }
  }
}
console.log('Portal projection',count,'rays, maximum UV error',mismatch,'peak texture',largest,'pixels');
assert(count>100000&&mismatch<1e-9&&largest<=8784000*1.165);
