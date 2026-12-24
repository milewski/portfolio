// The downloadable edition keeps the gzip streams inline. The hosted
// edition uses the very same bytes in content-addressed pieces and can
// fetch the city and soundtrack only when the visitor asks for them.
const progress=new Map();
let total=0,bar;
const queue=[];
let busy=0;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function report(key,n){
  if(!bar){
    bar=document.getElementById('loadProgress');
    if(!bar)return;
    total=+bar.max;
  }
  if(!key.boot)return;
  progress.set(key,n);
  let size=0;
  for(const n of progress.values())size+=n;
  bar.value=Math.min(total,size);
  const text=document.getElementById('loadCount');
  const description=size>=total?'Lighting the lanterns…':Math.floor(size*100/total)+'%';
  if(text.textContent!==description)text.textContent=description;
}
async function download(piece){
  const {file,size}=piece;
  for(let attempt=0;;attempt++){
    const abort=new AbortController();
    let timer;
    function watchdog(){
      clearTimeout(timer);
      timer=setTimeout(()=>abort.abort(),32000);
    }
    try{
      watchdog();
      const response=await fetch(file,{signal:abort.signal,cache:attempt?'reload':'default'});
      if(!response.ok)throw Error('The harbour is out of reach ('+response.status+').');
      const reader=response.body.getReader(),bytes=new Uint8Array(size);
      let used=0;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        watchdog();bytes.set(value,used);used+=value.length;
        report(piece,used);
      }
      if(used!==size)throw Error('One of the deliveries arrived incomplete.');
      return bytes;
    }catch(e){
      if(attempt>=2)throw e;
      report(piece,0);await pause(370*(attempt+1));
    }finally{clearTimeout(timer)}
  }
}
function next(){
  if(!queue.length||busy>=6)return;
  const {file,ok,fail}=queue.shift();
  busy++;
  download(file).then(ok,fail).finally(()=>{busy--;next()});
}
function order(file){
  return new Promise((ok,fail)=>{queue.push({file,ok,fail});next()});
}
export async function cargo(el){
  if(!el.dataset?.chunks){
    const s=el.textContent.trim();
    return Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  }
  const chunks=el.dataset.chunks.split(' ').map(info=>{
    const [hash,count]=info.split(':');
    return order({file:'parcel/'+hash+'.bin',size:Number(count),boot:el.hasAttribute('data-boot')});
  });
  const buffers=await Promise.all(chunks);
  if(buffers.length===1)return buffers[0];
  const bytes=new Uint8Array(buffers.reduce((s,b)=>s+b.byteLength,0));
  let at=0;
  for(const data of buffers){bytes.set(data,at);at+=data.length}
  return bytes;
}
export async function unpack(id){
  const el=document.getElementById(id),bytes=await cargo(el);
  el.remove();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
