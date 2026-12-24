// Print the film soundtracks and a canal loop from the listener's position.
// The ambience pass has no drone, workshop or encounter cues. Playback in the
// interactive site uses these same events, with the player's camera as listener.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {build} from 'esbuild';
import * as T from 'three';
import {parseReel,acting} from './reel.js';
import {delivery} from './route.js';
import {locations} from './locations.js';
import {ear} from './ear.js';
import {foleySet} from './foley-set.mjs';
import {director} from './opening.js';
import {handsOff,taps,seconds} from './typing-film.js';
import {session} from './typing-session.js';
import {concert,first,last} from './concert.mjs';
import {flyalong} from './flyalong.mjs';
import {lockScore} from './haven.js';
import {nightFerry,boarding,berth} from './night-ferry.js';
import {angleFor} from './lens.js';
import {composition,shotCoordinates} from './making.js';

const path=file=>fileURLToPath(new URL('../'+file,import.meta.url));
const read=(file,encoding)=>fs.readFileSync(path('studies/'+file),encoding);
const fps=60,rate=48000;
async function block(name,duration,overlap){
  const nature=name==='ambience',follow=name==='duo'||name==='march';
  const ferry=name==='haven';
  const visitor=name==='typing'?session():null;
  const shoot=visitor?handsOff:ferry?nightFerry:follow?flyalong(name):name==='concert'?concert():director;
  const frames=(duration+overlap)*fps;
  const {nodes}=JSON.parse(read('mesh.json','utf8')),world=new T.Group(),objects=[];
  for(const item of nodes){
    const node=new T.Group();
    node.name=item.name;node.position.fromArray(item.p);node.rotation.set(...item.r,'ZYX');
    if(item.targets)node.weights=item.targets.map(()=>0);
    (objects[item.parent]||world).add(node);
    objects.push(node);
  }
  if(ferry){
    // Use the exact marks carried by the portable harbor. Both the web
    // mixer and the stereo short therefore follow retimed Blender keys.
    const bytes=fs.readFileSync(path('digital-haven.glb'));
    const {nodes}=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
    world.userData.haven=lockScore(nodes.map(o=>o.extras??{}));
  }
  const buf=read('studio/town.reel');
  const reel=parseReel(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
  const perform=acting(reel,objects,nodes);
  const cart=world.getObjectByName('Express • RabbitMQ'),kite=world.getObjectByName('Kite • printed guards');
  const cam=new T.PerspectiveCamera(35,16/9),aim=new T.Vector3();
  cam.up.set(0,0,1);
  const set=nature?null:await foleySet(world,nodes,objects);
  const shots=[],calls=[];
  const field=locations(ear(world),Object.fromEntries(['frame','hit','loop','close'].map(k=>[k,(...arg)=>{
    if(arg.some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('Invalid dub cue '+k+' '+arg);
    if(nature&&['hit','loop'].includes(k)&&!['nature','water'].includes(arg[1]))return;
    calls.push([k,...arg]);return true;
  }])));
  for(let i=0;i<=frames;i++){
    const t=i/fps,air=name==='drone';
    if(nature){
      // A slow walk along the canal at dusk. The wheel drifts in and out,
      // banks, the pond wakes up and the bird calls return by the last bend.
      const a=2*Math.PI*t/duration;
      perform(t%48,t);
      cam.position.set(5.1*Math.sin(a),-4.3+2.13*Math.cos(a),3.68);
      aim.set(3.2*Math.sin(a),.26+3.509*Math.cos(a),1.814);
      cam.lookAt(aim);cam.updateMatrixWorld();
      if(i<frames)field.update(t,cam,cam.position.distanceTo(aim),.53-.47*Math.cos(a),t,delivery(t),t+.18,t,'',null);
      continue;
    }
    const [time,light,pose]=shoot(t);
    perform(follow?time:t,t);
    const shot=air?composition(t,cart.position,kite.position):[...pose,angleFor(pose[3],cam.aspect)];
    cam.fov=shotCoordinates(shot,cam.position,aim,cam.aspect);
    const range=cam.position.distanceTo(aim);
    cam.lookAt(aim);cam.updateMatrixWorld();
    // Both follow films have Blender cameras. Keep the full-precision
    // source keys intact when recording their listener paths.
    if(!follow)shots.push([...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov,range]);
    const boat=delivery(t);
    if(visitor){
      const cap=taps.get(i);
      if(cap)visitor.press(boat,/[st!]/.test(cap)?-1:1,cap);
      boat.typing=visitor.step(1/fps)?.state;
    }
    if(i<frames)field.update(t,cam,range,light,t,boat,t+.18,t,'',set(t,boat,air?'build':''));
  }
  if(shots.length)fs.writeFileSync(path('studies/'+name+'-camera.json'),JSON.stringify(shots));
  return calls;
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
try{
  const code=await build({entryPoints:[path('web/dub.js')],bundle:true,format:'iife',globalName:'Mixer',write:false});
  for(const name of ['town','drone','concert','duo','march','haven','ambience','typing']){
    if(process.argv.length>2&&!process.argv.includes(name))continue;
    const ferry=name==='haven',nature=name==='ambience',cut=name==='concert',duo=name==='duo',march=name==='march';
    const duration=name==='typing'?seconds:nature?192:48,overlap=nature?8:duo||march?1.5:0;
    const calls=await block(name,duration,overlap);
    const p=await browser.newPage();
    await p.setContent('<script id="tapeIndex" type="application/json">'+read('audio/locations.json','utf8')+'</script>'+
      '<script id="tape" type="audio/mpeg">'+read('audio/locations.mp3','base64')+'</script>');
    await p.addScriptTag({content:code.outputFiles[0].text});
    const parts=[];
    await p.exposeFunction('saveAudio',s=>{parts.push(Buffer.from(s,'base64'))});
    const stats=await p.evaluate(async ({calls,duration,rate,overlap,nature})=>{
      const ctx=new OfflineAudioContext(2,rate*(duration+overlap),rate);
      const bus=Mixer.dub(ctx,true);
      bus.tape=await Mixer.loadTape(ctx);
      if(nature)bus.change(Mixer.defaultMix,true);
      for(const [key,...args] of calls)bus[key](...args);
      const sound=await ctx.startRendering(),l=sound.getChannelData(0),r=sound.getChannelData(1);
      // Crossfade the loop seam at equal power. The final PCM sample directly
      // precedes the first sample on the same continuous 48 kHz timeline.
      for(let i=0;i<overlap*rate;i++){
        const w=Math.PI*.5*i/(overlap*rate),k=i+duration*rate;
        l[i]=Math.cos(w)*l[k]+Math.sin(w)*l[i];
        r[i]=Math.cos(w)*r[k]+Math.sin(w)*r[i];
      }
      let peak=0,energy=0;
      const pcm=new Float32Array(rate*2),raw=new Uint8Array(pcm.buffer);
      for(let sec=0;sec<duration;sec++){
        for(let j=0;j<rate;j++){
          const i=sec*rate+j,f=overlap?1:Math.min(1,i/711,(l.length-i-1)/1367);
          pcm[j*2]=l[i]*f;pcm[j*2+1]=r[i]*f;
          peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));energy+=l[i]**2+r[i]**2;
        }
        await saveAudio(raw.toBase64());
      }
      return [peak,Math.sqrt(energy/(2*duration*rate)),bus.inspect().takes];
    },{calls,duration,rate,overlap,nature});
    await p.close();
    const [peak,rms,takes]=stats;
    if(!(rms>.001&&rms<.4&&peak>rms*2))throw Error('Suspicious print '+stats);
    if(nature){
      if(!['canalL','canalR','reeds','bird0','duo0','duo1','pinion0','pinion1','wheel','pond','brook','spray','plunge1','leap0','scull1','pearl0','pearl1','pearl2','pearl3'].every(k=>takes.includes(k))
        ||takes.some(k=>!/^(canal[LR]|reeds|wheel|bird[0-3]|duo[01]|pinion[01]|leaves|pond|glass|quack[01]|falls|brook|spray|dockwash[01]|paddling|dip|scull[01]|creak[0-2]|wake|splash|(?:drops|flick|leap|plunge|pearl)[0-3])$/.test(k)))
        throw Error('Unexpected ambience cues '+takes);
    }else if(name==='typing'){
      const required=['key0','key1','key2','key3','key4','peep','marchBreath1','stop'];
      if(!required.every(n=>takes.includes(n)))throw Error('Missing desk sound '+takes);
    }else if(ferry){
      const required=['glass','dockwash1','dockwash0','paddling','flick2','drops3','wake'];
      if(!required.every(n=>takes.includes(n)))throw Error('Night Ferry sound missing '+takes);
    }else if(duo){
      if(!['duo0','duo1','pinion0','pinion1','wheel','leaves','spray','tower'].every(n=>takes.includes(n)))
        throw Error('Air Mail cue missing '+takes);
    }else if(march){
      const required=['marchCall','marchBreath0','marchEcho','marchBreath1','marchSaddle0','marchSaddle1',
        'bourdon','flute','piccolo','wheel','leaves'];
      const missing=required.filter(n=>!takes.includes(n));
      for(const group of ['marchStone','marchBoard','marchChain'])
        if(!takes.some(n=>n.startsWith(group)))missing.push(group);
      if(missing.length)throw Error('The Brass Parade is missing '+missing.join(', '));
    }else if(!['rotorL','rotorR','llamaBoard0','glass','plunge3','leap0','spray'].every(n=>takes.includes(n)))throw Error('Missing cue '+takes);
    if(cut&&!['bourdon','piccolo','flute','hemp','taffeta','shackle','flick0','drops2',
               'marchBreath0','marchEcho','marchSaddle0','marchSaddle1'].every(cue=>takes.includes(cue)))
      throw Error('Concert cue missing '+takes);
    const wave=path('studies/'+name+'-score.wav');
    const mp3=path('lantern-post'+(name==='town'?'':'-'+name)+'.mp3');
    const roll=Buffer.concat(parts);
    if(roll.length!==rate*duration*8)throw Error('Short dub '+roll.length);
    const mix=['-hide_banner','-loglevel','error','-y','-ar',String(rate),'-ac','2','-f','f32le','-i','pipe:0'];
    // Allow different headroom for close-ups and long shots. The interactive
    // site keeps the same relative levels, with its own players' faders.
    const gain=Math.min(.825/peak,(nature?.052:.073)/rms);
    // Start the short film after the village ambience and the echo buses
    // have had time to settle. Preserve the exact sample of each downbeat.
    const start=ferry?boarding:first,end=ferry?berth:last;
    const excerpt=cut||ferry?roll.subarray(rate*8*start,rate*8*end):roll;
    const filter='volume='+gain+(cut||ferry?',afade=in:st=0:d=0.21,afade=out:st='+(end-start-.52)+':d=0.52':'');
    execFileSync('ffmpeg',[...mix,'-af',filter,'-c:a','pcm_s16le',wave],{input:excerpt,windowsHide:true});
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',wave,'-c:a','libmp3lame','-b:a','256k',mp3],{windowsHide:true});
    console.log(name,'60fps · 48k stereo',takes.length,'cues · peak',peak.toFixed(4),'rms',rms.toFixed(4),'gain',gain.toFixed(3));
  }
}finally{await browser.close()}
