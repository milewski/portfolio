import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
const page=await browser.newPage();
const problems=[];
page.on('pageerror',e=>{problems.push(e.message);console.error(e.message.slice(0,800))});
page.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,1450));if(m.type()==='error')problems.push(m.text())}});
const args=process.argv.slice(2),trial=args.includes('--trial');
for(const input of args.filter(s=>s!=='--trial')){
  const [name,settings='',width='1440',height='856']=input.split(':');
  await page.setViewportSize({width:+width,height:+height});
  await page.goto(new URL((trial?'../studies/working.html':'../lantern-post.html')+'?frame&'+settings,import.meta.url).href);
  await page.waitForSelector('html[data-ready=true]',{timeout:18000});
  if(problems.length)throw Error('Rendering errors');
  await page.waitForTimeout(143);
  await page.screenshot({path:fileURLToPath(new URL('../studies/'+name+'.png',import.meta.url))});
  console.log(name);
}
}finally{await browser.close()}
