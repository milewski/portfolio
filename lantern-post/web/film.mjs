import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {director} from './opening.js';
import {concert,first,last} from './concert.mjs';
import {flyalong} from './flyalong.mjs';
import {nightFerry,boarding,berth} from './night-ferry.js';
import {handsOff,seconds} from './typing-film.js';
const typing=process.argv.includes('typing');
const ferry=process.argv.includes('haven');
const drone=process.argv.includes('drone');
const short=process.argv.includes('concert');
const duo=process.argv.includes('duo');
const march=process.argv.includes('march');
const name=typing?'typing':ferry?'haven':short?'concert':drone?'drone':duo?'duo':march?'march':'town',base='lantern-post'+(name==='town'?'':'-'+name);
const take=typing?handsOff:ferry?nightFerry:short?concert(true):duo||march?flyalong(name):director;
const title=typing?'Hands Off!':ferry?'Night Ferry':short?'A Little Lift':drone?'First Flight':duo?'Air Mail':march?'The Brass Parade':'Six Boxes Before Dark';

const proof=process.argv.includes('proof');
const width=proof?704:1920,height=proof?396:1080;
const fps=60,start=ferry?boarding:short?first:0,length=(typing?seconds:ferry?berth-boarding:short?last-first:48)*fps;
const path=p=>fileURLToPath(new URL('../'+p,import.meta.url));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
let ff;
try{
  const p=await browser.newPage({viewport:{width,height}});
  let error=null;
  p.on('pageerror',e=>{error=e;console.error(e)});
  p.on('console',m=>{if(m.type()==='error')error=Error(m.text())});
  await p.goto(new URL('../lantern-post.html?frame&ratio='+1.75+(drone?'&build':''),import.meta.url).href);
  await p.waitForSelector('html[data-ready=true]',{timeout:16000});
  if(proof&&typing){
    const keyframes=new Set([0,78,80,113,171,198,199,242,273,309,334,361,366,391,437,492,526,527,578,615,616,668,718]);
    let sample=0;
    for(let f=0;f<length;f++){
      await p.evaluate(a=>window.renderTime(...a),take(f/fps));
      if(keyframes.has(f))await p.screenshot({path:path('studies/typing-take-'+sample++ +'.png')});
    }
  }else if(proof){
    for(const t of [0,2.83,4.12,5.5,6.08,7.34,8.53,9.72,9.8,11.2,13.31,13.48,14.4,15.72,15.86,16.67,17.54,18.1,19.3,20.22,21.37,22.21,23.42,24.53,25.66,26.39,28.37,28.82,29.91,31.03,31.881,32.34,32.7,34.16,34.69,34.81,35.717,36.28,36.81,37.11,38.05,39.54,40.22,41.01,42.09,43.21,44.68,45.79,47.2,47.98]){
      if(short&&(t<first||t>=last)||ferry&&(t<boarding||t>=berth))continue;
      await p.evaluate(args=>window.renderTime(...args),take(t));
      await p.screenshot({path:path('studies/'+name+'-take'+t+'.png')});
    }
  }else{
    const temp=path('studies/'+name+'-building.mp4');
    ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path('studies/'+name+'-score.wav'),'-c:a','aac','-b:a','256k','-c:v','libx264','-threads','12','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-preset','fast','-crf','16','-movflags','+faststart','-metadata','title=Lantern Post · '+title,temp],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    const done=once(ff,'close');
    for(let i=0;i<length;i++){
      if(error)throw error;
      const frame=await p.evaluate(a=>{
        window.renderTime(...a);
        return document.querySelector('#picture').toDataURL('image/jpeg',.975).split(',')[1];
      },take(start+i/fps));
      if(!ff.stdin.write(Buffer.from(frame,'base64')))await once(ff.stdin,'drain');
      if(i%120===0)console.log(i,'/',length);
    }
    ff.stdin.end();const [exit]=await done;
    if(exit)throw Error('Encoder exit '+exit);
    fs.renameSync(temp,path(base+'.mp4'));
    console.log('Encoded',length,'frames');
  }
  if(error)throw error;
}finally{if(ff&&ff.exitCode===null)ff.kill();await browser.close()}
