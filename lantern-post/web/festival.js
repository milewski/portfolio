// Blocking for the free-flying PHP courier. Only the Blender production
// pass evaluates the poses below. The viewer samples the finished actions.
import {Euler,Quaternion,Vector3} from 'three';
import {valve} from './nocturne.js';
import {impacts} from './tailwind.js';
const {sin,cos,PI,max,min,abs,exp,hypot}=Math;
const tau=PI*2,deg=PI/180;
const unit=x=>max(0,min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
function step(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const gate=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
const puff=(t,c,w)=>exp(-(((t-c)/w)**2));
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const e=new Euler(),up=vec(0,0,1);
const quat=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(e.set(x,y,z,'ZYX'));
const turn=(o,x=0,y=0,z=0)=>o.quaternion.setFromEuler(e.set(x,y,z,'ZYX'));

// Two unequal loops over the mill race. The breeze can turn PHP around,
// well away from the road, the organ and the conductor's arrival.
const sky=[
  // seconds, east, north, height, heading, pitch, bank
  [0,     1.39,-2.02, 2.76,-34, .046,-.055],
  [2.41,  2.86,-1.38, 2.02,-62,-.056, .111],
  [4.67,  1.34,-2.77, 2.64,-76, .054,-.062],
  [6.32,  -.61,-3.42, 2.16,-65,-.027, .016],
  [7.38, -1.58,-3.55, 2.48,-58, .038,-.068],
  [8.32, -1.82,-3.21, 1.85,-38,-.063, .127],
  [9.61, -1.52,-2.58, 2.09,-17, .065, .042],
  [11.02, -.27,-1.65, 2.67,-29, .046,-.115],
  [13.13, 1.45,-2.36, 2.18,-44,-.035, .101],
  [15.47, 2.75,-2.01, 2.61,-71, .048,-.055],
  [18.04, 1.65,-1.36, 2.97,-73, .006, .114],
  [20.13, -.42,-2.57, 2.27,-59,-.083,-.106],
  [21.96,-1.89,-2.32, 2.81,-34, .127,-.098],
  [23.74,-1.44,-1.47, 2.38,-17,-.074, .054],
  [25.26,  .45,-1.29, 2.95,-28, .041, .131],
  [26.58, 1.67,-1.47, 2.36,-48,-.045, .058],
  [27.35, 1.73,-1.89, 2.57,-42, .109, .036],
  [28.40, 1.07,-3.06, 2.00,-56,-.018,-.066],
  [29.44, -.05,-3.64, 2.22,-61,-.034,-.022],
  [30.32,-1.54,-3.66, 2.57,-54, .046, .091],
  [31.27,-1.94,-3.29, 2.02,-31,-.061, .046],
  [32.66,-1.26,-2.69, 2.19,-21, .064,-.073],
  [34.31,  .31,-1.73, 2.85,-46, .077,-.111],
  [35.98, 2.32,-1.47, 2.21,-67,-.053, .106],
  [37.95, 1.54,-2.89, 2.71,-78, .042,-.137],
  [40.26,-.647,-3.19, 1.79,-65, .086, .023],
  [42.43,-1.96,-2.43, 2.34,-41,-.039, .119],
  [44.29,-1.26,-1.41, 2.73,-22, .077,-.084],
  [46.56,  .22,-2.47, 2.24,-44,-.029, .061],
  [48,    1.39,-2.02, 2.76,-34, .046,-.055]
];
export function flight(t){
  const k=min(sky.length-2,sky.findLastIndex(v=>t>=v[0]));
  const a=sky[k],b=sky[k+1],span=b[0]-a[0],u=(t-a[0])/span,v=1-u;
  function tangent(i,j){
    const m=sky[i],left=sky[i-1]??sky.at(-2),right=sky[i+1]??sky[1];
    const p=(m[j]-left[j])/((48+m[0]-left[0])%48),n=(right[j]-m[j])/((48+right[0]-m[0])%48);
    return p*n<=0?0:2*p*n/(p+n);
  }
  const c=j=>mix(a[j],b[j],u*u*(3-2*u))+span*u*v*(v*tangent(k,j)-u*tangent(k+1,j));
  return [c(1),c(2),c(3),c(4)*deg,c(5),c(6)];
}

function feet(node,s,end,beat,orb,scare,open){
  const front=end<0;
  const wag=sin(beat*48+.91*s+2.5*end),kick=sin(beat*115+1.63*s+.7*end)*scare;
  const roll=s*((front?-.091:.038)+.087*wag-.22*open),toe=s*(front?.215:.153);
  node.position.set(s*((front?.256:.237)+.068*open),front?-.215:.499,
                    .588+(front?.088:0)+.041*wag+.054*kick+.053*open);
  let swing=-.264+wag*.33+kick*.43;
  if(front){
    // Solve the embrace in each forefoot's frame, including the nails.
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
    swing=mix(hi+(.051+.049*wag+.14*abs(kick))*(s<0?.93:.223),.48+.24*kick,open);
  }
  turn(node,swing,roll,toe);
}

// All five envelopes follow the keeper with distinct, periodic lags.
const silk=[
  [ 0,   -.241,1.422,.377,    0],
  [-.659, .186,1.185,.32,  -23],
  [ .663, .206,1.193,.318,  23],
  [-.862,-.19,  .569,.305, -39],
  [ .864,-.187, .575,.307,  39]
];
function bunting(t,beat,age,ring){
  const lever=-1.13+.093*sin(beat*7),azimuth=1.071+.097*cos(beat*11);
  const swivel=.075*sin(beat*6)+.036*cos(beat*13);
  const tilt=.11*sin(beat*40)+.056*sin(beat*54)+.11*puff(age,.37,.32);
  const angle=.095*sin(beat*24)+.146*cos(beat*11)-.375*gate(age,-1.7,-.63,.71,1.5);
  const luff=.035*sin(beat*31)+tilt;
  const spread=quat(luff*.418,swivel*.3+luff*.793,swivel+angle);
  const balloons=silk.map(([x,y,z,r,slant],i)=>{
    const phase=1.409*i+.847,outer=i>2;
    const gust=.037*cos(beat*18+phase)+.047*sin(30*beat+phase)+.026*sin(70*beat+phase);
    const pitch=(outer?.164:i===0?.124:-.093)+.046*cos(beat*12+i);
    const rot=spread.clone().multiply(quat(pitch,slant*deg+gust*.55,gust*.556));
    const n=vec(x+.124*gust,y+.128*gust,z+.018*sin(beat*17+i));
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
      const progress=unit((age-i*.124)/(1.062-.146*i))*(1-step(age,1.2,1.5));
      const swell=step(progress,0,.093)*(1-step(progress,.46,1))*(1-step(age,1.15,1.2)),r=.079+.845*progress**.77;
      node.position.set(landing.x+1.956,landing.y+4.5,-.017+.023*swell);
      node.scale.set(r,r,.001+.772*swell);
    }
    if(key==='spray'){
      const a=i*2.399963+.123;
      const lift=.121+.106*(.57+.43*sin(9.445*i)),dt=age-.069*(.5+.47*cos(a*5.51));
      const span=2*Math.sqrt(2*lift/9.81);
      const u=unit(dt/span)*(1-step(age,1.2,1.5));
      const d=.145+u*(.237+.189*(.5+.5*cos(4.17*i)));
      node.position.set(landing.x+1.956+d*cos(a),landing.y+4.5+d*sin(a),4*lift*u*(1-u)-.016);
      node.scale.setScalar(.0001+(.614+.239*cos(i*4.37))*gate(u,0,.114,.682,1)*(1-step(age,1.15,1.2)));
      turn(node,.096*sin(3*u+a),.542+1.924*u,a);
    }
    if(key==='pivot')turn(node,0,0,azimuth);
    if(key==='lever')turn(node,lever);
    if(key==='socket')node.quaternion.copy(quat(lever,0,azimuth)).invert();
    if(key==='fan'){node.position.copy(ring);node.quaternion.identity()}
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


// All stages use the same chest, head and eye transforms. Re-sample these
// at the release to carry world momentum into the independent fall.
const release=-.68,landing=vec(-3.58,-4.302,.331);
const atRest=quat(.06,.33,-.12);
function pose(t,age){
  const beat=t*tau/48,air=gate(age,-1.036,-.713,1.797,2.112);
  const startle=puff(age,-.54,.24)+puff(age,.046,.189)+.83*puff(age,1.896,.169);
  const strain=puff(age,-1.092,.229)+.79*puff(age,1.961,.145);
  const [x,y,z,yaw,pitch,roll]=flight(t);
  const hang=.315+.079*sin(beat*31)-.164*strain+.105*startle;
  const heading=quat(pitch+hang,roll,yaw),inverse=heading.clone().invert();
  const root=vec(x,y,z).add(vec(0,0,.714).applyQuaternion(quat(pitch,roll,yaw)))
                        .sub(vec(0,0,.714).applyQuaternion(heading));
  // Slip into the open water west of the paddles and the ducklings.
  root.x-=.51*gate(age,-1.625,-.63,.212,1.484);
  root.y+=.11*gate(age,-1.625,-.63,1.82,3.574);
  const body=vec(0,0,.75+.012*sin(beat*14)+.033*cos(beat*46)-.069*strain+.054*startle);
  const bs=quat(.041*cos(beat*43)+.066*startle,.023*cos(beat*37)+.038*strain*sin(beat*135));
  const gaze=.62+.077*cos(beat*20)-.16*startle-.148*air;
  const front=.146+.037*cos(beat*44)+.025*strain-.341*air-.173*gate(age,-.68,-.514,-.31,-.013);
  const head=quat(front,.045*sin(beat*12)+.062*sin(beat*58)+.041*strain*sin(beat*181),gaze);
  const neck=vec(-.094*gaze,-.476-.042*air,.355+.013*sin(beat*18)+.066*air-.038*strain);
  const neckQ=heading.clone().multiply(bs).multiply(head);
  const neckP=neck.clone().applyQuaternion(bs).add(body).applyQuaternion(heading).add(root);
  const slip=gate(age,-.968,release,1.76,2.047);
  const offset=vec(-.038+.118*slip,-.411+.149*slip,-.701-.046*slip);
  const held=offset.clone().applyQuaternion(neckQ).add(neckP);
  const orb=quat(-front+.071,.103*sin(beat*24)+.189*strain*sin(beat*122),1.176-gaze);
  return {root,heading,inverse,body,bs,head,neck,neckP,neckQ,held,orb,air,startle,strain};
}

// The globe is parented to the head for convenient editing. During a fall
// solve its local transform from a ballistic path in the village frame.
const launches=impacts.map(t=>{
  const v=pose(t+release,release);
  return {p:v.held,q:v.neckQ.multiply(v.orb)};
});
function falling(v,age,pass){
  const p=v.held.clone(),q=v.orb.clone(),toLocal=v.neckQ.clone().invert();
  if(age>=release&&age<1.795){
    const u=unit((age-release)/-release),launch=launches[pass];
    p.copy(launch.p).lerp(landing,u);
    p.z+=.5*9.81*release*release*u*(1-u);
    const catchUp=step(age,1.037,1.795);
    p.lerp(v.held,catchUp);
    p.addScaledVector(vec(.18,.486,0).applyQuaternion(v.neckQ),puff(age,1.551,.148)*(1-step(age,1.68,1.795)));
    p.z+=.083*sin(PI*catchUp);
    q.copy(launch.q).slerp(atRest,step(u,0,1)).multiply(quat(0,-tau*step(u,0,1),0));
    q.slerp(v.neckQ.clone().multiply(v.orb),catchUp).premultiply(toLocal);
  }
  return {p:p.sub(v.neckP).applyQuaternion(toLocal),q};
}

// Each glazed piece tumbles about its own centre. Expand away from the
// impact, skip once over the surface, then spiral up to the waiting trunk.
function shard(node,i,p,age){
  if(age<=0||age>=1.673)return;
  const radial=p.clone().applyQuaternion(atRest);
  const a=Math.atan2(radial.y,radial.x),delay=.067*(1+sin(4.11*i));
  const height=.31+.55*(.5+.5*sin(8.23*i)),hop=2*Math.sqrt(2*height/9.81);
  const u=unit(age/hop),bounce=unit((age-hop)/.282);
  const meet=step(age,.888+delay,1.502+delay);
  const spread=(1-meet)*(1-(1-unit(age/1.106))**2);
  const reach=.503+.136*cos(i*7.91)+.147*radial.z;
  const angle=a+.164*sin(5.61*i)*u+1.322*meet;
  // The low arc spreads across the current, clear of the canoe's oars,
  // the stone wall and the butterfly passing just downstream.
  const drift=vec(reach*cos(angle),(.292+.038*sin(angle))*reach*sin(angle),0).multiplyScalar(spread);
  drift.z=(1-meet)*(4*height*u*(1-u)+.384*bounce*(1-bounce)-(.115+radial.z)*u);
  node.position.add(drift.applyQuaternion(atRest.clone().invert()));
  const spin=unit(age/(hop+.267));
  turn(node,(1-meet)*(2.83+1.724*cos(3.51*i))*spin,
       (1-meet)*sin(3.16*i+.65)*spin*5.183,4.52*(1-meet)*sin(6.71*i)*spin);
}

export function concert(t){
  const beat=t*tau/48,pass=t<18?0:1,age=t-impacts[pass];
  const v=pose(t,age),{root,heading,inverse,body,bs,head,neck,air,startle,strain}=v;
  const bInv=bs.clone().invert();
  const socket=vec(.033*sin(beat*28),.232+.057*sin(beat*29),1.244+.018*cos(beat*39))
              .add(vec(0,0,.39+.042*cos(beat*32)).applyQuaternion(inverse));
  // Roll the fan north to keep the outer balloon clear of the paper plane
  // even when the flight and dispatch clocks reach the bend together.
  socket.addScaledVector(vec(.073,.294,0).applyQuaternion(inverse),gate(age,-1.67,-.76,.77,1.55));
  const ring=socket.clone().applyQuaternion(heading).add(root);
  const silkPose=bunting(t,beat,age,ring);
  const base=vec(0,.257,.506);
  const fingers=socket.clone().add(vec(0,.021,-.096).applyQuaternion(inverse)).sub(body).applyQuaternion(bInv);
  const tail=fingers.clone().sub(base);
  const tuft=new Quaternion().setFromUnitVectors(up,tail.clone().normalize());
  const grasp=bInv.clone().multiply(inverse);
  const worry=.336+.18*cos(beat*12)+.541*gate(age,-4.35,-2.092,1.94,2.754);
  const blink=max(...[1.011,4.677,6.381,8.019,10.22,11.612,15.84,19.472,22.124,23.752,
    26.346,29.381,30.889,32.711,33.867,35.533,38.928,43.241,46.712]
    .map(at=>gate(t,at-.067,at-.018,at+.027,at+.109)));
  const orb=falling(v,age,pass);
  const ball=orb.p.clone().applyQuaternion(head).add(neck).applyQuaternion(bs).add(body);
  const gasp=gate(age,-.943,-.783,1.662,1.928);
  return function play(task,a,b,c,node,p,rest){
    if(task==='courier'){
      node.position.copy(root);node.quaternion.copy(heading);
      return;
    }
    if(task==='silk')return silkPose(a,b,node);
    node.quaternion.copy(rest);
    if(a==='step')feet(node,b,c,beat,ball,startle,gate(age,-1.309,-.948,1.801,2.165));
    if(a==='mount'){node.position.copy(body);node.quaternion.copy(bs)}
    if(a==='head'){node.position.copy(neck);node.quaternion.copy(head)}
    if(a==='orb'){
      node.position.copy(orb.p);node.quaternion.copy(orb.q);
      const squash=.068*puff(age,-.655,.071)+.053*puff(age,1.817,.064)-.062*puff(age,-.367,.101);
      node.scale.set(1+squash*.5,1+squash*.5,1-squash);
    }
    if(a==='shard')shard(node,b,p,age);
    if(a==='ear'){
      const fly=.245*sin(beat*70+.28*b)+.284*startle*sin(beat*139);
      node.quaternion.multiply(quat(-.101+.154*sin(beat*20+.616*b)+fly,.049*b*sin(beat*14),
        b*(.064*cos(beat*22+.84*b)+fly*.519-.236-.18*startle)));
    }
    if(a==='worry'){
      node.quaternion.multiply(quat(.019,.091*b+.378*b*worry-.247*b*startle+.041*cos(beat*11)));
      node.position.z+=.011*(cos(beat*13)+.741*b*sin(beat*18))+.021*startle-.016*blink;
    }
    if(a==='pupil'){
      node.position.x+=-.013*b+.008*sin(beat*13)+.009*cos(beat*28);
      node.position.z-=.009*worry+.012*air+.006*cos(beat*17);
      node.position.y+=.0009*(node.position.x**2+node.position.z**2)/.00035;
      node.scale.setScalar(1-.322*startle-.094*air);
    }
    if(a==='lid'){
      const wide=1+.16*startle;
      node.scale.set(wide,1,wide*(1-.9997*blink));
    }
    if(a==='squint')node.scale.setScalar(.0001+step(blink,.698,.964));
    if(a==='grin')node.scale.setScalar(1-.9999*gasp);
    if(a==='gasp')node.scale.setScalar(.0001+gasp*(1+.241*startle));
    if(a==='shiver'){
      node.scale.setScalar(.0001+gate(age,-1.242,-1.112,-.71,-.472)+puff(age,1.946,.105));
      node.rotateY(.094*sin(beat*164));
    }
    if(a==='drop'){
      const slide=.047-.083*step(age,-4.252,.15);
      node.position.z+=slide;node.position.y+=.385*slide;
      node.scale.setScalar(.0001+gate(age,-4.692,-3.874,.54,.969)*(1.121+.078*cos(beat*21)));
    }
    if(a==='tail'){
      node.position.copy(base);node.quaternion.copy(tuft);
      node.scale.z=tail.length()/.368;
    }
    if(a==='grip'){node.position.copy(fingers);node.quaternion.copy(grasp)}
  };
}
