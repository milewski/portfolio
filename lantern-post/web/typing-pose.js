// Authoring controls for the Blender actions, evaluated in the machine
// room's local frame. The player reads the saved actions, not this solver.
import {Vector3,MathUtils} from 'three';
import {score,correction,firstFix,fixInterval} from './typing-cues.js';
import {chart,strokes,strike,backspace} from './typing-score.js';
const {sin,cos,PI,abs}=Math;
const {lerp,smootherstep:step}=MathUtils;
const pulse=(u,a,b,c,d)=>step(u,a,b)-step(u,c,d);
const loop=(n,d)=>n-Math.floor(n/d)*d;
const axes=new Vector3(0,0,1),pivot=new Vector3(),end=new Vector3();
const along=new Vector3(),bend=new Vector3(),elbow=new Vector3(),wrist=new Vector3(),delta=new Vector3();
const rigMap=new WeakMap();
export const roles=new Set(['typeDigit','typeSmile','typeSigh','typeScowl','typeBrow','typeCheek',
  'keystroke','typeEye','reach','forearm','pawKeys']);
export function isTypist(item){
  const [role,,job]=item.anim||[];
  return roles.has(role)||job==='type'||item.name==='Unsloth • blink';
}
export function typist(rigs){
  if(rigMap.has(rigs))return rigMap.get(rigs);
  const pair=s=>({s,keys:[],digits:[]});
  const actor={hands:[pair(-1),pair(1)],blinks:[],parts:[]};
  for(const r of rigs){
    const {o,node}=r;
    if(!isTypist(o))continue;
    actor.parts.push(r);
    const [role,s,i,,mark]=o.anim;
    if(role==='blink'){actor.blinks.push(r);continue}
    if(role==='keystroke'){
      r.point=new Vector3(...mark);
      actor.hands[+(s>0)].keys[i]=r;
    }else if(role==='typeDigit')actor.hands[+(s>0)].digits[i+1]=node;
    else if(['reach','forearm','pawKeys','typeEye','typeBrow','typeCheek'].includes(role))
      actor.hands[+(s>0)][role]=r;
    else actor[role]=r;
  }
  rigMap.set(rigs,actor);
  return actor;
}

// A two-bone arm with an outward elbow pole. The cuff ends inside the
// fur, while the cap is anchored to the rotating shoulder of the jacket.
function link(node,a,b,length){
  delta.subVectors(b,a);
  node.position.copy(a);
  node.scale.set(1,1,delta.length()/length);
  node.quaternion.setFromUnitVectors(axes,delta.normalize());
}
export function closeArm(arm,jacket){
  const {s,pawKeys:{node:paw}}=arm;
  pivot.set(-s*.324,-.013,.536).multiply(jacket.scale).applyQuaternion(jacket.quaternion).add(jacket.position);
  wrist.set(0,.092,.019).applyQuaternion(paw.quaternion).add(paw.position);
  along.subVectors(wrist,pivot);
  const span=along.length();
  along.normalize();
  bend.set(-s*.83,.29,-.74);
  bend.addScaledVector(along,-along.dot(bend)).normalize();
  const flex=Math.sqrt(Math.max(.022,.318-.248*span*span));
  elbow.copy(pivot).addScaledVector(along,.48*span).addScaledVector(bend,flex);
  link(arm.reach.node,pivot,elbow,.5);
  link(arm.forearm.node,elbow,wrist,.56);
}

// Fingertip belongs to the key's column. Keeping most of the lateral
// work in the fingers lets the wrist arc between rows instead of jumping.
function digit(key,s){return s*Math.min(1,Math.max(-1,3-key%7))}
function note(serial){
  const item=chart[loop(serial,strokes)];
  return {key:item.key,frame:item.frame+Math.floor(serial/strokes)*2880};
}
function phrase(t,s){
  const n=strike(t).serial;
  const a=note((n&1)===+(s>0)?n:n-1),b=note((n&1)===+(s>0)?n+2:n+1);
  return {a,b,f:t*60};
}
const pressed=d=>pulse(d,-2,0,.7,3);
const curling=d=>pulse(d,-5,-.7,1,5.8);
function fingerTip(index,angle,orient){
  end.set(.063*index,-.048-.127*cos(angle)+.084*sin(angle),-.006-.127*sin(angle)-.084*cos(angle));
  return end.applyQuaternion(orient);
}
const origin=new Vector3(),arrival=new Vector3();
function playHand(arm,{a,b,f},breath,level=0){
  const {pawKeys:{node:paw},s,keys,digits}=arm;
  const da=f-a.frame,db=f-b.frame;
  const u=step(f,a.frame+2.83,b.frame-3.31);
  const from=digit(a.key,s),to=digit(b.key,s);
  const weight=lerp(from,to,u),acc=sin(PI*u);
  const pressure=pressed(da)+pressed(db);
  const contact=curling(da)+curling(db);
  const rise=(1-contact)*(.023+.009*level)+(.009+.006*level)*acc;
  const angles=[];
  for(let k=-1;k<=1;k++){
    const strike=(from===k?curling(da):0)+(to===k?curling(db):0);
    const rest=-.185-.055*abs(k)-.052*acc+.026*sin(breath*2.1+k*.9);
    const angle=lerp(rest,.092+.043*level,strike);
    angles.push(angle);
    digits[k+1].rotation.set(angle,0,0);
  }
  const roll=.063*weight+.016*sin(breath*2.3+s);
  const yaw=s*(.097+.033*acc+.026*sin(breath*1.7))-.052*weight;
  paw.rotation.set(.029-.066*acc+.039*contact,roll,yaw,'ZYX');
  origin.copy(keys[a.key].point).sub(fingerTip(from,angles[from+1],paw.quaternion));
  arrival.copy(keys[b.key].point).sub(fingerTip(to,angles[to+1],paw.quaternion));
  paw.position.lerpVectors(origin,arrival,u);
  paw.position.z+=rise-pressure*.0106;
  paw.position.y+=.012*acc;
  paw.position.x-=s*.008*acc;
  keys[a.key].node.position.z-=.0106*pressed(da);
  keys[b.key].node.position.z-=.0106*pressed(db);
}

function expression(actor,scan,dip,anger,wide,huff,blink){
  const {hands,typeSmile,typeSigh,typeScowl}=actor;
  const smile=(1-step(anger,.12,.47))*(1-huff);
  const scowl=step(anger,.13,.48)*(1-huff);
  const set=(r,x)=>r.node.scale.setScalar(.0001+.9999*x);
  set(typeSmile,smile);
  set(typeSigh,huff);
  set(typeScowl,scowl);
  const open=(1-.988*blink)*(1+.047*wide-.337*anger);
  const shut=step(blink,.68,.982);
  for(const r of actor.blinks){
    // Sink the cornea into the mask as the lash folds across the eye.
    // This also hides the catchlights when seen from above or in profile.
    r.node.scale.set(1,.999-.713*shut,Math.max(.009,open));
    r.node.position.copy(r.p);
    r.node.position.y+=.02*shut;
  }
  for(const {s,typeBrow:b,typeEye:e,typeCheek:c} of hands){
    b.node.position.copy(b.p);
    b.node.position.z+=.124*(open-1)+(.014*wide-.037*anger+s*.003*scan)*open;
    b.node.position.y-=.036*anger*(1-shut)+.028*blink;
    b.node.rotation.set(0,(-s*.621*anger+.041*scan)*(1-blink),.223*s);
    b.node.scale.set(1,1-.353*blink,(1-.49*anger)*(1-.59*blink));
    e.node.position.copy(e.p);
    e.node.position.x+=.016*scan-s*.003;
    e.node.position.z+=.003-.008*dip+.006*wide;
    set(c,.0001+.998*step(anger,.18,.89));
  }
}
function reset(actor){
  for(const {node,p,q,s} of actor.parts){
    node.position.copy(p);node.quaternion.copy(q);node.scale.copy(s);
  }
}
function look(actor,yaw,tilt,roll,lean,sway,nod){
  const {head,body}=actor;
  body.node.position.z+=nod;
  body.node.position.y-=lean*.12;
  body.node.rotation.set(lean,.018*sway,-.13962634+.058*sway,'ZYX');
  head.node.rotation.set(tilt,roll,yaw,'ZYX');
}
export function typeDay(rigs,time){
  const actor=typist(rigs);
  // Partial fast-forward passes omit either the head or the jacket.
  // The desk already has its complete pose from the primary pass.
  if(!actor.body||!actor.head||!actor.hands[0].pawKeys)return;
  reset(actor);
  const t=loop(time,48),a=t*2*PI/48;
  const bar=loop(t,12);
  // Follow the LG, glance down at a chord, look up to review the line.
  // Neither the breathing cycle nor the glance can break wrist contact.
  const dip=pulse(bar,2.26,2.84,3.3,3.98)+.846*pulse(bar,7.145,7.716,8.741,9.36);
  const sway=.56*sin(7*a)+.354*sin(11*a+.3);
  const scan=.49*sin(17*a)+.326*sin(31*a+.81);
  const rhythm=.5*sin(48*a)+.21*cos(69*a);
  const nod=.011*sin(12*a)+.004*rhythm;
  const lean=.077+.025*sin(9*a)-.014*sway+.054*dip;
  look(actor,-.437+.051*scan+.046*sway+.498*dip,.014+.023*cos(17*a)+.029*rhythm+.289*dip,
       .034*sin(11*a)+.033*scan-.048*dip,lean,sway,nod);
  const blink=pulse(bar,2.413,2.49,2.518,2.613)+pulse(bar,6.136,6.207,6.246,6.345)+
              pulse(bar,9.009,9.077,9.107,9.201)+pulse(bar,9.279,9.338,9.357,9.438);
  expression(actor,-.89+.15*scan+.94*dip,dip,0,0,0,blink);
  for(const arm of actor.hands){
    playHand(arm,phrase(t,arm.s),sin(a*17)+.64*sin(a*31));
    closeArm(arm,actor.body.node);
  }
}

// Three distinct performances for a visitor leaning on the split board.
// Every cut ends with the right claw poised over the real Backspace switch.
// The left paw can point, open or curl while the right answers the typo.
function airborne(arm,x,y,z,pitch,roll,yaw,curl,point=0){
  const {s,pawKeys:{node:paw}}=arm;
  paw.position.set(x,y,z);
  paw.rotation.set(pitch,roll,yaw,'ZYX');
  arm.digits.forEach((digit,k)=>{
    const relative=(k-1)*s;
    const finger=relative===1?point:0;
    digit.rotation.set(curl*(1-finger)-.42*finger+.043*relative,.036*relative,.125*(k-1));
  });
}
function poised(arm,mood,frame=0){
  const {beat}=score[mood];
  const a=beat*(Math.floor(frame/beat+.5)-.5);
  playHand(arm,{a:{key:backspace,frame:a},b:{key:backspace,frame:a+beat},f:frame},0,mood*.45);
}
function impatient(arm,mood,phase=0){
  const strength=(mood-1)/2;
  airborne(arm,.827+.028*sin(phase),-.178+.037*strength+.027*sin(phase*2),
    1.024+.041*strength+.022*sin(phase*3),.121+.087*sin(phase*2),-.21,-.174,.113+.173*strength);
}
function lift(arm,k,pose){
  const {pawKeys:{node:paw},digits}=arm;
  const p=paw.position.clone(),q=paw.quaternion.clone(),f=digits.map(d=>d.quaternion.clone());
  pose();
  paw.position.lerp(p,1-k);
  paw.quaternion.slerp(q,1-k);
  digits.forEach((d,i)=>d.quaternion.slerp(f[i],1-k));
}
function returning(arm,mood){
  if(arm.s>0)poised(arm,mood);
  else impatient(arm,mood);
}
function erase(actor,mood,f){
  const {beat}=score[mood];
  const a=f*2*PI/(beat*6);
  const impact=(1-cos(a*6))*.5;
  const heat=[0,.092,.58,.974][mood];
  look(actor,-.454+.046*sin(a),.134+.024*sin(2*a)+.029*impact,.061+.021*sin(a),
       .108+.018*impact,.21*sin(a),-.009*impact);
  expression(actor,-.739+.165*sin(a),.32,heat,0,0,pulse(f/beat,2.4,2.79,2.868,3.37));
  for(const arm of actor.hands){
    if(arm.s>0)poised(arm,mood,f);
    else impatient(arm,mood,a);
  }
}
function react(actor,mood,f){
  const duration=score[mood].look.duration;
  const u=f/duration;
  // Let go of the current chord, take in the error, then break the
  // fourth wall. Exit via the same shoulder and wrist pose as erase().
  const wake=pulse(u,0,.24,.41,.663);
  const turn=pulse(u,.041,.294,.623,1);
  const up=pulse(u,.117,.326,.549,.904);
  const recoil=pulse(u,.046,.198,.294,.565);
  const glare=pulse(u,.161,.411,.7,.994);
  const wince=pulse(u,.034,.128,.158,.251);
  const back=pulse(u,.64,.819,.86,1);
  const small=mood===1,big=mood===3;
  const shake=glare*sin((u-.294)*PI*(big?10:6));
  const yaw=small?.512*turn:1.025*turn+(big?.12:.053)*shake;
  const heat=small?.092:lerp(mood===2?.58:.974,1,glare);
  const tilt=small?-.179*wake+.177*back:-.156*turn+.132*back-(big?.106*recoil:.023*shake);
  const roll=small?-.296*glare:(big?.109*shake:-.183*glare+.037*shake);
  const lean=small?.075:big?.156:.119;
  look(actor,-.454+yaw,.134+tilt,.061+roll,.108-lean*turn+.05*back,
       (big?.586:.851)*turn+.247*shake,(small?.012:.018)*recoil+(big?.029:.009)*up-.026*back);
  const blink=wince+(big?pulse(u,.636,.697,.738,.817):0);
  const huff=small?wake:big?pulse(u,.221,.303,.466,.527):pulse(u,.407,.466,.512,.567);
  expression(actor,-.739+turn*(small?1:1.35),.32-.386*turn,heat,wake,huff,blink);
  for(const arm of actor.hands){
    const s=arm.s;
    returning(arm,mood);
    if(small){
      lift(arm,up,()=>airborne(arm,.389-s*.451,-.109,1.17+.072*recoil-.049*s,
        -.453,-s*.147,.281*s,-.169));
    }else if(!big&&s<0){
      // A wagging index. Hold the outer two claws firmly tucked.
      const wag=sin(2*PI*(u-.29)*3.411);
      lift(arm,pulse(u,.072,.329,.621,.937),()=>airborne(arm,1.113+.052*wag,-.024,
        1.667+.084*cos(u*31),-1.742+.169*wag,-.318+.368*wag,-.177,.86,1));
    }else if(big){
      // Lead with the shoulders. The two palms follow a few frames apart.
      const v=u+.021*s;
      lift(arm,pulse(v,.062,.332,.598,.93),()=>airborne(arm,
        .412-s*(.852+.092*shake),.303+.062*shake,1.951+.084*sin(21*v)+.082*recoil,
        -2.066-.326*shake,-.549*s,.35*s,-.126+.224*shake));
    }else{
      lift(arm,up,()=>airborne(arm,-.177,-.208,1.037+.052*shake,-.213,.134,.099,.142));
    }
  }
}
function fix(actor,mood,f){
  const release=step(f,5,41);
  const heat=[0,.092,.58,.974][mood]*(1-step(f,6,36));
  const drift=pulse(f,0,13,18,36);
  look(actor,-.454+.018*release+.304*drift,.134-.096*release+.146*drift,
       .061-.097*release,.108-.048*release,.19*drift,-.012*drift);
  expression(actor,-.739+.228*drift,.32+.24*drift,heat,0,0,pulse(f,18,22,23,28));
  for(const arm of actor.hands){
    const offset=+(arm.s>0),first=firstFix+offset*fixInterval;
    const a={key:correction[offset].key,frame:first};
    const b={key:correction[offset+2].key,frame:first+2*fixInterval};
    returning(arm,mood);
    lift(arm,step(f,0,first-3),()=>playHand(arm,{a,b,f},.317,mood*.32));
  }
}

export function typeIncident(rigs,cue,frame){
  if(cue.kind==='type')return typeDay(rigs,frame/60);
  const actor=typist(rigs);
  reset(actor);
  ({look:react,erase,repair:fix})[cue.kind](actor,cue.mood,frame);
  for(const arm of actor.hands)closeArm(arm,actor.body.node);
}
