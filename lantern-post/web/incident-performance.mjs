import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const base=process.argv.includes('--local')?'http://localhost:4788/':new URL('../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
const parts={
  cve:[['whole',0,22.4],['entrance',0,5.8],['roar',5.8,12.874],['rescue',12.874,18.66],['return',18.66,22.4]],
  bugs:[['whole',0,40],['arrival',0,5.4],['run',5.4,9.028],['heap',9.028,12.628],['shelter',12.628,19.244],['overflow',19.244,22.844],['lock',22.844,27.479],['blast',27.479,32.849],['return',32.849,40]],
  kraken:[['whole',0,24.8],['arrival',0,6.2],['pickup',6.2,10.11],['throw',10.11,14.33],['catch',14.33,17.321],['escape',17.321,20.204],['return',20.204,24.8]]
};
const list=process.argv.includes('--all')?Object.keys(parts):[process.argv.find(a=>a in parts)||'cve'];
try{
  for(const episode of list){
  const reports=[];
  for(const [width,height] of [[1440,856],[3440,1440],[5120,1440]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,450))});
    await page.goto(base+'?'+episode);
    await page.waitForSelector('html[data-ready=true]');
    await page.waitForTimeout(1361);
    await page.evaluate(()=>{
      window.metricsRun=[];
      function note(t){
        const s=window.incidentStatus();
        window.metricsRun.push([t,s.age,s.offset]);
        if(s.phase!=='complete')requestAnimationFrame(note);
      }
      requestAnimationFrame(note);
    });
    await page.locator('#enable').click();
    await page.waitForFunction(()=>window.incidentStatus().phase==='complete',null,{timeout:56000});
    const result=await page.evaluate(()=>{
      const canvas=document.querySelector('#picture'),gl=canvas.getContext('webgl2');
      const debug=gl.getExtension('WEBGL_debug_renderer_info');
      return {gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'WebGL2',
        buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        internal:canvas.dataset.samples,playback:window.soundStatus()?.playback,run:window.metricsRun};
    });
    const {run,...info}=result;
    assert.deepEqual(info.buffer,[width,height]);
    const stats={};
    for(const [cue,start,end] of parts[episode]){
      const frames=run.filter(f=>f[1]>=start&&f[1]<end);
      const gaps=frames.slice(1).map((f,i)=>[+(f[0]-frames[i][0]).toFixed(1),+f[1].toFixed(3)]).sort((a,b)=>a[0]-b[0]);
      const p=n=>gaps[Math.floor(n*(gaps.length-1))][0];
      const fps=+((frames.length-1)*1000/(frames.at(-1)[0]-frames[0][0])).toFixed(1);
      const audio=frames.filter(f=>f[2]>=0).map(f=>Math.abs(f[2]-f[1])).sort((a,b)=>a-b);
      assert.ok(audio.length>10);
      const audio95ms=Math.round(1000*audio[Math.floor(.95*audio.length)]);
      stats[cue]={fps,p50:p(.5),p95:p(.95),p99:p(.99),audio95ms,over32:gaps.filter(d=>d[0]>32).length,worst:gaps.slice(-3)};
      console.log(episode,width,cue,fps,'FPS  p95',p(.95),'max',gaps.at(-1),'audio',audio95ms);
    }
    reports.push({width,height,...info,stats});
    await page.close();
  }
  fs.writeFileSync(new URL('../studies/'+(episode==='cve'?'incident':episode)+'-pacing.json',import.meta.url),JSON.stringify(reports,null,2));
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
