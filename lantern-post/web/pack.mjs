import fs from 'node:fs';import {gzipSync} from 'node:zlib';import {build} from 'esbuild';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['main.js'],bundle:true,write:false,target:'es2022',minify:true,legalComments:'inline'});
const js='/*'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'*/\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const final=process.argv.includes('final');
function pack(folder){
  const header=fs.readFileSync(folder+'/mesh.json'),bytes=fs.readFileSync(folder+'/mesh.dat');
  const lead=Buffer.alloc((header.length+7)&~3);
  lead.writeUInt32LE(header.length);header.copy(lead,4);
  return gzipSync(Buffer.concat([lead,bytes]),{level:final?9:2}).toString('base64');
}
function actions(){
  const buffers=[];
  const count=JSON.parse(fs.readFileSync('../studies/mesh.json','utf8')).nodes.length;
  for(const id of ['town','mite','kraken','cve','bugs','air','alarm','post','confetti','dolly','typing']){
    const f=fs.readFileSync('../studies/studio/'+id+'.reel');
    const reel=JSON.parse(f.toString('utf8',4,4+f.readUInt32LE(0)));
    if((id==='town'&&reel.tracks.length!==count)||((reel.stage?.extra||id==='typing')&&reel.stage.count!==count))
      throw Error(id+' is out of sync with the village. Rebuild Blender actions before packing.');
    const h=Buffer.alloc(4);h.writeUInt32LE(f.length);
    buffers.push(h,f,Buffer.alloc(-f.length&3));
  }
  return gzipSync(Buffer.concat(buffers),{level:final?9:2}).toString('base64');
}
const {survey}=await import('./walk-survey.mjs');
const walkSpace=await survey();
const html=fs.readFileSync('template.html','utf8')
  .replace('__ACTIONS__',actions)
  .replace('__AUDIO_STYLE__',()=>fs.readFileSync('mix.css','utf8'))
  .replace('__MIX_CONTROLS__',()=>fs.readFileSync('mix.html','utf8')
    .replace('__SOUND_INDEX__',()=>fs.readFileSync('../studies/audio/locations.json','utf8'))
    .replace('__SOUND_TAKES__',()=>fs.readFileSync('../studies/audio/locations.mp3').toString('base64')))
  .replace('__FLIGHT_STYLE__',()=>fs.readFileSync('flight.css','utf8'))
  .replace('__FLIGHT_CONTROLS__',()=>fs.readFileSync('flight.html','utf8')
    .replace('__CLEARANCE__',()=>fs.readFileSync('../studies/ceiling.bin').toString('base64')))
  .replace('__WALK_STYLE__',()=>fs.readFileSync('walk.css','utf8'))
  .replace('__WALK_CONTROLS__',()=>fs.readFileSync('walk.html','utf8'))
  .replace('__WALK_SPACE__',()=>gzipSync(walkSpace,{level:final?9:2}).toString('base64'))
  .replace('__WALKER__',()=>gzipSync(fs.readFileSync('../mini-me.glb'),{level:final?9:2}).toString('base64'))
  .replace('__TOYS_STYLE__',()=>fs.readFileSync('toys.css','utf8'))
  .replace('__TOYS_CONTROLS__',()=>fs.readFileSync('toys.html','utf8'))
  .replace('__DATA__',()=>pack('../studies'))
  .replace('__MITE__',()=>pack('../studies/mite'))
  .replace('__HAVEN__',()=>gzipSync(fs.readFileSync('../digital-haven.glb'),{level:final?9:2}).toString('base64'))
  .replace('__PROMENADE__',()=>gzipSync(fs.readFileSync('../promenade.glb'),{level:final?9:2}).toString('base64'))
  .replace('__PRINT_SHOP__',()=>gzipSync(fs.readFileSync('../print-shop.glb'),{level:final?9:2}).toString('base64'))
  .replace('__ORBIT_WORLD__',()=>gzipSync(fs.readFileSync('../orbit.glb'),{level:final?9:2}).toString('base64'))
  .replace('__REALM__',()=>gzipSync(fs.readFileSync('../digital-realm.glb'),{level:final?9:2}).toString('base64'))
  .replace('__TIMEPIECE__',()=>gzipSync(fs.readFileSync('../signal-watch.glb'),{level:final?9:2}).toString('base64'))
  .replace('__INK__',()=>gzipSync(fs.readFileSync('../studies/theatre/actor.glb'),{level:final?9:2}).toString('base64'))
  .replace('__FLATS__',()=>gzipSync(fs.readFileSync('../studies/theatre/sheets.glb'),{level:final?9:2}).toString('base64'))
  .replace('__BUGS__',()=>pack('../studies/swarm'))
  .replace('__RUSH__',()=>pack('../studies/rush'))
  .replace('__SONG__',()=>fs.readFileSync('../lantern-post-cve.mp3').toString('base64'))
  .replace('__BUZZ__',()=>fs.readFileSync('../lantern-post-bugs.mp3').toString('base64'))
  .replace('__SEA__',()=>fs.readFileSync('../lantern-post-kraken.mp3').toString('base64'))
  .replace('__APP__',()=>js);
const output=process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html';
fs.writeFileSync(output+'.building',html);fs.renameSync(output+'.building',output);console.log('Viewer',Math.round(html.length/1024),'KiB');
