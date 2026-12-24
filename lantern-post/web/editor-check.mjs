// Exercise the real LCD drawing pass without Chrome, WebGL or a packaged scene.
import assert from 'node:assert/strict';
import {terminal} from './editor.js';
import {delivery} from './route.js';
import {languages,period,readyAt,seedFreight} from './freight.js';
import {chart} from './typing-score.js';

const text=[];
const pen={
  measureText:()=>({width:21}),
  fillText(word,x,y){
    assert(Number.isFinite(x+y)&&x>=0&&x<1152&&y>0&&y<480,word);
    text.push(word);
  },
  fillRect(){},beginPath(){},arc(){},fill(){},stroke(){},
  moveTo(){},lineTo(){},quadraticCurveTo(){}
};
globalThis.document={createElement:()=>({getContext:()=>pen})};
const u={lcd:{}},update=terminal(u),screen=u.lcd.value;
delete globalThis.document;
const caret=()=>text.find(s=>s.startsWith('Ln '));
function paint(boat,bugTime){
  text.length=0;
  const before=screen.version;
  update(boat,bugTime);
  assert.equal(screen.version,before+Number(!!text.length));
  update(boat,bugTime);
  assert.equal(screen.version,before+Number(!!text.length),'duplicate upload');
}

const contacts=new Set(chart.map(k=>k.frame));
// Begin with the first file of a manifest, which starts before the
// animation's loop seam. Subsequent trips can use a different order.
const start=Math.round((48+readyAt[0]-period)*60);
for(const seed of [0,9921]){
  seedFreight(seed);
  const files=new Set(),passes=new Set(),begin=screen.version;
  let contact=0,last;
  for(let i=0;i<48*60;i++){
    const boat=delivery((i+start)/60+1e-8),f=boat.freight;
    paint(boat);
    if(contacts.has((i+start)%(48*60))){
      assert(caret()&&caret()!==last,'stationary caret at contact '+contact);
      contact++;
    }
    if(!text.length)continue;
    last=caret();
    assert(/^Ln [1-6]  Col [0-9]+$/.test(last));
    assert(text.includes(languages[f.programming.lang]));
    assert(text.includes('Loaded  '+f.loaded+' / 6')&&text.includes('Waiting '+f.ready));
    assert(!text.includes('Syntax error'));
    files.add(text.find(s=>/\.(js|ts|rs|php|dart)$/.test(s)));
    for(const label of text)if(label.startsWith('> test'))passes.add(label);
  }
  assert.equal(contact,chart.length);
  assert(files.size===6&&!files.has(undefined)&&passes.size===4);
  assert(screen.version-begin<340,'too many LCD uploads per lap');
  console.log(contact,'contacts,',screen.version-begin,'texture uploads');
}

// The fifth release can fall on either side of a strike after a loop.
for(const time of [9.05,57.05,105.05])paint(delivery(time));

// Cross the loop join and release another crate while repairing an edit.
const origin=delivery(47.2);
paint(origin);
const [row,col]=caret().match(/\d+/g).map(Number);
const edit={start:origin.lap,base:origin.freight,token:41,bad:'a?$//b9.+0[]',
  original:4,missing:0,phase:'typo',mood:2,tick:12};
const boat=delivery(53);
boat.typing={edit};
function verify(phase,bad,missing){
  Object.assign(edit,{phase,bad,missing});
  paint(boat);
  assert.equal(caret(),'Ln '+row+'  Col '+(col+bad.length-missing));
  assert(text.includes(languages[edit.base.programming.lang]));
  assert(text.includes('Waiting '+boat.freight.ready));
  if(bad)assert(text.includes(bad));
}
verify('typo',edit.bad,0);
assert(text.includes('Syntax error'));
verify('look',edit.bad,0);
while(edit.bad)verify('erase',edit.bad.slice(0,-1),0);
for(let n=1;n<=4;n++)verify('erase','',n);
for(let n=3;n>=0;n--)verify('repair','',n);
verify('clear','',0);
assert(text.includes('Passed'));
boat.typing.edit=null;
paint(boat);
assert(text.includes(languages[boat.freight.programming.lang]));
paint(boat,2.56);assert(text.includes('FAIL')&&text.includes('NULL POINTER'));
paint(boat,39);assert(text.includes('PASS')&&text.includes('USE AFTER FREE'));
console.log('Wrong input, over-erase, repair, handoff and bug diagnostics passed');
