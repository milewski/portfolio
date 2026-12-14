// Exercise the self-contained viewer or the loopback copy with normal controls enabled.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
try{
 const page=await b.newPage();
 page.on('pageerror',e=>{console.log(e.message.slice(0,185));errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,270))});
 for(const a of process.argv.slice(2)){
   const [name,view,time='5.12',width='1152',height='648']=a.split(':');
   await page.setViewportSize({width:+width,height:+height});
   await page.goto('http://localhost:4788/?paused&view='+view+'&t='+time);
   await page.waitForSelector('html[data-ready=true]',{timeout:12500});
   const active=await page.locator('#stops button').evaluateAll(buttons=>buttons.findIndex(n=>n.getAttribute('aria-current')==='true'));
   assert.equal(active,+view);
   await page.waitForTimeout(154);
   await page.screenshot({path:fileURLToPath(new URL('../studies/'+name+'.png',import.meta.url))});
   console.log(name,await page.locator('#where').innerText());
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
