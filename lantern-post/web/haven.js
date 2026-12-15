// Looking through a lock is a window projection, not the view from a fixed
// camera. The four extents on the near plane are also the crop of the pass.
import * as T from 'three';
import {visibleWindow,windowFrustum,sizeWindow} from './haven-window.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {languages,manifest,lockTime} from './freight.js';
import {binary} from './kraken.js';
import {cityVertex,cityFragment,thresholdVertex,frameFragment,paneFragment,ferryVertex,ferryFragment} from './haven-light.js';

const V=(...p)=>new T.Vector3(...p),M=()=>new T.Matrix4();
const value=v=>({value:v});
const smooth=T.MathUtils.smoothstep;

export async function readHaven(){
  return new GLTFLoader().parseAsync(await binary('haven'),'');
}

export function lockScore(items){
  return {
    splashes:items.flatMap(o=>o.splashes??[]).sort((a,b)=>a-b),
    receipts:items.filter(o=>o.slot!=null).map(o=>o.accept).sort((a,b)=>a-b)
  };
}

// Reuse the same mesh for the upright model and its reflection. No second
// scene traversal, shadow pass or doubling of the morph target buffers.
function reflected(geometry){
  const draw=new T.InstancedBufferGeometry();
  draw.index=geometry.index;
  draw.attributes={...geometry.attributes};
  draw.morphAttributes=geometry.morphAttributes;
  draw.morphTargetsRelative=geometry.morphTargetsRelative;
  draw.boundingBox=geometry.boundingBox;
  draw.instanceCount=2;
  return draw;
}
function shader(uniforms,vertexShader,fragmentShader,colours=true){
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,vertexColors:colours,
    side:T.DoubleSide,blending:T.NoBlending,forceSinglePass:true});
}

function passengers(world,material,stage){
  const vessel=world.getObjectByName('Moby Dock');
  const members=[];
  const gang=new T.Group();
  gang.matrixAutoUpdate=false;
  stage.add(gang);
  function cast(body,cargo){
    body.traverse(mesh=>{
      if(!mesh.isMesh||mesh.parent.name==='Moby • spray')return;
      const copy=new T.Mesh(reflected(mesh.geometry),material);
      copy.morphTargetInfluences=mesh.morphTargetInfluences;
      copy.frustumCulled=false;
      copy.matrixAutoUpdate=false;
      gang.add(copy);
      members.push({body,mesh,copy,cargo});
    });
  }
  cast(vessel,false);
  const boxes=[]; // The six labels are shuffled on every trip.
  world.traverse(o=>{if(o.name.endsWith(' • intermodal crate'))boxes.push(o)});
  for(const body of boxes)cast(body,true);
  const anchor=V(),inverse=M();
  return function board(active,toHarbor,released){
    gang.visible=active&&vessel.visible&&vessel.scale.x>.002;
    if(!gang.visible)return;
    vessel.updateWorldMatrix(true,true);
    for(const box of boxes)if(box.userData.aboard)box.updateWorldMatrix(true,true);
    // Undo only the hidden cut in the rock. All motion, including the
    // morphing flukes, belongs to the actual Blender take at this instant.
    anchor.setFromMatrixPosition(vessel.matrixWorld);
    const k=1/vessel.scale.x;
    inverse.makeScale(k,k,k).setPosition(anchor.multiplyScalar(1-k));
    gang.matrix.multiplyMatrices(toHarbor,inverse);
    gang.matrixWorldNeedsUpdate=true;
    for(const {body,mesh,copy,cargo} of members){
      copy.visible=(!cargo||(body.userData.aboard&&!released.has(body.name)))&&mesh.visible;
      if(!copy.visible)continue;
      copy.matrix.copy(mesh.matrixWorld);copy.matrixWorldNeedsUpdate=true;
    }
    gang.updateMatrixWorld(true);
  };
}

export function haven(file,{world,names,u,paint,handheld,software}){
  const source=file.scene.children[0];
  const lock=source.children.find(c=>c.userData.landmark==='Locksmith');
  const glass=source.children.find(c=>c.userData.landmark==='Aperture');
  const water=source.children.find(c=>c.userData.landmark==='Lagoon');
  const {east,west,y,spring,rise,width}=lock.userData;
  u.locks.value.set(east,west,y);
  const extent=new T.Vector2(width*2+.04,spring+rise+.022);
  const stage=new T.Scene(),camera=new T.PerspectiveCamera();
  camera.up.set(0,0,1);camera.rotation.x=Math.PI/2;
  source.quaternion.identity();
  source.remove(lock,glass,water);
  stage.add(source);
  const inner={tick:value(0),side:value(1),wire:u.wire,transit:value(0)};
  const city=shader(inner,cityVertex,cityFragment),crossing=shader(inner,ferryVertex,ferryFragment,false);
  // The tiny pilot lights pass between the camera and labels as the
  // parcels bank. Draw their colour last, leaving the underlying ID
  // (or the mirrored water mask) in the alpha channel for picking.
  const light=shader(inner,cityVertex,cityFragment);
  Object.assign(light,{transparent:true,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
  const cull=[],harborFrustum=new T.Frustum(),box=new T.Box3();
  stage.matrixWorldAutoUpdate=false;
  source.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.geometry=reflected(mesh.geometry);
    mesh.material=/^Ion /.test(mesh.userData.landmark)?light:city;
    mesh.frustumCulled=false;
    if(!mesh.children.length)cull.push(mesh);
  });
  function clipHarbor(){
    // A single draw may have both upright and reflected triangles. Test
    // each half independently. Never hide an animated child just because
    // the parent's own mesh falls outside this asymmetric frustum.
    harborFrustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const mesh of cull){
      if(mesh.userData.parked){mesh.visible=false;continue}
      const geo=mesh.geometry;
      box.copy(geo.boundingBox).applyMatrix4(mesh.matrixWorld);
      if(box.max.z<0){mesh.visible=false;continue}
      const above=harborFrustum.intersectsBox(box);
      const top=box.max.z;
      box.max.z=-Math.max(box.min.z,0);box.min.z=-top;
      const below=harborFrustum.intersectsBox(box);
      mesh.visible=above||below;
      geo.instanceCount=below?2:1;
    }
  }
  const parcels=[],cargo=[],motors=[],released=new Set();
  for(const child of source.children){
    if(/^(Ion|Receipt) /.test(child.userData.landmark))motors.push(child);
    const {slot,language}=child.userData;
    if(slot==null)continue;
    parcels[slot]=child;
    cargo[languages.indexOf(language)]=child.geometry;
    // Keep the hover ID on the customer's box, even after disembarking.
    const attribute=child.geometry.attributes._lamp;
    for(let i=0;i<attribute.count;i++)attribute.setZ(i,names.indexOf(language)/255.);
  }
  // Send the Blender marks, in the swimmer's clock, to the acoustic pass.
  world.userData.haven=lockScore(source.children.map(o=>o.userData));
  let manifestNumber=null,assignment;
  function transfer(boat,side){
    const lap=boat.lap;
    const trip=boat.freight.trip-(lap>=lockTime?1:0);
    if(trip!==manifestNumber){
      manifestNumber=trip;
      assignment=manifest(trip);
      parcels.forEach((box,i)=>{box.geometry=cargo[assignment[i]]});
    }
    released.clear();
    for(const box of parcels){
      const {collect,accept,slot}=box.userData;
      box.userData.parked=side<0||lap<collect||lap>=accept;
      if(!box.userData.parked)released.add(languages[assignment[slot]]+' • intermodal crate');
    }
    for(const trail of motors)trail.userData.parked=side<0||trail.scale.x<=.004;
  }
  const mixer=new T.AnimationMixer(source);
  const clip=mixer.clipAction(file.animations[0]);
  clip.play();
  const board=passengers(world,crossing,stage);
  const makeGate=side=>{
    const x=side>0?east:west;
    const root=new T.Group();
    root.name=side>0?'Outbound arch':'Homeward arch';
    root.position.set(x,y,0);root.rotation.z=-side*Math.PI/2;root.updateMatrix();
    const toHarbor=root.matrix.clone().invert();
    const id=names.push(side===1?'Digital Haven':'Return gate')-1;
    const view=new T.WebGLRenderTarget(2,2,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    const uniforms={tick:inner.tick,wire:u.wire,side:value(side),visitor:value(V()),view:value(view.texture),extent:value(extent),crop:value(new T.Vector4()),
      tag:value(id),dusk:u.dusk,windowLight:u.windowLight,arrive:value(0),transit:value(0),shipY:value(0)};
    const bezel=lock.clone(),pane=glass.clone();
    bezel.material=shader(uniforms,thresholdVertex,frameFragment);
    pane.material=shader(uniforms,thresholdVertex,paneFragment);
    pane.material.side=T.FrontSide;
    root.add(bezel,pane);
    world.add(root);
    const bounds=new T.Box3(V(x-.04,y-width-.01,-extent.y),V(x+.04,y+width+.01,extent.y));
    return {root,toHarbor,x,side,view,uniforms,id,bounds,bezel,pane,idle:0};
  };
  const gates=[makeGate(1),makeGate(-1)];
  const screen=new T.Frustum(),proj=M(),point=V(),dir=V();
  const limit=software?896:handheld?2112:5632,budget=software?720000:handheld?2688000:8784000;
  let updated=-1;
  function render(renderer,eye,boat){
    const now=u.time.value;
    screen.setFromProjectionMatrix(proj.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
    eye.getWorldDirection(dir);
    inner.tick.value=now;
    light.wireframe=city.wireframe=crossing.wireframe=paint.wireframe;
    for(const gate of gates){
      const {toHarbor,x,side,view,uniforms,bounds,bezel,pane}=gate;
      const visitor=uniforms.visitor.value.copy(eye.position).applyMatrix4(toHarbor);
      const d=-visitor.y;
      const ship=(boat.x-x)*side;
      const effect=1.-smooth(Math.abs(ship),1.7,5.87);
      uniforms.shipY.value=ship;
      uniforms.arrive.value=effect;
      uniforms.transit.value=boat.hidden;
      bezel.material.wireframe=paint.wireframe;
      const crop=uniforms.crop.value;
      pane.visible=d>.018&&screen.intersectsBox(bounds)&&visibleWindow(screen,side,x,y,extent,crop);
      if(!pane.visible){
        if(++gate.idle===90&&view.width*view.height>524288)view.setSize(2,2);
        continue;
      }
      gate.idle=0;
      const middleY=y-side*(crop.x+.5*crop.z),middleZ=crop.y+.5*crop.w;
      const depth=point.set(x,middleY,middleZ).sub(eye.position).dot(dir);
      const pixels=u.size.value.y/(u.frustum.value*Math.max(.22,depth));
      sizeWindow(view,crop,pixels,Math.min(limit,renderer.capabilities.maxTextureSize),budget);
      if(updated!==boat.lap){
        mixer.setTime(boat.lap);updated=boat.lap;source.updateMatrixWorld(true);
      }
      windowFrustum(camera,visitor,crop);
      if(gate.projectPilot?.(renderer,camera,view,ship))continue;
      inner.side.value=side;inner.transit.value=boat.hidden;
      transfer(boat,side);
      clipHarbor();
      board(ship>-3.7&&ship<6.27,toHarbor,released);
      renderer.setRenderTarget(view);renderer.setClearColor(0x3c4282,0);
      renderer.render(stage,camera);
    }
  }
  return {render,gates};
}
