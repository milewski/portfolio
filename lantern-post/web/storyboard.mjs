// Contact sheets use the same frame API as the finished films.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

export async function storyboard(poses,prefix){
  const root=new URL('../',import.meta.url);
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage({viewport:{width:528,height:297}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const src=process.argv.includes('--trial')?'studies/working.html':'lantern-post.html';
    await page.goto(new URL(src+'?frame&ratio=1.4',root).href);
    await page.waitForSelector('html[data-ready=true]');
    const sheet=await page.evaluate(items=>{
      const canvas=document.createElement('canvas'),view=document.querySelector('#picture');
      canvas.width=1280;canvas.height=Math.ceil(items.length/5)*144;
      const c=canvas.getContext('2d');c.imageSmoothingQuality='high';
      for(const [i,pose] of items.entries()){
        window.renderTime(...pose);
        const x=i%5*256,y=Math.floor(i/5)*144;
        c.drawImage(view,x,y,256,144);
        c.fillStyle='#182536';c.fillRect(x,y,38,14);c.fillStyle='#f2eee4';c.fillText(pose[0].toFixed(2),x+2,y+11);
      }
      return canvas.toDataURL('image/jpeg',.93).split(',')[1];
    },poses);
    assert.deepEqual(errors,[]);
    const dir=new URL('studies/balloon-proofs/',root);
    fs.mkdirSync(dir,{recursive:true});
    const id=process.argv.find(p=>p.startsWith('edition='))?.slice(8)||'final';
    assert(/^[a-z0-9-]+$/i.test(id));
    fs.writeFileSync(new URL(prefix+id+'.jpg',dir),Buffer.from(sheet,'base64'));
  }finally{await browser.close()}
}
