import {studyBook} from './rider-files.js';
import {balloonBook} from './balloon-files.js';
import {duoBook} from './duo-files.js';
import {marchBook} from './march-files.js';

export const studies=[
  {folder:'rider-studies',book:studyBook,title:'GitHub & Ollama',view:'view=22&t=2.6',action:'Ride in 3D',proof:'wink'},
  {folder:'balloon-studies',book:balloonBook,title:'A Little Lift',view:'view=24&t=20.6',action:'Fly in 3D',proof:'lift',option:'--balloons'},
  {folder:'duo-studies',book:duoBook,title:'Air Mail',view:'view=29&t=4.7',action:'Fly in 3D',proof:'wings',option:'--duo'},
  {folder:'march-studies',book:marchBook,title:'The Brass Parade',view:'view=8&t=15.4',action:'Follow in 3D',proof:'step',option:'--march'}
];
export const chooseBook=args=>studies.find(s=>s.option&&args.includes(s.option))??studies[0];
