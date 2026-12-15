// Blender metres, Z up. The path graph follows the centre of the timber,
// arches and lanes. The same street surface as the roadster owns collisions.
import {streetHeight} from './streets.js';
import {promenadePlan as quay} from './promenade-paths.js';
import {delivery} from './route.js';

const {abs,exp,hypot,min,max}=Math;
const point=(x,y)=>({x,y});
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const skew=(quay.west[0]+quay.lane)/(quay.west[1]-quay.foot);

// The car can nose underneath several counters and lanterns. Reserve
// shoulder room for the taller keeper at those overhangs. The dimensions
// below come from the exported triangles, in the same frame as streets.js.
// Each box is the furniture footprint before applying the body radius.
const furniture=[
  [-15.99,-15.84,-6.42,-4.71], // airmail mooring
  [-15.1,-14.88,-4.71,-4.5], // depot sill
  [-13.12,-12.8,-6.13,-5.5], // machine-room footing
  [-13.19,-13.02,.54,.74],[-6.69,-6.6,-.6,.05], // post office doorways
  [9.24,9.7,-6.1,-5.46], // PlatformIO case
  [12.73,13.16,-4.24,-3.78],[13.24,13.55,-3.12,-2.72], // letter reader
  [15.24,15.52,2.1,2.86],[14.88,15.2,3.66,4.08], // east lock masonry
  [7.83,7.94,3.24,3.44],[-9.56,-9.02,5.68,5.91], // tea room and exchange
  [-4.87,-4.75,-1.45,-1.32],[5.8,6.1,-.38,-.24],
  [-3.82,-3.58,3.47,3.76],[3.59,3.84,3.5,3.85], // arch footings
];
const columns=Array.from({length:33},(_,i)=>furniture.filter(([l,r])=>l-.25<i-15&&r+.25>i-16));
const posts=[11.937,13.228,15.22];
export function footHeight(x,y,pad=0){
  const r=.22+pad,z=streetHeight(x,y,r);
  if(z===null)return null;
  const a=abs(x);
  if(y< -14.53){
    if(a>9&&y< -17.735+pad)return null;
    if(y< -16.89+pad&&a>.84-pad&&a<9.54+pad)return null;
    if(y< -17.16&&y> -19.44&&a>.57-pad&&a<1.6)return null;
    if(y< -19.79+pad&&x>.29&&x<.93)return null;
    return z;
  }
  // Project the clearance onto the skewed west rail. There is a short
  // flat handoff at each end before the wide dock opens up.
  if(y< -14&&a<=9)return null;
  if(y< -5.86&&a>9){
    const [landing,lip]=x<0?quay.west:quay.east;
    const s=min(1,max(0,(y-quay.foot)/(lip-quay.foot)));
    const mid=quay.lane+(abs(landing)-quay.lane)*s;
    const width=x<0&&y>quay.foot-.28 ? .406 : .493;
    if(y<(x<0? -6.07 : -5.86)&&abs(a-mid)>width-pad)return null;
  }
  if(y< -6.15)return z;
  if(y>4&&a<3.2&&abs(y-4.881)>.496-pad)return null;
  if(y>5.275-pad&&a>4.57&&a<6.12)return null;
  if(x>11.5&&y< -5.79+pad&&posts.some(post=>hypot(x-post,y+6.153)<.145+r))return null;
  for(const [left,right,south,north] of columns[Math.floor(x)+16]){
    if(x<left-r||x>right+r||y<south-r||y>north+r)continue;
    if(max(0,left-x,x-right)**2+max(0,south-y,y-north)**2<r*r)return null;
  }
  return z;
}
const floor=footHeight;
const stop=(id,label,x,y)=>({id,label,x,y});
export const stops=[
  stop('home','West market bench',-11.58,-17.118),
  stop('depot','Airmail depot',-14.46,-5.48),
  stop('ferris','Ferris’s workshop',-5.201,-3.435),
  stop('red','Red bridge',0,1.383),
  stop('arch','Clockmaker’s arch',0,5.331),
  stop('printer','Maker’s wharf',9.777,-4.777),
  stop('lantern','Lantern Line',0,quay.waterfront),
  stop('beacon','Beacon Hill',0,-19.584),
];

// Only a few dozen junctions are needed. Connect a free starting point to
// visible junctions on demand, without scanning the terrain on scene load.
const junctions=[],roads=[];
function street(...waypoints){
  let last;
  for(const p of waypoints){
    const node=Array.isArray(p)?point(...p):p;
    if(!junctions.includes(node))junctions.push(node);
    if(last)roads.push([last,node,distance(last,node)]);
    last=node;
  }
}
const {home,depot,ferris,red,printer,lantern,beacon}=Object.fromEntries(stops.map(s=>[s.id,s]));
const west=point(-quay.lane,quay.waterfront),east=point(quay.lane,quay.waterfront);
const post=point(-6.147,4.416),mill=point(6.814,4.38),lab=point(-5.87,1.828);
const press=point(10.151,-5.762);
const landing=point(-13.76,-6.44);
street(west,[-10.54,quay.foot],landing,[-14.07,-4.43],[-14.45,-1.89],
  [-14.27,3.744],[-13.41,4.131],post,[-4.192,4.88],[4.204,4.88],mill,
  [13.25,3.96],[14.324,3.77],[14.34,-3.672],[13.66,-5.01],[10.54,-5.89],press,
  [10.54,-6.24],east,lantern,west);
street(post,[-5.929,3.618],lab,[-5.578,1.383],red,[5.562,1.383],[5.96,1.801],[5.985,3.603],mill);
street(lab,[-5.917,-.582],[-5.63,-2.55],ferris);
street(press,printer);
street(landing,depot);
street(west,home);
street(lantern,beacon);
// Out of the recesses behind the market bench, tea counter and moorings.
street(west,[-12.66,-16.39]);
street(east,[12.62,-16.29]);
street(post,[-5.78,4.76]);
street(mill,[8.56,4.21]);
street([-1.635,-19.736],beacon,[1.674,-19.736]);

// Ignore temporary height differences during planning. Movement checks
// both sides of a rising deck every tick and resumes once they meet.
function clear(a,b){
  const n=Math.ceil(distance(a,b)/.022);
  // A tap just inside the angled airmail portal can be closer to its
  // corner than one regular sample. Check the last few millimetres too.
  if(n>1){
    const dx=(b.x-a.x)/n*.2,dy=(b.y-a.y)/n*.2;
    if(floor(a.x+dx,a.y+dy)===null||floor(b.x-dx,b.y-dy)===null)return false;
  }
  for(let i=1;i<n;i++){
    // Keep a small margin on shortcuts so two samples cannot straddle
    // the corner of a bollard. Relax it at a hand-steered start or end.
    const margin=min(.022,.0018*i,.0018*(n-i));
    if(floor(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,margin)===null)return false;
  }
  return true;
}
// Cross the scooter lanes once instead of running diagonally along a
// courier's path. The strip between their tracks stays open in both ways.
function travelCost(a,b){
  const length=distance(a,b);
  if(a.y> -14||b.y> -14||abs(b.x-a.x)<2.4)return length;
  return length+abs(a.y-quay.waterfront)+abs(b.y-quay.waterfront);
}
function plan(start,end){
  if(!Number.isFinite(end?.x)||!Number.isFinite(end.y)||floor(end.x,end.y)===null||
    floor(start.x,start.y)===null)return [];
  const direct=clear(start,end);
  if(direct&&travelCost(start,end)===distance(start,end))return [end];
  const costs=new Map(),prev=new Map(),open=new Set(junctions);
  for(const p of junctions){
    if(clear(start,p))costs.set(p,travelCost(start,p));
  }
  let tail,best=direct?travelCost(start,end):Infinity;
  while(open.size){
    let node,cost=best;
    for(const p of open){
      if(costs.get(p)<cost){node=p;cost=costs.get(p)}
    }
    if(!node)break;
    open.delete(node);
    const finish=cost+travelCost(node,end);
    if(finish<best&&clear(node,end)){best=finish;tail=node}
    for(const [a,b,length] of roads){
      if(a!==node&&b!==node)continue;
      const other=a===node?b:a;
      if(cost+length<(costs.get(other)??Infinity)){
        costs.set(other,cost+length);
        prev.set(other,node);
      }
    }
  }
  if(!tail)return direct?[end]:[];
  const route=[end];
  for(let p=tail;p;p=prev.get(p)){
    if(distance(p,route[0])>.001)route.unshift(p);
  }
  return route;
}

// Round sharp junctions once per trip. Test each arc against the real
// kerbs, narrowing its radius at the depot and the skewed lift entrance.
function soften(start,route){
  const path=[];
  for(let i=0;i<route.length-1;i++){
    const a=route[i-1]??start,b=route[i],c=route[i+1];
    const before=distance(a,b),after=distance(b,c);
    if(before<.001)continue;
    const ax=(a.x-b.x)/before,ay=(a.y-b.y)/before,cx=(c.x-b.x)/after,cy=(c.y-b.y)/after;
    let turn;
    if(ax*cx+ay*cy>-.96){
      for(let r=min(.78,before*.46,after*.46);r>.09;r*=.5){
        const arc=[];
        for(let k=0;k<=5;k++){
          const u=r*(1-k/5)**2,v=r*(k/5)**2;
          const p=point(b.x+ax*u+cx*v,b.y+ay*u+cy*v);
          if(floor(p.x,p.y)===null||k&&!clear(arc[k-1],p))break;
          arc.push(p);
        }
        if(arc.length===6){turn=arc;break}
      }
    }
    if(turn)path.push(...turn);
    else path.push(b);
  }
  path.push(route.at(-1));
  return path;
}

// The whale disappears at the east portal and emerges beside the west
// one. Its Blender position also gives the warning when no clock is passed.
const warning=quay.liftWindows.map(([start])=>[delivery(start-1).x,delivery(start+.05).x]);
function approaching(side,time,whale){
  if(Number.isFinite(time)){
    const until=quay.liftWindows[side][0]-time%48;
    return until>-.05&&until<1;
  }
  if(!whale)return false;
  const [enter,exit]=warning[side],x=whale.position.x;
  return enter<exit?x>enter&&x<exit:x>enter||x<exit;
}

// Keep both feet on one deck until it docks. A walker already standing on
// the span is carried with it and can still walk away from its moving lip.
function roomToLift(p,dy,time,whale){
  if(!dy||p.y< -11.25||p.y> -5.5||abs(p.x)<9)return Infinity;
  const side=p.x<0?0:1;
  const [x,lip,base]=side?quay.east:quay.west;
  const lower=p.y< -8.5,edge=lower?quay.foot:lip;
  const before=abs(p.y-edge),setback=.338;
  if(before>.7||(p.y-edge)*dy>=0||abs(abs(p.x)-(lower?quay.lane:abs(x)))>.96)return Infinity;
  // Check the actual middle plank. The lip itself sits on a sloping
  // joint, so sampling either side would mistake its grade for lift.
  const centre=(Math.sign(x)*quay.lane+x)/2;
  const rise=floor(centre,(lip+quay.foot)/2)-(base+quay.crest)/2;
  // Give anyone already over the stop line time to clear the seam.
  // The vessel runs on the dispatch clock, independently of foot traffic.
  if(rise>.004||before>=setback&&approaching(side,time,whale))return max(0,before-setback);
  return Infinity;
}

// Sample the actual animated actors. A replay, a seek or an evacuation
// can change their speed independently of the player's simulation clock.
function traffic(world,line){
  const crowd=[];
  function add(actor,space){
    if(actor)crowd.push({actor,space,x:actor.position.x,y:actor.position.y,vx:0,vy:0});
  }
  for(const actor of line?.pedestrians??[])add(actor,.47);
  for(const actor of line?.riders??[])add(actor,.54);
  for(const name of ['Express • Ollama','Express • RabbitMQ','Express • elePHPant','FrankenPHP • parade'])
    add(world?.getObjectByName(name),.69);
  return crowd;
}

export function createFootpaths({world,line}={}){
  const crowd=traffic(world,line);
  const whale=world?.getObjectByName('Moby Dock');
  const motion={dx:0,dy:0,speed:0,blocked:false,waiting:false,arrived:null};
  let goal=null,route=[],veer=0,pace=1,liftPace=1;
  function cancel(){goal=null;route=[];veer=0;pace=liftPace=1}
  function go(p,id){
    const end=typeof id==='string'?stops.find(s=>s.id===id):id&&stop('point','',id.x,id.y);
    const steps=plan(p,end);
    if(!steps.length)return false;
    route=soften(p,steps);goal=end;
    return true;
  }

  // Compare a small fan of prospective velocities, including two short
  // yielding strides. Penalise their closest approaches to other actors
  // over the next second. All options keep a forward component, even if
  // the film is paused with a courier blocking the narrowest passage.
  const options=[0,.34,-.34,.76,-.76,1.45,-1.45].map(side=>({side,rate:1}));
  options.push({side:0,rate:.54},{side:0,rate:.19});
  const nearby=[];
  function pass(p,dt,speed,dx,dy){
    nearby.length=0;
    const smoothing=1-exp(-dt*12);
    for(const a of crowd){
      const q=a.actor.position;
      const vx=(q.x-a.x)/dt,vy=(q.y-a.y)/dt;
      a.x=q.x;a.y=q.y;
      if(vx*vx+vy*vy>49){a.vx=0;a.vy=0}
      else{a.vx+=(vx-a.vx)*smoothing;a.vy+=(vy-a.vy)*smoothing}
      if(a.actor.visible===false||abs(q.z-p.z)>1||!dx&&!dy)continue;
      const x=q.x-p.x,y=q.y-p.y;
      if(abs(x)>4.7||abs(y)>4.7)continue;
      if(x*x+y*y>((speed+hypot(a.vx,a.vy))*1.25+a.space)**2)continue;
      nearby.push(a);
    }
    const centre=quay.waterfront-p.y;
    const inLane=abs(dx)>.93&&abs(centre)<.34&&abs(p.x)<10.56&&
      (goal?abs(route[0].y-quay.waterfront)<.24:abs(centre)<.1);
    if(inLane){
      veer+=((goal?Math.sign(dx)*centre*2:0)-veer)*smoothing;
      pace+=(1-pace)*smoothing;
      return;
    }
    let turn=0,rate=1,best=Infinity;
    if(nearby.length)for(const option of options){
      const side=option.side;
      const advance=option.rate*speed/hypot(1,side);
      const vx=(dx-side*dy)*advance,vy=(dy+side*dx)*advance;
      if(side&&floor(p.x+.41*vx,p.y+.41*vy)===null)continue;
      let cost=side*side*.095+(1-option.rate)*.49+abs(veer-side)*abs(side)*.12;
      for(const a of nearby){
        const x=a.x-p.x,y=a.y-p.y,rx=a.vx-vx,ry=a.vy-vy;
        // Don't dodge in the same direction as a crossing scooter.
        const cross=a.vy*dx-a.vx*dy;
        if(side*cross>0&&abs(cross)>abs(a.vx*dx+a.vy*dy)&&x*dx+y*dy>0)cost+=.52*abs(side);
        const t=-(x*rx+y*ry)/(rx*rx+ry*ry+.001);
        if(t<=0||t>=1.25)continue;
        const sep=(x+rx*t)**2+(y+ry*t)**2;
        if(sep<a.space*a.space)cost+=(1.25-t)*4*(1-sep/(a.space*a.space))**2;
      }
      if(cost<best){best=cost;turn=side;rate=option.rate}
    }
    veer+=(turn-veer)*smoothing;
    pace+=(rate-pace)*smoothing;
  }

  // Mutate the supplied Vector3. Distances and speed describe actual foot
  // travel after clipping so the caller can phase the walk by odometry.
  function step(p,dt,speed,dx=0,dy=0,time=NaN){
    const x0=p.x,y0=p.y,manual=hypot(dx,dy);
    if(manual&&goal)cancel();
    p.z=floor(p.x,p.y)??p.z;
    motion.dx=motion.dy=motion.speed=0;
    motion.blocked=motion.waiting=false;
    motion.arrived=null;
    if(!(dt>0)||!Number.isFinite(dt*speed))return motion;
    const target=route[0];
    const d=target?distance(p,target):manual;
    const north=(target?target.y-p.y:dy)/(d||1);
    pass(p,dt,speed,(target?target.x-p.x:dx)/(d||1),north);
    if(!goal&&!manual)return motion;
    // Ease down over the final stride and accelerate again when the
    // counterweights settle, even when the directional key is held.
    const room=roomToLift(p,north,time,whale);
    const cap=room===Infinity?1:max(.1,Math.sqrt(room/(.31*abs(north))));
    liftPace=min(cap,1-(1-liftPace)*exp(-dt*12));
    let left=speed*dt*pace*liftPace;
    while(left>1e-7){
      if(abs(veer)>.12)while(route.length>1&&distance(p,route[0])<.43&&clear(p,route[1]))route.shift();
      const aim=route[0],d=aim?distance(p,aim):Infinity;
      const travel=min(.028,left,d);
      const ux=aim?(aim.x-p.x)/(d||1):dx/manual,uy=aim?(aim.y-p.y)/(d||1):dy/manual;
      const bias=veer*min(1,d/.45);
      const advance=travel/hypot(1,bias);
      let x=p.x+(ux-uy*bias)*advance,y=p.y+(uy+ux*bias)*advance;
      if(abs(bias)<.003||d<=travel||floor(x,y)===null||aim&&!clear({x,y},aim)){
        x=p.x+ux*travel;y=p.y+uy*travel;
      }
      if(floor(x,y)===null){
        // The west deck is diagonal. Project onto its rail rather than
        // forcing a northbound player to alternate two directions.
        const along=((y-p.y)+skew*(x-p.x))/(1+skew*skew);
        if(manual&&p.x<0&&p.y>quay.foot&&p.y<quay.west[1]&&abs(along)>1e-5&&
            floor(p.x+skew*along,p.y+along)!==null){
          x=p.x+skew*along;y=p.y+along;
        }else if(abs(y-p.y)>1e-6&&floor(p.x,y)!==null)x=p.x;
        else if(abs(x-p.x)>1e-6&&floor(x,p.y)!==null)y=p.y;
        else{motion.blocked=true;break}
      }
      const z=floor(x,y);
      if(abs(y-p.y)>roomToLift(p,y-p.y,time,whale)||abs(z-p.z)>.1){motion.waiting=true;break}
      p.set(x,y,z);
      left-=travel;
      if(d<=travel){
        p.set(aim.x,aim.y,floor(aim.x,aim.y));
        route.shift();
        if(!route.length){motion.arrived=goal.id;cancel();break}
      }
    }
    motion.dx=p.x-x0;motion.dy=p.y-y0;
    motion.speed=hypot(motion.dx,motion.dy)/dt;
    return motion;
  }
  return {go,step,cancel,get goal(){return goal},get route(){return route}};
}
