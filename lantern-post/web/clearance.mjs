// Sweep the actual exported surfaces through the choreography. Exclude stylised
// foam, spray and wake threads, all of which can safely touch other props.
import * as T from 'three';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {MeshBVH} from 'three-mesh-bvh';
import {inkCues,inkDuration} from './ink-score.js';
import {swarmDuration} from './swarm-score.js';
import {watchPath} from './watch-path.mjs';
import {parseReel,acting,performanceDesk} from './reel.js';
import {advance} from './action.js';
import {reactions} from './panic.js';
import {cues,duration,villageDelta,fastForward} from './incident-score.js';
process.chdir(fileURLToPath(new URL('../studies/',import.meta.url)));
const kraken=process.argv.find(a=>a.startsWith('kraken='));
const doc=JSON.parse(fs.readFileSync('mesh.json')),town=fs.readFileSync('mesh.dat');
const buf=town;
const bytes=new DataView(buf.buffer,buf.byteOffset,buf.length),rigs=[];
const all=doc.nodes.map((o,id)=>{
  const node=new T.Group();node.name=o.name;
  node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
  if(o.targets)node.weights=o.targets.map(()=>0);
  if(o.anim)rigs.push({o,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
  return {node,o,id,box:new T.Box3()};
});
for(const a of all)if(a.o.parent>=0)all[a.o.parent].node.add(a.node);
function shape(a){
  if(a.geo||a.empty)return;
  const {o}=a;
  if(!o.count){a.empty=true;return}
  const geo=new T.BufferGeometry(),pos=new Float32Array(3*o.count),indices=[];
  for(let i=0;i<o.count;i++){
    for(let k=0;k<3;k++)pos[i*3+k]=bytes.getInt16(o.offset+i*16+2*k,true)*o.span/32760;
  }
  for(let i=0;i<o.length;i+=3){
    const off=o.offset+o.count*16+i*4,n=bytes.getUint32(off,true);
    if([9,12,14,15,16,17].includes(bytes.getUint8(o.offset+16*n+12)))continue;
    indices.push(n,bytes.getUint32(off+4,true),bytes.getUint32(off+8,true));
  }
  if(!indices.length){a.empty=true;return}
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(indices);
  geo.boundsTree=new MeshBVH(geo,{maxLeafSize:12});
  if(o.targets){
    a.basis=pos.slice();
    a.deltas=o.targets.map((_,i)=>new Float32Array(buf.buffer,buf.byteOffset+o.morphOffset+i*o.count*24,3*o.count));
  }
  a.geo=geo;
}
function family(name,children=true){
  const parent=all.find(a=>a.o.name===name);
  if(!parent)throw Error('unknown mesh '+name);
  return all.filter(a=>{
    for(let i=a;i;i=all[i.o.parent]){
      if(i===parent){shape(a);return a.geo}
      if(!children)return false;
    }
    return false;
  });
}
const moby=family('Moby Dock').filter(a=>!a.o.name.includes('spray'));
const cargo=all.filter(a=>a.o.anim?.[0]==='freight'),pilot=family('Traefik • line up');
cargo.forEach(shape);
const terminals=family('UltraGear • 38GN950');
const legs=family('Unsloth • seated legs'),stool=family('Drafting stool');
const typist=all.filter(a=>a.o.name==='Sloth / head'||a.o.name.startsWith('Unsloth • '));
const sweater=all.filter(a=>a.o.anim?.[0]==='body'&&a.o.anim[2]==='type');
[...typist,...sweater].forEach(shape);
const raft=family('Packet canoe'),ducks=all.filter(a=>a.o.name==='Duckling'||a.o.name==='Mallard'||a.o.name==='Look for crumbs');
ducks.forEach(shape);
const rabbit=family('Express • RabbitMQ'),ollama=family('Express • Ollama'),php=family('Express • elePHPant'),
  green=family('FrankenPHP • parade'),bridge=[...rabbit,...ollama,...php,...green];
const mill=family('Windmill sails'),tower=family('Copper sail mill',false);
const signs=[...family('Node.js • carved guide'),...family('Linux • carved guide')];
const red=family('Mountain lift Redis'),blue=family('Mountain lift PostgreSQL');
const streets=all.filter(a=>['River walls','The valley','The courier house','The tea room','Hillside cottage','Node.js • carved guide',
  'Linux • carved guide','Copper sail mill','Bell & packet exchange','Farm stand','Market • gramophone','Gramophone • horn','Letter reader','Mill race','Owl / head','West • shelter','East • shelter',
  'Parcel desk','Print shed','West • leaf 1','West • leaf -1','East • leaf 1','East • leaf -1','SQLite • dispatch ledger','Windmill sails','Machine room'].includes(a.o.name));
streets.forEach(shape);
const crossings=[...family('Vermilion bridge',false),...family('Spray walk')];
const above=bridge.filter(a=>!['Hoof','ElePHPant • step','FrankenPHP • step','FrankenPHP • foreleg','FrankenPHP • hind leg','RabbitMQ • axle'].includes(a.o.name));
const guards=family('Kite • printed guards'),board=family('Kite • flight deck'),instrument=family('Ferris • iron');
const shop=family('Parcel desk'),hands=family('Ferris • soldering pincer').concat(family('Ferris • assembly pincer'));
const pairs=[
 ['fieldwork',family('PlatformIO • field kit'),[...guards,...rabbit,...family('Canal angler'),...family('Print shed')]],
 ['delivery',guards.filter(a=>a.o.name.includes('05')||a.o.name.includes('02')),[...family('Gantry turret'),...cargo,...family('West bank • test bench'),...family('Millwrights’ wharf'),...family('Mountain lift Redis'),...family('Kite • airmail depot'),...family('Packet canoe'),...moby,...family('Build press')]],
 ['ferryframe',guards,[...streets.filter(a=>!['Parcel desk','Print shed','River walls'].includes(a.o.name)&&a.geo),...ollama,...php]],
 ['pocket',guards,family('Print shed')],
 ['head',guards,family('Ferris • engineer')],
 ['load',guards,rabbit],
 ['hands',hands,board],
 ['fly',board,guards],
 ['test',board,family('Ferris • engineer')],
 ['drive',board,[...family('Gantry turret'),...family('Gantry turret',false),...cargo]],
 ['bench top',board,family('Parcel desk',false)],
 ['holder',hands,[...family('Parcel desk',false),...family('Ferris • counter',false)]],
 ['goggles',[...family('Ferris • inspector')],[...hands,...board,...instrument,...guards,...family('Ferris • engineer')]],
 ['roads',bridge,streets.filter(a=>a.geo&&a.o.name!=='River walls')],
 ['rockwork',above,family('River walls')],
 ['verge',bridge,family('Autumn garden')],
 ['paths',above,crossings],
 ['saddles',ollama,php],
 ['cheeks',family('Mona • lookout',false),family('Ollama • head')],
 ['whiskers',ollama.filter(a=>a.o.name==='Mona • whiskers'),
   [...family('Ollama • head'),...family('Ollama • saddle mail',false)]],
 ['carrier',rabbit,[...ollama,...php]],
 ['north ferry',family('Spray walk'),raft],
 ['whale port',moby,family('Millwrights’ wharf')],
 ['flukes',family('Moby • flukes'),[...pilot,...cargo]],
 ['marshal visor',pilot.filter(a=>a.o.name==='Traefik • paddle'),family('Traefik • watch the load')],
 ['marshal wands',family('Traefik • paddle'),all.filter(a=>a.o.name==='Traefik • paddle'&&a.o.anim[1]===1)],
 ['hoist',pilot,cargo],['crane',pilot,family('Gantry turret')],['boats',moby,raft],['wildlife',raft,ducks],
 ['lane one',ollama,php],['lane two',ollama,rabbit],['lane three',php,rabbit],['rotor',mill,[...bridge,...signs,...red,...blue]],
 ['mill',tower,[...bridge,...signs,...blue,...red]],['signs',signs,bridge],['lifts',blue,red],
 ['sloth',family('Sloth / head'),family('The courier house',false)],
 ['belfry',family('Bell & packet exchange',false),[...bridge,...signs,...blue,...red]],
 ['desk',[...family('Ferris • iron'),...family('Ferris • assembly pincer')],family('Machine room',false)],
 ['writing tools',[...family('Ferris • iron'),...family('Ferris • soldering pincer'),...family('Ferris • assembly pincer')],family('SQLite • dispatch ledger')],
 ['forearms',family('Ferris • assembly pincer'),family('Ferris • soldering pincer')],
 ['forehead',family('Ferris • engineer'),[...family('Ferris • assembly pincer'),...family('Ferris • soldering pincer'),...family('Ferris • iron')]],
 ['bench',family('West bank • test bench'),[...moby,...family('Terraform quay'),...family('West lock')]],
 ['hardware',family('Keychron • 87 switches'),[...family('ROG Astral • test cradle'),...family('Crosshair • bench test')]],
 ['field kit',[...board,...guards],[...family('Gantry turret'),...family('Canal angler')]],
 ['trunk',family('FrankenPHP • trunk'),family('FrankenPHP • PHP 8 charm')],
 ['pier',family('Terraform quay',false),moby],
 ['forecourt',moby,[...family('The valley',false),...family('Print shed'),...family('Canal angler'),...family('Sluice')]],
 ['traffic',moby,ducks],
 ['deck',family('Vermilion bridge'),raft],
 ['fence',[...family('Lantern rails north'),...family('Lantern rails south')],[...bridge,...mill]],
 ['roof',[...family('The courier house',false),...family('The tea room',false)],[...bridge,...pilot]],
 ['parcel',cargo,[...family('Parcel desk'),...family('Machine room')]],
 ['headroom',cargo,[...family('Moby • breath',false)]],
 ['stool clearance',legs,[...stool,...family('Machine room',false)]],
 ['stool frame',stool,[...family('Machine room',false),...family('The courier house',false),...family('Machine room • marigolds')]],
 ['stool movement',stool,typist.filter(a=>!legs.includes(a)).concat(sweater)],
 ['ultragear',terminals,[...typist,...family('ZSA Moonlander'),...family('The courier house',false),...family('Build press')]],
 ['planter',family('Machine room • marigolds'),[...terminals,...family('Machine room',false),...family('West bank • test bench')]],
 ['panel',family('UltraGear • curved display'),family('Machine room',false)],
 ['stands',family('UltraGear • V stand'),family('Machine room',false)],
 ['rotation',cargo,[...family('Gantry turret',false),...family('Travelling sheave'),...family('Cable')]],
 ['cruising',[...moby,...cargo],[...family('West lock'),...family('East lock')]],
 ['ducklings',ducks.slice(0,2),ducks.slice(2)],
 ['siblings',ducks.slice(2,4),ducks.slice(4)],
 ['lastPair',ducks.slice(4,6),ducks.slice(6)],
 ['gardens',moby,[...family('Autumn garden',false),...family('River walls',false)]],
 ['windmill and bridge',mill,family('Vermilion bridge',false)],
 ['record player',family('Market • gramophone'),family('The tea room',false)],
 ['badges',family('Slonik • car badge'),family('Mountain lift Redis',false)]
];
// The school shares the shallow channel with the mill, the mailboat
// and the whale. Include the tail pivots in each fish's occupied space.
const shoal=family('Beneath the canal');
const minnows=all.filter(a=>a.o.anim?.[0]==='minnow').map(a=>family(a.o.name));
const bed=shoal.filter(a=>!['minnow','rudder'].includes(a.o.anim?.[0]));
const passing=[...moby,...raft,...ducks,...family('Mill race'),...family('Canal angler'),...family('Leaping koi')].filter(o=>o.geo);
pairs.push(['shoal & traffic',shoal,passing]);
for(const [i,fish] of minnows.entries()){
  pairs.push(['shoal '+(i+1),fish,[...minnows.slice(i+1).flat(),...bed]]);
}
// The encounter lives on the two illustrated pages. This sweep checks the
// underlying action. The six foreground tracks are read in freight-check.
if(kraken)for(let i=0;i<cargo.length-1;i++)pairs.push(['cargo '+i,[cargo[i]],cargo.slice(i+1)]);
// The balloon envelopes and their cotton cords are part of the physical
// set. Survey all five against one another, the other couriers, the towpath
// and the passing air traffic, including while the ring is parked.
const fan=family('Festival • balloon fan'),organ=family('Festival • orchestra box');
const walker=family('Express • elePHPant');
const cotton=fan.filter(p=>p.o.name.startsWith('Balloon • line '));
const sails=fan.filter(p=>!cotton.includes(p)&&p.o.name!=='Balloon • keeper');
const duo=family('Duo • language courier');
const flyers=all.filter(o=>['Folded dispatch','Peacock butterfly','Wing'].includes(o.o.name)).concat(duo);
flyers.forEach(shape);
const maestro=family('Composer • travelling seat');
const bodyParts=php,frank=green.filter(o=>!maestro.includes(o));
const novel=family('Nova • held sphere');
const hardware=organ.filter(o=>o.o.name!=='Festival • orchestra box');
for(const [i,f] of sails.entries()){
  pairs.push(['silk '+i,[f],sails.slice(i+1).concat(cotton.filter(c=>!c.o.name.endsWith(' '+(i+1))))]);
}
pairs.push(
 ['march traffic',green,[...ollama,...rabbit,...php,...blue,...red,...fan]],
 ['march rail',green,[...family('Lantern rails north'),...family('Lantern rails south')]],
 ['march stage',frank,organ],
 ['march sky',green,[...guards,...flyers.filter(o=>o.geo)]],
 ['march arms',maestro.filter(o=>o.o.name==='Composer • cue'),frank],
 ['march boots',maestro,[...family('FrankenPHP • head'),...family('FrankenPHP • tail')]],
 ['festival rails',[...fan,...walker],family('Lantern rails north').concat(family('Lantern rails south'))],
 ['festival streets',fan,streets.filter(o=>o.geo).concat(blue,red,signs,ollama,rabbit)],
 ['festival stage',organ,[...ollama,...rabbit,...bodyParts]],
 ['festival passage',[...fan,...walker,...organ],[...raft,...ducks,...guards,...moby,...flyers.filter(o=>o.geo)]],
 ['festival rope',[...sails,...cotton],[...walker,...organ]],
 ['festival baton',maestro,hardware],
 ['festival gesture',maestro.filter(o=>o.o.name==='Composer • cue'),
    [...maestro.filter(o=>o.o.name==='Composer • count in'),...family('FrankenPHP • head')]],
 ['festival hooves',novel,bodyParts.filter(o=>o.o.name==='ElePHPant • step')],
 ['festival orbit',novel,family('elePHPant • mount',false)]
);
// Inspect both envelopes of the animated wings, including their Blender
// shape keys. The paper monster lives above the viewport, in its own pass.
const feathers=duo.filter(p=>p.o.feathers);
pairs.push(['Duo wings',feathers,duo.filter(p=>['bag','crest','leg','foot','iris','lid','zip','tail'].includes(p.o.anim?.[1]))]);
const subset=process.argv.find(a=>a.startsWith('only='))?.slice(5)??(process.argv.includes('promenade')?'promenade':undefined);
const include=new RegExp(subset||'');
if(include.test('Duo airspace')){
  const neighbours=all.filter(a=>a.o.count&&!duo.includes(a));
  neighbours.forEach(shape);
  pairs.push(['Duo airspace',duo,neighbours.filter(a=>a.geo)]);
}

// Check the exported deck against the deformed flippers and cargo. The
// crossing follows the sampled whale position, including the escape take.
// node web/clearance.mjs 30 guide only=promenade
let promenadeStep;
if(subset&&include.test('promenade')){
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const {promenade}=await import('./promenade.js');
  const payload=new Uint8Array(fs.readFileSync('../promenade.glb'));
  const glb=await new GLTFLoader().parseAsync(payload.buffer,'');
  const show=promenade(glb,{world:new T.Group(),names:[''],paint:new T.MeshBasicMaterial()});
  const supports=[];
  show.scene.traverse(node=>{
    if(!node.isMesh)return;
    const geo=node.geometry;
    geo.boundsTree=new MeshBVH(geo,{maxLeafSize:12});
    supports.push({o:{name:node.userData.name??node.name},geo,node,box:new T.Box3()});
  });
  const swimmer=all.find(a=>a.o.name==='Moby Dock').node,point=new T.Vector3();
  promenadeStep=t=>{
    const clock=kraken?inkCues(t,origin).scene:incident?origin+villageDelta(t):bugs?origin+t:t;
    show.tick(clock,incident?t:-1,16/9,swimmer.getWorldPosition(point));
    show.scene.updateMatrixWorld();
  };
  const traffic=[...moby,...pilot,...cargo,...guards,...board,...raft,...duo,...family('Canal angler')].filter(a=>a.geo);
  pairs.push(['promenade',supports,traffic],['promenade tower',family('West bank • test bench'),traffic.concat(family('Gantry turret'))]);
}
if(subset)for(let j=pairs.length-1;j>=0;j--)if(!include.test(pairs[j][0]))pairs.splice(j,1);
const selected=new Set(pairs.flatMap(([,a,b])=>a.concat(b)));
const mid=new T.Matrix4(),found=new Map();
const hz=Number(process.argv[2]||16);
const incident=process.argv.find(a=>a.startsWith('incident='));
const bugs=process.argv.find(a=>a.startsWith('bugs='));
const origin=incident?Number(incident.slice(9)):kraken?Number(kraken.slice(7)):bugs?Number(bugs.slice(5)):0;
// The independent desk actions use town part IDs. Their parent and the
// stool stay at rest. Include the last pose of the final correction.
const keys=process.argv.includes('typing')?take('typing'):null;
const length=keys?keys.length/keys.fps:incident?duration:kraken?inkDuration:bugs?swarmDuration:48;
const from=Number(process.argv.find(arg=>arg.startsWith('from='))?.slice(5)??0);
const to=Number(process.argv.find(arg=>arg.startsWith('to='))?.slice(3)??length);
if(!(from>=0&&from<to&&to<=length))throw Error('Invalid sweep interval');
const objects=all.map(o=>o.node);
function take(name){
  const blob=fs.readFileSync('studio/'+name+'.reel');
  return parseReel(blob.buffer,blob.byteOffset);
}
// Check a scare starting at a different point in the route, with the
// same Blender tracks and local pose blending as the interactive viewer.
function playback(){
  const motions={town:take('town')};
  for(const edition of ['cve','bugs','kraken']){
    const reel=motions[edition]=take(edition);
    // The separate paper stage needs no decorative copies of its props
    // for testing the moving village. Keep each pivot and parent intact.
    reel.stage.extra=reel.stage.extra.map(({name,parent})=>({name,parent}));
  }
  return performanceDesk({objects,layout:doc.nodes,world:objects[0]},motions,{},null,{outbreak:{},swarm:{}});
}
const play=!kraken&&!incident&&!bugs&&!process.argv.includes('guide')?acting(keys||take('town'),objects):null;
const live=bugs||(incident&&process.argv.includes('live'))?playback():null;
const cast=incident&&!live?reactions({objects,rigs}):null;
if(bugs&&process.argv.includes('lens')){
  watchPath(hz,origin,live,all,shape,process.argv.includes('full'),take('town'));
  process.exit(0);
}
// Retain a separate contact report for the three real joints. A contact
// outside its assembly window is still an error, as is any unrelated mesh.
const joints=new Map();
function seated(label,first,second,at){
  if(label==='pocket')return first==='Layer 01 • skids'&&second==='Build plate'&&at>.1&&at<7.4;
  if(label==='hands')return first==='Ferris • upper jaw'&&second==='Kite • flight deck'&&at>16.39&&at<26.75;
  if(label==='fly')return first==='Kite • flight deck'&&/^Layer 0[2-5] • (spine|rotor [1-4])$/.test(second)&&at>26.3&&at<47.48;
  return false;
}
// Encounters can desynchronise the dock clock and the flight clock. Compare
// every point of the flight with every phase of the dock, independently.
function sweptAirspace(){
  const fixed=family('The valley',false).concat(family('The courier house',false)).concat(family('The tea room',false),family('Machine room',false),family('Lantern rails south'),family('Print shed',false));
  const groups=[cargo,moby,family('Gantry turret'),family('Canal angler'),raft,fixed];
  const pod=guards.concat(board),data=[];
  function position(t){
    if(play)play(t);else advance(rigs,t);
    all[0].node.updateMatrixWorld();
  }
  const snapshot=o=>({
    matrix:o.node.matrixWorld.clone(),geo:o.geo,o:o.o,
    box:o.geo.boundingBox.clone().applyMatrix4(o.node.matrixWorld)
  });
  const bounds=row=>row.reduce((b,o)=>b.union(o.box),new T.Box3());
  for(let f=0;f<hz*48;f++){
    position(f/hz);
    for(const group of groups){
      if(f&&group===fixed)continue;
      const meshes=group.filter(o=>o.geo&&o.node.matrixWorld.determinant()>.0001).map(snapshot);
      data.push({meshes,box:bounds(meshes),t:f/hz});
    }
  }
  const box=new T.Box3(),mat=new T.Matrix4();
  const contacts=new Map();
  for(let f=31*60;f<45*60;f++){
    position(f/60);
    const ship=pod.filter(o=>o.node.matrixWorld.determinant()>.0001).map(snapshot);
    box.copy(bounds(ship));
    const inverse=new T.Matrix4();
    for(const {meshes,box:other,t} of data){
      if(!other.intersectsBox(box))continue;
      for(const prop of meshes){
        if(!prop.box.intersectsBox(box))continue;
        inverse.copy(prop.matrix).invert();
        if(!prop.geo.boundsTree.intersectsBox(box,inverse))continue;
        for(const part of ship){
          if(!part.box.intersectsBox(prop.box))continue;
          const id=part.o.name+' / '+prop.o.name;
          mat.copy(part.matrix).invert().multiply(prop.matrix);
          if(!part.geo.boundsTree.intersectsGeometry(prop.geo,mat))continue;
          const row=contacts.get(id)||{first:f/60,phase:t};
          row.last=f/60;contacts.set(id,row);
        }
      }
    }
  }
  for(const [key,row] of Array.from(contacts).slice(0,30))console.log(key,row.first,row.last,'phase',row.phase);
  console.log('840 flight poses by',48*hz,'dock poses,',contacts.size,'overlaps');
  process.exit(contacts.size?1:0);
}
// The scare can start anywhere along the 48-second route. Pair every
// recorded ear flinch with every walking pose, including both bridge turns.
// The only additional moving part of the seated rider is the head, far
// above the rim. Check the seat, boots and full rails as triangles.
function deform(o){
  if(o.deltas){
    const pts=o.geo.attributes.position.array;
    pts.set(o.basis);
    for(let k=0;k<o.deltas.length;k++){
      const weight=o.node.weights[k];if(!weight)continue;
      const delta=o.deltas[k];for(let i=0;i<pts.length;i++)pts[i]+=weight*delta[i];
    }
    o.geo.boundsTree.refit();o.geo.boundsTree.getBoundingBox(o.geo.boundingBox);
  }
}
function sweptEars(){
  const ears=green.filter(o=>o.o.anim?.[0]==='march'&&o.o.anim[1]==='ear');
  const stops=maestro.filter(o=>o.o.anim?.[0]==='rider').concat(
    family('Lantern rails south'),family('Lantern rails north'));
  if(!play||ears.length!==2||!stops.some(o=>o.o.name==='Composer • allegro'))
    throw Error('Missing parade meshes or conflicting playback flags');
  const desk=playback(),town=take('town');
  const cast=ears.map(source=>{
    const {id,node,geo}=source;
    const track=town.tracks.find(t=>t.id===id);
    const offsets=[];
    geo.computeBoundingSphere();
    const radius=geo.boundingSphere.center.length()+geo.boundingSphere.radius;
    return {track,node,geo,source,offsets,radius};
  });
  const unit=new T.Quaternion();
  for(let k=0;k<Math.round(duration*hz);k++){
    const at=k/hz,clock=42+villageDelta(at);
    desk.animate(clock,.18,null,at,-1,1.5);
    const phase=town.frame((clock+fastForward(at))%48);
    for(const {track,node,offsets,radius} of cast){
      const base=track.sample(phase);
      const q=new T.Quaternion().fromArray(base,3).normalize().invert().multiply(node.quaternion);
      // At a subframe the two reduced key sets may differ slightly
      // in translation too. Include that displacement in the actual
      // relative matrix, not just in the broad phase.
      const shift=new T.Vector3().fromArray(base).sub(node.position);
      if(shift.length()>.002||!node.scale.equals(new T.Vector3(1,1,1)))throw Error('Ear hinge moved at '+at+'s by '+shift.length());
      offsets.push({at,shift,chord:2*Math.sin(.5*q.angleTo(unit)),undo:new T.Matrix4().makeRotationFromQuaternion(q.invert())});
    }
  }
  for(const a of cast)a.offsets.sort((a,b)=>b.chord-a.chord);
  const shiftV=new T.Vector3(),inverseQ=new T.Quaternion();
  let checks=0;
  const relative=new T.Matrix4(),inverse=new T.Matrix4(),query=new T.Matrix4();
  for(let i=0;i<hz*48;i++){
    play(i/hz);
    for(const b of stops)b.node.updateWorldMatrix(true,false);
    for(const {node,geo,source,offsets} of cast){
      deform(source);
      geo.computeBoundingSphere();
      const radius=geo.boundingSphere.center.length()+geo.boundingSphere.radius;
      inverseQ.copy(node.quaternion).invert();
      node.updateWorldMatrix(true,false);
      inverse.copy(node.matrixWorld).invert();
      for(const b of stops){
        relative.multiplyMatrices(inverse,b.node.matrixWorld);
        const near=geo.boundsTree.closestPointToGeometry(b.geo,relative,{},null,0,offsets[0].chord*radius+.0021);
        if(!near)continue;
        for(const {chord,at,undo,shift} of offsets){
          if(chord*radius+.0021<near.distance)break;
          if(chord*radius+shift.length()+.0001<near.distance)continue;
          checks++;
          shiftV.copy(shift).applyQuaternion(inverseQ);
          undo.setPosition(0,0,0);
          undo.setPosition(shiftV.applyMatrix4(undo));
          query.multiplyMatrices(undo,relative);
          if(geo.boundsTree.intersectsGeometry(b.geo,query))
            throw Error('Ear against '+b.o.name+' at walk '+i/hz+' s and scare '+at+' s');
        }
      }
    }
  }
  console.log(ears.length,'ears ×',48*hz,'street poses ×',cast[0].offsets.length,'CVE poses,',checks,'close pairs, no intersections');
}
if(process.argv.includes('ears')){sweptEars();process.exit(0)}
if(process.argv.includes('airspace'))sweptAirspace();
for(let sample=Math.ceil(from*hz);sample<hz*to;sample++){
  const t=sample/hz;
  const assembly=(origin+(incident?villageDelta(t)+fastForward(t):t))%48;
  if(bugs){
    live.animate(origin+t,.18,null,-1,t,1.5);
  }else if(live){
    live.animate(origin+villageDelta(t),.18,null,t,-1,1.5);
  }else if(incident){
    const clock=origin+villageDelta(t);
    cast.restore();
    const boat=advance(rigs,clock);
    cast.perform(cues(t),boat,origin,clock,.18);
  }else if(kraken){
    const trip=inkCues(t,origin);
    advance(rigs,trip.scene,.18,trip);
  }else if(play)play(t);
  else advance(rigs,t);
  all[0].node.updateMatrixWorld();
  if(promenadeStep)promenadeStep(t);
  for(const o of selected){
    deform(o);
    o.box.copy(o.geo.boundingBox).applyMatrix4(o.node.matrixWorld);
  }
  for(const [label,a,b] of pairs){
    for(const first of a)for(const second of b){
      if(!first.box.intersectsBox(second.box))continue;
      if(first.node.scale.x<.001||second.node.scale.x<.001||first.node.matrixWorld.determinant()<1.e-7||second.node.matrixWorld.determinant()<1.e-7)continue;
      mid.copy(first.node.matrixWorld).invert().multiply(second.node.matrixWorld);
      const id=label+' / '+first.o.name+' vs '+second.o.name;
      if(first.geo.boundsTree.intersectsGeometry(second.geo,mid)){
        if(process.argv.includes('where')&&!found.has(id)&&!joints.has(id)||process.argv.includes('allpoints')){
          const spot=new T.Line3();
          first.geo.boundsTree.bvhcast(second.geo.boundsTree,mid,{intersectsTriangles(one,two){
            if(!one.intersectsTriangle(two,spot))return false;
            const p=spot.getCenter(new T.Vector3()).applyMatrix4(first.node.matrixWorld);
            console.log(id,t.toFixed(2),p.toArray().map(n=>n.toFixed(3)));
            if(process.argv.includes('local'))for(const item of [first,second])
              console.log('  ',item.o.anim,item.node.worldToLocal(p.clone()).toArray().map(n=>n.toFixed(3)));
            return true;
          }});
        }
        const contacts=seated(label,first.o.name,second.o.name,assembly)?joints:found;
        const report=contacts.get(id)||{start:t,end:t,samples:0};
        report.end=t;report.samples++;contacts.set(id,report);
      }
    }
  }
}
console.log(Math.ceil(hz*to)-Math.ceil(hz*from),'poses',selected.size,'meshes',pairs.length,'groups');
console.log(joints.size,'intentional joints,',found.size,'unexpected intersections');
if(process.argv.includes('contacts'))for(const [name,span] of joints)console.log('Contact:',name,span);
for(const [key,value] of found)console.log(key,value.start,value.end,value.samples);
if(found.size)process.exitCode=1;
