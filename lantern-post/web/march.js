// Blocking only. Blender stores this performance as editable F-curves and
// four absolute trunk poses. The viewer samples the recorded motion.
import {Euler,Quaternion,Vector3} from 'three';
import {height} from './lanes.js';
import {march} from './procession.js';
const {sin,cos,atan2,max,min,PI,abs}=Math,tau=2*PI;
const v=(x=0,y=0,z=0)=>new Vector3(x,y,z),rot=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'ZYX'));
const mix=(a,b,w)=>a+w*(b-a);
function ease(t,a,b){const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const tap=(t,a,k)=>Math.exp(-(((t-a)/k)**2));

function foot(p,side,pair){
  // Left hind, left fore, right hind, right fore. Roll onto the toe,
  // carry it forwards and reach for the planks before shifting weight.
  const phase=p.phase/tau-(side>0?.5:0)-(pair<0?.25:0);
  const u=phase-Math.floor(phase),stance=.562,a=(u-stance)/(1-stance);
  const draw=u<=stance?u/stance-.5:u/stance-.5-ease(a,0,1)/stance;
  const swing=u<=stance?0:sin(a*PI)**2;
  const lift=.137*swing*p.run;
  const stride=draw*.535*p.run,fold=(.77*stride+.043*swing*p.run);
  const turn=side*p.lean;
  const base=(pair<0?-.242:.472);
  const x=side*(.217+.014*swing*p.run),y=base+stride;
  const alpha=.86*fold/.53,roll=side*.044*swing*p.run;
  const z=.53*cos(alpha)*cos(roll)+.118*abs(sin(alpha))+lift;
  // Survey the plank beneath this foot rather than just the body centre.
  // Both end turns cross a steep camber. Evaluate the actual contact point.
  const {yaw,pitch}=p,ca=cos(yaw),sa=sin(yaw),ct=cos(pitch),st=sin(pitch);
  function floor(X,Y){
    const W=k=>{
      const u=p.x+X*ca-k*sa,v=p.y+X*sa+k*ca;
      // The east and west turn cross the survey boundary between the two
      // decks. A broad foot spans the lip instead of balancing on one edge.
      if(abs(v-3.535)<.185&&abs(u)>4.72)
        return mix(height(u,3.35),height(u,3.72),ease(v,3.35,3.72))-p.z;
      return height(u,v)-p.z;
    };
    const h0=(W(ct*Y)-Y*st)/ct;
    return (W(ct*Y-st*h0)-Y*st)/ct;
  }
  const h=floor(x,y);
  const slope=atan2(floor(x+.073,y)-floor(x-.073,y),.146);
  const pitchFoot=atan2(floor(x,y+.091)-floor(x,y-.091),.182);
  // The sole follows the grade on contact. Once airborne the leg swings
  // from the hip without reacting to the plank it is flying over.
  const support=1-ease(lift,.003,.072);
  return {grade:h,x,y:base+stride-.53*sin(alpha),z,alpha,roll,
          pitch:support*pitchFoot,bank:-support*slope,yaw:.052*turn};
}
export function parade(t){
  const road=march(t),beat=t*tau/48,cycle=road.phase,k=road.run;
  const {x,y,z,yaw,pitch}=road;
  const origin=v(x,y,z),heading=rot(pitch,0,yaw),inverse=heading.clone().invert();
  const feet=new Map();
  for(const s of [-1,1])for(const p of [-1,1])feet.set(s*2+p,foot(road,s,p));
  const jubilant=hold(t,6.45,6.82,7.12,7.46);
  const reply=hold(t,30.79,31.147,31.49,31.89);
  const inhale=hold(t,21.86,22.15,22.38,22.66)+hold(t,43.08,43.4,43.62,43.98);
  // Greet the stalls on the return. Head, ear and wrist lead the
  // softer answer to the trumpet. The feet stay in the same rhythm.
  const audience=hold(t,14.336,15.85,17.292,18.427);
  const greeting=hold(t,16.134,16.768,17.203,17.936);
  const note=jubilant+.569*greeting+.927*reply+.48*inhale;
  const dance=hold(t,22.837,24.031,35.414,36.136);
  const pulse=sin(beat*48-.32),accent=cos(beat*96-.17);
  const tuck=tap(t,22.14,.161)+tap(t,36.84,.18);
  const body=v(.013*k*sin(cycle-.326),0,
    .756+.011*sin(beat*13+.32)+.015*k*sin(2*cycle+.27)-.045*tuck+.015*dance*accent);
  const bodyQ=rot(.027*k*cos(cycle*2)+.036*dance*pulse-.056*tuck,
    .036*k*sin(cycle-.65)-.038*road.lean+.038*dance*sin(beat*24),.012*k*cos(cycle));
  const seat=v(0,.201,.594).applyQuaternion(bodyQ).add(body).applyQuaternion(heading).add(origin);
  // He vaults off on the left, lands on the organ bench and comes back
  // over the same rail. The arc clears the elephant’s raised ears.
  const flying=hold(t,22.196,22.994,36.006,36.778);
  const arc=4*flying*(1-flying);
  seat.lerp(v(3.04,3.242,3.532),flying);
  seat.z+=.721*arc-.038*(tap(t,23.05,.094)+tap(t,36.766,.099));
  // Push off vertically before swinging over the far ear. Moving north too
  // early drags the lower boot through the temple on the sloping bridge.
  seat.x+=.417*arc;
  seat.y+=arc*(.482*flying-.206);
  const seatQ=heading.clone().multiply(bodyQ).slerp(rot(0,0,-.78),flying);
  const study=hold(t,22.176,23.323,35.466,36.857);
  const nod=.041*cos(beat*17)+.036*k*cos(2*cycle-.63)-.149*note+.084*dance*pulse;
  const attention=.15*sin(beat*6+.03)-.156*sin(yaw)-.123*road.lean+.084*note+.177*audience;
  const tilt=.051*sin(beat*9)+.079*dance*sin(beat*24)+.045*note;
  const sway=.136*sin(beat*7)+.242*k*sin(cycle-.467)+.23*dance*pulse;
  return function play(task,a,b,c,node,p,rest){
    if(task==='courier'){node.position.copy(origin);node.quaternion.copy(heading);return}
    node.quaternion.copy(rest);
    if(a==='grade'||a==='step'){
      const f=feet.get(2*b+c);
      if(a==='grade'){
        // Pivot the whole column about the sole, so the recorded local lift
        // remains usable as a contact signal on either bridge.
        node.quaternion.copy(rot(f.pitch,f.bank));
        const center=v(f.x,f.y+.53*sin(f.alpha),0);
        node.position.copy(center).sub(center.clone().applyQuaternion(node.quaternion));
        node.position.z+=f.grade;
      }else{
        node.position.set(f.x,f.y,f.z);
        node.quaternion.copy(rot(f.alpha,f.roll,f.yaw));
      }
    }
    if(a==='mount'){node.position.copy(body);node.quaternion.copy(bodyQ)}
    if(a==='head'){
      node.quaternion.copy(rot(nod-.46*pitch-.156*note,tilt,attention));
      node.position.z+=.019*k*sin(2*cycle-.51)+.029*note-.012*inhale;
      node.position.x-=.112*attention;
    }
    if(a==='trunk'&&node.weights){
      // The horn phrase is independent of the lateral swing. Convex
      // combinations of the four poses keep volume in the inside bend.
      const peak=.881*note+.078*note*accent+.028*(1+sin(beat*11));
      const tail=.225*(1+sin(beat*8+.74))+.126*dance*(1+accent);
      const side=sway*(1-peak);
      node.weights[0]=peak;
      node.weights[1]=tail*(1-peak)*(1-abs(side));
      node.weights[2]=max(0,side);
      node.weights[3]=max(0,-side);
    }
    if(a==='ear')node.quaternion.multiply(rot(.073*cos(beat*13+.4*b)+.135*note-.032*k*sin(cycle),
      b*(.061*sin(beat*8)-.089*note),b*(.097*cos(beat*18+.5*b)-.183*note+.082*k*sin(cycle-.97))));
    if(a==='tail')node.quaternion.multiply(rot(.186*cos(beat*11)+.269*note,.119*sin(beat*17),
      -.28+.452*sin(beat*7)+.198*sin(beat*23+.433)+.343*dance*pulse));
    if(a==='tuft')node.quaternion.multiply(rot(.222*cos(beat*11-.39),.194*sin(beat*17-.41),.362*cos(beat*18)));
    if(a==='collar')node.quaternion.multiply(rot(-.018-.022*cos(beat*12)-.034*k*sin(cycle*2-.97),.043*tilt,-.053*k*sin(cycle-.47)));
    if(a==='charm')node.quaternion.multiply(rot(.099*sin(beat*13)-.183*note+.048*accent*dance,.119*k*sin(cycle-.97),.133*tilt));
    if(a==='seat'){
      node.position.copy(seat).sub(origin).applyQuaternion(inverse);
      node.quaternion.copy(inverse).multiply(seatQ);
    }
    if(task==='rider'){
      node.quaternion.multiply(rot(.046*sin(beat*12)-.142*arc-.025*k*cos(2*cycle),
        .039*cos(beat*11)+.05*arc-.027*k*sin(cycle),-.074*study+.031*sin(beat*6)));
    }
    if(a==='maestro'){
      node.quaternion.multiply(rot(-.065+.078*cos(beat*24+.137)-.079*note+.124*study-.127*reply-.104*arc,
        -.071*cos(beat*12+.311),mix(-.316*sin(yaw)+.077*cos(beat*7)+.496*audience+.096*greeting,.132*sin(beat*7)+.098,study)));
    }
    if(a==='conduct'){
      const preparatory=hold(t,5.816,6.39,6.84,7.318)+.76*hold(t,16.071,16.667,17.021,17.645)+hold(t,30.489,30.828,31.089,31.557);
      const beatR=beat*96-.801;
      const down=sin(beatR)+.226*sin(2*beatR+.71);
      const big=tap(t,23.982,.282)+tap(t,30.966,.441);
      if(b<0)node.quaternion.multiply(rot(.061+.243*down+.092*study-.292*big-.159*arc,
        -.109*cos(beat*48)+.169*preparatory,-.081+.154*sin(beat*24)+.192*study));
      else node.quaternion.multiply(rot(-.049+.215*sin(beat*48+.499)+.236*study-.147*arc,
        .072+.144*cos(beat*24)-.217*preparatory,.056+.098*sin(beat*24)-.072*arc));
    }
  };
}
