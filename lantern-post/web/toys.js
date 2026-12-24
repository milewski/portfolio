import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {binary} from './kraken.js';
import {boatTraffic} from './toys-channel.js';
import {driver,lowCeiling,cameraClearance} from './toys-drive.js';
import {workshop,printEnd,release,liftoff,orbitDoor} from './toys-workshop.js';
import {atlas} from './toys-orbit.js';
import {voyage,releaseTime,landed} from './toys-delivery.js';
import {splashdown} from './toys-impact.js';

export const toyChoices=[
  {kind:'car',label:'RC roadster'},
  {kind:'ship',label:'Toy tugboat'},
  {kind:'rocket',label:'Skylark rocket'}
];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const $=id=>document.getElementById(id);
const {cos,sin,abs,min,max,PI,exp}=Math;
const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp;
const views={car:['Trail','Bonnet','Above'],ship:['Wake','Cabin','Above'],rocket:['Chase','Planet','Horizon']};
const icons={ship:'toyShip',rocket:'toyRocket',car:'toyCar'};
const sticks=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'];
const freeAt=release+.972;

export async function readToys(){
  const open=async id=>new GLTFLoader().parseAsync(await binary(id),'');
  const [shop,earth]=await Promise.all([open('print-shop'),open('orbit-world')]);
  return {shop,earth};
}

export function createToys({toysFile,cam,world,rigs,paint,names,clock,ui,mark,speed,show,params}){
  const room=workshop(toysFile.shop,{world,rigs,paint,names});
  const globe=atlas(toysFile.earth,room.upperStage);
  const descent=splashdown(room,globe);
  const motor=driver(),traffic=boatTraffic(rigs);
  const eye=cam.clone(),aim=V(),target=V(),wanted=V(),forward=V(),up=V(0,0,1);
  eye.layers.enable(1);
  const host=$('toyRide'),status=$('toyStatus'),title=$('toyName');
  const keys=new Set(),pointers=new Map(),input={};
  const gauge=$('toyTrack')?.firstElementChild;
  const beacon=$('toyBeacon'),volume=$('toyVolume'),audio=$('radioSound')??$('sound');
  let prior=0,priorPause=false,age=0,kind='',view=0,zoom=1,rolling=false;
  let radio={},stage='',first=false,prevStatus='';
  const lakeAudio={toy:'splashdown',ambient:true,position:V()};
  let elapsed=0,build=0;
  const free=()=>!descent.active&&age>=(kind==='rocket'?orbitDoor:freeAt);
  const space=()=>descent.active?descent.orbit:kind==='rocket'&&age>=orbitDoor;
  const seen=()=>space()?globe.ship:room.payload(kind);

  function clear(){
    keys.clear();pointers.clear();
    for(const b of host?.querySelectorAll('[data-key]')??[])b.classList.remove('pressed');
  }
  function updateSound(){
    const s=audio;
    if(!s||!volume)return;
    const icon=s.querySelector('use')?.getAttribute('href')||'#quietIcon';
    volume.querySelector('use').setAttribute('href',icon);
    const description=s.getAttribute('aria-label')||'Sound';
    volume.setAttribute('aria-label',description);
    volume.setAttribute('aria-pressed',s.getAttribute('aria-pressed'));
    volume.disabled=s.disabled;
    volume.title=description;
  }
  function changeCamera(n){
    view=n%3;zoom=1;
    $('toyCamera').querySelector('span').textContent=views[kind][view];
    mark();
  }
  function state(tag){
    if(stage===tag)return;
    stage=tag;
    const play=free();
    $('toyLaunch').hidden=play||descent.active;
    $('toyReentry').hidden=!play||!space();
    $('toyRadio').hidden=!play;
    $('toyTouch').hidden=!play;
    $('toyAltitude').hidden=$('toyHeight').hidden=beacon.hidden=!space()||descent.active;
    host.toggleAttribute('data-space',space());
    host.dataset.mode=stage;
    $('toyThrottle').textContent=space()?'Speed':'Throttle';
    $('toySkipBuild').querySelector('span').textContent=kind==='car'?'Drive now':kind==='ship'?'Sail now':'Go to orbit';
    if(play)changeCamera(view);
  }
  function beginRide(){
    rolling=true;
    if(kind==='rocket')globe.reset();
    else if(kind==='ship'){
      const p=room.released.ship.p;
      motor.reset(true,p.x-.216,p.y-.956,-PI/2);
    }else motor.reset(false,10.54,-6.176,0);
    state(space()?'orbit':'free');
  }
  function showStatus(){
    const spacecraft=kind==='rocket';
    let line;
    if(descent.active){
      state(descent.orbit?'deorbit':descent.airborne?'reentry':'splash');
      line=descent.line();
    }else if(free()){
      if(space()){
        const stamps=globe.visited,complete=stamps===globe.total;
        line=globe.found?'Stamped · '+globe.found:complete?'All seven ports surveyed':
          stamps+' / '+globe.total+' ports  ·  '+globe.height.toFixed(1)+' m up';
        beacon.hidden=complete;
        if(!complete){
          beacon.querySelector('svg').style.transform='rotate('+globe.heading.toFixed(3)+'rad)';
          const direction=(globe.auto?'Following ':'Guide to ')+globe.next;
          const text=beacon.querySelector('span');
          if(text.textContent!==direction)text.textContent=direction;
          beacon.setAttribute('aria-pressed',String(globe.auto));
        }
      }else{
        line=kind==='ship'&&descent.impact?.drain>.06?'Waiting for the tide':
          motor.blocked?(kind==='car'?'Kerb · back up':'Slow ahead'):
          abs(motor.speed).toFixed(1)+' m/s  ·  '+(kind==='ship'?'Canal':'Quayside');
      }
    }else{
      const end=releaseTime+(spacecraft?orbitDoor:freeAt)-release;
      gauge.style.transform='scaleX('+clamp(elapsed/end,0,1).toFixed(4)+')';
      if(build<5.613){
        state('print');
        line='Printing · '+Math.round(100*clamp((build/5.613*60-7)/47,0,1))+'%';
      }else if(build<landed){
        state(build<24.1?'delivery':build<27.724?'assembly':'transfer');
        line=build<6.969?'RabbitMQ · pickup':build<11.084?'To the workshop':
          build<13.19?'Ferris · inspecting ESP32':build<20.946?'Across the canal':
          build<24.1?'Delivery for Ferris':build<26.607?'Fitting the ESP32':
          build<27.724?'Testing the circuit':build<34.41?'Kite · special delivery':
          kind==='ship'?'Lowering to the canal':'Lowering to the quay';
      }else if(spacecraft){
        state(age<liftoff?'countdown':'ascent');
        line=age<liftoff?'Liftoff in '+Math.ceil((liftoff-age)*1.61):
          age<10.51?'Liftoff':'Upper stage away';
      }else{
        state('rollout');
        line=kind==='ship'?'Casting off':'Radio connected';
      }
    }
    if(line!==prevStatus){status.textContent=line;prevStatus=line}
    const flash=descent.active?descent.flash():spacecraft?smooth(age,orbitDoor-.445,orbitDoor)* (1-smooth(age,orbitDoor,orbitDoor+.548)):0;
    host.style.setProperty('--burn',flash.toFixed(3));
  }
  function returnHome(){
    if(!space()||descent.active)return;
    clear();descent.start(view);showStatus();mark();
    $('picture').focus({preventScroll:true});
  }
  function skip(){
    if(!kind||free()||descent.active)return;
    age=kind==='rocket'?orbitDoor+.625:freeAt;
    elapsed=releaseTime+age-release;
    build=voyage(elapsed);
    clock.t=build-clock.phase;clock.display=clock.t;
    beginRide();showStatus();mark();
  }
  function start(which,immediate=false){
    const next=toyChoices.find(o=>o.kind===which);
    if(!next||!ui||!host||show?.locked||show?.invited||clock.flight?.active)return false;
    if(!kind&&clock.excursion?.active)return false;
    if(!kind){
      prior=clock.t;priorPause=clock.paused;ui.hold(true);
    }
    clear();
    elapsed=build=0;
    kind=which;age=0;view=0;zoom=1;rolling=false;stage='';first=true;prevStatus='';
    radio={toy:kind};
    clock.t=-clock.phase;
    clock.display=clock.t;clock.paused=false;
    document.documentElement.classList.add('print-ride','flight');
    $('picture').focus({preventScroll:true});
    host.hidden=false;
    title.textContent=next.label;
    $('toyBadge').querySelector('use').setAttribute('href','#'+icons[kind]);
    updateSound();showStatus();
    if(immediate)skip();
    mark();
    return true;
  }
  function stop({resume=false}={}){
    if(!kind)return;
    clear();descent.leave();room.hide();
    kind='';stage='';rolling=false;
    host.hidden=true;host.removeAttribute('data-space');
    document.documentElement.classList.remove('print-ride','flight');
    clock.t=prior;clock.display=prior;clock.paused=resume?false:priorPause;
    ui.hold(false);ui.setPlay();mark();
    $('picture').focus({preventScroll:true});
  }
  function reset(){
    if(!kind||!free())return;
    beginRide();mark();
  }
  function read(code){return Number(keys.has(code)||pointers.has(code))}
  function controls(){
    input.turn=max(read('KeyA'),read('ArrowLeft'))-max(read('KeyD'),read('ArrowRight'));
    input.forward=max(read('KeyW'),read('ArrowUp'))-max(read('KeyS'),read('ArrowDown'));
    input.lift=max(read('KeyE'),read('Space'))-max(read('KeyQ'),read('ShiftLeft'),read('ShiftRight'));
    input.brake=!space()&&read('Space');
    input.fine=read('ShiftLeft')||read('ShiftRight');
  }
  function tick(dt){
    if(document.hidden)return;
    const recovering=!!descent.impact;
    descent.tick(dt);
    if(!kind){if(recovering)mark();return}
    if(descent.done){stop({resume:true});return}
    if(first){dt=0;first=false}
    const film=free()||descent.active?1:clamp(speed?.value??1,.5,1.65);
    elapsed+=dt*film;
    build=voyage(elapsed);
    age=build<5.613?printEnd*build/5.613:build<landed?printEnd+(release-printEnd)*(build-5.613)/(landed-5.613):release+build-landed;
    clock.t=build-clock.phase;clock.display=clock.t;
    if(free()){
      if(!rolling)beginRide();
      controls();
      if(space())globe.tick(dt,input);
      else if(kind!=='ship'||!(descent.impact?.drain>.06))motor.tick(dt,input);
    }
    showStatus();mark();
  }
  function sync(t,allowed=true){
    const dry=descent.impact?.drain>.006;
    if(!kind){
      room.ambient(t,allowed,dry);
      descent.scene();return;
    }
    room.hide();
    if(free()&&!space()&&!(dry&&kind==='ship'))motor.yieldTo(traffic);
    if(!descent.active&&!space())room.deliver(kind,build,free()?motor:null);
    if(dry)room.links.Spindrift.visible=false;
    descent.scene();
  }

  function chase(p,yaw,boat,aspect){
    const extra=clamp(1/aspect-.81,0,1.4);
    forward.set(sin(yaw),-cos(yaw),0);
    if(view===1){
      eye.position.copy(p).addScaledVector(forward,boat?.191:.211);
      eye.position.z+=boat?.314:.344;
      aim.copy(eye.position).addScaledVector(forward,2.6);
      aim.z-=.263;return 73;
    }
    const reach=(boat?1.718:1.462)*zoom*(1+.36*extra);
    let clearance=0,span=reach;
    for(let i=0;i<=14;i++){
      const d=reach*i/14;
      const x=p.x-forward.x*d,y=p.y-forward.y*d;
      clearance=max(clearance,lowCeiling(x,y,boat));
      const room=cameraClearance(x,y,boat);
      span=min(span,d+max(0,boat?min(room,traffic.clearance(x,y)):room));
    }
    const low=smooth(clearance,0,1);
    const raised=view===2?1-low:0;
    const arm=max(.44,span);
    const trail=mix(arm,.347,raised);
    const deck=boat?.814:.998;
    const lift=mix((boat?1.195:1.333)*zoom*(1+.22*extra),deck,low);
    eye.position.copy(p).addScaledVector(forward,-trail);
    eye.position.z+=mix(lift,5.942*zoom,raised);
    // During a tight turn under the angled depot arch, the bumper can
    // still fit even when the normal chase camera is inside the wall.
    if(!boat&&p.x< -13&&eye.position.y> -5.36&&eye.position.y< -1.68){
      const centre=-14.209-.122785*(eye.position.y+3.534);
      const amount=smooth(eye.position.y,-5.36,-4.794)*(1-smooth(eye.position.y,-2.237,-1.68));
      eye.position.x=mix(eye.position.x,clamp(eye.position.x,centre-.555,centre+.555),amount);
    }
    const run=min(arm,Math.hypot(eye.position.x-p.x,eye.position.y-p.y));
    const elbow=smooth(run,.429,boat?1.621:1.368);
    aim.copy(p).addScaledVector(forward,mix((boat?.391:.41)*elbow,.285,raised));
    aim.z+=mix(boat?.181:.129,0,raised);
    return mix(49+7*extra+16*(1-run/reach),55+5*extra,raised);
  }
  function direct(dt){
    const aspect=cam.aspect;
    eye.aspect=aspect;eye.up.copy(up);
    const ship=kind==='ship',rocket=kind==='rocket';
    const p=seen().position;
    if(descent.active){
      eye.fov=descent.camera(eye,aim,aspect);
    }else if(build<landed){
      eye.fov=room.relay.camera(build,kind,eye,aim,aspect);
    }else if(space()){
      eye.fov=globe.camera(eye,aim,view,aspect);
    }else if(free()){
      eye.fov=chase(p,motor.yaw,ship,aspect);
    }else{
      const tall=clamp(1/aspect-.85,0,1.58);
      const lift=smooth(age,printEnd-.653,release-.31);
      const tilt=rocket?smooth(age,liftoff-.42,orbitDoor):0;
      const frame=rocket?smooth(age,release-.835,release+.062):0;
      aim.copy(p);aim.z+=mix(.143,.486,frame);
      if(rocket){
        // The rocket is printed horizontally. Frame its centre, then arc
        // to the forward quarter for the upright countdown and ascent.
        aim.y-=.328*(1-frame);
        aim.x-=.267*(1-frame);
        aim.z-=.09*tilt;
      }
      const reveal=smooth(age,.2,2.45);
      const side=ship?1.932:rocket?-1.611:1.715;
      wanted.set(mix(.23-.442*reveal,side,lift),mix(-2.032,ship?-1.142:-1.536,lift),
                 mix(.403,rocket?.684:1.164,lift));
      if(rocket){
        wanted.x-=.834*tilt;
        wanted.y-=1.583*tilt;
        wanted.z+=1.809*tilt;
      }
      eye.position.copy(aim).addScaledVector(wanted,1+.434*tall);
      eye.fov=mix(41,45,lift)+5*tall;
      if(!rocket&&age>release-.362){
        const from=target.copy(eye.position),at=wanted.copy(aim),fov=eye.fov;
        const yaw=ship?-PI/2:0;
        const f=chase(p,yaw,ship,aspect);
        const k=smooth(age,release-.362,freeAt);
        eye.position.lerp(from,1-k);aim.lerp(at,1-k);
        eye.fov=mix(fov,f,k);
      }
    }
    eye.lookAt(aim);eye.updateProjectionMatrix();
    return {eye,range:eye.position.distanceTo(aim),spaceScene:space()?globe.scene:null};
  }

  const consume=e=>{e.preventDefault();e.stopImmediatePropagation()};
  if(host&&ui){
    addEventListener('keydown',ev=>{
      if(!kind||ev.metaKey||ev.altKey||ev.ctrlKey)return;
      if(ev.target.closest?.('input,textarea,[contenteditable]'))return;
      const key=ev.code;
      if(key==='Space'&&ev.target.closest?.('button:focus-visible'))return;
      if(key==='Escape'){consume(ev);stop();return}
      if(descent.active)return;
      if(key==='KeyR'&&space()){consume(ev);if(!ev.repeat)returnHome();return}
      if(!free()&&(key==='Space'||key==='Enter'&&!ev.target.closest?.('button'))){
        consume(ev);if(!ev.repeat)skip();return;
      }
      if(sticks.includes(key)){consume(ev);keys.add(key);return}
      if(!free()||!['KeyG','KeyC','KeyH'].includes(key))return;
      consume(ev);
      if(ev.repeat)return;
      if(key==='KeyG'&&space())globe.toggle();
      if(key==='KeyC')changeCamera(view+1);
      if(key==='KeyH')reset();
    },true);
    addEventListener('keyup',ev=>{if(keys.delete(ev.code))consume(ev)},true);
    for(const event of ['blur','pagehide'])addEventListener(event,clear);
    document.addEventListener('visibilitychange',clear);
    $('picture').addEventListener('wheel',ev=>{
      if(!kind||!free()||space()||view===1||ev.ctrlKey||ev.metaKey)return;
      consume(ev);zoom=clamp(zoom*exp(ev.deltaY*.00108),.668,1.638);mark();
    },{capture:true,passive:false});
    $('toyLeave').onclick=()=>stop();
    $('toySkipBuild').onclick=()=>{skip();$('picture').focus({preventScroll:true})};
    $('toyCamera').onclick=()=>changeCamera(view+1);
    $('toyHome').onclick=reset;
    beacon.onclick=()=>globe.toggle();
    $('toyReentry').onclick=returnHome;
    // A trusted press may have already unlocked Web Audio by the time
    // click arrives. Honour the requested state instead of toggling twice.
    let intent;
    const remember=()=>{intent=volume.getAttribute('aria-pressed')!=='true'};
    volume.addEventListener('pointerdown',remember);
    volume.addEventListener('keydown',ev=>{
      if(!ev.repeat&&(ev.key==='Enter'||ev.code==='Space'))remember();
    });
    volume.onclick=()=>{
      if(intent==null||intent!==(audio?.getAttribute('aria-pressed')==='true'))audio?.click();
      intent=null;updateSound();$('picture').focus({preventScroll:true});
    };
    if(audio)new MutationObserver(updateSound).observe(audio,{attributes:true,subtree:true,
      attributeFilter:['href','aria-label','aria-pressed','disabled']});
    for(const button of host.querySelectorAll('[data-key]')){
      const code=button.dataset.key;
      button.addEventListener('pointerdown',ev=>{
        if(!kind)return;
        ev.preventDefault();
        button.setPointerCapture(ev.pointerId);pointers.set(code,ev.pointerId);
        button.classList.add('pressed');
      });
      for(const event of ['pointerup','pointercancel','lostpointercapture']){
        button.addEventListener(event,ev=>{
          if(pointers.get(code)!==ev.pointerId)return;
          pointers.delete(code);button.classList.remove('pressed');
        });
      }
    }
  }

  function open(){
    if(params.has('toy'))start(params.get('toy'),params.get('ride')==='1');
  }
  function inspect(){
    if(!kind)return {mode:'off',impact:descent.impact};
    return {kind,mode:stage,age,build,elapsed,impact:descent.impact,returnTime:descent.active?descent.age:null,view:views[kind][view],camera:eye.position.toArray(),
      inputs:[...keys,...pointers.keys()],zoom,
      aim:aim.toArray(),position:seen().position.toArray(),focus:eye.fov,
      ...(space()?globe.inspect():{yaw:motor.yaw,speed:motor.speed,blocked:!!motor.blocked})};
  }
  function levels(){
    if(!kind){
      const impact=descent.impact;
      if(!impact)return room.radio;
      lakeAudio.position.set(impact.x,impact.y,0);
      lakeAudio.age=lakeAudio.reentry=impact.age;
      lakeAudio.next=room.radio;
      return lakeAudio;
    }
    radio.build=build;radio.reentry=descent.active?descent.age:null;
    radio.age=age;radio.space=space();radio.position=descent.active&&!space()?room.links.Splash.position:seen().position;
    radio.load=space()?globe.speed/3.765:free()?motor.load:0;
    radio.stamps=space()?globe.visited:0;
    radio.steer=free()?motor.steer:0;radio.blocked=free()&&!!motor.blocked;
    return radio;
  }
  return {start,stop,tick,sync,direct,open,inspect,levels,
    impact(){return descent.impact},
    roadPosition(){return room.payload('car').visible?room.payload('car').position:null},
    boatPosition(){return room.payload('ship').visible?room.payload('ship').position:null},
    get active(){return !!kind}};
}
