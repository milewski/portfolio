// Only original renders, with stable filenames independent of working files.
import {group} from './rider-files.js';
import {album} from './frames.js';
const proof=(stem,label)=>['studies/duo-proofs/'+stem+'.png',label];
const shots=(series,indices)=>indices.map(n=>proof(series+n,'Camera '+series.slice(-1)+' · '+n));
const keys=(pass,frames)=>frames.map(i=>proof('set'+pass+'-'+i,'Take '+pass+' · frame '+(i+1)));
const views=['Three-quarter','Front','Profile','Backpack','Opposite wing'];
export const duoBook=[
  group('finals','Finished art',[
    ['duolingo.png','Air Mail'],
    ['duolingo-loop.webp','The crossing · 720 px'],
    ['duolingo.webp','Small loop · 320 px'],
    ...album.slice(67,72).map(f=>['portraits/'+f.id+'.png',f.title])
  ]),
  group('turn','Model studies',[2,3,4,5].flatMap((pass,j)=>
    views.map((v,i)=>proof('flight0'+pass+'-'+i,'Study '+(j+1)+' · '+v)))),
  group('wave','Wing poses',[
    ...keys(1,[0,22,49,63,71,96,117,146,174,210,226,239]),...keys(2,[0,49,175])
  ]),
  group('post','From the street',[
    ...[1,2].map(i=>proof('wall'+i,'Post office · '+i)),
    ...[1,2,3].map(i=>proof('island'+i,'Village · '+i)),
    ...[1,2,3].map(i=>proof('banner'+i,'Skyline · '+i)),
    ['studies/walk-duo.jpg','One second at a time']
  ]),
  group('wide','Banners',[
    ['duolingo-flight.png','Above the clock'],['duolingo-flight@2x.png','Above the clock · 2×'],
    ...shots('airA',[7,8,9,10]),...shots('airB',[1,2,3,4,7,8,9]),...shots('airC',[5,6,7,10]),
    proof('hazeAairB8','Sunrise over the mill'),proof('hazeAairB3','Hello, Moby')
  ]),
  group('turns','Flight path',[
    ...shots('airA',[1,2,3,4,5,6]),...shots('airB',[5,6,10]),...shots('airC',[1,2,3,4,8,9]),
    proof('hazeAairA1','Morning light'),proof('hazeAairB6','The ridge'),proof('hazeAairA3','Lily pads')
  ]),
  group('frames','Loop frames',Array.from({length:120},(_,i)=>proof('flight/duo-'+String(i).padStart(3,'0'),
    'Frame '+(i+1)+' · '+(i/30).toFixed(2)+' s')))
];
