import * as T from 'three';

const {smoothstep:ease,lerp:mix}=T.MathUtils;
// Depth in Blender metres. The shoal crests at -1.35, the rocket falls
// over a deeper channel (-2.64) and the outer pools reach -4.06.
export const lakeLevel=impact=>impact?-3.7*impact.drain:0;

// Share the same world-space offsets with the sunlight pass. Positive
// shore values extend the foundations beneath the canal, negative ones
// belong to the moving surface and stop when they touch their own bed.
export const shoreMotion=`
  uniform vec4 surge;
  attribute float shore;
  float shoreOffset(float s){
    if(surge.w>=0.)return 0.;
    // The wake settles below the surface as the boats slow down.
    if(s==15.)return -.54*smoothstep(.21,1.19,-surge.w);
    if(shore==0.)return 0.;
    if(shore>0.)return -shore*smoothstep(0.,.65,-surge.w);
    if(s==10.)return shore*(-surge.w/3.7);
    if(shore< -3.9&&s==9.)return surge.w-.41*smoothstep(0.,.22,-surge.w);
    return max(surge.w,shore);
  }`;

export function shoreShadows(depth,u){
  depth.defaultAttributeValues={shore:[0],properties:[0,0,0,0]};
  depth.onBeforeCompile=shader=>{
    shader.uniforms.surge=u.surge;
    shader.vertexShader=shoreMotion+'\nattribute vec4 properties;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       if(surge.w<0.)gl_Position+=projectionMatrix*viewMatrix*vec4(0.,0.,shoreOffset(properties.x),0.);`);
  };
}

// Integrate a short deceleration and a gentler restart, so a grounded
// scull cannot travel along the dry bed. The toy camera cuts back to the
// visitor's original time on departure. If the visitor leaves early,
// rejoin the town clock while the current is running again.
export function canalLag(impact,riding){
  if(!impact)return 0;
  const t=impact.age;
  const ramp=(u,d)=>u<=0?0:u<d?u*u/(2*d):u-d/2;
  const wait=ramp(t-.245,.69)-ramp(t-14.6,1.62);
  return riding?wait:wait*(1-ease(t,14,21));
}

// Query the actual triangulated Blender shoal, including its irregular
// sand ripples. Index its faces in metre squares once, on first impact.
export function soundings(sand){
  const {position:p}=sand.attributes,ids=sand.index.array,tiles=new Map();
  for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2];
    const ax=p.getX(a),ay=p.getY(a),bx=p.getX(b),by=p.getY(b),cx=p.getX(c),cy=p.getY(c);
    const x0=Math.floor(Math.min(ax,bx,cx)),x1=Math.floor(Math.max(ax,bx,cx));
    const y0=Math.floor(Math.min(ay,by,cy)),y1=Math.floor(Math.max(ay,by,cy));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const key=x+128*y;
      let faces=tiles.get(key);
      if(!faces)tiles.set(key,faces=[]);
      faces.push(i);
    }
  }
  return (x,y)=>{
    const tile=tiles.get(Math.floor(x)+128*Math.floor(y));
    if(tile)for(const i of tile){
      const a=ids[i],b=ids[i+1],c=ids[i+2];
      const ax=p.getX(a),ay=p.getY(a),bx=p.getX(b),by=p.getY(b),cx=p.getX(c),cy=p.getY(c);
      const inv=1/((by-cy)*(ax-cx)+(cx-bx)*(ay-cy));
      const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))*inv;
      const v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))*inv;
      if(u>=-.00001&&v>=-.00001&&u+v<=1.00001)return u*p.getZ(a)+v*p.getZ(b)+(1-u-v)*p.getZ(c);
    }
    return -3.89;
  };
}

// The original floating flowers share a mesh with the planted bank. Only
// the leaf, vein and lotus pigments travel along the surface. A separate
// attribute leaves all authored positions and the rest of the garden intact.
const lotus=new Set([0x79aa58,0x5f914c,0x8da836,0x43795a,0xbdca69,0xffb5a0,0xffb22b]);
function shores(world,floor){
  const p=new T.Vector3();
  const banks=new Set(['The valley','River walls','Autumn garden','Whitewater','Sluice','Millwrights’ wharf',
    'Signal station','01    Apricot cedar crossing','02    West lift abutments','02    East lift abutments',
    '03    Beacon footway','04    Airmail landing','West undercroft','East undercroft']);
  world.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const name=mesh.userData.name||mesh.parent.name;
    if(!banks.has(name))return;
    const g=mesh.geometry,{position,properties,pigment}=g.attributes;
    if(!properties||!pigment)return;
    mesh.updateWorldMatrix(true,false);
    const offsets=new Float32Array(position.count);
    for(let i=0;i<position.count;i++){
      const mode=properties.getX(i);
      if(mode!==1&&mode!==2&&mode!==6&&mode!==9&&mode!==10)continue;
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      if(p.z>1.47||Math.abs(p.x)>24)continue;
      if(mode===2&&name==='Autumn garden'&&p.z<.23&&p.y< -6){
        const rgb=pigment.array,k=i*3;
        if(lotus.has((rgb[k]<<16)|(rgb[k+1]<<8)|rgb[k+2]))offsets[i]=floor(p.x,p.y)-.011;
      }else if(mode===9&&name==='Whitewater'){
        offsets[i]=-3.65;
      }else if(mode===10){
        offsets[i]=-3.65*(1-ease(p.z,0,1.43));
      }else if(mode===9&&name==='Sluice'){
        offsets[i]=-4;
      }else if(name==='Sluice'&&mode===1){
        // Only the buried end of each driven pile extends. The top,
        // its sill and the bolted steel cradle remain assembled.
        if(p.z<-.69)offsets[i]=4.24+p.z;
      }else if(name==='River walls'&&mode===6){
        if(p.z<-.73&&p.z> -1.1)offsets[i]=4.24+p.z;
      }else if((mode===1||mode===6)&&p.z<-.105&&p.z> -1.8){
        // Reveal the buried ends of the pier timbers and quay footings
        // before the shoreline passes their old submerged ends.
        offsets[i]=(4.24+p.z)*ease(-p.z,.105,mode===1?.29:.55);
      }
    }
    g.setAttribute('shore',new T.BufferAttribute(offsets,1));
  });
}

// Pose only the water actors, after the Blender reel and the toy workshop.
// Always restore the preceding pose before evaluating a new frame, including
// an interrupted ride, a paused camera or a seek into a different story.
export function lowWater({world,rigs},u){
  const byRole=role=>rigs.filter(r=>r.o.anim[0]===role).map(r=>r.node);
  const names=['tug','whale','freight','skiff','duck','petal','minnow','clamp','cable','pearl',
    'koi','spray','rings','splash','wash','lapping','bubble','blow','fish','line'];
  const cast=Object.fromEntries(names.map(key=>[key,byRole(key)]));
  const [tug]=cast.tug,[body]=cast.whale,[skiff]=cast.skiff;
  const belly=body.getObjectByName('Moby • lower lip');
  const tailwind=world.getObjectByName('Tailwind • skim'),orb=world.getObjectByName('Nova • held sphere');
  const bar=world.getObjectByName('Mill sandbar').children.find(o=>o.isMesh);
  let floor,dirty=false,toy=null,toyZ=0;
  const pose=[...Object.values(cast).flat(),tailwind,orb].filter(Boolean).map(node=>({
    node,p:new T.Vector3(),s:new T.Vector3(),q:new T.Quaternion()
  }));
  const turn=new T.Quaternion(),axis=new T.Vector3(0,1,0),shift=new T.Vector3();
  const undersides=new Map();
  function contact(node,stride=1){
    let samples=undersides.get(node);
    if(!samples){
      const mesh=node.children.find(o=>o.isMesh);
      const {position:p,properties}=mesh.geometry.attributes;
      samples=[];
      for(let i=0;i<p.count;i+=stride){
        // Wake strokes share the hull mesh but are not solid.
        if(p.getZ(i)<.08&&properties.getX(i)!==15)samples.push(new T.Vector3().fromBufferAttribute(p,i));
      }
      undersides.set(node,samples);
    }
    node.updateWorldMatrix(true,false);
    let h=-Infinity;
    for(const pt of samples){
      shift.copy(pt).applyMatrix4(node.matrixWorld);
      h=Math.max(h,floor(shift.x,shift.y)-shift.z);
    }
    return h;
  }
  function reset(){
    if(!dirty)return;
    if(toy){toy.z=toyZ;toy=null}
    for(const {node,p,q,s} of pose){
      node.position.copy(p);node.quaternion.copy(q);node.scale.copy(s);
    }
    dirty=false;
  }
  function fit(impact,boat,packet=null){
    const z=lakeLevel(impact);
    u.surge.value.set(impact?.x??0,impact?.y??0,impact?.age??-1,z);
    u.afloat.value=1;
    if(!impact)return;
    if(!floor){floor=soundings(bar.geometry);shores(world,floor)}
    if(z>=0)return;
    for(const {node,p,q,s} of pose){
      p.copy(node.position);q.copy(node.quaternion);s.copy(node.scale);
    }
    dirty=true;
    const drop=-z;
    // A visitor can leave the splash camera and start another trip while
    // the lake is filling. The toy's pivot is at the keel, 74 mm down.
    if(packet&&packet.z<.052){
      toy=packet;toyZ=packet.z;
      const berth=Math.max(toyZ+z,floor(packet.x,packet.y)-.006);
      packet.z=mix(toyZ,berth,1-ease(toyZ,-.052,.052));
    }
    const subside=(list,weight)=>{
      for(const o of list)o.scale.multiplyScalar(Math.max(.00001,1-weight));
    };
    // The cargo lives outside Moby's hierarchy while the crane is
    // unloading. Carry each occupied socket through the same rigid change
    // of pose as the hull, and pay out the two cables under the clamp.
    const {x,y}=tug.position;
    const slope=T.MathUtils.clamp((floor(x-1,y)-floor(x+1,y))*.4,-.22,.22);
    const settle=ease(floor(x,y)+.432-z,-.39,.08);
    turn.setFromAxisAngle(axis,slope*settle);
    tug.quaternion.premultiply(turn);
    const support=contact(belly,7)-.042;
    const rest=ease(support-z,-.18,.08);
    const dz=Math.max(z,support);
    u.afloat.value=1-rest;
    tug.position.z+=dz;
    shift.set(x,y,0);
    const freight=boat.freight;
    for(const crate of cast.freight){
      if(crate.userData.aboard){
        crate.position.sub(shift).applyQuaternion(turn).add(shift);
        crate.position.z+=dz;crate.quaternion.premultiply(turn);
      }else if(freight.onArm&&crate===cast.freight[freight.order[freight.station]]){
        crate.position.z+=dz*freight.lock;
      }
    }
    if(freight.lock>0){
      cast.clamp[0].position.z+=dz*freight.lock;cast.cable[0].scale.z-=dz*freight.lock;
    }
    for(const set of [cast.wash,cast.lapping,cast.bubble,cast.blow])subside(set,rest);
    // Leave the packed parcel clear as the canoe settles on the inside bend.
    const boatP=skiff.position;
    boatP.y=mix(boatP.y,Math.max(-3.32,boatP.y),ease(drop,.09,1.19));
    // Fit the long axis to the bank, then touch down on the highest
    // support along the curved keel. The bow can be a metre shallower
    // than the boat's central pivot when it beaches across the shoal.
    shift.set(1,0,0).applyQuaternion(skiff.quaternion);
    const ahead=floor(boatP.x+shift.x,boatP.y+shift.y);
    const aft=floor(boatP.x-shift.x,boatP.y-shift.y);
    const grounded=ease(Math.max(ahead,aft)-z,-.63,-.065);
    skiff.rotateY(grounded*T.MathUtils.clamp((aft-ahead)*.44,-.5,.5));
    skiff.rotateX(.164*grounded);
    boatP.z+=Math.max(z,contact(skiff)-.028);
    for(const o of cast.duck){
      o.position.z+=Math.max(z,contact(o)-.011);
    }
    for(const o of cast.petal){
      const p=o.position;p.z=Math.max(p.z+z,floor(p.x,p.y)+.012);
    }
    // A little water stays with the shoal in the low pockets between the
    // stones. Each fish settles in its own pool and keeps moving its tail.
    for(let i=0;i<cast.minnow.length;i++){
      const o=cast.minnow[i],p=o.position,h=floor(p.x,p.y);
      p.z=Math.max(p.z+z,h+.053);
      const land=ease(h+.084-(z-.08),-.28,.08);
      o.rotateX((i%2?1:-1)*.87*land);
      u.pools.value[i].set(p.x,p.y,h,land);
    }
    for(const o of cast.pearl)o.scale.multiplyScalar(Math.max(.00001,ease(z-o.position.z,.016,.131)));
    const fade=ease(drop,0,.35);
    for(const set of [cast.spray,cast.rings,cast.splash,cast.koi,cast.fish])subside(set,fade);
    for(const koi of cast.koi)koi.position.z+=z;
    // The red cork follows the water until it comes to rest on the sand.
    // Keep the line short while the angler lifts the rod above the quay.
    for(const o of cast.line){
      const cork=o.localToWorld(shift.set(0,0,-.985));
      const extension=Math.min(drop,cork.z-floor(cork.x,cork.y)-.027);
      o.scale.z+=Math.max(0,extension)*(1-ease(cork.z,.12,1.41))/.985;
    }
    if(tailwind){
      const p=tailwind.position;p.z=Math.max(z,floor(p.x,p.y));
      tailwind.scale.multiplyScalar(Math.max(.00001,1-ease(drop,.18,1.26)));
    }
    // Nova falls on a separate clock. Lower the last stretch of the drop
    // and the scatter together, leaving the parent's flight untouched.
    if(orb){
      orb.getWorldPosition(shift);
      const amount=1-ease(shift.z,.46,2.74);
      if(amount>0){
        shift.z+=Math.max(z,floor(shift.x,shift.y))*amount;
        orb.position.copy(orb.parent.worldToLocal(shift));
      }
    }
  }
  return {reset,fit};
}
