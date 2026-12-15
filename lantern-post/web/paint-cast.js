import * as T from 'three';

const byte=v=>Math.round(255*(v<.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055));

// The exchange file has standard linear vertex colours and four custom
// bytes per point. Bind it to the town's light, ID and reflection passes.
export function prepare(scene,names,paint){
  const tags=scene.children[0].userData.tags;
  const map=tags.map((name,i)=>{
    if(!i)return 0;
    const j=names.indexOf(name);
    return j>=0?j:names.push(name)-1;
  });
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,{color,_surface:style}=g.attributes;
    const rgb=new Uint8Array(color.count*3);
    const lut=new Map();
    for(let i=0;i<color.count;i++){
      const x=i*4;
      for(let k=0;k<3;k++){
        const c=color.array[x+k];
        if(!lut.has(c))lut.set(c,byte(c/65535));
        rgb[i*3+k]=lut.get(c);
      }
      style.array[x+1]=map[style.array[x+1]];
    }
    g.setAttribute('pigment',new T.BufferAttribute(rgb,3,true));
    g.setAttribute('properties',style);
    g.deleteAttribute('_surface');g.deleteAttribute('color');
    g.computeBoundingSphere();
    o.material=paint;
  });
}
