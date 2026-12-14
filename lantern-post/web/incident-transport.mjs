// Exercise real touch activation, scrubbing, inspection speeds and repeat plays.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,328))});
  const client=await page.context().newCDPSession(page);
  const url=process.argv.includes('--local')?'http://localhost:4788/':new URL('../lantern-post.html',import.meta.url).href;
  const open=async query=>{
    await page.goto(url+query);await page.waitForSelector('html[data-ready=true]');
  };
  const state=async()=>page.evaluate(()=>window.incidentStatus());
  const tap=async id=>page.locator('#'+id).tap({timeout:4100});
  const key=k=>page.keyboard.press(k);
  const wait=ms=>page.waitForTimeout(ms);
  await open('?cve');
  await tap('enable');
  await page.waitForFunction(()=>window.incidentStatus().offset>.455);
  const seek=await page.locator('#seek').boundingBox();
  const touch=async(type,k)=>client.send('Input.dispatchTouchEvent',{
    type,touchPoints:type==='touchEnd'?[]:[{x:seek.x+7+k*(seek.width-14),y:seek.y+.5*seek.height,id:3}]
  });
  await touch('touchStart',.08);await touch('touchMove',.46);await touch('touchMove',.64);
  await wait(177);
  const held=await state();
  assert.ok(held.paused&&held.offset===-1&&Math.abs(held.age-14.336)<.362,JSON.stringify(held));
  await touch('touchEnd',.64);
  await wait(322);
  const resumed=await state();
  assert.ok(!resumed.paused&&Math.abs(resumed.offset-resumed.age)<.068,JSON.stringify(resumed));
  await tap('sound');await wait(70);
  assert.equal((await state()).offset,-1);
  await tap('sound');await wait(201);
  assert.ok((await state()).offset>0);
  await tap('skip');
  console.log('Touch and resync',held.age,resumed.age,resumed.offset);
  await page.setViewportSize({width:953,height:602});
  await open('?view=2&t=8.1274');
  await key('c');
  await page.waitForFunction(()=>window.incidentStatus().offset>.316);
  const speed=v=>page.locator('#dev-speed').evaluate((input,v)=>{
    input.value=v;input.dispatchEvent(new Event('input'));
  },v);
  await key('d');
  for(const factor of [.45,1.7,1]){
    await speed(factor);
    await wait(373);
    const s=await state();
    assert.ok(Math.abs(s.speed-factor)<.001&&Math.abs(s.age-s.offset)<.079,JSON.stringify(s));
    console.log('Speed',factor,'audio delta',Math.round(Math.abs(s.age-s.offset)*1000),'ms');
  }
  await key('d');
  await key('Escape');
  assert.equal((await state()).phase,'complete');
  // Each named camera keeps its identity, including two cameras that follow
  // moving subjects. Escape is allowed at any point in the performance.
  for(let i=0;i<10;i++){
    await key(String(i));
    await wait(1060);
    const before=await page.locator('#where').textContent();
    await key('c');await wait(143);
    await page.locator('#seek').evaluate((e,j)=>{e.value=String(2.62+1.9*j);e.dispatchEvent(new Event('input'))},i);
    await wait(198);
    assert.ok((await state()).age>=2.61+1.9*i);
    await key('Escape');
    await wait(187);
    assert.equal((await state()).phase,'complete');
    assert.equal((await state()).offset,-1);
    assert.equal(await page.locator('#where').textContent(),before);
    assert.ok(await page.locator('#scene').isVisible());
  }
  // Seeking changes the street clock. Check both the stop name and the
  // object under the camera after each cut back to the moving subject.
  await page.setViewportSize({width:1440,height:856});
  for(const [name,x,y,times,labels] of [
    ['Duolingo',711,115,[17.891,9.317,13.31],['Duolingo']],
    ['FrankenPHP',870,362,[6.65,5.01,12],['FrankenPHP','Composer','PHP 8']]
  ]){
    await open('?paused&t=5.108');
    await page.touchscreen.tap(x,y);
    await page.waitForFunction(n=>document.querySelector('#where').textContent===n,name);
    await wait(1110);
    for(const [i,shortcut] of ['b','o','c'].entries()){
      await key(shortcut);await page.waitForFunction(()=>window.incidentStatus().age>.24);
      await key('Space');
      await page.locator('#seek').evaluate((s,t)=>{
        s.value=String(t);s.dispatchEvent(new Event('input',{bubbles:true}));
      },times[i]);
      await key('Home');await key('Escape');await wait(263);
      assert.equal((await state()).phase,'complete');
      assert.equal(await page.locator('#where').textContent(),name);
      await page.mouse.move(1,1);await page.mouse.move(720,428);
      await page.waitForFunction(names=>{
        const tip=document.querySelector('#tip');return !tip.hidden&&names.includes(tip.textContent);
      },labels,{timeout:2500});
      console.log(shortcut,'returned to',name,'on',await page.locator('#tip').textContent());
    }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS touch, sound, speed changes, 10 cameras and following Duo and FrankenPHP through three encounters');
}finally{await browser.close()}
