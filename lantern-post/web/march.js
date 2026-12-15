// Blocking only. Blender stores this performance as editable F-curves and
// six independent trunk poses. The viewer samples the recorded motion.
import {Euler,Quaternion,Vector3} from 'three';
import {footwork,danceStep} from './footwork.js';
import {march} from './procession.js';
const {sin,cos,atan2,max,min,PI,abs}=Math,tau=2*PI;
const v=(x=0,y=0,z=0)=>new Vector3(x,y,z),rot=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'ZYX'));
const mix=(a,b,w)=>a+w*(b-a);
function ease(t,a,b){const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const hold=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const tap=(t,a,k)=>Math.exp(-(((t-a)/k)**2));

export function parade(t){
  const road=march(t),beat=t*tau/48,cycle=road.phase,k=road.run;
  const {x,y,z,yaw,pitch}=road;
  const origin=v(x,y,z),heading=rot(pitch,0,yaw),inverse=heading.clone().invert();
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
  // Unload the side that is about to step. The organ starts with
  // two single taps and a double, then the far foot answers in kind.
  const left=danceStep(t,-1),right=danceStep(t,1);
  const shift=left.up-right.up,stamp=left.press+right.press;
  const bow=hold(t,33.858,34.555,34.882,35.518);
  const step=sin(2*cycle+.54);
  const swayBody=.027*k*sin(cycle-.47)+.039*dance*sin(beat*24+.29)+.242*shift;
  const body=v(swayBody,.014*k*cos(2*cycle+.214)+.065*bow+.195*(left.up+right.up),
    .756+.008*sin(beat*13+.32)+.022*k*step-.06*tuck+.019*dance*accent-.092*bow-.168*stamp);
  const bodyQ=rot(.036*k*cos(cycle*2-.011)+.052*dance*pulse-.065*tuck+.161*bow-.36*(left.up+right.up),
    .058*k*sin(cycle-.65)-.052*road.lean+.049*dance*sin(beat*24)+.23*shift,
    .022*k*cos(cycle)+.066*dance*sin(beat*12-.34));
  const feet=new Map();
  for(const s of [-1,1])for(const p of [-1,1])feet.set(s*2+p,footwork(t,road,s,p,body,bodyQ));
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
  const nod=.041*cos(beat*17)+.036*k*cos(2*cycle-.63)-.149*note+.084*dance*pulse+.207*bow;
  const attention=.15*sin(beat*6+.03)-.156*sin(yaw)-.123*road.lean+.084*note+.177*audience;
  const tilt=.051*sin(beat*9)+.079*dance*sin(beat*24)+.045*note;
  const sway=.136*sin(beat*7)+.242*k*sin(cycle-.467)+.23*dance*pulse;
  // A chin dip makes the glasses slide. Look at the baton, pick up
  // the off-beat, then let them snap back just before the trumpet solo.
  const peek=hold(t,3.586,4.053,5.757,6.103)+hold(t,8.64,9.026,10.129,10.522)
    +hold(t,17.343,17.748,19.207,19.572)+hold(t,22.879,23.389,30.186,30.483)
    +hold(t,32.317,32.698,35.752,36.051)+hold(t,38.612,39.021,40.082,40.389)
    +hold(t,44.53,45.008,46.22,46.59);
  const doubleTake=hold(t,23.145,23.618,24.978,25.603)+hold(t,29.393,29.678,30.04,30.65)
    +hold(t,35.222,35.63,36.03,36.512);
  const wink=hold(t,4.709,4.815,5.012,5.16)+hold(t,17.941,18.044,18.25,18.41)
    +hold(t,29.372,29.501,29.811,29.951)+hold(t,39.331,39.408,39.595,39.721);
  const blink=hold(t,3.866,3.94,3.971,4.093)+hold(t,9.353,9.444,9.475,9.608)
    +hold(t,18.921,19.014,19.059,19.148)+hold(t,23.547,23.603,23.633,23.722)
    +hold(t,23.801,23.863,23.899,24.004)+hold(t,26.618,26.692,26.74,26.888)
    +hold(t,28.298,28.375,28.421,28.574)+hold(t,33.42,33.501,33.559,33.705)
    +hold(t,34.084,34.361,34.999,35.285)+hold(t,45.581,45.677,45.698,45.807);
  return function play(task,a,b,c,node,p,rest){
    if(task==='courier'){node.position.copy(origin);node.quaternion.copy(heading);return}
    node.quaternion.copy(rest);
    if(a==='grade'||a==='step'||a==='limb'){
      const f=feet.get(2*b+c);
      if(a==='grade'){
        node.position.copy(f.gradePoint);
        node.quaternion.copy(f.grade);
      }else if(a==='step'){
        node.position.copy(f.pivot);
        node.quaternion.copy(f.rotation);
      }else if(node.weights){
        const {x,y,z}=f.joint;
        const offsets=[x/.52,y/.61,z/.52];
        for(let i=0;i<3;i++){
          if(abs(offsets[i])>1)throw Error('Leg outside cage at '+t+' '+offsets.join(','));
          node.weights[i*2]=max(0,offsets[i]);
          node.weights[i*2+1]=max(0,-offsets[i]);
        }
        node.weights[6]=f.fold;
      }
    }
    if(a==='mount'){node.position.copy(body);node.quaternion.copy(bodyQ)}
    if(a==='head'){
      const chin=.089*peek+.043*wink-.148*doubleTake;
      node.quaternion.copy(rot(nod-.46*pitch-.156*note+chin,tilt-.116*wink+.091*doubleTake,attention+.128*wink-.425*doubleTake+.106*dance*sin(beat*12-.69)));
      node.position.z+=.019*k*sin(2*cycle-.51)+.029*note-.012*inhale;
      node.position.x-=.112*attention-.037*shift;
    }
    if(a==='shades'){
      const slip=peek+.083*tap(t,4.089,.067)+.064*tap(t,23.435,.078)+.056*tap(t,32.732,.063);
      node.quaternion.copy(rot(.352*slip,.067*wink+.024*slip*sin(beat*24),0));
      node.position.y-=.143*slip;
      node.position.z+=-.061*slip+.004*step*k;
    }
    if(['blink','crease','gaze','brow'].includes(a)){
      const close=blink+(b===1?wink:.091*wink);
      if(a==='blink'){
        const shut=max(close,1-ease(peek,.083,.396));
        node.scale.z=max(.015,1-shut);
        node.position.y+=.077*ease(shut,.765,.96);
      }
      if(a==='crease')node.scale.setScalar(.008+.992*ease(close,.61,.936));
      if(a==='gaze'){
        node.position.x+=.013*doubleTake-.009*wink+.004*sin(beat*24-.73);
        node.position.z+=.009*doubleTake+.003*peek-.009*bow+.003*k*step;
      }
      if(a==='brow'){
        node.position.z+=-.024*close+.011*b*wink+.004*sin(beat*18);
        node.quaternion.multiply(rot(0,b*(.057-.144*doubleTake-.236*wink),0));
      }
    }
    if(a==='trunk'&&node.weights){
      // The end of a bend arrives after the head has changed course.
      // A loose coil precedes the note. Unwind to point at the baton,
      // then take a low sweeping bow when the music resolves.
      const peak=.881*note+.078*note*accent+.028*(1+sin(beat*11));
      const coil=.58*hold(t,4.74,5.29,5.76,6.57)+.7*hold(t,15.26,15.82,16.06,16.846)
        +.49*hold(t,26.18,26.706,27.051,27.58)+.78*hold(t,29.749,30.28,30.55,31.167)
        +.54*hold(t,38.25,38.745,39.166,39.794);
      const reach=.36*hold(t,7.34,7.65,7.791,8.337)+.57*doubleTake+.35*bow;
      const tuck=min(.91,coil+.166*k*(1+cos(cycle-.67)));
      const low=.18*(1+sin(beat*8+.74))+.103*dance*(1+accent)+.18*bow;
      const side=.79*sway+.31*dance*sin(beat*24-.611)-.085*k*sin(cycle*2);
      const sum=max(1,tuck+low+abs(side)+reach);
      const free=(1-peak)/sum;
      node.weights[0]=peak;
      node.weights[1]=low*free;
      node.weights[2]=max(0,side)*free;
      node.weights[3]=max(0,-side)*free;
      node.weights[4]=tuck*free;
      node.weights[5]=reach*free;
    }
    if(a==='ear'){
      const lift=.11*cos(beat*13+.4*b)+.15*note-.054*k*sin(cycle-.74)+.129*bow;
      const flick=.77*hold(t,4.016,4.215,4.299,4.68)+hold(t,9.09,9.32,9.392,9.76)
        +.86*hold(t,15.787,16.138,16.537,16.87)+hold(t,23.23,23.572,24.167,24.68)
        +hold(t,29.31,29.488,29.554,29.935)+.76*hold(t,38.66,38.974,39.2,39.54)
        +hold(t,44.88,45.165,45.21,45.65);
      // Fold the outside ear in for the bridge posts and the other
      // elephant. On the organ platform keep the head over the front
      // pads so the baton clears the rim on both vaults.
      const turnIn=b<0?
        hold(t,3.923,4.333,4.829,5.308)+hold(t,8.885,9.263,9.685,10.117)+
        1.27*hold(t,18.011,18.422,19.06,19.458)+.92*hold(t,21.682,22.266,37.341,37.711)+
        .68*hold(t,40.169,40.63,41.108,41.623):
        .86*hold(t,19.827,20.18,20.459,20.842);
      node.position.x-=b*(.041+.086*turnIn);
      const rider=b>0?hold(t,8.667,9.012,9.599,10.1)+hold(t,40.947,41.279,42.349,42.721):
        hold(t,22.026,22.321,22.51,22.798)+hold(t,36.222,36.472,36.699,36.88);
      node.position.y-=.037*rider;
      const sweep=-.51*rider+.244*sin(cycle-.984+.29*b)*k+.193*sin(beat*18+.51*b)-.38*note
        +.41*dance*sin(beat*48-.662+.39*b)+(.5+.17*b)*flick;
      node.quaternion.multiply(rot(lift,b*(.076*sin(beat*8)-.112*note+.042*sweep),
        b*(.052+.291*sweep-.055*note)));
      if(node.weights){
        node.weights[0]=min(1,max(0,-sweep));
        node.weights[1]=min(1,max(0,sweep));
        node.weights[2]=.29+.113*sin(beat*18+.54*b)+.154*k*cos(2*cycle-.63*b)+.319*note+.174*bow;
      }
    }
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
