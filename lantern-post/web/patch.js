import * as T from 'three';
import {acting} from './reel.js';
import {cards} from './cards.js';

// Decode the evaluated bevels, split normals and point-domain Paint from
// Blender. Six stars share one geometry. The vanes inherit the envelope pivot.
function emboss([attrs,indices]){
  const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const a=bytes(attrs),n=a.length/12,view=new DataView(a.buffer);
  const pos=new Float32Array(3*n),normal=new Int8Array(3*n),ink=new Uint8Array(3*n);
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const k=i*12;
    pos[i*3+j]=view.getInt16(k+2*j,true)*.0001;
    normal[i*3+j]=view.getInt8(k+6+j);
    ink[i*3+j]=a[k+9+j];
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(pos,3));
  mesh.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  mesh.setAttribute('ink',new T.BufferAttribute(ink,3,true));
  mesh.setIndex(new T.BufferAttribute(new Uint16Array(bytes(indices).buffer),1));
  return mesh;
}

function shadow({p,index},w,h){
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{amp:{value:1}},
    vertexShader:`
      varying vec2 at;
      void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec2 at;
      uniform float amp;
      void main(){
        float r=length(max(vec2(0.),abs(at-.5)-vec2(.203,.034))*vec2(1.65,1.));
        float f=1.-smoothstep(.131,.412,r);
        gl_FragColor=vec4(.082,.024,.101,amp*f*.667);
      }
    `});
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,y])=>[x*w,y*h,0]),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(([x,y])=>[x+.5,y+.5]),2));
  geo.setIndex(index);
  return new T.Mesh(geo,material);
}



function glints(scene,reel){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 place,look;
      varying vec2 v;
      varying vec4 col;
      varying float kind;
      void main(){
        v=position.xy*2.;
        float w=cos(look.w),h=sin(look.w);
        vec2 p=mat2(w,h,-h,w)*(position.xy*look.xy);
        kind=mod(place.w,3.);
        col=vec4(place.w<3.?vec3(1.,.601,.071):place.w<6.?vec3(1.,.822,.581):vec3(1.,.657,.139),look.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(place.xyz+vec3(p,0.),1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      varying vec4 col;
      varying float kind;
      void main(){
        vec2 p=abs(v);
        float f=length(v);
        if(kind>.5)f=p.x+p.y+3.*p.x*p.y;
        if(kind>1.5)f=p.x+p.y*(.985-.417*v.x);
        float mask=1.-smoothstep(.704,1.,f);
        vec3 ink=mix(col.rgb,vec3(1.,.994,.878),.88*(1.-smoothstep(.251,.773,f)));
        gl_FragColor=vec4(ink,col.a*mask);
      }
    `});

  const pass=cards(reel,'Spark',mat,scene,6,0);
  let fit=1;
  function align(emit,track,v){
    emit(track.stock<3?v[0]*fit:v[0],v[1],v[2],track.stock,v[7],v[8],v[9],2*Math.atan2(v[5],v[6]));
  }
  return (t,wide)=>{fit=wide;pass(t,align)};
}

export function dispatchPatch(scene,reel,confetti){
  const material=new T.ShaderMaterial({
    vertexShader:`
      attribute vec3 ink;
      varying vec3 N,C,site;
      void main(){
        C=ink;N=normalMatrix*normal;site=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 C,N,site;
      void main(){
        vec3 n=normalize(N);
        float a=max(0.,dot(n,normalize(vec3(-.445,.719,.68))));
        float b=max(0.,dot(n,normalize(vec3(.781,.447,-.43))));
        float s=pow(max(0.,dot(n,normalize(vec3(-.23,.393,.89)))),25.);
        float edge=pow(1.-abs(n.z),3.);
        vec3 light=C*(vec3(.65,.516,.591)+a*vec3(.677,.704,.58)+.117*n.y)
          +b*vec3(.296,.097,.061)+s*vec3(.199,.147,.071);
        vec3 grain=fract(vec3(site.xyx)*163.4);
        float speck=fract(dot(grain,grain.zxy+21.331))-.5;
        gl_FragColor=vec4(light*(1.-edge*.328)+.033*speck,1.);
      }`
  });

  const {names,assets}=reel.stage,parts=[],loaded=new Map(),roles={};
  for(const [name,key,parent,role] of names){
    if(!loaded.has(key))loaded.set(key,emboss(assets[key]));
    const obj=new T.Mesh(loaded.get(key),material);
    obj.name=name;obj.renderOrder=3;
    (parts[parent]||scene).add(obj);
    parts.push(obj);roles[role]=obj;
  }
  const play=acting(reel,parts);
  const sparks=glints(scene,confetti);
  const stock=confetti.stage.groups.Spark;
  const shadows=[
    [roles.letter,shadow(stock,3.746,2.711),.64,.209],
    [roles.patch,shadow(stock,6.524,3.462),.887,.115],
    [roles.seal,shadow(stock,1.994,2.077),.837,.115]
  ];
  for(const [,shade,alpha] of shadows){
    scene.add(shade);shade.material.uniforms.amp.value=alpha;
  }
  return ({t},frame)=>{
    play(t);
    const fit=1-(1-Math.min(1,frame.x*.413/6.544))*(1-T.MathUtils.smoothstep(t,13.76,14.465));
    roles.letter.position.x*=fit;
    for(const item of parts)item.visible=item.scale.x>.001;
    for(const [item,shade,,drop] of shadows){
      shade.visible=item.visible;
      if(!shade.visible)continue;
      shade.position.copy(item.position);
      shade.position.x+=.031;shade.position.y-=drop;shade.position.z-=.491;
      shade.rotation.z=item.rotation.z;shade.scale.copy(item.scale);
    }
    sparks(t,fit);
  };
}
