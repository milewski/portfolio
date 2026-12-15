// Check the released Blender tracks, not the original pose functions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Group,Vector3} from 'three';
import {parseReel} from './reel.js';
import {chart,backspace,strike} from './typing-score.js';
import {correction,firstFix,fixInterval,rate,score} from './typing-cues.js';
import {session} from './typing-session.js';
import {delivery} from './route.js';

const root=fileURLToPath(new URL('../studies/',import.meta.url));
const {nodes}=JSON.parse(fs.readFileSync(root+'mesh.json'));
const read=name=>{
  const b=fs.readFileSync(root+'studio/'+name+'.reel');
  return parseReel(b.buffer,b.byteOffset);
};
const daily=read('town'),replies=read('typing');
const parts=new Map(replies.tracks.map(({id})=>[id,new Group()]));
const section=name=>[...parts].filter(([i])=>nodes[i].anim[0]===name);
const find=(role,s,i)=>section(role).find(([id])=>{
  const [,side,key]=nodes[id].anim;
  return (s===undefined||s===side)&&(i===undefined||i===key);
})[1];
const coat=find('body');
const hands=[-1,1].map(s=>({s,upper:find('reach',s),elbow:find('forearm',s),paw:find('pawKeys',s),
    digits:[-1,0,1].map(i=>find('typeDigit',s,i))}));
const caps=section('keystroke').map(([id,node])=>{
  const {anim:[,side,key,name,target],p}=nodes[id];
  return {side,key,name,node,top:new Vector3(...target),rest:p[2]};
});
const byId=new Map(daily.tracks.map(tr=>[tr.id,tr]));
const day=[...parts.keys()].map(id=>byId.get(id));
const point=(node,...v)=>new Vector3(...v).multiply(node.scale).applyQuaternion(node.quaternion).add(node.position);
let maxSeam=0,minSize=100,maxSize=0,maxSpeed=0,minGap=1,error=0;
let contacts=0;
function check(tracks,frame,note,compare=false){
  for(const tr of tracks){
    const node=parts.get(tr.id),v=tr.sample(frame);
    node.position.fromArray(v);node.quaternion.fromArray(v,3).normalize();node.scale.fromArray(v,7);
  }
  const moving=caps.filter(c=>c.node.position.z<c.rest-.0003);
  assert(moving.length<=1,'two keys down at '+frame);
  for(const {s,upper,elbow,paw,digits} of hands){
    const shoulder=point(coat,-s*.324,-.013,.536);
    const wrist=point(paw,0,.092,.019);
    maxSeam=Math.max(maxSeam,shoulder.distanceTo(upper.position),point(upper,0,0,.5).distanceTo(elbow.position),
      point(elbow,0,0,.56).distanceTo(wrist));
    minSize=Math.min(minSize,upper.scale.z,elbow.scale.z);
    maxSize=Math.max(maxSize,upper.scale.z,elbow.scale.z);
    if(compare&&paw.last)maxSpeed=Math.max(maxSpeed,paw.position.distanceTo(paw.last));
    paw.last=paw.position.clone();
    const tips=digits.map(d=>point(d,0,-.127,-.084).applyQuaternion(paw.quaternion).add(paw.position));
    if(note&&note.side===s){
      assert.equal(moving.length,1,'missing key at '+frame);
      const cap=moving[0];
      assert.equal(cap.side,s);assert.equal(cap.key,note.key,cap.name+' at '+frame);
      const mark=cap.top.clone();
      mark.z-=.0106;
      error=Math.max(error,Math.min(...tips.map(t=>t.distanceTo(mark))),
        Math.abs(cap.node.position.z-cap.rest+.0106));
      contacts++;
    }
    for(const t of tips){
      if(t.z>=.824)continue;
      const c=moving[0];
      const over=c&&Math.hypot(c.top.x-t.x,c.top.y-t.y)<.035;
      minGap=Math.min(minGap,t.z-.82280564-(over?c.node.position.z-c.rest:0));
    }
  }
}
assert.equal(caps.length,72);
assert.equal(replies.fps,rate);assert.equal(daily.fps,rate);
const taps=new Map(chart.map(note=>[note.frame,note]));
for(let f=0;f<daily.length;f++){
  const note=taps.get(f);
  if(note)assert.equal(strike(f/rate),note);
  check(day,f,note,true);
}
assert.equal(contacts,288);
for(const {kind,duration,offset,mood} of replies.stage.takes){
  if(kind==='type')continue;
  const {beat}=score[mood];
  for(let f=0;f<=duration;f++){
    const cue=kind==='erase'&&f%beat===beat/2?{side:1,key:backspace}:
      kind==='repair'?correction[(f-firstFix)/fixInterval]:null;
    check(replies.tracks,offset+f,cue,f>0);
  }
}
console.log({contacts,maxSeam,minGap,error,minSize,maxSize,maxSpeed});

assert.equal(contacts,318);
assert(maxSeam<.00035,'detached elbow or cuff');
assert(minGap>-.00035,'a claw went through a key');
assert(error<.00022,'fingertip missed the contact point');
assert(minSize>.94&&maxSize<1.18,'telescoping sleeves');
assert(maxSpeed<.11,'paw jumped');
const intervals=chart.map((n,i)=>(chart[i+1]?.frame??2880)-n.frame);
assert(Math.min(...intervals)>=7&&Math.max(...intervals)<=13);
assert(chart.every((n,i)=>n.side===-chart[(i+1)%chart.length].side));
assert(new Set(chart.map(n=>n.letter)).size>=25);
for(const {kind,mood,duration,offset} of replies.stage.takes){
  if(kind==='type')continue;
  const take=score[mood][kind];
  assert.deepEqual([take.offset,take.duration],[offset,duration]);
  if(kind==='repair')continue;
  // Repeated Backspace loops and the last pose of every rebuke meet here.
  for(const tr of replies.tracks){
    const a=tr.sample(offset+duration).slice(),b=tr.sample(score[mood].erase.offset);
    assert(a.every((x,i)=>Math.abs(x-b[i])<.00028),nodes[tr.id].name+' seam, '+kind+' '+mood);
  }
}
function exercise(hz,times,symbol='x'){
  const test=session(),n=Math.floor(hz*19);
  const responses=new Set(),display=new Set();
  let input=0,max=0,sawTyping=false,busy=0;
  const timesSeen=new Set();
  for(let i=0;i<n;i++){
    const t=i/hz,boat=delivery(47.437+t);
    while(times[input]<=t){test.press(boat,1,symbol);input++}
    const take=test.step(1/hz);
    if(!take){
      if(input===times.length)sawTyping=true;
      continue;
    }
    const state=test.inspect();
    assert(take.frame>=0&&take.frame<replies.length);
    const {edit}=take.state;
    assert(edit.bad.length<=12&&edit.missing>=0&&edit.missing<=edit.original);
    max=Math.max(max,state.errors);
    display.add(edit.phase);responses.add(state.mood);
    if(t>=1&&t<5&&state.part==='erase')busy++;
    timesSeen.add(boat.freight.loaded);
  }
  assert(!test.active&&sawTyping,'failed to resume the shift');
  assert(display.has('clear')&&display.has('erase'));
  assert(test.inspect().restored>0);
  return {responses:[...responses],...test.inspect(),max,busy,passed:timesSeen.size};
}
for(const hz of [24,30,60,90,144]){
  const one=exercise(hz,[0]);
  assert.deepEqual(one.responses,[1]);
  assert.equal(one.erased,2);assert.equal(one.restored,1);
  const two=exercise(hz,[0,.29]);
  assert.deepEqual(two.responses,[1,2]);assert.equal(two.erased,4);assert.equal(two.restored,2);
  const many=exercise(hz,[0,.2,.41,.63,.84]);
  assert.deepEqual(many.responses,[1,2,3]);assert.equal(many.erased,9);assert.equal(many.restored,4);
  const spam=exercise(hz,Array.from({length:198},(_,i)=>i/30));
  assert(spam.erased>=44&&spam.max===12&&spam.busy>hz*1.4,'held key starvation');
  assert(spam.passed>=2,'cargo stopped during visitor input');
  const retry=exercise(hz,[0,.31,.64,.91,1.24,4.02,4.41,4.6,4.91]);
  assert(retry.erased>many.erased&&retry.restored>=4);
}
const cancel=session();
cancel.press(delivery(0),-1,'x');
const paused=cancel.step(0).frame;
assert.equal(cancel.step(0).frame,paused);
cancel.cancel();assert.equal(cancel.step(1/rate),null);
console.log('Unsloth · 72 switches, 48 continuous seconds, every reaction, key repeat and recovery at 24–144 Hz');
