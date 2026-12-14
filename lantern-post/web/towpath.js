import * as T from 'three';
import {loadWorld} from './load.js';
import {ease,gate,bell,spring,sin,cos,PI,tau,abs,max,min,clamp} from './incident-score.js';

// The little letters run on a real foreground pier. Four reusable meshes,
// handedness, track offsets and a staggered launch make each wave distinct.
export async function towpath(world,paint,read=loadWorld){
  const {world:asset}=await read(paint,'towpath');
  const assembly=new T.Group();
  assembly.name='South bank express';assembly.visible=false;world.add(assembly);
  const dock=asset.getObjectByName('Towpath');
  assembly.add(dock);
  const couriers=[];
  for(const s of [-1,1]){
    const queue=s<0?[5.864,6.597,7.221,8.881,9.603,10.744,12.201,13.172,14.109]:
                  [6.109,6.937,8.161,9.128,10.461,11.189,12.142,13.531,14.412];
    for(let i=0;i<queue.length;i++){
      const kind=(s<0?[0,1,2,3,0,2,3,2,1]:[1,2,3,0,2,1,0,3,2])[i];
      const o=asset.getObjectByName('Runner '+kind).clone(true);
      o.visible=false;
      assembly.add(o);
      const bones=new Map();
      o.traverse(node=>{if(node.name)bones.set(node.name,node)});
      const find=(name)=>bones.get(name);
      const limbs=[-1,1].map(h=>({hip:find('Hip '+h),shoe:find('Shoe '+h),arm:find('Sleeve '+h),
        brow:find('Brow '+h),pupil:find('Pupil '+h),sweat:find('Splash '+h),h}));
      const scale=[1.054,.928,1.118,.827,1.162,1.039,.862,1.147,.914][i];
      couriers.push({o,kind,s,i,time:queue[i],scale,limbs,body:find('Torso'),face:find('Face'),gasp:find('Gasp'),hat:find('Cap')});
    }
  }
  function tick(t,aspect){
    assembly.visible=t>1.976&&t<20.139;
    if(!assembly.visible)return;
    const narrow=1-ease(aspect,.58,1.601),wide=ease(aspect,1.913,3.3);
    const enter=gate(t,2.01,5.516,17.318,20.108);
    const edge=min(25,aspect*(7.632+2.246*narrow));
    const y=-15.853+1.307*wide-5.173*narrow;
    assembly.position.set(0,y,1.627+.373*wide-(1-enter)*(3.648+5.12*narrow));
    for(const p of couriers){
      const {o,i,s,kind,body,limbs,gasp,hat,face}=p;
      const age=t-p.time;
      const speed=max(4.695-1.713*narrow,edge*.386)*(1+.048*cos(6.723*i+s*.689));
      const d=age*speed;
      o.visible=age>0&&d<edge+1.954;
      if(!o.visible)continue;
      const scale=p.scale*(1+.058*narrow)*ease(age,0,.119);
      const pace=d/max(1.859*p.scale,speed/3.603);
      const phase=pace*tau+i*2.412+s;
      const skip=bell(age,.618+.171*(i%2),.111)+.651*bell(t,12.124+.062*i,.159);
      const look=gate(age,.037,.319,.711,1.023)+.921*gate(age,1.28,1.568,1.778,2.023);
      const lane=(i%2?.413:-.324)+.123*cos(3.712*age+i);
      const bounce=abs(cos(phase));
      o.position.set(s*(.251+d),lane,.019+.097*bounce+.362*skip);
      o.rotation.z=s*(1.373-.056*sin(age*6.557));
      o.scale.setScalar(scale);
      body.rotation.set(.093+.055*bounce-.166*skip,-.091*sin(phase)+s*.077*look,
                         -s*(.47+.696*look)-.144*sin(phase),'ZYX');
      body.position.z=.869+.038*bounce;
      body.scale.z=.98+.063*bounce;
      face.rotation.y=-s*(.027+.094*look);
      gasp.scale.set(1+.322*sin(phase*.55),1,.748+.376*sin(phase*.512)+.351*skip);
      hat.position.z=(kind%2===0?.388:.458)+.089*skip+.034*bounce;
      hat.rotation.y=.137*sin(phase+.57)-s*.112;
      for(const {hip,shoe,arm,brow,pupil,sweat,h} of limbs){
        const stride=h*cos(phase);
        hip.rotation.x=.927*stride-.099+.177*h*skip;
        hip.position.z=.46-.196*stride*stride+.195*max(0,h*sin(phase))-.092*bounce;
        shoe.rotation.x=-hip.rotation.x*.823-.173*max(0,h*sin(phase));
        arm.rotation.set(-.959*stride-.647*look-.928*skip,-h*(.53+.432*look+.393*skip),.101*sin(phase),'ZYX');
        brow.rotation.y=h*(.201+.123*cos(phase+.52));
        pupil.position.x=s*(.029-.068*look);
        pupil.position.z=.024+.014*look+.006*cos(phase);
        const u=(age*3.79+(h<0?.571:0))%1;
        sweat.position.set(h*.204,.116+.534*u,1.334+.291*u+.084*sin(PI*u));
        sweat.rotation.x=-1.037;sweat.scale.setScalar(.0001+.977*sin(PI*u));
      }
    }
  }
  tick.runners=couriers;
  tick.templates=asset;
  return tick;
}
