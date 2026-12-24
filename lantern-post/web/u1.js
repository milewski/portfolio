// A single slicer clock for the Blender blocking take and visitor jobs.
// Dimensions here are local to the U1, before the .859 workshop scale.
// Each pass names the physical tool, boundaries mark the change of material.
import {Color,LinearSRGBColorSpace} from 'three';
const {min,max,PI,hypot,atan2}=Math;
const clamp=n=>min(1,max(0,n));
const mix=(a,b,u)=>a+(b-a)*u;
function ramp(a,b,t){
  const u=clamp((t-a)/(b-a));
  return u*u*(3-2*u);
}

const scale=.859,park=.718,feed=.882,bend=.062,rise=.167,port=.006;
const cell=i=>(i-1.5)*.320;
const swatches=[0xf15c37,0x17546c,0x21bda8,0xfff1cb].map(c=>
  new Color().setHex(c,LinearSRGBColorSpace));
const jobs={
  // Eight landing feet, lower duct, two turquoise walls, ivory cap.
  drone:{slots:[0,1,2,3],breaks:[0,1/21,6/21,16/21,1],gap:.115,
    weights:[0,.096,.345,.757,1]},
  // Toolpaths in print-shop.blend retain the original PEI approach and
  // release keys (7 and 54). Heights below are in metres above the tray.
  car:{slots:[1,0,1,3],breaks:[0,.135/.355,.219/.355,.303/.355,1],gap:.133},
  ship:{slots:[0,1,3,1,0],breaks:[0,.086/.365,.157/.365,.231/.365,
    .298/.365,1],gap:.12},
  rocket:{slots:[1,3,0,3],breaks:[0,.043/.197,.092/.197,.132/.197,1],gap:.133}
};

// Time spent crossing the tool rack contributes no thickness. This is a
// pure lookup so that reverse seeks and frame skipping cannot lose a tool.
function schedule(job,u){
  const {slots,breaks,gap,weights=breaks}=jobs[job];
  const work=1-gap*(slots.length-1);
  let i=0;
  while(i<slots.length-1&&u>=work*weights[i+1]+gap*(i+1))i++;
  const start=work*weights[i]+gap*i,stop=work*weights[i+1]+gap*i;
  const amount=clamp((u-start)/(stop-start));
  const height=mix(breaks[i],breaks[i+1],amount);
  return {slots,i,amount,height,swap:clamp((u-stop)/gap),u};
}

function machine(){
  let plan,slot=-1,x=0,y=0;
  const bead=new Color();
  function pose(seq,tip,leadIn,leadOut){
    plan=seq;
    const {slots,i,swap,u}=plan;
    // Seat a side pin in its own pocket before releasing the tool. On
    // withdrawal, clear the neighbouring heads before travelling across.
    function seat(id,v){
      const stop=cell(id),entry=stop+(id===0?1:-1)*.022;
      slot=id;
      x=mix(tip.x/scale,entry,ramp(0,.589,v))+(stop-entry)*ramp(.84,1,v);
      y=mix(tip.y/scale,.525,ramp(0,.664,v))+(park-.525)*ramp(.622,.881,v);
    }
    function idle(id,v){
      slot=-1;
      x=mix(-.426,cell(id),ramp(0,.672,v));
      y=mix(.211,.548,ramp(0,.687,v))+(park-.548)*ramp(.677,1,v);
    }
    if(u<0||u>1){
      const v=clamp(u<0?1+u/leadIn:1-(u-1)/leadOut);
      if(v<.463)idle(slots[i],v/.463);
      else seat(slots[i],(1-v)/.537);
    }else if(swap>0&&i+1<slots.length){
      if(swap<.352)seat(slots[i],swap/.352);
      else if(swap>.648)seat(slots[i+1],(1-swap)/.352);
      else{
        // All four heads are parked. Pull the bare coupling straight
        // off the pins, index to the next bay, press in, then engage.
        slot=-1;
        x=mix(cell(slots[i]),cell(slots[i+1]),ramp(.418,.582,swap));
        y=park-.118*(ramp(.352,.425,swap)-ramp(.575,.648,swap));
      }
    }else{
      slot=slots[i];
      x=tip.x/scale;y=tip.y/scale;
    }
    // The wet edge stays the outgoing colour until the next pass starts.
    bead.copy(swatches[slots[i]]);
  }
  function move(role,index,part,node,home,rotation){
    node.position.copy(home);
    node.quaternion.copy(rotation);
    node.scale.set(1,1,1);
    if(role==='spool'){
      let turns=0;
      for(let i=0;i<=plan.i;i++)if(plan.slots[i]===index)turns+=i===plan.i?plan.amount:1;
      node.rotateX(part*turns*2*PI);
      return;
    }
    function place(a,b){
      node.position.set(a*scale,b*scale,0).applyQuaternion(rotation);
      node.position.z=home.z;
    }
    if(role==='gantry'){
      if(index==='fan')node.rotateY(2*PI*19*clamp(plan.u));
      else place(index==='swapper'?x:0,y);
      return;
    }
    const live=index===slot,tx=live?x:cell(index),ty=live?y:park;
    if(part==='light'){
      node.scale.setScalar(live?1:.001);
    }else if(!part){
      place(tx,ty);
    }else{
      // Orient the paired glands about their own sockets. A rigid circular
      // cross-section is preserved along the telescoping horizontal span.
      const dx=tx-cell(index),dy=feed-ty-port;
      const length=hypot(dx,dy);
      const lift=.43*ramp(.144,.42,length);
      if(part==='inlet')place(tx,ty+port);
      if(part==='feed'){
        place(cell(index)+bend*dx/length,feed-bend*dy/length);
        node.position.z+=rise*scale*lift;
        node.scale.y=(length-2*bend)/(feed-park-port-2*bend);
      }else node.scale.z=1+lift;
      node.rotateZ(atan2(dx,dy));
    }
  }
  return {pose,move,bead};
}

// The drone's blocking take is baked to editable Blender F-curves.
const drone=machine();
let lastTime,day,driven;
export function droneDepth(time){
  if(time!==lastTime){
    lastTime=time;
    day=schedule('drone',((time>46?time-48:time)-.173)/5.226);
    driven=false;
  }
  return time>46?1:day.height;
}
export function movePrinter(t,tip,role,index,part,node,p,q){
  droneDepth(t);
  if(!driven){
    drone.pose(day,tip,.118,.105);
    driven=true;
  }
  drone.move(role,index,part,node,p,q);
}

// Each interactive print owns a separate clock. The bed and cutter sample
// the existing Blender action together, holding both on every colour change.
export function createToolchanger(rigs){
  const drive=machine();
  const parts=rigs.filter(({o})=>['tool','gantry','spool'].includes(o.anim?.[0]));
  const start=7/60,end=54/60,duration=end-start;
  let kind,time,seq;
  function clock(job,u){
    if(kind!==job||time!==u){
      kind=job;time=u;
      seq=schedule(job,(u-start)/duration);
    }
    if(u<start)return start*ramp(0,.68*start,u);
    if(u>end)return end+(1-end)*ramp(end+.32*(1-end),1,u);
    return start+seq.height*duration;
  }
  function pose(job,u,tip){
    clock(job,u);
    drive.pose(seq,tip,start/duration,(1-end)/duration);
    for(const {o,node,p,q} of parts){
      const [role,index,part]=o.anim;
      drive.move(role,index,part,node,p,q);
    }
  }
  return {clock,pose,bead:drive.bead};
}
