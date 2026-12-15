// Footprints for the Blender blocking pass. The viewer uses the saved
// channels, including the changing bends of all four subdivided legs.
import {Quaternion,Vector3,Euler} from 'three';
import {height} from './lanes.js';
import {march} from './procession.js';
import {taps} from './tap-score.js';
export {taps};

const {PI,sin,cos,atan2,abs,floor,round,min,max}=Math,tau=2*PI;
const rot=(x,y,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'ZYX'));
const vec=(...p)=>new Vector3(...p);
const mix=(a,b,f)=>a+(b-a)*f;
const range=(n,a,b)=>min(1,max(0,(n-a)/(b-a)));
function ease(n,a,b){const x=range(n,a,b);return x*x*(3-2*x)}
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const bearing=(a,b,f)=>a+atan2(sin(b-a),cos(b-a))*f;

// Shorter steps around the four turns. At the organ the last footprint
// on each side is directly under its shoulder, ready for the dance.
const turns=[[1.71,3.92],[10.47,13.84],[19.47,21.76],[41.56,44.76]];
function count(t,road){
  let n=road.phase/tau;
  for(const [a,b] of turns)n+=ease(t,a,b);
  return n;
}
const pause=count(22,march(22));
const laps=round(count(48-1e-7,march(48-1e-7)));
function phase(n,side,end){
  const a=n-(side>0?.5:0)-(end<0?.25:0)-.275;
  const mark=a+pause-n;
  return a+(round(mark)-mark)*(1-ease(abs(n-pause),0,1.72));
}
const places=new Map();
function footprint(index,side,end){
  const first=Math.ceil(phase(0,side,end));
  index=first+((index-first)%laps+laps)%laps;
  const id=index*10+side*2+end;
  if(!places.has(id)){
    let a=0,b=48;
    for(let k=0;k<27;k++){
      const t=.5*(a+b);
      if(phase(count(t,march(t)),side,end)<index)a=t;else b=t;
    }
    const p=march((a+b)*.5);
    const x=side*.217,y=(end<0?-.242:.472)*cos(p.pitch);
    places.set(id,{x:p.x+x*cos(p.yaw)-y*sin(p.yaw),y:p.y+x*sin(p.yaw)+y*cos(p.yaw),yaw:p.yaw});
  }
  return places.get(id);
}

// The soft pads cover the join between the arched stone and the quay.
function deck(x,y){
  return abs(y-3.535)<.185&&abs(x)>4.72 ?
    mix(height(x,3.35),height(x,3.72),ease(y,3.35,3.72)):height(x,y);
}

export function danceStep(t,side){
  let up=0,press=0;
  for(const [s,a,b,c,h] of taps){
    if(side!==s||t<a-.17||t>c+.21)continue;
    up+=h*hold(t,a,b,c-.79*(c-b),c);
    press+=h*(hold(t,a-.17,a-.048,a,a+.12)+hold(t,c-.07,c+.046,c+.065,c+.21));
  }
  return {up,press};
}

export function footwork(t,p,side,end,body,bodyQ){
  const n=count(((t%48)+48)%48,p),at=phase(n,side,end),j=floor(at);
  const left=footprint(j,side,end),right=footprint(j+1,side,end);
  const u=range(at-j,.184,.816),r=ease(u,0,1),swing=sin(PI*u)**2;
  const bend=1-.47*min(1,abs(p.lean));
  const step= end<0?danceStep(t,side).up:0;
  const lift=(end<0?.156:.135)*swing*bend+step;
  const cy=cos(p.yaw),sy=sin(p.yaw),ct=cos(p.pitch),st=sin(p.pitch);
  const dx=mix(left.x,right.x,r)-p.x,dy=mix(left.y,right.y,r)-p.y;
  const base=end<0?-.242:.472;
  // Curve round the support foot on the inside of a corner. This keeps
  // the hind leg clear of the foreleg through the tight west turn.
  const x=mix(cy*dx+sy*dy,side*(.251+.037*abs(p.lean)),.8*swing)+side*.226*step;
  const y=mix(-sy*dx+cy*dy,base*ct,.064*swing)-.52*step;
  const aim=bearing(left.yaw,right.yaw,r);
  const heading=atan2(sin(aim-p.yaw),cos(aim-p.yaw));
  const yaw=.79*heading+side*(.043+.047*swing)+side*.31*step;
  function z(X,Y){return deck(p.x+X*cy-Y*sy,p.y+X*sy+Y*cy)-p.z}
  const ground=z(x,y),point=vec(x,y*ct+ground*st,ground*ct-y*st);
  const slope=atan2(z(x+.088,y)-z(x-.088,y),.176);
  const pitchFoot=atan2(z(x,y+.093)-z(x,y-.093),.186);
  const align=1-ease(lift,.014,.133);
  const grade=rot((pitchFoot-p.pitch)*align,-slope*align);
  // The foot leaves on the toe, trails the knee, then presents the
  // heel just before touchdown. Both the root and toe stay put at rest.
  const toe=sin(tau*u)*sin(PI*u)*.238*bend-1.3*step;
  const rotation=rot(toe,side*(.058*swing+.18*step),yaw);
  const sole=vec(0,0,.53).applyQuaternion(rotation);
  const pad=.121*abs(sin(toe));
  const local=vec(x,y,0);
  const pivot=local.clone().add(sole);
  pivot.z+=lift+pad;
  const gradePoint=point.sub(local.applyQuaternion(grade));

  // Solve for the shoulder in the articulated foot's local frame. The
  // Blender cage absorbs this displacement between the ankle and hip.
  const joint=vec(side*.179,base-.016,0).applyQuaternion(bodyQ).add(body)
    .sub(gradePoint).applyQuaternion(grade.clone().invert()).sub(pivot)
    .applyQuaternion(rotation.clone().invert()).sub(vec(-side*.038,-.016,.226));
  const fold=min(1,.9*swing+4.6*step);
  return {grade,gradePoint,pivot,rotation,joint,fold,contact:(u===0||u===1)&&step<.00001};
}
