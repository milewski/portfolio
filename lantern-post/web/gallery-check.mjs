// Validate the film seek path, the offline album and every paused 3D link.
import {chromium} from 'playwright';
import {album} from './frames.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {request} from 'node:http';
const base=process.env.LOCAL_URL??'http://localhost:4788/';
const root=new URL('../',import.meta.url);
const addresses=[new URL('portraits/index.html',root).href];
const offline=process.argv.includes('--offline');
// Optionally restrict expensive 3D replays after a camera change. Every
// thumbnail, caption, link and PNG is still checked in the gallery.
const replay=process.argv.find(arg=>arg.startsWith('--replay='))?.slice(9).split(',').map(Number);
if(replay)for(const n of replay)assert.ok(Number.isInteger(n)&&n>0&&n<=album.length,'Unknown photograph '+n);
if(!offline){
  addresses.push(new URL('portraits/',base).href);
  const req=(path,headers={},method='GET')=>new Promise((resolve,reject)=>{
    const r=request(new URL(path,base),{headers,method},res=>{
      const data=[];res.on('data',s=>data.push(s));
      res.on('end',()=>resolve({code:res.statusCode,headers:res.headers,body:Buffer.concat(data)}));
    });
    r.on('error',reject);r.end();
  });
  assert.equal((await req('portraits')).code,308);
  assert.equal((await req('source/moby.py')).code,404);
  assert.equal((await req('/portraits/%2e%2e%2fsource/marks.json')).code,404);
  assert.equal((await req('/',{Host:'example.com'})).code,403);
  assert.equal((await req('/',{},'POST')).code,405);
  const viewer=(await req('/?view=4&t=3.8')).body;
  assert(viewer.equals(fs.readFileSync(new URL('lantern-post.html',root))));
  const f=fs.readFileSync(new URL('lantern-post.mp4',root));
  const head=await req('lantern-post.mp4',{},'HEAD');
  assert.equal(Number(head.headers['content-length']),f.length);
  for(const [range,start,end] of [['5-127',5,128],['-120',f.length-120,f.length],[(f.length-40)+'-',f.length-40,f.length]]){
    const part=await req('lantern-post.mp4',{Range:'bytes='+range});
    assert.equal(part.code,206);assert(part.body.equals(f.subarray(start,end)));
  }
  assert.equal((await req('lantern-post.mp4',{Range:'bytes=22-5'})).code,416);
  console.log('Verified loopback responses, viewer bytes and film seeks.');
}
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const issues=[];
  const page=await b.newPage({viewport:{width:1440,height:892}});
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push(m.location().url.slice(0,110)+' '+m.text().slice(0,140))});
  page.on('request',r=>{if(!['file:','blob:','data:',base].some(x=>r.url().startsWith(x)))issues.push('Unexpected request '+r.url().slice(0,100))});
  const active=()=>page.locator('#grid [aria-current=true]').innerText();
  const shots=[];
  for(const url of addresses){
    await page.goto(url+'#06-zsa-moonlander');
    assert.equal(await active(),'ZSA Moonlander');
    await page.keyboard.press('ArrowLeft');assert.equal(await active(),'SQLite');
    await page.keyboard.press('Home');assert.equal(await active(),'Moby Dock');
    await page.locator('#prev').click();assert.equal(await active(),album.at(-1).title);
    await page.locator('#next').click();assert.equal(await active(),'Moby Dock');
    const cards=page.locator('#grid button');
    assert.equal(await cards.count(),album.length);
    await page.locator('#grid img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    for(const [i,frame] of album.entries()){
      await cards.nth(i).click();
      await page.locator('#print').evaluate(img=>img.decode());
      assert.equal(await active(),frame.title);
      const print=await page.locator('#print').evaluate(img=>[img.naturalWidth,img.naturalHeight,img.alt]);
      assert.deepEqual(print,[1680,1120,frame.alt],frame.id);
      const visit=new URL(await page.locator('#visit').evaluate(a=>a.href));
      assert.equal(visit.searchParams.get('portrait'),String(frame.stop),frame.id);
      assert.ok(visit.searchParams.has('paused'),frame.id);
      for(const [key,value] of new URLSearchParams(frame.pose))
        assert.equal(visit.searchParams.get(key),value,frame.id+' '+key);
      assert.equal(await page.locator('#save').getAttribute('href'),frame.id+'.png');
      const film=frame.stop===32||frame.stop===33?'haven':frame.stop===9||frame.stop===18?'typing':frame.stop===8?'march':frame.stop===29?'duo':i>=60&&i<67?'concert':i>=40&&i<50?'drone':'';
      assert.equal(await page.locator('#film').getAttribute('href'),'../lantern-post'+(film?'-'+film:'')+'.mp4');
      if(url===addresses.at(-1)&&(!replay||replay.includes(i+1)))shots.push([i,visit.href]);
    }
    for(const [width,height] of [[320,610],[390,844],[768,1024],[1024,684],[1440,890],[3440,1440],[5120,1440]]){
      await page.setViewportSize({width,height});
      await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
      assert.equal(await active(),'Traefik');
      const bounds=await page.evaluate(()=>({
        rest:document.documentElement.scrollWidth-innerWidth,
        end:document.getElementById('visit').getBoundingClientRect().bottom
      }));
      assert(bounds.rest<=0&&bounds.end<=height,JSON.stringify({width,height,bounds}));
    }
    console.log('Verified album at',new URL(url).protocol);
  }
  if(!offline){
    for(const [n,duration,t] of [[1,48,29.1],[7,12,4.51],[13,48,17.051],[41,48,34.61],[61,20,10.817],[68,48,5.119],[82,28,19.754]]){
      await page.goto(addresses.at(-1)+'#'+album[n-1].id);
      await page.locator('#film').click();
      await page.waitForSelector('video');
      await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
      const [w,h,seconds,seek]=await page.locator('video').evaluate(async (v,t)=>{
        v.pause();
        const done=new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));
        v.currentTime=t;await done;
        return [v.videoWidth,v.videoHeight,v.duration,v.currentTime];
      },t);
      assert.equal(w,1920);assert.equal(h,1080);
      assert(Math.abs(seconds-duration)<.024&&Math.abs(seek-t)<.03);
      console.log('Matching film for',album[n-1].id,seconds,'s, seek',seek);
    }
  }
  // Compare a small image of each actual viewport with its original print.
  // Exclude the bottom strip with the floating playback controls.
  await page.setViewportSize({width:840,height:560});
  const errors=[];
  for(const [i,href] of shots){
    const f=album[i];
    await page.goto(href);
    await page.waitForSelector('html[data-ready=true]',{timeout:15500});
    assert.equal(await page.locator('#stops button').evaluateAll(rows=>rows.findIndex(b=>b.getAttribute('aria-current')==='true')),f.stop);
    assert.match(await page.locator('#play').getAttribute('aria-label'),/^Play/);
    const screen=await page.screenshot({type:'png'});
    const art=fs.readFileSync(new URL('portraits/'+f.id+'.png',root));
    const error=await page.evaluate(async inputs=>{
      const canvas=document.createElement('canvas');canvas.width=96;canvas.height=64;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const read=async data=>{
        const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
        ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,96,64);
        return ctx.getImageData(0,0,96,55).data;
      };
      const a=await read(inputs[0]),b=await read(inputs[1]);
      let diff=0;
      for(let i=0;i<a.length;i++)diff+=Math.abs(a[i]-b[i]);
      return diff*4/(3*a.length);
    },[screen.toString('base64'),art.toString('base64')]);
    console.log(f.id,'mean change',error.toFixed(2));
    assert(error<3.5,f.id+' mismatch');
    errors.push(error);
    if(i===0||i===5||i===12){
      await page.keyboard.press('Space');
      await page.waitForTimeout(324);
      assert.match(await page.locator('#play').getAttribute('aria-label'),/^Pause/);
      await page.keyboard.press('Space');
      await page.keyboard.press('Home');
      await page.waitForTimeout(1121);
      assert.equal(await page.locator('#where').innerText(),'Lantern Post');
      const home=await page.screenshot();
      assert(!home.equals(screen));
    }
  }
  assert.deepEqual(issues,[]);
  console.log('Replayed',errors.length,'shots. Worst mean RGB difference',Math.max(...errors).toFixed(2),'/ 255');
}finally{await b.close()}
