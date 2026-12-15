import * as T from 'three';
import {origin,resident} from './keeper.js';
import {walkingCamera} from './walk-camera.js';
import {createFootpaths,stops} from './footpaths.js';
import {deck} from './contacts.js';
import {streetHeight} from './streets.js';

const {sin,cos,PI,atan2,exp,hypot,min,max,abs}=Math;
const $=id=>document.getElementById(id);
const icons=['benchIcon','paperIcon','droneIcon','bridgeIcon','organIcon','workshopIcon','bridgeIcon','beaconIcon'];
const orders=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyQ','KeyE'];
const once=['Escape','KeyC','KeyH','KeyG','Space'];
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const onBoard=p=>p.y<-4.07||deck(p);

export function westTerrace(file,{renderer,target,walkSpace,world,cam,line,paint,names,clock,ui,mark,show,params}){
  const host=$('stroll'),canvas=$('picture'),map=$('atlas'),pad=$('pacePad');
  const body=resident(file,world,names,paint);
  const visitor=names.indexOf('Mini Me');
  const paths=createFootpaths({world,line});
  const lens=ui&&walkingCamera(cam,renderer,target,walkSpace);
  const keys=new Set(),stick=new T.Vector2();
  const p=origin.clone();
  const voice={position:p,speed:0,ground:'wood',step:0,run:false,waving:false};
  const mapToggle=$('walkAtlas'),location=$('walkWhere'),line2=$('walkState');
  let elapsed=0,dt=0,age=0,mode='',lap=0,yaw=PI,pace=0,delta=0;
  let priorTime=0,paused=false,drag,grip,pending='',delay=0,first=true,waiting=false;
  let note='',caption='',nextMap=0,press=0;
  const cancel=()=>{
    keys.clear();drag=null;grip=null;stick.set(0,0);
    if(pad)pad.firstElementChild.style.transform='';
  };
  const ready=()=>mode==='walk'||mode==='wave'||mode==='seat';
  const change=tag=>{mode=tag;age=0;voice.waving=tag==='wave';mark()};
  const opened=()=>!map.hidden;
  function updateMap(){
    $('mapTrail').setAttribute('d',paths.route.length?'M'+[p,...paths.route].map(v=>v.x.toFixed(2)+','+v.y.toFixed(2)).join('L'):'');
    $('atFoot').setAttribute('transform','translate('+p.x+' '+p.y+')');
    $('haltWalk').hidden=!paths.goal;
    for(const b of $('guidedStops').children)b.setAttribute('aria-pressed',String(b.dataset.stop===paths.goal?.id));
  }
  function atlas(on){
    map.hidden=!on;
    mapToggle.setAttribute('aria-expanded',String(on));
    if(on)updateMap();
    else if(map.contains(document.activeElement))canvas.focus({preventScroll:true});
  }
  function say(text){note=text;delay=1.14}
  function walkTo(destination){
    atlas(false);
    if(mode==='seat'&&destination==='home')return;
    if(!ready()){pending=destination;return}
    if(mode==='seat'){
      lap=age;pending=destination;change('stand');return;
    }
    if(mode==='wave')change('walk');
    if(!paths.go(p,destination))say('Choose a clear path');
    else delay=0;
    mark();
  }
  function salute(){
    if(mode!=='walk')return;
    paths.cancel();change('wave');delay=0;
  }
  function start(){
    if(!ui||!host||show?.locked||clock.flight?.active||clock.excursion?.active)return false;
    cancel();lens.reset();paths.cancel();p.copy(origin);
    priorTime=clock.t;paused=clock.paused;lap=clock.t+clock.phase;
    ui.hold(true);clock.paused=false;clock.display=clock.t;
    elapsed=delay=pace=delta=nextMap=0;dt=0;yaw=PI;
    pending='';waiting=false;first=true;press++;
    voice.step=0;voice.sole=null;voice.speed=0;
    change('stand');
    document.documentElement.classList.add('foot','flight');
    host.hidden=false;atlas(false);
    $('walkCamera').querySelector('span').textContent='Follow';
    canvas.focus({preventScroll:true});
    return true;
  }
  function stop(){
    if(!mode)return;
    press++;cancel();paths.cancel();atlas(false);
    mode='';host.hidden=true;
    document.documentElement.classList.remove('foot','flight');
    clock.t=priorTime;clock.display=priorTime;clock.paused=paused;
    ui.hold(false);ui.setPlay();mark();
    canvas.focus({preventScroll:true});
  }
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  function tick(seconds){
    if(!mode||document.hidden){dt=0;return}
    dt=first?0:min(.1,seconds);first=false;
    elapsed+=dt;age+=dt;clock.t+=dt;clock.display=clock.t;delay-=dt;
    const spin=held('KeyE')-held('KeyQ');
    if(spin)lens.orbit(spin*2.29*dt,0);
    mark();
  }
  function sync(time){
    const foot=paint.uniforms.stroll.value;
    foot.w=0;
    if(!mode){body.seat(time);return}
    const angle=lens.state.yaw;
    const side=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick.x;
    const up=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-stick.y;
    const dx=sin(angle)*up-cos(angle)*side,dy=-cos(angle)*up-sin(angle)*side;
    const input=hypot(dx,dy)>.098;
    const running=!!held('ShiftLeft','ShiftRight')||stick.length()>.808;
    const guided=!!paths.goal&&!input;
    if(mode==='stand'&&age>=body.length('Stand')||mode==='wave'&&(age>=body.length('Hello')||input))change('walk');
    if(mode==='sit'&&age>=body.length('Sit'))change('seat');
    if(mode==='seat'&&input){lap=age;change('stand')}
    if(mode==='walk'&&pending){
      const dest=pending;pending='';
      if(!input)walkTo(dest);
    }
    const moving=mode==='walk'&&(input||paths.goal);
    const desired=moving?(running?1.865:guided?1.213:.855):0;
    pace+=(desired-pace)*(1-exp(-18*dt));
    const motion=paths.step(p,dt,mode==='walk'?pace:0,input&&mode==='walk'?dx:0,input&&mode==='walk'?dy:0,clock.t);
    waiting=motion.waiting;
    const targetYaw=mode==='wave'?angle+PI:mode==='return'||mode==='sit'||mode==='seat'||mode==='stand'?PI:
      motion.speed>.01?atan2(motion.dx,-motion.dy):yaw;
    const turn=atan2(sin(targetYaw-yaw),cos(targetYaw-yaw));
    yaw+=turn*(1-exp(-17*dt));
    if(motion.arrived==='home'&&gap(p,origin)<.038)change('return');
    if(mode==='return'&&(abs(turn)<.018||age>.48)){yaw=PI;change('sit')}
    delta=hypot(motion.dx,motion.dy);
    if(motion.arrived&&motion.arrived!=='point'&&motion.arrived!=='home')say('Arrived');
    voice.speed=motion.speed;voice.run=running;
    foot.set(p.x,p.y,p.z,visitor);
    const stamp=voice.step;
    body.live(mode,p,yaw,age,delta,dt,motion.speed,voice,lap);
    voice.ground=onBoard(voice.step!==stamp&&voice.sole||p)?'wood':'stone';
    if(opened()&&elapsed>=nextMap){updateMap();nextMap=elapsed+.07}
    let near=stops[0];
    for(const stop of stops)if(gap(p,stop)<gap(p,near))near=stop;
    const title=gap(p,near)<1.82?near.label:
      p.y<-13.9?'Lantern Line':p.y< -6.3?(p.x<0?'West lift':'East lift'):
      p.x<0?'West quay':'East quay';
    const sub=delay>0?note:mode==='seat'?'Move to stand':mode==='stand'?'Setting out':
      mode==='wave'?'Hello!':mode==='sit'||mode==='return'?'Taking a seat':waiting?'Waiting for the lift':
      paths.goal?'To '+(paths.goal.label||'the path'):motion.blocked?'Try another direction':
      motion.speed>.01?(running?'Running':'Walking'):'Tap a path or open the map';
    if(caption!==title+' '+sub){
      caption=title+' '+sub;location.textContent=title;line2.textContent=sub;
    }
  }
  function direct(){
    return lens.direct(dt,p,body.centre(),paths.route,mode);
  }
  function inspect(){
    if(!mode)return {mode:'off'};
    return {mode,age,time:clock.t,position:p.toArray(),speed:voice.speed,yaw,step:voice.step,
      ground:voice.ground,waiting,walkingTo:paths.goal?.id||null,keys:[...keys],stick:stick.toArray(),
      status:line2.textContent,...lens.inspect()};
  }
  function open(){
    if(params.has('walk')&&start()){
      const id=params.get('walk');
      if(stops.some(o=>o.id===id))pending=id;
    }
  }
  function camera(){
    $('walkCamera').querySelector('span').textContent=lens.view();mark();
  }
  async function point(x,y){
    if(!ready())return;
    const now=++press;
    const {point,tech}=await lens.tap(x,y);
    if(now!==press||!mode)return;
    if(names[tech]==='Mini Me'){
      if(mode==='seat'){lap=age;change('stand')}
      else if(gap(point,origin)<.92&&gap(p,origin)>.88)walkTo('home');
      else salute();
      return;
    }
    const z=streetHeight(point.x,point.y,.22);
    if(z===null||abs(point.z-z)>.313){say('Tap a path to walk');return}
    walkTo({x:point.x,y:point.y});
  }
  if(ui){
    for(const [i,o] of stops.entries()){
      const b=document.createElement('button');
      b.dataset.stop=o.id;
      b.innerHTML='<svg><use href="#'+icons[i]+'"/></svg>'+o.label;
      b.onclick=()=>walkTo(o.id);
      $('guidedStops').append(b);
      const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('cx',o.x);circle.setAttribute('cy',o.y);circle.setAttribute('r',.49);
      $('mapStops').append(circle);
    }
    const mute=$('walkSound'),speaker=$('radioSound')??$('sound');
    function syncVolume(){
      mute.setAttribute('aria-label',speaker.getAttribute('aria-label')||'Sound');
      mute.setAttribute('aria-pressed',speaker.getAttribute('aria-pressed'));
      mute.querySelector('use').setAttribute('href',speaker.querySelector('use').getAttribute('href'));
      mute.disabled=speaker.disabled;
    }
    new MutationObserver(syncVolume).observe(speaker,{attributes:true,subtree:true,attributeFilter:['href','aria-label','aria-pressed','disabled']});
    syncVolume();
    let intent;
    mute.onpointerdown=()=>intent=mute.getAttribute('aria-pressed')!=='true';
    mute.onclick=()=>{if(intent==null||intent!==(speaker.getAttribute('aria-pressed')==='true'))speaker.click();intent=null;syncVolume()};
    mapToggle.onclick=()=>atlas(!opened());
    $('walkLeave').onclick=stop;
    $('atlasClose').onclick=()=>atlas(false);
    $('walkCamera').onclick=camera;
    $('walkHome').onclick=()=>walkTo('home');
    $('walkHello').onclick=salute;
    $('haltWalk').onclick=()=>{paths.cancel();atlas(false)};
    addEventListener('keydown',e=>{
      if(!mode||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
      if(e.target.closest('input,select,textarea,[contenteditable]'))return;
      const code=e.code;
      if(code==='Space'&&e.target.closest('button:focus-visible'))return;
      if(!orders.includes(code)&&!once.includes(code))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(e.repeat)return;
      if(code==='Escape'){if(opened())atlas(false);else stop()}
      else if(code==='KeyG')atlas(!opened());
      else if(code==='KeyH')walkTo('home');
      else if(code==='Space')salute();
      else if(code==='KeyC')camera();
      else{keys.add(code);if(opened())atlas(false)}
    },true);
    addEventListener('keyup',e=>{if(keys.delete(e.code))e.stopImmediatePropagation()},true);
    addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);
    const steer=e=>{
      const r=pad.getBoundingClientRect();
      stick.set(e.clientX-r.x-r.width*.5,e.clientY-r.y-r.height*.5).divideScalar(r.width*.34).clampLength(0,1);
      pad.firstElementChild.style.transform='translate('+(stick.x*23)+'px,'+(stick.y*23)+'px)';
    };
    pad.onpointerdown=e=>{
      e.preventDefault();grip=e.pointerId;pad.setPointerCapture(grip);atlas(false);steer(e);
    };
    pad.onpointermove=e=>{if(e.pointerId===grip)steer(e)};
    pad.onlostpointercapture=()=>{stick.set(0,0);grip=null;pad.firstElementChild.style.transform=''};
    canvas.addEventListener('pointerdown',e=>{
      if(!mode||e.button!==0||drag)return;
      if(opened()){atlas(false);return}
      canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      drag.moved+=hypot(x,y);drag.x=e.clientX;drag.y=e.clientY;
      if(drag.moved>4)lens.orbit(-x*.0065,y*.005);
    });
    canvas.addEventListener('pointerup',e=>{
      if(!mode||drag?.id!==e.pointerId)return;
      if(drag.moved<=4)point(e.clientX,e.clientY);
      drag=null;
    });
    canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
    canvas.addEventListener('wheel',e=>{
      if(!mode||e.ctrlKey||e.metaKey)return;
      e.preventDefault();e.stopImmediatePropagation();
      lens.zoom(e.deltaY);
    },{capture:true,passive:false});
  }
  return {get active(){return !!mode},get radio(){return mode?voice:null},
    tick,sync,direct,inspect,open,start,stop};
}
