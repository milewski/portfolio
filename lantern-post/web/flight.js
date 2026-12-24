import {rotorRate} from './rotor.js';
import {Vector3,Quaternion,Euler,MathUtils} from 'three';
import {terrain} from './piloting.js';
import {portals} from './realm-port.js';
import {chapter,composition,shotCoordinates} from './making.js';

const $=id=>document.getElementById(id);
const page=document.documentElement;
const PI=Math.PI,{sin,cos,min,max,exp}=Math;
const V=()=>new Vector3();
const clamp=MathUtils.clamp,blend=MathUtils.smoothstep;
const views=['chase','nose','map'],labels=['Chase','Onboard','Above'];
const keys=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyR','KeyX','KeyZ'];
function readMap(){
  const data=$('survey'),s=data.textContent.trim();
  const surface=terrain(Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
  data.remove();return surface;
}
// This camera is independent of the orbit lens. Closing either view restores
// the inspection pose, even after changing cameras, lighting or window size.
export function cinema(cam,world){
  const cart=world.getObjectByName('Express • RabbitMQ'),vehicle=world.getObjectByName('Kite • printed guards');
  const eye=cam.clone(),aim=V();
  eye.layers.enable(1);
  const aimCamera=fov=>{
    eye.fov=fov;eye.aspect=cam.aspect;eye.lookAt(aim);eye.updateProjectionMatrix();
    return {eye,range:eye.position.distanceTo(aim)};
  };
  function tour(t){
    return aimCamera(shotCoordinates(composition(t,cart.position,vehicle.position),eye.position,aim,cam.aspect));
  }
  return {tour,eye,aim,aimCamera,vehicle};
}

export function flight({cam,world,clock,ui,show,params,mark,speed,cinema,locks}){
  const surface=readMap();
  const {vehicle,eye,aim,aimCamera,tour}=cinema,deck=world.getObjectByName('Kite • flight deck');
  const gates=portals({locks,surface,drone:[vehicle,deck],mark});
  const portal=$('droneGate');
  let model=gates.current;
  const sticks=world.getObjectsByProperty('name','Ferris • stick');
  const controls=$('radio'),broadcast=$('broadcast'),readout=$('telemetry'),thumbs=$('thumbs');
  const name=$('stageName'),mission=$('mission'),compass=$('bearing'),seek=$('buildSeek');
  const play=$('buildPlay'),home=$('return'),view=$('viewfinder');
  const bits=new Set(),held=new Map();
  const v=V(),q=new Quaternion(),e=new Euler(),transition=V(),focus=V(),prev=V();
  const rotors={rotor:0,cart:0,bench:0,hangar:0};
  const fromRotation=new Quaternion(),fromLook=V(),fromAim=V();
  let blendIn=false,homeFov=48;
  const control={lift:0,turn:0,forward:0,strafe:0,precision:false};
  const startAt=30.793,endAt=34.259;
  let status='',age=0,elapsed=0,sequence=0,wasPaused=false,paused=false,prior=0;
  let flying=0,viewId=0,zoom=1,returning=null,dragging=null,stamp=-100,homeOnStart=false;
  let firstFrame=true;
  function state(value){
    status=value;age=0;stamp=-100;
    page.classList.toggle('flight',!!value);page.dataset.flight=value||'off';
    controls.hidden=!value;
    const story=value==='build';
    broadcast.hidden=!story;readout.hidden=story;
    thumbs.hidden=!['free','launch'].includes(value);
    portal.disabled=value!=='free';
    if(value==='free')gates.warm();
    home.disabled=value==='home'||value==='land';view.disabled=home.disabled;
    home.style.opacity=home.disabled?'.5':'';
    if(!value)return;
    $('picture').focus({preventScroll:true});
  }
  function clear(){
    bits.clear();held.clear();
    for(const b of thumbs.querySelectorAll('button'))b.classList.remove('pressed');
  }
  function save(){
    if(!status){
      wasPaused=clock.paused;prior=clock.t;ui.hold(true);clear();
      firstFrame=true;
    }
    gates.reset();model=gates.current;
    clock.paused=false;paused=false;dragging=null;homeOnStart=false;
    elapsed=0;zoom=1;viewId=0;blendIn=false;setView(0);mark();
  }
  function leave(restore=true){
    if(!status)return;
    clear();dragging=null;
    gates.reset();model=gates.current;
    if(restore)clock.t=prior;
    clock.display=clock.t;
    clock.paused=wasPaused;state('');ui.hold(false);ui.setPlay();mark();
    $('picture').focus({preventScroll:true});
  }
  function setView(i){
    viewId=i;view.querySelector('span').textContent=labels[i];
    view.setAttribute('aria-label','Camera · '+labels[i]+' · C');
    mark();
  }
  function setPause(pause){
    paused=pause;
    const icon=paused?'playIcon':'pauseIcon';
    play.setAttribute('aria-label',paused?'Play build':'Pause build');
    play.querySelector('use').setAttribute('href','#'+icon);
    clock.paused=pause;mark();
  }
  function setTime(t){
    sequence=clamp(t,0,47.99);
    clock.t=sequence-clock.phase;clock.display=clock.t;
    if(!dragging)seek.valueAsNumber=sequence;
    $('buildTime').textContent='0:'+String(Math.floor(sequence)).padStart(2,'0');mark();
  }
  function build(t=0,pause=false){
    if(show.locked||clock.excursion?.active)return;
    save();state('build');setTime(t);setPause(pause);
  }
  function launch(){
    if(show.locked||clock.excursion?.active||status&&status!=='build')return;
    const spot=((clock.t+clock.phase)%48+48)%48;
    // Take over in place if the demonstration flight is already airborne.
    const midair=spot>33.784&&spot<42.327;
    save();
    returning=null;flying=0;
    if(midair){
      const point=vehicle.position;
      transition.copy(point);fromRotation.copy(vehicle.quaternion);
      tour(spot);fromLook.copy(eye.position);fromAim.copy(aim);homeFov=eye.fov;blendIn=true;
      model.reset(point.x,point.y,max(point.z,surface(point.x,point.y)+.29));
      sequence=spot;
      state('free');
    }else{
      state('launch');setTime(spot>30.88&&spot<33.748?spot:startAt);
    }
  }
  function land(){
    if(status==='launch'){homeOnStart=true;return}
    if(status!=='free')return;
    clear();blendIn=false;
    const city=gates.inside;
    gates.landing();model=gates.current;
    if(city){
      model.camera(eye.position,aim,'chase',1/60,1);
      gates.focus(eye.position,aim,'chase',1);
    }
    fromLook.copy(eye.position).sub(model.p);fromAim.copy(aim).sub(model.p);homeFov=eye.fov;
    returning=gates.tide.returnHome(model);state('home');
  }
  function display(){
    if(elapsed-stamp<.061&&!paused)return;
    stamp=elapsed;
    if(status==='build'){
      const [,title,detail]=chapter(sequence);
      if(name.textContent!==title)name.textContent=title;
      mission.textContent=detail;
      compass.style.transform='rotate('+sequence*7.5+'deg)';
      return;
    }
    const district=status==='free'?gates.chapter():'';
    const chosen=district?district:status==='launch'?'Taking off':status==='home'?'Returning home':status==='land'?'Landing':model.edge?'Village edge':model.low?'Clearing roofs':'Kite';
    if(name.textContent!==chosen)name.textContent=chosen;
    const alt=status==='free'||status==='home'?model.p.z:vehicle.position.z;
    const velocity=status==='free'?model.velocity.length():0;
    mission.textContent=alt.toFixed(1)+' m   ·   '+(status==='free'?velocity.toFixed(1)+' m/s':'Airmail depot');
    compass.style.transform='rotate('+model.yaw*180/PI+'deg)';
  }
  function axis(){
    const read=(...codes)=>+codes.some(k=>bits.has(k)||held.has(k));
    control.lift=read('Space','KeyR')-read('ShiftLeft','ShiftRight','KeyX');
    control.forward=read('KeyW','ArrowUp')-read('KeyS','ArrowDown');
    control.strafe=read('KeyD','ArrowRight')-read('KeyA','ArrowLeft');
    control.turn=read('KeyE')-read('KeyQ');
    control.precision=read('KeyZ');
  }
  function tick(dt){
    if(!status||document.hidden)return;
    if(firstFrame){dt=0;firstFrame=false}
    if(paused){display();return}
    age+=dt;elapsed+=dt;
    if(status==='build'){
      if(sequence+dt*speed.value>=48){leave(false);return}
      setTime(sequence+dt*speed.value);
    }else if(status==='launch'){
      setTime(min(endAt,sequence+dt*2.452));
    }else if(status==='free'||status==='home'){
      clock.t+=dt*speed.value;clock.display=clock.t;
      flying+=dt;
      if(status==='free'){
        axis();gates.tick(dt,control);model=gates.current;
        if(gates.moving)blendIn=false;
      }
      else if(returning(age)){state('land');setTime(44.486)}
    }else if(status==='land'){
      if(sequence>=47.732){leave(false);return}
      setTime(sequence+dt*1.257);
    }
    display();mark();
  }
  function binding(){
    if(status!=='free'&&status!=='home')return null;
    // Repeat the pilot's looking-up poses. Keep the rotors at full speed
    // by looping over an exact number of turns. The cart waits by the U1.
    rotors.bench=37.664-3.422*cos(flying*.618);
    const period=17/rotorRate;
    rotors.rotor=endAt+flying%period;
    rotors.cart=min(47.6,sequence+flying);
    rotors.hangar=status==='home'?min(44.486,40.18+age*1.342):35;
    return rotors;
  }
  function sync(p,rotation){
    vehicle.position.copy(p);deck.position.copy(p);
    vehicle.quaternion.copy(rotation);deck.quaternion.copy(rotation);
  }
  function aspectFov(fov){
    return min(98,Math.atan(Math.tan(fov*PI/360)*max(1,1.067/cam.aspect))*360/PI);
  }
  // The landing camera meets the last pose of the autonomous shot. No
  // teleport to a second drone when returning the radio to the bench.
  function direct(dt){
    if(status==='build'||status==='land')return tour(sequence);
    if(status==='launch'){
      tour(sequence);
      const a=blend(sequence,32.906,endAt);
      v.copy(vehicle.position);
      v.z+=a*max(0,surface(v.x,v.y)+.285-v.z);
      q.setFromEuler(e.set(0,0,PI));
      vehicle.quaternion.slerp(q,a);
      sync(v,vehicle.quaternion);
      eye.position.lerp(prev.set(v.x,v.y-4.237,v.z+2.647),a);
      aim.lerp(focus.set(v.x,v.y+.266,v.z-.123),a);
      const fov=eye.fov+(aspectFov(48)-eye.fov)*a;
      if(sequence>=endAt){
        model.reset(v.x,v.y,v.z);
        state('free');if(homeOnStart)land();
      }
      return aimCamera(fov);
    }
    const free=status==='free',a=blendIn?blend(age,0,.618):1;
    v.copy(model.p);
    if(free)v.z+=.036*sin(model.time*3.61)*a;
    if(a<1){
      v.lerp(transition,1-a);
      q.copy(fromRotation).slerp(model.heading,a);
    }else q.copy(model.heading);
    sync(v,q);
    if(free){
      for(let i=0;i<sticks.length;i++){
        const forward=i?model.stick.y:model.stick.z,right=i?model.stick.x:control.turn;
        sticks[i].quaternion.setFromEuler(e.set(-forward*.312,right*.312,0));
      }
      model.camera(eye.position,aim,views[viewId],dt,zoom);
      gates.focus(eye.position,aim,views[viewId],zoom);
      let fov=aspectFov(viewId===1?77:gates.inside?61:48);
      if(a<1){
        eye.position.lerp(fromLook,1-a);aim.lerp(fromAim,1-a);
        fov=homeFov+(fov-homeFov)*a;
      }
      const lens=aimCamera(fov);
      if(!gates.inside&&viewId===0)lens.range=min(lens.range,eye.position.distanceTo(model.p)+1.75);
      return lens;
    }
    const follow=blend(age,0,.726);
    const lower=blend(age,1.3,3.541)*(1-blend(model.p.z,4.342,12.991));
    const look=prev.set(.914,-5.385,3.916);
    look.lerp(v.set(.264,-4.215,2.694),lower);
    eye.position.copy(fromLook).lerp(look,follow).add(model.p);
    aim.copy(fromAim).lerp(focus.set(0,0,-.245*lower),follow).add(model.p);
    gates.focus(eye.position,aim,'chase',1);
    return aimCamera(homeFov+(aspectFov(48-5.525*lower)-homeFov)*follow);
  }

  function changeView(){
    if(status==='free'||status==='launch')setView((viewId+1)%views.length);
  }
  const consume=ev=>{ev.stopImmediatePropagation();ev.preventDefault()};
  function keydown(ev){
    if(ev.ctrlKey||ev.altKey||ev.metaKey||show.locked||clock.excursion?.active)return;
    if(ev.target.closest?.('input:not(#buildSeek),textarea,[contenteditable]'))return;
    const key=ev.code;
    if(key==='KeyV'||key==='KeyP'){
      consume(ev);
      if(!ev.repeat)key==='KeyP'?launch():build();
      return;
    }
    if(!status)return;
    if(key==='Escape'){consume(ev);leave();return}
    if(status==='build'){
      if(key==='Space'&&!ev.target.closest?.('button')){consume(ev);if(!ev.repeat)setPause(!paused)}
      if(key==='ArrowRight'||key==='ArrowLeft'){
        consume(ev);
        const step=ev.shiftKey?1:paused?1/60:.5;
        setTime(sequence+(key==='ArrowRight'?step:-step));
      }
      return;
    }
    if(keys.includes(key)){
      if(key==='Space'&&ev.target.closest?.('button')&&ev.target.matches(':focus-visible'))return;
      consume(ev);bits.add(key);
    }else if(key==='KeyG'&&status==='free'){
      consume(ev);if(!ev.repeat)gateAction();
    }else if(key==='KeyC'||key==='KeyH'){
      consume(ev);if(!ev.repeat)key==='KeyC'?changeView():land();
    }
  }
  addEventListener('keydown',keydown,true);
  addEventListener('keyup',ev=>{if(bits.delete(ev.code))consume(ev)},true);
  for(const event of ['blur','pagehide'])addEventListener(event,clear);
  document.addEventListener('visibilitychange',clear);
  for(const pad of thumbs.querySelectorAll('[data-key]')){
    const key=pad.dataset.key;
    pad.addEventListener('pointerdown',ev=>{
      ev.preventDefault();pad.setPointerCapture(ev.pointerId);
      pad.classList.add('pressed');held.set(key,ev.pointerId);
    });
    const lift=ev=>{
      if(held.get(key)===ev.pointerId){held.delete(key);pad.classList.remove('pressed')}
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,lift);
    pad.oncontextmenu=ev=>ev.preventDefault();
  }
  $('picture').addEventListener('wheel',ev=>{
    if(status!=='free')return;
    ev.preventDefault();ev.stopImmediatePropagation();
    const delta=ev.deltaY*(ev.deltaMode===1?16:ev.deltaMode===2?innerHeight:1);
    zoom=clamp(zoom*exp(clamp(delta,-225,225)*.0012),.612,2.723);
  },{capture:true,passive:false});
  $('retire').onclick=()=>leave();
  $('pilot').onclick=$('takeOver').onclick=launch;
  $('assemble').onclick=()=>build();
  view.onclick=()=>{changeView();$('picture').focus({preventScroll:true})};
  function gateAction(){
    if(status!=='free')return;
    clear();gates.action();$('picture').focus({preventScroll:true});
  }
  portal.onclick=gateAction;
  home.onclick=land;
  play.onclick=()=>{setPause(!paused);$('picture').focus({preventScroll:true})};
  seek.addEventListener('pointerdown',ev=>{
    dragging={paused,id:ev.pointerId};setPause(true);seek.setPointerCapture(ev.pointerId);
  });
  seek.addEventListener('input',()=>setTime(seek.valueAsNumber));
  const release=ev=>{
    if(dragging&&ev.pointerId===dragging.id){
      const p=dragging.paused;dragging=null;
      if(status==='build')setPause(p);
    }
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture'])seek.addEventListener(event,release);
  function open(){
    if(params.has('gate')||params.has('realm')){
      save();sequence=endAt;returning=null;flying=0;state('free');
      const side=params.get('gate')||params.get('realm');
      gates.approach(side==='east'?'east':'west',params.has('realm'));
    }else if(params.has('fly')||params.has('drone'))launch();
    else if(params.has('build'))build(Number(params.get('build'))||0,params.has('paused'));
  }
  function inspect(){
    return {...gates.inspect(),mode:status||'off',age,sequence,chapter:name.textContent,paused,view:views[viewId],zoom,
      position:vehicle.position.toArray(),deck:deck.position.toArray(),yaw:model.yaw,
      speed:model.velocity.length(),clearance:gates.inside?model.clearance:vehicle.position.z-gates.tide.floor(vehicle.position.x,vehicle.position.y),
      inputs:[...bits,...held.keys()],sticks:sticks.length,
      camera:eye.position.toArray(),aim:aim.toArray(),focus:eye.fov};
  }
  const radio={};
  function levels(){
    if(!status)return null;
    radio.realm=gates.audio;
    radio.mode=status;radio.camera=views[viewId];radio.lift=control.lift;
    radio.turn=control.turn;radio.bank=control.strafe;radio.cart=rotors.cart;
    return radio;
  }
  function renderRealm(renderer,eye,target){
    return gates.draw(renderer,eye,target,views[viewId]);
  }
  return {direct,binding,launch,build,tick,open,inspect,levels,renderRealm,get active(){return !!status}};
}
