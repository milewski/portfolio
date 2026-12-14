// Exercise the shipped HTML as a visitor. Work out the parcels' actual
// screen positions independently from the Blender clip, without test hooks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {manifest,seedFreight,languages} from './freight.js';
import {angleFor} from './lens.js';
import {gateCamera} from './lock-camera.js';

const local=process.argv.includes('--local');
const viewer=process.env.LOCAL_URL??(local?'http://localhost:4788/':
  new URL(process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href);
const file=fs.readFileSync(new URL('../digital-haven.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
const city=gltf.scene.children[0];
city.quaternion.identity();
const mixer=new T.AnimationMixer(city);
mixer.clipAction(gltf.animations[0]).play();
const {east,y:canal}=city.children.find(c=>c.userData.landmark==='Locksmith').userData;
const crates=city.children.filter(c=>c.userData.slot!=null);
assert.equal(crates.length,6);

function project(time,{width,height}){
  mixer.setTime(time%48);
  city.updateMatrixWorld(true);
  const aspect=width/height;
  const [x,y,z,r,yaw,tilt]=gateCamera(time,aspect,1,true,angleFor(2,aspect),east,canal);
  const a=T.MathUtils.degToRad(yaw),b=T.MathUtils.degToRad(tilt);
  const eye=new T.PerspectiveCamera(angleFor(r,aspect),aspect,.052,200);
  eye.up.set(0,0,1);
  eye.position.set(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b))
    .multiplyScalar(r).add(new T.Vector3(x,y,z));
  eye.lookAt(x,y,z);
  eye.updateMatrixWorld();
  return crates.map(box=>{
    const pt=box.localToWorld(box.geometry.boundingBox.getCenter(new T.Vector3()));
    const p=new T.Vector3(east+pt.y,canal-pt.x,pt.z).project(eye);
    return [Math.round((1+p.x)*width*.5),Math.round((1-p.y)*height*.5),box.userData.slot];
  });
}

const errors=[];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
async function start(width,height,hasTouch=false){
  const p=await browser.newPage({viewport:{width,height},hasTouch});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
  p.on('request',r=>{
    const url=new URL(r.url());
    if(!['data:','blob:'].includes(url.protocol)&&url.origin!==new URL(viewer).origin)
      errors.push('Unexpected request '+r.url().slice(0,120));
  });
  return p;
}
async function open(page,options){
  await page.goto(viewer+'?paused&'+options);
  await page.waitForSelector('html[data-ready=true]',{timeout:18000});
  assert.match(await page.locator('#play').getAttribute('aria-label'),/^Play/);
}
async function at(page,name,inside=false){
  // A click waits for an asynchronous depth read before changing views.
  const description=inside?'Looking into Digital Haven':'press Enter';
  await page.waitForFunction(([name,description])=>
    document.querySelector('#where').textContent===name&&
    document.querySelector('#picture').getAttribute('aria-description')?.includes(description),
    [name,description],{timeout:2400});
  // Wait for the actual camera move, which uses the wall clock while paused.
  await page.waitForTimeout(1160);
}
async function hover(page,x,y,expected){
  await page.mouse.move(x,y);
  try{
    await page.waitForFunction(text=>{
      const tip=document.querySelector('#tip');
      return !tip.hidden&&tip.textContent.includes(text);
    },expected,{timeout:1800});
  }catch(err){
    const actual=await page.locator('#tip').evaluate(t=>t.hidden?'no hit':t.textContent);
    throw new Error('At '+x+','+y+' expected '+expected+' but got '+actual,{cause:err});
  }
}

try{
  const p=await start(1536,960);
  // The lock clock wraps at 40.56, before all the parcels dock. Check
  // the print arrangement, a shuffled run and the following departure
  // after the next manifest is already active on the quay.
  for(const [seed,time] of [[0,39.754],[53,87.754],[254,136.58]]){
    await open(p,'view=32&inside&seed='+seed+'&t='+time);
    seedFreight(seed);
    const order=manifest(Math.floor(time/48));
    for(const [x,y,i] of project(time,p.viewportSize())){
      const label=languages[order[i]];
      await hover(p,x,y,label);
    }
    console.log('Read all six airborne labels in the delivery order',order.map(i=>languages[i]).join(', '));
  }
  await open(p,'view=32&t=21.15');
  await hover(p,812,375,'Digital Haven');
  await p.mouse.click(812,375);
  await at(p,'Digital Haven',true);
  await hover(p,817,371,'Step back');
  await p.keyboard.press('Escape');
  await at(p,'Digital Haven');
  await p.keyboard.press(']');
  await at(p,'Return gate');
  await p.keyboard.press('Enter');
  await at(p,'Return gate',true);
  await p.setViewportSize({width:5120,height:1440});
  await p.waitForTimeout(490);
  await hover(p,2560,568,'Step back');
  await p.mouse.click(2560,568);
  await at(p,'Return gate');
  await p.keyboard.press('[');
  await at(p,'Digital Haven');
  await hover(p,2560,562,'Look inside');
  await p.setViewportSize({width:1280,height:800});
  await p.waitForTimeout(440);
  const before=await p.screenshot();
  await p.mouse.move(663,372);await p.mouse.down();
  await p.mouse.move(702,383,{steps:10});await p.mouse.up();
  await p.waitForTimeout(550);
  assert(!before.equals(await p.screenshot()));
  assert.match(await p.locator('#picture').getAttribute('aria-description'),/press Enter/);
  await hover(p,636,341,'Look inside');
  await p.mouse.wheel(0,-140);
  await p.waitForTimeout(553);
  await hover(p,637,342,'Look inside');
  await p.keyboard.press('Home');
  await p.waitForTimeout(1160);
  assert.equal(await p.locator('#where').textContent(),'Lantern Post');
  for(const name of ['Digital Haven','Return gate']){
    await p.locator('#scene').click();
    await p.locator('#stops button').filter({hasText:name}).click();
    await at(p,name);
  }
  await p.keyboard.press('Space');
  assert.match(await p.locator('#play').getAttribute('aria-label'),/^Pause/);
  await p.close();
  console.log('Both arches by mouse, wheel, keyboard, menu and 5120 × 1440 resize');
  const phone=await start(390,844,true);
  await open(phone,'view=32&t=21.15');
  await phone.touchscreen.tap(195,351);
  await at(phone,'Digital Haven',true);
  await phone.setViewportSize({width:844,height:390});
  await phone.waitForTimeout(474);
  await phone.touchscreen.tap(422,158);
  await at(phone,'Digital Haven');
  await phone.close();
  assert.deepEqual(errors,[]);
  console.log('Touch, screen rotation and return to the arch. No third-party requests.');
}finally{await browser.close()}
