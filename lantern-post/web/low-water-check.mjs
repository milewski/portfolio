// Use the geometry and motion data from one matching, already built viewer.
// node web/low-water-check.mjs [path/to/viewer.html]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {loadWorld} from './load.js';
import {pigments} from './pigment.js';
import {parseReel,performanceDesk} from './reel.js';
import {canalLag,lakeLevel,lowWater,soundings} from './low-water.js';

const html=fs.readFileSync(process.argv[2]||new URL('../lantern-post.html',import.meta.url),'utf8');
function asset(id){
  const mark='type="application/octet-stream" id="'+id+'">',i=html.indexOf(mark);
  assert(i>=0,'Missing '+id);
  return html.slice(i+mark.length,html.indexOf('</script>',i));
}
const {paint,u}=pigments();
globalThis.document={getElementById:id=>({textContent:asset(id),remove(){}})};
const town=await loadWorld(paint);
delete globalThis.document;
const {world,rigs,layout}=town;
const daily=parseReel(Uint8Array.from(gunzipSync(Buffer.from(asset('actions'),'base64'))).buffer,4);
assert.equal(daily.tracks.length,layout.length);
const empty={tracks:[],stage:{selected:[],extra:[]}};
const desk=performanceDesk(town,{town:daily,cve:empty,bugs:empty,kraken:empty},{},paint,u);
const tide=lowWater(town,u),sand=world.getObjectByName('Mill sandbar').children.find(o=>o.isMesh);
const floor=soundings(sand.geometry);
const ray=new T.Raycaster();
ray.ray.direction.set(0,0,-1);
for(let j=0;j<51;j++){
  const x=13.9*Math.sin(3.734*j),y=-4.1+8.4*Math.cos(2.19*j);
  ray.ray.origin.set(x,y,2);
  const hit=ray.intersectObject(sand,false)[0];
  assert(hit&&Math.abs(hit.point.z-floor(x,y))<.0001,'Sand height mismatch');
}
const roles=role=>rigs.filter(r=>r.o.anim[0]===role).map(r=>r.node);
const [moby]=roles('tug'),[body]=roles('whale'),[skiff]=roles('skiff');
const freight=roles('freight'),ducks=roles('duck'),fish=roles('minnow'),bubbles=roles('pearl');
const mill=roles('spin').filter(node=>node.parent.name==='Sluice');
const actors=[moby,body,skiff,...freight,...ducks,...fish,...bubbles,...roles('clamp'),...roles('cable')];
const samples=actors.map(()=>new T.Matrix4());
function hullClearance(o){
  const mesh=o.children.find(c=>c.isMesh),tip=new T.Vector3();
  const {position,properties}=mesh.geometry.attributes;
  mesh.updateWorldMatrix(true,false);
  let lowest=Infinity;
  for(let i=0;i<position.count;i++){
    if(properties.getX(i)===15)continue;
    tip.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
    lowest=Math.min(lowest,tip.z-floor(tip.x,tip.y));
  }
  return lowest;
}
const {smoothstep:ease}=T.MathUtils;
const wake=age=>({x:0,y:-9.4,age,drain:ease(age,.2,2.3)-ease(age,8,21)});
const relative=(slot,carrier)=>slot.position.clone().sub(carrier.position).applyQuaternion(carrier.quaternion.clone().invert());
let poses=0,boxes=0,holds=0;
assert.equal(canalLag(null,false),0);
assert.equal(canalLag(wake(21),false),0);
assert.equal(lakeLevel(null),0);
for(let phase=0;phase<48;phase+=.5){
  const rest=[moby,skiff,...ducks,...fish],atRest=[],gears=[];
  for(const age of [0,.45,.87,1.19,1.44,1.81,2.3,5,7.9,9.5,12,14.5,16,18.26,20.7,21]){
    const impact=wake(age),z=lakeLevel(impact);
    const boat=desk.animate(phase+age,.18,null,-1,-1,1.57,0,null,canalLag(impact,true));
    actors.forEach((o,i)=>{o.updateMatrix();samples[i].copy(o.matrix)});
    const aboard=freight.filter(o=>o.userData.aboard);
    const before=aboard.map(o=>relative(o,moby));
    const toy=new T.Vector3(6.5,-8.73,-.074);
    tide.fit(impact,boat,toy);
    assert.equal(toy.z,Math.max(-.074+z,floor(toy.x,toy.y)-.006));
    assert.equal(u.surge.value.w,z);
    for(const [i,crate] of aboard.entries()){
      assert(before[i].distanceTo(relative(crate,moby))<1e-5,'Freight detached from deck');
      boxes++;
    }
    if(impact.drain===1){
      for(const [i,node] of rest.entries()){
        if(!atRest[i])atRest[i]=node.position.clone();
        assert(node.position.distanceTo(atRest[i])<.0001,'Moving on dry bed: '+node.name);
      }
      if(moby.scale.x>.99&&u.afloat.value<.1){
        const gap=hullClearance(body.getObjectByName('Moby • lower lip'));
        assert(gap>=-.063&&gap<0,'Moby is off the bed: '+gap);
      }
      for(const o of fish){
        const p=o.position,clearance=p.z-floor(p.x,p.y);
        assert(clearance>=.034&&clearance<.24,'Ground contact: '+o.name);
      }
      for(const o of ducks.concat(skiff)){
        const gap=hullClearance(o);
        assert(gap>=-.032&&gap<.001,'Ground contact: '+o.name+' '+gap);
      }
      assert(bubbles.every(o=>o.scale.length()<.001),'Air bubbles above dry sand');
      assert(u.pools.value.every(v=>v.w===1),'Stranded minnow');
      mill.forEach((node,i)=>{
        if(!gears[i])gears[i]=node.quaternion.clone();
        assert(node.quaternion.angleTo(gears[i])<.0001,'Free-running gear: '+node.name);
      });
      holds++;
    }
    tide.reset();
    assert.equal(toy.z,-.074);
    actors.forEach((o,i)=>{o.updateMatrix();assert(o.matrix.equals(samples[i]),'Incomplete reset: '+o.name)});
    poses++;
  }
}
tide.fit(null,null);
assert.equal(u.surge.value.z,-1);assert.equal(u.surge.value.w,0);
console.log({poses,boxes,holds,millTracks:mill.length,impactHeight:floor(0,-9.4)});
