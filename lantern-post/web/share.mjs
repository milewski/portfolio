// Build the static website from the exact offline edition. Run after
// pack.mjs final and artwork.mjs lantern-post.png. No network or server.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=resolve(process.argv[2]||join(root,'studies/site'));
if(existsSync(out)&&readdirSync(out).length)throw Error('Choose a fresh output directory to avoid shipping unused files.');
mkdirSync(join(out,'parcel'),{recursive:true});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,22);
const html=readFileSync(join(root,'lantern-post.html'),'utf8');
let startup=0,size=0,count=0;
const image='harbour.webp';
execFileSync('ffmpeg',['-nostdin','-v','error','-i',join(root,'lantern-post.png'),'-vf','scale=1760:-2:flags=lanczos','-q:v','82','-compression_level','5',join(out,image)],{windowsHide:true});
let site=html.replace(/<script type="(application\/octet-stream|audio\/mpeg)" id="([a-zA-Z0-9-]+)">([A-Za-z0-9+/=]+)<\/script>/g,
  (raw,type,name,encoded)=>{
    if(name==='survey')return raw;
    const data=Buffer.from(encoded,'base64'),chunks=[];
    const boot=!['realm','tape','score','score-bugs','score-kraken'].includes(name);
    const limit=4*1024*1024;
    for(let i=0;i<data.length;i+=limit){
      const part=data.subarray(i,i+limit),id=sha(part);
      writeFileSync(join(out,'parcel',id+'.bin'),part);
      chunks.push(id+':'+part.length);
      if(boot)startup+=part.length;
      size+=part.length;count++;
    }
    return '<script type="'+type+'" id="'+name+'" data-chunks="'+chunks.join(' ')+'"'+(boot?' data-boot':'')+'></script>';
  });
const appStart=site.lastIndexOf('<script>'),end=site.indexOf('</script>',appStart);
assert.ok(appStart>0&&end>appStart);
const js=site.slice(appStart+8,end),name='post-'+sha(js)+'.js';
writeFileSync(join(out,name),js);
site=site.slice(0,appStart)+'<script defer src="'+name+'"></script>'+site.slice(end+9);
assert.ok(site.length<500000&&startup>10e6&&count>15);
site=site.replace('<style>',`
<meta name="description" content="A little 3D town where code becomes cargo. Meet Ferris, fly through the canal gates or take a walk through Milewski’s portfolio.">
<meta property="og:title" content="Lantern Post · A living canal town">
<meta property="og:description" content="Wander the quays, pilot the drone and explore the city inside a portal.">
<meta property="og:image" content="harbour.webp">
<link rel="preload" as="image" href="harbour.webp">
<style>`).replace('</head>',`<style>
#loading{
  box-sizing:border-box;background:linear-gradient(180deg,rgba(8,21,33,.03) 21%,rgba(3,19,32,.12) 43%,rgba(2,19,30,.96) 100%),url(harbour.webp) center 40%/cover #10232d;
  text-shadow:0 1px 6px #06121a;justify-content:end;gap:1.25rem;padding:2rem 1.5rem max(9vh,env(safe-area-inset-bottom));text-align:center;
}
#loading:not([hidden])~*{visibility:hidden}
#loading h1{display:flex;align-items:center;gap:.42em;color:#fff2d2;font:bold clamp(2.625rem,6vw,5.25rem)/1.03 Georgia,serif;letter-spacing:-.041em;margin:0}
#loading h1 svg{color:#ffd082;stroke-width:1.5;width:.97em;height:.81em;filter:drop-shadow(0 2px 5px #0a212a)}
#loading div{width:min(90vw,24rem);display:flex;flex-direction:column;align-items:center;gap:.78rem;font:500 1rem/1.4 system-ui,sans-serif;color:#fff1cd}
#loadProgress{appearance:none;width:100%;height:.31rem;border:0;border-radius:100vw;overflow:hidden;background:#f7f6d448}
#loadProgress::-webkit-progress-bar{background:transparent}
#loadProgress::-webkit-progress-value{background:#ffcb73;transition:width .18s}
#loadProgress::-moz-progress-bar{background:#ffcb73}
#loading button{background:#ffce81;color:#162430;padding:0 1.45rem}
@media(prefers-reduced-motion:reduce){#loading h1 svg{animation:none}}
</style></head>`).replace(/<div id="loading">.*?<\/div>/,
  '<div id="loading"><h1><svg aria-hidden="true"><use href="#wing"/></svg>Lantern Post</h1><div><progress aria-label="Loading village" id="loadProgress" value="0" max="'+startup+'"></progress><span id="loadCount">Opening the harbour…</span></div></div>');
writeFileSync(join(out,'index.html'),site);
console.log('Published assets',count,'bytes',size,'first scene',startup,'bundle',name);
