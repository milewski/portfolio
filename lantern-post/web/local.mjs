// Loopback only. Map public names to finished work, never to arbitrary paths.
import {photos} from './frames.js';
import {studies} from './study-books.js';
import {moments,krakenMoments,bugsMoments} from './incident-frames.js';
import {createServer} from 'node:http';
import {createReadStream,stat,readFile} from 'node:fs';
import {pipeline} from 'node:stream';
const port=Number(process.argv[2]||4788);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Pass a TCP port between 1024 and 65535.');
const files=new Map();
function publish(filename,type,...aliases){
  const file=new URL('../'+filename,import.meta.url);
  for(const path of ['/'+filename,...aliases])files.set(path,{file,type});
}
publish('lantern-post.html','text/html; charset=utf-8','/','/index.html');
publish('portraits/index.html','text/html; charset=utf-8','/portraits/');
for(const {folder:edition,book} of studies){
  publish(edition+'/index.html','text/html; charset=utf-8','/'+edition+'/');
  for(const section of book)for(const {path} of section.images)
    publish(edition+'/'+path,path.endsWith('.webp')?'image/webp':path.endsWith('.jpg')?'image/jpeg':'image/png');
}
for(const key of Object.keys(photos))publish('portraits/'+key+'.png','image/png');
for(const key of ['','-banner','-banner@2x','-banner-close','-ultrawide'])publish('lantern-post'+key+'.png','image/png');
for(const stem of ['lantern-post','lantern-post-drone','lantern-post-concert','lantern-post-duo','lantern-post-march','lantern-post-haven','lantern-post-typing','lantern-post-kraken','lantern-post-cve','lantern-post-bugs']){
  publish(stem+'.mp4','video/mp4');
  publish(stem+'.mp3','audio/mpeg');
}
publish('lantern-post-ambience.mp3','audio/mpeg');
publish('compose-kraken.png','image/png');
publish('github-ollama.png','image/png');
publish('github-ollama-bridge.png','image/png');
publish('github-ollama-bridge@2x.png','image/png');
publish('github-ollama.webp','image/webp');
publish('github-ollama-loop.webp','image/webp');
for(const stem of ['php-balloons','php-balloons-canal','php-balloons-canal@2x'])publish(stem+'.png','image/png');
for(const stem of ['php-balloons','php-balloons-loop'])publish(stem+'.webp','image/webp');
for(const stem of ['duolingo','duolingo-flight','duolingo-flight@2x'])publish(stem+'.png','image/png');
for(const stem of ['duolingo','duolingo-loop'])publish(stem+'.webp','image/webp');
publish('digital-haven.png','image/png');
for(const name of ['digital-haven','digital-realm','promenade','mini-me','orbit','print-shop'])
  publish(name+'.glb','model/gltf-binary');
publish('unsloth.glb','model/gltf-binary');
for(const stem of ['unsloth','unsloth-loop'])publish(stem+'.webp','image/webp');
for(const pose of ['','-puzzled','-warning','-angry'])publish('unsloth'+pose+'.png','image/png');
publish('duolingo.glb','model/gltf-binary');
for(const suffix of ['','-parade','-parade@2x'])publish('composer-frankenphp'+suffix+'.png','image/png');
for(const suffix of ['','-loop'])publish('composer-frankenphp'+suffix+'.webp','image/webp');
publish('composer-frankenphp.glb','model/gltf-binary');
const albums={'incident-stills':moments,'kraken-stills':krakenMoments,'bugs-stills':bugsMoments};
for(const [dir,stills] of Object.entries(albums)){
  publish('lantern-post-'+(dir==='incident-stills'?'cve':dir.split('-')[0])+'.png','image/png');
  publish(dir+'/index.html','text/html; charset=utf-8','/'+dir+'/');
  for(const {id} of stills)publish(dir+'/'+id+'.png','image/png');
}
function seek(header,size){
  const m=/^bytes=(\d*)-(\d*)$/.exec(header);
  if(!m||(!m[1]&&!m[2]))return null;
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  const end=(!m[1]||!m[2])?size-1:Math.min(size-1,Number(m[2]));
  if(start>end||start>=size)return null;
  return {start,end};
}
const hosts=new Set(['localhost','127.0.0.1','[::1]'].map(x=>x+':'+port));
function serve(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src data:; frame-ancestors 'self'; base-uri 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  if(!hosts.has(req.headers.host))return res.writeHead(403).end();
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
  const path=req.url.split('?')[0];
  if(path==='/favicon.ico')return res.writeHead(204).end();
  if(path==='/portraits'||studies.some(s=>path==='/'+s.folder)||Object.hasOwn(albums,path.slice(1)))return res.writeHead(308,{Location:path+'/'}).end();
  const entry=files.get(path);
  if(!entry)return res.writeHead(404).end();
  const {file,type}=entry;
  stat(file,(err,info)=>{
    if(err||!info.isFile())return res.writeHead(404).end('This export is missing.');
    // In a sparse Git LFS checkout the small text pointer is present,
    // but returning it as HTML or a picture only produces a broken page.
    if(info.size<512){
      return readFile(file,'utf8',(problem,body)=>{
        if(problem||!body.startsWith('version https://git-lfs.github.com/spec/v1'))
          return res.writeHead(404).end('This export is incomplete.');
        res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'});
        res.end('Lantern Post needs this file from Git LFS. Run git lfs pull from the repository root, then refresh.');
      });
    }
    const headers={'Content-Type':type,'Content-Length':info.size};
    let range;
    if(type==='video/mp4'||type==='audio/mpeg'){
      headers['Accept-Ranges']='bytes';
      if(req.headers.range){
        range=seek(req.headers.range,info.size);
        if(!range)return res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end();
        headers['Content-Range']='bytes '+range.start+'-'+range.end+'/'+info.size;
        headers['Content-Length']=range.end-range.start+1;
      }
    }
    res.writeHead(range?206:200,headers);
    if(req.method==='HEAD')return res.end();
    pipeline(createReadStream(file,range),res,()=>{});
  });
}
const servers=['127.0.0.1','::1'].map(host=>{
  const server=createServer(serve);
  server.on('error',err=>{
    if(host==='::1'&&['EAFNOSUPPORT','EADDRNOTAVAIL'].includes(err.code))return;
    console.error(err.message);process.exitCode=1;
    for(const server of servers)server.close();
  });
  server.listen({host,port},()=>console.log('Lantern Post on '+host+' port '+port));
  return server;
});
