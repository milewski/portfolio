// Sample several event poses without recreating the entire world between frames.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const [name,sz,params,...times]=process.argv.slice(2);
const [width,height,scale]=sz.split('x').map(Number);
try{
  const p=await browser.newPage({viewport:{width,height}});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,780))});
  await p.goto(new URL('../lantern-post.html?frame&ratio='+scale+'&'+params,import.meta.url).href);
  await p.waitForSelector('html[data-ready=true]',{timeout:12000});
  const base=Number(new URLSearchParams(params).get('t')||47.108);
  const dir=fileURLToPath(new URL('../studies/',import.meta.url));
  for(const [index,moment] of times.entries()){
    const png=await p.evaluate(([start,t])=>{
      window.renderTime(start,null,null,t);
      return document.querySelector('#picture').toDataURL('image/png').split(',')[1];
    },[base,Number(moment)]);
    if(issues.length)throw Error(issues.join('\n'));
    fs.writeFileSync(dir+name+index+'.png',Buffer.from(png,'base64'));
  }
  console.log(name,times.length,'frames',width,height);
}finally{await browser.close()}
