// The original renders stay in the studio folders. Collection makes
// a self-contained edition with stable paths for the offline viewer.
import {group} from './rider-files.js';
import {album} from './frames.js';

const still=(stem,label)=>['studies/march-proofs/'+stem+'.png',label];
const set=(pass,views)=>views.split(' ').map(v=>
  ['studies/maestro-proofs/'+pass+'-'+v+'.png',pass+' · '+v]);
const lens=(pass,numbers,label)=>numbers.map(i=>still(pass+'-'+i,label+' · '+(i+1)));
const turn=['Three-quarter','Front','Profile','Reverse','Saddle','Close-up','Trumpet call'];
const tests=[[36,5,21],[38,2,20],[38,3,13],[38,3,222],[38,3,231],[40,3,18],[43,1,232],[43,3,229],[43,4,225],[44,3,11],
  [44,3,228],[44,3,230],[45,3,0],[45,3,232],[45,4,231],[46,3,229],[47,4,232],[48,3,15],[50,4,0],[52,2,0]];
const times=[0.16,1.8,3.09,4.6,6.81,8.8,10.8,12.2,13.8,15.7,17.548,19.7,20.8,22.4,
  22.676,24.5,27.46,31.27,34.85,36.362,37.47,39.74,41.11,42.76,43.96,45.7,47.9];

export const marchBook=[
  group('finals','Finished art',[
    ['composer-frankenphp.png','The Brass Parade'],
    ['composer-frankenphp-loop.webp','The crossing · 720 px'],
    ['composer-frankenphp.webp','Compact loop · 320 px'],
    ...[13,18,63,73,74,75,76,77,78].map(i=>['portraits/'+album[i-1].id+'.png',album[i-1].title])
  ]),
  group('turn','Model studies',[3,4].flatMap(pass=>turn.map((view,i)=>
    still('model0'+pass+'-'+i,'Study '+(pass-2)+' · '+view)))),
  group('tailor','Composer',[
    ...set('v1','front left right rear side high palm baton rest shoe'),
    ...set('v2','rest right shoe'),...set('v3','front face rear right side'),
    ...set('v4','front high rear rest right side'),...set('tailor','front face side right rear'),
    ...set('try1','crown nape right'),...set('try2','crown nape rear'),
    ...set('closed','face high right side'),...set('final','front face high rear right side')
  ]),
  group('signals','Poses & angles',[
    ...[17,42,85,113,157,196,221,239].map(i=>['studies/march-sound/pose-'+String(i).padStart(3,'0')+'.png',
      'Walk · frame '+(i+1)]),
    ...tests.map(([yaw,pitch,i])=>['studies/march-sound/angle-'+[yaw,pitch,i].join('-')+'.png',
      yaw+'° / '+pitch+'° · frame '+(i+1)])
  ]),
  group('wide','Banners',[
    ['composer-frankenphp-parade.png','Across the canal'],['composer-frankenphp-parade@2x.png','Across the canal · 2×'],
    ...lens('wideA',[0,2,5,8,11,13,16],'First crossing'),
    ...lens('wideB',[2,4,5,8,10,12,13,14,15,17],'Two shores'),
    ...lens('wideC',[2,4,7,8,11,14],'River light'),
    ...lens('wideD',[1,2,6,7,13,19],'Across the roofline'),
    ...lens('wideE',[4,5,11,12,14,18,21,22],'The opposite bank')
  ]),
  group('street','Through the village',[
    ['studies/walk-march.jpg','The full 48-second walk'],
    ...times.map((t,i)=>still('lensB-'+i,'Follow camera · '+t.toFixed(2)+' s')),
    ...lens('heroA',[0,3,4,6,8,10],'The salute'),
    ...lens('facesB',[0,2,4,6,8,10,11],'Pixel shades'),
    ...lens('upperA',[2,4,6,7,9,10],'The conductor'),
    ...lens('lateA',[3,6,8,10,15,19],'Under the lights'),
    ...lens('lateB',[1,2,3,4,9,23,25,29,30],'Reprise')
  ]),
  group('frames','Loop frames',Array.from({length:120},(_,i)=>still('flight/march-'+String(i).padStart(3,'0'),
    'Frame '+(i+1)+' · '+(i/30).toFixed(2)+' s')))
];
