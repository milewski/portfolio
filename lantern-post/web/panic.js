import {isExpress} from './express.js';
import {propeller} from './assembly.js';
import {rotorTime} from './rotor.js';
import * as T from 'three';
import {fitWhiskers} from './saddle.js';
import {typist,closeArm} from './typing-pose.js';
import {advance,delivery} from './action.js';
import {pilotRoom,canoeBend,step,gate,bell,ease,mix,clamp,fastForward,PI,tau,sin,cos,max,min,abs,spring} from './incident-score.js';
const v=()=>new T.Vector3();
const modulo=(x,n)=>x-n*Math.floor(x/n);
const height=x=>1.103+1.489*Math.pow(max(0,cos(PI*x/10.78)),1.13);
const yaw=(x,y,u)=>x+Math.atan2(sin(y-x),cos(y-x))*u;
const Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const leg=new T.Vector3(),axis=new T.Quaternion(),turn=new T.Euler();

// A scare with a pulse of its own. The underlying delivery and mail schedules
// retain their phase. Every displacement is local to an existing rig.
export function reactions({objects,rigs,world}){
  const byName=new Map(objects.map(o=>[o.name,o]));
  const get=id=>byName.get(id);
  const indexed=new Map();
  for(const {node,o} of rigs)indexed.set(node,o.anim);
  const fast=new Set(['duck','peck','skiff','rowingHead','flutter','butterfly','drift','petal','splash','vane','sway','spin','bell',
    'trace','tool','gantry','blink','row','grip','body','feather','tail','ear','earTip','android','sniff','ears','conduct']);
  const rapid=rigs.filter(({o})=>fast.has(o.anim[0])||isExpress(o.anim[0]));
  const rotors=rapid.filter(({o})=>o.anim[0]==='quad'&&o.anim[1]==='prop');
  const walkers=rigs.filter(({o})=>o.anim[0]==='courier').map(({node,o})=>{
    const joints=[];
    node.traverse(x=>{if(indexed.has(x))joints.push([x,indexed.get(x)])});
    return {node,offset:o.anim[1],joints};
  });
  const restores=[];
  const nonmoving=['Android service','Letter reader','Market • gramophone','Node.js • carved guide','Linux • carved guide','Go • oarsman'];
  for(const name of nonmoving){
    const node=get(name);
    restores.push([node,node.position.clone(),node.quaternion.clone(),node.scale.clone()]);
  }
  const byTask=name=>rigs.filter(({o})=>o.anim[0]===name);
  const ducks=byTask('duck'),cars=byTask('tram'),hands=byTask('arm');
  const shipments=byTask('freight');
  const sloth=typist(rigs);
  const wands=byTask('baton');
  const fins=byTask('swimFin'),pupils=byTask('watch'),eyes=byTask('whaleBlink');
  const bulbs=byTask('sway');
  const awake=rigs.filter(({o})=>o.anim[0]==='blink');
  const counter=byTask('postal');
  const alertHeads=['Sloth / head','Owl / head','Badger / head','Android / head'];
  let active=false;
  function restore(){
    if(!active)return;
    for(const [node,p,q,s] of restores){node.position.copy(p);node.quaternion.copy(q);node.scale.copy(s)}
    active=false;
  }
  function race(c){
    const {t,roar,fear}=c;
    // Follow the full surveyed streets at a faster rate. The root, fork
    // carriage and the workpiece ride a shared clip, even midway through
    // a transfer. Extra reactions live on the bodies above those contacts.
    for(const {node:o,joints,offset:i} of walkers){
      const s=i===1?1:-1,delay=.101*i;
      const look=gate(t,2.667+delay,3.067+delay,18.696+delay,19.403+delay);
      const hop=bell(t,3.21+delay,.147)+.938*bell(t,6.447+delay,.15)+.628*bell(t,11.941+delay,.12);
      const phase=t*(14.64+.667*i)+3.72*i;
      const hide=gate(t,7.822+delay,8.314+delay,15.638+delay,16.13+delay);
      if(i===0){
        o.position.z+=.244*hop;
        o.rotateY(.033*look*sin(phase)+.034*hide*cos(t*33));
        o.scale.z*=1+.036*hop-.064*hide;
      }
      for(const [bone,[task,who,part]] of joints){
        if(task==='saddle'){
          bone.position.z+=.054*hop;
          bone.rotateX(.08*fear-.137*hop);
        }else if(task==='rider'&&i===0){
          bone.rotateX(-.067*fear-.13*hop);
          bone.rotateZ(-s*.088*look);
        }else if(task==='jumbo'&&who==='maestro'){
          // A glance over his shoulder keeps the baton on its recorded
          // arc, both astride the elephant and seated at the organ.
          bone.rotateX(-.071*fear-.112*hop);
          bone.rotateZ(.174*look);
          bone.rotateY(.051*look*sin(phase));
        }else if(task==='lookAcross'){
          bone.rotateZ(-s*(i===0?.047*look+.026*hide:.29*look+.164*hide));
          bone.rotateX(-.184*fear-.119*hop-.081*roar);
          bone.rotateY(.131*look*sin(11.9*t+i));
        }else if(task==='march'&&who==='ear'){
          // Draw the rim inward before it cups forward. A flat swivel
          // clips the rail on the east turn or the boot on the west.
          bone.rotateX(look*(-.056*hop+.041*sin(phase)));
          bone.rotateY(-part*.107*look);
          bone.rotateZ(-part*.09*fear);
        }else if(task==='jumbo'&&who==='ear'){
          // Keep both the latch and the passenger on their own marks.
          // Surprise reads in the ear tips, the brow and the pupil.
          bone.rotateX(-.084*hop+.069*sin(phase)*look);
          bone.rotateZ(part*.043*fear);
        }else if(task==='jumbo'&&who==='worry'){
          bone.translateZ(.021*hop+.01*look);
          bone.rotateY(-part*(.127*look+.089*hop));
        }else if(task==='jumbo'&&who==='pupil'){
          bone.scale.multiplyScalar(1-.219*fear);
          bone.position.z+=.012*fear;
        }else if(task==='ride'&&who==='whiskers'){
          fitWhiskers(bone,part);
        }else if(task==='sniff')bone.rotateY(who*.294*hop);
        else if(task==='conduct')bone.rotateX(.514*sin(phase)*look);
        else if(task==='queueFlag')bone.rotateY(.75*look*sin(19*t));
        else if(task==='suspension')bone.rotateZ(.117*look*sin(22*t));
        else if(task==='trunk'){
          bone.rotation.z=mix(bone.rotation.z,.078*sin(11.473*t),look);
          bone.rotation.x=mix(bone.rotation.x,-.834+.143*sin(8.367*t),look);
        }
      }
    }
  }
  function atWork(c,origin,sceneTime){
    const {t,roar,fear}=c;
    const watched=gate(t,3.11,3.64,16.814,18.244);
    const left=bell(t,9.401,.227),right=bell(t,10.705,.281);
    const hop=(lag=0)=>bell(t,3.466+lag,.167)+bell(t,6.51+lag,.149)+bell(t,11.927+lag,.174);
    const dive=gate(t,6.674,7.161,8.373,9.196)+gate(t,12.131,12.497,13.019,13.569);
    for(const [i,name] of alertHeads.entries()){
      const h=get(name),s=i===0||i===3?1:-1;
      const jump=hop(.078*i);
      h.rotateZ(s*(watched*.659+.149*roar+.126*sin(t*11.168+i)*fear));
      h.rotateX(-watched*.44+.263*dive-.21*jump);
      h.rotateY(.106*jump+watched*.091*cos(31.18*t+2*i));
      h.position.z+=.061*jump-.063*dive;
      if(h.parent.name==='Jacket'){
        const coat=h.parent;
        // The programmer is seated. Fold at the waist for cover instead
        // of sending the pelvis through the wooden stool on the two dives.
        const seated=coat===sloth.body.node;
        coat.position.z+=.226*jump-(seated?.028:.145)*dive;
        coat.position.x-=s*((seated?.062:.136)*watched+.065*jump);
        coat.scale.z*=1+.089*jump-.128*dive;
        coat.rotateZ(.178*watched*s);
        coat.rotateY(s*(.151*dive-.132*jump+.05*fear*sin(31.399*t+i)));
      }
    }
    for(const {node,o} of awake){
      const l=o.anim[1]||1;
      node.scale.z=mix(node.scale.z,1.27,watched)*(1-.86*bell(t,6.9+.09*sin(l),.082)
        -.881*bell(t,12.241+.13*cos(l),.073)-.903*bell(t,14.69+.068*sin(l),.094));
    }
    for(const {node,o} of hands){
      const [,phase,s,role]=o.anim;
      const wave=sin(17.114*t+phase*.41+s);
      node.rotateX((-1.149+.489*wave)*watched-.486*dive);
      node.rotateY(-s*(.694+.233*cos(t*15.191+s))*watched);
      if(role==='read'&&s>0)node.rotateZ(-.332*watched);
    }
    // Lift the contacts, release the switches and bring both elbows
    // along with the shoulders when the desk jumps.
    for(const arm of sloth.hands){
      const {s,pawKeys:{node:paw}}=arm;
      const arms=gate(t,3.337+s*.084,3.852+s*.084,13.096,13.571)
        +gate(t,14.557,14.805,16.269,17.202);
      paw.position.x=mix(paw.position.x,.401-s*(.76+.076*cos(13.271*t+s*.72)),arms);
      paw.position.y=mix(paw.position.y,.202+.072*sin(10.682*t+s),arms);
      paw.position.z=mix(paw.position.z,1.66+.176*sin(t*14.35+1.64*s)+hop(.01)*.163-.316*dive,arms);
      paw.rotateX(-1.2*arms);
      paw.rotateY(.29*s*arms);
      arm.keys.forEach(({node,p})=>node.position.lerp(p,arms));
      closeArm(arm,sloth.body.node);
    }
    for(const {o,node} of counter)if(o.anim[1]==='head'){
      // A small double take keeps the shell over its shoulder sockets
      // even when the scare starts halfway through the handoff.
      node.position.z+=.011*hop(.181)-.009*dive;
      node.rotateX(-.097*watched);
      node.rotateY(.018*fear*sin(17.22*t));
      node.rotateZ(.031*watched);
    }
    const bot=get('Android service');
    bot.position.z+=.102*hop(.278)+.021*abs(sin(21*t))*fear;
    get('Android • free hand').rotateX(-1.481*watched+.337*cos(t*21.9)*fear);
    const reader=get('Letter reader');
    reader.position.x+=.199*watched;
    reader.rotateY(.162*fear*sin(15.678*t));
    const rod=get('Bamboo rod');
    rod.rotateY(.314*hop(.171)+.195*fear);
    get('Reel').rotateY(-.314*hop(.171)-.195*fear);
    // The record player and two metal wayfinders rattle.
    for(const [i,id] of ['Market • gramophone','Node.js • carved guide','Linux • carved guide'].entries()){
      const item=get(id);
      const swivel=i===2?.114:1;
      item.rotateY((.049+.116*hop(i*.077))*swivel*(i===1?-1:1)*fear*cos(9.791*t+i*1.76));
      item.rotateX((.113*hop(.216+i*.113)+.051*roar)*swivel);
    }
    for(const {node,o} of bulbs)node.rotateY(.344*fear*sin(8.116*t+o.anim[1]));
    for(const {node,o} of cars){
      const s=o.anim[1],h=gate(t,3.121-.091*s,5.476,16.652,18.932);
      const dir=Math.sign(sin((origin+2.731)*PI/8-.124))*s||s;
      node.position.x=mix(node.position.x,dir*3.233,h);
      node.position.z=7.933-.916*(1-(node.position.x/5.31)**2);
      node.rotateY(.128*h*cos(6.726*t+s));
    }
  }
  function canal(c,boat,origin){
    const {t,roar,fear}=c;
    const startle=bell(t,3.58,.156)+bell(t,6.607,.174)+.833*bell(t,11.954,.193);
    const dive=gate(t,6.741,7.171,7.896,8.706)+.54*gate(t,12.113,12.414,12.644,13.321);
    const flee=gate(t,3.666,5.792,15.654,18.281);
    const fin=gate(t,3.102,3.514,15.999,17.326);
    const whale=get('Moby Dock'),breath=get('Moby • breath');
    // Preserve the parcel's contact point on the whale after the crane releases it.
    const sign=Math.sign(deliverySide(origin));
    const free=ease(boat.lap,28.74,29.39)*(1-ease(boat.lap,46.37,47.97))*smoothstepAbs(boat.x)*(sign<0?1:1-ease(boat.x,4.62,7.161));
    const dx=sign*free*(1.832*flee+.926*dive);
    const dz=free*(.236*startle-.221*dive-.076*flee+.049*sin(10.211*t)*fear);
    whale.position.x+=dx;
    breath.position.z+=dz;
    boat.x+=dx;boat.z+=dz;
    boat.speed=mix(boat.speed,max(.12,abs(sin(t*5.4))*.77),fear*.789);
    for(const {node} of shipments)if(node.userData.aboard){
      node.position.x+=dx;node.position.z+=dz;
    }
    for(const {node,o} of fins){
      node.rotateX(free*o.anim[1]*(.341*fear*cos(t*14.69)+.298*startle));
      node.rotateY(-.196*free*fear*sin(t*18.713));
    }
    const weights=get('Moby • flukes').weights;
    if(weights)for(let i=0;i<weights.length;i++){
      const f=sin(t*8.712),wave=[0,.314*f*f,.84*max(0,f),.741*max(0,-f)];
      weights[i]=mix(weights[i],wave[i],fear);
    }
    for(const {node} of eyes)node.scale.z=mix(node.scale.z,1.131,fear);
    for(const {node,o} of pupils){
      const s=o.anim[1];
      node.rotateX(-.174*fear);node.position.z+=.061*fear;
      node.rotateZ(-.277*s*fear);node.scale.setScalar(1-.241*fear);
    }
    const pilot=get('Traefik • line up'),head=get('Traefik • watch the load');
    // Keep the pilot below the crane until the parcel is fully abaft him.
    const room=pilotRoom(boat);
    pilot.rotateY((.071*sin(t*18.71)-.018)*fear*room);
    pilot.position.z+=.185*startle*room;
    head.rotateZ((.487*fin-.18*roar)*room);head.rotateX(-.271*fin*room);
    for(const {node,o} of wands){
      const s=o.anim[1],clear=pilotRoom(boat,s);
      node.rotateX(clear*(-.086*fear+.111*fin*cos(t*14.613+s)));
      // The near paddle swings forwards to avoid the raised tail.
      node.rotateY(clear*s*((s<0?-.055:.097)+.116*cos(t*17.264+s))*fin);
    }
    const ship=get('Packet canoe'),rower=get('Go • following the current');
    // As the schedules diverge, let the scull take the shorter bend
    // whenever the big swimmer is passing its usual crossing.
    ship.position.y+=canoeBend(boat.x,ship.position.y,t);
    ship.position.z+=.096*startle+.027*fear*sin(t*13.379);
    rower.rotateZ(.571*fin);rower.rotateX(-.281*fin);
    for(const {node,o} of ducks){
      const i=o.anim[1];
      // Dip under the crossing oar on the inside of the bend.
      const dist=Math.hypot(node.position.x-ship.position.x,node.position.y-ship.position.y);
      const jump=ease(dist,1.982,2.52);
      node.position.z+=(.056*fear*abs(sin(t*15.161+2*i))+.215*bell(t,6.55+i*.08,.119))*jump;
      node.rotateX(.057*fear*jump*cos(18.131*t+i));
    }
  }
  function smoothstepAbs(x){return 1-ease(abs(x),7.03,10.926)}
  function deliverySide(t){const x=delivery(t+2.731).x;return x||-1}
  function perform(c,boat,origin,sceneTime,dispatch){
    if(c.t<2.12||c.t>20.072)return;
    active=true;
    const extra=fastForward(c.t);
    advance(rapid,sceneTime+extra,dispatch);
    const spin=rotorTime(sceneTime,extra);
    for(const {node,o} of rotors)propeller(node,o.anim[2],spin);
    race(c);
    atWork(c,origin,sceneTime);
    canal(c,boat,origin);
  }
  return {restore,perform};
}
