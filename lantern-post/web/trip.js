import * as T from 'three';
import {airmail} from './route.js';
import {whaleCamera,gateCamera,swingAcross} from './lock-camera.js';
import {languages} from './freight.js';
import {navigation} from './lens.js';
import {balloonTime} from './tailwind.js';
import {switches} from './switches.js';
import {devTools} from './developer.js';
const $=id=>document.getElementById(id);
const vec=(...args)=>new T.Vector3(...args);
const rad=a=>a*Math.PI/180;
const ease=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const cut=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,x)=>a+(b-a)*x;

import {toyChoices} from './toys.js';

export function guide({renderer,cam,world,keepsake,keyboard,locks,dolly,orbit,target,u,paint,names,home,framing,lensAngle,mark,resize,clock}){
  const canvas=renderer.domElement,quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const tip=$('tip'),routes=$('routes');
  const stops=[
    [$('where').textContent,'wing'],['Post office','postIcon',-9.374,-3.757,2.372,8.795,-13.4,28.49],
    ['Red bridge','bridgeIcon',0,1.72,2.821,13.397,-8.79,13.7],
    ['Fish market','marketIcon',9.01,-4.72,1.973,11.84,-7.08,19.8],
    ['Moby Dock','whaleIcon'],['Cable cars','liftIcon',-.34,5.43,6.113,13.196,-1.4,15.45],
    ['Airmail','paperIcon'],['Beacon hill','beaconIcon',0,-21.113,2.668,14.229,177.1,17.744],
    ['FrankenPHP','paradeIcon'],
    ['Moonlander','keyboardIcon',-10.15,-4.166,1.897,1.83,186,89.8],
    ['Ferris','droneIcon',-7.836,-4.071,2.237,2.984,9.5,24],
    ['Workstation','benchIcon',-12.745,-5.286,2.193,4.58,-61,19],
    ['RTX 5090','gpuIcon',-12.869,-5.193,2.113,1.583,-82,14],
    ['Crosshair','boardIcon',-12.797,-5.074,2.792,1.822,-84,8],
    ['Keychron K8','keyboardIcon',-13.012,-5.286,1.419,1.528,-91.35,8.5],
    ['Android','marketIcon',6.553,-5.914,1.612,4.823,-15,14],
    ['Exchange','coinIcon',-9.401,-2.701,4.528,7.863,11,5],
    ['PyTorch','workshopIcon',11.047,-2.936,4.626,2.284,-16,7],
    ['Unsloth','monitorIcon',-10.394,-4.107,2.397,2.64,32.6,19],
    ['Loading bay','cratesIcon',-8.99,-6.029,1.487,11.699,5.38,22.7],
    ['Clockmaker’s lane','bridgeIcon',-3.213,3.498,1.68,17.739,10.336,56.83],
    ['Snapmaker U1','workshopIcon',10.892,-3.764,2.385,4.963,-41.41,21.118],
    ['GitHub & Ollama','trailIcon'],['RabbitMQ','trailIcon'],['PHP balloon concert','trailIcon'],
    ['Leaping koi','fishIcon',-1.626,-5.139,.526,5.467,8.3,23.68],
    ['Waterfall','fallsIcon',.859,8.803,2.037,7.481,-13.6,21.76],
    ['Waterwheel','wheelIcon',4.64,-4.37,1.327,5.492,-38,22.3],
    ['Lost cargo','cargoIcon',1.62,-6.199,0,4.31,3,63],['Duolingo','duoIcon'],
    ['Raspberry Pi','recordIcon',8.115,-3.332,3.057,4.143,-8,13],
    ['Concert organ','organIcon',2.966,3.218,3.717,4.623,15,17.9],
    ...locks.gates.map(g=>[names[g.id],'portalIcon']),
    ['Promenade','bridgeIcon',.05,-15.623,2.391,6.35,8,18],
    ['Mini Me','walkIcon',-11.58,-17.468,2.128,2.177,157,17],
    ['Design quay','monitorIcon',18.04,-7.89,6.2585,3.25,-99,24]
  ];
  const haven=stops.findIndex(s=>s[1]==='portalIcon');
  const printer=21,terrace=35;
  const meet=()=>clock.excursion?.start('walk');
  $('beginStroll').onclick=meet;
  $('meet').onclick=meet;
  const isGate=id=>id>=haven&&id<haven+locks.gates.length;
  const printNames=new Map();
  for(const {kind,label} of toyChoices){
    const icon={car:'toyCar',ship:'toyShip',rocket:'toyRocket'}[kind];
    const short={car:'Drive',ship:'Sail',rocket:'Launch'}[kind];
    printNames.set(label,kind);
    for(const id of ['expedition','workshop']){
      const b=document.createElement('button');
      b.dataset.print=kind;
      b.innerHTML='<svg><use href="#'+icon+'"/></svg>'+(id==='workshop'?short:label);
      b.title='Print and play · '+label;
      b.onclick=()=>clock.excursion?.start(kind);$(id).append(b);
    }
  }
  const droneButton=document.createElement('button');
  droneButton.innerHTML='<svg><use href="#droneIcon"/></svg>Fly';
  droneButton.title='Build and fly the drone';
  droneButton.onclick=()=>clock.flight?.build();
  $('workshop').prepend(droneButton);
  const gateIndex=id=>locks.gates.findIndex(g=>g.id===id);
  const gateKeys=['[',']'];
  let inside=false,gateSize=null;
  const cargo=28,duo=29,march=8,walk=22;
  const recordings=new Map([[walk,0],[walk+1,1],[walk+2,2],[duo,3],[march,4]]);
  const isFollowShot=i=>recordings.has(i);
  const followTarget=new Map([['FrankenPHP',march],['PHP 8',march],['Composer',march],['Duolingo',duo]]);
  const dollyQ=new T.Quaternion(),dollyEye=vec(),dollyAim=vec();
  const walkPose={eye:dollyEye,aim:dollyAim};
  function alongLane(index){
    // Sample PHP's camera at exactly the same frame as the balloon fan.
    const time=clock.t+clock.phase;
    const t=index===2?balloonTime(time):time%48;
    const pose=dolly.tracks[index].sample(dolly.frame(t<0?t+48:t));
    const radius=pose[10]??[3.958,4.345,5.317,4.36,4.94][index];
    dollyEye.fromArray(pose);dollyQ.fromArray(pose,3).normalize();
    dollyAim.set(0,0,-radius).applyQuaternion(dollyQ).add(dollyEye);
    return walkPose;
  }
  const mode=$('deskMode');
  const byDesk=()=>selected===9||selected===18;
  let writing=false;
  function captureKeys(on){
    writing=on;
    mode.hidden=!on&&!byDesk();
    mode.setAttribute('aria-pressed',String(on));
    mode.setAttribute('aria-keyshortcuts',on?'Escape':'Enter');
    mode.querySelector('span').textContent=on?'Esc':'Type';
    mode.dataset.hint=on?'Release keyboard · Esc':'Type with Unsloth · Enter';
    if(on)canvas.focus({preventScroll:true});
  }
  window.typingStatus=()=>({...keyboard.inspect(),focused:writing});
  mode.onclick=()=>{captureKeys(!writing);canvas.focus({preventScroll:true})};
  const keycaps=switches({world,cam,u,mark,renderer,target,clock,names});
  const extraKeys=['R','X','G','E','K','A','T','U','I','J','Z','Q'];
  const jumpByLabel=new Map([...followTarget,['Raspberry Pi',30],['Snapmaker U1',21],['ZSA Moonlander',9],['Ferris',10],
    ['ASUS ROG Astral RTX 5090',12],['ROG Crosshair X870E Extreme',13],['Keychron K8-J3',14],
    ['Android',15],['Tailwind CSS',15],['PyTorch',17],['Unsloth',18],['LG UltraGear 38GN950',18]]);
  // Aim at the entry point of the light ray. Even these close inspection
  // shots keep the orbit pivot and the camera on the dry side of the water.
  const salvage=new Map([
    ['jQuery',[1.562,-5.789,0,2.25,-10,52]],
    ['JavaScript manual',[.308,-6.37,0,1.7,14,75]],
    ['CorelDRAW',[3.044,-6.34,0,1.816,-21,70]]
  ]);
  // Pick the moving parent in local coordinates. The GitHub sign, for example,
  // must not start following Mona when the same mark is also on the bridge.
  const movers=[
    ['Moby Dock',4,1.19,[3.15,1.58,1.988],['Docker','Traefik',...languages]],
    ...languages.map(name=>[name+' • intermodal crate',19,.241,[.31,.417,.273],[name]]),
    ['Packet canoe',2,.563,[1.695,1.49,.979],['Go','Python']],
    ['Duo • language courier',duo,0,[1.275,1.063,1.15],['Duolingo']],
    ['Express • Ollama',walk,1.13,[.883,1.373,1.35],['Ollama','GitHub','Hugging Face','Qwen']],
    ['Express • RabbitMQ',walk+1,.9,[.776,.942,1.067],['RabbitMQ']],
    ['Express • elePHPant',walk+2,.914,[.951,1.704,1.228],['PHP','Laravel Nova']],
    ['FrankenPHP • parade',march,.875,[.981,1.661,1.189],['FrankenPHP','PHP 8']],
    ['Composer • travelling seat',march,.476,[1.11,1.257,1.146],['Composer']],
    ['Festival • balloon fan',walk+2,.85,[1.62,1.18,1.262],['Laravel','Laravel Horizon','Laravel Pulse','Laravel Telescope','Filament','PHP']],
    ['Mountain lift PostgreSQL',5,-.91,[.96,1.166,.99],['PostgreSQL']],
    ['Mountain lift Redis',5,-.91,[.966,1.136,1.012],['Redis']]
  ].map(([name,stop,z,half,tags])=>({body:world.getObjectByName(name),stop,z,half,tags}));
  let tracked=null;
  const delta=vec(),prior=vec(),local=vec(),attachment=vec();
  function startTracking(hit,zoom=true){
    tracked=null;
    if(!zoom||!hit.seen||!hit.tech)return;
    for(const entry of movers){
      const {body,stop,z,half,tags}=entry;
      if(!body||!tags.includes(names[hit.tech]))continue;
      body.worldToLocal(local.copy(hit.point));
      if(Math.abs(local.x)>half[0]||Math.abs(local.y)>half[1]||Math.abs(local.z-z)>half[2])continue;
      body.getWorldPosition(prior);
      if(stop===4&&Math.abs(prior.x)>11.8)continue;
      if(isFollowShot(stop)&&trip?.to){travel(stop);return}
      attachment.copy(local);prior.copy(hit.point);
      tracked=entry;selected=stop;locationLabel();return;
    }
  }
  function shiftView(){
    if(!tracked)return;
    const {body,stop}=tracked;
    body.getWorldPosition(delta);
    if((stop===4||stop===19)&&Math.abs(delta.x)>11.81){travel(4);return}
    body.localToWorld(delta.copy(attachment));delta.sub(prior);
    if(delta.lengthSq()<1e-12)return;
    prior.add(delta);
    if(trip&&!trip.to){
      trip.aim.add(delta);trip.eye.add(delta);
    }else if(trip?.to){
      trip.to.aim.add(delta);trip.to.eye.add(delta);
    }else{
      cam.position.add(delta);orbit.target.add(delta);nav.move(delta);mark();
    }
  }
  let selected=Number.isInteger(framing.stop)&&stops[framing.stop]?framing.stop:0;
  let trip=null,follow=false,night=null,lightStep=1;
  function attachPortrait(){
    // The first draw has posed the rider and swimmer. Anchor a paused
    // close-up to its own carrier before the viewer resumes the clock.
    if(framing.blend&&(selected===4||isFollowShot(selected))&&!trip&&!follow){
      // Composer leaves the saddle, and the tether moves between the
      // bridge and the elephant. Follow the focus of this particular shot.
      let nearest=Infinity;
      for(const entry of movers){
        if(entry.stop!==selected||!entry.body)continue;
        const d=entry.body.localToWorld(local.set(0,0,entry.z)).distanceToSquared(orbit.target);
        if(d<nearest){tracked=entry;nearest=d}
      }
      if(!tracked)return;
      attachment.set(0,0,0);tracked.body.getWorldPosition(prior);
    }
  }
  const stopEls=stops.map(([name,icon],i)=>{
    const button=document.createElement('button');
    button.innerHTML='<svg><use href="#'+icon+'"/></svg>'+name+(i===duo?'<kbd>Y</kbd>':i===cargo?'<kbd>W</kbd>':i<walk+3?'<kbd>'+(i>=walk?'↝':extraKeys[i-10]??i)+'</kbd>':'');
    if(isGate(i))button.innerHTML+='<kbd>'+gateKeys[i-haven]+'</kbd>';
    button.onclick=()=>{travel(i);if(isGate(i)||byDesk())canvas.focus({preventScroll:true})};$('stops').append(button);return button;
  });
  function routeList(open){
    routes.hidden=!open;$('scene').setAttribute('aria-expanded',open);
    if(open){
      stopEls[selected].focus({preventScroll:true});
      stopEls[selected].scrollIntoView({block:'nearest'});
    }
  }
  function locationLabel(){
    stopEls.forEach((el,i)=>el.setAttribute('aria-current',i===selected));
    framing.desk=isFollowShot(selected);
    captureKeys(false);
    framing.parade=selected===march;
    framing.balloon=selected===24;
    $('where').textContent=stops[selected][0];
    $('workshop').hidden=selected!==printer;
    $('meet').hidden=selected!==terrace;
    if(selected===printer)canvas.setAttribute('aria-description','Print a vehicle using the four buttons above the toolbar.');
    else if(selected===terrace)canvas.setAttribute('aria-description','Click Mini Me or press Enter to walk the village.');
    else if(selected===7){
      canvas.setAttribute('aria-description',keepsake.opened?
        'A pocket watch holds a portrait of Milewski. Enter closes it. Escape returns to Beacon hill.':
        'Press Enter to inspect the pocket watch on the desk.');
    }else if(isGate(selected)){
      canvas.setAttribute('aria-description',inside?
        'Looking into Digital Haven. Click the city or press Escape to step back to the arch.':
        'Click the portal or press Enter to look through the arch into Digital Haven.');
    }else if(byDesk()){
      canvas.setAttribute('aria-description','Tap the Moonlander or press Enter to type with Unsloth. Escape releases the keyboard.');
    }else canvas.removeAttribute('aria-description');
    $('scene').querySelector('use').setAttribute('href','#'+stops[selected][1]);
  }
  function makePose(x,y,z,d,yaw,tilt){
    const aim=vec(x,y,z),a=rad(yaw),b=rad(tilt);
    if(selected===36)d*=Math.max(1,1.46/cam.aspect);
    else if(selected===9)d*=Math.max(1,1.16/cam.aspect);
    else if([10,11,12,14,15,16,19,cargo].includes(selected))d*=Math.max(1,1.346/cam.aspect);
    else if(!isGate(selected)&&selected!==18&&selected!==4&&cam.aspect<1)d*=Math.min(1.43,Math.pow(1/cam.aspect,.4));
    return {aim,eye:aim.clone().addScaledVector(vec(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),d)};
  }
  function destination(){
    if(selected===0)return home;
    if(isGate(selected)){
      const gate=locks.gates[selected-haven];
      return makePose(...gateCamera(clock.display??clock.t,cam.aspect,gate.side,inside,
        lensAngle(2,0),gate.x,gate.root.position.y));
    }
    if(isFollowShot(selected))return alongLane(recordings.get(selected));
    if(selected===4){
      return makePose(...whaleCamera(clock.display??clock.t,cam.aspect));
    }
    if(selected===6){
      const {x,y,z,r,flight}=airmail((clock.display??clock.t)+clock.dispatch);
      const pan=ease(cut((flight-13.28)/2.59));
      const pull=Math.sin(Math.PI*pan);
      return makePose(mix(x,-7.677,pan),mix(y,-3.825,pan),mix(z,2.13,pan)*.834+.494,8.681+pull*18.1,
        mix(-10-13*r,-10,pan),14.93+6.47*Math.sin(Math.PI*r)+pull*6.0);
    }
    return makePose(...stops[selected].slice(2));
  }
  function startTrip(to=null){
    orbit.manual=false;
    nav.cancel();
    const aim=orbit.target.clone(),eye=cam.position.clone();
    // Spherical interpolation keeps long moves from cutting through the water.
    const v=eye.clone().sub(aim);
    trip={portrait:framing.blend,lock:framing.lock,keys:framing.keys,aim,eye,r:v.length(),a:Math.atan2(v.x,-v.y),b:Math.atan2(v.z,Math.hypot(v.x,v.y)),to,start:performance.now()};
    mark();clearPick();routeList(false);
  }
  // Only a visible hit on the desk or the keyboard on Beacon hill
  // opens the case. It has no stop in the ordinary tour.
  let examining=false,watchSize=null,lastToggle=-Infinity;
  function watchView(){
    watchSize={width:innerWidth,height:innerHeight};
    return keepsake.view(keepsake.opened,cam.aspect);
  }
  function inspectWatch(){
    const now=performance.now();
    if(!orbit.enabled||keepsake.moving||now-lastToggle<370)return;
    lastInput=lastToggle=now;
    tracked=null;follow=false;selected=7;examining=true;
    keepsake.set(!keepsake.opened);
    locationLabel();
    startTrip(watchView());
  }
  function inspectGate(index){
    const now=performance.now();
    if(!orbit.enabled||now-lastToggle<370)return;
    lastInput=lastToggle=now;
    const stop=haven+index;
    travel(stop,selected!==stop||!inside);
    canvas.focus({preventScroll:true});
  }
  function travel(i,lean=false){
    examining=false;watchSize=null;
    keepsake.set(false,true);
    tracked=null;selected=(i+stops.length)%stops.length;follow=selected===4||selected===6||isFollowShot(selected);
    inside=isGate(selected)&&lean;
    gateSize=isGate(selected)?[innerWidth,innerHeight]:null;
    if(selected===6)clock.dispatch=-clock.t;
    locationLabel();startTrip();
  }
  function updateCamera(now){
    keycaps.tick(now);
    // Retain the composed shot through a phone rotation, only until
    // the visitor takes over with the orbit controls.
    if(gateSize&&(gateSize[0]!==innerWidth||gateSize[1]!==innerHeight)){
      gateSize=[innerWidth,innerHeight];
      if(!trip){
        const pose=destination();
        cam.position.copy(pose.eye);orbit.target.copy(pose.aim);mark();
      }
      clearPick();
    }
    if(watchSize&&(watchSize.width!==innerWidth||watchSize.height!==innerHeight)){
      const pose=watchView();
      if(trip)trip.to=pose;
      else{cam.position.copy(pose.eye);orbit.target.copy(pose.aim);mark()}
      clearPick();
    }
    // Ease out of the moving portrait to the full recorded walk. Manual
    // orbit and zoom release the camera immediately, just as in the village.
    if(!clock.paused&&framing.blend&&isFollowShot(tracked?.stop)&&!trip&&!follow){
      follow=true;startTrip();
    }
    shiftView();
    if(trip){
      const dest=trip.to||destination();
      const t=quiet.matches?1:cut((now-trip.start)/989),s=ease(t),v=dest.eye.clone().sub(dest.aim);
      framing.blend=trip.portrait*(1-s);
      framing.keys=mix(trip.keys,selected===18?1:0,s);
      framing.lock=mix(trip.lock,isGate(selected)&&!inside&&!trip.to?1:0,s);
      const da=Math.atan2(v.x,-v.y)-trip.a;
      const canal=gateSize&&swingAcross(trip,dest);
      const a=trip.a+(canal?da:Math.atan2(Math.sin(da),Math.cos(da)))*s;
      const topView=(selected===9||selected===14)&&!trip.to;
      const b=mix(trip.b,Math.atan2(v.z,Math.hypot(v.x,v.y)),topView?1-(1-s)**2:s);
      const arc=Math.sin(Math.PI*s),r=mix(trip.r,v.length(),s);
      const radial=vec(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b));
      if(canal){
        // Facing the opposite arch, pan across the bridge while the eye
        // stays above the canal. A half orbit would cross the signal hut.
        cam.position.lerpVectors(trip.eye,dest.eye,s);
        cam.position.y-=1.56*arc*arc;
        cam.position.z+=1.82*arc;
        orbit.target.copy(cam.position).addScaledVector(radial,-r);
      }else{
        orbit.target.lerpVectors(trip.aim,dest.aim,s);
        cam.position.copy(orbit.target).addScaledVector(radial,r+arc*trip.aim.distanceTo(dest.aim)*.173);
      }
      if(t===1){if(follow)tracked=null;trip=null;dirty=true;}
    }else if(follow||gateSize){
      const {aim,eye}=destination();cam.position.copy(eye);orbit.target.copy(aim);
    }
    if(night){
      const v=quiet.matches?1:cut((now-night.start)/1276);
      u.dusk.value=mix(night.from,night.to,ease(v));
      dev.syncDusk(u.dusk.value);mark();
      if(v===1)night=null;
    }
    nav.tick(now);orbit.update();
  }
  $('scene').onclick=()=>routeList(routes.hidden);
  $('prev').onclick=()=>travel(selected-1);$('next').onclick=()=>travel(selected+1);
  addEventListener('pointerdown',e=>{if(!routes.contains(e.target)&&!$('scene').contains(e.target))routeList(false)});
  function label(button,icon,help){
    button.querySelector('use').setAttribute('href','#'+icon);
    button.dataset.hint=help;button.setAttribute('aria-label',help);
  }
  const setPlay=()=>label($('play'),clock.paused?'playIcon':'pauseIcon',clock.paused?'Play · Space':'Pause · Space');
  $('play').onclick=()=>{clock.paused=!clock.paused;setPlay();clock.onChange?.();mark()};
  function setLight(){
    label($('clock'),['dayIcon','duskIcon','nightIcon'][lightStep],['Dusk','Night','Daylight'][lightStep]+' · L');
  }
  function shift(v){night=null;lightStep=v<.13?0:v>.59?2:1;setLight()}
  $('clock').onclick=()=>{
    lightStep=(lightStep+1)%3;setLight();
    night={from:u.dusk.value,to:[.017,.254,.921][lightStep],start:performance.now()};
  };
  if(!document.fullscreenEnabled)$('expand').hidden=true;
  $('expand').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();
  };
  // This listener precedes view, encounter and sound shortcuts. Capture
  // only after a deliberate desk gesture and never trap browser shortcuts,
  // IME composition, Tab navigation or input fields.
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
       clock.flight?.active||clock.excursion?.active||!orbit.enabled||!routes.hidden||dev.open||
       e.target.closest('button,input,select,textarea,[contenteditable]'))return;
    if(!writing&&(!byDesk()||e.key!=='Enter'||e.repeat))return;
    if(writing&&e.key==='Tab'){captureKeys(false);return}
    if(e.key!=='Escape'&&e.key!=='Enter'&&e.key!=='Backspace'&&e.key!=='Delete'&&
       !/^[ -~]$/.test(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'){captureKeys(false);return}
    if(!writing){captureKeys(true);return}
    if(keyboard.key(e.key)){interacted();mark()}
  },true);
  addEventListener('blur',()=>{if(writing)captureKeys(false)});
  addEventListener('pointerdown',e=>{
    if(writing&&e.target!==canvas&&!mode.contains(e.target))captureKeys(false);
  },true);
  addEventListener('keydown',e=>{
    if(clock.flight?.active||clock.excursion?.active||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if(e.key==='Escape'&&!routes.hidden){routeList(false);$('scene').focus();return}
    if(e.code==='Space'&&!e.target.closest('input,#routes button,#startEvent button')){e.preventDefault();$('play').click()}
    if(e.key.toLowerCase()==='l')$('clock').click();
    if(e.target.closest('input'))return;
    if(e.key==='Enter'&&(selected===7||selected===terrace||isGate(selected))&&!e.target.closest('button,select,textarea,[contenteditable]')&&!dev.open&&routes.hidden&&orbit.enabled){
      e.preventDefault();
      if(selected===7)inspectWatch();else if(selected===terrace)meet();else inspectGate(selected-haven);
      return;
    }
    if(e.key==='Escape'&&inside&&!dev.open&&routes.hidden&&orbit.enabled){travel(selected);return}
    if(gateKeys.includes(e.key)&&orbit.enabled){
      travel(haven+gateKeys.indexOf(e.key));canvas.focus({preventScroll:true});return;
    }
    if(e.key==='Escape'&&examining&&!dev.open&&routes.hidden&&orbit.enabled){
      travel(7);return;
    }
    if(e.key==='Home'||e.key.toLowerCase()==='h')travel(0);
    if(/^[0-9]$/.test(e.key)){
      travel(+e.key);
      if(selected===7)canvas.focus({preventScroll:true});
    }
    if(e.key.toLowerCase()==='m')travel(6);
    if(e.key.toLowerCase()==='w')travel(cargo);
    if(e.key.toLowerCase()==='y')travel(duo);
    const more=extraKeys.indexOf(e.key.toUpperCase());
    if(more>=0)travel(10+more);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')travel(selected+(e.key==='ArrowLeft'?-1:1));
  });
  const dev=devTools(renderer,paint,mark,resize,shift);
  setPlay();shift(u.dusk.value);locationLabel();
  const verts=world.getObjectsByProperty('isMesh',true).reduce((n,m)=>n+m.geometry.attributes.position.count,0);

  // Reuse the visible fragment's technology ID. Only one asynchronous pixel
  // read may be in flight, even during a fast pointer sweep on a 4K display.
  const rgba=new Uint8Array(4);
  let mouse=null,down=null,dirty=false,inFlight=false,readAt=0,epoch=0,tipWidth=0;
  function clearPick(){
    mouse=null;epoch++;tip.hidden=true;canvas.classList.remove('aim');
    if(u.selected.value){u.selected.value=0;mark()}
  }
  function position(){
    if(tip.hidden||!mouse)return;
    const pin=examining&&u.selected.value===keepsake.id||inside&&gateIndex(u.selected.value)>=0;
    const x=pin?(innerWidth-tipWidth)*.5:mouse.x+13;
    const y=pin?Math.min(14,innerHeight*.024):mouse.y<58?mouse.y+19:mouse.y-46;
    tip.style.transform='translate('+Math.max(7,Math.min(innerWidth-tipWidth-7,x))+'px,'+y+'px)';
  }
  function point(x,y){if(!orbit.enabled)return;mouse={x,y};dirty=true;position()}
  function pick(now){
    if(inFlight||!mouse||down||trip||(!dirty&&(clock.paused||now-readAt<93)))return;
    const x=Math.floor(mouse.x/canvas.clientWidth*target.width),y=target.height-1-Math.floor(mouse.y/canvas.clientHeight*target.height);
    if(x<0||x>=target.width||y<0||y>=target.height){clearPick();return}
    inFlight=true;dirty=false;readAt=now;
    const generation=epoch,start=performance.now();
    renderer.readRenderTargetPixelsAsync(target,x,y,1,1,rgba).then(()=>{
      if(generation!==epoch||!mouse||down||trip)return;
      const id=names[rgba[3]]?rgba[3]:0;
      if(id===u.selected.value)return;
      u.selected.value=id;mark();tip.hidden=!id;canvas.classList.toggle('aim',id!==0);
      if(id){
        const tech=names[id],ready=tech==='Drone'||tech==='ESP32'||tech==='Ferris';
        const gate=gateIndex(id);
        tip.textContent=tech==='Mini Me'?'Mini Me  ·  Click to walk':
          tech==='Snapmaker U1'?'Snapmaker U1  ·  Choose a print':
          printNames.has(tech)?tech+'  ·  Click to play':
          gate>=0?tech+(inside&&selected===haven+gate?'  ·  Step back':'  ·  Look inside'):
          id===keepsake.id?keepsake.label:(tech==='Ferris'?'Rust · Ferris':tech)+(ready?'  ·  Click to fly':followTarget.has(tech)&&selected!==followTarget.get(tech)?'  ·  Click to follow':'');
        tipWidth=tip.offsetWidth;position();
      }
    }).catch(clearPick).finally(()=>{inFlight=false});
    dev.picked(performance.now()-start);
  }
  canvas.addEventListener('pointermove',e=>{
    if(writing&&down&&Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>=6)captureKeys(false);
    if(down&&(watchSize||gateSize)&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>=6){
      gateSize=watchSize=null;trip=null;
    }
    if(!down&&e.pointerType!=='touch')point(e.clientX,e.clientY);
  });
  canvas.addEventListener('pointerdown',e=>{if(!orbit.enabled)return;down=[e.clientX,e.clientY];clearPick()});
  canvas.addEventListener('pointerup',e=>{
    if(down&&Math.hypot(down[0]-e.clientX,down[1]-e.clientY)<6){
      point(e.clientX,e.clientY);
      if(e.button===0){
        keycaps.tap(e.clientX,e.clientY);
        nav.anchor(e.clientX,e.clientY).then(hit=>{
          if(!hit.seen||!orbit.enabled||!clock.flight)return;
          const name=names[hit.tech],gate=gateIndex(hit.tech);
          if(!dev.open&&routes.hidden&&
             ((name==='ZSA Moonlander'&&hit.z<7&&keyboard.tap(hit.point))||
              (name==='Unsloth'&&hit.z<7&&keyboard.key('u')))){
            captureKeys(true);mark();return;
          }
          if(writing)captureKeys(false);
          if(name==='Mini Me'){meet();return}
          if(name==='Snapmaker U1'){travel(printer);return}
          if(printNames.has(name)){clock.excursion.start(printNames.get(name));return}
          if(gate>=0){inspectGate(gate);return}
          if(hit.tech===keepsake.id||(!hit.tech&&e.pointerType==='touch'&&keepsake.near(hit.point))){inspectWatch();return}
          if(followTarget.has(name)){travel(followTarget.get(name));return}
          if(name==='Ferris'||name==='Drone'||name==='ESP32')clock.flight.launch();
        }).catch(clearPick);
      }
    }
    down=null;
  });
  canvas.addEventListener('pointercancel',()=>{down=null;clearPick()});
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')clearPick()});
  orbit.addEventListener('start',()=>{
    orbit.manual=true;
    tracked=null;follow=false;clearPick();
    // OrbitControls starts on pointer-down, even on a second short tap.
    // Wait for movement before abandoning the approach to the desk.
    if(!watchSize&&!gateSize)trip=null;
  });
  const nav=navigation({renderer,cam,orbit,target,lensAngle,quiet,mark,
    onWheel(){orbit.manual=true;if(writing)captureKeys(false);trip=null;gateSize=watchSize=null;follow=false;clearPick()},
    onAnchor:startTracking,
    onPoint(pose,hit){
      if(hit.z<7&&['ZSA Moonlander','Unsloth'].includes(names[hit.tech]))return;
      if(hit.tech===keepsake.id||keepsake.moving||gateIndex(hit.tech)>=0)return;
      gateSize=watchSize=null;
      const name=names[hit.tech];
      if(salvage.has(name)){
        tracked=null;follow=false;selected=cargo;locationLabel();
        startTrip(makePose(...salvage.get(name)));return;
      }
      if(languages.includes(name)&&hit.point.y< -4.985){
        follow=false;startTrip(pose);startTracking(hit);return;
      }
      if(jumpByLabel.has(name)){travel(jumpByLabel.get(name));return}
      follow=false;startTrip(pose);startTracking(hit);
    }
  });
  const params=new URLSearchParams(location.search);
  const viewId=params.get('view');
  if(params.has('keepsake')&&viewId===null&&!params.has('photo')){
    selected=7;examining=true;locationLabel();
    startTrip(watchView());trip.start-=1030;updateCamera(performance.now());
  }
  if(viewId!==null&&/^\d{1,2}$/.test(viewId)&&Number(viewId)<stops.length){
    travel(Number(viewId),params.has('inside'));trip.start-=1030;updateCamera(performance.now());
  }
  if(params.has('type')&&byDesk())captureKeys(true);
  let lastInput=-Infinity;
  const interacted=()=>{lastInput=performance.now()};
  for(const event of ['pointerdown','wheel','pointerup'])canvas.addEventListener(event,interacted,{passive:true});
  function hold(locked){
    if(locked)captureKeys(false);
    clearPick();down=null;
    routeList(false);nav.cancel();orbit.enabled=!locked;
    if(locked&&document.activeElement.closest('#routes,#dock'))canvas.focus({preventScroll:true});
    if(!locked&&document.activeElement.closest('#startEvent,#skip,#timeline'))canvas.focus({preventScroll:true});
  }
  function canStart(){
    return !keyboard.active&&!trip&&!keepsake.moving&&!down&&!night&&routes.hidden&&!dev.open&&performance.now()-lastInput>1630;
  }
  return {dev,pick,verts,updateCamera,attachPortrait,setPlay,canStart,hold,travel};
}
