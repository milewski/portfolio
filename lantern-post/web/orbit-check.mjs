// Replay real gestures and sample the viewer's shader inputs on each frame.
// Keep instrumentation out of the standalone page.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const has=k=>process.argv.includes('--'+k);
const base=has('local')?'http://localhost:4788/':new URL(has('trial')?'../studies/working.html':'../lantern-post.html',import.meta.url).href;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
const errors=[];
let frames=0;
try{
  const page=await browser.newPage({viewport:{width:1200,height:544},hasTouch:true,reducedMotion:'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype,keys=new WeakMap(),pose={};
    const get=gl.getUniformLocation,v3=gl.uniform3f,f1=gl.uniform1f;
    gl.getUniformLocation=function(program,name){
      const loc=get.call(this,program,name);
      if(loc&&['cameraPosition','direction','focus'].includes(name))keys.set(loc,name);
      return loc;
    };
    gl.uniform3f=function(loc,x,y,z){
      if(keys.has(loc))pose[keys.get(loc)]=[x,y,z];
      v3.call(this,loc,x,y,z);
    };
    gl.uniform1f=function(loc,v){
      if(keys.has(loc))pose[keys.get(loc)]=v;
      f1.call(this,loc,v);
    };
    const shots=window.shots=[];
    function sample(){
      if(document.documentElement.dataset.ready){
        const {cameraPosition:eye,direction:d,focus:r}=pose;
        const aim=eye.map((x,i)=>x+r*d[i]);
        shots.push({z:eye[2],aim,r,tilt:Math.asin(-d[2])*180/Math.PI,yaw:Math.atan2(-d[0],d[1])});
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  async function read(tag,n=38){
    const shots=await page.evaluate(async n=>{
      while(n--)await new Promise(requestAnimationFrame);
      return window.shots.splice(0);
    },n);
    assert(shots.length>0,tag);
    frames+=shots.length;
    for(const shot of shots){
      assert(shot.z>=.44999&&shot.aim[2]>=-1e-5&&shot.tilt>3.47,tag+' '+JSON.stringify(shot));
    }
    return {last:shots.at(-1),shots};
  }
  async function open(query=''){
    await page.goto(base+'?paused&ratio=.9&t=5.12&seed=1&'+query);
    await page.waitForSelector('html[data-ready=true]',{timeout:20000});
    return (await read('open '+query,3)).last;
  }
  const drag=async(button,x,y,x2,y2,steps=12)=>{
    await page.mouse.move(x,y);await page.mouse.down({button});
    await page.mouse.move(x2,y2,{steps});await page.mouse.up({button});
  };

  // Reproduction: first move the point of interest below the river, then
  // lower the camera. Repeated downward pans must not drift into the trees.
  const home=await open();
  assert(Math.abs(home.tilt-22.46)<.01&&Math.abs(home.r-33.5)<.01);
  await drag('right',575,457,575,58);
  await drag('left',575,386,575,131);
  const {last:edge}=await read('pan then tilt');
  assert(edge.aim[1]<home.aim[1]-4&&edge.tilt>=17.99&&Math.abs(edge.r-home.r)<.001);
  await page.keyboard.down('Shift');await drag('left',575,457,575,58);await page.keyboard.up('Shift');
  const {last:again}=await read('pan against limit');
  assert(Math.abs(edge.aim[1]-again.aim[1])<.02&&again.aim[1]>-15.2,'bounded backward pan '+JSON.stringify([edge,again]));
  await drag('left',1134,228,65,228,38);
  const {shots}=await read('full turn');
  let turn=0,prev=again.yaw;
  for(const {yaw} of shots){
    turn+=Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev));prev=yaw;
  }
  assert(Math.abs(turn)>2*Math.PI,'horizontal turn stopped at '+turn);
  await drag('right',570,79,570,201);
  assert((await read('release')).last.aim[1]>again.aim[1]+1,'reversing a drag must release the shore limit');
  await page.keyboard.press('Home');
  await page.waitForTimeout(1080);
  assert(Math.abs((await read('home',3)).last.tilt-home.tilt)<.01);

  // Old deep links, close water-level inspection and off-centre wheel zoom.
  const near=await open('y=-6&z=-12&tilt=-60&distance=.82');
  assert(near.z<.46&&near.tilt<4&&Math.abs(near.r-.82)<.001);
  await page.setViewportSize({width:1664,height:468});
  await page.mouse.move(780,394);await page.mouse.wheel(0,1460);
  assert((await read('wheel out')).last.r>near.r*2);
  await page.mouse.wheel(0,-1460);await read('wheel in');
  const koi=await open('view=25');
  assert(Math.abs(koi.tilt-23.68)<.02&&Math.abs(koi.aim[2]-.526)<.001);
  await page.mouse.dblclick(832,305);await page.waitForTimeout(1075);
  await read('focus at the water',4);
  await drag('left',777,388,777,80);
  assert((await read('shallow close-up')).last.tilt<4);

  await page.evaluate(()=>window.renderTime(5.12,null,[0,0,-9,54,176,-85]));
  const far=(await read('wide replay',4)).last;
  assert(Math.abs(far.r-38)<.001&&far.tilt>=17.99&&far.aim[2]<.001);
  await drag('left',798,80,798,361);
  assert((await read('overhead')).last.tilt>89);

  // A pan over water has a non-zero backwards component in either
  // direction even after hitting the floor. Also test the old sky escape.
  await open('x=0&y=-5&z=0&distance=4&tilt=15');
  await drag('right',770,325,770,185);
  const wet=(await read('water pan')).last;
  assert(wet.aim[1]<-5.5&&wet.aim[2]<.001);
  await drag('right',770,185,770,325);
  assert((await read('water reverse')).last.aim[1]>wet.aim[1]+.5);
  await page.mouse.move(1390,56);
  for(let i=0;i<5;i++)await page.mouse.wheel(0,1393);
  const distant=(await read('off-centre wheel out',58)).last;
  assert(distant.r<=38.001&&Math.abs(distant.aim[0])<9&&distant.aim[2]<9,JSON.stringify(distant));

  // On a phone, pan with two fingers, pinch, then tilt with one finger.
  await page.setViewportSize({width:420,height:814});await open();
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,coords)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({x,y,id}))});
  async function gesture(points){
    await touch('touchStart',points(0));
    for(let i=1;i<=12;i++)await touch('touchMove',points(i/12));
    await touch('touchEnd',[]);
  }
  await gesture(t=>[[120,650-480*t],[300,650-480*t]]);
  assert((await read('two-finger pan')).last.aim[1]<home.aim[1]-3);
  await gesture(t=>[[205,620-480*t]]);
  await read('touch tilt');
  await gesture(t=>[[168-137*t,433],[252+137*t,433]]);
  assert((await read('pinch')).last.r<home.r*.5);
  assert.deepEqual(errors,[]);
  console.log('Orbit checked',frames,'frames. Wide tilt',edge.tilt.toFixed(2),'degrees, horizontal turn',
    (Math.abs(turn)*180/Math.PI).toFixed(2),'degrees, minimum camera height',near.z.toFixed(3));
}finally{await browser.close()}
