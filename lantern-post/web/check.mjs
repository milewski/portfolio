import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
try{
const p=await browser.newPage({viewport:{width:1440,height:856}});
p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,450));if(m.type()==='error')errors.push(m.text())});
const save=async name=>{await p.screenshot({path:fileURLToPath(new URL('../studies/'+name+'.png',import.meta.url))});console.log(name)};
const wait=n=>p.waitForTimeout(n);
const open=async query=>{
  await p.goto((process.env.LOCAL_URL??(process.argv.includes('--local')?'http://localhost:4788/':new URL('../lantern-post.html',import.meta.url).href))+'?'+query);
  await p.waitForSelector('html[data-ready=true]',{timeout:11000});
};
await open(process.argv.slice(2).find(a=>!a.startsWith('--'))??'paused&t=5.108');
await wait(420);
console.log(await p.evaluate(()=>{let g=picture.getContext('webgl2'),d=g.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):'WebGL 2'}));
await save('live');
for(const [x,y,label] of [[299,415,'GitHub'],[1122,392,'Livewire'],[189,544,'LG UltraGear 38GN950'],[259,495,'Unsloth'],[356,528,'Rust · Ferris  ·  Click to fly'],[1088,470,'Raspberry Pi'],[1204,465,'Snapmaker U1  ·  Choose a print']]){
  await p.mouse.move(x,y);
  await wait(215);
  console.log(x,y,await p.locator('#tip').evaluate(t=>t.hidden?'':t.textContent),'expected',label);
  assert.equal(await p.locator('#tip').evaluate(t=>t.hidden?'':t.textContent),label);
  if(label==='GitHub')await save('hover');
}
if((await p.locator('#play').getAttribute('aria-label')).startsWith('Play'))await p.keyboard.press('Space');
await p.keyboard.press('d');
await wait(540);
const bench=await p.evaluate(async()=>{
  const list=[];const surface=document.getElementById('picture');
  await new Promise(done=>{
    function turn(t){surface.dispatchEvent(new PointerEvent('pointermove',{clientX:300+Math.cos(list.length*.072)*20,clientY:415+Math.sin(list.length*.072)*20}));list.push(t);if(list.length>=100)done();else requestAnimationFrame(turn)}
    requestAnimationFrame(turn);
  });
  let times=list.slice(1).map((t,i)=>t-list[i]).sort((a,b)=>a-b);
  return {fps:99000/(list[99]-list[0]),p50:times[49],p95:times[94],stats:document.getElementById('developer').innerText.slice(0,190)};
});
console.log(bench);
await save('inspector');
await p.keyboard.press('f');await wait(326);
assert(await p.locator('#wire').isChecked());await save('wire');
await p.keyboard.press('f');await p.keyboard.press('d');await p.mouse.move(29,40);
await p.locator('#scene').click();await wait(97);await save('select');
await p.locator('#stops button').nth(1).click();
for(const i of [1,2,3,4,5,6,7,8,9,0]){
 if(i!==1)await p.keyboard.press(String(i));
 await wait(1170);
 assert.equal(await p.locator('#stops [aria-current=true] kbd').textContent(),String(i));
 await save('stop'+i);
}
await p.keyboard.press('l');await wait(1407);await save('lamplight');
await p.locator('#play').click();
assert.match(await p.locator('#play').getAttribute('aria-label'),/Play/);
await p.mouse.move(751,420);
await p.mouse.down();await p.mouse.move(585,450,{steps:14});await p.mouse.up();await wait(400);
await save('turn');await p.keyboard.press('0');await wait(1050);
await p.mouse.dblclick(292,420);await wait(1180);await save('focus');
await p.setViewportSize({width:393,height:852});
await open('');await wait(216);await save('pocket');
for(const width of [320,375,393,431,768,1024,1920]){
 await p.setViewportSize({width,height:width<600?844:754});
 const a=await p.locator('#dock').boundingBox();console.log(width,a);
 assert(a.x>=0&&a.x+a.width<=width);
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
