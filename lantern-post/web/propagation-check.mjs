// Isolate distance response with a held test tone. The listener moves
// back and returns while a simulated fish swims away from the sound.
// Run in an offline audio context to make the listener movement repeatable.
import {chromium} from 'playwright';
import {build} from 'esbuild';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {nodes}=JSON.parse(fs.readFileSync(new URL('../studies/mesh.json',import.meta.url),'utf8'));
const code=await build({stdin:{resolveDir:fileURLToPath(new URL('.',import.meta.url)),contents:`
  import * as T from 'three';
  import {ear} from './ear.js';
  import {dub} from './dub.js';
  import {levelAt} from './spatial.js';
  export {ear,dub,levelAt};
  export const makeCamera=()=>new T.PerspectiveCamera(35,16/9);
  export const group=()=>new T.Group();
`},bundle:true,format:'iife',globalName:'Field',write:false});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
try{
  const p=await b.newPage();
  await p.addScriptTag({content:code.outputFiles[0].text});
  const state=await p.evaluate(async nodes=>{
    const world=Field.group(),chain=[];
    for(const item of nodes){
      const obj=Field.group();
      obj.name=item.name;obj.position.fromArray(item.p);obj.rotation.set(...item.r,'ZYX');
      (chain[item.parent]||world).add(obj);chain.push(obj);
    }
    const field=Field.ear(world),camera=Field.makeCamera();
    camera.up.set(0,0,1);
    const signal=field.sources.koi0;
    const aim=signal.obj.position.clone().set(-1.17,-5,.03);
    const results=[];
    for(const rate of [44100,48000,96000]){
      const ctx=new OfflineAudioContext(2,2*rate,rate);
      const buffer=ctx.createBuffer(1,rate*2,rate),dry=buffer.getChannelData(0);
      for(let i=0;i<dry.length;i++)dry[i]=.13*Math.sin(i*Math.PI*2*997/rate)+.061*Math.cos(i*Math.PI*2*3609/rate);
      const bus=Field.dub(ctx,false);
      bus.tape={buffer,index:{test:[0,1.92,0]}};
      const coord=[];
      for(let frame=0;frame<60;frame++){
        const t=frame/30;
        const far=frame>=10&&frame<30;
        const distance=far?22.175:2.92;
        camera.position.copy(aim);camera.position.y-=distance;
        camera.lookAt(aim);
        field.listen(camera,distance,1/30,frame===0);
        signal.point.copy(aim);
        // The fish carries on swimming while the landing ripple stays put.
        signal.point.x+=3.3*Math.sin(t*Math.PI);
        field.head.measure(signal);
        bus.frame(t);bus.listen(field.head,field.sources);
        if(frame===0)bus.hit('test','water',Field.levelAt(signal,.41,5),signal.pan,1,signal.cut,'koi0',.41,5);
        bus.close();
        const s=bus.inspect().stage.emitters[0];coord.push(s.xyz[0]);
      }
      const wave=await ctx.startRendering();
      const energy=(lo,hi)=>{
        const v=wave.getChannelData(0).slice(Math.round(lo*rate),Math.round(hi*rate));
        return Math.sqrt(v.reduce((s,sample)=>s+sample*sample,0)/v.length);
      };
      results.push({rate,near:energy(.163,.304),far:energy(.753,.943),back:energy(1.442,1.759),anchorDrift:Math.max(...coord)-Math.min(...coord)});
    }
    return results;
  },nodes);
  for(const s of state){
    console.log(s.rate,'Hz',...['near','far','back'].map(k=>(20*Math.log10(s[k])).toFixed(2)+' dBFS'), 'ripple drift',s.anchorDrift);
    assert(s.near>s.far*4&&Math.abs(s.near-s.back)<.03*s.near&&s.anchorDrift===0);
  }
}finally{await b.close()}
