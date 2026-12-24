// The sign on the back of the mail cart passes the lens on the escape
// shot. Test the real surfaces along the camera track at multiple crops.
import * as T from 'three';
import {swarmCamera} from './swarm-score.js';
import {angleFor} from './lens.js';

// The encounter can begin at any point in the 48-second flight.
// Put Duo's recorded positions into metre cells once, then test the
// camera against the entire flight corridor, independent of start time.
function corridor(reel,all){
  const cells=new Map(),key=p=>(Math.floor(p.x)*100+Math.floor(p.y))*100+Math.floor(p.z);
  for(const tr of reel.tracks){
    if(all[tr.id].o.name!=='Duo • language courier')continue;
    for(let i=0;i<reel.length;i++){
      const p=new T.Vector3().fromArray(tr.sample(i)),cell=key(p);
      p.time=i/reel.fps;
      if(!cells.has(cell))cells.set(cell,[]);
      cells.get(cell).push(p);
    }
  }
  if(!cells.size)throw Error('No flight paths');
  let distance=4,at=0,owlTime=0;
  return {
    check(eye,t){
      const pos=eye.position,cell=key(pos);
      for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-2;dz<=2;dz++){
        const nearby=cells.get(cell+10000*dx+100*dy+dz);
        if(!nearby)continue;
        for(const p of nearby){
          const gap=p.distanceToSquared(pos);
          if(gap<distance){distance=gap;at=t;owlTime=p.time}
        }
      }
    },
    verify(){
      const metres=Math.sqrt(distance).toFixed(3);
      if(distance<1.32**2)throw Error('Camera '+metres+'m from Duo at chase '+at+' / flight '+owlTime);
      console.log('Duo flight clear for every starting phase, lens at least '+metres+' m away');
    }
  };
}

export function watchPath(hz,origin,live,all,shape,full,town){
  const duo=corridor(town,all);
  const aim=new T.Vector3(0,.369,2.779);
  const aspect=[390/844,1,1440/856,16/9,3440/1440,5120/1440];
  const stations=aspect.map(ratio=>{
    const cam=new T.PerspectiveCamera(angleFor(33.5,ratio),ratio,.035,160);
    const a=-2.83*Math.PI/180,b=22.46*Math.PI/180;
    cam.position.set(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)).multiplyScalar(33.5).add(aim);
    cam.up.set(0,0,1);cam.lookAt(aim);
    return {ratio,get:swarmCamera(cam),range:Infinity};
  });
  const ray=new T.Ray(),objectRay=new T.Ray(),inverse=new T.Matrix4(),box=new T.Box3(),near=new T.Box3();
  const pool=all.filter(o=>{
    shape(o);
    if(!o.geo)return false;
    o.geo.boundingBox=o.geo.boundsTree.getBoundingBox(new T.Box3());
    return true;
  });
  const begin=full?3.2:12.628,end=full?37.48:19.244;
  let failed=false;
  for(let i=Math.ceil(hz*begin);i<end*hz;i++){
    const t=i/hz;
    live.animate(origin+t,.18,null,-1,t,16/9);
    all[0].node.updateMatrixWorld();
    near.makeEmpty();
    for(const s of stations){
      s.eye=s.get(t,aim).eye;
      duo.check(s.eye,t);
      near.expandByPoint(s.eye.position);
    }
    near.expandByScalar(1.25);
    for(const {node,geo,o} of pool){
      const world=node.matrixWorld;
      if(!box.copy(geo.boundingBox).applyMatrix4(world).intersectsBox(near)||Math.abs(world.determinant())<1e-8)continue;
      inverse.copy(world).invert();
      for(const s of stations){
        if(box.distanceToPoint(s.eye.position)>1.25)continue;
        ray.origin.copy(s.eye.position);
        s.eye.getWorldDirection(ray.direction);
        if(!ray.intersectsBox(box))continue;
        objectRay.copy(ray).applyMatrix4(inverse);
        const hit=geo.boundsTree.raycastFirst(objectRay,T.DoubleSide);
        if(!hit)continue;
        const d=hit.point.applyMatrix4(world).distanceTo(ray.origin);
        if(d<=1.25&&d<s.range){s.range=d;s.when=t;s.name=o.name}
        if(d<.48)failed=true;
      }
    }
  }
  for(const s of stations)console.log('Aspect',s.ratio.toFixed(3),Number.isFinite(s.range)?
    'nearest surface '+s.range.toFixed(3)+' m '+s.name+' at '+s.when.toFixed(3):'clear to 1.25 m');
  duo.verify();
  if(failed)throw Error('A foreground object crosses the lens during the escape');
}
