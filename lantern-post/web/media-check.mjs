// Inspect each published frame and the decoded stereo sound, including
// the few frames either side of fast turns that a contact sheet can miss.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {duration} from './incident-score.js';
import {swarmDuration} from './swarm-score.js';
import {inkDuration} from './ink-score.js';
import {boarding,berth} from './night-ferry.js';
import {first,last} from './concert.mjs';
import {seconds as typing} from './typing-film.js';
import './typing-media.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const run=(tool,...args)=>execFileSync(tool,['-v','error',...args],{windowsHide:true,maxBuffer:40*1024*1024});
const w=64,h=36,stride=w*h*3;
for(const [suffix,seconds] of [['',48],['-concert',last-first],['-drone',48],['-duo',48],['-march',48],['-haven',berth-boarding],['-typing',typing],['-cve',duration],['-bugs',swarmDuration],['-kraken',inkDuration]]){
  const path='lantern-post'+suffix+'.mp4',count=Math.round(seconds*60);
  const {streams,format}=JSON.parse(run('ffprobe','-show_streams','-show_format','-of','json',path));
  const video=streams.find(s=>s.codec_type==='video'),audio=streams.find(s=>s.codec_type==='audio');
  assert.deepEqual([video.codec_name,video.width,video.height,video.avg_frame_rate,Number(video.nb_frames)],['h264',1920,1080,'60/1',count],path);
  assert.deepEqual([audio.codec_name,audio.channels,+audio.sample_rate],['aac',2,48000],path);
  assert(Math.abs(+audio.duration-seconds)<.01&&Math.abs(+video.duration-seconds)<.01,path);
  const decode=(...args)=>run('ffmpeg','-xerror','-threads','4','-i',path,...args,'pipe:1');
  const data=decode('-an','-vf','scale='+w+':'+h+':flags=area','-pix_fmt','rgb24','-f','rawvideo');
  assert.equal(data.length,count*stride,path);
  if(suffix==='-typing')assert.equal(format.tags.title,'Lantern Post · Hands Off!');
  if(suffix==='-haven')assert.equal(format.tags.title,'Lantern Post · Night Ferry');
  if(suffix==='-duo'||suffix==='-march'){
    assert.equal(format.tags.title,'Lantern Post · '+(suffix==='-duo'?'Air Mail':'The Brass Parade'));
    // Compare the loop join to nearby motion, allowing for the different
    // compression on the first keyframe. A cut back to the quay fails.
    const change=(a,b)=>{
      let total=0;
      for(let i=0;i<stride;i++)total+=Math.abs(data[a*stride+i]-data[b*stride+i]);
      return total/stride;
    };
    const seam=change(count-1,0),nearby=Math.max(change(0,1),change(count-2,count-1));
    assert(seam<6+nearby*2,path+' cuts at the loop join');
  }
  let weakest=Infinity,at=0,held=0,longest=0;
  for(let f=0;f<count;f++){
    let total=0,energy=0,change=0;
    for(let p=f*stride;p<(f+1)*stride;p+=3){
      const y=(data[p]+2*data[p+1]+data[p+2])/4;
      total+=y;energy+=y*y;
      if(f)change+=Math.abs(data[p+1]-data[p-stride+1]);
    }
    const contrast=Math.sqrt(energy/(w*h)-(total/(w*h))**2);
    held=f&&change===0?held+1:0;longest=Math.max(longest,held);
    if(contrast<weakest){weakest=contrast;at=f}
  }
  const stereo=decode('-vn','-acodec','pcm_s16le','-f','s16le');
  let left=0,right=0,spread=0,peak=0;
  for(let i=0;i<stereo.length;i+=4){
    const l=stereo.readInt16LE(i)/32768,r=stereo.readInt16LE(i+2)/32768;
    left+=l*l;right+=r*r;spread+=(l-r)**2;peak=Math.max(peak,Math.abs(l),Math.abs(r));
  }
  const rms=sum=>Math.sqrt(4*sum/stereo.length);
  console.log(path,count,'frames, minimum contrast',weakest.toFixed(2),'at',(at/60).toFixed(3),'s, longest hold',longest,
    'frames, stereo RMS',rms(left).toFixed(3),rms(right).toFixed(3),'peak',peak.toFixed(3));
  assert(weakest>16,path+' has a blank or occluded view at '+at/60);
  assert(longest<12,path+' has a frozen shot');
  assert(rms(left)>.004&&rms(right)>.004&&rms(spread)>.0005,path+' is missing stereo audio');
}
