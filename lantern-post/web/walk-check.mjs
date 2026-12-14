// Check all 14,400 saved camera poses and make a visual inspection sheet.
import * as T from 'three';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parseReel} from './reel.js';
import {chromium} from 'playwright';
const root=new URL('../',import.meta.url);
const names=['ollama','rabbitmq','elephpant','duo','march'];
const blockingMode=process.argv.includes('--blocking');
const file=blockingMode?null:fs.readFileSync(new URL('studies/studio/dolly.reel',root));
const reel=blockingMode?{length:2881,tracks:names.map((_,id)=>({id}))}:parseReel(file.buffer,file.byteOffset);
const shots=[];
assert.equal(reel.length,2881);
assert.deepEqual(reel.tracks.map(t=>t.id).sort(),names.map((_,id)=>id));
for(const track of reel.tracks){
  const name=names[track.id];
  const list=[];
  const blocking=blockingMode?JSON.parse(fs.readFileSync(new URL(`studies/${name}-camera.json`,root))):null;
  if(blocking)assert.equal(blocking.length,reel.length,name+' blocking length');
  let old,first,maxSpeed=0,maxPan=0;
  for(let i=0;i<reel.length;i++){
    const v=blocking?blocking[i]:track.sample(i),r=(blocking?v[8]:v[10])??[3.958,4.345,5.317,4.36,4.94][track.id];
    assert(Number.isFinite(r)&&r>=3.5&&r<8,'Unexpected lens focus');
    const eye=new T.Vector3().fromArray(v),q=new T.Quaternion().fromArray(v,3).normalize();
    const n=new T.Vector3(0,0,1).applyQuaternion(q),p=eye.clone().addScaledVector(n,-r);
    if(i===0)first={eye,q};
    else{
      maxSpeed=Math.max(maxSpeed,eye.distanceTo(old.eye)*60);
      maxPan=Math.max(maxPan,old.q.angleTo(q)*60*180/Math.PI);
    }
    const rad=180/Math.PI;
    if(i%60===0&&i!==reel.length-1)
      list.push([i/60,[p.x,p.y,p.z,r,Math.atan2(n.x,-n.y)*rad,Math.asin(n.z)*rad]]);
    old={eye,q};
  }
  assert.ok(first.eye.distanceTo(old.eye)<.0001&&first.q.angleTo(old.q)<.0001,name+' seam');
  assert.ok(maxSpeed<8&&maxPan<94,[name,maxSpeed,maxPan].join());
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
      a.width=1440;a.height=1080;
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
