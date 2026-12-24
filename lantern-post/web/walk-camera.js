// Track the keeper through the measured Blender scenery, including
// the low airmail arch and the weather station behind Beacon Hill.
import * as T from 'three';
import {clearances} from './walk-space.js';
import {depthProbe} from './lens.js';
const {abs,sin,cos,max,min,exp,PI,atan2}=Math;
const {clamp,lerp:mix,smoothstep}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const wrap=a=>atan2(sin(a),cos(a));

export function walkingCamera(cam,renderer,target,survey){
  const eye=cam.clone(),aim=V(),focus=V(),dir=V();
  const depth=depthProbe(renderer,eye,target);
  const {trace}=clearances(survey);
  const views=[['Follow',.471,2.895],['Overhead',1.318,6.71],['Street',.232,2.076]];
  const state={view:0,yaw:PI,pitch:0,scale:1,turned:false};
  let settled=false,lens=0,stand=0,tilt=0,span=0,viewYaw=0;
  function reset(){
    state.view=0;state.pitch=0;state.scale=1;state.yaw=PI;state.turned=false;
    stand=0;settled=false;tilt=views[0][1];span=views[0][2];viewYaw=PI+2.623;
  }
  function orbit(dx,dy){
    state.turned=true;
    state.yaw+=dx;state.pitch=clamp(state.pitch+dy,-.53,1);
  }
  function view(){
    state.view=(state.view+1)%views.length;state.pitch=0;state.scale=1;
    return views[state.view][0];
  }
  function zoom(delta){
    state.scale=clamp(state.scale*exp(delta*.0011),.668,1.648);
  }
  function direct(dt,root,head,route,mode){
    const angle=clamp(views[state.view][1]+state.pitch,.155,1.451);
    const seated=mode==='seat'||mode==='sit'||mode==='return';
    if(!state.turned&&route.length&&state.view!==1&&stand>1.7){
      let goal=route[0];
      for(const next of route){
        goal=next;
        if(Math.hypot(root.x-next.x,root.y-next.y)>1.38)break;
      }
      const turn=wrap(atan2(goal.x-root.x,root.y-goal.y)-state.yaw);
      state.yaw+=clamp(turn*(1-exp(-3.16*dt)),-1.84*dt,1.84*dt);
    }
    if(!state.turned&&seated)state.yaw+=wrap(-.373-state.yaw)*(1-exp(-3.12*dt));
    const opening=1-smoothstep(stand,.133,1.586);
    const wish=state.yaw+2.623*opening;
    stand+=dt;
    viewYaw+=wrap(wish-viewYaw)*(settled?1-exp(-17*dt):1);
    eye.aspect=cam.aspect;
    const portrait=clamp(1/eye.aspect-.889,0,1.75);
    const desired=state.scale*views[state.view][2]*(1+.148*portrait);
    focus.copy(head);
    focus.z=mix(head.z-.089,root.z+.565,.865*min(1,stand));
    if(settled)aim.lerp(focus,1-exp(-19*dt));else aim.copy(focus);
    // Sample several pitches on the same orbit before shortening the
    // boom. This lifts the lens over a low obstacle but lets it duck
    // below a lintel. Range and pitch have separate damping.
    const dx=-sin(viewYaw),dy=cos(viewYaw);
    let best=-Infinity,pitch=angle;
    for(let i=-8;i<=10;i++){
      const a=clamp(angle+i*.139,.155,1.449);
      const reach=trace(aim,dx*cos(a),dy*cos(a),sin(a),desired,.183);
      const rank=min(reach,desired)-abs(angle-a)*min(1.6,desired*.344)-.251*abs(tilt-a);
      if(rank>best){best=rank;pitch=a}
    }
    tilt=mix(tilt,pitch,settled?1-exp(-8.9*dt):1);
    dir.set(dx*cos(tilt),dy*cos(tilt),sin(tilt));
    const gap=trace(aim,dir.x,dir.y,dir.z,desired,.129);
    const fit=max(.915,min(gap,desired));
    span=mix(span,fit,settled?1-exp(-(fit<span?12:5.91)*dt):1);
    span=min(span,fit+.281);
    eye.position.copy(aim).addScaledVector(dir,span);
    const angleForFit=360/PI*Math.atan((.784+.18*portrait)/span);
    const field=clamp(max(45+7.7*portrait,angleForFit),43,94);
    lens=mix(lens,field,settled?1-exp(-10*dt):1);
    settled=true;eye.fov=lens;eye.up.set(0,0,1);
    eye.lookAt(aim);eye.updateProjectionMatrix();eye.updateMatrixWorld();
    return {eye,range:span};
  }
  async function tap(x,y){
    const at=eye.position.clone();
    const ray=V((x/innerWidth*2-1)*eye.aspect,1-y/innerHeight*2,0)
      .multiplyScalar(Math.tan(eye.fov*PI/360));
    ray.z=-1;ray.applyQuaternion(eye.quaternion);
    const {z,tech}=await depth(x,y);
    return {point:at.addScaledVector(ray,z),tech};
  }
  function inspect(){return {camera:eye.position.toArray(),aim:aim.toArray(),view:views[state.view][0],azimuth:state.yaw,zoom:state.scale,fov:eye.fov}}
  return {direct,tap,reset,orbit,zoom,view,inspect,state};
}
