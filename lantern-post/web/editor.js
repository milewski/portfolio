import * as T from 'three';
import {languages,readyAt,period} from './freight.js';
import {strike,strokes} from './typing-score.js';

// Six source buffers on the curved LCD. Leave enough of each line in
// place to see the surrounding code and to backspace into a real word.
const files=[
  ['parcel.js','const pier = harbor.west;','const box = queue.shift();','box.tag = "JavaScript";',
   'await pier.seal(box);','await pier.load(box);','log("Crate shipped");'],
  ['manifest.ts','type Box = { id: number };','const deck: Box[] = [];','const box: Box = { id: 6 };',
   'deck.push(box);','const size = deck.length;','log("Manifest", size);'],
  ['cargo.rs','const SIZE: usize = 6;','fn main() {','    let port = "West";',
   '    let deck = [port; SIZE];','    println!("{deck:?}");','} // leave the quay'],
  ['dock.php','<?php // West quay','$item = "lantern";','$box = compact("item");',
   '$box["port"] = "West";','$tag = json_encode($box);','echo $tag, PHP_EOL;'],
  ['harbor.dart','const pier = "West Quay";','const title = Text(pier);','const icon = Icon(Icons.map);',
   'const tile = ListTile(','  leading: icon,','  title: title);'],
  ['quay.dart','final pier = "West";','final boxes = <String>[];','boxes.add("Lamps");',
   'boxes.add("Maps");','final tag = boxes.join();','print("$pier: $tag");']
];
// The compiler works through the crossing. Unsloth uses the same
// editor to exercise the quay's sensors, manifests, locks and lights.
const checks=[
  ['Sensors','wake("starboard");','readDepth(3.5);','sample("tide", 8);','expectRange(2, 4);','checkWind("SW");','verify("sensors");'],
  ['Manifest','scan("hold");','readSeal("A6");','checkLabels(6);','weigh("deck");','matchCargo("west");','verify("manifest");'],
  ['Canal lock','openGate("west");','watch("sluice");','checkLevel(2.8);','testLatch(4);','readGauge("canal");','verify("lock");'],
  ['Lanterns','wake("lamps");','setBeam("amber");','flash("pier", 3);','pollLight(12);','checkSignal("OK");','verify("lanterns");']
];
const colours=['#ffc064','#85bcff','#ff8f6e','#ceb4ff','#68d3ff','#69e4cc'];
const ink='#f5f3e9',mint='#72edc6',sky='#82cffb',slate='#95acc6',gold='#ffd184',red='#ff8086';
const keywords=new Set(['const','type','await','let','fn','echo','final','php']);
function parse(line){
  let from=0;
  const words=line.match(/\/\/.*|"[^"]*"|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|./g).map((word,i,all)=>{
    const c=keywords.has(word)?'#efadff':word.startsWith('//')?slate:word[0]==='"'?gold:
      all[i+1]==='('||all[i+1]==='!'?mint:/^[A-Z$]/.test(word)?sky:/^\d/.test(word)?'#ffa181':
      /^[^a-z]/.test(word)?'#b5c9e6':ink;
    const token={word,c,from};
    from+=word.length;
    return token;
  });
  const ends=[];
  for(let i=0;i<line.length;i++)if(line[i]!==' ')ends.push(i+1);
  return {words,ends};
}
const buffers=[...files,...checks].map(([, ...lines])=>lines.map(parse));
const start=readyAt[0]-period;
const checkSpan=(48+start-readyAt[5])/checks.length;
// Count the actual key contacts in a passage, including those crossing
// the loop boundary. Seeking to a frame reproduces the same partial line.
function contactsBefore(t){
  const before=t-1e-6;
  return Math.floor(before/48)*strokes+strike(before).serial+1;
}
function cursor(lap,program,check,lines){
  const span=check<0?(readyAt[program.index]-(readyAt[program.index-1]??start)):checkSpan;
  const age=check<0?program.age:checkSpan*(program.progress*checks.length-check);
  const first=contactsBefore(lap-age);
  const count=contactsBefore(lap-age+span)-first;
  // At a release exactly on a keyframe the press can round down to
  // the outgoing crate while the keyboard rounds up to the new stroke.
  const hit=Math.min(count,Math.max(0,strike(lap).serial-first+1));
  const row=Math.max(0,Math.ceil(hit*lines.length/count)-1);
  const begin=Math.floor(row*count/lines.length);
  const size=Math.floor((row+1)*count/lines.length)-begin;
  const ends=lines[row].ends;
  // Seed the row with four non-space characters and reveal the rest in
  // small groups. A tap never goes to whitespace alone.
  const column=ends[3+Math.round((ends.length-4)*(hit-begin)/size)];
  return {row,column};
}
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
  const fontSize=37,margin=84,rail=842;
  g.font='bold '+fontSize+'px '+mono;
  const cell=g.measureText('M').width,capacity=Math.floor((rail-margin-18)/cell);
  function disk(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  function header(index,accent){
    rect(0,0,1152,480,'#111b2e');
    rect(0,0,1152,64,'#202d44');
    [red,gold,mint].forEach((c,i)=>disk(31+31*i,32,9,c));
    rect(135,0,401,64,'#111b2e');
    rect(135,0,401,6,accent);
    type(161,45,'<>',accent,33,true);
    type(224,44,files[index][0],ink,33,true);
    // Branch glyph next to the working tree.
    g.beginPath();g.moveTo(666,47);g.lineTo(666,19);
    g.moveTo(666,40);g.quadraticCurveTo(685,40,685,24);
    g.lineWidth=4;g.strokeStyle=mint;g.stroke();
    for(const [x,y] of [[666,19],[666,47],[685,24]])disk(x,y,5,mint);
    type(705,43,'main',mint,30,true);
    rect(rail,0,1152-rail,480,'#0d1729');
    rect(rail,0,2,480,'#2b3c52');
    type(876,46,'WEST QUAY',slate,30,true);
  }
  function line(words,y,limit,missing,bad,repair,active,colour){
    const from=active?Math.max(0,limit+Math.max(bad.length,missing)-capacity):0;
    const x=i=>margin+(i-from)*cell;
    if(active){
      rect(0,y-41,rail,54,bad?'#442338':'#21334e');
      rect(0,y-41,7,54,colour);
    }
    for(const token of words){
      const lo=Math.max(from,token.from),hi=Math.min(limit,token.from+token.word.length);
      if(hi<=lo||token.word===' ')continue;
      const text=token.word.slice(lo-token.from,hi-token.from);
      type(x(lo),y,text,token.c,fontSize,true);
      if(repair&&hi>limit-repair){
        const a=Math.max(lo,limit-repair);
        type(x(a),y,text.slice(a-lo),mint,fontSize,true);
      }
    }
    if(!active)return;
    if(bad){
      const width=cell*bad.length;
      rect(x(limit),y-37,width,42,'#972f4b');
      type(x(limit),y,bad,'#fff1db',fontSize,true);
      g.beginPath();g.moveTo(x(limit),y+8);
      for(let k=0;k<width;k+=12){
        g.lineTo(x(limit)+k+6,y+4);g.lineTo(x(limit)+k+12,y+8);
      }
      g.strokeStyle=red;g.lineWidth=3;g.stroke();
    }
    for(let j=0;j<missing;j++)rect(x(limit+j)+3,y+5,cell-6,4,gold);
    rect(x(limit+bad.length)+1,y-35,5,42,colour);
  }
  function report(f,program,status,colour,accent){
    type(875,110,languages[program.lang],accent,40,true);
    type(875,164,status,colour,28,true);
    rect(876,188,244,12,'#2d4159');
    rect(876,188,244*program.progress,12,accent);
    // Six cargo slots mirror the crane, even while the cursor is held.
    for(let j=0;j<6;j++){
      const x=874+j*43,loaded=j<f.loaded;
      rect(x,261,35,34,loaded?mint:'#425875');
      if(!loaded)rect(x+4,265,27,26,'#0d1729');
      else rect(x+14,261,7,13,'#269d94');
    }
    type(875,349,'Loaded  '+f.loaded+' / 6',ink,30,true);
    type(875,398,'Waiting '+f.ready,slate,29,true);
  }
  return function update(boat,t=-1){
    if((t>1.069&&t<3.221)||(t>37.34&&t<39.612))return diagnostic(t);
    const f=boat.freight,edit=boat.typing?.edit;
    const lap=edit?.start??boat.lap,program=(edit?.base??f).programming;
    const index=program.lang,accent=colours[index];
    const check=program.building?Math.min(checks.length-1,Math.floor(program.progress*checks.length)):-1;
    const sent=!edit&&f.press.elapsed<.608?f.order[f.press.count-1]:-1;
    const state=[strike(lap).serial,index,check,sent,f.loaded,f.ready];
    if(edit)state.push(edit.token,edit.phase,edit.bad,edit.missing,edit.mood,edit.tick);
    const key=state.join('/');
    if(key===previous)return;
    previous=key;
    const lines=buffers[check<0?index:files.length+check];
    const {row,column}=cursor(lap,program,check,lines);
    const phase=edit?.phase,clear=phase==='clear';
    const bad=clear?'':edit?.bad??'',missing=clear?0:edit?.missing??0;
    const repair=phase==='repair'||clear?edit.original-missing:0;
    const colour=bad?red:missing?gold:edit||sent>=0?mint:sky;
    let status=check<0?'Compiling':'Testing';
    let note=check<0?'> build --ship':'> test  /  '+checks[check][0];
    if(sent>=0){
      note='✓  '+languages[sent]+' crate released';
    }else if(edit){
      if(clear){
        status='Passed';note='✓  Checks passed';
      }else if(phase==='repair'||missing){
        status='Restoring';note='> restoring line '+(row+1);
      }else if(phase==='erase'){
        status='Correcting';note='> removing input';
      }else{
        status='Syntax error';
        note=['','Unexpected input','Invalid token','Parse stopped'][edit.mood]+' on line '+(row+1);
      }
    }
    header(index,accent);
    for(let i=0;i<lines.length;i++){
      const y=110+59*i,active=i===row;
      const limit=active?column-missing:Infinity;
      g.globalAlpha=i>row?.68:1;
      line(lines[i].words,y,limit,missing,bad,active?repair:0,active,colour);
      type(27,y,String(i+1),active?colour:slate,27,true);
    }
    g.globalAlpha=1;
    report(f,program,status,colour,accent);
    rect(0,427,1152,53,bad?'#492539':'#21344d');
    type(25,464,note,colour,29,true);
    type(875,464,'Ln '+(row+1)+'  Col '+(column-missing+bad.length+1),ink,27,true);
    tex.needsUpdate=true;
  };
}
