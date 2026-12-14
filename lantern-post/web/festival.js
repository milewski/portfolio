// The second crossing, blocked in metres before recording Blender actions.
// The props, fingers, hook and cords share attachment points. The browser
// reads the resulting keys from the stage, even when the clock is scrubbed.
import {Euler,Quaternion,Vector3} from 'three';
import {valve} from './nocturne.js';
import {height,tracks} from './lanes.js';
const {sin,cos,PI,max,min,asin,abs,exp,atan2,hypot}=Math;
const tau=PI*2,deg=PI/180;
const unit=x=>max(0,min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
function step(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const gate=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
const puff=(t,c,w)=>exp(-(((t-c)/w)**2));
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const e=new Euler(),up=vec(0,0,1);
const quat=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(e.set(x,y,z,'ZYX'));
const turn=(o,x=0,y=0,z=0)=>o.quaternion.setFromEuler(e.set(x,y,z,'ZYX'));

// A shallow swing out over the canal, a false descent, then the updraught
// off the waterwheel. The drone has the canal to itself after the return.
//                 x     y      z    face     pitch    roll
const sky=[
  [24.185,      1.7,  2.03,  2.38,    -90,   -.225,     0],
  [24.781,     1.7,  2.03,  3.072,    -87,   -.065,  .032],
  [25.412,    1.31,  1.63,  4.452,   -68,    .137, -.084],
  [25.952,    1.54,   .76,  5.04,   -43,    .042, -.118],
  [26.514,    1.74, -.471,  4.475,   -28,   -.055,  .052],
  [27.348,    1.73,-1.849,  2.677,   -42,    .121,  .036],
  [28.403,    1.07,-3.055,  1.997,   -56,   -.018, -.066],
  [29.435,    -.05,-3.638,  2.215,   -61,   -.034, -.022],
  [30.286,   -1.08,-3.858,  1.147,   -55,    .079,  .084],
  [30.817,   -1.47,-3.765,   .169,   -42,    .171,  .134],
  [31.148,   -1.57,-3.636,   .663,   -34,   -.086,  .062],
  [31.921,   -1.25,-3.175,  2.014,   -21,    .026, -.078],
  [32.763,    -.41,-2.069,  3.236,   -46,    .142, -.119],
  [33.615,    1.01, -.322,  4.369,   -67,    .076, -.136],
  [34.275,    1.72, 1.144,  4.246,   -93,    .019,  .081],
  [34.637,    1.78, 1.959,   3.61,   -94,   -.168,  .061],
  [35.285,     1.7,  2.03,   2.38,   -90,   -.225,     0]
];
function flight(t,road){
  const k=sky.findLastIndex(v=>t>=v[0]);
  if(k<0||k===sky.length-1)return [road.x,road.y,road.z,road.yaw,road.pitch,0];
  const a=sky[k],b=sky[k+1],span=b[0]-a[0],u=(t-a[0])/span,v=1-u;
  function tangent(i,j){
    if(i===0||i===sky.length-1)return 0;
    const left=sky[i-1],m=sky[i],right=sky[i+1];
    const p=(m[j]-left[j])/(m[0]-left[0]),n=(right[j]-m[j])/(right[0]-m[0]);
    return p*n<=0?0:2*p*n/(p+n);
  }
  const sample=(i,j)=>i===0||i===sky.length-1?[0,road.x,road.y,road.z,road.yaw/deg,road.pitch,0][j]:sky[i][j];
  const c=j=>mix(sample(k,j),sample(k+1,j),u*u*(3-2*u))+
    span*u*v*(v*tangent(k,j)-u*tangent(k+1,j));
  return [c(1),c(2),c(3),c(4)*deg,c(5),c(6)];
}

// Heel strike at constant distance. For a long step, lift the knee instead
// of pulling a planted sole along the boards. Seated passengers feel only
// the filtered vertical impulse. No foot or step sounds play on the flight.
function feet(node,grade,s,end,v,air,t,orb){
  const sign=s*end,phase=v.phase,stride=sign*sin(phase),wave=max(0,-sign*cos(phase));
  const reach=.172*asin(.996*stride)/1.481*v.run;
  const heightOff=.119*wave**1.7*v.run;
  const front=end<0;
  const y=front?-.237:.474;
  const wag=sin(t*6.329+.91*s+2.5*end),kick=sin(t*14.843+1.63*s+.7*end)*puff(t,30.783,.632);
  if(grade){
    const {x,y:n,z,pitch,yaw}=v;
    const floor=dy=>{
      const Y=y+reach+dy;
      return height(x+s*.227*cos(yaw)-cos(pitch)*sin(yaw)*Y,n+sin(yaw)*.227*s+cos(pitch)*cos(yaw)*Y)-z-Y*sin(pitch);
    };
    const onBridge=n>3.57?1-step(abs(x),3.59,4.587):1-step(abs(x),5.836,6.432);
    node.position.z=max(-.029,floor(-.094),floor(.046))*onBridge*(1-air);
    return;
  }
  const flex=front?.161:.236;
  const a=wave**1.66*flex*.634*v.run+.79*asin(reach/.53);
  const roll=s*(.037*wave*v.run+air*((front?-.091:.038)+.087*wag));
  const toe=s*air*(front?.215:.153);
  node.position.y=mix(y+reach-.53*sin(a),y+(front?.022:.025),air);
  node.position.x=s*(.227+air*(front?.029:.01));
  node.position.z=mix( .53*cos(a)+.128*abs(sin(a))+heightOff,.588+(front?.088:0)+.041*wag+.054*kick,air);
  let swing=-.264+wag*.33+kick*.43;
  if(front&&air>0){
    // Solve the embrace in the foot's own frame, including the nails.
    // Rotating about the shoulder leaves a seamless shoulder silhouette.
    const contact=fold=>{
      const u=orb.clone().sub(node.position).applyQuaternion(quat(fold,roll,toe).invert());
      return min(hypot(u.x,u.y+.027,u.z+.459)-.506,
        hypot(u.x,u.y-.005,u.z+.359)-.486,
        hypot(u.x,u.y-.03,u.z+.253)-.489,
        hypot(u.x,u.y-.012,u.z+.082)-.519,
        hypot(u.x,u.y-.009,u.z-.086)-.532);
    };
    let lo=-.745,hi=.5;
    for(let j=0;j<12;j++){
      const k=(lo+hi)*.5;
      if(contact(k)>.005)hi=k;else lo=k;
    }
    swing=hi+(.051+.049*wag+.14*abs(kick))*(s<0?.93:.223);
  }
  turn(node,mix(a,swing,air),roll,toe);
}

// Five silk envelopes with individual inertia. In the cradle the bouquet
// recedes in depth. In the breeze the shallow fan faces down the canal.
const silk=[
  [ 0,   -.241,1.422,.377,    0],
  [-.659, .186,1.185,.32,  -23],
  [ .663, .206,1.193,.318,  23],
  [-.862,-.19,  .569,.305, -39],
  [ .864,-.187, .575,.307,  39]
];
const leverFoot=vec(2.303,2.987,3.621);
const pole=(angle,swivel=0)=>vec(0,0,.946).applyQuaternion(quat(angle,0,swivel)).add(leverFoot).add(vec(0,-.036,.046));
const pickup=Math.asin((leverFoot.y-.036-2.03)/.946);
const dockRing=pole(pickup);
const stand=tracks[2](23);
const dockOffset=dockRing.clone().sub(vec(stand.x,stand.y,stand.z))
  .applyQuaternion(quat(stand.pitch,0,stand.yaw).invert());

function bunting(t,beat,over,held,ring){
  const low=gate(t,22.996,23.692,23.938,24.693)+gate(t,34.831,35.594,35.843,36.46);
  const lever=mix(-1.133,pickup,low),azimuth=1.072*(1-step(low,.128,.606));
  const swivel=.075*sin(beat*6)+.036*cos(beat*13);
  const turnOver=gate(t,24.37,25.23,34.249,35.29);
  const tilt=turnOver*(.11*sin(5.187*t)+.056*sin(7.077*t)+.094*puff(t,31.14,.385));
  const angle=over*(.095*sin(3.081*t)+.146*cos(1.37*t));
  const luff=.035*sin(beat*31)+tilt;
  const origin=held?ring:pole(lever,azimuth);
  const spread=quat(luff*.418,swivel*.3+luff*.793,swivel+angle);
  const balloons=silk.map(([x,y,z,r,slant],i)=>{
    const phase=1.409*i+.847,outer=i>2,side=Math.sign(x);
    const gust=.037*cos(beat*18+phase)+turnOver*(.047*sin(3.9*t+phase)+.026*sin(9.17*t+phase));
    const pitch=(outer?.164:i===0?.124:-.093)+.046*cos(beat*12+i);
    const rot=spread.clone().multiply(quat(pitch,slant*deg*mix(.892,1,over)+gust*.55,gust*.556));
    const n=vec(x*mix(.94,1,over)+.124*gust,y*(1.14-.14*over)+.128*gust,z+.018*sin(beat*17+i)+(outer?.125:.044)*low);
    n.applyQuaternion(spread);
    const knot=n.sub(vec(0,0,1.321*r).applyQuaternion(rot));
    // The attachment is the lip of the brass eye that faces this cord.
    const from=vec(.071*sin((i===0?0:i%2===1?-1:1)*(outer?1.064:.532)),0,
                   .071*cos((i===0?0:1)*(outer?1.064:.532)));
    const line=knot.clone().sub(from),length=line.length();
    return {knot,rot,from,length,line:new Quaternion().setFromUnitVectors(up,line.normalize())};
  });
  return function silkPose(key,i,node){
    if(key==='pipe')node.position.z+=.092*valve(i,t);
    if(key==='echo'){
      const age=unit((t-30.77-i*.124)/(1.062-.146*i));
      const swell=step(age,0,.093)*(1-step(age,.46,1)),r=.079+.845*age**.77;
      node.position.z=-.017+.023*swell;
      node.scale.set(r,r,.001+.772*swell);
    }
    if(key==='spray'){
      const a=i*2.399963+.123;
      const lift=.121+.106*(.57+.43*sin(9.445*i)),dt=t-30.769-.069*(.5+.47*cos(a*5.51));
      const span=2*Math.sqrt(2*lift/9.81);
      const u=unit(dt/span);
      const d=.145+u*(.237+.189*(.5+.5*cos(4.17*i)));
      node.position.set(d*cos(a),d*sin(a),4*lift*u*(1-u)-.016);
      node.scale.setScalar(.0001+(.614+.239*cos(i*4.37))*gate(u,0,.114,.682,1));
      turn(node,.096*sin(3*u+a),.542+1.924*u,a);
    }
    if(key==='pivot')turn(node,0,0,azimuth);
    if(key==='lever')turn(node,lever);
    if(key==='socket')node.quaternion.copy(quat(lever,0,azimuth)).invert();
    if(key==='fan'){node.position.copy(origin);node.quaternion.identity()}
    if(key==='line'){
      const p=balloons[i];
      node.position.copy(p.from);node.quaternion.copy(p.line);node.scale.z=p.length;
    }
    if(key==='envelope'){
      node.position.copy(balloons[i].knot);
      node.quaternion.copy(balloons[i].rot);
    }
  };
}

// Shared blocking for the sketch, all four Blender masters and the small
// transparent edition. The action is evaluated only during production.
export function concert(t,v){
  const beat=t*tau/48;
  const held=t>=23.878&&t<=35.696;
  const grip=gate(t,23.015,23.835,35.782,36.339);
  const air=gate(t,24.193,24.882,34.816,35.267);
  const stretch=gate(t,23.668,24.413,35.293,35.903);
  const breath=.012*sin(beat*14);
  const s=v.phase;
  const [x,y,z,yaw,pitch,roll]=flight(t,v);
  // Held by the tail, the courier hangs with the hind feet above the
  // nose. Swing round the chest, leaving the cords pulled straight up.
  const hang=gate(t,24.551,25.529,34.061,35.022)*(.324+.073*sin(4.11*t)-.276*puff(t,30.82,.629));
  const heading=quat(pitch+hang,roll,yaw),inverse=heading.clone().invert();
  const root=vec(x,y,z).add(vec(0,0,.714).applyQuaternion(quat(pitch,roll,yaw)))
                        .sub(vec(0,0,.714).applyQuaternion(heading));
  const world=p=>p.clone().applyQuaternion(heading).add(root);
  const local=p=>p.clone().sub(root).applyQuaternion(inverse);
  const tuck=puff(t,23.724,.147)+puff(t,35.568,.134);
  const worry=gate(t,24.223,25.082,31.197,32.339);
  const fright=puff(t,30.726,.472);
  const blink=max(...[1.011,4.677,7.942,11.612,15.84,19.472,22.124,23.752,26.346,29.381,31.158,33.867,35.533,38.928,43.241,46.712].map(at=>gate(t,at-.067,at-.018,at+.027,at+.109)));
  const body=vec(0,0,.75+breath+.018*cos(2*s-.135)*v.run-.052*tuck+.033*air*cos(t*6.021));
  const bs=quat(.022*v.run*cos(s*2+.193)+.041*air*cos(5.632*t)+.024*tuck,
    .033*sin(s)*v.run+.038*v.lean+.023*air*cos(t*4.87),.011*sin(s)*v.run);
  const bInv=bs.clone().invert();
  // The socket drops into the tuft. Solve the contact in world space,
  // compensating for the slope and the breathing of the mount.
  const latched=gate(t,24.083,24.998,34.687,35.414);
  const carry=vec(.033*sin(t*3.64),.232+.057*sin(3.741*t),1.244+.018*cos(5.116*t))
              .add(vec(0,0,.39+.042*cos(4.23*t)).applyQuaternion(inverse));
  // Freeze the take-off offset during the first few frames of the lift.
  const socket=dockOffset.clone().lerp(carry,latched);
  const ring=world(socket);
  const silkPose=bunting(t,beat,gate(t,23.176,25.417,34.721,36.469),held,ring);
  const lowTail=vec(.059*sin(beat*16),.631,.148);
  const base=lowTail.clone().lerp(vec(0,.257,.506),grip);
  const free=vec(.131*sin(beat*25),.824+.049*cos(beat*21),-.181+.073*sin(beat*15));
  const lifted=socket.clone().add(vec(0,.021,-.096).applyQuaternion(inverse)).sub(body).applyQuaternion(bInv);
  const fingers=free.clone().lerp(lifted,grip);
  fingers.y+=.334*sin(grip*PI);fingers.z+=.228*sin(grip*PI);
  const tail=fingers.clone().sub(base);
  const tuft=new Quaternion().setFromUnitVectors(up,tail.clone().normalize());
  const twist=quat(0,0,.21*sin(beat*14));
  const grasp=bInv.clone().multiply(inverse);
  const heel=gate(t,22.196,22.994,36.006,36.778);
  const bounce=puff(t,22.093,.137)+puff(t,36.844,.137);
  const rider=vec(0,.26,.532).applyQuaternion(bs).add(body);
  const seat=world(rider).lerp(vec(3.04,3.242,3.532),heel);
  seat.z+=.456*4*heel*(1-heel)-.046*bounce;
  const leap=4*heel*(1-heel);
  seat.x+=.472*leap;
  seat.y-=.271*leap;
  const seatQ=heading.clone().multiply(bs).slerp(quat(0,0,-.779),heel);
  const watching=gate(t,22.26,23.02,35.48,36.481);
  const look=.077*cos(beat*7)+.12*sin(beat*4)+.069*sin(s)*v.run;
  const nod=.036*cos(beat*13)+v.run*.033*cos(s*2+.11)-.159*puff(t,4.532,.615);
  const gaze=mix(-.28*sin(yaw)+look,.62+.077*cos(t*2.68)-.154*fright,air);
  const front=mix(nod-.32*pitch,.152+.037*cos(t*5.761)-.166*fright,air);
  const head=quat(front,.045*sin(beat*12)+.062*air*sin(7.6*t),gaze);
  const orb=quat(-front+.071,.054*sin(beat*24),mix(1.221,1.176,air)-gaze);
  const neck=vec(-.094*gaze,mix(-.525,-.476,air),.489-.134*air+.013*sin(beat*18));
  const ballOffset=vec(-.038,-.411,-.701).applyQuaternion(head);
  const carryBall=()=>neck.clone().add(ballOffset).applyQuaternion(bs).add(body);
  // On the inclined decks, raise the orb before the nose reaches the
  // change of grade. It comes back down as the front paws cross the crest.
  const surface=world(carryBall());
  const rise=max(0,...[-.29,0,.29].map(d=>height(surface.x+d*cos(yaw+PI/2),surface.y+d*sin(yaw+PI/2))+.491-surface.z));
  neck.z+=rise*(1-air);
  const ball=carryBall();
  return function play(task,a,b,c,node,p,rest){
    if(task==='courier'){
      node.position.copy(root);node.quaternion.copy(heading);
      return;
    }
    if(task==='silk')return silkPose(a,b,node);
    node.quaternion.copy(rest);
    if(a==='ground'||a==='step')feet(node,a==='ground',b,c,v,air,t,ball);
    if(a==='mount'){node.position.copy(body);node.quaternion.copy(bs)}
    if(a==='head'){
      node.position.copy(neck);
      node.quaternion.copy(head);
    }
    if(a==='orb')node.quaternion.copy(orb);
    if(a==='ear'){
      const fly=air*(.248*sin(t*9.114+.28*b)+.228*fright*sin(t*18.537));
      node.quaternion.multiply(quat(-.101+.154*sin(beat*20+.616*b)+fly,.049*b*sin(beat*14),
        b*(.064*cos(beat*22+.84*b)+fly*.519-.268*air)));
    }
    if(a==='worry'){
      node.quaternion.multiply(quat(.019,.091*b+.363*b*worry-.193*b*fright+.041*cos(beat*11)));
      node.position.z+=.009*(cos(beat*13)+.741*b*sin(beat*18))+.016*fright-.016*blink;
    }
    if(a==='pupil'){
      node.position.x+=-.012*b+.008*sin(beat*13)+.011*air*cos(3.694*t);
      node.position.z-=.009*worry-.015*fright+.006*cos(beat*17);
      node.position.y+=.0009*(node.position.x**2+node.position.z**2)/.00035;
      node.scale.setScalar(1-.211*fright);
    }
    if(a==='lid')node.scale.z=(1+.09*fright)*(1-.9997*blink);
    if(a==='squint')node.scale.setScalar(.0001+step(blink,.698,.964));
    if(a==='drop'){
      const slide=.047-.083*step(t,26.548,30.95);
      node.position.z+=slide;node.position.y+=.385*slide;
      node.scale.setScalar(.0001+gate(t,26.238,26.933,31.329,31.758)*(1.046+.068*cos(beat*21)));
    }
    if(a==='tail'){
      node.position.copy(base);node.quaternion.copy(tuft);
      node.scale.z=tail.length()/.368;
    }
    if(a==='grip'){
      node.position.copy(fingers);
      node.quaternion.copy(tuft).multiply(twist).slerp(grasp,grip);
    }
    if(a==='seat'){
      node.position.copy(local(seat));
      node.quaternion.copy(inverse).multiply(seatQ);
    }
    if(a==='conduct'){
      // The baton gives a low preparation, a quick downbeat and a slower
      // lift. The open hand mirrors the arc of the balloon flight.
      const upstroke=beat*96-.7,down=sin(upstroke)+.26*sin(2*upstroke+.653);
      const cue=puff(t,23.945,.343)+puff(t,30.916,.531);
      const rest=gate(t,2.523,3.263,5.112,5.707)+gate(t,20.157,20.837,23.702,23.948)+gate(t,35.778,36.033,37.916,38.366);
      if(b<0)turn(node,mix(-.148+.258*down-.119*watching-.307*cue,.489+.062*down,rest),-.057+.068*cos(beat*48),-.271+.109*sin(beat*48)+.134*rest+.603*rest*heel);
      else turn(node,-.116+.228*sin(beat*48+.523)-.063*watching-.301*cue,.064+.117*cos(beat*24),.305+.111*sin(beat*24));
    }
    if(a==='maestro'){
      const count=sin(beat*26+.47);
      node.quaternion.multiply(quat(-.037+.094*count+.203*watching-.352*watching*stretch,
             .063*cos(beat*12),mix(-.373*sin(yaw)+look,.221*sin(5.173+t*.879)+.106,watching)));
    }
  };
}
