// Permanent geometry shared by the swept-body test and the tracking camera.
// Include the post office arch above the floor plan and the signal desk.
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {promenade} from './promenade.js';
import {delivery} from './route.js';
import {grid} from './walk-space.js';
const read=name=>readFileSync(new URL('../'+name,import.meta.url));
export function structures(nodes,world,line,add){
  const bytes=read('studies/mesh.dat'),objects=[];
  const actors=[...line.riders,...line.pedestrians];
  for(const [id,o] of nodes.entries()){
    if(o.anim||o.name==='Whitewater'||o.parent>=0&&!objects[o.parent])continue;
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(...o.r,'ZYX')).setPosition(...o.p);
    if(o.parent>=0)matrix.premultiply(objects[o.parent]);
    objects[id]=matrix;
    if(!o.count)continue;
    const g=new T.BufferGeometry(),pos=new Float32Array(o.count*3);
    let offset=o.offset;
    for(let j=0;j<o.count;j++,offset+=16){
      for(let k=0;k<3;k++)pos[j*3+k]=bytes.readInt16LE(offset+2*k)*o.span/32760;
    }
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,bytes.byteOffset+offset,o.length),1));
    add(o.name,g,matrix);
  }
  line.tick(0,-1,16/9,delivery(0));world.updateMatrixWorld();
  line.scene.traverseVisible(o=>{
    if(!o.isMesh||actors.some(a=>a.getObjectById(o.id)))return;
    let owner=o;
    while(!owner.userData.name&&owner.parent)owner=owner.parent;
    add(owner.userData.name,o.geometry,o.matrixWorld);
  });
}

// Even the reverse of a hanging sign can block a tracking shot. Record
// the first five decimetres of clearance. Empty space compresses to runs.
export async function survey(){
  const glb=await new GLTFLoader().parseAsync(Uint8Array.from(read('promenade.glb')).buffer,'');
  const world=new T.Group(),line=promenade(glb,{world,names:[''],paint:new T.MeshBasicMaterial()});
  const {nodes}=JSON.parse(read('studies/mesh.json'));
  const {x0,y0,z0,nx,ny,nz,unit}=grid,slab=nx*ny;
  const field=new Uint8Array(slab*nz).fill(5);
  const expand=new T.Matrix4().makeScale(unit,unit,unit).setPosition(-x0*unit,-y0*unit,-z0*unit);
  const bound=new T.Box3(),box=new T.Box3(),tri=new T.Triangle();
  const matrix=new T.Matrix4();
  const {min,max,floor}=Math;
  structures(nodes,world,line,(name,geometry,m)=>{
    if(name==='River'||name==='Whitewater')return;
    matrix.multiplyMatrices(expand,m);
    const {position}=geometry.attributes;
    const index=geometry.index?.array,n=index?index.length:position.count;
    for(let j=0;j<n;j+=3){
      tri.a.fromBufferAttribute(position,index?index[j]:j).applyMatrix4(matrix);
      tri.b.fromBufferAttribute(position,index?index[j+1]:j+1).applyMatrix4(matrix);
      tri.c.fromBufferAttribute(position,index?index[j+2]:j+2).applyMatrix4(matrix);
      bound.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
      const ax=max(0,floor(bound.min.x)),ay=max(0,floor(bound.min.y)),az=max(0,floor(bound.min.z));
      const bx=min(nx-1,floor(bound.max.x)),by=min(ny-1,floor(bound.max.y)),bz=min(nz-1,floor(bound.max.z));
      if(ax>bx||ay>by||az>bz)continue;
      for(let z=az;z<=bz;z++)for(let y=ay;y<=by;y++){
        let k=z*slab+y*nx+ax;
        for(let x=ax;x<=bx;x++,k++){
          if(!field[k])continue;
          box.min.set(x,y,z);box.max.set(x+1,y+1,z+1);
          if(box.intersectsTriangle(tri))field[k]=0;
        }
      }
    }
  });
  // Separable L1 distance transform. The lens leaves room at diagonals
  // for the corners of its near plane.
  for(const [stride,size] of [[1,nx],[nx,ny],[slab,nz]]){
    const period=stride*size;
    for(let j=0;j<field.length;j+=period){
      for(let i=j+stride;i<j+period;i++)field[i]=min(field[i],1+field[i-stride]);
      for(let i=j+period-stride-1;i>=j;i--)field[i]=min(field[i],1+field[i+stride]);
    }
  }
  return field;
}
