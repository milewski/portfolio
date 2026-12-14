import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {plate} from './plate.js';
import {stageHeight} from './ink-score.js';
import {gate,step,sin,cos,bell} from './incident-score.js';

export async function binary(id) {
  const el=document.getElementById(id);
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(el.textContent):Uint8Array.from(atob(el.textContent),c=>c.charCodeAt(0));
  el.remove();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function ink(world,rigs,paint,u,paper) {
  const loader=new GLTFLoader(),stage=new T.Scene(),eye=new T.OrthographicCamera(-10,10,6,-6,.1,68);
  const output=new T.WebGLRenderTarget(2,2,{depthBuffer:false});
  const picture=plate(paper);
  const sockets=new Map(),accents=[],performers=[];
  eye.up.set(0,0,1);eye.position.set(0,-36,0);eye.lookAt(0,0,0);
  const clips=await Promise.all(['kraken','split'].map(async id=>{
    const asset=await loader.parseAsync(await binary(id),'');
    const group=asset.scene;stage.add(group);
    group.traverse(node=>{
      if(node.userData.Prop)sockets.set(node.userData.Prop,node);
      if(node.userData.Effect)accents.push(node);
      if(node.userData.Direct){
        const {Direct,Member}=node.userData;
        const r=rigs.filter(item=>item.o.name===Direct)[Member];
        if(!r)throw Error('Missing action target '+Direct+' '+Member);
        performers.push([node,r.node]);
      }
      if(!node.isMesh)return;
      node.frustumCulled=false;
      node.material=picture.material(node.material);
    });
    const mixer=new T.AnimationMixer(group);
    const action=mixer.clipAction(asset.animations[0]);
    action.clampWhenFinished=true;action.setLoop(T.LoopOnce,1);action.play();
    return {mixer,action,group};
  }));
  const borrowed=[];
  const byName=name=>world.getObjectByName(name);
  function borrow(name){
    const source=byName(name);
    const proxy=source.clone(true);
    const pairs=[];
    const mirror=(a,b)=>{
      if(b.isMesh){b.material=picture.material(a.material,true);b.frustumCulled=false}
      pairs.push([a,b]);
      a.children.forEach((n,i)=>mirror(n,b.children[i]));
    };
    mirror(source,proxy);
    const item={source,proxy,hide:false,place(holder){
      source.visible=false;item.hide=true;
      if(proxy.parent!==holder)holder.add(proxy);
      for(const [a,b] of pairs){
        if(a===source)continue;
        b.position.copy(a.position);b.quaternion.copy(a.quaternion);
        b.scale.copy(a.scale);b.visible=a.visible;
        if(a.weights)b.weights=a.weights;
        if(a.morphTargetInfluences)b.morphTargetInfluences.splice(0,a.morphTargetInfluences.length,...a.morphTargetInfluences);
      }
      proxy.position.set(0,0,0);proxy.quaternion.identity();proxy.scale.setScalar(1);proxy.visible=true;
    }};
    borrowed.push(item);return item;
  }
  const boxes=rigs.filter(r=>r.o.anim[0]==='freight').sort((a,b)=>a.o.anim[1]-b.o.anim[1]).map(r=>borrow(r.o.name));
  const whale=borrow('Moby Dock'),redis=borrow('Mountain lift Redis'),wheel=borrow('Mill race');
  const breath=whale.proxy.getObjectByName('Moby • breath');
  const roots={Moby:whale,Redis:redis,Waterwheel:wheel};
  function restore(){
    for(const r of borrowed)if(r.hide){r.source.visible=true;r.proxy.visible=false;r.hide=false}
  }
  function perform(c,b){
    if(!c||c.t<1.39||c.t>23.45)return;
    const {t}=c;
    for(const {mixer,action} of clips){
      action.paused=false;action.enabled=true;
      mixer.setTime(Math.min(24.701,t));
    }
    for(const effect of accents)effect.visible=t>=effect.userData.In&&t<=effect.userData.Out;
    for(const [accent,node] of performers){
      node.position.add(accent.position);node.quaternion.multiply(accent.quaternion);node.scale.multiply(accent.scale);
    }
    const order=b.freight.order;
    for(const [name,socket] of sockets){
      const {Catch,LetGo}=socket.userData;
      if(t<Catch||t>=LetGo)continue;
      if(name.startsWith('Cargo'))boxes[order[+name.slice(-1)]].place(socket);
      else roots[name].place(socket);
    }
    if(whale.hide){
      // Two crates were already on the back when the loading belt stopped.
      for(let i=0;i<2;i++){
        const item=boxes[order[i]];item.place(breath);
        item.proxy.position.set(-.526+i*.574,0,1.45);
      }
    }
    picture.u.t.value=t;picture.u.curtain.value=c.curtain;
    picture.u.damage.value=gate(t,1.731,2.179,22.63,23.079);
    picture.u.alarm.value=c.darkness;picture.u.shock.value=c.shock;
  }
  function draw(renderer,c,downsample){
    const {t,shock}=c;
    const w=paper.width,h=paper.height;
    if(w!==picture.layers.width||h!==picture.layers.height){
      picture.layers.setSize(w,h);output.setSize(w,h);
      picture.u.pitch.value.set(1/w,1/h);
    }
    const aspect=w/h;
    const v=stageHeight(aspect,t);
    const push=1-.067*gate(t,4.868,5.219,5.621,6.334)-.173*gate(t,14.763,15.596,17.4,18.416)-.042*bell(t,12.314,.26);
    const s=push*v;
    const a=shock*.078;
    const b=gate(t,14.557,15.795,17.99,18.661);
    eye.position.x=(.082*sin(t*2.441)+.096*cos(1.37*t))*gate(t,4.543,5.261,6.134,6.758)+.874*b+a*sin(t*91.691);
    eye.position.z=sin(t*62.8)*a-.311*b;
    eye.top=s*.5;eye.bottom=-eye.top;
    eye.right=s*aspect*.5;eye.left=-eye.right;eye.updateProjectionMatrix();
    picture.u.extent.value.set(v*aspect,v);
    renderer.setRenderTarget(picture.layers);renderer.setClearColor(0xfffef0,1);
    renderer.render(stage,eye);
    renderer.setRenderTarget(downsample?output:null);
    renderer.render(picture.scene,picture.cam);
  }
  return {perform,restore,draw,output};
}
