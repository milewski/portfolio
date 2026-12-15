// Display Blender F-curves at arbitrary times, including backwards seeks.
// Changing the manifest reassigns six actors to six motion tracks. It never
// constructs a crate or recomputes its path.
import * as T from 'three';
import {delivery} from './route.js';
import {rotorTime} from './rotor.js';
import {fitWhiskers} from './saddle.js';
import {gate,ease,fastForward,villageDelta,pilotRoom,canoeBend} from './incident-score.js';
import {isExpress,flinches,atShelter,shelterIn,shelterOut} from './express.js';
import {swarmCues} from './swarm-score.js';
import {balloonTime,balloonTrack} from './tailwind.js';
const mod=(t,n)=>t-Math.floor(t/n)*n;
const pos=new T.Vector3(),rot=new T.Quaternion(),size=new T.Vector3();
export function parseReel(data,offset=0){
  const len=new DataView(data,offset,4).getUint32(0,true);
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,offset+4,len)));
  const {columns,length}=doc;
  const raw=new Uint8Array(data,offset+((len+7)&~3),2*length*columns);
  const channel=new Uint16Array(columns*length);
  for(let c=0;c<columns;c++){
    let delta=0,value=0,at=c*2*length;
    for(let k=0;k<length;k++){
      const w=(raw[at+k+length]<<8)|raw[at+k];
      delta=(delta+((w>>>1)^-(w&1)))&65535;
      value=(value+delta)&65535;
      channel[c*length+k]=value;
    }
  }
  const tracks=doc.tracks.map(([id,base,rows])=>{
    const v=new Float64Array(base);
    for(const row of rows)row[1]*=length;
    function sample(frame){
      const left=Math.min(length-2,Math.floor(frame)),k=frame-left;
      for(let j=0;j<rows.length;j++){
        const row=rows[j],index=row[1]+left;
        const u=channel[index];
        v[row[0]]=row[2]+(u+(channel[index+1]-u)*k)*row[3];
      }
      return v;
    }
    return {id,sample,v,running:!!rows.length};
  });
  return {...doc,tracks,frame:t=>Math.max(0,Math.min(length-1,t*doc.fps))};
}
import {unpack} from './cargo.js';
export async function motionLibrary(){
  const data=await unpack('actions');
  const view=new DataView(data),animated={};
  for(let o=0;o<view.byteLength;){
    const size=view.getUint32(o,true),reel=parseReel(data,o+4);
    animated[reel.edition]=reel;
    o+=(size+7)&~3;
  }
  return animated;
}
function put(node,v,weight=1){
  if(weight===1){
    node.position.fromArray(v);node.quaternion.fromArray(v,3).normalize();
    node.scale.fromArray(v,7);
  }else{
    node.position.lerp(pos.fromArray(v),weight);
    node.quaternion.slerp(rot.fromArray(v,3).normalize(),weight);
    node.scale.lerp(size.fromArray(v,7),weight);
  }
  if(node.weights)for(let j=0;j<node.weights.length;j++){
    const old=node.weights[j];node.weights[j]=old+(v[j+10]-old)*weight;
  }
}
export function acting(reel,objects,layout=null){
  // The offline sound recorder needs the same independent phase as the
  // listener. Single-take inspections still read the original frames.
  const flying=new Set(layout?reel.tracks.filter(tr=>balloonTrack(layout[tr.id]?.anim??[])):[]);
  return (t,elapsed=t)=>{
    const at=reel.frame(t);
    const sky=reel.frame(balloonTime(elapsed));
    for(const tr of reel.tracks)put(objects[tr.id],tr.sample(flying.has(tr)?sky:at));
  };
}

const handoffRoles=new Set(['tug','whale','freight','stroke','watch','slew','winch','cable','trolley','feed',
  'feedLight','clamp','pawKeys','reach','keystroke','marshalBody','marshalHead','baton','cursor','wash','lapping',
  'bubble','whaleBlink','whaleLid','swimFin','gaspWhale','gaspPilot','concern','smileWhale','plume']);
function timing(anim){
  if(!anim)return 0;
  const [role,a,b,c]=anim;
  if(handoffRoles.has(role)||role==='forearm'||role.startsWith('type')||b==='type')return 1;
  if(role==='airmail'||role==='accept'||role==='arm'&&c==='read'||role==='head'&&b==='read')return 2;
  return 0;
}
const swimmers=new Set(['duck','peck','skiff','row','grip','rowingHead']);
const currentTracks=new Set(['duck','skiff','row','grip','minnow','petal']);
const watchful=new Set(['whaleBlink','whaleLid','watch','marshalHead','swimFin']);
const signalCrew=new Set(['marshalBody','marshalHead','baton']);
const order=[1,3,4,2,0,5];
const delta=new T.Quaternion(),identity=new T.Quaternion();
// Transport the local acting from the emergency take to the exact point
// on today's route. Never blend a world position through a wall or river.
function reaction(node,performed,base,amount){
  if(!amount)return;
  pos.fromArray(performed).sub(size.fromArray(base));
  node.position.addScaledVector(pos,amount);
  delta.fromArray(base,3).normalize().invert().multiply(rot.fromArray(performed,3).normalize());
  if(amount<1)delta.slerp(identity,1-amount);
  node.quaternion.multiply(delta);
  node.scale.z*=1+amount*(performed[9]/base[9]-1);
}
export function performanceDesk(town,motions,assets,paint,u){
  const {objects,world,layout}=town;
  const cargo=[];
  for(const [i,part] of layout.entries())if(part.anim?.[0]==='freight')cargo[part.anim[1]]=objects[i];
  // Include the static rest channels of the frown, cheeks and all switches
  // so the first ordinary frame after a visitor always releases them.
  const used=new Set(motions.typing?.stage.selected);
  for(const scene of [motions.cve,motions.bugs,motions.kraken])for(const id of scene.stage.selected)used.add(id);
  const attach=(tr,node)=>{
    const part=layout[tr.id],a=part?.anim;
    tr.actor=node;tr.clock=timing(a);tr.role=a?.[0];
    tr.flight=balloonTrack(a??[]);
    tr.line=isExpress(tr.role);tr.acts=tr.line&&flinches(a);
    tr.canalside=swimmers.has(tr.role);
    // Keep both pinions and the main drum on one clock as the paddles
    // lose contact with the receding water.
    tr.current=currentTracks.has(tr.role)||tr.role==='spin'&&layout[part.parent]?.name==='Sluice';
    tr.pilot=signalCrew.has(tr.role);
    tr.side=tr.role==='baton'?a[1]:0;
    tr.socket=tr.role==='freight'?order.indexOf(a[1]):-1;
  };
  // These clocks are only separated during an interactive flight. The
  // aircraft, hands and moving sticks still use the original Blender curves.
  const workshopRoles=new Set(['gantry','bed','tool','spool','postal']);
  const chips=new Set();
  for(let i=0;i<layout.length;i++)if(layout[i].name==='Express • RabbitMQ'||chips.has(layout[i].parent))chips.add(i);
  const loop=motions.town;
  const daily=loop.tracks.filter(tr=>{
    attach(tr,objects[tr.id]);put(tr.actor,tr.v);
    tr.bind=chips.has(tr.id)?'cart':tr.role==='quad'&&layout[tr.id].anim[1]==='prop'?'rotor':
      tr.role==='quad'&&['hatch','pad'].includes(layout[tr.id].anim[1])?'hangar':
      tr.role==='quad'||workshopRoles.has(tr.role)?'bench':null;
    return tr.running||used.has(tr.id)||tr.socket>=0;
  });
  const original=new Map(loop.tracks.map(tr=>[tr.id,tr]));
  function cast(reel){
    const root=new T.Group(),pools=new Map(),items=objects.slice();
    root.name='Cast · '+reel.edition;world.add(root);root.visible=false;
    const {stage}=reel;
    const firstInside=Math.ceil(shelterIn*reel.fps),lastInside=Math.ceil(shelterOut*reel.fps)-1;
    for(const d of stage.extra){
      const actor=new T.Group();actor.name=d.name;
      if(d.part){
        const template=assets[d.part[0]].objects[d.part[1]];
        const mesh=template.children.find(o=>o.isMesh);
        if(d.batch){
          if(!pools.has(d.batch))pools.set(d.batch,{name:d.batch,members:[],geometry:mesh.geometry});
          pools.get(d.batch).members.push(actor);
        }else if(mesh)actor.add(mesh.clone());
      }
      if(!d.batch)(items[d.parent]||root).add(actor);
      items.push(actor);
    }
    for(const pool of pools.values()){
      const batch=pool.mesh=new T.InstancedMesh(pool.geometry,paint,pool.members.length);
      batch.frustumCulled=false;batch.name=pool.name;
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(batch);
    }
    const whiskers=[];
    for(const tr of reel.tracks){
      attach(tr,items[tr.id]);
      const a=layout[tr.id]?.anim;
      if(reel.edition==='cve'&&tr.role==='ride'&&a[1]==='whiskers')whiskers.push({node:tr.actor,side:a[2]});
      tr.extra=tr.id>=stage.count;
    }
    const runners=(stage.runners||[]).map(([id,s,time,scale])=>({o:items[id],s,time,scale}));
    function play(t,boat,aspect,amount){
      root.visible=t>=0;
      if(t<0)return;
      const frame=reel.frame(t);
      // The editor cuts back to the street between two Blender frames.
      // At higher refresh rates a blend into the street take would drag
      // the sheltered cast across the bridge in a fraction of a second.
      const inside=reel.edition==='bugs'&&atShelter(t);
      const shelterFrame=inside?Math.min(lastInside,Math.max(firstInside,frame)):frame;
      const home=stage.origin+villageDelta(t);
      const fallback=loop.frame(mod(home+fastForward(t),48)),dock=loop.frame(mod(home,48));
      for(const tr of reel.tracks){
        const v=tr.sample(tr.line?shelterFrame:frame);
        const target=tr.socket<0?tr.actor:cargo[boat.freight.order[tr.socket]];
        if(!tr.extra&&tr.line){
          if(reel.edition==='cve'){
            if(tr.acts)reaction(target,v,original.get(tr.id).sample(fallback),amount);
            continue;
          }
          if(reel.edition==='bugs'){
            if(inside)put(target,v);
            continue;
          }
        }
        if(!tr.extra&&amount===0)continue;
        if(reel.edition==='cve'&&!tr.extra){
          if(tr.role==='tug'||tr.role==='whale')continue;
          // Preserve the signalman's current stance beneath the crane.
          if(tr.pilot){
            reaction(target,v,original.get(tr.id).sample(dock),amount*pilotRoom(boat,tr.side));
            continue;
          }
          // The family and canoe move along their shared track. Blending
          // two unrelated positions across the bend cuts through the flock.
          if(tr.canalside){
            if(tr.role==='duck'||tr.role==='skiff'||tr.role==='rowingHead'){
              const y=target.position.y;
              reaction(target,v,original.get(tr.id).sample(fallback),amount);
              if(tr.role==='skiff')target.position.y=y+amount*canoeBend(boat.x,y,t);
            }
            continue;
          }
        }
        if(reel.edition==='kraken'&&tr.role==='drift')continue;
        put(target,v,tr.extra?1:amount);
        if(tr.extra)target.visible=target.scale.lengthSq()>.000000003;
      }
      // The reference take turns on a different stretch of road. Applying
      // its whisker delta here would lose the fold on the other cheek.
      if(amount>0)for(const {node,side} of whiskers)fitWhiskers(node,side);
      // Aspect correction on the apron. The foot cycles stay in Blender time.
      if(runners.length){
        const lane=items[stage.count],wide=ease(aspect,1.913,3.3),narrow=1-ease(aspect,.58,1.601);
        lane.position.y+=1.307*wide-5.173*narrow;
        lane.position.z+=.373*wide-5.12*narrow*(1-gate(t,2.01,5.516,17.318,20.108));
        const edge=Math.min(25,aspect*(7.632+2.246*narrow));
        for(const {o} of runners)o.position.x*=Math.max(.619,Math.min(1.825,edge/13.569));
      }
      for(const pool of pools.values()){
        const mesh=pool.mesh;mesh.count=0;
        for(const m of pool.members)if(m.visible){
          m.updateMatrix();mesh.setMatrixAt(mesh.count++,m.matrix);
        }
        mesh.visible=mesh.count>0;
        if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
      }
    }
    return {play,runners,items};
  }
  const issue=cast(motions.cve),hive=cast(motions.bugs),ink=cast(motions.kraken);
  function animate(t,dispatch,squall,cve,bugs,aspect,phase=0,pilot=null,canalLag=0){
    const current=squall?.swim??(t-canalLag);
    const boat=delivery(current);
    if(squall)squall.handoff(boat);
    const street=loop.frame(mod(t+phase,48)),quay=loop.frame(mod(current,48));
    const water=canalLag?loop.frame(mod(t+phase-canalLag,48)):street;
    const awake=canalLag?loop.frame(mod(t,48)):quay;
    const post=loop.frame(mod(t+dispatch-.18,48));
    const sky=loop.frame(balloonTime(t+phase));
    const extra=cve<0?0:fastForward(cve);
    const express=extra?loop.frame(mod(t+phase+extra,48)):street;
    const spin=extra?loop.frame(rotorTime(t+phase,extra,loop.fps)):street;
    // The cabin is the one object away from the dock that changes hands.
    // Ease to the closest matching cable cycle, then rejoin the normal one.
    let cable=street;
    if(squall){
      const offset=mod(3.26-squall.origin-phase+8,16)-8;
      cable=loop.frame(mod(t+phase+offset*gate(squall.t,.67,7.57,21.513,24.784),48));
    }
    const assignment=boat.freight.order;
    for(const tr of daily){
      const node=tr.socket<0?tr.actor:cargo[assignment[tr.socket]];
      const at=tr.flight?sky:pilot&&tr.bind?loop.frame(pilot[tr.bind]):tr.bind==='rotor'?spin:
        canalLag&&tr.current?water:
        canalLag&&watchful.has(tr.role)?awake:
        tr.line||tr.canalside?express:tr.clock===1?quay:tr.clock===2?post:tr.role==='tram'?cable:street;
      put(node,tr.sample(at));
      if(tr.socket>=0)node.userData.aboard=tr.socket<boat.freight.loaded;
    }
    u.outbreak.value=bugs>=0?bugs:0;u.swarm.value=bugs>=0?swarmCues(bugs).fall:0;
    issue.play(cve,boat,aspect,gate(cve,2.032,3.415,18.87,20.407));
    hive.play(bugs,boat,aspect,gate(bugs,3.21,5.774,35.802,37.467));
    if(squall)ink.play(squall.t,boat,aspect,squall.t>=1.841?1:0);
    return boat;
  }
  return {animate,actors:issue.items};
}
