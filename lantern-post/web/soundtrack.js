import {dub,loadTape} from './dub.js';
import {locations} from './locations.js';
import {ear} from './ear.js';
import {panel} from './sound-panel.js';
// All layers use one context. The three event scores are decoded on demand.
// Each play, seek or resume starts at the exact offset in the same decoded clip.
// AudioBufferSourceNodes are one-shot. Fade old voices before retiring them.
export function soundtrack(world){
  const $=id=>document.getElementById(id);
  const endpoint=document.documentElement;
  // Bind the Blender pivots while the two passes still share the same root.
  // No audio context or device is opened until the first user gesture.
  const listener=ear(world);
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,source=null,story='cve',bus=null,field=null;
  const scores=new Map(),jobs=new Set();
  let muted=false,err=false;
  let desired=-1,playing=false,rate=1;
  const disabled=()=>muted||!ctx||ctx.state!=='running'||err;
  function refresh(){
    const off=disabled();
    options.refresh(off,!Audio||err);
    endpoint.dataset.audio=(!Audio||err)?'unavailable':muted?'muted':off?'locked':source?'playing':'ready';
  }
  function stop(){
    if(!source)return;
    const {track,gain}=source;
    source=null;
    const now=ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value,now);
    gain.gain.linearRampToValueAtTime(0,now+.015);
    track.stop(now+.017);
    refresh();
  }
  function position(){
    if(!source)return -1;
    return source.origin+(ctx.currentTime-source.when)*source.rate;
  }
  function reconcile(){
    if(source&&source.story!==story)stop();
    const buffer=scores.get(story);
    if(playing&&ctx&&!muted&&!err&&!buffer&&!jobs.has(story)){
      jobs.add(story);decode(story).catch(fail);
    }
    if(!playing||disabled()||!buffer||document.hidden||desired<0||desired>=buffer.duration){
      stop();return;
    }
    if(source&&source.rate===rate&&Math.abs(position()-desired)<.116)return;
    stop();
    const track=ctx.createBufferSource(),gain=ctx.createGain();
    track.buffer=buffer;
    const now=ctx.currentTime;
    track.playbackRate.setValueAtTime(rate,now);
    track.connect(gain).connect(bus.stems.story);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(1.231,now+.016);
    track.onended=()=>{
      track.disconnect();gain.disconnect();
      if(source?.track===track){source=null;refresh()}
    };
    source={story,track,gain,when:now,origin:desired,rate};
    track.start(now,desired);
    refresh();
  }
  async function decode(id){
    const el=$(id==='cve'?'score':'score-'+id);
    const text=el.textContent;
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0));
    scores.set(id,await ctx.decodeAudioData(bytes.buffer));
    el.remove();reconcile();
  }
  function fail(){
    err=true;
    stop();refresh();
    $('enable').hidden=true;
    $('silent').textContent='Play muted';
  }
  function arm(){
    if(!Audio||err||muted)return;
    try{
      if(!ctx){
        ctx=new Audio({latencyHint:'interactive'});
        bus=dub(ctx);
        if(!bus.spatial)options.stereoOnly();
        bus.change(options.levels,options.solo,muted,options.spatial);
        field=locations(listener,bus);
        loadTape(ctx).then(data=>{
          bus.tape=data;
          endpoint.dataset.field='ready';
        }).catch(e=>{endpoint.dataset.field='error';console.error('Sound bank',e)});
        ctx.onstatechange=()=>{if(ctx.state!=='running')field.pause();refresh();reconcile()};
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>refresh());
      refresh();reconcile();
    }catch(e){console.error('Sound initialisation',e);fail()}
  }
  function choose(on){
    muted=!on;
    if(on)arm();else {stop();field?.pause()}
    bus?.change(options.levels,options.solo,muted,options.spatial);
    refresh();
  }
  function toggle(){choose(disabled())}
  function gesture(e){
    if(!e.isTrusted||muted||e.target.closest?.('#sound,#radioSound,#mixMute,#startEvent')||(e.type==='keydown'&&e.key.toLowerCase()==='s'&&!endpoint.classList.contains('flight')))return;
    if(!ctx||ctx.state!=='running')arm();
  }
  // Touch pointers become an activation on release in a number of browsers.
  for(const event of ['pointerdown','pointerup','keydown'])addEventListener(event,gesture,true);
  const options=panel({toggle,enable:()=>{if(disabled())choose(true)},set:(mix,solo,spatial)=>bus?.change(mix,solo,muted,spatial)});
  function hush(){if(document.hidden)field?.pause()}
  document.addEventListener('visibilitychange',hush);
  addEventListener('pagehide',()=>field?.pause());
  window.soundStatus=()=>({enabled:!disabled(),state:ctx?.state??'locked',muted,
    ...bus?.inspect(),volume:{...options.levels},ambient:options.solo});
  if(!Audio)fail();
  refresh();
  return {
    choose,toggle,position,
    get adjusting(){return options.open},
    room(eye,range,dusk,day,boat,letter,express,incident,pilot){
      if(disabled()||!field||document.hidden){field?.pause();return}
      field.update(ctx.currentTime,eye,range,dusk,day,boat,letter,express,incident,pilot);
    },
    silence(){field?.pause()},
    latch(cue){
      if(!disabled()&&!document.hidden&&!options.solo)field?.latch(cue);
    },
    type(big){
      if(disabled()||document.hidden||options.solo)return;
      if(endpoint.dataset.field==='ready'){bus.key(big);return}
      const at=ctx.currentTime;
      // A short bottom-out transient followed by the softer spring return.
      for(const [hz,dt,amplitude] of [[big?317:468,0,.041],[1523,.003,.019],[big?659:808,.093,.017]]){
        const osc=ctx.createOscillator(),tone=ctx.createGain();
        osc.type='triangle';
        osc.frequency.setValueAtTime(hz,at+dt);
        osc.frequency.exponentialRampToValueAtTime(hz*.69,at+dt+.031);
        tone.gain.setValueAtTime(amplitude,at+dt);
        tone.gain.exponentialRampToValueAtTime(.0001,at+dt+.042);
        osc.connect(tone).connect(bus.stems.work);
        osc.start(at+dt);osc.stop(at+dt+.05);
        osc.onended=()=>{osc.disconnect();tone.disconnect()};
      }
    },
    sync(t,active,speed,kind=story){
      story=kind;desired=t;playing=active;rate=speed;
      reconcile();
    },
    get audible(){return !disabled()&&!options.solo&&options.levels.story>0&&scores.has(story)}
  };
}
