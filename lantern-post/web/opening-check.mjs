// Match all 48 seconds of camera blocking to the path sent to Blender,
// not only the frames on either side of a cut.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {director,cuts} from './opening.js';
import {angleFor} from './lens.js';
import {shotCoordinates} from './making.js';
import {storyboard} from './storyboard.mjs';

const test=process.argv.includes('--draft');
const shots=JSON.parse(fs.readFileSync(new URL('../studies/town-camera.json',import.meta.url)));
const poses=[],cam=new PerspectiveCamera(35,16/9),aim=new Vector3();
cam.up.set(0,0,1);
for(let f=0;f<48*60;f++){
  const t=f/60,k=director(t),pose=k[2];
  assert(pose.every(Number.isFinite));
  cam.fov=shotCoordinates([...pose,angleFor(pose[3],cam.aspect)],cam.position,aim,cam.aspect);
  cam.lookAt(aim);
  const key=[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov,cam.position.distanceTo(aim)];
  if(!test)assert(key.every((v,i)=>Math.abs(v-shots[f][i])<.00001),'Update the town camera at '+t);
  if(process.argv.includes('--couriers')){
    if((t>=4.015&&t<6.18)||(t>=17.66&&t<19.89)||(t>=36.411&&t<44.761))
      if(f%15===0||cuts.some(at=>f===Math.ceil(at*60)||f===Math.ceil(at*60)-1))poses.push(k);
  }else if(f%40===0||cuts.some(at=>f===Math.ceil(at*60)||f===Math.ceil(at*60)-1))poses.push(k);
}
console.log(cuts.length-1,'shots and',48*60,'camera keys verified');
if(process.argv.includes('--proof'))await storyboard(poses,'vignette-');
