// Exercise hosted files through a request interceptor. No sockets, remote
// requests, server process or cache from the standalone edition.
import {chromium} from 'playwright';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {resolve,join,extname} from 'node:path';
const folder=resolve(process.argv[2]||'studies/site');
const analytics=process.argv.includes('--pages');
const container='https://www.googletagmanager.com/gtm.js?id=GTM-T7CC385R';
const portfolio='https://github.com/milewski/portfolio';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[],loads=new Map();
try{
  let interrupted='',tagLoads=0;
  const page=await browser.newPage({viewport:{width:1320,height:783},reducedMotion:'no-preference'});
  await page.context().route(portfolio,route=>route.fulfill({contentType:'text/html',body:'<title>Portfolio</title>'}));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,400))});
  const root='https://lantern.invalid';
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(analytics&&url.href===container){
      tagLoads++;
      return route.fulfill({contentType:'text/javascript',body:''});
    }
    assert.equal(url.origin,root);
    const key=url.pathname==='/'?'index.html':url.pathname.slice(1);
    assert.match(key,/^(?:parcel\/)?[a-z0-9_.-]+$/);
    const file=join(folder,key);
    assert.ok(existsSync(file),key);
    const mime={'.js':'text/javascript','.html':'text/html','.webp':'image/webp','.bin':'application/octet-stream'}[extname(key)];
    let count=loads.get(key)||0;loads.set(key,count+1);
    if(key.endsWith('.bin')&&!interrupted){interrupted=key;return route.abort('failed')}
    await route.fulfill({status:200,contentType:mime,body:readFileSync(file)});
  });
  await page.goto(root+'/?view=10&calm&paused&ratio=1&quiet');
  await page.waitForFunction(()=>document.documentElement.dataset.ready,null,{timeout:50000})
    .catch(async e=>{throw Error(e.message+' '+await page.locator('#loading').innerText()+' '+errors.join(','))});
  const at=await page.locator('#loadProgress').evaluate(o=>[o.max,o.value]);
  assert.equal(at[1],at[0]);
  assert.equal(await page.locator('#loading').isHidden(),true);
  assert.equal(loads.get(interrupted),2);
  assert.equal(await page.title(),'Rafael Milewski Techstack');
  assert.equal(tagLoads,analytics?1:0);
  if(analytics){
    const initialized=await page.evaluate(()=>typeof window.gtag==='function'&&
      window.dataLayer.some(entry=>entry.event==='gtm.js'&&Number.isFinite(entry['gtm.start'])));
    assert.ok(initialized,'The Tag Manager startup event was missing');
  }
  const repo=page.getByRole('link',{name:'Portfolio on GitHub'});
  assert.equal(await repo.getAttribute('href'),portfolio);
  const [tab]=await Promise.all([page.waitForEvent('popup'),repo.click()]);
  await tab.waitForURL(portfolio);
  await tab.close();
  await page.keyboard.press('Home');
  await page.waitForFunction(()=>document.getElementById('where').textContent==='Village');
  if(errors[0]==='Failed to load resource: net::ERR_FAILED')errors.shift();
  assert.deepEqual(errors,[]);
  console.log('Hosted build drew Ferris.',loads.size,'resources for first paint.',at);
  if(process.argv.includes('--proof'))await page.screenshot({path:'studies/encore-proofs/hosted.png'});
  await page.goto(root+'/?realm&calm&paused&ratio=1');
  await page.waitForFunction(()=>window.droneStatus?.().realm,null,{timeout:50000});
  await page.waitForTimeout(900);
  console.log('City loaded',JSON.stringify(await page.evaluate(()=>droneStatus().realm)).slice(0,98));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
