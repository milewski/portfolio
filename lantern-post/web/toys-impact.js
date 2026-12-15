// Splashdown is an independent clock: pressing Esc after contact releases
// the camera but the lake keeps filling, even while the player walks away.
import * as T from 'three';
import {lakeLevel} from './low-water.js';
const {sin,cos,PI,min,max}=Math;
const {smoothstep:ease,lerp:mix,clamp}=T.MathUtils;
const V=(...v)=>new T.Vector3(...v);
const fall=4.997,entry=-2.792,water=V(0,-9.4,0);
const zAxis=V(0,0,1);
const heading=V(.096,-.247,-1).normalize();

export function splashdown(room,globe){
  const l=room.links,sample=room.sample;
  const wake={x:water.x,y:water.y,age:0,drain:0};
  // Keep a separate spent stage while the visitor starts another ride.
  // The prototype is the authored upper-stage mesh and shares its GPU data.
  const spent=l.Orbiter.clone(true);
  spent.name='Skylark • lake recovery';
  spent.traverse(o=>{if(o.userData.part==='CruiseEngine')o.visible=false});
  spent.visible=false;
  l.Skylark.parent.add(spent);
  const wakeAt=V(),turn=new T.Quaternion(),look=V(),from=V();
  const flare=l.Plasma.clone(true),stream=[];
  l.Plasma.traverse(o=>{if(o.isMesh)stream.push(o)});
  let k=0;
  flare.traverse(o=>{if(o.isMesh)o.material=globe.finish});
  flare.visible=false;
  globe.ship.add(flare);
  flare.position.set(0,0,-.175);
  const flames=[];
  flare.traverse(o=>{if(o.isMesh)flames.push([o,stream[k++]])});
  let running=false,startHeight=0,active=false,initialView=0;
  function start(view){
    if(running)return;
    wake.age=-fall;wake.drain=0;running=active=true;
    startHeight=globe.height;
    initialView=view;
  }
  function leave(){
    active=false;
    flare.visible=false;
    l.Plasma.visible=l.Splash.visible=false;
    if(wake.age<0)running=false;
  }
  function tick(dt){
    if(!running)return;
    wake.age+=dt;
    const t=wake.age;
    wake.drain=ease(t,.2,2.3)-ease(t,8,21);
    if(t>21.25)running=false;
    if(t<entry){
      const u=ease(t,-fall,entry);
      globe.tick(dt,{turn:0,forward:1,lift:0});
      globe.ship.position.addScaledVector(globe.ship.position.clone().normalize(),-u*(startHeight-1.02));
      globe.ship.rotateX(-u*.875);
      globe.ship.rotateZ(.471*u);
    }
  }
  function scene(){
    spent.visible=false;
    if(!running)return;
    const t=wake.age;
    if(t<.095)sample('burn',(fall+t)%2);
    if(t<entry){
      const heat=ease(t,-fall+.14,entry-.334);
      for(const [a,b] of flames){
        a.quaternion.copy(b.quaternion);a.scale.copy(b.scale);
      }
      flare.visible=true;
      flare.scale.setScalar(.102+.988*heat);
      return;
    }
    flare.visible=false;
    if(t<19.82){
      // The nose tip touches the surface at exactly t = 0.
      const out=spent;
      out.visible=true;l.Plasma.visible=t<.112;
      out.quaternion.setFromUnitVectors(zAxis,heading);
      const dip=clamp(t,0,.679);
      out.quaternion.multiply(turn.setFromAxisAngle(zAxis,.73+min(t,.679)*2.04));
      // A spent little silver nose stays planted in the sand while the
      // lake is exposed. Hide it again only after the surface covers it.
      const depth=t<0?5.12*t-1.231*t*t:(2.64336+.084)*(1-(1-dip/.679)**1.49)/-heading.z;
      wakeAt.copy(water).addScaledVector(heading,-.852+depth);
      if(t>0){
        wakeAt.x-=heading.x*depth;
        wakeAt.y-=heading.y*depth;
      }
      out.position.copy(wakeAt).addScaledVector(heading,.501);
      l.Plasma.position.copy(out.position);
      l.Plasma.quaternion.copy(out.quaternion);
      const s=1+.144*sin(t*19.34);
      l.Plasma.scale.set(s,s,1.02+1.889*ease(t,entry,-.065));
    }
    if(t>=0&&t<2.44){
      l.Splash.visible=true;
      l.Splash.position.copy(water);
      const settle=ease(t,1.47,2.428),spread=1-.752*ease(t,1.55,2.44);
      l.Splash.scale.set(1.28*spread,1.18*spread,1.134*(1-.999*settle));
      l.Splash.position.z=lakeLevel(wake)-.531*settle;
      sample('break',min(2,t*.792));
      sample('wash',min(2,t*.537));
    }
  }
  function camera(eye,aim,aspect){
    let t=wake.age;
    if(t<entry){
      const f=globe.camera(eye,aim,initialView,aspect);
      const u=ease(t,-fall,entry);
      from.copy(globe.ship.position);
      eye.position.lerp(from,.417*u);
      aim.lerp(from,.911*u);
      return f;
    }
    const tall=clamp(1/aspect-.723,0,1.84);
    const back=ease(t,-1.461,-.031);
    const glide=ease(t,.578,7.94);
    const recover=ease(t,7.7,19.11);
    const shake=t<0?0:Math.exp(-3.1*t)*.325;
    const survey=ease(t,.621,3.714)-ease(t,14.291,20.85);
    const r=2.98+back*7.804+glide*3.716+recover*3.362-2.8*survey;
    const a=.831-.723*back-.67*glide+.944*recover;
    look.set(water.x,water.y,1.738-2.144*glide+.617*recover);
    if(t<0)aim.copy(wakeAt).lerp(look,back);
    else aim.copy(look);
    eye.position.set(sin(a)*r,-cos(a)*r,1.28+back*5.127+glide*5.03+.88*recover+3.33*survey)
      .multiplyScalar(1+tall*.516).add(aim);
    aim.x+=shake*sin(t*73.428);aim.z+=shake*cos(t*67.83);
    return mix(39,52,back)+4.32*tall;
  }
  function line(){
    const t=wake.age;
    if(t<entry)return 'Returning to Lantern Post';
    if(t<0)return 'Re-entry · '+Math.ceil(-t);
    if(t<2.3)return 'Splashdown!';
    if(t<8)return 'The lake bed is exposed';
    return 'Refilling · '+Math.round(100*(1-wake.drain))+'%';
  }
  function flash(){
    const t=wake.age;
    return max(ease(t,entry-.324,entry)-ease(t,entry,entry+.359),
      .49*(ease(t,-.074,.008)-ease(t,.008,.224)));
  }
  return {tick,start,leave,camera,scene,line,flash,
    get active(){return active},get done(){return active&&!running},
    get orbit(){return active&&wake.age<entry},
    get age(){return wake.age},get airborne(){return active&&wake.age<0},
    get impact(){return running&&wake.age>=0?wake:null}};
}
