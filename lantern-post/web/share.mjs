// Build the static website from a packed viewer. Use --trial to read
// studies/working.html and --pages to enable Tag Manager for GitHub Pages.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
const out=resolve(args.find(arg=>!arg.startsWith('--'))||join(root,'studies/site'));
if(existsSync(out)&&readdirSync(out).length)throw Error('Choose a fresh output directory to avoid shipping unused files.');
mkdirSync(join(out,'parcel'),{recursive:true});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,22);
const viewer=args.includes('--trial')?'studies/working.html':'lantern-post.html';
const html=readFileSync(join(root,viewer),'utf8');
const title='Rafael Milewski Techstack';
const tagManager=args.includes('--pages')?`
<script>
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T7CC385R"></script>
`:'';
// GitHub mark from Simple Icons.
const githubMark='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';
const portfolioLink=`
<a id="portfolio-link" class="glass" href="https://github.com/milewski/portfolio" target="_blank" rel="noopener"
   aria-label="Portfolio on GitHub" title="Portfolio on GitHub">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${githubMark}"/></svg>
  <span>${title}</span>
</a>`;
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
site=site.replace(/<title>[^<]*<\/title>/,`<title>${title}</title>`)
  .replace('<span id="where">Lantern Post</span>','<span id="where">Village</span>')
  .replace('<style>',`
<meta name="description" content="A little 3D town where code becomes cargo. Meet Ferris, fly through the canal gates or take a walk through Milewski’s portfolio.">
<meta property="og:title" content="${title}">
<meta property="og:description" content="Wander the quays, pilot the drone and explore the city inside a portal.">
<meta property="og:image" content="harbour.webp">
<link rel="preload" as="image" href="harbour.webp">
<style>`).replace('</head>',`<style>
#loading{
  box-sizing:border-box;background:linear-gradient(180deg,rgba(8,21,33,.03) 21%,rgba(3,19,32,.12) 43%,rgba(2,19,30,.96) 100%),url(harbour.webp) center 40%/cover #10232d;
  text-shadow:0 1px 6px #06121a;justify-content:end;gap:1.25rem;padding:2rem 1.5rem max(9vh,env(safe-area-inset-bottom));text-align:center;
}
#loading:not([hidden])~*{visibility:hidden}
#loading h1{display:flex;align-items:center;gap:.42em;color:#fff2d2;font:bold clamp(1.9rem,5.6vw,4.875rem)/1.04 Georgia,serif;letter-spacing:-.041em;margin:0;text-wrap:balance}
#loading h1 svg{color:#ffd082;stroke-width:1.5;width:.97em;height:.81em;filter:drop-shadow(0 2px 5px #0a212a)}
#loading div{width:min(90vw,24rem);display:flex;flex-direction:column;align-items:center;gap:.78rem;font:500 1rem/1.4 system-ui,sans-serif;color:#fff1cd}
#loadProgress{appearance:none;width:100%;height:.31rem;border:0;border-radius:100vw;overflow:hidden;background:#f7f6d448}
#loadProgress::-webkit-progress-bar{background:transparent}
#loadProgress::-webkit-progress-value{background:#ffcb73;transition:width .18s}
#loadProgress::-moz-progress-bar{background:#ffcb73}
#loading button{background:#ffce81;color:#162430;padding:0 1.45rem}
#portfolio-link{
  position:fixed;top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));z-index:2;
  display:flex;align-items:center;justify-content:center;gap:.55rem;min-height:44px;padding:0 13px;
  border-radius:24px;color:#fff0ce;text-decoration:none;font-size:13px;font-weight:600;
}
#portfolio-link svg{width:20px;height:20px;fill:currentColor;stroke:none}
#portfolio-link:hover{color:#ffd18b}
#portfolio-link:focus-visible{outline:2px solid #ffd493;outline-offset:3px}
.flight #portfolio-link,.incident #portfolio-link,.plate #portfolio-link,
html:has(#developer:not([hidden])) #portfolio-link{display:none}
@media(max-width:600px){#portfolio-link{width:44px;padding:0}#portfolio-link span{display:none}}
@media(prefers-reduced-motion:reduce){#loading h1 svg{animation:none}}
</style>${tagManager}</head>`).replace(/<div id="loading">.*?<\/div>/,
  `<div id="loading"><h1><svg aria-hidden="true"><use href="#wing"/></svg><span>${title}</span></h1><div><progress aria-label="Loading village" id="loadProgress" value="0" max="${startup}"></progress><span id="loadCount">Opening the harbour…</span></div></div>`)
  .replace('</body>',portfolioLink+'\n</body>');
writeFileSync(join(out,'index.html'),site);
console.log('Published assets',count,'bytes',size,'first scene',startup,'bundle',name);
