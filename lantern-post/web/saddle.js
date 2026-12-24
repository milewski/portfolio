// Blocking for the Blender ride. These cues are sampled at build time.
// The heel cycle is driven by distance. Ear turns and looks use story time.
import {height} from './lanes.js';
const {PI,sin,cos,tanh,abs,min,max,asin}=Math,loop=2*PI/48;
function smooth(t,a,b){
  const u=min(1,max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const cue=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);

const mona=[1.20,5.68,9.12,9.53,13.28,17.47,20.65,25.58,30.81,35.56,39.52,42.08,46.32];
const llama=[2.16,5.97,10.23,14.54,17.18,21.57,25.71,29.8,33.34,36.72,40.91,44.37];
function blink(t,list){
  for(const at of list)if(abs(t-at)<.18)return cue(t,at-.084,at-.013,at+.034,at+.142);
  return 0;
}
// Solve from the sole upwards. A planted hoof stays level on the local
// tangent to the arch while its woolly leg swings above it. The flight
// to shelter calls the same rig with its own running phase.
export function hoof(node,p,run,side,end,knee,road=null,skip=0){
  const wind=side*sin(p),rise=max(0,-side*cos(p)),front=end<0;
  const fold=(front?.787+.26*skip:.36+.103*skip)*rise**1.68*run;
  const lift=(front?.203+.068*skip:.139+.026*skip)*rise**1.34*run;
  // The unloaded diagonal reaches farther on a skip. Keep the stance
  // interval unchanged so the other two hooves stay planted.
  const reach=.228*asin(.987*wind)*run/1.409+(front?-.235:.05)*lift
             +(front?-.122:.181)*skip*run*rise**1.67;
  if(road){
    // At an abutment the front and rear feet can be on different slopes.
    // Follow the deck under the toe and heel independently of body pitch.
    // The extra channel leaves the acoustic lift (heel strike) intact.
    const {x,y,z,yaw,pitch}=road,ox=x+.201*side*end*cos(yaw);
    const offset=dy=>{
      const u=end*.371+reach+dy;
      const sx=ox-u*cos(pitch)*sin(yaw);
      const level=height(sx,y);
      return level-z-u*sin(pitch);
    };
    const bridge=y>3.6?smooth(abs(x),4.59,3.61):smooth(abs(x),6.405,5.852);
    node.position.z=bridge*max(-.039,offset(-.127),offset(.018))/cos(pitch);
    return 0;
  }
  if(knee)return asin((reach-.123*sin(fold))/.396)-fold;
  node.position.y=end*.371+reach-.519*sin(fold);
  node.position.z=lift+.519*cos(fold);
  return fold;
}

// Whiskers flatten against the cheek during the turn, then fan forward
// over the outside shoulder. Work in saddle space, including the torso.
function brush(node,side,yaw){
  const crossing=-side*yaw;
  const fold=cue(crossing,.321,.506,.739,.866);
  const fan=smooth(crossing,.354,.777);
  const length=1-.758*fold;
  node.scale.set(length,length,1);
  return side*(.403-1.867*fan+.308*smooth(crossing,.781,.993));
}

// The CVE can start on any stride. Fit both sides to the combined yaw
// after the passenger and head have been blended onto that stride.
export function fitWhiskers(node,side){
  const head=node.parent;
  node.rotation.z=brush(node,side,head.rotation.z+head.parent.rotation.z);
}

export function letterRide(t,v){
  const n=t*loop,p=v.phase,run=v.run;
  const step=sin(p)*run,land=cos(2*p-.29)*run;
  const rail=cue(t,.118,1.462,3.742,5.131);
  const square=cue(t,39.441,40.715,43.61,44.703);
  const audience=rail+square;
  const skip=.689*rail+square+.455*cue(t,21.928,22.92,24.567,25.31);
  const bend=cue(t,6.419,7.659,9.041,10.421);
  const towards=-tanh(2.37*sin(v.yaw))*(1-audience)+audience;
  // Turn to the conductor while passing, then lean towards the spectator
  // on the stone bridge. Only one hand releases its hold at a time.
  const greet=cue(t,3.17,3.85,4.36,5.008);
  const second=cue(t,17.53,18.265,18.95,19.72);
  const hello=cue(t,21.48,22.59,24.81,26.04);
  const wave=cue(t,3.432,3.863,4.229,4.605)+cue(t,18.033,18.463,18.871,19.265);
  const salute=cue(t,22.897,23.358,24.022,24.451);
  const wink=cue(t,23.49,23.58,23.7,23.831);
  const twitch=cue(t,3.568,3.68,3.77,4.086)+cue(t,28.518,28.68,28.784,29.052);
  const relaxed=blink(t,mona),sleepy=blink(t,llama);
  const watch=.836*towards+.126*sin(7*n+.75)+.098*sin(4*n)+.11*v.lean;
  // Lean towards the inner shoulder while passing the low tea-room eave.
  const corner=cue(t,10.51,11.317,11.91,12.643);
  const turn=watch+greet*(.59-watch)+second*(-.294-watch)+bend*(.146-watch)
            +hello*(.963-watch)+audience*(1-greet)*(.954-watch);
  const swivel=.109*(greet-second)+.028*cos(n*7);
  const xroll=.031*sin(n*17)+.021*land;
  const yroll=.039*cos(n*11+.4)-.039*step;
  const touch=.5+.5*sin(5*n-.489);

  return (role,a,b,c,node)=>{
    let x=0,y=0,z=0;
    if(role==='saddle'){
      node.position.z+=.036*run*(.5+.5*cos(2*p-.116));
      node.position.x+=.013*step;
      x=.018*land;y=.033*step+.053*v.lean;
      node.scale.z=1+.0085*sin(19*n+.137);
    }else if(a==='grade'){
      x=hoof(node,p,run,b,c,false,v,skip);
    }else if(role==='trot'||a==='knee'){
      x=hoof(node,p,run,b,c,a==='knee',null,skip);
    }else if(role==='rider'){
      x=xroll-.089*greet-.065*second+.033*hello;
      y=yroll+.094*salute+.097*corner;
      z=swivel;
      node.position.z+=.01*run*(.5-.5*cos(2*p-.821));
    }else if(role==='sniff'){
      const flick=(.5+.5*sin(13*n+a*1.65))**9;
      x=.045*sin(11*n+a)+.151*twitch-.071*land;
      y=a*(.219*flick-.065*twitch+.047*step);
      z=-a*(.21*sin(9*n+a)+.129*twitch);
    }else if(role==='lookAcross'){
      if(b>.8){
        z=turn;
        x=-.091-.35*v.pitch+.047*sin(15*n)-.029*land-.055*salute+.088*greet-xroll*.61;
        y=.072*towards+.036*cos(13*n+.114)-.036*step+.136*wink-yroll*.71;
        node.position.x+=.045*towards+.017*hello+.042*corner+.012*audience;
        node.position.y+=.096+.024*abs(turn);
        node.position.z+=.009*sin(9*n);
      }else{
        z=.213*towards+.093*sin(6*n+.33)+.157*greet-.16*second;
        x=-.04-.404*v.pitch+.046*sin(9*n)+.038*land-.119*twitch+.038*sleepy;
        y=.045*cos(5*n+1.39)+.017*step-.044*greet;
      }
    }else if(a==='whiskers'){
      z=brush(node,b,turn+swivel);
      x=.042*step+.083*relaxed;
    }else if(a==='eye'||a==='lash'){
      const shut=max(relaxed,b>0?wink:0);
      if(a==='eye'){
        node.scale.z=1-.956*shut;
        node.position.y+=.035*smooth(shut,.797,.967);
      }else node.scale.setScalar(.0001+.9999*smooth(shut,.796,.957));
    }else if(a==='gaze'){
      node.position.x+=.0057*cos(8*n+.226)+.006*(greet-second);
      node.position.z+=.003*sin(5*n+.1)-.008*greet;
    }else if(a==='llama'){
      node.scale.z=1-.928*sleepy;
    }else if(a==='arch'){
      node.position.z+=.012*twitch-.01*sleepy+.009*hello*(b>0?1:-1);
      y=b*(.038*sin(7*n+b)-.133*twitch+.159*second);
    }else if(a==='kitten'){
      x=.034*land+.117*relaxed+.06*sin(13*n+b);
      y=b*(.031*sin(n*8+b)+.121*salute+.076*greet);
    }else if(a==='palm'){
      const lift=b>0?wave+salute:0;
      // Sweep the soft arm out, then lift it past the edge of the cheek.
      const high=smooth(lift,.27,.983);
      x=.079+.036*land-xroll+.111*greet+.081*second-.035*hello-high*(.476+.144*sin(14.3*t));
      y=-yroll-.083*b*high;
      z=-swivel*.913+b*(.033*sin(n*11+b)+lift*(.951+.136*sin(11.5*t)));
      node.scale.y=1+.381*lift;
    }else if(a==='tendril'){
      z=.144*sin(n*8+.3)+.064*step;
      x=.006+.058*sin(n*9)-.028*land;
      if(node.weights){
        const flex=.53+.41*sin(n*13)+.058*step;
        node.weights[0]=(.741*flex+.24*salute)*(1-.49*greet);
        node.weights[1]=(.638*(1-flex)+.34*greet)*(1-.777*salute);
        node.weights[2]=.244+.204*cos(n*8+.616)+.39*touch;
      }
    }else if(a==='links'){
      z=.438*towards+.052*cos(n*9+.12)+.026*step+.078*hello+.209*audience;
      y=-.035*step+.02*sin(n*7);
      node.position.z+=.005*(1-cos(2*p-.634))*run;
    }else if(a==='drop'){
      x=-.175-.418*v.pitch-.064*sin(2*p-.684)*run+.035*cos(n*12);
      z=.074*sin(n*11-.621)+.051*step;
      y=-.038*step;
    }else if(a==='buckle'){
      x=.049+.052*sin(n*12+.22*b)+.036*land;
      y=.14*step+.041*cos(n*12+b);
    }else if(a==='tuft'){
      y=.142*sin(16*n+.19)+.089*step;
      x=.083*land-.16*twitch;z=.179*cos(8*n);
    }
    return [x,y,z];
  };
}
