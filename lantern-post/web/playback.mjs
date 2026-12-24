// Exercise the keyboard, visible hover IDs, the shared audio transport,
// pausing, replaying and switching incidents in a real WebGL context.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const base=process.argv.includes('--local')?'http://localhost:4788/':new URL('../lantern-post.html',import.meta.url).href;
const output=fileURLToPath(new URL('../studies/',import.meta.url));
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const p=await b.newPage({viewport:{width:1152,height:648},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,640))});
  p.on('request',r=>{if(!r.url().startsWith(base))errors.push(r.url().slice(0,130))});
  const open=async q=>{
    await p.goto(base+'?'+q);
    await p.waitForSelector('html[data-ready=true]',{timeout:11400});
  };
  const state=()=>p.evaluate(()=>({...window.incidentStatus(),audio:document.documentElement.dataset.audio}));
  const shot=tag=>p.screenshot({path:output+'transport-'+tag+'.png'});
  const key=s=>p.keyboard.press(s);
  const click=id=>p.locator('#'+id).click({timeout:4400});
  const wait=fn=>p.waitForFunction(fn,null,{timeout:4200});
  const sync=async()=>{
    await wait(()=>window.incidentStatus().offset>.102);
    const s=await state();
    assert.ok(Math.abs(s.age-s.offset)<.116,JSON.stringify(s));
    assert.equal(s.audio,'playing');
  };
  const seek=t=>p.locator('#seek').evaluate((input,t)=>{
    input.valueAsNumber=t;input.dispatchEvent(new Event('input',{bubbles:true}));
  },t);
  await open('bugs');
  assert.equal((await state()).phase,'invited');
  await click('enable');await sync();await key('Space');
  for(const [t,name] of [[8.277,'flee'],[18.174,'bolt'],[30.92,'wind']]){
    await seek(t);
    const a=await state();assert.equal(a.age,t);assert.equal(a.story,'bugs');assert.equal(a.offset,-1);
    await p.waitForTimeout(105);await shot(name);
  }
  await key('Space');await sync();
  await key('c');await sync();assert.equal((await state()).story,'cve');
  await key('b');await sync();assert.equal((await state()).story,'bugs');
  await key('s');assert.equal((await state()).audio,'muted');
  await click('sound');await sync();
  await seek(39.55);await wait(()=>window.incidentStatus().phase==='complete');
  console.log('Locked, chased, paused, scrubbed, switched and restored',await state());
  await open('swarm=10.312&paused&view=19&t=1.23');
  assert.equal((await state()).age,10.312);
  await key('ArrowRight');assert.ok(Math.abs((await state()).age-(10.312+1/60))<.0001);
  await key('Escape');assert.equal((await state()).age,-1);assert.equal((await state()).paused,true);
  assert.equal(await p.locator('#where').innerText(),'Loading bay');
  await click('scene');await click('parade');await sync();
  await key('Escape');assert.equal((await state()).paused,true);
  await open('kraken');
  assert.equal((await state()).phase,'invited');
  await p.waitForTimeout(157);assert.equal((await state()).origin,3.26);
  await click('enable');await sync();
  assert.equal((await state()).story,'kraken');assert.equal((await state()).duration,24.8);
  await key('Space');
  for(const [age,name] of [[2.398,'peek'],[5.25,'rise'],[9.157,'grip'],[11.32,'throw'],[15.837,'chase'],[17.697,'blast'],[19.887,'impact'],[22.181,'return']]){
    await seek(age);
    await p.waitForTimeout(83);await shot(name);
    assert.equal((await state()).age,age);
  }
  await key('Space');await sync();await key('b');await sync();
  await key('o');await sync();assert.equal((await state()).story,'kraken');
  await seek(24.58);await wait(()=>window.incidentStatus().phase==='complete');
  assert.ok(Math.abs((await state()).origin-12.613)<.4);
  await open('kraken=12.888&paused&view=4');
  assert.equal((await state()).age,12.888);
  await key('Escape');const stopped=await state();
  assert.ok(Math.abs(stopped.origin-9.603)<.0001);
  assert.equal(stopped.paused,true);
  await click('scene');await p.waitForTimeout(212);await shot('menu');
  const spill=await p.locator('#events').evaluate(el=>el.scrollWidth-el.clientWidth);
  assert.equal(spill,0,'Check incident menu layout');
  await click('leviathan');await sync();assert.equal((await state()).story,'kraken');
  await key('Escape');
  console.log('Kraken timing, sound, replay, menu and handoff passed');
  await open('view=14&paused');
  await p.evaluate(()=>{
    const c=document.querySelector('canvas');window.keys=[];
    new MutationObserver(()=>{if(c.dataset.switch)window.keys.push(c.dataset.switch)})
      .observe(c,{attributes:true,attributeFilter:['data-switch']});
  });
  for(const [x,y] of [[414,351],[564,263],[473,449],[690,322],[850,244]]){
    await p.mouse.move(x,y);await p.waitForTimeout(140);await p.mouse.click(x,y);
    await p.waitForTimeout(269);
  }
  const hits=await p.evaluate(()=>[...new Set(window.keys)]);
  console.log('Keychron',hits);
  assert.ok(hits.length>=3);
  await open('view=18&paused&t=2.73');
  await p.mouse.move(446,197);await p.waitForTimeout(184);
  await shot('type');assert.equal(await p.locator('#tip').textContent(),'LG UltraGear 38GN950');
  await key('j');await p.waitForTimeout(1219);await shot('slip');
  assert.equal(await p.locator('#where').innerText(),'Loading bay');
  await p.emulateMedia({reducedMotion:'reduce'});
  await open('view=10');
  assert.equal((await state()).paused,true);
  assert.deepEqual(errors,[]);
  console.log('Direct links, menu, keyboard and reduced motion passed');
}finally{await b.close()}
