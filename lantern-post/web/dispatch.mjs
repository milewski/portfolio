import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errs=[];
try{
const page=await b.newPage({viewport:{width:912,height:542}});
page.on('pageerror',e=>{console.error(e.message);errs.push(e.message)});
await page.goto(new URL('../lantern-post.html',import.meta.url).href);
await page.waitForSelector('html[data-ready=true]');
await page.keyboard.press('6');
await page.waitForFunction(()=>document.getElementById('where').textContent==='Airmail');
const t=Date.now();
for(const a of [1.23,2.86,5.9,7.75,9.74,11.52,12.71,14.89]){
  await page.waitForTimeout(Math.max(1,t+1000*a-Date.now()));
  await page.screenshot({path:fileURLToPath(new URL('../studies/flight'+a+'.png',import.meta.url))});
  console.log(a);
}
if(errs.length)throw Error(errs);
}finally{await b.close()}
