// The second story runs on its own clock. Nothing here advances on frame count.
import {PI,clamp,step,mix,bell,ease,sin,cos,gate} from './incident-score.js';
import {Vector3} from 'three';
export const swarmDuration=40;
// Hold the bridge runners during the close-ups at the heap and the tower.
// The rest of the village keeps its own clock throughout.
export function storyTime(time){
  const span=(start,width)=>Math.min(width,Math.max(0,time-start));
  return Math.max(0,time-3.2)-span(4.47,2.68)*(.8/2.68)-span(9.028,3.6)-span(19.244,3.6);
}
export const waitForSwarm=36;
export const east={name:'East',s:1,open:5.129,shut:9.944,bolt:10.455,unlock:21.369};
export const west={name:'West',s:-1,open:5.225,shut:12.773,bolt:13.324,unlock:21.92};
const rad=angle=>angle*PI/180;
export function swarmCues(time){
  const t=storyTime(time);
  return {t,time,fall:gate(t,1.482,4.872,19.517,22.117),fear:gate(t,3.492,4.513,19.817,21.753),
    intake:gate(t,16.582,17.901,18.138,18.517),blow:gate(t,18.051,18.539,20.597,21.978),
    flash:bell(t,18.441,.136),panic:gate(t,4.158,5.187,16.772,17.974),
    settle:gate(t,21.327,22.917,24.354,25.111)};
}

// Deliberate cuts hide changes of blocking. The first and last shots match
// the inspection lens exactly so Escape can always hand control back.
export function swarmCamera(cam){
  const eye=cam.clone(),aim=new Vector3(),rel=new Vector3(),goal=new Vector3();
  eye.layers.enable(1);
  return (time,origin)=>{
    const t=storyTime(time);
    const entry=step(time,0,1.339),exit=step(time,38.784,swarmDuration);
    const k=entry-exit;
    const narrow=1-ease(cam.aspect,.538,1.414),wide=ease(cam.aspect,1.92,3.359);
    let shot;
    const terminal=time<3.2||time>=37.48;
    const memory=time>=9.028&&time<12.628;
    const overflow=time>=19.244&&time<22.844;
    if(terminal){
      const drift=ease(time,1.473,3.16);
      shot=[-11.564,-4.276,2.716,2.136-.133*drift,93.817-2.304*drift,7.822-2.19*drift,37.42];
    }else if(memory){
      const v=step(time,9.041,12.604);
      shot=[4.224-.068*v,-3.829,1.852,6.243-.537*v,-32.477-8.727*v,15.516-5.327*v,37.05];
    }else if(overflow){
      const v=step(time,19.401,22.781);
      shot=[-6.633+.245*v,5.309,6.783+1.746*v,9.518+.718*v,16.61-18.82*v,9.443+6.761*v,36.372];
    }else if(t<3.697){
      const push=ease(t,.339,3.787);
      shot=[-.085,2.484+push*.311,5.124+.081*push,7.317-2.616*push,4.594-5.493*push,3.331-2.637*push,37.9];
    }else if(t<5.028){
      const glide=step(t,3.692,5.025);
      shot=[-.281+1.38*glide,1.48,3.427,17.581-2.1*glide,-5.19+8.27*glide,17.351+4.775*glide,36.831];
    }else if(t<6.457){
      const d=4.346+5.415*ease(t,5.004,8.079);
      const turn=ease(t,5.383,6.494);
      const h=1.103+1.489*Math.max(0,cos(PI*Math.min(d,5.39)/10.78))**1.13;
      const x=d+.037,y=mix(1.993,1.2,ease(d,4.339,6.892)),z=h+.665;
      const vx=5.839-.333*turn-x,vy=.446-.301*turn-y,vz=3.222-.425*turn-z;
      shot=[x,y,z,Math.hypot(vx,vy,vz),Math.atan2(vx,-vy)*180/PI,
        Math.atan2(vz,Math.hypot(vx,vy))*180/PI,43.7];
    }else if(t<11.644){
      const sprint=step(t,6.481,9.72),clunk=bell(t,10.443,.101),focus=ease(t,9.682,11.369);
      // Rise above the mail cart's direction board before swinging down
      // the middle of the deck. Keep the organ swivel behind the camera.
      const crane=12.09*sin(PI*sprint)**1.12;
      shot=[4.521+2.735*sprint,1.276+.319*sprint,2.579-.247*focus,6.418-1.419*sprint-1.297*focus,
        -68-23.9*sprint,22.82-9.775*sprint+clunk*.813+crane,38.92];
    }else if(t<16.279){
      const catchUp=step(t,11.644,13.503),closer=step(t,13.286,15.92),rumble=bell(t,13.273,.079)+bell(t,14.781,.135);
      shot=[-5.99-1.019*catchUp,.959-.085*catchUp,2.392+.184*closer,
        5.706-1.48*catchUp-.481*closer,95.186+4.568*catchUp,19.584-11.049*catchUp+rumble*.93,39.7];
    }else if(t<19.217){
      const push=ease(t,16.279,18.143),gust=step(t,18.163,19.19);
      shot=[8.02-1.238*gust,-3.362,3.008+.137*push,4.684-1.023*push+2.764*gust,-17.61+7.73*push+5.672*gust,12.654-6.068*push+5.422*gust,39.2];
    }else if(t<21.649){
      const wash=step(t,19.217,21.649);
      shot=[2.175-3.153*wash,.015,3.391+.771*wash,25.169+3.11*wash,-5.3+7.78*wash,18.601+1.19*wash,36.379];
    }else if(t<24.819){
      const pull=step(t,21.873,24.782);
      shot=[-6.927+.517*pull,.875,2.433-.354*pull,3.539+1.658*pull,99.82-3.604*pull,8.918+9.614*pull,38.124];
    }else{
      const release=step(t,24.819,26.638);
      shot=[8.055,-3.32,2.989,4.36+1.827*release,-16+3.174*release,12.131+6*release,39.2];
    }
    let [x,y,z,d,yaw,tilt,fov]=shot;
    // Frame side-to-side action on phones, stay clear of the tilt-shift
    // foreground on ultrawide screens, and keep a little air over the antennae.
    const broad=(t>=3.697&&t<5.028)||(t>=19.217&&t<21.649);
    fov+=narrow*(broad?32:22)+wide*1.257;
    d*=1+narrow*(broad?.44:t>=5.028&&t<6.457?0:.126)-wide*(broad?.061:0);
    if(t>=6.457&&t<11.644&&!overflow)y+=narrow*.188;
    // The west chase runs under the aerial route. Open the lens
    // on phones and square windows without backing into Duo’s path.
    if((t>=11.644&&t<16.279&&!overflow)||(t>=21.649&&t<24.819)){
      fov=360/PI*Math.atan(Math.tan(rad(fov)*.5)*d/shot[3]);
      d=shot[3];
    }
    if(terminal){
      y+=.1*narrow;
      d=shot[3];
      fov=shot[6]+52*narrow;
    }else if(memory||overflow){
      fov+=narrow*13;
    }else if(t<3.697){
      fov+=narrow*11;
    }
    goal.set(x,y,z);aim.lerpVectors(origin,goal,k);
    rel.copy(cam.position).sub(origin);
    const a=Math.atan2(rel.x,-rel.y),b=Math.atan2(rel.z,Math.hypot(rel.x,rel.y));
    const r=mix(rel.length(),d,k)+origin.distanceTo(goal)*4.83*k*(1-k);
    const az=a+Math.atan2(sin(rad(yaw)-a),cos(rad(yaw)-a))*k;
    const el=mix(b,rad(tilt),k);
    eye.position.set(sin(az)*cos(el),-cos(az)*cos(el),sin(el)).multiplyScalar(r).add(aim);
    eye.fov=mix(cam.fov,fov,k);eye.aspect=cam.aspect;
    eye.updateProjectionMatrix();eye.lookAt(aim);eye.updateMatrixWorld();
    return {eye,range:r};
  };
}
