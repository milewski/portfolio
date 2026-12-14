// Pick the real sculpted cap, including the edges of wide keys. This ray
// runs once on click against just the K8 mesh. Hover uses the shared ID buffer.
import {Raycaster,Vector2,Vector3} from 'three';
export function switches({world,cam,u,mark,renderer,target,clock,names}){
  const rig=world.getObjectByName('Keychron • 87 switches');
  const caps=rig.children.find(child=>child.isMesh),info=caps.geometry.attributes.properties;
  const ray=new Raycaster(),ndc=new Vector2(),origin=new Vector3(),pixel=new Uint8Array(4);
  const rows=rig.userData.switches;
  const canvas=renderer.domElement;
  const id=names.indexOf('Keychron K8-J3');
  let start=-1,key=-1,epoch=0;
  function tap(x,y){
    if(cam.position.distanceToSquared(rig.getWorldPosition(origin))>30)return;
    const u0=x/canvas.clientWidth,v0=1-y/canvas.clientHeight;
    if(u0<0||u0>=1||v0<0||v0>=1)return;
    ray.setFromCamera(ndc.set(u0*2-1,v0*2-1),cam);
    const hit=ray.intersectObject(caps,false)[0];
    if(!hit)return;
    const style=info.getX(hit.face.a);
    if(style<40)return;
    const code=style-(style<128?40:128);
    const era=++epoch;
    renderer.readRenderTargetPixelsAsync(target,Math.floor(u0*target.width),
      Math.floor(v0*target.height),1,1,pixel).then(()=>{
      if(epoch!==era||pixel[3]!==id)return;
      key=code;start=performance.now();
      canvas.dataset.switch=rows[key][0];
      clock.type?.(rows[key][3]>.15);
      mark();
    }).catch(()=>{});
  }
  function tick(now){
    if(start<0)return;
    const t=Math.max(0,(now-start)/200);
    const depth=t<.149?Math.sin(t/.149*Math.PI*.5):t<.42?1:Math.cos(Math.min(1,(t-.42)/.58)*Math.PI*.5)**2;
    u.keyHit.value.set(key,depth);
    if(t>=1){
      start=-1;key=-1;u.keyHit.value.set(-1,0);
      delete canvas.dataset.switch;
    }
    mark();
  }
  return {tap,tick};
}
