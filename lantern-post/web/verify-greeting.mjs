// Decode the four actual WebPs. Checking only RIFF dimensions misses bad
// frame blending, cropped tips, an opaque background or an extra hold.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=new URL('../',import.meta.url);
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  const page=await browser.newPage();
  // File URLs provide the local secure context required by WebCodecs.
  await page.goto(new URL('github-ollama.png',base).href);
  for(const [file,w,h,min] of [
    ['github-ollama.webp',416,416,.23],['github-ollama-loop.webp',768,768,.23],
    ['php-balloons.webp',312,416,.18],['php-balloons-loop.webp',624,832,.18]
  ]){
    const input=fs.readFileSync(new URL(file,base)).toString('base64');
    const stats=await page.evaluate(async({input,w,h})=>{
      const decoder=new ImageDecoder({type:'image/webp',data:Uint8Array.fromBase64(input)});
      await decoder.tracks.ready;
      const track=decoder.tracks.selectedTrack;
      const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d',{willReadFrequently:true});
      const delta=(a,b)=>{
        let n=0;
        for(let j=3;j<a.length;j+=4)n+=Math.abs(a[j]-b[j]);
        return n/(w*h);
      };
      let last,first,margin=w,minCoverage=1,time=0;
      const motion=[];
      for(let i=0;i<track.frameCount;i++){
        const {image}=await decoder.decode({frameIndex:i});
        if(image.displayWidth!==w||image.displayHeight!==h||image.timestamp!==time)throw Error('Bad frame '+i);
        time+=image.duration;
        ctx.clearRect(0,0,w,h);
        ctx.drawImage(image,0,0);
        image.close();
        const pixels=ctx.getImageData(0,0,w,h).data;
        let count=0;
        for(let y=0,k=3;y<h;y++){
          for(let x=0;x<w;x++,k+=4){
            if(pixels[k]<16)continue;
            count++;
            margin=Math.min(margin,x,y,w-x-1,h-y-1);
          }
        }
        minCoverage=Math.min(minCoverage,count/(w*h));
        if(last)motion.push(delta(pixels,last));
        else first=pixels;
        last=pixels;
      }
      const out={frames:track.frameCount,forever:track.repetitionCount===Infinity,ms:time/1000,
        margin,minCoverage,stillest:Math.min(...motion),largest:Math.max(...motion),seam:delta(first,last)};
      decoder.close();
      return out;
    },{input,w,h});
    assert.equal(stats.frames,144);
    assert.equal(stats.forever,true);
    assert(Math.abs(stats.ms-4800)<=2);
    assert(stats.margin>Math.min(w,h)*.02&&stats.minCoverage>min,file+' margin/coverage '+JSON.stringify(stats));
    assert(stats.stillest>.04&&stats.seam>.04&&stats.seam<stats.largest*1.3,file+' animation seam');
    console.log(file,stats.frames,'transparent frames,',stats.ms,'ms, closest edge',stats.margin,
      'px, loop change',stats.seam.toFixed(2),'vs max',stats.largest.toFixed(2));
  }
}finally{await browser.close()}
