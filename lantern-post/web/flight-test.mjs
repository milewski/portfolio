// Replays fixed-duration keyboard strokes independent of display refresh.
import {strict as assert} from 'node:assert';
import fs from 'node:fs';
import {terrain,aircraft} from './piloting.js';
const floor=terrain(fs.readFileSync(new URL('../studies/ceiling.bin',import.meta.url)));
const paths=[];
for(const fps of [15,30,60,120,144]){
  const drone=aircraft(floor);
  const seq=[];
  drone.reset(-7.165,-8.454,3.841);
  const input=(duration,forward=0,strafe=0,turn=0,lift=0)=>{
    for(let i=0;i<Math.round(duration*fps);i++){
      drone.advance(1/fps,{forward,strafe,turn,lift});
      const {x,y,z}=drone.p;
      assert(x>=-17.2&&x<=17.2&&y>=-13.5&&y<=9.39&&z+1e-6>=floor(x,y)&&z<=16.1,[x,y,z].join());
    }
    seq.push(drone.p.clone());
  };
  input(2,1);assert(seq[0].y>2);
  input(1,0,1);assert(seq[1].x>-2);
  input(2,1,0,0,1);assert(seq[2].z>6);
  input(1,0,0,1);input(2,1);
  assert(seq.at(-1).x>8);
  input(1,0,0,0,-1);input(2,0,-1,-1);input(1);
  const end=drone.returnHome();
  let t=0;
  while(!end(t)&&t<14)t+=1/fps;
  assert(end(t));assert(drone.p.distanceTo({x:-14.209,y:-3.534,z:4.342})<.001);
  if(!paths.length)paths.push(...seq);
  const drift=Math.max(...paths.map((p,i)=>p.distanceTo(seq[i])));
  assert(drift<.13,[fps,drift].join());
  console.log('Refresh',fps,'Hz. Max drift',drift.toFixed(3),'m. Return',t.toFixed(2),'s.');
}
