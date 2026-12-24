// Keep the selected concept renders outside the working /studies tree.
// --collect adds new originals and never replaces a retained print.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chooseBook} from './study-books.js';
import {album} from './frames.js';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const {folder,book:studyBook,title,view,action}=chooseBook(process.argv);
const root=folder+'/';
const collect=process.argv.includes('--collect');
let bytes=0,count=0;
// Inline still previews so a scroll through the loop frames does
// not load the full-resolution films or all the original PNGs.
function size(data,target){
  if(data.toString('ascii',1,4)==='PNG')
    return [data.readUInt32BE(16),data.readUInt32BE(20)];
  if(data.toString('ascii',8,16)==='WEBPVP8X')
    return [1+data.readUIntLE(24,3),1+data.readUIntLE(27,3)];
  if(data.readUInt16BE(0)===0xffd8){
    const p=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',target],{windowsHide:true,encoding:'utf8'});
    if(p.status===0)return p.stdout.trim().split(',').map(Number);
  }
  throw Error('Invalid print '+target);
}
function thumbnail(path,wide){
  const scale=wide?'518:175':'280:246';
  const proc=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-threads','1','-i',path,
    '-vf','scale='+scale+':flags=lanczos:force_original_aspect_ratio=decrease','-frames:v','1',
    '-c:v','libwebp','-quality','82','-f','webp','pipe:1'],{windowsHide:true});
  if(proc.error||proc.status!==0||!proc.stdout.length)throw proc.error||Error(String(proc.stderr));
  return 'data:image/webp;base64,'+proc.stdout.toString('base64');
}
const frames=studyBook.find(g=>g.id==='frames').images;
if(collect)for(const {id,images} of studyBook){
  fs.mkdirSync(root+id,{recursive:true});
  for(const {source,path} of images)if(!fs.existsSync(root+path)&&fs.existsSync(source))
    fs.copyFileSync(source,root+path,fs.constants.COPYFILE_EXCL);
}
const chapters=studyBook.map(({id,title,images})=>{
  const prints=images.map(({source,label,path})=>{
    const target=root+path;
    const data=fs.readFileSync(target);
    const webp=path.endsWith('.webp');
    const [width,height]=size(data,target);
    if(!width||!height)throw Error(target);
    bytes+=data.length;count++;
    const poster=webp?root+frames[folder!=='rider-studies'?0:width===416?78:width===448?64:90].path:target;
    const image={path,label,width,height,thumb:thumbnail(poster,id==='wide')};
    if(source.startsWith('portraits/')){
      const photo=album.findIndex(({id})=>source==='portraits/'+id+'.png');
      if(photo<0)throw Error('Lost camera for '+source);
      image.photo=photo+1;image.alt=album[photo].alt;
    }
    return image;
  });
  return {id,title,prints};
});
fs.writeFileSync(root+'files.json',JSON.stringify(chapters.flatMap(g=>g.prints.map(p=>p.path)),null,2)+'\n');
const html=s=>s.replaceAll('&','&amp;');
const layout=fs.readFileSync('web/ride-studies.html','utf8')
  .replaceAll('__TITLE__',html(title)).replaceAll('__PLAIN__',title)
  .replaceAll('__TRIP__',html(view)).replaceAll('__LINK__',view)
  .replaceAll('__ACTION__',action);
fs.writeFileSync(root+'index.html',layout.replace('__BOOK__',()=>JSON.stringify(chapters).replaceAll('<','\\u003c')));
console.log(count,'individual renders in',chapters.length,'folders,',bytes,'bytes.');
