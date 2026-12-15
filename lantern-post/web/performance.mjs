// End-to-end frame pacing at native desktop and ultrawide resolutions, with
// simultaneous hover selection, animated geometry, reflections and lighting.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[],reports=[];
try{
  const page=await b.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))});
  for(const [width,height] of [[1440,856],[3440,1440],[5120,1440]]){
    await page.setViewportSize({width,height});
    await page.goto(process.env.LOCAL_URL??new URL('../lantern-post.html',import.meta.url).href);
    await page.waitForSelector('html[data-ready=true]');
    await page.waitForTimeout(1009);
    await page.keyboard.press('d');
    await page.waitForFunction(()=>window.soundStatus()?.ready&&window.soundStatus().active);
    await page.waitForTimeout(750);
    const test=async name=>{
      const stats=await page.evaluate(async()=>{
        const canvas=document.getElementById('picture'),gl=canvas.getContext('webgl2');
        const debug=gl.getExtension('WEBGL_debug_renderer_info'),list=[];
        await new Promise(done=>{
          function turn(t){
            const x=innerWidth*.5+Math.cos(list.length*.019)*innerHeight*.49;
            const y=innerHeight*(.611+.129*Math.sin(list.length*.074));
            canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}));
            list.push(t);
            if(list.length<242)requestAnimationFrame(turn);else done();
          }
          requestAnimationFrame(turn);
        });
        const times=list.slice(1).map((t,i)=>t-list[i]).sort((a,b)=>a-b);
        return {
          gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'WebGL 2',
          buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],resolution:canvas.dataset.samples,
          framesPerSecond:Math.round(2410000/(list.at(-1)-list[0]))/10,
          medianMs:+times[120].toFixed(1),p95Ms:+times[228].toFixed(1),p99Ms:+times[238].toFixed(1),
          audio:window.soundStatus().playback,
          metrics:Object.fromEntries([...document.querySelectorAll('#metrics span')].map(i=>[i.firstChild.textContent,i.lastChild.textContent]))
        };
      });
      reports.push({name,width,height,...stats});
      assert.deepEqual(stats.buffer,[width,height]);
      console.log(width,name,stats.framesPerSecond,stats.p95Ms,stats.metrics['GPU ms'],stats.metrics.Lens);
    };
    await test('panorama');
    await page.keyboard.press('4');await page.waitForTimeout(1285);
    await page.mouse.move(width*.48,height*.556);await page.mouse.wheel(0,-424);await page.waitForTimeout(560);
    await test('dolly');
    await page.keyboard.press('w');await page.waitForTimeout(1234);
    assert.equal(await page.locator('#where').innerText(),'Lost cargo');
    await test('lost cargo');
    await page.keyboard.press('d');
    for(const [query,title,label] of [
      ['?view=18&t=1.35','Unsloth'],['?view=9&t=3.02','Moonlander'],
      ['?view=22&t=1.35','GitHub & Ollama'],['?view=24&t=26.7','PHP balloon concert'],
      ['?view=29&t=3.3','Duolingo'],['?view=8&t=5.64','FrankenPHP'],
      ['?view=7&t=2.6','Beacon hill'],['?keepsake=open','Beacon hill','Beacon hill · close-up'],
      ['?view=32&t=37.68','Digital Haven'],['?view=32&inside&t=19.6','Digital Haven','Digital Haven · inside'],
      ['?view=33&t=41.104','Return gate']
    ]){
      await page.goto((process.env.LOCAL_URL??new URL('../lantern-post.html',import.meta.url).href)+query);
      await page.waitForSelector('html[data-ready=true]');
      await page.keyboard.press('d');
      await page.waitForFunction(()=>window.soundStatus()?.ready&&window.soundStatus().active);
      await page.waitForTimeout(611);
      assert.equal(await page.locator('#where').innerText(),title);
      await test(label??title);
      await page.keyboard.press('d');
    }
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(new URL('../studies/pacing.json',import.meta.url),JSON.stringify(reports,null,2));
}finally{await b.close()}
