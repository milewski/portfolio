// Survey the production triangles and Blender motion tracks in the local
// single-file site. Use --trial on studies/working.html or --file <path>.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {loadWorld} from './load.js';
import {parseReel} from './reel.js';
import {streetHeight} from './streets.js';
import {driver} from './toys-drive.js';
import {boatTraffic,clearWater} from './toys-channel.js';

const file=process.argv.indexOf('--file');
const src=file<0?new URL(process.argv.includes('--trial')?'../studies/working.html':'../lantern-post.html',import.meta.url):pathToFileURL(process.argv[file+1]);
const html=fs.readFileSync(src,'utf8');
function asset(name){
  const tag='type="application/octet-stream" id="'+name+'">';
  const start=html.indexOf(tag);
  assert.ok(start!==-1,'Missing '+name);
  return html.slice(start+tag.length,html.indexOf('</script>',start));
}
const unpack=name=>Uint8Array.from(gunzipSync(Buffer.from(asset(name),'base64'))).buffer;
globalThis.document={getElementById(id){return {textContent:asset(id),remove(){}}}};
const {world,rigs,layout,objects}=await loadWorld(new T.MeshBasicMaterial());
delete globalThis.document;
const bridge=await new GLTFLoader().parseAsync(unpack('promenade'),'');
const day=parseReel(unpack('actions'),4);
assert.equal(day.tracks.length,layout.length);

// Vertical line tests every 20 mm. Check the foot of the new arch,
// village streets, ramps and lift floors. The water and road can occupy
// the same column. Do not mistake a deck for a solid obstruction below it.
const stride=50,w=1700,h=1500;
const east=i=>(i%w)/stride-17,north=i=>9-Math.floor(i/w)/stride;
const ground=new Float32Array(w*h).fill(-1),supports=new Uint8Array(w*h),wet=new Uint8Array(w*h);
let roads=0,canals=0,lowest=12,passage=12;
const clear=[12,12];
for(let i=0;i<w*h;i++){
  const x=east(i),y=north(i),z=streetHeight(x,y,.22);
  if(z!==null){ground[i]=z;roads++}
  if(clearWater(x,y)){wet[i]=1;canals++}
}
function scan(o){
  const g=o.geometry,idx=g.index.array,v=g.attributes.position;
  const pts=new Float32Array(v.count*3),p=new T.Vector3();
  for(let j=0;j<v.count;j++){
    p.fromBufferAttribute(v,j).applyMatrix4(o.matrixWorld);
    pts[j*3]=(17+p.x)*stride;pts[j*3+1]=(9-p.y)*stride;pts[j*3+2]=p.z;
  }
  for(let j=0;j<idx.length;j+=3){
    const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3;
    const ax=pts[a],ay=pts[a+1],az=pts[a+2],bx=pts[b],by=pts[b+1],bz=pts[b+2],cx=pts[c],cy=pts[c+1],cz=pts[c+2];
    if(Math.max(az,bz,cz)<-.1||Math.min(az,bz,cz)>5)continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w,Math.ceil(Math.max(ax,bx,cx)));
    const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h,Math.ceil(Math.max(ay,by,cy)));
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(!det)continue;
    for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++){
      const i=y*w+x;
      if(ground[i]<0&&!wet[i])continue;
      const l=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,m=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,n=1-l-m;
      if(Math.min(l,m,n)<-.0001)continue;
      const z=l*az+m*bz+n*cz,delta=z-ground[i];
      if(ground[i]>=0){
        if(delta>=-.116&&delta<=.099)supports[i]=1;
        if(delta>.099){
          lowest=Math.min(lowest,delta);
          if(delta<1.04)assert.fail('Road obstruction at '+[east(i),north(i),delta,o.parent.name]);
        }
      }
      if(wet[i]&&z>-.09){
        passage=Math.min(passage,z);
        if(o.userData.role==='Lock lift'){
          const lane=east(i)<0?0:1;
          clear[lane]=Math.min(clear[lane],z);
        }
        if(z<.51)assert.fail('Tug obstruction at '+[east(i),north(i),z,o.parent.name]);
      }
    }
  }
}
world.updateMatrixWorld(true);
const animated=[];
for(const [i,o] of layout.entries()){
  animated[i]=o.anim||animated[o.parent];
  if(animated[i]||o.name==='Painted ridges'||o.name==='River')continue;
  for(const child of objects[i].children)if(child.isMesh)scan(child);
}
bridge.scene.rotation.x=Math.PI/2;bridge.scene.updateMatrixWorld(true);
for(const o of bridge.scene.children[0].children[0].children){
  if(!o.userData.role||o.userData.role==='Lock lift')o.traverse(m=>{if(m.isMesh)scan(m)});
}
for(let i=0;i<ground.length;i++){
  if(ground[i]<0||supports[i])continue;
  // Do not flag tiny seams between adjacent boards.
  let supported=false;
  for(let dx=-4;dx<=4&&!supported;dx++)for(let dy=-4;dy<=4;dy++)if(supports[i+dx+dy*w]){supported=true;break}
  if(!supported)assert.fail('Missing floor at '+[east(i),north(i)]);
}
assert.ok(roads>500000&&canals>380000&&clear.every(h=>h<2));
console.log(roads,'road samples with',lowest.toFixed(3),'m minimum headroom and',canals,'canal samples with',passage.toFixed(3),'m minimum clearance.');
console.log('Under lowered lifts, west and east',clear.map(v=>v.toFixed(3)).join(' m, '),'m.');

// Play the real port traffic. The repeated sweeps include slow devices,
// drift with zero inputs, the docked whale and a complete swing of both oars.
const swimmers=rigs.filter(({o})=>['duck','skiff','row','tug'].includes(o.anim[0]));
const actors=swimmers.map(({node})=>({node,track:day.tracks[objects.indexOf(node)]}));
const whale=swimmers.find(({o})=>o.anim[0]==='tug').node;
const traffic=boatTraffic(swimmers),craft=driver(),last=new T.Vector3();
let seed=1188,frames=0;
const random=()=>(seed=Math.imul(seed,48271)>>>0)/0x100000000;
for(const fps of [15,60]){
  for(let trial=0;trial<88;trial++){
    const x=trial<20?11.832:random()*4-2,y=trial<20?-8.68:random()*8.6-4.8;
    const a=trial<20?-Math.PI/2:random()*Math.PI*2;
    const start=trial<20?18.872+trial*.5:random()*48;
    if(!clearWater(x,y))continue;
    craft.reset(true,x,y,a);
    let keys;
    for(let i=0;i<fps*48;i++){
      const at=day.frame((start+i/fps)%48);
      for(const {node,track} of actors){
        const v=track.sample(at);
        node.position.fromArray(v);node.quaternion.fromArray(v,3).normalize();node.scale.fromArray(v,7);
      }
      if(i%(2*fps)===0){
        keys=trial<10?{forward:trial<4?1:0,turn:0}:{forward:random()>.125?1:-1,turn:random()<.5?0:random()*2-1};
      }
      const p=craft.p;
      last.copy(p);craft.tick(1/fps,keys);craft.yieldTo(traffic);
      assert.ok(clearWater(p.x,p.y));
      if(Math.abs(p.x)<4&&p.y> -7.38&&p.y<5.42)assert.ok(traffic.open(p.x,p.y));
      const side=Math.abs(p.x-whale.position.x);
      if(whale.scale.x>.74&&side<2.53){
        const gap=side<.58?1.69:side<1.45?1.42:side<2?.93:.66;
        assert.ok(Math.abs(p.y-whale.position.y)>=gap);
      }
      if(i>3)assert.ok(last.distanceTo(p)<Math.max(.28,10/fps),'Tug jumped at '+[trial,i,fps]);
      frames++;
    }
    if(trial<4)assert.ok(craft.p.x< -15.31);
  }
}
console.log(frames,'frames passed against Blender traffic.');
