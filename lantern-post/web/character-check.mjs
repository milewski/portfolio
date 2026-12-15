import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
const checks=[];
try{
 const page=await b.newPage({viewport:{width:1440,height:856}});
 page.on('pageerror',e=>errors.push(e.message.slice(0,227)));
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text().slice(0,270))});
 const wait=n=>page.waitForTimeout(n);
 const shot=async name=>page.screenshot({path:fileURLToPath(new URL('../studies/'+name+'.png',import.meta.url))});
 const base=process.env.LOCAL_URL??(process.argv.includes('--local')?'http://localhost:4788/':new URL('../lantern-post.html',import.meta.url).href);
 const open=async (v,t)=>{
   await page.goto(base+'?paused&view='+v+'&t='+t);
   await page.waitForSelector('html[data-ready=true]',{timeout:19000});
   await wait(131);
 };
 const move=async (x,y,r)=>{
   await page.mouse.move(x,y);await wait(153);
   const got=await page.locator('#tip').evaluate(el=>el.hidden?'':el.textContent);
   console.log(x,y,got,'expected',r);
   checks.push([x,y,got,r]);
 };
 const focus=async (x,y,label,duration=1384)=>{
   await page.mouse.dblclick(x,y);await wait(1127);
   await page.keyboard.press('Space');await wait(duration);await page.keyboard.press('Space');
   await wait(198);
   await shot('follow-'+label.toLowerCase());
   await move(719,428,label);
 };
 await open(0,5.108);
 await move(169,563,'T3 Code');await move(1204,465,'Snapmaker U1  ·  Choose a print');await move(393,716,'Docker');
 await move(356,528,'Rust · Ferris  ·  Click to fly');await move(1088,470,'Raspberry Pi');await move(277,557,'Unsloth');
 await move(277,562,'ZSA Moonlander');
 await page.mouse.dblclick(277,562);await wait(1100);
 assert.equal(await page.locator('#where').innerText(),'Moonlander');
 await shot('shortcut-keys');
 await open(4,10.549);
 await move(583,277,'Traefik');await move(745,597,'Docker');await move(759,460,'Docker');
 await focus(751,593,'Docker',1969);
 await open(2,4.38);
 await move(773,316,'GitHub');await move(842,342,'Ollama');await move(671,598,'PHP');await move(410,334,'Node.js');
 await focus(773,316,'GitHub',1400);
 // PHP now crosses ahead of the canoe. Pick Go at a clear part
 // of the independent flight rather than testing through the elephant.
 await page.goto(base+'?photo=10');
 await page.waitForSelector('html[data-ready=true]',{timeout:19000});
 await move(686,382,'Go');
 await open(2,18.58);await move(753,318,'RabbitMQ');
 await focus(753,318,'RabbitMQ',1181);
 await open(5,2.9);await move(1047,410,'PostgreSQL');
 await open(9,29.33);
 // The home row is covered by the paws at this frame. Pick through
 // neither of them, and check a visible cap on both outer number rows.
 await move(401,318,'Unsloth');await move(1025,329,'Unsloth');
 await move(340,224,'ZSA Moonlander');await move(1040,224,'ZSA Moonlander');
 await open(8,5.13);await move(707,361,'Composer');await move(719,428,'FrankenPHP');
 // The conductor, mount and medallion have independent pick IDs. A tap on
 // either performer should board the same travelling camera as shortcut 8.
 await open(0,5.108);
 await move(843,398,'FrankenPHP  ·  Click to follow');
 await move(870,362,'Composer  ·  Click to follow');
 await page.mouse.click(870,362);await wait(1154);
 assert.equal(await page.locator('#where').textContent(),'FrankenPHP');
 await move(719,428,'FrankenPHP');
 await page.keyboard.press('Home');await wait(1157);
 await page.mouse.click(843,398);await wait(1157);
 assert.equal(await page.locator('#where').textContent(),'FrankenPHP');
 await page.keyboard.press('Home');await wait(1157);
 await page.keyboard.press('8');await wait(1157);
 assert.equal(await page.locator('#where').textContent(),'FrankenPHP');
 await move(719,428,'FrankenPHP');
 await open(0,5.108);await page.mouse.dblclick(299,415);await wait(1187);
 await move(721,428,'GitHub');
 assert.equal(await page.locator('#where').textContent(),'Lantern Post');
 // Each embroidered or sculpted detail must remain pickable on the
 // moving rig. Exercise the short deep links, then resume the actual walk.
 await page.setViewportSize({width:1200,height:800});
 const portrait=async n=>{
   await page.goto(base+'?photo='+n);
   await page.waitForSelector('html[data-ready=true]',{timeout:24000});
   await wait(130);
   assert.match(await page.locator('#play').getAttribute('aria-label'),/^Play/);
 };
 await portrait(11);
 assert.equal(await page.locator('#where').textContent(),'GitHub & Ollama');
 await move(716,247,'GitHub');await move(444,247,'Ollama');
 await move(438,469,'Qwen');await move(711,565,'Hugging Face');
 await portrait(58);await move(600,400,'PyTorch');
 await portrait(59);await move(427,446,'Qwen');
 await portrait(60);await move(790,324,'GitHub');await move(308,364,'Ollama');
 await portrait(34);await move(687,489,'Hugging Face');
 await page.mouse.move(0,0);const close=await page.screenshot();
 await page.keyboard.press('Space');await wait(1497);
 assert.match(await page.locator('#play').getAttribute('aria-label'),/^Pause/);
 await page.keyboard.press('Space');await wait(180);
 assert.equal(await page.locator('#where').textContent(),'GitHub & Ollama');
 assert(!close.equals(await page.screenshot()));
 await shot('saddle-playing');
 await portrait(61);
 assert.equal(await page.locator('#where').textContent(),'PHP balloon concert');
 await move(599,156,'Laravel');await move(488,211,'Laravel Horizon');
 await move(699,209,'Filament');await move(474,323,'Laravel Telescope');await move(754,305,'Laravel Pulse');
 await move(650,521,'PHP');await move(539,658,'Laravel Nova');
 await portrait(13);
 assert.equal(await page.locator('#where').textContent(),'FrankenPHP');
 await move(632,149,'Composer');await move(545,421,'FrankenPHP');await move(528,623,'PHP 8');
 await portrait(18);await move(558,392,'FrankenPHP');
 await portrait(76);await move(642,433,'Raspberry Pi');
 await portrait(63);await move(617,287,'Composer');
 await portrait(64);await move(785,324,'Filament');
 await page.keyboard.press('Space');await wait(1601);await page.keyboard.press('Space');
 assert.equal(await page.locator('#where').textContent(),'PHP balloon concert');
 // The owl must be pickable from the overview with one click. The
 // post office cards have a different ID, even while following the bird.
 await portrait(69);
 assert.equal(await page.locator('#where').textContent(),'Post office');
 for(const [x,y] of [[566,257],[582,396],[574,533]])await move(x,y,'拉斐尔');
 await portrait(68);
 assert.equal(await page.locator('#where').textContent(),'Duolingo');
 await move(603,403,'Duolingo');
 await page.keyboard.press('Space');await wait(1560);await page.keyboard.press('Space');await wait(184);
 await move(600,400,'Duolingo');
 await portrait(70);await move(600,400,'Duolingo');
 await page.setViewportSize({width:1440,height:856});
 await open(0,5.108);
 await move(711,115,'Duolingo  ·  Click to follow');
 await page.mouse.click(711,115);await wait(1154);
 assert.equal(await page.locator('#where').textContent(),'Duolingo');
 await move(720,428,'Duolingo');
 await page.keyboard.press('Home');await wait(1160);
 assert.equal(await page.locator('#where').textContent(),'Lantern Post');
 await page.keyboard.press('y');await wait(1152);
 assert.equal(await page.locator('#where').textContent(),'Duolingo');
 await page.mouse.move(1,1);
 const before=await page.screenshot();
 await page.keyboard.press('Space');await wait(1478);await page.keyboard.press('Space');await wait(190);
 assert(!before.equals(await page.screenshot()));
 await move(720,428,'Duolingo');
 await page.setViewportSize({width:3440,height:1000});
 await open(29,5.119);await shot('wide-duo');await move(1720,500,'Duolingo');
 await page.setViewportSize({width:390,height:844});
 await open(29,31.33);await shot('narrow-duo');await move(195,422,'Duolingo');
 await page.setViewportSize({width:3440,height:1000});
 await open(24,29.076);await shot('wide-php');
 await page.setViewportSize({width:390,height:844});
 await open(24,29.076);await shot('narrow-php');
 // Keep both performers pickable on the moving camera. Composer is on
 // the bridge during the answer, so the correct hit moves to the left.
 await open(8,16.947);await shot('narrow-parade');await move(195,422,'FrankenPHP');
 await open(8,31.22);await shot('narrow-duet');await move(117,344,'Composer');await move(248,474,'FrankenPHP');
 await page.setViewportSize({width:1280,height:720});
 await open(8,16.947);await shot('laptop-parade');await move(640,173,'Composer');await move(640,360,'FrankenPHP');
 await page.setViewportSize({width:5120,height:1440});
 await open(8,16.947);await shot('wide-parade');await move(2560,346,'Composer');await move(2560,720,'FrankenPHP');
 await open(8,31.22);await shot('wide-duet');await move(2150,507,'Composer');await move(2883,896,'FrankenPHP');
 console.log('Incorrect picks',checks.filter(([x,y,m,n])=>m!==n));
 assert.deepEqual(errors,[]);
 assert.deepEqual(checks.filter(([x,y,m,n])=>m!==n),[]);
}finally{await b.close()}
