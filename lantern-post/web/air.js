import {cards,screenInk} from './cards.js';

// Steam, lantern blooms and fireflies are Blender prints. Only their optical
// density and the foreshortening of the reflected pass depend on the viewer.
export function atmosphere(world,rigs,u,cam,reel,actors){
  cam.layers.enable(1);
  for(const {o,node} of rigs)if(o.anim[0]==='plume'){
    for(const child of node.children)child.visible=false;
  }
  const prints=[];
  const vertex=`
    uniform float mirror,frustum,dusk,wire,windowLight;
    uniform vec2 size;
    attribute vec4 place,look;
    varying float k,a;
    varying vec2 local;
    void main(){
      vec4 center=modelViewMatrix*vec4(place.xyz,1.);
      float maxSize=384.*frustum*max(.4,-center.z)/size.y;
      center.xy+=position.xy*min(vec2(maxSize),look.xy*(mirror<0.?.48:1.));
      gl_Position=projectionMatrix*center;
      local=position.xy*vec2(2.,-2.);
      k=place.w;a=look.z*(1.-wire);
      #ifdef FIREFLY
        a*=.124+1.19*smoothstep(.16,.92,dusk);
      #endif
      #ifdef LAMP
        a*=windowLight*(.102+.238*dusk);
      #endif
    }`;
  const fragment=`
    varying vec2 local;
        varying float k,a;
        uniform float dusk,time;
        void main(){
          vec2 q=local;
          float d=dot(q,q);
          #ifdef VAPOUR
            d+=.088*sin(q.x*6.823+k+time*.785398)*sin(q.y*5.46+k);
            float v=(1.-smoothstep(.032,.897,d));
            vec3 c=mix(vec3(1.,.96,.869),vec3(.677,.71,.81),dusk);
            gl_FragColor=vec4(c*(.978+.058*q.y),a*v*v);
          #else
            #ifdef FIREFLY
              gl_FragColor=vec4(1.,.809,.322,a*(.278*exp(-5.41*d)+1.466*exp(-126.*d)));
            #else
              gl_FragColor=vec4(1.,.518,.129,a*(.275*exp(-4.48*d)+.731*exp(-15.*d)));
            #endif
          #endif
        }`;
  for(const [name,kind] of [['Steam','VAPOUR'],['Motes','FIREFLY'],['Glow','LAMP']]){
    const add=name!=='Steam';
    const mat=screenInk(u,vertex,fragment,add);
    mat.defines={[kind]:1};
    prints.push(cards(reel,name,mat,world,add?3:2));
  }
  function atSource(emit,track,v){
    for(let node=actors[track.pin];node;node=node.parent)if(!node.visible)return;
    emit(v[0],v[1],v[2],track.stock,v[7],v[8],v[9],0);
  }
  return t=>{
    const tick=t-48*Math.floor(t/48);
    prints[0](tick,atSource);prints[1](tick);prints[2](tick);
  };
}
