// Check all 14,400 saved camera poses and make a visual inspection sheet.
import * as T from 'three';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parseReel} from './reel.js';
import {balloonPeriod,balloonTime,impacts} from './tailwind.js';
import {chromium} from 'playwright';
const root=new URL('../',import.meta.url);
const names=['ollama','rabbitmq','elephpant','duo','march'];
const blockingMode=process.argv.includes('--blocking');
const file=blockingMode?null:fs.readFileSync(new URL('studies/studio/dolly.reel',root));
const reel=blockingMode?{length:2881,tracks:names.map((_,id)=>({id}))}:parseReel(file.buffer,file.byteOffset);
const shots=[];
assert.equal(reel.length,2881);
assert.deepEqual(reel.tracks.map(t=>t.id).sort(),names.map((_,id)=>id));
// The PHP camera makes room for the full drop. Match both ramps and the
// hold in source/dolly.py, allowing 0.1 mm for the recorded reel's precision.
function balloonFocus(t){
  const step=T.MathUtils.smoothstep;
  return 6.19+2.67*impacts.reduce((sum,at)=>
    sum+step(t,at-1.309,at-.147)-step(t,at+1.349,at+2.295),0);
}
for(const track of reel.tracks){
  const name=names[track.id];
  const balloons=name==='elephpant';
  const list=[];
  const blocking=blockingMode?JSON.parse(fs.readFileSync(new URL(`studies/${name}-camera.json`,root))):null;
  if(blocking)assert.equal(blocking.length,reel.length,name+' blocking length');
  function poseAt(f){
    const v=blocking?blocking[Math.round(f)]:track.sample(f);
    return {eye:new T.Vector3().fromArray(v),q:new T.Quaternion().fromArray(v,3).normalize(),r:blocking?v[8]:v[10]};
  }
  let old,first,maxSpeed=0,maxPan=0;
  function measure(pose){
    if(old){
      maxSpeed=Math.max(maxSpeed,pose.eye.distanceTo(old.eye)*60);
      maxPan=Math.max(maxPan,old.q.angleTo(pose.q)*60*180/Math.PI);
    }
    old=pose;
  }
  for(let i=0;i<reel.length;i++){
    const pose=poseAt(i),{r}=pose;
    assert(Number.isFinite(r)&&(balloons?Math.abs(r-balloonFocus(i/60))<.0001:r>=3.5&&r<8),
      `${name} frame ${i} unexpected lens focus ${r} m`);
    if(i===0)first=pose;
    measure(pose);
  }
  assert.ok(first.eye.distanceTo(old.eye)<.0001&&first.q.angleTo(old.q)<.0001,name+' seam');
  if(balloons&&!blocking){
    // Also check the faster portions of the independent flight in playback.
    old=null;
    for(let i=0;i<=balloonPeriod*60;i++)measure(poseAt(60*balloonTime(i/60)));
  }
  assert.ok(maxSpeed<8&&maxPan<94,[name,maxSpeed,maxPan].join());
  // The proof sheet renders elapsed time. Use the same clock as trip.js.
  const seconds=balloons?balloonPeriod:48,rad=180/Math.PI;
  for(let t=0;t<seconds;t++){
    const {eye,q,r}=poseAt(60*(balloons?balloonTime(t):t));
    const n=new T.Vector3(0,0,1).applyQuaternion(q),p=eye.clone().addScaledVector(n,-r);
    list.push([t,[p.x,p.y,p.z,r,Math.atan2(n.x,-n.y)*rad,Math.asin(n.z)*rad]]);
  }
  console.log(name,list.length,'seconds, fastest m/s and °/s',maxSpeed.toFixed(2),maxPan.toFixed(2));
  shots.push({name,list});
}
if(!process.argv.includes('--proof'))process.exit(0);
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const page=await browser.newPage({viewport:{width:384,height:216}});
  const url=new URL(process.argv.includes('--trial')?'studies/working.html':'lantern-post.html',root);
  await page.goto(url.href+'?frame&ratio=1.42');
  await page.waitForSelector('html[data-ready=true]');
  for(const {name,list} of shots){
    const jpg=await page.evaluate(poses=>{
      const a=document.createElement('canvas'),view=document.getElementById('picture');
      a.width=1440;a.height=135*Math.ceil(poses.length/6);
      const c=a.getContext('2d');c.imageSmoothingQuality='high';
      poses.forEach(([t,pose],i)=>{
        window.renderTime(t,.254,pose);
        const x=i%6*240,y=Math.floor(i/6)*135;
        c.drawImage(view,x,y,240,135);
        c.fillStyle='#112230';c.fillRect(x,y,22,16);
        c.fillStyle='#ffffff';c.fillText(t,x+4,y+12);
      });
      return a.toDataURL('image/jpeg',.92).split(',')[1];
    },list);
    fs.writeFileSync(fileURLToPath(new URL('studies/walk-'+name+'.jpg',root)),Buffer.from(jpg,'base64'));
  }
}finally{await browser.close()}
