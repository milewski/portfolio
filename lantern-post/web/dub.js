import {cargo} from './cargo.js';
import {soundstage,levelAt} from './spatial.js';
// Shared by live playback and the offline dub of the film. All sources are
// local. The index addresses decoded seconds, never compressed byte offsets.
export async function loadTape(ctx){
  const label=document.getElementById('tapeIndex'),tape=document.getElementById('tape');
  const index=JSON.parse(label.textContent),b=await cargo(tape);
  const buffer=await ctx.decodeAudioData(b.buffer);
  if(buffer.duration<Math.max(...Object.values(index).map(([a,w])=>a+w))-.001)throw Error('Incomplete sound bank');
  return {index,buffer};
}

const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
const ramp=(param,value,t,fade)=>{
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value,t,fade);
};
export const defaultMix={master:.82,water:.83,nature:.75,steps:.9,work:.8,air:.69,story:.78};
export const outdoors=key=>key==='nature'||key==='water';
export function dub(ctx,offline=false){
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-8;limiter.knee.value=8;
  limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.169;
  const master=ctx.createGain(),controls={},stems={},echo=ctx.createGain();
  master.connect(limiter);limiter.connect(ctx.destination);
  const monitor=offline?null:ctx.createAnalyser();
  if(monitor){monitor.fftSize=2048;limiter.connect(monitor)}
  controls.master=master;
  echo.gain.value=.81;
  // Two short reflections from opposite walls, one pass only. Keep these
  // out of the incident cue, which has its own scored acoustic space.
  for(const [time,balance,level] of [[.033,-.431,.117],[.071,.574,.082]]){
    const reflection=ctx.createDelay(.1),air=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
    reflection.delayTime.value=time;air.frequency.value=3618;air.Q.value=-6;
    gain.gain.value=level;pan.pan.value=balance;
    echo.connect(reflection).connect(air).connect(gain).connect(pan).connect(master);
  }
  for(const key of ['water','nature','steps','work','air','story']){
    const control=controls[key]=ctx.createGain(),stem=stems[key]=ctx.createGain();
    stem.connect(control).connect(master);
    if(key==='work'||key==='air'||key==='steps')control.connect(echo);
  }
  const stage=offline?null:soundstage(ctx,stems);
  const recent=[];
  let tape,at=0,stamp=-1,playing=false,lastDuck=-1,heard=0;
  const loops=new Map(),events=new Set(),playingOnce=new Set();
  let settings=defaultMix,natureOnly=false;
  function change(mix,solo,mute=false,headphones=true){
    stage?.headphones(headphones);
    settings=mix;natureOnly=solo;
    const now=ctx.currentTime;
    for(const [k,node] of Object.entries(controls)){
      const silent=k==='master'?mute:(solo&&!outdoors(k));
      const value=silent?0:mix[k]**1.29;
      if(offline)node.gain.setValueAtTime(value,now);
      else ramp(node.gain,value,now,.019);
    }
  }
  function duck(ratio){
    if(Math.abs(ratio-lastDuck)<.003)return;
    lastDuck=ratio;
    const v=ratio;
    for(const k of ['work','air','nature','water','steps']){
      const target=outdoors(k)?1-.72*v:k==='steps'?1-.566*v:1-.946*v;
      if(offline)stems[k].gain.setTargetAtTime(target,at,.113);
      else ramp(stems[k].gain,target,at,.113);
    }
  }
  const missing=new Set();
  function start(label,key,id,loop,value,pan,rate,hz,from){
    const cue=tape.index[label];
    if(!Array.isArray(cue)||!Number.isFinite(cue[0])||!(cue[1]>0)||!Number.isFinite(cue[1])||!!cue[2]!==loop){
      // Live playback must not take the scene down with a broken cue.
      // Reject a bad offline mix so the export cannot silently lose sound.
      if(offline)throw Error('Unexpected sound cue '+label);
      if(!missing.has(label))console.warn('Skipping invalid sound cue',label);
      missing.add(label);
      return;
    }
    const [begin,length]=cue;
    const route=stage?.acquire(from,key,loop);
    const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    const side=route?null:ctx.createStereoPanner();
    src.buffer=tape.buffer;src.loop=loop;
    src.loopStart=begin;src.loopEnd=begin+length;
    src.playbackRate.setValueAtTime(rate,at);
    gain.gain.setValueAtTime(loop?0:value,at);
    if(loop)gain.gain.setTargetAtTime(value,at,.074);
    filter.type='lowpass';
    filter.frequency.setValueAtTime(hz,at);filter.Q.value=-5;
    if(route)src.connect(filter).connect(gain).connect(route.node);
    else{
      side.pan.setValueAtTime(pan,at);
      src.connect(filter).connect(side).connect(gain).connect(stems[key]);
    }
    const part={src,label,key,from,site:route?.site,gain:gain.gain,side:side?.pan,cut:filter.frequency,spin:src.playbackRate,
      value,pan,rate,hz,stamp};
    if(!offline){
      src.onended=()=>{
        src.disconnect();side?.disconnect();gain.disconnect();filter.disconnect();stage.release(route,loop);
        if(loop){if(loops.get(id)===part)loops.delete(id)}
        else playingOnce.delete(part);
      };
    }
    if(loop){
      loops.set(id,part);
      const offset=(begin*13.139+at*.313)%length;
      src.start(at,begin+offset);
    }else{
      if(!offline){
        playingOnce.add(part);
        if(recent.length===64)recent.shift();
        recent.push({at,label,from,key,value,pan,rate,hz,xyz:route?.site.point.toArray()});
      }
      src.start(at,begin);
      src.stop(at+length/rate);
    }
    events.add(label);heard++;
    return part;
  }
  function loop(label,key,value,pan=0,rate=1,cut=14700,id=label,from){
    if(!tape||!playing)return;
    if(!settings[key]||natureOnly&&!outdoors(key))return;
    const current=loops.get(id);
    if(value<(current ? .001 : .002))return;
    const speed=clamp(rate,.16,2.83),tone=clamp(cut,370,16500),p=clamp(pan,-.96,.96);
    if(!current){
      start(label,key,id,true,value,p,speed,tone,from);return;
    }
    current.stamp=stamp;
    const update=(param,prop,target,change,fade)=>{
      if(Math.abs(target-current[prop])<=change)return;
      param.setTargetAtTime(target,at,fade);
      current[prop]=target;
    };
    update(current.gain,'value',value,.00051,.039);
    if(current.side)update(current.side,'pan',p,.004,.046);else current.pan=p;
    update(current.spin,'rate',speed,.002,.042);
    update(current.cut,'hz',tone,38,.089);
  }
  function hit(label,key,value,pan=0,rate=1,hz=14700,from,dry,radius){
    if(!tape||!settings[key]||value<.004||natureOnly&&!outdoors(key))return;
    if(!offline&&playingOnce.size>=31)return;
    const part=start(label,key,label,false,value,clamp(pan,-.961,.961),clamp(rate,.343,2.881),clamp(hz,496,16600),from);
    if(part?.site&&radius){part.dry=dry;part.radius=radius}
  }
  function retire(part,fade){
    part.gain.setTargetAtTime(0,at,fade);
    part.src.stop(at+fade*5);
  }
  function close(){
    for(const [id,row] of loops)if(row.stamp!==stamp){
      retire(row,.057);loops.delete(id);
    }
    stage?.finish();
    // Moving the camera also changes the tail of an ongoing splash, bell
    // or footstep. The offline film already has a printed stereo position.
    for(const f of playingOnce){
      if(!f.radius)continue;
      const gain=levelAt(f.site,f.dry,f.radius);
      if(Math.abs(gain-f.value)>.0015){
        f.gain.setTargetAtTime(gain,at,.031);f.value=gain;
      }
      const hz=clamp(f.site.cut,496,16600);
      if(Math.abs(hz-f.hz)>76){f.cut.setTargetAtTime(hz,at,.049);f.hz=hz}
    }
  }
  function quiet(){
    if(!playing)return;
    if(!offline)at=ctx.currentTime;
    playing=false;stamp++;close();
    for(const n of playingOnce)retire(n,.013);
    playingOnce.clear();
  }
  function frame(seconds,ducking=0){
    if(!tape)return false;
    stamp++;playing=true;at=seconds;
    duck(natureOnly?0:ducking);
    return true;
  }
  function listen(head,sources){stage?.listen(at,head,sources)}
  function key(big){
    if(!tape||natureOnly)return;
    at=ctx.currentTime;
    hit('key'+(big?0:2+heard%3),'work',.461,0,big ? .856 : 1,16000,'keychron');
    stage?.finish();
  }
  function inspect(){
    let rms=0,peak=0;
    if(monitor){
      const wave=new Float32Array(monitor.fftSize);monitor.getFloatTimeDomainData(wave);
      for(const v of wave){rms+=v*v;peak=Math.max(peak,Math.abs(v))}
      rms=Math.sqrt(rms/wave.length);
    }
    return {ready:!!tape,stamp,rms,peak,played:heard,active:playing,oneShots:playingOnce.size,
      playback:ctx.playbackStats?.toJSON?.(),sampleRate:ctx.sampleRate,
      takes:[...events],missing:[...missing],solo:natureOnly,mix:{...settings},stage:stage?.inspect(),recent,
      loops:[...loops].map(([id,{value,pan,rate,hz,key,from}])=>[id,value,pan,rate,hz,key,from])};
  }
  change(defaultMix,false);
  return {change,stems,listen,loop,hit,close,quiet,frame,inspect,key,spatial:stage?.supported,set tape(data){tape=data}};
}
