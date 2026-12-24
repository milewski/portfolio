// Direct playback of the Lantern Line Blender master. The town and its
// incidents can pause, seek or run backward without stepping a simulation.
import * as T from 'three';
import {ease,fastForward,gate} from './incident-score.js';
import {promenadePlan as plan,setCrossingLift} from './promenade-paths.js';

const phase=(value,from,to)=>T.MathUtils.clamp((value-from)/(to-from),0,1);
import {prepare} from './paint-cast.js';

// The two straight lanes are joined by nested hairpins at the markets.
// Use the normal of the Blender chassis so that passing becomes a tighter
// or wider bend instead of sliding along the boardwalk at the turnaround.
const {abs,min,max,hypot,exp}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
function crossing(routes,riders){
  const lane=plan.waterfront;
  const cast=Array.from(routes.values(),({actor,yielding})=>({
    actor,yielding,riding:riders.includes(actor),p:actor.position,
    dx:0,dy:0,course:0,ux:0,uy:0,
  }));
  const facing=new T.Vector3(),last=new T.Vector3();
  let active=false,elapsed=0;
  function confine(a){
    const p=a.p;
    p.x=clamp(p.x,a.riding?-12.19:-12.72,a.riding?12.19:12.72);
    const x=abs(p.x),wide=elapsed*ease(x,9.51,7.85);
    const south=wide*ease(x,1.21,2.49);
    const edge=a.riding?.937-.51*abs(a.uy):1.035;
    p.y=clamp(p.y,lane-edge-south*.417,lane+edge+wide*.417);
  }
  function avoid(a,walker){
    // Closest point of the handlebar-to-pannier axis to the visitor.
    const p=a.p,x=p.x-walker.x,y=p.y-walker.y;
    if(x*x+y*y>2.1)return;
    const u=a.riding?clamp(-x*a.ux-y*a.uy,-.49,.38):0;
    const nx=x+u*a.ux,ny=y+u*a.uy,r=hypot(nx,ny);
    const gap=a.riding?.661:.646;
    if(r<gap&&r>1e-6){
      const correction=gap/r-1;
      p.x+=nx*correction;p.y+=ny*correction;
    }
  }
  function separate(a,b){
    const x=b.p.x-a.p.x,y=b.p.y-a.p.y;
    if(x*x+y*y>3.14)return;
    const disturbed=abs(a.p.x-a.x)+abs(a.p.y-a.y)+abs(b.p.x-b.x)+abs(b.p.y-b.y);
    if(disturbed<.001)return;
    let s=0,t=0;
    for(let i=0;i<2;i++){
      if(a.riding)s=clamp((x+t*b.ux)*a.ux+(y+t*b.uy)*a.uy,-.49,.38);
      if(b.riding)t=clamp((s*a.ux-x)*b.ux+(s*a.uy-y)*b.uy,-.49,.38);
    }
    const nx=x+t*b.ux-s*a.ux,ny=y+t*b.uy-s*a.uy,r=hypot(nx,ny);
    const gap=.79;
    if(r>=gap||r<1e-6)return;
    const split=(gap/r-1)*.5;
    a.p.x-=nx*split;a.p.y-=ny*split;
    b.p.x+=nx*split;b.p.y+=ny*split;
  }
  return function yieldLane(walker,dt){
    if(!walker){
      if(active)for(const a of cast)a.dx=a.dy=a.course=0;
      active=false;elapsed=0;return 0;
    }
    const snap=!active||walker.distanceToSquared(last)>2.25;
    last.copy(walker);active=true;
    const smooth=snap?1:1-exp(-12*clamp(dt??1/60,0,.1));
    const near=ease(abs(walker.y-lane),3.6,2)*ease(abs(walker.x),12.15,9.35);
    elapsed+=(near-elapsed)*(snap?1:1-exp(-5*(dt??1/60)));
    for(const a of cast){
      const p=a.p;
      a.x=p.x;a.y=p.y;
      facing.set(0,-1,0).applyQuaternion(a.actor.quaternion);
      a.ux=facing.x;a.uy=facing.y;
      const x=p.x-walker.x,y=p.y-walker.y;
      const forward=abs(x*a.ux+y*a.uy),across=y*a.ux-x*a.uy;
      const room=a.riding?.72:.693;
      const blend=ease(forward,a.riding?3.23:1.83,a.riding?1.15:.78);
      // Both editable paths share the same timing and planted feet.
      const weight=elapsed*ease(abs(x),4.25,1)*.55;
      let dx=0,dy=(a.yielding.position.y-p.y)*weight;
      if(blend>0&&abs(across)<room&&hypot(x,y)<3.5){
        if(!a.course||forward>(a.riding?1.67:1.04)){
          a.course=across>=0?1:-1;
          const edge=a.riding?.9:1.05;
          if(abs(p.y-lane+a.ux*(a.course*room-across))>edge+.4*elapsed||
              abs(p.x-a.uy*(a.course*room-across))>(a.riding?12.15:12.67))a.course*=-1;
        }
        const move=a.course*room-across;
        dx=-a.uy*move*blend;
        dy+=(a.ux*move-dy)*blend;
      }else a.course=0;
      p.x+=a.dx+(dx-a.dx)*smooth;
      p.y+=a.dy+(dy-a.dy)*smooth;
    }
    for(let n=0;n<7;n++){
      for(let i=0;i<cast.length;i++){
        const a=cast[i];
        for(let j=0;j<i;j++)separate(a,cast[j]);
        avoid(a,walker);confine(a);
      }
    }
    for(const a of cast){a.dx=a.p.x-a.x;a.dy=a.p.y-a.y}
    return elapsed;
  };
}

export function promenade(glb,{world,names,paint}){
  const {scene,animations}=glb;
  prepare(scene,names,paint);
  // portable.py stores the Z-up master under a single glTF conversion.
  scene.rotation.x=Math.PI/2;
  world.add(scene);
  const root=scene.children[0].children[0];
  const named=label=>root.children.find(n=>n.userData.name===label);
  const lifts=['West lock lift','East lock lift'].map(named);
  const riders=['Ele.me','Meituan'].map(named).filter(Boolean);
  const pedestrians=root.children.filter(n=>n.userData.role==='Neighbour');
  const take=animations[0];
  // Use the same Blender lift curves in the interactive take. Only their
  // timing changes, driven by proximity to an actual boat or pilot.
  const moving=[],locks=[],cables=[];
  const rails=[];
  root.traverse(o=>{if(o.userData.role==='Safety rail')rails.push(o)});
  const routes=new Map([...riders,...pedestrians].map(o=>[
    o.name+'.position',{actor:o,yielding:named(o.userData.name+' · outside lane')}
  ]));
  const yieldLane=crossing(routes,riders);
  const route=named('Express escape route');
  const turn=new T.Quaternion(),shift=new T.Vector3();
  let apron,heading;
  for(const tr of take.tracks){
    const k=lifts.findIndex(o=>tr.name===o.name+'.position');
    const rail=rails.find(o=>tr.name===o.name+'.position');
    if(k>=0)locks[k]=tr.createInterpolant();
    else if(rail)cables.push([rail,tr.createInterpolant()]);
    else if(routes.has(tr.name))routes.get(tr.name).home=tr.createInterpolant();
    else if(tr.name===route.name+'.position')apron=tr.createInterpolant();
    else if(tr.name===route.name+'.quaternion')heading=tr.createInterpolant();
    else moving.push(tr);
  }
  const clock=new T.AnimationMixer(scene);
  if(moving.length)clock.clipAction(new T.AnimationClip('Food run',48,moving)).play();

  // Hide just the temporary timber from the old CVE take. The letters'
  // armatures, faces and foot cycles are still performed by the same reel.
  let express;
  function bind(){
    express=world.getObjectByName('South bank express');
    express?.getObjectByName('Towpath')?.traverse(o=>{if(o.isMesh)o.visible=false});
  }
  bind();

  function tick(t,incident=-1,aspect=16/9,whale,activity){
    const alert=incident>=0;
    const time=T.MathUtils.euclideanModulo(t+(alert?fastForward(incident):0),48);
    clock.setTime(time);
    // Give each handrail a head start before the couriers fan out.
    const extend=alert?gate(incident,1.476,3.945,18.34,20.771):0;
    const sprint=alert?gate(incident,1.84,4.93,17.65,20.33):0;
    for(const {actor,home,yielding} of routes.values()){
      actor.position.fromArray(home.evaluate(time)).lerp(yielding.position,sprint);
    }
    const ordinary=yieldLane(!alert&&activity?.walker,activity?.dt);
    for(const [rail,path] of cables)rail.position.fromArray(path.evaluate(31.2+1.6*(alert?extend:ordinary)));
    for(let side=0;side<2;side++){
      const dx=side?plan.east[0]:(plan.west[0]-plan.lane)/2;
      // The west span is skewed. Its dockside end can already settle
      // behind the tail as Moby slows beside the crane.
      const room=!whale?0:side?1-phase(Math.abs(whale.x-dx),3.5,8.6):
        phase(whale.x,-22.267,-16.693)*(1-phase(whale.x,-9.57,-6.922));
      const drone=activity?.drone;
      const flyer=drone?1-phase(Math.hypot(drone.x-dx,drone.y+7.979),1.95,6.27):0;
      const [start,raised]=plan.liftWindows[side];
      // Scrub the native eased stroke once. A second easing here makes
      // the counterweights hesitate, then jump under fast-moving drones.
      const opening=Math.max(room,flyer);
      const rise=locks[side].evaluate(start+opening*(raised-start))[2];
      lifts[side].position.z=rise;
      setCrossingLift(side,rise);
    }
    if(!alert)return;
    if(!express)bind();
    if(!express)return;
    express.position.set(0,plan.waterfront,plan.elevation);
    // The old film elongated the temporary road on ultrawide screens.
    // Undo its travel multiplier so the letters turn at the physical
    // junction, then follow the saved Blender guide up each approach.
    const narrow=1-ease(aspect,.58,1.601);
    const correction=Math.max(1,Math.min(1.825,aspect*(7.632+2.246*narrow)/13.569));
    for(const runner of express.children){
      if(!runner.visible||runner.name==='Towpath')continue;
      const p=runner.position,sign=Math.sign(p.x),d=Math.abs(p.x)/correction;
      if(d>14.57){runner.visible=false;continue}
      shift.fromArray(apron.evaluate(d));
      turn.fromArray(heading.evaluate(d));
      const arc=2*Math.atan2(turn.z,turn.w);
      const lane=p.y*.096;
      p.set(sign*(shift.x-Math.sin(arc)*lane),shift.y+Math.cos(arc)*lane,shift.z+p.z*.769);
      runner.rotation.z+=arc*sign;
      runner.scale.multiplyScalar(.769*(1-ease(d,13.71,14.57)));
    }
  }
  return {tick,riders,pedestrians,scene};
}
