// Positions are in the saved Blender scene, in metres with Z pointing up.
// Each delivery, foot, blade and fish is addressed through its own pivot.
import {Vector3} from 'three';
const {abs,sin,cos,min,max}=Math;
const V=(...values)=>new Vector3(...values);
const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));

// Oriented wall volumes in the local coordinates of the four largest
// buildings. Only attenuate the part of the ray that goes through a wall.
// This keeps the mill audible through the open lane and filters its high
// frequencies as the listener moves behind the tea room.
function walls(named){
  const solids=[
    ['The courier house',2.82,1.84,4.49],['The tea room',2.54,1.88,4.49],
    ['Bell & packet exchange',1.68,1.52,6.59],['Copper sail mill',1.43,1.34,4.86]
  ].map(([name,w,d,h])=>{
    const o=named(name),angle=o.rotation.z;
    return {o:o.position,c:cos(angle),s:sin(angle),w,d,h};
  });
  function obstruction(p,q){
    let thickness=0;
    for(const {o,c,s,w,d,h} of solids){
      // Slab intersection in local space, excluding the ray endpoints.
      if(min(p.z,q.z)>=o.z+h||max(p.z,q.z)<o.z-.25)continue;
      const px=p.x-o.x,py=p.y-o.y,qx=q.x-o.x,qy=q.y-o.y;
      const a=c*px+s*py,b=-s*px+c*py;
      const x=c*qx+s*qy,y=-s*qx+c*qy;
      if(min(a,x)>w||max(a,x)<-w||min(b,y)>d||max(b,y)<-d)continue;
      if(abs(a)<w&&abs(b)<d&&p.z<o.z+h)continue;
      const dx=1/(x-a||1e-8),dy=1/(y-b||1e-8),dz=1/(q.z-p.z||1e-8);
      const ax=(-w-a)*dx,bx=(w-a)*dx,ay=(-d-b)*dy,by=(d-b)*dy;
      const az=(o.z-.25-p.z)*dz,bz=(o.z+h-p.z)*dz;
      const start=max(.01,min(ax,bx),min(ay,by),min(az,bz));
      const end=min(.973,max(ax,bx),max(ay,by),max(az,bz));
      thickness+=max(0,end-start);
    }
    return thickness>0?smooth(thickness*p.distanceTo(q)/1.86):0;
  }
  return obstruction;
}

export function ear(world){
  const byName=new Map();
  world.traverse(node=>{
    if(!byName.has(node.name))byName.set(node.name,[]);
    byName.get(node.name).push(node);
  });
  function named(name,index=0){
    const obj=byName.get(name)?.[index];
    if(!obj)throw Error('Missing acoustic source '+name+' #'+index);
    return obj;
  }
  const sources={},entries=[];
  function mark(name,obj,offset=V(),contact=null){
    const point=offset.clone();
    entries.push(sources[name]={name,obj,offset,point,contact,prior:V(),velocity:V(),speed:0,pan:0,distance:0,cut:16700,
      visible:true,wall:0,weight:1,raised:false,last:-5,count:0});
  }
  for(const [name,ref] of Object.entries({
    whale:'Moby Dock',paper:'Folded dispatch',cart:'Express • RabbitMQ',llama:'Express • Ollama',php:'Express • elePHPant',
    drone:'Kite • printed guards',canoe:'Packet canoe',duck:'Mallard',lift:'Mountain lift Redis',lift2:'Mountain lift PostgreSQL',
    march:'FrankenPHP • parade',trunk:'FrankenPHP • head',saddle:'FrankenPHP • saddle',
    fan:'Astral • 2 / intake',intake:'Crosshair • intake 2',
    wheel:'Mill race',mill:'Windmill sails',clock:'Bell',nozzle:'Tool head',sky:'Duo • language courier',
    keys:'ZSA Moonlander',keychron:'Keychron • 87 switches',line:'Bamboo rod',fishing:'Ripple',catch:'The catch',
    llamaHead:'Ollama • head',phpHead:'elePHPant • trunk',organ:'Festival • orchestra box',
    rigging:'Balloon • keeper',tassel:'PHP • grip',balloon:'Balloon • Laravel',nova:'Nova • held sphere',winch:'Winch',clamp:'Clamp',tool:'Ferris • iron'
  }))mark(name,named(ref));
  // These are the typist's left and right. The split board faces the
  // sloth, so the order on screen reverses when seen from the canal.
  mark('keysLeft',sources.keys.obj,V(-.392,.174,.068));
  mark('keysRight',sources.keys.obj,V(.392,.174,.068));
  mark('unsloth',named('Sloth / head'),V(0,-.469,-.117));
  const cradle=byName.get('Ferris • radio cradle')?.[0];
  if(cradle)mark('cradle',cradle);
  // The offline ambience print has no interactive props.
  const anchor=byName.get('Watch • acoustic anchor')?.[0];
  if(anchor)mark('watch',anchor,V(0,0,.064));
  for(const [name,xyz] of Object.entries({
    printer:[10.9,-3.6,2.3],falls:[.91,9.13,3.02],spray:[.81,8.21,.42],reed:[-3.3,-11,.4],brook:[-.18,2.15,.07],
    trees:[-14,4,7],pines:[14,4,6],dock:[-6.8,-5.72,2.3],belt:[-10.14,-5.49,1.47],
    bench:[-7.81,-4.069,2.19],depot:[-14.209,-3.534,3.85],
    registry:[12.651,-4.27,2.51],roof:[-8.834,-2.488,5.13],sign:[10.837,-2.362,4.809],
    crates:[-8.648,-5.505,1.714],berth:[-6.08,-7.035,1.694],
    westJetty:[-8.697,-6.404,.06],eastJetty:[7.427,-6.038,.06],sluice:[4.866,-3.543,.047],
    eastGate:[16.45,-7.979,1.75],westGate:[-16.984,-7.979,1.75],
    redBridge:[-.08,1.37,1.934],highBridge:[.136,4.887,1.457],cedar:[-9.826,-10.97,3.183]
  }))mark(name,null,V(...xyz));
  for(let i=0;i<4;i++){
    mark('koi'+i,named('Leaping koi',i),V(),'water');
    mark('pearl'+i,named('Air pearl',4*i),V(),'water');
    mark('llama'+i,named('Hoof',i),V(0,0,-.519),'steps');
    mark('php'+i,named('ElePHPant • step',i),V(0,0,-.53),'steps');
    mark('march'+i,named('FrankenPHP • step',i),V(0,0,-.53),'steps');
    mark('beak'+i,named('Look for crumbs',i),V(.204,0,.052),'water');
  }
  for(let i=0;i<2;i++){
    const sign=i?1:-1;
    mark('blade'+i,named('Gopher • scull',i),V(0,sign*1.04,-.27),'water');
    mark('axle'+i,named('RabbitMQ • axle',i),V(),'steps');
    mark(i?'motorR':'motorL',sources.drone.obj,V(.321*sign,0,.11));
  }
  sources.catch.contact='water';
  const screened=walls(named);
  const right=V(),delta=V(),vel=V(),focus=V(),toward=V(),up=V(),mic=V();
  const head={mic,toward,up,focus,range:0,measure};
  // Orbit and the digital realm share the camera and some sources with
  // the village, but its buildings must never occlude their sounds.
  let detached=false;
  function measure(s){
    const {point}=s;
    delta.subVectors(point,mic);
    const d=max(.06,delta.length()),front=toward.dot(delta)/d;
    s.pan=clamp(right.dot(delta)/d,-.986,.986);
    s.wall=!detached&&d>2.3?screened(mic,point):0;
    s.distance=.64*d+.36*focus.distanceTo(point);
    const back=smooth((.06-front)/.94);
    s.weight=(1-.62*s.wall)*(1-.21*back)*(1+.38*(1-smooth((s.distance-.94)/3.3)));
    s.cut=(1493+15551/(1+(s.distance/7.93)**2.21))*(1-.781*s.wall)*(1-.288*back);
  }
  function listen(camera,range,dt,jump,remote=false){
    detached=remote;
    camera.getWorldDirection(toward);
    right.setFromMatrixColumn(camera.matrixWorld,0).normalize();
    up.setFromMatrixColumn(camera.matrixWorld,1).normalize();
    const r=max(.1,range);
    head.range=r;
    focus.copy(camera.position).addScaledVector(toward,r);
    // Compress a long lens without reversing the approach. The derivative
    // of the listening distance below stays positive at every zoom level.
    const listeningDistance=r*(.4+.48/(1+(r/12.2)**2));
    mic.copy(focus).addScaledVector(toward,-listeningDistance);
    for(const s of entries){
      const {obj,point}=s;
      if(detached&&obj!==sources.drone.obj)continue;
      if(obj){
        obj.localToWorld(point.copy(s.offset));
        s.visible=obj.visible&&obj.scale.x>.003;
        if(dt>0&&!jump){
          vel.subVectors(point,s.prior).multiplyScalar(1/dt);
          if(vel.lengthSq()>22*22)vel.setScalar(0);
          s.velocity.lerp(vel,1-Math.exp(-dt*16));
        }else s.velocity.setScalar(0);
        s.speed=s.velocity.length();
        s.prior.copy(point);
      }
      measure(s);
    }
  }
  return {sources,head,listen,havenMarks:world.userData?.haven};
}
