import {duration as cveDuration,waitForIncident,villageDelta} from './incident-score.js';
import {swarmDuration,waitForSwarm} from './swarm-score.js';
import {inkDuration,delayInk,inkElapsed,boarding,inkCues} from './ink-score.js';
import {soundtrack} from './soundtrack.js';

const $=id=>document.getElementById(id);
const page=document.documentElement;
const url=new URLSearchParams(location.search);
const quiet=matchMedia('(prefers-reduced-motion: reduce)');

// Each short can play once on its own or be replayed explicitly. Time spent
// paused, watching another short or on a hidden tab never counts as waiting.
const stories={
  cve:{key:'c',button:'launch',title:'CVE encounter',length:cveDuration,wait:waitForIncident,elapsed:villageDelta},
  bugs:{key:'b',button:'parade',title:'Uncaught exceptions',length:swarmDuration,wait:waitForSwarm,elapsed:t=>t},
  kraken:{key:'o',button:'leviathan',title:'Compose Kraken',length:inkDuration,wait:delayInk,elapsed:inkElapsed}
};
const byKey=Object.fromEntries(Object.entries(stories).map(([id,s])=>[s.key,id]));
export function player({ui,clock,speed,mark,resetDelta,world}){
  const score=soundtrack(world);
  const progress=$('passage'),start=$('startEvent');
  const track=$('timeline'),seek=$('seek'),instant=$('instant');
  const seen=new Set();
  let watched=0,age=-1,returnPaused=false,drag=null;
  const path=Object.keys(stories).find(kind=>url.has(kind))??(url.has('swarm')?'swarm':null);
  const direct=path&&url.get(path).trim();
  let story=path==='swarm'?'bugs':path||'cve';
  let welcome=!!path&&!direct,duration=0;
  let next=Object.keys(stories)[0];
  const cve=()=>story==='cve'?age:-1;
  function select(kind){
    story=kind;const item=stories[kind];
    page.dataset.story=kind;
    seek.max=String(duration=item.length);
    seek.setAttribute('aria-label',item.title+' time, seconds');
    $('skip').setAttribute('aria-label','Skip '+item.title);
    start.setAttribute('aria-label',item.title);
  }
  select(story);
  const active=()=>age>=0;
  const audible=()=>!clock.paused&&!document.hidden&&active();
  function sound(){
    score.sync(age,audible(),speed.value,story);
  }
  function setAge(t){
    age=t;
    clock.display=t<0?clock.t:clock.t+stories[story].elapsed(t,clock.t);
    if(t>=0){
      progress.style.transform='scaleX('+Math.min(t/duration,1)+')';
      if(!drag)seek.valueAsNumber=Math.min(t,duration);
      if(drag||document.activeElement===seek)instant.textContent=t.toFixed(2)+' s';
    }
  }
  function status(){
    const mode=welcome?'invited':!active()?(seen.size?'complete':'waiting'):clock.paused?'paused':'playing';
    page.dataset.incident=mode;
    page.classList.toggle('incident',active());
    page.classList.toggle('invited',welcome);
    start.hidden=!welcome;
    ui.setPlay();
  }
  function jump(t){
    if(!active())return;
    setAge(Math.min(duration-.001,Math.max(0,t)));
    sound();mark();resetDelta();
  }
  function release(e){
    if(!drag||(e&&e.pointerId!==drag.id))return;
    clock.paused=drag.previouslyPaused;drag=null;
    track.classList.remove('moving');
    onChange();mark();
  }
  seek.addEventListener('pointerdown',e=>{
    if(drag||!active()||e.button!==0)return;
    drag={previouslyPaused:clock.paused,id:e.pointerId};
    track.classList.add('moving');clock.paused=true;
    instant.textContent=age.toFixed(2)+' s';onChange();
  });
  seek.addEventListener('input',()=>jump(seek.valueAsNumber));
  seek.addEventListener('focus',()=>{instant.textContent=age.toFixed(2)+' s'});
  for(const type of ['pointerup','pointercancel'])addEventListener(type,release,true);
  addEventListener('blur',()=>release());
  function begin(at=0,pause=false,kind=story){
    if(clock.flight?.active||clock.excursion?.active)return;
    release();
    select(kind);
    if(!active()){
      returnPaused=clock.paused;
      ui.hold(true);
    }
    welcome=false;seen.add(story);
    setAge(at);
    clock.paused=pause;
    status();sound();mark();resetDelta();
  }
  function end(){
    release();
    if(active()){
      if(story==='kraken'&&age>=1.841){
        const cue=inkCues(Math.min(age,duration),clock.t);
        clock.phase+=cue.scene-cue.quay;
        clock.dispatch+=cue.scene-cue.quay;
      }
      clock.t+=stories[story].elapsed(Math.min(age,duration),clock.t);
      clock.paused=returnPaused||clock.paused;
      setAge(-1);
    }
    welcome=false;seen.add(story);watched=0;
    next=Object.keys(stories).find(id=>!seen.has(id));
    ui.hold(false);
    sound();status();mark();resetDelta();
  }
  function startWith(on){
    score.choose(on);
    begin();
  }
  function onChange(){resetDelta();sound();status()}
  function visible(){resetDelta();sound()}
  function tick(dt){
    if(document.hidden||clock.flight?.active||clock.excursion?.active)return cve();
    if(!clock.paused&&!welcome){
      if(active()){
        let next=age+dt*speed.value;
        // Recover from a slow shader compile or a long main-thread frame
        // without winding the sound back to match the rAF delta cap.
        const now=score.position();
        if(now>next+.057)next=now;
        else if(now>=0&&Math.abs(now-next)>.01){
          // WebAudio can lag by a few quanta on device start. Slide into
          // lock over subsequent frames, never run the pictures backwards.
          const correction=dt*speed.value*.71;
          next+=Math.max(-correction,Math.min(correction,(now-next)*.241));
        }
        setAge(next);
        if(age>=duration)end();
      }else{
        clock.t+=dt*speed.value;
        clock.display=clock.t;
        if(next&&!welcome&&!quiet.matches&&!url.has('calm')){
          watched+=dt;
          if(watched>=stories[next].wait&&ui.canStart()&&(next!=='kraken'||boarding(clock.t)))begin(0,false,next);
        }
      }
    }
    if(active())sound();
    return cve();
  }
  clock.onChange=onChange;clock.type=score.type;
  clock.latch=cue=>{if(!clock.paused&&!active())score.latch(cue)};
  $('enable').onclick=()=>startWith(true);
  $('silent').onclick=()=>startWith(false);
  for(const [id,s] of Object.entries(stories))$(s.button).onclick=()=>begin(0,false,id);
  $('skip').onclick=end;
  document.addEventListener('visibilitychange',visible);
  addEventListener('pageshow',visible);
  addEventListener('pagehide',()=>score.sync(-1,false,1));
  addEventListener('keydown',e=>{
    if(clock.flight?.active||clock.excursion?.active||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input:not(#seek),textarea,[contenteditable]'))return;
    const key=e.key.toLowerCase();
    const consume=()=>{e.stopImmediatePropagation();e.preventDefault()};
    if(active()&&!drag&&['arrowleft','arrowright'].includes(key)){
      consume();
      const step=e.shiftKey?1:clock.paused?1/60:.5;
      jump(age+(key==='arrowleft'?-step:step));return;
    }
    if(e.repeat)return;
    if(active()&&e.target===seek){
      if(e.code==='Space'){consume();$('play').click();return}
      if(key==='home'||key==='end'){consume();jump(key==='home'?0:duration-.001);return}
      if(key==='arrowup'||key==='arrowdown'){consume();jump(age+(key==='arrowup'?1:-1));return}
    }
    if(welcome){
      if(key==='escape'){consume();end();return}
      if(byKey[key]){consume();select(byKey[key]);startWith(true);return}
      if(e.code==='Space'||key==='enter'||key==='s'){
        consume();startWith(e.target.id!=='silent');return;
      }
      if(key!=='tab')consume();
      return;
    }
    if(byKey[key]){consume();begin(0,false,byKey[key]);return}
    if(key==='s'){consume();score.toggle();return}
    if(!active())return;
    if(key==='escape'&&!ui.dev.open){consume();end();return}
    if(/^[0-9]$/.test(key)||['arrowleft','arrowright','home','m','h','l','r','x','g','e','k','a','t','u','i','j','z','q','y','w','[',']'].includes(key))consume();
  },true);
  if(welcome)ui.hold(true);
  if(direct&&Number.isFinite(+direct)){
    begin(Math.min(duration-.001,Math.max(0,+direct)),url.has('paused'));
  }else status();
  return {tick,room:score.room,silence:score.silence,get time(){return cve()},get bugs(){return story==='bugs'?age:-1},get ink(){return story==='kraken'?age:-1},get invited(){return welcome},get locked(){return active()||welcome},
    // Read-only timing diagnostics, also useful for unattended scene tests.
    inspect(){return {age,story,duration,watched,next,phase:page.dataset.incident,offset:score.position(),audible:score.audible,
      origin:clock.t,paused:clock.paused,speed:speed.value}}};
}
