// Exercise real input on the packed viewer. No private characters are sent
// to the diagnostics, and the test does not depend on a fixed frame rate.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const viewer=process.env.LOCAL_URL??new URL(process.argv.includes('--trial')?
  '../studies/working.html':'../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,
  args:['--enable-gpu','--ignore-gpu-blocklist']});
const failures=[];
try{
  const p=await browser.newPage({viewport:{width:1125,height:750},hasTouch:true});
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,240))});
  async function open(query){
    await p.goto(viewer+'?calm&seed=0&'+query);
    await p.waitForSelector('html[data-ready=true]');
  }
  const inspect=()=>p.evaluate(()=>window.typingStatus());
  const where=()=>p.locator('#where').textContent();
  const key=k=>p.keyboard.press(k);
  const wait=(f,timeout=5200)=>p.waitForFunction(f,undefined,{timeout});
  const finish=()=>wait(()=>window.typingStatus().part==='type'&&!window.typingStatus().errors,7000);
  await open('view=18&t=1');
  assert.equal(await where(),'Unsloth');
  assert.equal((await inspect()).focused,false);
  await key('Enter');
  assert((await inspect()).focused);
  await key('S');
  await wait(()=>window.typingStatus().mood===1);
  await wait(()=>window.typingStatus().erased>0);
  await finish();
  const single=await inspect();
  assert.equal(single.erased,2);assert.equal(single.restored,1);
  // All of these letters normally have village shortcuts.
  await p.keyboard.type('cb');
  await wait(()=>window.typingStatus().mood===2);
  await p.keyboard.type('oshi');
  await wait(()=>window.typingStatus().mood===3);
  assert.equal(await where(),'Unsloth');
  assert.equal((await inspect()).guest,6);
  assert.equal(await p.evaluate(()=>window.incidentStatus().age),-1);
  await wait(()=>window.typingStatus().part==='erase');
  // Native repeat events stay live even during Backspace.
  await p.keyboard.down('q');
  for(let i=0;i<18;i++){
    await p.keyboard.down('q');await p.waitForTimeout(31);
  }
  await p.keyboard.up('q');
  const active=await inspect();
  assert(active.guest>=25&&active.errors<=12&&active.erased>single.erased+1);
  await wait(()=>window.typingStatus().part==='repair');
  await key('r');
  await wait(()=>window.typingStatus().errors===0);
  await finish();
  assert((await inspect()).restored>=single.restored+4);
  await key('Escape');
  assert(!(await inspect()).focused);
  await key('9');
  await wait(()=>document.getElementById('where').textContent==='Moonlander');
  // Open the overhead stop directly so a slow display cannot leave the
  // camera midway between stops during the pixel hit tests.
  await open('view=9&t=12');
  await p.mouse.dblclick(273,199,{delay:29});
  await wait(()=>window.typingStatus().guest===2);
  assert.equal(await where(),'Moonlander');
  assert((await inspect()).focused);
  await p.touchscreen.tap(735,196);
  await wait(()=>window.typingStatus().guest===3);
  await p.touchscreen.tap(273,199);
  await p.touchscreen.tap(273,199);
  await wait(()=>window.typingStatus().mood===3);
  await key('Escape');await key('Home');
  assert.equal(await where(),'Lantern Post');
  assert(!(await inspect()).focused);
  await open('view=18&type&t=2');
  await key('g');
  await wait(()=>window.typingStatus().guest===1);
  await p.locator('#play').click();
  const paused=await inspect();
  await p.waitForTimeout(208);
  assert.equal((await inspect()).frame,paused.frame);
  assert(!paused.focused);
  await p.locator('#play').click();await finish();
  await p.locator('#deskMode').click();await key('Backspace');await finish();
  assert((await inspect()).token>=2);
  await key('Escape');await key('0');
  assert.equal(await where(),'Lantern Post');
  assert.deepEqual(failures,[]);
  console.log('Moonlander · typing mode, single and repeated inputs, interruption during repair, click, touch, pause and release passed');
}finally{await browser.close()}
