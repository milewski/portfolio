// Exercise the study album independently of the 3D renderer.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {chooseBook} from './study-books.js';
const {folder,book:studyBook,view,proof}=chooseBook(process.argv);
const base=folder+'/';
const root=new URL('../'+base,import.meta.url);
const local='http://localhost:4788/'+base;
const urls=[root.href+'index.html'];
const paths=studyBook.flatMap(g=>g.images.map(i=>i.path));
assert.equal(new Set(paths).size,paths.length);
assert.deepEqual(JSON.parse(fs.readFileSync(new URL('files.json',root),'utf8')),paths);
if(process.argv.includes('--local')){
  urls.push(local);
  assert.equal((await fetch(local.slice(0,-1),{redirect:'manual'})).status,308);
  for(const name of ['index.html',...paths]){
    const remote=await fetch(new URL(name,local));
    assert.equal(remote.status,200,name);
    assert(fs.readFileSync(new URL(name,root)).equals(Buffer.from(await remote.arrayBuffer())),name);
  }
  assert.equal((await fetch(local+'files.json')).status,404);
  console.log('Local album and all',paths.length,'originals match their source bytes.');
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try{
  const p=await browser.newPage();
  p.on('pageerror',e=>errors.push(e.message.slice(0,200)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
  p.on('request',r=>{if(!r.url().startsWith(local)&&!r.url().startsWith(root.href)&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,128))});
  const snap=async name=>{
    await p.locator('#gallery img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
    await p.screenshot({path:fileURLToPath(new URL('../studies/'+base.slice(0,-1)+'-'+name+'.png',import.meta.url))});
  };
  const verify=async (section,i)=>{
    const image=studyBook[section].images[i];
    await p.waitForFunction(path=>document.querySelector('#print').src.endsWith(path),image.path,{timeout:3000});
    await p.locator('#print').evaluate(el=>el.decode());
    assert.equal(await p.locator('#subject').innerText(),image.label);
    assert.equal(await p.locator('#gallery [aria-current]').innerText(),image.label);
    const info=await p.evaluate(()=>{
      const bounds=id=>document.querySelector(id).getBoundingClientRect();
      const shown=['#print','#prev','#next','#save','#ride'].every(sel=>{
        const {x,y,bottom,right,width,height}=bounds(sel);
        return x>=-1&&y>=-1&&bottom<=innerHeight+1&&right<=innerWidth+1&&width>10&&height>10;
      });
      return {shown,overflow:document.documentElement.scrollWidth-innerWidth,src:document.querySelector('#save').href};
    });
    assert.equal(info.shown,true,image.path);assert.equal(info.overflow,0);
    assert(info.src.endsWith(image.path));
    const frame=image.source.match(/^portraits\/(\d+)-/);
    const link=await p.locator('#ride').getAttribute('href');
    assert.equal(link,'../lantern-post.html?'+(frame?'photo='+Number(frame[1]):view));
  };
  for(const url of urls){
    await p.setViewportSize({width:1330,height:812});
    await p.goto(url);
    await verify(0,0);
    await snap('first');
    await p.keyboard.press('ArrowLeft');await verify(0,studyBook[0].images.length-1);
    await p.locator('#next').click();await verify(0,0);
    for(const [i,chapter] of studyBook.entries()){
      await p.locator('#chapters a').nth(i).click();
      await verify(i,0);
      await p.keyboard.press('End');await verify(i,chapter.images.length-1);
      await p.keyboard.press('Home');await verify(i,0);
    }
    await p.locator('#tone').click();
    assert.equal(await p.locator('#tone').getAttribute('aria-pressed'),'true');
    await p.goto(url+'#frames/79');
    await verify(studyBook.findIndex(g=>g.id==='frames'),78);await snap(proof);
    for(const [width,height] of [[320,620],[390,844],[568,320],[844,390],[744,670],[1920,820],[3440,1440],[5120,1440]]){
      await p.setViewportSize({width,height});
      for(const i of [3,4,5,6]){
        await p.goto(url+'#finals/'+(i+1));
        await verify(0,i);
      }
      await p.goto(url+'#wide/7');await verify(4,6);
      await p.goto(url+'#finals/3');await verify(0,2);
      await p.waitForTimeout(132);
      if(width<750)await snap(width);
    }
    console.log('All seven sections, direct links and screen widths passed',url.startsWith('file')?'offline':'on localhost');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
