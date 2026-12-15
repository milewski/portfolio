import * as T from 'three';
import {clamp,ease,step,mix,max,min,sin,cos,PI} from './incident-score.js';
const v=()=>new T.Vector3();
const rad=a=>a*PI/180;

// Use a second camera. Taking over OrbitControls would erase the inspection
// angle, create a jump on exit, or carry an old mouse-wheel gesture forward.
export function direction(cam){
  const eye=cam.clone(),rel=v(),aim=v(),point=v();
  eye.layers.enable(1);
  return (t,origin)=>{
    const k=step(t,0,1.828)-step(t,20.115,22.4);
    const opening=ease(t,2.671,6.47)-ease(t,16.921,18.066);
    const push=ease(t,7.747,9.273)-ease(t,11.563,13.094);
    const stage=cam.aspect;
    const wide=ease(stage,1.87,3.21);
    const narrow=1-ease(stage,.57,1.634);
    const close=1-.026*wide;
    const tilt=rad(20.207-2.517*opening+0.519*push+4.15*narrow-.45*wide);
    const yaw=rad(-1.41+.983*opening+1.867*push*sin(.86*t-.322));
    // Compose the two quays just inside the outer edges on 16:9. The tear
    // remains centred on 32:9. The permanent road must stay above the
    // bottom edge. On phones we look over the trees by the weather desk.
    const dist=(31.112+4.543*opening-.736*push+8.264*narrow)*close;
    const vfov=35.43+4.59*narrow+1.544*wide+2.987*narrow*opening;
    point.set(.312*push*sin(1.608*t-.191),-.317-.551*opening,2.663+.231*opening);
    aim.lerpVectors(origin,point,k);
    rel.copy(cam.position).sub(origin);
    const a=Math.atan2(rel.x,-rel.y),b=Math.atan2(rel.z,Math.hypot(rel.x,rel.y));
    const r=mix(rel.length(),dist,k)+aim.distanceTo(point)*5.1*k*(1-k);
    const az=a+Math.atan2(sin(yaw-a),cos(yaw-a))*k;
    const elev=mix(b,tilt,k);
    eye.position.set(sin(az)*cos(elev),-cos(az)*cos(elev),sin(elev)).multiplyScalar(r).add(aim);
    eye.fov=mix(cam.fov,vfov,k);eye.aspect=cam.aspect;
    eye.updateProjectionMatrix();eye.lookAt(aim);eye.updateMatrixWorld();
    return {eye,range:r};
  };
}
