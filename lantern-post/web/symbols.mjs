// Trace exact vector boundaries before extrusion. Keep the source and attribution in marks.json.
import fs from 'node:fs';
import svgpath from 'svgpath';
import {siLaravelhorizon,siLivewire,siInertia,siSymfony,siPytorch,siRabbitmq,siTailwindcss,siGo,siFigma,siBitcoin,siSolana,siDart,siFlutter,siLg,siJquery,siCoreldraw,siPlatformio,siRepublicofgamers,siAsus} from 'simple-icons';
const file=new URL('../source/marks.json',import.meta.url);
const data=JSON.parse(fs.readFileSync(file,'utf8'));
function trace(icon,unit=24){
  let x=0,y=0,paths=[],points=[];
  const add=(a,b)=>{points.push([+(a/unit-.5).toFixed(5),+(.5-b/unit).toFixed(5)])};
  const point=(a,b)=>{add(a,b);x=a;y=b};
  svgpath(icon.path).abs().unshort().unarc().iterate(([op,a,b,c,d,e,f])=>{
    if(op==='M'){paths.push(points=[]);point(a,b)}
    else if(op==='L')point(a,b);else if(op==='V')point(x,a);else if(op==='H')point(a,y);
    else if(op==='C'){
      for(let i=1;i<6;i++){
        const s=i/6,t=1-s;
        add(t*t*t*x+3*t*t*s*a+3*s*s*t*c+s*s*s*e,t*t*t*y+3*t*t*s*b+3*s*s*t*d+s*s*s*f);
      }
      point(e,f);
    }else if(op!=='Z')throw Error('Unknown: '+op);
  });
  data[icon.title]={source:icon.source,title:icon.title,hex:icon.hex,loops:paths};
}
[siLaravelhorizon,siLivewire,siInertia,siSymfony,siPytorch,siRabbitmq,siTailwindcss,siGo,siFigma,siBitcoin,siSolana,siDart,siFlutter,siLg,siJquery,siCoreldraw,siPlatformio,siRepublicofgamers,siAsus].forEach(icon=>trace(icon));
// Keep the six original colour separations together as a single enamel print.
const hf=fs.readFileSync(new URL('../source/hf.svg',import.meta.url),'utf8').replace('fill="white"','fill="#ffffff"');
const pathTags=Array.from(hf.matchAll(/<path\s[^>]*\bd="([^"]+)"[^>]*fill="#([0-9a-fA-F]+)"/g));
if(pathTags.length!==6)throw Error('Unexpected Hugging Face artwork');
pathTags.forEach(([,path,hex],index)=>trace({title:'Hugging Face '+index,path,hex,source:'https://huggingface.co/brand'},256));
fs.writeFileSync(file,JSON.stringify(data));
