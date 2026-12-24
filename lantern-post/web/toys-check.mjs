// Play the actual packed page without a web server. Use --trial for a
// working build, or --file <path> to test an isolated local publication.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const file=process.argv.indexOf('--file');
const pageURL=file>=0?pathToFileURL(process.argv[file+1]):
  new URL(process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html',import.meta.url);
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const issues=[];
try{
  const page=await browser.newPage({viewport:{width:1120,height:720},hasTouch:true,reducedMotion:'no-preference'});
  page.on('pageerror',e=>{issues.push(e.message);if(process.env.DEBUG_TOYS)console.error(e.stack)});
  page.on('console',line=>{if(line.type()==='error')issues.push(line.text().slice(0,240))});
  page.on('request',request=>{
    if(!/^(data|blob|file):/.test(request.url()))issues.push(request.url().slice(0,170));
  });
  const read=()=>page.evaluate(()=>window.toyStatus());
  async function until(test,arg){
    await page.waitForFunction(test,arg,{timeout:26000});
    return read();
  }
  const state=name=>until(name=>toyStatus().mode===name,name);
  const press=key=>page.keyboard.press(key);
  const listen=async id=>{
    await until(id=>soundStatus().loops?.some(([loop])=>loop.startsWith(id)),id);
    const stage=await page.evaluate(()=>soundStatus().stage);
    if(stage.supported)assert.ok(stage.emitters.some(e=>e.at===id));
  };
  const click=id=>page.locator('#'+id).click({timeout:3200});
  async function open(kind,ride=false){
    const url=new URL(pageURL);
    url.search='toy='+kind+'&ride='+Number(ride)+'&paused&calm&quiet&ratio=1.06&t=6.712';
    await page.goto(url.href,{waitUntil:'load',timeout:35000});
    await page.waitForSelector('html[data-ready=true]',{timeout:28000});
    assert.deepEqual(issues,[]);
    assert.equal((await read()).kind,kind);
    assert.equal(await page.locator('#toyRide').isVisible(),true);
    assert.equal(await page.locator('#toyLeave').isVisible(),true);
  }
  async function leave(control='Escape'){
    if(control==='Escape')await press(control);else await click('toyLeave');
    await state('off');
    assert.equal(await page.locator('#toyRide').isHidden(),true);
    const s=await page.evaluate(()=>incidentStatus());
    assert.ok(s.paused&&s.age<0&&Math.abs(s.origin-6.712)<.0001);
  }
  // Check the entry points too. A working deep link is little use if visitors
  // cannot find the print choices or one slides off a narrow screen.
  const shopURL=new URL(pageURL);
  shopURL.search='view=21&paused&calm&quiet&ratio=1.06&t=6.712';
  await page.goto(shopURL.href,{waitUntil:'load',timeout:35000});
  await page.waitForSelector('html[data-ready=true]',{timeout:28000});
  const toolbar=page.locator('#workshop');
  const choices={car:'RC roadster',ship:'Toy tugboat',rocket:'Skylark rocket'};
  for(const width of [1120,393]){
    await page.setViewportSize({width,height:width===393?852:720});
    await toolbar.waitFor({state:'visible'});
    assert.deepEqual(await toolbar.locator('button').allTextContents(),['Fly','Drive','Sail','Launch']);
    const rect=await toolbar.boundingBox();
    assert.ok(rect.x>=0&&rect.x+rect.width<=width);
    if(width===1120){
      await click('scene');
      for(const [kind,label] of Object.entries(choices)){
        const entry=page.locator('#expedition [data-print='+kind+']');
        assert.equal(await entry.isVisible(),true);
        assert.equal(await entry.textContent(),label);
      }
      await press('Escape');
    }else{
      for(const [kind,label] of Object.entries(choices)){
        await toolbar.locator('[data-print='+kind+']').tap();
        assert.equal((await state('print')).kind,kind);
        assert.equal(await page.locator('#toyName').textContent(),label);
        await leave();
      }
    }
  }
  await page.setViewportSize({width:1120,height:720});
  await open('car');
  await state('print');
  await click('toyVolume');
  await listen('u1-car');
  await state('delivery');
  await state('assembly');
  await state('transfer');
  await state('free');
  const first=await read();
  assert.ok(Math.abs(first.position[0]-10.54)<.004);
  await page.keyboard.down('w');
  const crossing=await until(()=>toyStatus().position[1]<-8.19);
  assert.ok(crossing.position[2]>1.22);
  await page.keyboard.up('w');
  await press('c');
  await until(()=>toyStatus().view==='Bonnet');
  await page.keyboard.down('d');
  await page.evaluate(()=>dispatchEvent(new Event('blur')));
  await page.keyboard.up('d');
  assert.deepEqual((await read()).inputs,[]);
  assert.equal(await page.locator('#developer').isHidden(),true);
  await press('h');
  await until(()=>Math.abs(toyStatus().position[1]+6.176)<.012);
  await leave();

  await page.setViewportSize({width:393,height:852});
  await open('ship');
  await click('toySkipBuild');
  const boat=await state('free');
  await listen('u1-ship');
  assert.ok(boat.position[2]<0);
  const w=page.locator('#toyTouch [data-key=KeyW]');
  const box=await w.boundingBox();
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',
    touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  await until(x=>toyStatus().position[0]<x-.77,boat.position[0]);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until(()=>Math.abs(toyStatus().speed)<.15);
  await click('toyCamera');
  assert.equal((await read()).view,'Cabin');
  await leave('close');

  await page.setViewportSize({width:1740,height:669});
  await open('rocket',true);
  const launch=await state('orbit');
  await page.keyboard.down('e');
  await until(h=>toyStatus().height>h+.44,launch.height);
  await page.keyboard.up('e');
  await listen('u1-rocket');
  await press('g');
  await until(()=>toyStatus().auto);
  await until(()=>toyStatus().visited.length>=1);
  await page.keyboard.down('a');
  await until(()=>!toyStatus().auto);
  await page.keyboard.up('a');
  await press('c');
  const globe=await until(()=>toyStatus().view==='Planet');
  assert.ok(globe.camera.every(Number.isFinite)&&globe.orbitDistance>0);
  await press('h');
  await until(()=>toyStatus().visited.length===0);
  assert.ok(await page.locator('#toyReentry').isVisible());
  await press('r');
  await state('deorbit');
  await state('reentry');
  await state('splash');
  const hit=await state('off');
  assert.equal(hit.impact.x,0);
  assert.equal(hit.impact.y,-9.4);
  assert.equal(hit.impact.drain,1);
  assert.ok(hit.impact.age>=2.3&&hit.impact.age<2.7);
  assert.ok(await page.locator('#toyRide').isHidden());
  assert.equal(await page.evaluate(()=>incidentStatus().paused),false);
  await press('q');
  await until(()=>document.getElementById('where').textContent==='Snapmaker U1');
  assert.ok((await read()).impact.drain>.5,'The village view was locked during recovery');
  await until(()=>toyStatus().impact?.age>10&&toyStatus().impact.drain<1);
  await until(()=>toyStatus().impact===null);
  assert.deepEqual(issues,[]);
  console.log('Snapmaker controls, print, road, canal, touch, spatial audio, orbit and village restoration passed.');
}finally{await browser.close()}
