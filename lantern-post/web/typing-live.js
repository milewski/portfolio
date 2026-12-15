// The extra take is a library of short, authored actions on the same
// Blender pivots as the regular shift. Each tap selects a cut, never a
// new model. The cargo run keeps its own clock throughout.
import {Mesh,Vector3,Quaternion,MathUtils} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {session} from './typing-session.js';
import {score,rate} from './typing-cues.js';
import {typist,closeArm} from './typing-pose.js';

const ease=x=>MathUtils.smootherstep(x,0,1);
const mark=new Vector3(),to=new Vector3(),rot=new Quaternion();
const keyNames={' ':'Space',Enter:'Enter',Backspace:'Backspace',Delete:'Delete'};
const shifted='!@#$%^&*()<>?:{}',unshifted='1234567890,./;[]';
const symbol=name=>name.length===1?name.toLowerCase():({
  Backspace:'Backspace',Delete:'Delete',Enter:'↵',Tab:'⇥',Space:'␣',Shift:'⇧',
  Caps:'⇪',Ctrl:'^',Alt:'⌥',Launch:'!',Esc:'×'
})[name]??'?';

// The 72 editable keycap solids share one draw. Rest normals and letter
// colours stay intact. Only vertices belonging to moving keys are uploaded.
function keyboard({objects,layout}){
  const board=objects[layout.findIndex(o=>o.name==='ZSA Moonlander')];
  const keys=[],lookup=new Map(),shapes=[];
  let start=0;
  layout.forEach((part,i)=>{
    if(part.anim?.[0]!=='keystroke')return;
    const [,side,key,name,at]=part.anim,node=objects[i];
    const mesh=node.children.find(o=>o.isMesh),g=mesh.geometry;
    if(node.parent!==board||!g)throw Error('Missing switch '+name);
    node.updateMatrix();
    g.applyMatrix4(node.matrix);
    const count=g.attributes.position.count*3;
    const cap={side,key,name,node,p:new Vector3(...at),z:part.p[2],start,count,dz:0,flash:0,time:0};
    if(!lookup.has(name))lookup.set(name,cap);
    keys.push(cap);shapes.push(g);start+=count;
    node.remove(mesh);
  });
  const g=mergeGeometries(shapes);
  const mesh=new Mesh(g,board.children.find(o=>o.isMesh).material);
  mesh.name='Moonlander · keycaps';board.add(mesh);
  const {position,pigment}=g.attributes;
  const rest=position.array.slice(),ink=pigment.array.slice();
  // Include the depression travel in the static culling bounds.
  g.computeBoundingSphere();g.boundingSphere.radius+=.014;
  function update(attribute,start,count){
    // A culled board might wait minutes before the next GPU upload.
    // Bound the pending list even if the visitor spends that time elsewhere.
    if(attribute.updateRanges.length>=72){
      attribute.clearUpdateRanges();attribute.addUpdateRange(0,attribute.array.length);
    }else if(attribute.updateRanges[0]?.count!==attribute.array.length){
      attribute.addUpdateRange(start,count);
    }
    attribute.needsUpdate=true;
  }
  function render(dt){
    for(const cap of keys){
      const {start,count,node}=cap;
      cap.time=Math.max(0,cap.time-dt);
      const flash=ease(cap.time/.246);
      const dz=Math.min(node.position.z-cap.z,-.011*ease((cap.time-.084)/.083));
      if(Math.abs(dz-cap.dz)>.000001){
        for(let n=start+2;n<start+count;n+=3)position.array[n]=rest[n]+dz;
        update(position,start,count);cap.dz=dz;
      }
      if(flash!==cap.flash){
        const amount=.86*flash;
        for(let n=start;n<start+count;n+=3){
          // Colour the key, preserving the contrast of its printed legend.
          pigment.array[n]=ink[n]*(1-.843*amount);
          pigment.array[n+1]=Math.min(255,ink[n+1]*(1+amount*.614));
          pigment.array[n+2]=ink[n+2]*(1-.214*amount);
        }
        update(pigment,start,count);cap.flash=flash;
      }
    }
  }
  function physical(code){
    const typed=keyNames[code]??code;
    const index=shifted.indexOf(code);
    const label=index>=0?unshifted[index]:typed.toUpperCase();
    const cap=lookup.get(typed)??lookup.get(label)??lookup.get('Launch');
    return {cap,text:code===' '?symbol('Space'):code.length===1?code:symbol(code)};
  }
  function closest(point){
    board.parent.worldToLocal(mark.copy(point));
    let distance=Infinity,chosen;
    for(const cap of keys){
      const d=mark.distanceToSquared(cap.p);
      if(d<distance){chosen=cap;distance=d}
    }
    // Reject the brass plaque and the wrist rests. Keep the full area
    // of the thumb keys and oversize modifiers available to touch.
    if(distance>.078**2)return;
    return {cap:chosen,text:symbol(chosen.name)};
  }
  return {physical,closest,render,keys};
}
// Both the interactive player and the transparent Blender loop use this
// mixer, so changing a take changes the contact and the reaction in both.
export function deskActions({objects,rigs},take){
  const actor=typist(rigs),queue=session();
  if(take.fps!==rate||take.stage.count!==objects.length||take.stage.takes.some(c=>
      c.mood&&score[c.mood][c.kind].offset!==c.offset))throw Error('Reprint the Moonlander action');
  const tracks=take.tracks.map(tr=>{
    const node=objects[tr.id];
    return {node,tr,p:new Vector3(),q:new Quaternion(),s:new Vector3()};
  });
  let previous=null,epoch=-1,blend=1;
  function press(side,text){
    if(!previous)return false;
    queue.press(previous,side,text);
    return true;
  }
  // Capture the outgoing pose once, before the next daily sample. Using
  // a fixed start makes the length of the transition independent of FPS.
  function prepare(dt,available){
    if(!available){
      if(queue.active)queue.cancel();
      previous=null;
      return null;
    }
    const cut=queue.step(dt);
    if(cut&&cut.epoch!==epoch){
      epoch=cut.epoch;
      blend=cut.part==='look'||cut.age<0?0:1;
      if(!blend)for(const {node,p,q,s} of tracks){
        p.copy(node.position);q.copy(node.quaternion);s.copy(node.scale);
      }
    }
    blend=Math.min(1,blend+dt/.143);
    return cut;
  }
  function play(boat,cut){
    previous=boat;
    if(cut){
      boat.typing=cut.state;
      const mix=ease(blend),back=ease(cut.blend);
      for(const {node,tr,p,q,s} of tracks){
        const v=tr.sample(cut.frame);
        to.fromArray(v).lerp(node.position,back);
        node.position.lerpVectors(p,to,mix);
        rot.fromArray(v,3).normalize().slerp(node.quaternion,back);
        node.quaternion.slerpQuaternions(q,rot,mix);
        to.fromArray(v,7).lerp(node.scale,back);
        node.scale.lerpVectors(s,to,mix);
      }
      // Solve only the two seams between actions, where a linear crossfade
      // would lift the sleeve away from the curved path of the cuff.
      if(mix<1||back>0)for(const arm of actor.hands)closeArm(arm,actor.body.node);
    }
  }
  return {prepare,play,press,inspect:queue.inspect,get active(){return queue.active}};
}

export function typing(town,motions){
  const keys=keyboard(town),actions=deskActions(town,motions.typing);
  function trigger(hit){
    if(!hit||!actions.press(hit.cap.side,hit.text))return false;
    hit.cap.time=.268;
    return true;
  }
  function play(boat,cut,dt){
    actions.play(boat,cut);
    keys.render(dt);
  }
  return {prepare:actions.prepare,play,key:code=>trigger(keys.physical(code)),tap:point=>trigger(keys.closest(point)),
    inspect:()=>({...actions.inspect(),keys:keys.keys.filter(k=>k.time>.14).length}),
    get active(){return actions.active}};
}
