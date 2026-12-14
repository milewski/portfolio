// Long-path test. Use real requestAnimationFrame, audio clock and first gesture.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const base=process.argv.includes('--local')?'http://localhost:4788/':new URL(process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
const ambience=process.argv.includes('--ambience');
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const out=fileURLToPath(new URL('../studies/',import.meta.url));
try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,360))});
  p.on('request',r=>{if(!r.url().startsWith(base))errors.push(r.url().slice(0,91))});
  const state=async()=>p.evaluate(()=>({...window.incidentStatus(),audio:document.documentElement.dataset.audio}));
  const step=async(when,timeout=10000)=>p.waitForFunction(when,null,{timeout});
  const soundscape=async()=>{
    if(!ambience)return;
    await step(()=>window.soundStatus()?.solo&&window.soundStatus().rms>.0001);
    const report=await p.evaluate(()=>window.soundStatus());
    assert.ok(report.ambient&&report.active&&report.enabled);
    assert.ok(report.loops.some(([id])=>id==='canalL'));
    assert.ok(report.loops.every(l=>l[5]==='nature'||l[5]==='water'));
    assert.equal((await state()).audible,false);
    console.log('Ambience only',report.rms,report.loops.map(([name])=>name));
  };
  await p.goto(base+(ambience?'?ambience':''));
  await p.waitForSelector('html[data-ready=true]',{timeout:11000});
  assert.equal((await state()).phase,'waiting');
  if(ambience){
    await p.locator('#sound').click();
    await soundscape();
  }
  // Check that neither tab inactivity nor a manual pause counts towards the surprise.
  const hidden=v=>p.evaluate(v=>{
    if(v)Object.defineProperty(document,'hidden',{value:true,configurable:true});else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },v);
  await p.waitForTimeout(743);
  await hidden(true);
  const start=await state();
  await p.waitForTimeout(1236);
  assert.equal((await state()).watched,start.watched);
  await hidden(false);
  await step(()=>window.incidentStatus().watched>40.8,66000);
  assert.equal((await state()).phase,'waiting');
  await step(()=>window.incidentStatus().age>0);
  console.log('auto',await state());
  assert.ok(Math.abs((await state()).watched-42)<.12);
  if(!ambience)assert.equal((await state()).audio,'locked');
  await step(()=>window.incidentStatus().age>2.784);
  if(!ambience)await p.locator('#sound').click();
  await step(()=>window.incidentStatus().offset>0);
  await step(()=>window.incidentStatus().age>6.61);
  const growl=await state();
  console.log('roar',growl);
  await soundscape();
  assert.ok(Math.abs(growl.offset-growl.age)<.11);
  await p.screenshot({path:out+'auto-incident.png'});
  await hidden(true);
  const h=await state();
  assert.equal(h.offset,-1);
  await p.waitForTimeout(631);
  assert.equal((await state()).age,h.age);
  await hidden(false);
  await step(()=>window.incidentStatus().offset>0);
  await p.keyboard.press('Space');
  const a=await state();
  assert.equal(a.offset,-1);
  assert.equal(a.phase,'paused');
  await p.waitForTimeout(506);
  assert.equal((await state()).age,a.age);
  await p.keyboard.press('Space');
  await step(()=>window.incidentStatus().age>14.54,14700);
  const stamp=await state();
  console.log('stamp',stamp);
  assert.ok(Math.abs(stamp.age-stamp.offset)<.1);
  await step(()=>window.incidentStatus().phase==='complete',13400);
  assert.equal((await state()).offset,-1);
  await p.waitForTimeout(673);
  console.log('restored',await state());
  assert.ok((await state()).origin>growl.origin+4.37);
  assert.ok(await p.locator('#scene').isVisible());
  for(const [kind,time] of [['bugs',14.5],['kraken',12.8]]){
    assert.equal((await state()).next,kind);
    await step(()=>window.incidentStatus().age>.09,92000);
    const enter=await state();
    assert.equal(enter.story,kind);
    if(kind==='kraken'){
      const v=enter.origin%48;
      assert.ok(v>=3.22&&v<4.127,'Automatically enter only while the crane is between drops');
    }
    await p.waitForFunction(t=>window.incidentStatus().age>=t,time,{timeout:23000});
    const scene=await state();
    console.log('auto',scene);
    await soundscape();
    assert.equal(scene.audio,'playing');
    assert.ok(Math.abs(scene.age-scene.offset)<.1);
    await p.screenshot({path:out+'auto-'+kind+'.png'});
    await step(()=>window.incidentStatus().phase==='complete',31700);
  }
  assert.equal((await state()).next,undefined);
  await soundscape();
  console.log('All three encounters finished, normal village resumed',await state());
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
