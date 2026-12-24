// One instanced draw per material from Blender's linked mesh and actions.
// Packed plates remain unlit so that they can be graded after the main pass.
import * as T from 'three';
export function cards(reel,name,material,parent,level=1,layer=1){
  const {p,index}=reel.stage.groups[name];
  const drawing=reel.tracks.filter(ch=>reel.stage.prints[ch.id][0]===name);
  for(const tr of drawing){
    const [,stock,anchor]=reel.stage.prints[tr.id];
    tr.stock=stock;tr.pin=anchor;
  }
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
  g.setIndex(index);
  const attribute=key=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(drawing.length*4),4);
    a.setUsage(T.DynamicDrawUsage);g.setAttribute(key,a);
    return a;
  };
  const place=attribute('place'),look=attribute('look');
  const obj=new T.Mesh(g,material);
  obj.name=name;obj.renderOrder=level;
  obj.layers.set(layer);obj.visible=false;
  obj.frustumCulled=false;parent.add(obj);
  let count=0;
  function emit(x,y,z,style,w,h,alpha,turn){
    place.setXYZW(count,x,y,z,style);
    look.setXYZW(count,w,h,alpha,turn);count++;
  }
  return function show(t,attachment){
    obj.visible=t>=0;if(!obj.visible)return;
    const at=reel.frame(t);count=0;
    for(const track of drawing){
      const v=track.sample(at);
      if(v[9]<.001||Math.abs(v[7]*v[8])<.000006)continue;
      if(attachment)attachment(emit,track,v);
      else emit(v[0],v[1],v[2],track.stock,v[7],v[8],v[9],v[5]===0?0:2*Math.atan2(v[5],v[6]));
    }
    obj.visible=count>0;
    g.instanceCount=count;
    if(count)place.needsUpdate=look.needsUpdate=true;
  };
}
export function screenInk(uniforms,vertex,fragment,add=false){
  return new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,
    blendDst:add?T.OneFactor:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    vertexShader:vertex,fragmentShader:fragment});
}
