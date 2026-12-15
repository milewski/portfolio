// This module contains only flight dynamics. Solids, checkpoints,
// exit thresholds and their transforms are all read from the Blender take.
import {Vector3,Quaternion,Euler} from 'three';
import {promenadePlan as plan} from './promenade-paths.js';
const {abs,min,max,sin,cos,exp,atan2,PI,sqrt}=Math;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const V=()=>new Vector3();
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)};
const mix=(a,b,k)=>a+(b-a)*k;
const towards=(from,to,k)=>from+atan2(sin(to-from),cos(to-from))*k;

export function tideLocks(gates,surface){
  const mouths=gates.map(g=>({
    side:g.side,x:g.x,y:g.root.position.y,half:g.uniforms.extent.value.x*.5-.02,
    top:g.uniforms.extent.value.y-.022,name:g.side<0?'west':'east'
  }));
  // The west lift is skewed. Descend through clear air just inboard of
  // each span, then turn into its channel below the counterweights.
  const half=.775,low=3.61,high=6.61;
  for(const g of mouths){
    const [x,y]=g.side<0?plan.west:plan.east;
    const center=mix(plan.lane,abs(x),(g.y-plan.foot)/(y-plan.foot));
    g.shaft=center-(g.side<0?2.65:2.24);
    g.lip=g.shaft+(g.side<0?.26:.46);
  }
  const near=x=>mouths.find(g=>g.side===(x<0?-1:1));
  function aperture(x,y){
    const g=near(x);
    return 1-smooth(max((abs(y-g.y)-half)/.68,(g.shaft+.16-abs(x))/1.11));
  }
  function sky(x,y){
    const h=max(surface(x,y),2.94-max(0,y-(plan.waterfront+plan.halfWidth+.63))*2.76);
    if(abs(x)<6||y> -3.5)return h;
    const g=near(x),ramp=g.side<0?plan.west:plan.east;
    const end=mix(plan.lane,abs(ramp[0]),clamp((y-plan.foot)/(ramp[1]-plan.foot),0,1));
    const d=max(0,abs(abs(x)-end)-(g.side<0?1.82:1.55),
      plan.foot-y-.66,y-ramp[1]-.66);
    // The extra quay and the raised deck are separate Blender assets.
    const pier=max(0,abs(abs(x)-plan.lane)-1.67,y-plan.foot-.43);
    return max(h,high-d*2.76,2.86-pier*2.76);
  }
  function floor(x,y){
    const h=sky(x,y);
    if(abs(x)<7)return h;
    return mix(h,.681,aperture(x,y));
  }
  function below(p,g){
    return abs(p.y-g.y)<=half+.001&&abs(p.x)>=g.lip-.001&&p.z<=low+.001;
  }
  function constrain(p,v,before,dt){
    if(abs(p.x)<7||p.y> -5.5||p.y< -10.65)return false;
    // Sideways input along a steep overhang cannot lift Kite through the
    // deck in one tick. Trade horizontal travel for a measured climb.
    const limit=before.z+dt*8.6;
    if(p.z>limit){
      p.z=limit;
      if(floor(p.x,p.y)>limit){p.x=before.x;p.y=before.y}
    }
    const g=near(p.x),d=p.y-g.y;
    const lip=g.lip-max(0,abs(d)-half)*.91;
    if(abs(p.x)<lip)return false;
    if(below(before,g)||(abs(before.x)<g.lip&&p.z<=low&&abs(d)<=half)){
      p.y=g.y+clamp(d,-half,half);
      if(abs(d)>half)v.y=0;
      if(p.z>low){p.z=low;v.z=min(0,v.z);return true}
      return abs(d)>half;
    }
    const roof=sky(p.x,p.y);
    if(p.z>=roof)return false;
    if(roof<=limit){
      p.z=roof;v.z=max(0,v.z);
    }else{
      p.x=before.x;p.y=before.y;
      p.z=limit;
    }
    return true;
  }
  function crossing(p){
    const g=near(p.x),lateral=abs(p.y-g.y);
    if(lateral>g.half-.47||g.side*(g.x-p.x)>.39)return;
    const rise=1.444;
    const arch=g.top-rise+rise*sqrt(max(0,1-(lateral/(g.half-.28))**2));
    if(p.z>arch-.291)return;
    return g;
  }
  function approach(model,g){
    model.reset(g.x-g.side*4.916,g.y,2.31,g.side*PI/2);
  }
  function depart(model,g){
    model.reset(g.x-g.side*3.415,g.y,2.31,-g.side*PI/2);
  }
  function visibility(p){
    const g=near(p.x);
    return aperture(p.x,p.y)*(1-smooth((p.z-g.top+.2)/1.56));
  }
  // Transfer assist climbs above the measured approach, turns down the
  // canal, descends, and crosses under the bridge. Manual input cancels it.
  function guide(model,g){
    const at=model.p.clone(),from=model.yaw,to=PI*.5*g.side;
    const under=below(at,g);
    const end=new Vector3(under?at.x:g.shaft*g.side,g.y,2.31);
    const dist=Math.hypot(end.x-at.x,end.y-at.y);
    const bearing=dist>.7?atan2(end.x-at.x,end.y-at.y):to;
    let crest=max(at.z,end.z);
    for(let j=0;j<=48;j++){
      const t=j/48;
      if(!under)crest=max(crest,sky(mix(at.x,end.x,t),mix(at.y,end.y,t))+.87);
    }
    const climb=(crest-at.z)*.171,cruise=max(.48,dist*.143);
    const drop=(crest-end.z)*.177+.14;
    return t=>{
      const h=smooth(t/max(.001,climb));
      const k=smooth((t-climb+.001)/cruise);
      const descend=smooth((t-climb-cruise)/drop);
      const along=t-climb-cruise-drop;
      const face=towards(towards(from,bearing,smooth(t/.51)),to,smooth((k-.34)/.66));
      const run=along>0?4.96*(along-.133*(1-exp(-along*7.52))):0;
      const x=mix(at.x,end.x,k)+run*g.side,y=mix(at.y,end.y,k);
      model.reset(x,y,mix(mix(at.z,crest,h),end.z,descend),face);
      return along>=0;
    };
  }
  function returnHome(model){
    const at=model.p.clone(),g=near(at.x);
    if(!below(at,g))return model.returnHome();
    // Hold the altitude until the last propeller has cleared the deck.
    const duration=.62+.188*(abs(at.x)-g.shaft),heading=model.yaw;
    let returning=null;
    return t=>{
      if(!returning){
        const f=smooth(t/duration);
        model.reset(mix(at.x,g.shaft*g.side,f),mix(at.y,g.y,f),
          mix(at.z,2.31,f),towards(heading,-g.side*PI/2,f));
        if(t<duration)return false;
        returning=model.returnHome();
      }
      return returning(t-duration);
    };
  }
  return {mouths,near,floor,crossing,approach,depart,guide,visibility,constrain,returnHome};
}

export function districtAt(p){
  if(p.y<8)return 'West lock';
  if(p.y>102)return 'East lock';
  if(abs(p.x)>25)return p.x<0?'Violet stacks':'Cloud towers';
  if(p.z>29)return 'Sky gardens';
  if(p.y<34)return 'Lantern quay';
  if(p.y>76)return 'Cache plaza';
  if(abs(p.x)>12)return p.x<0?'Night market':'Signal hill';
  return p.z<8?'The underpass':'Exchange';
}

export function realmPilot(metadata){
  const {walls,gates,rings,rail}=metadata;
  const p=V(),velocity=V(),stick=V(),wanted=V(),heading=new Quaternion(),rotation=new Euler();
  const normal=V(),delta=V(),probe=V();
  const stamps=new Set();
  const first=gates.find(g=>g.name==='west'),last=gates.find(g=>g.name==='east');
  const floor=.72,sky=49,edge=45;
  let yaw=0,turn=0,time=0,barrier=false,exit=null,reach=1,hit=-1,occluded=false;
  function implicit(x,y,z,camera=false){
    // Negative inside. Flight and camera both query these same solids.
    // A chase camera can look back in from beyond the flight boundary.
    // Do not push an overhead camera into the props at maximum altitude.
    let d=camera?z-.118:min(edge+.402-abs(x),z-.318,sky+.402-z,y-first.y+.033,last.y-y+.033);
    for(let i=0;i<walls.length;i++){
      const w=walls[i];
      const dx=abs(x-w.x)-w.rx;
      if(dx>=d)continue;
      const dy=abs(y-w.y)-w.ry;
      if(dy>=d)continue;
      const dz=max(w.base-z,z-w.top);
      if(dz>=d)continue;
      const a=max(0,dx),b=max(0,dy),c=max(0,dz);
      d=min(d,sqrt(a*a+b*b+c*c)+min(max(dx,dy,dz),0));
    }
    if(abs(z-rail.z)<d+2.18){
      const horizontal=abs(sqrt((x-rail.x)**2+(y-rail.y)**2)-rail.r);
      d=min(d,max(horizontal-.836,z-rail.z-1.93,rail.z-.733-z));
    }
    for(const b of rings){
      const u=abs(y-b.y);
      if(u>=d+.29)continue;
      const rad=abs(sqrt((x-b.x)**2+(z-b.z)**2)-2.91);
      d=min(d,sqrt(u*u+rad*rad)-.266);
    }
    for(const g of gates){
      const u=abs(y-g.y);
      if(u>=d+1.26)continue;
      const radius=sqrt((x-g.x)**2+(z-g.z)**2);
      if(camera&&radius<4.42)d=min(d,u-.131);
      const rad=abs(radius-4.86);
      d=min(d,max(u-.62,rad-.62),max(abs(abs(x-g.x)-4.87)-1.35,u-1.26,z-3.51));
    }
    return d;
  }
  function reset(g,offset=0,height=3.25,bearing=0){
    const w=g.name==='west';
    p.set(g.x+clamp(offset,-1.36,1.36),g.y+(w?5.43:-5.43),clamp(height,1.1,5.2));
    velocity.set(0,0,0);stick.set(0,0,0);reach=1;
    yaw=(w?0:PI)+bearing;turn=time=0;barrier=false;exit=null;
    heading.setFromEuler(rotation.set(0,0,PI-yaw,'ZYX'));
    hit=-1;occluded=false;stamps.clear();
  }
  function constrain(){
    const eps=.002;
    for(let k=0;k<3;k++){
      const {x,y,z}=p,d=implicit(x,y,z);
      if(d>=.4)break;
      normal.set(implicit(x+eps,y,z)-implicit(x-eps,y,z),
        implicit(x,y+eps,z)-implicit(x,y-eps,z),implicit(x,y,z+eps)-implicit(x,y,z-eps)).normalize();
      p.addScaledVector(normal,.401-d);
      velocity.addScaledVector(normal,-min(0,velocity.dot(normal)));
      barrier=true;
    }
    p.x=clamp(p.x,-edge,edge);p.y=clamp(p.y,first.y+.405,last.y-.405);
    p.z=clamp(p.z,floor,sky);
  }
  function step(dt,axis){
    const oldY=p.y;
    const blend=1-exp(-9.16*dt),lean=1-exp(-5.8*dt);
    turn=mix(turn,axis.turn*1.66,blend);
    yaw+=turn*dt;
    const c=cos(yaw),s=sin(yaw);
    const scale=1/max(1,Math.hypot(axis.forward,axis.strafe));
    const f=axis.forward*scale,r=axis.strafe*scale,speed=axis.precision?3.07:11.85;
    wanted.set((f*s+r*c)*speed,(f*c-r*s)*speed,axis.lift*(axis.precision?2.5:7.44));
    velocity.lerp(wanted,blend);
    p.addScaledVector(velocity,dt);
    constrain();
    for(const b of rings){
      if(stamps.has(b.id)||(p.y-b.y)*(oldY-b.y)>0||p.y===oldY)continue;
      if((p.z-b.z)**2+(p.x-b.x)**2<2.31**2){
        stamps.add(b.id);hit=time;
      }
    }
    for(const g of gates){
      if(abs(p.y-g.y)<.607&&Math.hypot(p.x-g.x,p.z-g.z)<3.84)exit=g.name;
    }
    stick.set(mix(stick.x,r,lean),mix(stick.y,f,lean),mix(stick.z,axis.lift,lean));
    heading.setFromEuler(rotation.set(-.177*stick.y+.013*sin(time*3.44),
      -.223*stick.x+.123*turn+.012*cos(time*3.34),PI-yaw,'ZYX'));
    time+=dt;
  }
  function advance(dt,axis){
    const n=max(1,Math.ceil(dt*120));barrier=false;
    for(let i=0;i<n&&!exit;i++)step(dt/n,axis);
  }
  function camera(eye,aim,mode,dt,len){
    const c=cos(yaw),s=sin(yaw),map=mode==='map';
    occluded=false;
    if(mode==='nose'){
      eye.set(p.x+s*.278,p.y+c*.278,p.z+.146);
      aim.set(eye.x+s*7.21,eye.y+c*7.21,eye.z-.21);
      return;
    }
    const height=(map?17.1:1.286)*len,r=(map?2.3:4.03)*len;
    delta.set(-s*r,-c*r,height);
    const distance=delta.length();
    let t=0;
    // A sphere tracer lets the camera pull in smoothly in narrow alleys.
    for(let j=0;j<32&&t<1;j++){
      probe.copy(p).addScaledVector(delta,t);
      const d=implicit(probe.x,probe.y,probe.z,true);
      if(d<.153)break;
      t+=max(.023,d-.133)/distance;
    }
    const limit=min(t,1);
    reach=min(limit,mix(reach,limit,1-exp(-dt*6.9)));
    // Pull into a cockpit view if a wall leaves less than a vehicle
    // length behind Kite. Hide the shared mesh until the boom is clear.
    occluded=reach*distance<1.04;
    eye.copy(p).addScaledVector(delta,reach);
    const lead=map?.172:1.92;
    const pitch=(1.04-.93*smooth((p.z-7.2)/18))*min(1.46,len);
    aim.set(p.x+s*lead,p.y+c*lead,p.z+(map?0:pitch)*reach);
  }
  return {p,velocity,heading,stick,reset,advance,camera,stamps,gates,
    get occluded(){return occluded},get yaw(){return yaw},get exit(){return exit},get time(){return time},
    get edge(){return barrier},get hit(){return hit},get clearance(){return implicit(p.x,p.y,p.z)}};
}
