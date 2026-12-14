import * as T from 'three';
import {languages} from './freight.js';

// No HTML overlay. A tiny editor drawn directly on the curved LCD and
// updated only at changes in the line, caret, or launch indicator.
const files=[
  ['parcel.js',['async function sail(packages) {','  for (const box of packages) {','    await pier.load(box);','  }','}','await sail(queue);']],
  ['manifest.ts',['type Box = { port: string };','const ready: Box[] = [];','function collect(box: Box) {','  ready.push(box);','}',"collect({ port: 'west' });"]],
  ['cargo.rs',['fn main() {','    let pier = "Lantern";','    for slot in 1..=6 {','        println!("{pier} #{slot}");','    }','}']],
  ['dock.php',['<?php','function packCrate($item) {','    return [\'cargo\' => $item];','}','$crate = packCrate(\'mail\');','dispatch($crate);']],
  ['harbor.dart',["import 'package:flutter/material.dart';",'void main() => runApp(','  const MaterialApp(','    home: Text("Lantern Post"),','  ),',');']],
  ['quay.dart',['Future<void> load() async {','  final boxes = await build();','  for (final box in boxes) {','    await dispatch(box);','  }','}']]
];
const colours=['#ffc064','#85bcff','#ff8f6e','#ceb4ff','#68d3ff','#69e4cc'];
const ink='#f4efdf',mint='#85ead1',sky='#8bd5ff',slate='#8197ac',gold='#ffcb7b';
const keywords='async function const return type await let fn main for of in final Future void import'.split(' ');
const parse=line=>line.match(/"[^"]*"|'[^']*'|[A-Za-z_$][\w$]*|\d+|./g).map((word,i,all)=>{
  const c=keywords.includes(word)?'#e9a6f6':word[0]==='"'||word[0]==="'"?gold:
     all[i+1]==='('||/^[A-Z]/.test(word)?sky:/^[0-9]/.test(word)?'#ffa886':/^[.\[\];(){}<>]/.test(word)?mint:ink;
  return {word,c};
});
const code=files.map(([file,lines])=>({file,lines:lines.map(parse),n:lines.join('').length}));
const tests=[
  'wake sensors     ok','check lock       ok','lanterns         ok',
  'verify manifest  ok','test hoist       ok','read tide        ok'
];
export function terminal(u){
  const cv=document.createElement('canvas');
  cv.width=1152;cv.height=480;
  const g=cv.getContext('2d',{alpha:false});
  const tex=new T.CanvasTexture(cv);tex.anisotropy=4;
  u.lcd.value=tex;
  const mono='Consolas, "Courier New", monospace';
  function type(x,y,line,colour=ink,size=26,bold=false){
    g.fillStyle=colour;g.font=(bold?'bold ':'')+size+'px '+mono;g.fillText(line,x,y);
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  let previous='';
  function diagnostic(t){
    const clear=t>=37.48;
    const pause=clear?t-37.48:t-1.07;
    const frame=(clear?'ok':'fault')+Math.min(36,Math.floor(pause*18));
    if(previous===frame)return;
    previous=frame;
    const light=clear?mint:'#ff6677';
    rect(0,0,1152,480,'#121828');rect(0,0,1152,64,'#242c43');
    [light,gold,mint].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(27+i*28,30,9,0,Math.PI*2);g.fill()});
    type(134,43,'lantern  /  tests',sky,32,true);
    type(858,41,clear?'main   ✓':'main   ×',light,28,true);
    type(67,129,'$ run checks'.slice(0,5+Math.floor(pause*36)),ink,38,true);
    const labels=['NULL POINTER','USE AFTER FREE','STACK OVERFLOW'];
    for(let i=0;i<3;i++){
      if(pause<.211+i*.192)continue;
      const y=162+i*78;
      rect(53,y,1033,66,clear?'#12393c':'#411f36');
      rect(53,y,9,66,light);
      type(91,y+49,clear?'PASS':'FAIL',light,42,true);type(246,y+49,labels[i],ink,42,true);
      type(946,y+48,['*p','ptr','f()'][i],clear?mint:'#ff9086',41,true);
    }
    if(pause>.861)type(65,452,clear?'3 passed   /   0 failed':'Uncaught exception',light,31,true);
    tex.needsUpdate=true;
  }
  return function update(boat,t=-1){
    if((t>1.069&&t<3.221)||(t>37.34&&t<39.612))return diagnostic(t);
    const f=boat.freight,b=f.programming;
    const done=f.press.elapsed<.608;
    const index=done?f.order[f.press.count-1]:b.lang;
    const activity=b.building&&!done;
    const item=code[index],accent=colours[index];
    const chars=done?item.n:Math.round((Math.floor(b.hits+.725)/b.strokes)*item.n);
    const blink=boat.lap%1<.57,split=activity?Math.round(b.progress*50):Math.floor(b.hits);
    const key=[index,done,activity,chars,f.loaded,f.ready,split,blink].join('/');
    if(key===previous)return;
    previous=key;
    rect(0,0,1152,480,'#131d32');
    rect(0,0,1152,58,'#27314a');
    rect(0,437,1152,43,'#26354a');
    rect(0,58,70,379,'#18243b');
    rect(795,58,357,379,'#10192b');
    ['#ff7368','#fec367',mint].forEach((c,i)=>{
      g.beginPath();g.arc(28+29*i,29,8.6,0,Math.PI*2);g.fillStyle=c;g.fill();
    });
    rect(127,4,369,54,'#131d32');
    rect(127,0,369,5,accent);
    type(155,39,activity?'transport.log':item.file,accent,30,true);
    type(531,38,'lantern / west-quay',slate,23);
    type(829,38,'main',mint,24,true);
    type(1032,38,'UTF-8',slate,22);
    let typed=0,caret=null;
    if(activity){
      const lines=['$ inspect --route canal',...tests];
      for(let i=0;i<lines.length;i++){
        type(21,109+47*i,''+(i+1),slate,25);
        type(92,109+47*i,lines[i],i===0?sky:i*.132<=b.progress+.08?mint:slate,28);
      }
    }else{
      item.lines.forEach((line,y)=>{
        const base=114+y*54;
        type(23,base,''+(y+1),slate,24);
        let x=93;
        const n=line.reduce((sum,q)=>sum+q.word.length,0);
        if(chars>=typed&&chars<typed+n){
          rect(71,base-34,721,48,'#24314a');
          caret=[x+16.6016*(chars-typed),base];
        }
        for(const {word,c} of line){
          const cut=Math.max(0,chars-typed);
          const token=word.slice(0,cut);
          if(token)type(x,base,token,c,30,true);
          typed+=word.length;x+=word.length*16.6016;
        }
        if(y===item.lines.length-1&&chars>=typed)caret=[x,base];
      });
      if(caret&&(blink||b.progress>.01))rect(caret[0]+1,caret[1]-29,4,36,mint);
    }
    type(827,107,'WEST QUAY',slate,23,true);
    type(825,157,activity?'In transit':languages[index],activity?sky:accent,34,true);
    type(827,205,activity?'Checking route':done?'Build passed':'Compiling',done?mint:ink,24);
    rect(827,229,284,11,'#31415a');
    rect(827,229,284*(done?1:b.progress),11,done?mint:accent);
    for(let j=0;j<6;j++){
      const x=827+j*48;
      rect(x,286,36,33,j<f.loaded?'#42c3bd':'#2e435a');
      if(j>=f.loaded)rect(x+4,290,28,25,'#151e32');
    }
    type(827,366,'Loaded    '+f.loaded+' / 6',ink,26);
    type(827,405,'Waiting   '+f.ready,slate,23);
    type(24,467,done?'✓   crate released':activity?'>   running checks':'>   build --ship',done?mint:sky,23,true);
    type(828,467,activity?'telemetry':'release / '+String((done?f.press.count:b.index+1)).padStart(2,'0'),accent,23,true);
    tex.needsUpdate=true;
  };
}
