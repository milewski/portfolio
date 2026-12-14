import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import {moments as paper,eventOrigin as start,krakenMoments,bugsMoments} from './incident-frames.js';
import {duration as length} from './incident-score.js';
import {inkDuration} from './ink-score.js';
import {swarmDuration} from './swarm-score.js';
const story=process.argv.find(p=>['cve','kraken','bugs'].includes(p))??'cve';
const [moments,eventOrigin,duration,album]={
  cve:[paper,start,length,'incident-stills/'],
  kraken:[krakenMoments,3.26,inkDuration,'kraken-stills/'],
  bugs:[bugsMoments,5.108,swarmDuration,'bugs-stills/']
}[story];
import assert from 'node:assert/strict';
import fs from 'node:fs';

const offline=process.argv.includes('--offline');
const base='http://localhost:4788/';
const edition=new URL('../',import.meta.url);
const local=path=>new URL(path,base);
const addresses=[new URL(album+'index.html',edition).href];
if(!offline){
  addresses.push(local(album).href);
  for(const extension of ['mp4','mp3']){
    const name='lantern-post-'+story+'.'+extension;
    const bytes=fs.readFileSync(new URL(name,edition));
    for(const [start,end] of [[0,301],[1891,2609],[bytes.length-256,bytes.length-1]]){
      const res=await fetch(local(name),{headers:{Range:'bytes='+start+'-'+end}});
      assert.equal(res.status,206);
      assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes.subarray(start,end+1));
    }
  }
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const page=await browser.newPage({viewport:{width:1440,height:870}});
  const log=[];
  page.on('pageerror',e=>log.push(e.message));
  page.on('console',m=>{if(m.type()==='error')log.push(m.text().slice(0,339))});
  page.on('request',r=>{if(![base,'file:','blob:','data:'].some(b=>r.url().startsWith(b)))log.push(r.url().slice(0,87))});
  const go=[];
  for(const url of addresses){
    await page.goto(url+'#'+moments[4].id);
    assert.equal(await page.locator('#name').innerText(),moments[4].title);
    const list=page.locator('#grid button');
    assert.equal(await list.count(),moments.length);
    for(const [index,m] of moments.entries()){
      await list.nth(index).click();const image=page.locator('#print');
      await image.evaluate(img=>img.decode());
      assert.deepEqual(await image.evaluate(img=>[img.naturalWidth,img.naturalHeight]),[3840,2160]);
      assert.equal(await page.locator('#name').innerText(),m.title);
      assert.equal(await page.locator('#save').getAttribute('href'),m.id+'.png');
      const href=await page.locator('#visit').evaluate(a=>a.href);
      const q=new URL(href).searchParams;
      assert.equal(+q.get('t'),eventOrigin);assert.equal(+q.get(story),m.time);assert.ok(q.has('paused'));
      if(url===addresses.at(-1))go.push(href);
    }
    await page.keyboard.press('Home');await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#name').innerText(),moments.at(-1).title);
    await list.nth(4).click();
    for(const [width,height] of [[320,610],[390,844],[768,1024],[1024,684],[1440,870],[3440,1440],[5120,1440]]){
      await page.setViewportSize({width,height});
      const bounds=await page.evaluate(()=>({
        right:document.documentElement.scrollWidth-innerWidth,
        bottom:document.getElementById('visit').getBoundingClientRect().bottom
      }));
      if([320,1440].includes(width))await page.screenshot({path:fileURLToPath(new URL('studies/new-gallery-'+story+'-'+width+'.png',edition))});
      assert(bounds.right<=0&&bounds.bottom<=height,JSON.stringify({width,bounds}));
    }
    await page.setViewportSize({width:1440,height:870});
  }
  for(const [i,url] of go.entries()){
    await page.goto(url);await page.waitForSelector('html[data-ready=true]');
    const s=await page.evaluate(()=>window.incidentStatus());
    assert.equal(s.origin,eventOrigin);assert.equal(s.age,moments[i].time);assert.equal(s.phase,'paused');
    if(i===4){
      await page.keyboard.press('Space');
      await page.waitForFunction(()=>window.incidentStatus().offset>0);
      await page.keyboard.press('Space');
    }
  }
  if(!offline){
    await page.goto(base+'lantern-post-'+story+'.mp4');
    await page.waitForSelector('video');
    const film=await page.locator('video').evaluate(async v=>{
      v.muted=true;await v.play();v.pause();v.currentTime=14.63;
      await new Promise(r=>v.addEventListener('seeked',r,{once:true}));
      return [v.duration,v.videoWidth,v.videoHeight,v.currentTime];
    });
    assert.ok(Math.abs(film[0]-duration)<.024&&film[1]===1920&&film[2]===1080&&Math.abs(film[3]-14.63)<.03);
    console.log('Browser film seek',film);
  }
  assert.deepEqual(log,[]);
  console.log('Verified',go.length,'4K frames, paused viewer links, resizing and keyboard navigation');
}finally{await browser.close()}
