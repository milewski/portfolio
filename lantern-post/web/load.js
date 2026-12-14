import * as T from 'three';

export async function loadWorld(paint,source='baggage'){
  const blob=document.getElementById(source);
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(blob.textContent):Uint8Array.from(atob(blob.textContent),c=>c.charCodeAt(0));blob.remove();
  const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const len=new Uint32Array(data,0,1)[0],start=(len+7)&~3;
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,len)));
  const world=new T.Group(),rigs=[],objects=[];
  const v=new DataView(data);
  for(const o of doc.nodes){
    const node=new T.Group();
    node.name=o.name;node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
    (objects[o.parent]||world).add(node);
    objects.push(node);
    if(o.switches)node.userData.switches=o.switches;
    if(o.anim?.[0]==='wisp'||o.name==='UltraGear • saved page'||o.anim?.[0]==='cursor')continue;
    if(o.anim)rigs.push({o,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
    if(o.count){
      const pos=new Float32Array(o.count*3),norm=new Int8Array(o.count*3),rgb=new Uint8Array(o.count*3),misc=new Uint8Array(o.count*4);
      let k=start+o.offset;
      for(let i=0;i<o.count;i++,k+=16){
        for(let j=0;j<3;j++){
          pos[i*3+j]=v.getInt16(k+j*2,true)*o.span/32760;
          norm[i*3+j]=v.getInt8(k+j+6);
          rgb[i*3+j]=v.getUint8(k+j+9);
        }
        for(let j=0;j<4;j++)misc[i*4+j]=v.getUint8(k+j+12);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(pos,3));
      g.setAttribute('normal',new T.BufferAttribute(norm,3,true));
      g.setAttribute('pigment',new T.BufferAttribute(rgb,3,true));
      g.setAttribute('properties',new T.BufferAttribute(misc,4));
      g.setIndex(new T.BufferAttribute(new Uint32Array(data,k,o.length),1));
      if(o.targets){
        g.morphTargetsRelative=true;
        const target=part=>o.targets.map((name,i)=>{
          const offset=start+o.morphOffset+(2*i+part)*o.count*12;
          const attr=new T.BufferAttribute(new Float32Array(data,offset,3*o.count),3);
          attr.name=name;return attr;
        });
        g.morphAttributes.position=target(0);
        g.morphAttributes.normal=target(1);
      }
      g.computeBoundingSphere();
      const mesh=new T.Mesh(g,paint);
      mesh.frustumCulled=!(o.anim&&o.anim[0]==='plume');
      if(o.targets)node.weights=mesh.morphTargetInfluences;
      node.add(mesh);
    }
  }
  return {world,rigs,names:doc.techs,points:doc.points,objects,layout:doc.nodes};
}
