// The desk is also a transparent illustration. Check the entire sweep
// for clipped elbows and ears, irregular timing and a jump at the join.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const run=(cmd,...args)=>execFileSync(cmd,['-v','error',...args],{windowsHide:true,maxBuffer:16*1024*1024});
const stills=['','-puzzled','-warning','-angry'].map(s=>[s+'.png',2160,1800,1]);
for(const [suffix,w,h,n] of [...stills,['.webp',480,400,192],['-loop.webp',960,800,192]]){
  const file=fileURLToPath(new URL('../unsloth'+suffix,import.meta.url));
  const {frames,streams:[stream]}=JSON.parse(run('ffprobe','-show_entries',
    'stream=width,height:frame=pts_time,duration_time','-of','json',file));
  assert.deepEqual([stream.width,stream.height,frames.length],[w,h,n],suffix);
  if(n>1){
    const bytes=readFileSync(file),p=bytes.indexOf('ANIM');
    assert(p>0&&bytes.readUInt16LE(p+12)===0);
    for(const [i,f] of frames.entries()){
      assert(Math.abs(Number(f.pts_time)-i/30)<.0011&&Math.abs(Number(f.duration_time)-1/30)<.0011);
    }
  }
  const alpha=run('ffmpeg','-xerror','-i',file,'-vf','alphaextract,scale=240:200:flags=area',
    '-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','pipe:1');
  const stride=240*200,changes=[];
  assert.equal(alpha.length,stride*n);
  let margin=200;
  for(let f=0;f<n;f++){
    let total=0,change=0;
    for(let i=0;i<stride;i++){
      const a=alpha[f*stride+i];
      change+=Math.abs(a-alpha[((f+n-1)%n)*stride+i]);
      if(a<90)continue;
      ++total;
      const x=i%240,y=Math.floor(i/240);
      margin=Math.min(margin,x,239-x,y,199-y);
    }
    assert(total/stride>.18&&margin>=3,suffix+' empty or cropped at '+f);
    changes.push(change/stride);
  }
  if(n>1){
    assert(changes[0]<1+2*Math.max(changes[1],changes.at(-1)),suffix+' pops on repeat');
    assert(changes.every(x=>x>0),suffix+' stuck pose');
  }
  console.log('unsloth'+suffix,n,'frames, minimum margin at 240 px',margin);
}
