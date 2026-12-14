import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const log=[];
const errors=[];
const local=process.argv.includes('--local');
const url=local?'http://localhost:4788/':new URL(process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
try{
  const p=await browser.newPage({viewport:{width:1664,height:468}});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text().slice(0,240))});
  const wait=n=>p.waitForTimeout(n);
  const shot=async n=>{await p.screenshot({path:fileURLToPath(new URL('../studies/'+n+'.png',import.meta.url))})};
  const point=async (x,y)=>{
    await p.mouse.move(x,y);await wait(202);
    const value=await p.locator('#tip').evaluate(el=>el.hidden?'':el.textContent);
    log.push([x,y,value]);return value;
  };
  await p.goto(url+'?t=5.12');
  await p.waitForSelector('html[data-ready=true]');
  await p.keyboard.press('Space');
  await wait(241);await shot('wide-home');
  assert.equal(await point(651,382),'Docker');await p.mouse.wheel(0,-1200);
  await wait(692);await shot('wide-wheel');
  await p.mouse.wheel(0,-413);await wait(518);await shot('wide-more');
  await p.mouse.wheel(0,1452);await wait(552);
  await p.keyboard.press('Home');await wait(1113);await p.mouse.dblclick(651,382);await wait(1254);
  await shot('wide-focus');
  assert.equal(await point(835,228),'Docker');
  await p.keyboard.press('Home');await wait(1113);
  await p.mouse.move(1079,219);await p.mouse.wheel(0,-1054);await wait(581);await shot('wide-right');
  await p.keyboard.press('4');await wait(1214);await shot('wide-stop');
  await p.keyboard.press('d');await p.locator('#dev-verticalFov').fill('52');
  await wait(166);await shot('wide-lens');
  assert.equal(await p.locator('#dev-verticalFov').inputValue(),'52');
  await p.locator('#dev-verticalFov').fill('35');
  await p.keyboard.press('Escape');
  await p.mouse.click(699,216);
  await p.keyboard.press('Home');await wait(1156);
  await p.setViewportSize({width:1720,height:720});await wait(315);await shot('wide21');
  await p.setViewportSize({width:5120,height:1440});await wait(543);await shot('wide-native');
  await p.keyboard.press('4');await wait(1176);
  await p.mouse.move(2588,851);await p.mouse.wheel(0,-574);await wait(720);await shot('wide-native-close');
  // Orbit across the former south bank cutaway at eye Y = -17.9.
  // Both landmarks sit near the right edge. Alternating them also proves
  // the visible surface changed under the pointer, avoiding a stale tooltip.
  await p.goto(url+'?paused&t=5.108&seed=0');
  await p.waitForSelector('html[data-ready=true]');
  for(const [width,yaw,tower,hut] of [
    [3440,-69,[3292,801],[2892,611]],
    [5120,-59,[4706,1073],[4166,768]]
  ]){
    await p.setViewportSize({width,height:1440});
    const rad=Math.PI/180,y=-17.9+22*Math.cos(yaw*rad)*Math.cos(23*rad);
    for(const turn of [-.02,.02]){
      await p.evaluate(pose=>window.renderTime(5.108,.254,pose),[2,y,1.35,22,yaw+turn,23]);
      assert.equal(await point(...tower),'Prometheus',width+' lighthouse at '+(yaw+turn));
      assert.equal(await point(...hut),'Grafana',width+' hut at '+(yaw+turn));
    }
  }
  console.log({log,errors});
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
