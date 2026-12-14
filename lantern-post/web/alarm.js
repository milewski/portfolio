import * as T from 'three';
import {cards,screenInk} from './cards.js';

// The sign on each pin follows the actor to the appropriate bank. Ink
// width remains sharp at any viewing distance and respects scene depth.
export function alarm(world,u,actors,reel){
  const material=screenInk(u,`
    uniform vec2 size;
    uniform float frustum,mirror;
    attribute vec4 place,look;
    varying vec4 key;
    varying float radius;
    varying vec2 local;
    void main(){
      key=vec4(place.w,look.x,look.w,look.z);
      vec4 q=modelViewMatrix*vec4(place.xyz,1.);
      float inv=max(.01,frustum*(-q.z))/size.y;
      radius=clamp(look.x/inv,2.,215.);
      q.xy+=position.xy*radius*inv;
      gl_Position=projectionMatrix*q;
      local=position.xy*2.;
      if(mirror<0.)key.w=0.;
    }`,`
    varying vec2 local;
    varying vec4 key;varying float radius;
    float capsule(vec2 a,vec2 b,vec2 p){
      vec2 u=p-a,v=b-a;
      return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));
    }
    void main(){
      vec2 p=local;
      float a=key.z;
      p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float aa=2.1/radius;
      float kind=key.x;
      float d=1.;vec3 ink=vec3(.148,.082,.156),color=vec3(1.);
      float opacity=key.w,w=.087;
      if(kind<.5){
        float width=.364+.182*p.y;
        d=length(vec2(p.x/width,p.y/.737))-.976;
        color=mix(vec3(.337,.823,.99),vec3(.877,.993,1.),.47+.55*p.y);
        color+=vec3(.317,.177,.11)*(1.-smoothstep(.01,.116,length(p-vec2(-.177,.286))));
        w=.196;
      }else if(kind<1.5){
        d=min(capsule(vec2(.0,.652),vec2(0.,-.107),p)-.156-.108*p.y,length(p-vec2(.0,-.544))-.18);
        color=mix(vec3(1.,.53,.104),vec3(1.,.978,.678),.45+.495*p.y);
        w=.083;
      }else if(kind<2.5){
        d=min(capsule(vec2(-.026,.259),vec2(-.091,.792),p)-.088,
          min(capsule(vec2(-.295,.051),vec2(-.662,.443),p)-.071,capsule(vec2(.24,.116),vec2(.585,.541),p)-.071));
        color=vec3(1.,.812,.228);w=.057;
      }else if(kind<3.5){
        d=length(p)-.77;
        color=vec3(1.,.911,.726);w=0.;aa+=.187;opacity*=.684;ink=color;
      }else{
        d=min(capsule(vec2(-.754,.218),vec2(.331,.218),p),capsule(vec2(-.377,-.098),vec2(.828,-.098),p))-.043;
        color=vec3(.988,.937,.822);ink=color;w=0.;
      }
      vec3 c=mix(color,ink,smoothstep(-aa,aa,d));
      float alpha=opacity*(1.-smoothstep(w-aa*.5,w+aa*.5,d));
      if(alpha<.01)discard;
      gl_FragColor=vec4(c,alpha);
    }`);
  const draw=cards(reel,'Alarm',material,world,5);
  const pos=new T.Vector3();
  function pin(emit,track,v){
    const node=actors[track.pin];
    if(!node.visible)return;
    node.getWorldPosition(pos);
    const side=track.stock<3&&pos.x<0?-1:1;
    emit(pos.x+side*v[0],pos.y+v[1],pos.z+v[2],track.stock,v[7],v[8],v[9],2*side*Math.atan2(v[5],v[6]));
  }
  return t=>draw(t>2.637&&t<18.893?t:-1,pin);
}
