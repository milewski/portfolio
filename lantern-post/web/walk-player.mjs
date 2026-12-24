// Exercise the same inputs as a visitor in the standalone viewer, with
// no server, game-clock overrides, magic jumps or internal controls.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const trial=process.argv.includes('--trial');
const base=new URL(trial?'../studies/working.html':'../lantern-post.html',import.meta.url);
const proofs=fileURLToPath(new URL('../studies/walk-proofs/',import.meta.url));
fs.mkdirSync(proofs,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
async function open(width,height,query,touch=false){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,310))});
  page.on('request',r=>{if(r.url().startsWith('http'))errors.push('Network request')});
  const shot=async id=>{await page.waitForTimeout(130);await page.screenshot({path:proofs+id+'.png'})};
  const read=()=>page.evaluate(()=>walkStatus());
  const press=k=>page.keyboard.press(k);
  const until=async (fn,timeout=9000)=>{
    try{await page.waitForFunction(fn,undefined,{timeout})}
    catch(e){console.error(await read(),errors);throw e}
    return read();
  };
  const click=async id=>page.locator('#'+id).click({timeout:3300});
  await page.goto(base.href+'?paused&calm&ratio=1.1&t=.41&'+query);
  await until(()=>document.documentElement.dataset.ready,28000);
  return {page,press,click,shot,read,until};
}
try{
  {
    const {page,press,click,shot,read,until}=await open(1192,738,'view=35');
    await shot('bench');
    await page.mouse.move(595,317);
    await until(()=>document.querySelector('#tip').textContent.includes('Click to walk'));
    await page.mouse.click(595,317);
    await until(()=>walkStatus().mode==='stand');await shot('stand');
    await until(()=>walkStatus().mode==='walk');await page.waitForTimeout(370);
    await press('Space');await until(()=>walkStatus().mode==='wave'&&walkStatus().age>.55);
    await shot('hello');
    await page.keyboard.down('w');
    const foot=await until(()=>walkStatus().step>=2);
    assert.ok(foot.position[1]>-16.81&&foot.ground==='wood');
    await page.keyboard.down('Shift');
    await until(()=>walkStatus().speed>1.315);
    await page.keyboard.up('w');await page.keyboard.up('Shift');
    await until(()=>walkStatus().speed<.02);
    await press('c');assert.equal((await read()).view,'Overhead');
    await shot('overhead');
    const angle=(await read()).azimuth;
    await page.mouse.move(493,414);await page.mouse.down();await page.mouse.move(664,351,{steps:6});await page.mouse.up();
    await page.mouse.wheel(0,-106);
    await until(()=>walkStatus().zoom<1);
    assert.ok(Math.abs((await read()).azimuth-angle)>.68);
    await press('c');assert.equal((await read()).view,'Street');
    await shot('street');await press('c');
    await press('g');await shot('atlas');
    assert.equal(await page.locator('#guidedStops button').count(),8);
    await page.locator('[data-stop=beacon]').click();
    assert.equal((await read()).walkingTo,'beacon');
    await press('g');await click('haltWalk');assert.equal((await read()).walkingTo,null);
    await press('h');await until(()=>walkStatus().mode==='seat',11300);
    assert.deepEqual((await read()).position,[-11.58,-17.118,1.627]);
    await press('Escape');assert.equal((await read()).mode,'off');
    await page.mouse.move(15,412);await shot('back');
    await press('Enter');await until(()=>walkStatus().mode==='stand');
    await page.keyboard.down('w');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.equal((await read()).keys.length,0);
    await click('walkLeave');assert.equal((await read()).mode,'off');
    await page.close();
  }
  {
    const {page,shot,until,click,read}=await open(393,852,'walk',true);
    await until(()=>walkStatus().mode==='walk');
    await shot('phone');
    const pad=await page.locator('#pacePad').boundingBox();
    assert.ok(pad&&pad.x>=0&&pad.y+pad.height<852);
    const dev=await page.context().newCDPSession(page);
    const touch=(type,points)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    await touch('touchStart',[{x:pad.x+pad.width*.5,y:pad.y+8}]);
    await until(()=>walkStatus().speed>1.25);
    await touch('touchEnd',[]);await until(()=>walkStatus().speed<.01);
    assert.deepEqual((await read()).stick,[0,0]);
    await click('walkAtlas');await shot('phone-map');
    await page.setViewportSize({width:844,height:390});await shot('landscape-map');
    await page.locator('[data-stop=home]').tap();
    await until(()=>walkStatus().mode==='seat');
    await page.close();
  }
  {
    const {page,press,shot,until,read}=await open(2208,621,'walk=beacon');
    await until(()=>walkStatus().position[0]>-9,19000);await shot('wide');
    const arrive=await until(()=>!walkStatus().walkingTo,38000);
    assert.ok(arrive.position[1]<-19.57&&arrive.step>35);
    await page.waitForTimeout(776);await shot('signal');
    await press('Space');await until(()=>walkStatus().mode==='wave'&&walkStatus().age>.67);
    await shot('signal-wave');
    const state=await read();
    assert.ok(state.camera[2]>state.position[2]+.56);
    await press('g');await press('Escape');
    assert.notEqual((await read()).mode,'off');
    await press('Escape');assert.equal((await read()).mode,'off');
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Passing on foot, including seated click, gait, wave, map, camera, lift approach, touch and ultrawide return.');
}finally{await browser.close()}
