// Render all deliverables directly from the one live 3D scene. No compositing.
// Optional filters are substrings of the output paths, for example "03-docker".
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
import {photos} from './frames.js';
const main='t=4.946&tilt=15.896&z=3.77&fov=30.819&yaw=-1.07';
// Thread the gap between the bridge rail and the organ, looking out to sea.
// Render directly from their keyed poses at the profile banner aspect.
const crossing='t=3.411&x=-1.649&y=.765&z=3.829&distance=3.208&yaw=174.629&tilt=10.06&dusk=.186&fov=53.6&seed=0';
const festival='t=29.076&x=.298&y=-3.48&z=3.787&distance=6.348&yaw=-3.06&tilt=8.433&dusk=.214&fov=36.947&seed=0';
const airMail='t=5.094&x=-0.9362&y=-5.9601&z=11.3128&distance=3.933&yaw=-3.92&tilt=11.788&dusk=0.161&seed=0&fov=30.546';
const parade='t=17.013&x=2.4715&y=-.4989&z=3.6668&distance=4.245&yaw=132&tilt=8.8&dusk=.144&seed=0&fov=41.7';
const prints=[
  ['lantern-post-banner',main,2164,727,2.95],
  ['lantern-post-banner@2x',main,4328,1454,1.657],
  ['lantern-post-banner-close','t=6.444&tilt=16.836&z=2.872&fov=26.53&yaw=.247',2164,727,2.95],
  ['lantern-post','t=5.095',2520,1498,1.955],
  ['lantern-post-ultrawide','t=5.127',5120,1440,1.46],
  ...Object.entries(photos).map(([name,pose])=>['portraits/'+name,pose,1680,1120,2.158]),
  ['github-ollama-bridge',crossing,2164,727,2.95],
  ['github-ollama-bridge@2x',crossing,4328,1454,1.657],
  ['php-balloons-canal',festival,2164,727,2.95],
  ['php-balloons-canal@2x',festival,4328,1454,1.657],
  ['composer-frankenphp-parade',parade,2164,727,2.95],
  ['composer-frankenphp-parade@2x',parade,4328,1454,1.657],
  ['duolingo-flight',airMail,2164,727,2.95],
  ['duolingo-flight@2x',airMail,4328,1454,1.657]
];
const pick=process.argv.slice(2);
const jobs=prints.map(([output,pose,w,h,scale],i)=>({
  output:output+'.png',plate:'print-'+i,width:w,height:h,
  query:`print-`+i+':'+pose+'&ratio='+scale+':'+w+':'+h
})).filter(frame=>!pick.length||pick.some(s=>frame.output.includes(s)));
if(!jobs.length)throw Error('No print matched the filter');
fs.mkdirSync('portraits',{recursive:true});
fs.mkdirSync('studies',{recursive:true});
for(let i=0;i<jobs.length;i+=6){
  const batch=jobs.slice(i,i+6);
  const r=spawnSync(process.execPath,['web/proof.mjs',...batch.map(j=>j.query)],{stdio:'inherit',windowsHide:true});
  if(r.status!==0)throw Error('Print interrupted before the batch was ready');
  for(const f of batch){
    const file='studies/'+f.plate+'.png';
    const png=fs.readFileSync(file);
    if(png.readUInt32BE(16)!==f.width||png.readUInt32BE(20)!==f.height)throw Error('Wrong print size for '+f.output);
    fs.copyFileSync(file,f.output);
    console.log(f.output);
  }
}
