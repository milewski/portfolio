// A fixed allowlist keeps the original study renders separate from the
// working scene, input references, machine paths and build logs.
import {group} from './rider-files.js';
import {album} from './frames.js';
const root='studies/balloon-proofs/';
const art=(name,label)=>[root+name,label];
const run=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const batches=(title,sizes,stem)=>sizes.flatMap((n,k)=>{
  const letter=String.fromCharCode(65+k);
  return run(n,i=>art(stem+letter+'-'+i+'.png',title+' '+letter+' · '+(i+1)));
});
const studies=[0,20,40,70,102,128,164,198,223,271,288];
const print=(i,title)=>['portraits/'+album[i-1].id+'.png',title||album[i-1].title];
export const balloonBook=[
  group('finals','Finished art',[
    ['php-balloons.png','A Little Lift'],
    ['php-balloons.webp','README loop · 312 px'],
    ['php-balloons-loop.webp','Large loop · 624 px'],
    ...[61,62,63,64,65,66,67,13,52].map(i=>print(i)),
    ['php-balloons-canal.png','Canal banner · 2164 px'],
    ['php-balloons-canal@2x.png','Canal banner · 4328 px']
  ]),
  group('model','Sculpt & rig',[6,6,9,9,6].flatMap((n,i)=>
    run(n,j=>art('fan0'+(i+1)+'-'+j+'.png','Model '+(i+1)+' · pose '+(j+1))))),
  group('town','Village',[
    art('village.png','The original quay'),art('overhead.png','Survey of the two bridges'),
    ...[11,12,13,52,60,61,62,63,64,65,66,67].map(i=>art('villageA-'+i+'.png','First framing · '+album[i-1].title)),
    ...batches('Camera',[0,16,16,12,10],'portraits')
  ]),
  group('wave','Light & flight',['A','B'].flatMap(k=>studies.map(i=>
    art('flight/plate'+k+i+'.png','Light '+k+' · frame '+(i+1))))),
  group('wide','Banners',batches('Crossing',[3,12,10,10,8],'headers')),
  group('contact','Contact sheets',[
    ...['A','B','C'].flatMap(k=>['elephpant','ollama','rabbitmq'].map((name,i)=>
      art('walk'+k+'-'+name+'.jpg',['PHP','Ollama','RabbitMQ'][i]+' · walk '+k))),
    ...['A','B','C'].map(k=>art('cut-'+k+'.jpg','A Little Lift · edit '+k)),
    ...['A','B','C'].map(k=>art('vignette-'+k+'.jpg','Six Boxes · couriers '+k)),
    art('vignette-film.jpg','Six Boxes · full edit')
  ]),
  group('frames','Loop frames',run(144,i=>
    art('flight/lift-'+String(i).padStart(3,'0')+'.png','Frame '+String(i+1).padStart(3,'0'))))
];
