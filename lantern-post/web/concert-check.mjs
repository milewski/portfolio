// Sample one frame on each side of every cut and a run of frames between.
// Use --draft to preview the edit before recording the camera and audio.
import assert from 'node:assert/strict';
import {storyboard} from './storyboard.mjs';
import {concert,cuts,first,last} from './concert.mjs';
const draft=process.argv.includes('--draft'),fromEditor=concert();
const play=draft?fromEditor:concert(true);
const poses=[];
for(let f=60*first;f<60*last;f++){
  const at=f/60,pose=play(at);
  assert(pose[2].every(Number.isFinite));
  assert(pose[2][3]>1&&pose[2][3]<8);
  const diff=pose[2].map((x,i)=>Math.abs(x-fromEditor(at)[2][i]));
  assert(Math.max(...diff)<.001,'Update the concert camera at '+at);
  if(f%28===0||cuts.includes(f)||cuts.includes(f+1))poses.push(pose);
}
console.log(cuts.length-1,'shots and',60*(last-first),'camera keys verified');
if(process.argv.includes('--proof'))await storyboard(poses,'cut-');
