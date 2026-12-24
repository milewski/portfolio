// Exercise the water, depth-aware camera and UI through the standalone build.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const flag=name=>process.argv.includes('--'+name);
const url=flag('local')?'http://localhost:4788/':new URL(flag('trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
try{
  const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
  const tip=p.locator('#tip'),menu=p.locator('#scene');
  const settle=()=>p.evaluate(()=>new Promise(done=>{
    let n=7;function tick(){if(n--)requestAnimationFrame(tick);else done()}tick();
  }));
  async function jump(){
    await p.keyboard.press('w');await settle();
    assert.equal(await p.locator('#where').innerText(),'Lost cargo');
  }
  const water=async n=>{
    await p.locator('#dev-clarity').evaluate((el,n)=>{
      el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));
    },n);
    await settle();
  };
  const aim=async(name,x,y)=>{
    await p.mouse.move(x,y);
    await p.waitForFunction(expected=>{
      const tip=document.getElementById('tip');
      return !tip.hidden&&tip.textContent===expected&&document.getElementById('picture').classList.contains('aim');
    },name,{timeout:2200});
  };
  const names=['JavaScript manual','jQuery','CorelDRAW'];
  const spots=[[387,426],[609,331],[927,447]];
  async function open(opt=''){
    await p.goto(url+'?paused&view=28&seed=0'+opt);
    await p.waitForSelector('html[data-ready=true]',{timeout:28000});await settle();
    assert.equal(await p.locator('#where').innerText(),'Lost cargo');
  }
  await open();
  await menu.click();
  const stops=p.locator('#stops button'),cargo=stops.nth(28);
  assert.equal(await stops.count(),37);
  for(const [n,label] of ['Promenade','Mini Me','Design quay'].entries())assert.equal((await stops.nth(34+n).textContent()).trim(),label);
  assert.match(await stops.nth(32).textContent(),/^Digital Haven/);
  assert.match(await stops.nth(33).textContent(),/^Return gate/);
  assert.equal(await cargo.getAttribute('aria-current'),'true');
  assert(await p.locator('#routes').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight+1));
  await cargo.click();await settle();
  for(const [i,name] of names.entries()){
    await aim(name,...spots[i]);
    await p.mouse.dblclick(...spots[i]);await settle();
    await aim(name,640,398);
    await jump();
  }
  console.log('All three submerged picks and close-ups agree');
  await p.mouse.move(14,14);await settle();
  await water(0);
  for(const [x,y] of spots){
    await p.mouse.move(x,y);await settle();
    assert(!await tip.isVisible(),'Hidden cargo must not intercept the pointer');
  }
  await water(1);
  await aim('jQuery',628,339);
  await p.keyboard.press('ArrowRight');await settle();
  assert.equal(await p.locator('#where').innerText(),'Duolingo');
  await p.keyboard.press('ArrowRight');await settle();
  assert.equal(await p.locator('#where').innerText(),'Raspberry Pi');
  await p.keyboard.press('ArrowRight');await settle();
  assert.equal(await p.locator('#where').innerText(),'Concert organ');
  for(const name of ['Digital Haven','Return gate','Promenade','Mini Me','Design quay','Lantern Post']){
    await p.keyboard.press('ArrowRight');await settle();
    assert.equal(await p.locator('#where').innerText(),name);
  }
  await jump();
  await p.keyboard.press('ArrowLeft');await settle();
  assert.equal(await p.locator('#where').innerText(),'Waterwheel');
  await jump();
  for(const [width,height,points] of [
    [1920,540,[[791,284],[942,231],[1139,305]]],
    [390,844,[[94,438],[185,404],[304,457]]]
  ]){
    await p.setViewportSize({width,height});await jump();
    for(const [i,name] of names.entries())await aim(name,...points[i]);
    await menu.click();
    assert(await p.locator('#routes').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await cargo.click();await settle();
    console.log('Visible and pickable at',width,height);
  }
  await p.setViewportSize({width:1280,height:800});
  await open('&t=3.164&dusk=1');
  for(const [i,name] of names.entries())await aim(name,...spots[i]);
  assert.deepEqual(errors,[]);
  console.log('Passed clarity, camera stops, viewport changes and night lighting');
}finally{await browser.close()}
