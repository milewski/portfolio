// A letter is passed between the paper pincer, cancellation die and drop slot.
// Every contact and reaction is derived from the same time, including scrubbing.
import {Euler,Quaternion,Vector3} from 'three';
const {PI,sin,cos,exp}=Math,half=PI*.5;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const pulse=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const bump=(t,a,b)=>exp(-(((t-a)/b)**2));
const vec=()=>new Vector3(),v=vec(),Z=new Vector3(0,0,1),e=new Euler();
const wrist=vec(),paper=vec(),crimp=vec(),tool=vec(),head=vec(),spindle=vec();
const claws=new Quaternion(),envelope=new Quaternion(),derby=new Quaternion(),mallet=new Quaternion();
const elbows=[vec(),vec()],sockets=[vec(),vec()];
const pose={};
function prepare(t,fear=0,hop=0,watched=0,flinch=0){
  const now=((t%8)+8)%8;
  const up=pulse(now,.689,1.474,2.385,3.317),read=pulse(now,1.173,1.788,2.103,2.737);
  const place=ease(now,1.674,3.228),ready=pulse(now,2.457,3.418,4.718,5.79);
  const wind=pulse(now,3.281,3.893,3.907,4.116);
  const hit=pulse(now,3.913,4.115,4.336,4.827);
  const sweep=pulse(now,4.582,5.262,6.854,7.951),nod=bump(now,4.122,.132);
  const joy=pulse(now,5.001,5.684,6.553,7.31);
  const feed=ease(now,4.957,5.52),tip=ease(now,5.407,5.944),drop=ease(now,5.774,6.404);
  const watch=pulse(now,.174,.657,1.597,2.988);
  const press=pulse(now,2.348,3.172,4.28,4.918);
  const beckon=sin(now*8.2)*joy;
  const breathe=sin(t*PI/2+.21);
  const follow=pulse(now,4.878,5.6,6.163,6.841);
  // Advance the next sheet underneath the stack while the stamped sheet is
  // entirely enclosed in the bin. The hand is already waving at the customer.
  const next=now>=6.673;
  if(!next){
    const a=half*tip;
    paper.set(mix(-.445,.079,place)-.049*read,
        mix(-.541,-.675,place)-.108*up-.219*feed-.137*sin(a),
        mix(.112,.058,place)+.263*up+.019*read-.01*feed-.042*(1-cos(a))-.221*drop);
    envelope.setFromEuler(e.set(-half+1.166*up+.114*read+a,-.087*up+.146*read,-.093*read,'ZYX'));
  }else{
    paper.set(-.445,-.541,.085+.027*ease(now,6.673,7.173));
    envelope.setFromEuler(e.set(-half,0,0,'ZYX'));
  }
  pose.letterSize=1-.9999*pulse(now,6.401,6.622,6.691,6.904);
  pose.seal=.0001+.9999*pulse(now,4.095,4.117,6.511,6.595);
  // The jaw tips close on a material point of the envelope throughout the lift.
  // Rotate about that point rather than letting the wrist push it around.
  const lock=pulse(now,.149,.638,4.514,4.964);
  crimp.set(-.214,0,0).applyQuaternion(envelope).add(paper);
  wrist.set(-.741+.036*breathe+.052*joy,-.449-.035*joy,.344+.123*sweep+.145*joy+.038*beckon+.021*breathe);
  const twist=.544+.289*place-.445*up;
  const y=mix(-.281+.289*breathe-1.034*joy+.318*beckon,twist,lock);
  claws.setFromEuler(e.set(-.066*(1-lock),y,-.093*read,'ZYX'));
  v.set(-.181,0,0).applyQuaternion(claws).add(crimp);
  wrist.lerp(v,lock);
  pose.open=(1-pulse(now,.481,.725,4.343,4.683))*(.275+.158*sin(t*PI)+.199*joy+.135*beckon);
  // In contact the die is exactly .235 above its base. Compress on the hit,
  // dwell briefly, then lift past the new seal and follow through.
  const hover=.436+.025*breathe+.18*wind+.059*ready+.048*bump(now,4.86,.171);
  tool.set(.32-.147*ready+.036*joy,-.556-.119*ready,mix(hover,.310,hit));
  mallet.setFromEuler(e.set(-.09*(1-ready),.147*(1-ready)-.129*wind+.058*joy,0,'ZYX'));
  spindle.set(.168,0,0).applyQuaternion(mallet).add(tool);
  head.set(-.067*watch+.019*press+.015*joy+.026*fear*sin(t*19),
    .004-.015*up-.027*follow,.358+.015*breathe+.034*read+.031*wind-.057*nod+.023*joy+.069*hop-.039*flinch);
  derby.setFromEuler(e.set(.072+.117*watch-.152*read+.151*press+.218*follow-.162*joy-.31*watched,
    -.093*watch+.183*read-.117*wind+.138*nod+.073*beckon+.119*fear*cos(t*19),
    -.289*watch+.137*ready+.067*follow+.066*breathe+.413*watched,'ZYX'));
  pose.blink=.939*pulse(now,3.997,4.089,4.196,4.348)+.931*pulse(now,.99,1.073,1.135,1.218)+.85*pulse(now,6.894,6.965,7.051,7.183);
  pose.wink=.971*pulse(now,5.825,5.942,6.174,6.312);
  pose.gaze=-.016*watch+.013*ready+.006*follow;
  pose.down=-.013*(press+follow)-.009*watch+.013*joy+.021*watched;
  pose.squash=1-.092*nod+.037*wind+.026*read;
  for(let j=0;j<2;j++){
    const side=j?1:-1;
    sockets[j].set(.42*side,-.122,.013).applyQuaternion(derby).add(head);
    const w=j?spindle:wrist;
    elbows[j].set(side*(.671+.017*breathe)-(j?.087:.002)*ready,-.184-.084*lock,
      .343+(w.z-.318)*.52+.037*wind+.017*breathe+.059*hop);
  }
}
function apply(task,a,b,node,p,rest){
  if(task==='head'){
    node.position.copy(head);node.quaternion.copy(derby);node.scale.z=pose.squash;
  }else if(task==='eye'){
    node.position.x=p.x+pose.gaze;node.position.z=p.z+pose.down;
    node.scale.z=1-pose.blink-(a>0?pose.wink:0);
    node.quaternion.copy(rest);
  }else if(task==='jaw'){
    node.quaternion.setFromEuler(e.set(0,-a*pose.open,0));
  }else if(task==='arm'){
    const j=a>0?1:0;
    const source=b?elbows[j]:sockets[j],dest=b?(j?spindle:wrist):elbows[j];
    node.position.copy(source);v.subVectors(dest,source);
    node.scale.z=v.length();node.quaternion.setFromUnitVectors(Z,v.normalize());
  }else if(task==='tool'){
    node.position.copy(tool);node.quaternion.copy(mallet);
  }else if(task==='grip'){
    node.position.copy(wrist);node.quaternion.copy(claws);
  }else if(task==='letter'){
    node.position.copy(paper);node.scale.setScalar(pose.letterSize);node.quaternion.copy(envelope);
  }else if(task==='wax'){
    node.scale.setScalar(pose.seal);node.quaternion.copy(rest);
  }
}
export const postal={prepare,apply};
