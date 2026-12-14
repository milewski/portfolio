// Inspect the installed image through the public viewer. Nothing is added
// to the gallery or saved as a loose headshot by this test.
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {angleFor} from './lens.js';
import {watchPose} from './watch.js';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url));
const url=path=>new URL('../'+path,import.meta.url).href;
const source=process.env.LOCAL_URL??(process.argv.includes('--local')?'http://localhost:4788/':
  url(process.argv.includes('--trial')?'studies/working.html':'lantern-post.html'));
const bytes=read('signal-watch.glb');
const rgb=buf=>execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],
   {input:buf,windowsHide:true,maxBuffer:64*1024*1024});
const loader=new GLTFLoader();
let print,side;
loader.register(parser=>({
  name:'ReadPrint',
  async loadTexture(i){
    const image=parser.json.images[parser.json.textures[i].source];
    const buf=Buffer.from(await parser.getDependency('bufferView',image.bufferView));
    side=buf.readUInt32BE(16);print=rgb(buf);
    assert.equal(print.length,side*side*3);
    return new T.Texture();
  }
}));
const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const basis=scene.children[0],movement=basis.children[0],meta=movement.userData;
basis.quaternion.identity();
const mixer=new T.AnimationMixer(scene);
assert.equal(animations[0].duration,8);
assert.equal(animations[0].tracks.length,3);
for(const track of animations[0].tracks){
  assert.equal(track.times.length,481);
  assert(track.values.every(Number.isFinite));
  const at=i=>new T.Quaternion().fromArray(track.values,i*4);
  assert(Math.abs(at(0).dot(at(480)))>.99999,'Open animation seam');
  for(let i=1;i<481;i++)assert(at(i-1).dot(at(i))>.993,track.name+' jumped at '+i);
}
mixer.clipAction(animations[0]).play();
mixer.setTime(meta.unlatched);
scene.updateMatrixWorld(true);
let miniature;
scene.traverse(m=>{if(m.isMesh&&m.material.map)miniature=m});
const {position,uv}=miniature.geometry.attributes;
// Reconstruct the printed plane from its UVs. Compare the actual screen
// pixels with points on the supplied photograph, accounting for perspective.
function landmark(u,v){
  let index=0,closest=Infinity;
  for(let i=0;i<uv.count;i++){
    const d=Math.hypot(uv.getX(i)-u,uv.getY(i)-v);
    if(d<closest){closest=d;index=i}
  }
  return miniature.localToWorld(new T.Vector3().fromBufferAttribute(position,index));
}
const center=landmark(.5,.5);
const right=landmark(1,.5).sub(center).divideScalar(.499);
const below=landmark(.5,1).sub(center).divideScalar(.499);
function correlation(buf,width,height){
  const {aim,eye}=watchPose(basis,true,width/height,height);
  const cam=new T.PerspectiveCamera(angleFor(eye.distanceTo(aim),width/height),width/height,.052,200);
  cam.position.copy(eye);cam.up.set(0,0,1);cam.lookAt(aim);cam.updateMatrixWorld();
  function value(data,i){
    return (data[i]*.213+data[i+1]*.715+data[i+2]*.072)/255;
  }
  const view=rgb(buf);
  assert.equal(view.length,width*height*3);
  let n=0,a=0,b=0,aa=0,bb=0,ab=0;
  for(let u=-.45;u<=.45;u+=.012)for(let v=-.45;v<=.45;v+=.012){
    if(u*u+v*v>.45**2)continue;
    const pt=center.clone().addScaledVector(right,u).addScaledVector(below,v).project(cam);
    const x=Math.floor(width*(1+pt.x)/2),y=Math.floor(height*(1-pt.y)/2);
    assert(x>0&&y>0&&x<width&&y<height,'Cropped photograph');
    const p=value(print,3*(Math.floor(side*(.5+v))*side+Math.floor(side*(.5+u))));
    const q=value(view,3*(y*width+x));
    n++;a+=p;b+=q;aa+=p*p;bb+=q*q;ab+=p*q;
  }
  return (n*ab-a*b)/Math.sqrt((n*aa-a*a)*(n*bb-b*b));
}

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
try{
  const desktop={width:1360,height:860};
  const page=await browser.newPage({viewport:desktop,hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message.slice(0,225)));
  page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text().slice(0,225))});
  page.on('request',rq=>{
    if(!rq.url().startsWith(source))errors.push('Unexpected request '+rq.url().slice(0,124));
  });
  const key=k=>page.keyboard.press(k);
  const wait=t=>page.waitForTimeout(t);
  const until=fn=>page.waitForFunction(fn,null,{timeout:6900});
  const tip=async (x,y,expected)=>{
    await page.mouse.move(x,y);
    await page.waitForFunction(s=>{
      const t=document.getElementById('tip');return !t.hidden&&t.innerText.includes(s);
    },expected,{timeout:2700});
    return page.locator('#tip').boundingBox();
  };
  const go=async params=>{
    await page.goto(source+'?'+params);
    await page.waitForSelector('html[data-ready=true]',{timeout:18500});
    await wait(134);
    assert(!await page.locator('#stops').evaluate(el=>/watch|milewski|miniature/i.test(el.textContent)));
    assert(!await page.locator('#timepiece').count());
  };
  const picture=async (open=true)=>{
    const {width,height}=page.viewportSize();
    const r=correlation(await page.screenshot(),width,height);
    console.log(width,height,open?'open':'closed','image correlation',r.toFixed(4));
    assert(open?r>.935:r<.66);
  };
  const sound=async()=>page.evaluate(()=>soundStatus().recent?.filter(s=>s.from==='watch')??[]);
  await go('view=7&t=35.1&paused');
  await tip(716,516,'Pocket watch');
  await page.mouse.dblclick(716,516,{delay:51});
  await wait(2122);
  await picture();
  const badge=await tip(689,328,'Click to close');
  assert(badge.y+badge.height<92,'Hover obscures the portrait');
  await picture();
  await page.mouse.click(689,328);
  await wait(1630);
  await picture(false);
  await tip(669,421,'Pocket watch');
  assert.deepEqual(await sound(),[],'Paused clock must be quiet');
  await key('Escape');await wait(1182);
  await tip(716,516,'Pocket watch');
  await key('Home');await wait(1179);
  assert.equal(await page.locator('#where').innerText(),'Lantern Post');
  await go('keepsake');
  await picture(false);
  await key('Enter');
  await until(()=>soundStatus().recent.some(s=>s.from==='watch'&&s.label==='handbell'));
  await wait(363);
  await picture();
  const notes=await sound();
  assert.deepEqual(notes.map(s=>s.label),['shackle','handbell','glass']);
  for(const note of notes){
    assert(note.value>.004&&note.key==='work');
    assert(Math.abs(note.xyz[0]+meta.station[0])<.002);
    assert(Math.abs(note.xyz[1]+4.87+meta.station[1])<.002);
  }
  await key('Enter');
  await until(()=>soundStatus().recent.some(s=>s.from==='watch'&&s.label==='key3'));
  await wait(367);
  const labels=(await sound()).map(s=>s.label);
  console.log('Spatial foley',labels);
  assert.deepEqual(labels.slice(-3),['escapement','key3','shackle']);
  await picture(false);
  await page.setViewportSize({width:390,height:844});
  await go('view=7&paused');
  await page.touchscreen.tap(228,501);await wait(2172);
  await picture();
  for(const [width,height] of [[844,390],[320,568],[3440,1440],[5120,1440]]){
    await page.setViewportSize({width,height});await wait(298);await picture();
  }
  await page.setViewportSize(desktop);
  await go('keepsake=open&paused&dusk=.96');
  await picture();
  // Both the latch and the camera must honor a live OS preference change.
  await key('Escape');await wait(1180);
  await page.emulateMedia({reducedMotion:'reduce'});
  await key('Enter');await wait(215);await picture();
  await wait(195); // Clear the double-click guard even on a fast screenshot.
  await key('Enter');await wait(215);await picture(false);
  await go('t=14.61');
  await key('7');await wait(97);
  await key('Enter');await wait(215);await picture();
  await wait(195); // Clear the double-click guard even on a fast screenshot.
  await key('Enter');await wait(224);await picture(false);
  await go('keepsake&ambience');
  await key('Space');
  await until(()=>soundStatus().active&&soundStatus().ambient);
  await key('Enter');await wait(505);await picture();
  assert.deepEqual(await sound(),[],'The watch should respect ambience mode');
  console.log('Pointer, touch, keyboard, muted/ambient playback, reduced motion and orientation passed.');
}finally{
  await browser.close();
  assert.deepEqual(errors,[]);
}
