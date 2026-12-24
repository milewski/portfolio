// Sample specific character or environment poses without recreating the entire world between frames.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const [name,sz,poses]=process.argv.slice(2),times=JSON.parse(poses),params=process.env.QUAY_TOUR?'t=0&build':'t=0';
const source=process.env.QUAY_DRAFT?'../studies/working.html':'../lantern-post.html';
const [width,height,scale]=sz.split('x').map(Number);
try{
  const p=await browser.newPage({viewport:{width,height}});
  const issues=[];
  p.on('pageerror',e=>(console.error(e),issues.push(e.message)));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,780))});
  await p.goto(new URL(source+'?frame&ratio='+scale+'&'+params,import.meta.url).href);
  await p.waitForSelector('html[data-ready=true]',{timeout:12000});

  const dir=fileURLToPath(new URL('../studies/',import.meta.url));
  for(const [index,moment] of times.entries()){
    const png=await p.evaluate(([start,pose,t=-1,swarm=-1,dusk=0,kraken=-1])=>{
      window.renderTime(start,dusk,pose,t,swarm,kraken);
      return document.querySelector('#picture').toDataURL('image/png').split(',')[1];
    },moment);
    if(issues.length)throw Error(issues.join('\n'));
    fs.writeFileSync(dir+name+index+'.png',Buffer.from(png,'base64'));
  }
  console.log(name,times.length,'frames',width,height);
}finally{await browser.close()}
