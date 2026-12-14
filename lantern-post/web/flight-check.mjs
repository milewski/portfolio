// Play the build and the same aircraft on a real GPU. No hidden transport
// controls or posts to remote services. Run with --trial for local drafts.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const has=k=>process.argv.includes('--'+k),folder=fileURLToPath(new URL('../studies/',import.meta.url));
const base=has('local')?'http://localhost:4788/':new URL(has('trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
try{
  const page=async(width,height,hasTouch=false)=>{
    const p=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference',hasTouch});
    p.on('pageerror',err=>{console.error(err);errors.push(err.message)});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
    p.on('request',r=>{if(!r.url().startsWith(base))errors.push(r.url().slice(0,60))});
    const open=async q=>{
      await p.goto(base+'?'+q);
      await p.waitForSelector('html[data-ready=true]',{timeout:15000});
    };
    const read=()=>p.evaluate(()=>window.droneStatus());
    const state=async(mode,timeout=3500)=>{
      try{await p.waitForFunction(mode=>droneStatus().mode===mode,mode,{timeout})}
      catch(e){console.error(await read());throw e}
      return read();
    };
    const shot=tag=>p.screenshot({path:folder+'joystick-'+tag+'.png'});
    const key=k=>p.keyboard.press(k);
    const click=id=>p.locator('#'+id).click({timeout:3100});
    return {open,read,state,shot,key,click,p};
  };
  const {p,open,read,state,shot,key,click}=await page(1280,720);
  const hold=async(chars,ms)=>{
    for(const c of chars)await p.keyboard.down(c);
    await p.waitForTimeout(ms);
    for(const c of chars)await p.keyboard.up(c);
    await p.waitForTimeout(139);
    return read();
  };
  await open('calm&build=7.91&paused');
  const parcel=await state('build');assert.ok(parcel.paused);assert.equal(parcel.chapter,'Special pickup');
  await shot('pickup');await key('ArrowLeft');assert.ok(Math.abs((await read()).sequence-7.91+1/60)<.0002);
  await key('Space');await p.waitForFunction(()=>droneStatus().sequence>8.1);
  await click('buildPlay');
  const seek=async t=>{
    await p.locator('#buildSeek').evaluate((el,t)=>{el.valueAsNumber=t;el.dispatchEvent(new Event('input',{bubbles:true}))},t);
    await p.waitForTimeout(97);
  };
  await seek(18.454);await shot('bridge');
  await seek(26.578);await shot('insert');
  await seek(30.661);await shot('pilot');
  await click('takeOver');await state('launch');
  await p.waitForTimeout(670);await shot('start');
  const initial=await state('free');
  await shot('free');
  console.log('Initial flight',initial);
  assert.equal(initial.sticks,2);
  const next=await hold(['w','d','Space'],775);
  assert.ok(next.position[0]>initial.position[0]+.5&&next.position[1]>initial.position[1]+.5);
  assert.deepEqual(next.position,next.deck);
  assert.ok(next.position[2]>initial.position[2]+1.2);
  assert.equal(await p.locator('#developer').isHidden(),true);
  await shot('east');
  await key('c');await p.waitForTimeout(111);
  assert.equal((await read()).view,'nose');
  assert.equal(await p.evaluate(()=>incidentStatus().age),-1);
  await shot('nose');
  const twist=await hold(['q','Shift','w'],860);
  assert.ok(twist.yaw<-.2);assert.ok(twist.clearance>-.058);
  await shot('nose2');
  await click('viewfinder');await p.waitForTimeout(314);await shot('map');
  assert.equal((await read()).view,'map');
  await p.mouse.move(490,302);await p.mouse.wheel(0,242);await p.waitForTimeout(165);assert.ok((await read()).zoom>1.1);
  await p.keyboard.down('a');
  await p.evaluate(()=>dispatchEvent(new Event('blur')));
  assert.equal((await read()).inputs.length,0);
  await p.keyboard.up('a');await key('c');
  await p.setViewportSize({width:2100,height:594});
  await p.waitForTimeout(649);await shot('wide');
  await key('h');await state('home');await p.waitForTimeout(1370);await shot('homing');
  await state('land',10500);await p.waitForTimeout(756);await shot('parked');
  await state('off',4900);
  assert.equal(await p.evaluate(()=>incidentStatus().paused),true);
  console.log('Commands, emergency blur, close view and home OK');
  await p.setViewportSize({width:1280,height:720});
  await key('v');await state('build');await key('Space');
  await seek(37.8);const middle=await read();await key('p');
  const inflight=await state('free');assert.ok(Math.abs(middle.position[0]-inflight.position[0])<.065);
  await key('Escape');await state('off');
  await key('d');await p.waitForSelector('#developer:not([hidden])',{timeout:2000});await key('d');
  await click('scene');await shot('menu');await click('pilot');await state('launch');await key('Escape');
  await open('view=10&paused&t=1.297&calm');
  await p.waitForTimeout(253);await shot('crab');
  const search=async wanted=>{
    for(const [x,y] of [[620,314],[625,261],[649,277],[608,297],[691,332],[581,332],[558,295],[660,384],[636,431],[658,453],[705,285]]){
      await p.mouse.move(x,y);await p.waitForTimeout(91);
      const tip=await p.locator('#tip').evaluate(el=>el.hidden?'':el.textContent);
      if(tip.includes(wanted)){
        console.log('Clicked',tip,x,y);await shot('hover');await p.mouse.click(x,y);return;
      }
    }
    throw Error('Missing hover '+wanted);
  };
  await search('Rust');await state('launch');await state('free');
  await key('Escape');await state('off');
  assert.equal(await p.evaluate(()=>incidentStatus().origin),1.297);
  await key('b');await p.waitForFunction(()=>incidentStatus().age>=0);
  await key('p');assert.equal((await read()).mode,'off');
  await key('Escape');await p.close();
  const phone=await page(393,852,true);
  await phone.open('calm&fly');
  const start=await phone.state('free');await phone.shot('phone');
  const box=await phone.p.locator('#thumbs [data-key=KeyW]').boundingBox();
  const cdp=await phone.p.context().newCDPSession(phone.p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+20,y:box.y+20}]});
  await phone.p.waitForTimeout(640);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await phone.p.waitForTimeout(306);const stepped=await phone.read();
  assert.ok(stepped.position[1]-start.position[1]>1);assert.equal(stepped.inputs.length,0);
  await phone.click('retire');await phone.state('off');
  await phone.click('scene');await phone.click('assemble');await phone.state('build');await phone.shot('mobileTour');
  assert.deepEqual(errors,[]);
  console.log('Midair takeover, click, events and phone controls OK');
}finally{await browser.close()}
