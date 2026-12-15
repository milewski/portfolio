// Reuse a single offline gallery for both the character studies and the
// individual beats of the encounter. Only the selected full PNG is read.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {seconds as typingLength} from './typing-film.js';
import {boarding,berth} from './night-ferry.js';
import {album,photos} from './frames.js';
import {moments,bugsMoments,krakenMoments} from './incident-frames.js';
import {duration} from './incident-score.js';
import {swarmDuration} from './swarm-score.js';
import {inkDuration} from './ink-score.js';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
if(album.length!==Object.keys(photos).length)throw Error('Missing caption');
const layout=fs.readFileSync('web/gallery.html','utf8');

function gallery(folder,frames,heading,item,w,h,tw,th,film,seconds){
  const catalog=frames.map(frame=>{
    const file=folder+'/'+frame.id+'.png';
    const proc=spawnSync('ffmpeg',['-hide_banner','-v','error','-i',file,'-vf',
      'scale='+tw+':'+th+':flags=lanczos','-frames:v','1','-c:v','libwebp','-quality','84','-f','webp','pipe:1'],
      {windowsHide:true});
    if(proc.error||proc.status!==0)throw (proc.error||Error(String(proc.stderr)));
    const number=Number(frame.id.slice(0,2));
    let movie;
    if(folder==='portraits'){
      if(frame.stop===32||frame.stop===33)movie=['lantern-post-haven.mp4',berth-boarding,'Night Ferry'];
      else if(frame.stop===9||frame.stop===18)movie=['lantern-post-typing.mp4',typingLength,'Hands Off!'];
      else if(frame.stop===8)movie=['lantern-post-march.mp4',48,'The Brass Parade'];
      else if(frame.stop===29)movie=['lantern-post-duo.mp4',48,'Air Mail'];
      else if(number>=61&&number<=67)movie=['lantern-post-concert.mp4',20,'A Little Lift'];
      else if(number>=41&&number<=50)movie=['lantern-post-drone.mp4',48,'First Flight'];
      else movie=[film,seconds,'Six Boxes Before Dark'];
    }else movie=[film,seconds,heading];
    return {...frame,movie,thumb:'data:image/webp;base64,'+proc.stdout.toString('base64')};
  });
  const values={WIDTH:w,HEIGHT:h,RATIO:w/h,TW:tw,TH:th,HEADING:heading,ITEM:item,FILM:film,SECONDS:seconds,
    CATALOG:JSON.stringify(catalog).replaceAll('<','\\u003c')};
  const html=layout.replace(/__([A-Z]+)__/g,(_,key)=>{
    if(!(key in values))throw Error('Missing value '+key);
    return values[key];
  });
  fs.writeFileSync(folder+'/index.html',html);
  console.log(folder,catalog.length,'prints,',Math.ceil(Buffer.byteLength(html)/1024),'KiB');
}
if(!process.argv.includes('incident'))gallery('portraits',album,'Portraits','portrait',1680,1120,420,280,'lantern-post.mp4',48);
if(!process.argv.includes('portraits'))gallery('incident-stills',moments,'The Paper Mite','frame',3840,2160,448,252,'lantern-post-cve.mp4',duration);
if(!process.argv.includes('portraits')){
  gallery('bugs-stills',bugsMoments,'Uncaught Exceptions','frame',3840,2160,448,252,'lantern-post-bugs.mp4',swarmDuration);
  gallery('kraken-stills',krakenMoments,'The Great Pull Request','frame',3840,2160,448,252,'lantern-post-kraken.mp4',inkDuration);
}
