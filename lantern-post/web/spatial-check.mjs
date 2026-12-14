// Measure a point source after Web Audio has rendered it to two channels.
// Taps are confined to this test. No microphones or sound devices are required.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const option=k=>process.argv.includes('--'+k);
const base=option('local')?'http://localhost:4788/':new URL(option('trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
try{
  const issues=[];
  const p=await browser.newPage({viewport:{width:1200,height:720},reducedMotion:'no-preference'});
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))});
  await p.addInitScript(()=>{
    const wire=AudioNode.prototype.connect;
    const channels=[],points=new Set(),buf=new Float32Array(4096);
    let master;
    function monitor(node){
      const m=node.context.createAnalyser();
      m.fftSize=buf.length;wire.call(node,m);
      return m;
    }
    function rms(m){
      m.getFloatTimeDomainData(buf);
      return Math.sqrt(buf.reduce((v,q)=>v+q*q,0)/buf.length);
    }
    AudioNode.prototype.connect=function(...args){
      if(args[0] instanceof DynamicsCompressorNode)master=this;
      if(args[0]===master&&this instanceof GainNode)channels.push(monitor(this));
      if(this instanceof PannerNode)points.add(this);
      return wire.apply(this,args);
    };
    window.soloTap=async(x,y,z)=>{
      const node=[...points].findLast(n=>Math.hypot(n.positionX.value-x,n.positionY.value-y,n.positionZ.value-z)<.025);
      if(!node)throw Error('Missing spatializer at '+[x,y,z]);
      const split=node.context.createChannelSplitter(2),ears=[0,1].map(i=>{
        const meter=node.context.createAnalyser();meter.fftSize=buf.length;
        split.connect(meter,i);return meter;
      });
      wire.call(node,split);
      await new Promise(r=>setTimeout(r,120));
      const samples=[];
      for(let i=0;i<8;i++){
        samples.push(ears.map(rms));
        await new Promise(r=>setTimeout(r,37));
      }
      node.disconnect(split);split.disconnect();
      const avg=i=>samples.reduce((sum,s)=>sum+s[i],0)/samples.length;
      return [avg(0),avg(1)];
    };
    window.stemLevels=()=>channels.map(rms);
  });
  const key=k=>p.keyboard.press(k),click=id=>p.locator('#'+id).click({timeout:2800});
  const wait=fn=>p.waitForFunction(fn,null,{timeout:5900});
  const show=()=>p.evaluate(()=>soundStatus());
  const set=async(k,v)=>p.locator('[data-bus='+k+']').evaluate((el,n)=>{el.valueAsNumber=n;el.dispatchEvent(new Event('input',{bubbles:true}))},v);
  const open=async query=>{
    await p.goto(base+'?'+query);
    await p.waitForSelector('html[data-ready=true]',{timeout:14500});
    await click('sound');
    await wait(()=>soundStatus().ready&&soundStatus().rms>.003);
  };
  async function falls(){
    await p.waitForTimeout(335);
    const {stage,loops}=await show(),source=stage.emitters.find(s=>s.at==='falls');
    const [l,r]=await p.evaluate(pos=>soloTap(...pos),source.xyz);
    const info={l,r,v:Math.hypot(l,r),pan:source.pan,model:source.model,level:loops.find(e=>e[0]==='falls')[1],cut:source.cut};
    console.log('Waterfall',info.model,'pan',info.pan.toFixed(3),'channels',l.toFixed(5),r.toFixed(5),'gain',info.level.toFixed(4),'cutoff',Math.round(source.cut));
    assert(stage.emitters.filter(g=>g.model==='HRTF').length<=stage.budget);
    return info;
  }
  await open('ambience');
  const home=await falls();
  // Navigate by the named stop so adding camera angles never changes the source.
  await click('scene');await p.locator('#stops button').filter({hasText:'Waterfall'}).click();
  await p.waitForTimeout(1361);
  const near=await falls();
  assert.equal(await p.locator('#where').innerText(),'Waterfall');
  assert.equal(near.model,'HRTF');assert(near.cut>home.cut);
  assert(near.v>home.v*2.3);
  // Zoom on the same fixed emitter so a moving courier cannot leave the
  // cursor pointing at a more distant surface between the two measurements.
  await p.mouse.move(600,349);await p.mouse.wheel(0,-751);
  await p.waitForTimeout(712);
  const close=await falls();
  const zoomed=await show();
  console.log('Listener range after zoom',zoomed.stage.listener.range);
  assert(zoomed.stage.listener.range<5&&close.level>near.level*1.15&&close.cut>near.cut);
  assert(zoomed.rms>.001&&zoomed.rms<.36);
  const exposed='&y=8.49&z=2.933&distance=3.25&yaw=0&tilt=10';
  await open('ambience&x=3.21'+exposed);
  const left=await falls();
  await open('ambience&x=-1.39'+exposed);
  const right=await falls();
  assert(left.l>left.r*1.065&&right.r>right.l*1.065,'Stereo image does not agree with the camera');
  await key('n');await click('binaural');
  await wait(()=>soundStatus().stage.emitters.every(x=>x.model==='equalpower'));
  await click('binaural');await wait(()=>soundStatus().stage.emitters.some(x=>x.model==='HRTF'));
  await set('water',0);await p.waitForTimeout(547);
  const quiet=await p.evaluate(()=>stemLevels());
  assert(quiet[0]<.00003&&quiet[1]>.001&&quiet.slice(2).every(x=>x<.00003));
  await set('water',83);await key('Escape');
  await open('view=28&t=.151');
  await wait(()=>soundStatus().recent.some(s=>s.from?.startsWith('pearl')));
  const beads=(await show()).recent.filter(s=>s.from?.startsWith('pearl'));
  assert(beads.every(b=>b.label===b.from&&Math.abs(b.xyz[2]+.115)<.003),'Bubble leak position lost');
  console.log('Lost cargo',beads.map(f=>[f.label,...f.xyz.map(x=>+x.toFixed(3))]));
  await open('view=25&t=.08');
  await wait(()=>soundStatus().recent.some(f=>f.label==='leap0'));
  await p.waitForTimeout(171);
  const flight=await show();
  const launch=flight.recent.find(f=>f.label==='leap0');
  const splash=flight.stage.emitters.find(g=>g.at==='koi0');
  assert.deepEqual(splash?.xyz,launch.xyz,'The splash should stay at the waterline as the fish jumps');
  await wait(()=>soundStatus().recent.some(f=>f.label==='plunge0'));
  const pair=(await show()).recent.filter(f=>f.from==='koi0');
  assert.equal(pair[0].label,'leap0');assert.equal(pair[1].label,'plunge0');
  assert(pair[0].xyz[0]>pair[1].xyz[0]+1);
  console.log('Koi',pair.slice(0,2).map(f=>[f.label,...f.xyz.map(x=>+x.toFixed(3))]));
  await open('view=22&t=5');
  await wait(()=>soundStatus().recent.some(f=>f.label.startsWith('llamaBoard')));
  await wait(()=>soundStatus().recent.some(f=>f.label.startsWith('llamaStone')));
  await key('n');await set('steps',0);await p.waitForTimeout(487);
  assert((await p.evaluate(()=>stemLevels()))[2]<.00003);
  await set('steps',90);await key('Escape');
  // The green elephant’s trumpet follows its moving
  // head while the four feet sound at the height of the bridge.
  await open('view=8&t=5.23');
  await wait(()=>soundStatus().recent.some(f=>f.label==='marchCall'));
  const crossing=(await show()).recent;
  const call=crossing.find(f=>f.label==='marchCall');
  const foot=crossing.filter(f=>/^march[0-3]$/.test(f.from)).at(-1);
  assert.equal(call.from,'trunk');
  assert(foot?.label.startsWith('marchBoard')&&call.xyz[2]>foot.xyz[2]+.55,'Trumpet and sole must be separate sources');
  console.log('Parade',call.label,call.xyz,'above',foot.label,foot.xyz);
  await open('view=8&t=29.8');
  await wait(()=>soundStatus().recent.some(f=>f.label==='marchEcho'));
  const answer=(await show()).recent;
  assert(answer.some(f=>f.from==='organ')&&!answer.some(f=>/^march[0-3]$/.test(f.from)),'Organ response while standing');
  await open('view=24&t=19.6');
  await wait(()=>soundStatus().recent.some(f=>f.label.startsWith('phpBoard')));
  const lead=(await show()).recent.filter(f=>f.label.startsWith('phpBoard')).at(-1);
  console.log('Foot contact',lead.label,lead.xyz.map(v=>+v.toFixed(3)),lead.value.toFixed(3));
  assert(lead.value>.065);
  const mic=(await show()).stage.listener.mic;
  await p.waitForTimeout(611);
  const follow=(await show()).stage.listener;
  assert(Math.hypot(...mic.map((x,i)=>x-follow.mic[i]))>.17,'Listener must follow the courier camera');
  // The crossing pauses at 22 seconds while Composer walks to the organ.
  // During lift-off we should hear silk and rigging, with no phantom steps.
  await open('view=24&t=22.75');
  await wait(()=>soundStatus().recent.some(f=>f.label==='shackle'));
  await wait(()=>soundStatus().recent.some(f=>f.from==='organ'));
  await wait(()=>soundStatus().recent.some(f=>f.label==='taffeta'));
  const lifted=(await show()).recent;
  assert(!lifted.some(f=>/^(?:php|march)(Board|Stone)/.test(f.label)));
  console.log('Lift-off',lifted.filter(f=>['organ','rigging','balloon'].includes(f.from)).map(f=>f.label));
  await open('view=24&t=29.9');
  await wait(()=>soundStatus().recent.some(f=>f.from==='nova'&&f.label==='flick0'));
  async function walkBack(near){
    const gain=near.loops.find(row=>row[0]==='falls')[1];
    await key('Home');
    await wait(()=>soundStatus().loops.some(a=>a[0]==='falls'&&a[1]<.105));
    const far=(await show()).loops.find(row=>row[0]==='falls')[1];
    console.log(near.stage.headphones?'Small mixer':'Stereo','waterfall gain',gain.toFixed(3),'to',far.toFixed(3));
    assert(gain>far*2.5);
  }
  // Smaller devices reserve fewer native convolutions for nearby sources.
  await p.addInitScript(()=>Object.defineProperty(navigator,'hardwareConcurrency',{value:4}));
  await open('view=26');
  const limited=await show();
  assert.equal(limited.stage.budget,7);
  assert(limited.stage.emitters.filter(x=>x.model==='HRTF').length<=7);
  assert(limited.stage.emitters.some(x=>x.at==='falls'&&x.model==='HRTF'));
  await walkBack(limited);
  // Exercise a Web Audio implementation with stereo panning only.
  await p.addInitScript(()=>Object.defineProperty(AudioContext.prototype,'createPanner',{value:undefined}));
  await open('view=26');
  const stereo=await show();
  assert(!stereo.stage.supported&&!stereo.stage.headphones);
  await walkBack(stereo);
  await key('n');
  assert(await p.locator('#binaural').isDisabled());
  assert(!(await p.locator('#binaural').isChecked()));
  assert.deepEqual(issues,[]);
  console.log('Position, direction, close detail, faders, wood, stone, splashes, zoom and stereo fallback passed.');
}finally{await browser.close()}
