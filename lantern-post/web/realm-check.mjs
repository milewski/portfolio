// End-to-end portal drill. Uses the packed offline edition and public
// controls only. Pass --trial for studies/working.html or --proof for the
// isolated development copy.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';

const has=k=>process.argv.includes('--'+k);
const file=has('proof')?'studies/realm-proofs/flight.html':has('trial')?'studies/working.html':'lantern-post.html';
const base=new URL('../'+file,import.meta.url);
const proofs=fileURLToPath(new URL('../studies/realm-proofs/',import.meta.url));
mkdirSync(proofs,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
async function open(query,width=1440,height=834,hasTouch=false){
  const page=await browser.newPage({viewport:{width,height},hasTouch});
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,400))});
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request '+r.url())});
  await page.goto(base.href+'?calm&'+query);
  const read=()=>page.evaluate(()=>droneStatus());
  const when=async (f,timeout=16000)=>{
    try{await page.waitForFunction(f,undefined,{timeout})}
    catch(err){console.error(await read().catch(()=>null),errors);throw err}
    return read();
  };
  const shot=tag=>page.screenshot({path:proofs+tag+'.png'});
  const key=k=>page.keyboard.press(k);
  const city=()=>when(()=>droneStatus().realm&&!droneStatus().transit);
  const town=()=>when(()=>!droneStatus().realm&&!droneStatus().transit);
  await page.waitForSelector('html[data-ready=true]',{timeout:28000});
  return {page,read,when,key,city,town,shot};
}
try{
  const {page,read,when,key,city,town,shot}=await open('gate=west');
  await when(()=>droneStatus().cityReady);
  await page.waitForTimeout(211);
  await shot('west-window');
  await page.keyboard.down('w');
  await when(()=>droneStatus().realm);
  await page.keyboard.up('w');await city();
  const p=await read();
  assert.deepEqual(p.position,p.deck);
  assert.ok(Math.abs(p.position[0])<.015&&p.position[1]<10&&p.clearance>.4);
  await shot('west-entry');
  await key('c');await when(()=>droneStatus().view==='nose');await shot('onboard');
  await key('c');await when(()=>droneStatus().view==='map');await shot('overhead');
  await key('c');await when(()=>droneStatus().view==='chase');
  await page.keyboard.down('w');
  for(let i=1;i<=5;i++){
    await page.waitForFunction(n=>droneStatus().beacons===n,i,{timeout:8000});
    if(i===3)await shot('underpass');
  }
  const out=await town();await page.keyboard.up('w');
  assert.ok(out.position[0]>10,'Did not emerge from the opposite arch');
  await shot('east-return');
  await key('Escape');await when(()=>droneStatus().mode==='off');
  await key('p');await when(()=>droneStatus().mode==='free');
  await key('g');await when(()=>droneStatus().approach);
  await key('g');await when(()=>!droneStatus().approach);
  await key('g');await city();await key('g');await town();
  await key('Escape');await when(()=>droneStatus().mode==='off');
  await page.close();
  const other=await open('gate=east',2200,682);
  await other.when(()=>droneStatus().cityReady);await other.shot('east-window');
  await other.page.keyboard.down('w');await other.when(()=>droneStatus().realm);
  await other.page.keyboard.up('w');await other.city();await other.shot('east-entry');
  assert.ok((await other.read()).position[1]>101);
  await other.page.keyboard.down('Space');
  await other.when(()=>droneStatus().position[2]>=22);
  await other.page.keyboard.up('Space');await other.shot('skylane');
  await other.key('h');await other.when(()=>droneStatus().mode==='home'&&!droneStatus().realm);
  await other.when(()=>droneStatus().mode==='off',18000);
  await other.page.close();
  const touch=await open('realm',393,852,true);
  await touch.city();await touch.shot('phone');
  await touch.page.locator('#thumbs [data-key=KeyW]').tap();
  await touch.page.locator('#droneGate').tap();await touch.town();
  await touch.page.setViewportSize({width:844,height:390});
  await touch.page.locator('#droneGate').tap();await touch.city();
  await touch.shot('landscape');
  await touch.page.locator('#retire').tap();await touch.when(()=>droneStatus().mode==='off');
  await touch.page.close();
  assert.deepEqual(errors,[]);
  console.log('Offline west → east, G assist and cancel, H landing, all cameras, ultrawide and touch passed.');
}finally{await browser.close()}
