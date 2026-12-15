// Escape routes are measured along the real arched planks, through the
// existing shops' side walls and into their recessed vestibules.
import {Vector3,Quaternion} from 'three';
import {ease,step,gate,bell,mix,spring,sin,cos,tau,PI,abs,max,min,clamp} from './incident-score.js';
import {east,west} from './swarm-score.js';
import {advance} from './action.js';
import {workshop} from './workbench.js';
import {isExpress,atShelter,outage} from './express.js';
import {balloonTrack} from './tailwind.js';
import {hoof,fitWhiskers} from './saddle.js';

export function doors(world,bank){
  const get=s=>world.getObjectByName(bank.name+' • '+s);
  const house=get('shelter'),center=house.getWorldPosition(new Vector3());
  const inside=house.localToWorld(new Vector3(0,1,0)).sub(center);
  const doors=[-1,1].map(s=>({s,leaf:get('leaf '+s),shade:get('shade '+s),watch:get('lookout '+s)}));
  const bolt=get('deadbolt'),lock=get('padlock'),latch=get('latch'),lamp=get('alarm');
  const {open,shut,bolt:engage,unlock}=bank;
  function swing(t){
    const gone=t<0;
    const fast=gate(t,open,open+.539,shut,shut+.464);
    const free=gate(t,unlock+.417,unlock+1.094,unlock+1.991,unlock+2.785);
    const ring=spring(t,shut+.461,.613,29.7);
    const slide=step(t,engage,engage+.338)-step(t,unlock,unlock+.317);
    const check=gate(t,engage+.265,engage+.444,unlock-.194,unlock+.031);
    const flash=gate(t,4.163,4.29,unlock+.33,unlock+.706);
    const panic=gate(t,engage+.131,engage+.429,unlock+.117,unlock+.296);
    const bang=bank.s<0?bell(t,14.768,.093):0;
    lamp.position.y=-.337-flash*(.151+.008*cos(t*28));
    for(const {s,leaf,shade,watch} of doors){
      leaf.rotation.z=-s*(1.565*fast+1.331*free-.094*ring+.048*bang);
      shade.position.y=-.049-.17*panic;
      shade.scale.y=1;
      shade.scale.x=shade.scale.z=gone?.0001:max(.0001,panic);
      const peek=gate(t,engage+.502+.248*s,engage+.841+.248*s,unlock-.263,unlock+.027);
      const blink=1-.957*bell(t,engage+1.19+.39*s,.062)-.827*bell(t,engage+4.077-.17*s,.052);
      watch.position.x=.061*sin(4.481*t+.689*s)*peek;
      watch.position.z=-.162+.155*peek+.051*bang;
      watch.scale.set(max(.0001,peek),1,max(.0001,peek*blink));
    }
    bolt.position.x=-.596-.602*slide-.025*spring(t,engage+.323,.614);
    lock.rotation.y=.41*spring(t,engage+.167,1.021,15.474)+.43*spring(t,shut+.42,1.048,14.7)
      +.36*spring(t,unlock,.843,12.441)+.513*spring(t,14.75,1.16,22.712)*(bank.s<0?1:0);
    latch.position.z=-.298+.081*check+.026*spring(t,engage+.414,.501);
    latch.rotation.y=.174*(1-check);
    if(gone){lock.rotation.y=0;latch.position.z=-.298;latch.rotation.y=.174}
  }
  const threshold=abs(center.x);
  const slope=inside.y/abs(inside.x);
  function track(node,d,lane,speed,jump,heading=1){
    const approach=ease(d,4.339,threshold-.462);
    const y=mix(lane,center.y+(d-threshold)*slope,approach);
    const ground=1.103+1.489*max(0,cos(PI*min(abs(d),5.39)/10.78))**1.13;
    const path=mix(ground,center.z+.053,ease(d,5.411,threshold-.038));
    node.position.set(d*bank.s,y,path+jump);
    const tilt=sin(PI*d/10.78)*gate(d,.094,.381,4.682,5.377);
    node.rotation.set(heading*(-.421*tilt+.078*speed),0,
      bank.s*mix(PI*.5,Math.atan2(1,-slope),approach)+(heading<0?PI:0),'ZYX');
  }
  return {s:bank.s,house,threshold,swing,track};
}

function envelope(template,portal,i,bulk){
  const crew=template.clone(true),parts=new Map();
  crew.traverse(node=>{if(node.name)parts.set(node.name,node)});
  const body=parts.get('Torso'),hat=parts.get('Cap'),face=parts.get('Face'),gasp=parts.get('Gasp');
  const arms=[-1,1].map(s=>({s,arm:parts.get('Sleeve '+s),sweat:parts.get('Splash '+s),brow:parts.get('Brow '+s),
    pupil:parts.get('Pupil '+s),hip:parts.get('Hip '+s),shoe:parts.get('Shoe '+s)}));
  const side=portal.s,scale=i===0?.754:.672,travel=portal.threshold+2.394-4.346;
  crew.name=side<0?'Registrar in a hurry':'Stowaway parcel';
  function run(t){
    const back=t>21.8&&side<0;
    crew.visible=t>2.859&&t<15.69||back&&t<24.824;
    if(!crew.visible)return;
    const u=t-.255*i;
    const startle=bell(u,4.591,.146);
    const wait=gate(u,4.21,4.598,5.319,5.846);
    const walk=back?ease(u,23.073,24.85):ease(u,4.749,7.824);
    const gait=back?gate(u,23.04,23.42,24.8,25.18):gate(u,4.738,5.438,7.478,7.794);
    const pace=u*(back?11.11:18.612)+side*1.324,kick=abs(sin(pace));
    const d=back?portal.threshold+1.611-2.985*walk:4.346+travel*walk;
    const glimpse=back?gate(u,23.586,23.821,24.682,25.098):wait+.751*gate(u,5.475,5.85,6.198,6.641);
    portal.track(crew,d,side<0?.789:1.992,gait,.021+.071*kick*gait+.314*startle,back?-1:1);
    const trapped=back?0:ease(d,portal.threshold+1.581,portal.threshold+2.353);
    crew.scale.setScalar(scale*max(.001,1-trapped));
    body.position.z=.82+.024*kick*gait;
    body.rotation.set(.166*gait-.126*startle,-.072*gait*sin(pace)+.11*glimpse,
      -side*(back?-.248:1.219)*glimpse+.095*sin(pace)*gait,'ZYX');
    hat.position.z=(bulk?.457:.388)+.124*startle+.074*kick*gait;
    hat.rotation.y=-side*.07+.162*gait*sin(pace-.628);
    face.rotation.x=-.14*glimpse;
    gasp.scale.set(1+wait*.337,1,back?.449:.724+.365*cos(pace*.48)+.342*wait);
    for(const {s,arm,hip,shoe,sweat,brow,pupil} of arms){
      const stride=s*cos(pace)*gait;
      hip.rotation.x=.893*stride-.223*s*startle;
      hip.position.z=.46-.133*stride*stride+.138*max(0,s*sin(pace))*gait-.078*kick*gait;
      shoe.rotation.x=-hip.rotation.x*.81-.14*max(0,s*sin(pace))*gait;
      arm.rotation.set(-stride-.711*glimpse,-s*(.348*gait+.746*glimpse+.83*startle),
        gait*.114*sin(pace),'ZYX');
      brow.rotation.y=s*(.091+.176*glimpse);
      pupil.position.x=side*(.027-.078*glimpse);pupil.position.z=.021+.028*glimpse;
      const off=(u*3.087+(s<0?.6:0))%1;
      sweat.position.set(s*(.274+.133*off),.084+.569*off,1.353+.149*off+.115*sin(PI*off));
      sweat.rotation.x=-1.036;sweat.scale.setScalar(back?.0001:.0001+gait*.907*sin(PI*off));
    }
  }
  return {crew,run};
}

function courier(rig,portal,index,byBone){
  const node=rig.node,children=[];
  node.traverse(b=>{if(byBone.has(b))children.push([b,byBone.get(b)])});
  const s=portal.s;
  // Phase two deliberately waits. The hopper is the last one through, and
  // the chasing exception stops just short of the closing panels.
  const [start,finish,x,lane,size]=[
    [5.376,9.973,1.874,1.988,.831],
    [7.644,13.408,-.106,.783,.94],
    [5.694,10.089,1.781,1.879,.832],
    [5.421,9.142,3.314,.86,.7]][index];
  const cart=index===1;
  const last=portal.threshold+(cart?1.87:2.16);
  function run(t){
    if(t<0||t>=24.819)return;
    // All principal carriers remain in world space. The very last stretch
    // lies entirely behind the doors, before they are returned to the lane.
    const checked=gate(t,4.317+.128*index,4.773+.128*index,start+.096,start+.601);
    const retreat=cart?gate(t,6.035,6.348,6.809,7.45):0;
    const rush=gate(t,start,start+.716,finish-.656,finish);
    const u=clamp((t-start)/(finish-start));
    const stepTime=u<.2?u*u/.32:(u>.8?1-(1-u)*(1-u)/.32:(u-.1)/.8);
    const distance=x+(last-x)*stepTime-.091*checked-.419*retreat;
    const phase=(distance-x)*tau/(cart?.632:1.264)+index*.9;
    const hop=bell(t,4.637+.133*index,.119)+.733*bell(t,start-.1,.112);
    const bounce=abs(cos(phase))*rush;
    portal.track(node,distance,lane,rush,.251*hop+(cart?.008:.063)*bounce);
    node.visible=t<(cart?13.315:finish+.238);
    const far=ease(distance,portal.threshold+1.335,last);
    node.scale.setScalar(size*max(.0001,1-far));
    node.scale.z*=1+.082*hop-.044*bounce;
    node.rotateZ(-s*.875*checked+.049*sin(phase)*rush);
    node.rotateY(.063*sin(phase)*rush+.023*checked*sin(t*31));
    for(const [bone,[role,who,sign,end]] of children){
      if((role==='trot'&&who===0)||(role==='ride'&&who==='knee')){
        bone.rotation.x=hoof(bone,phase,rush,sign,end,who==='knee');
      }else if(role==='ride'&&who==='whiskers'){
        fitWhiskers(bone,sign);
      }else if(role==='ride'&&who==='grade'){
        bone.position.z=0;
      }else if(role==='march'){
        if(who==='grade'){
          bone.position.set(0,0,0);bone.quaternion.identity();
        }else if(who==='step'){
          const cycle=phase+sign*PI/2+(end===1?1.94:0);
          bone.position.set(.217*sign,(end<0?-.242:.472)+.074*rush*sin(cycle),
            .53+.134*rush*max(0,cos(cycle)));
          bone.rotation.set(-.255*sin(cycle)*rush+.078*hop,sign*.02*rush,0,'ZYX');
        }else if(who==='ear')bone.rotateZ(sign*(.184*checked+.16*sin(phase+sign)*rush));
        else if(who==='head')bone.rotateX(-.139*checked-.056*rush*cos(phase*2));
      }else if(role==='jumbo'){
        if(who==='step'){
          const w=sign*end;
          bone.position.set(.227*sign,end<0?-.237:.474,.53+.114*rush*max(0,-w*cos(phase)));
          bone.rotation.set(.331*w*sin(phase)*rush+.087*hop,sign*.031*rush,0,'ZYX');
        }else if(who==='ground')bone.position.z=0;
        else if(who==='ear')bone.rotateX(.216*sin(phase+sign)*rush-.231*hop);
        else if(who==='worry')bone.position.z+=.018*checked+.013*rush;
        else if(who==='pupil')bone.scale.multiplyScalar(1-.171*checked);
        else if(who==='maestro'){
          bone.rotateZ(-.591*checked-.172*rush);
          bone.rotateX(-.218*hop+.153*rush);
        }
        else if(who==='conduct')bone.rotateX(.113*sin(phase+sign)*rush-.231*checked);
      }else if(role==='trot'){
        bone.rotation.x=sign*.595*sin(phase)*rush+.116*hop;
        bone.position.z+=max(0,-sign*cos(phase))*.151*rush;
      }else if(role==='saddle'){
        bone.position.z+=.071*bounce;
        bone.rotation.x=.037*checked+.118*rush;
      }else if(role==='rider'&&index!==3){
        bone.rotation.x=(index===0?-.047:.149)*rush-.26*hop;
        bone.rotation.z=-s*(.42*checked+.153*rush);
      }else if(role==='lookAcross'){
        bone.rotation.set(-.153*checked-.101*hop+.066*cos(phase)*rush,.122*sin(t*7+index),-s*(.876*checked+.117*rush),'ZYX');
      }else if(role==='trunk'){
        bone.rotation.x=-.667+.216*sin(t*9.47);
        bone.rotation.z=.121*cos(phase);
      }else if(role==='wheels')bone.rotation.x=(distance-x)/(.217*size);
      else if(role==='suspension')bone.rotation.z=.115*sin(phase)*rush+.166*retreat;
      else if(role==='mailDirection')bone.rotation.z=PI*.5-.113*checked;
      else if(role==='queueFlag')bone.rotation.y=.377*sin(phase*.72)+.258*checked;
      else if(role==='conduct')bone.rotation.x=-.41-.654*checked+.38*rush*sin(phase+who);
      else if(role==='sniff')bone.rotation.y=who*(.617*hop+.125*sin(phase)*rush);
    }
  }
  return {run,node};
}

export function shelter({world,rigs,templates}){
  const w=doors(world,west),e=doors(world,east);
  const byBone=new Map(rigs.map(r=>[r.node,r.o.anim]));
  // Only the road couriers go through the doors. PHP and all five
  // balloons keep flying over the canal, including during the cutaway.
  const apparatus=rigs.filter(r=>isExpress(r.o.anim[0])&&!balloonTrack(r.o.anim));
  const animals=apparatus.filter(r=>r.o.anim[0]==='courier').map(r=>{
    const id=r.o.anim[1];
    return courier(r,id>=2?e:w,id,byBone);
  });
  const runners=[envelope(templates.getObjectByName('Runner 2'),w,0,false),
                 envelope(templates.getObjectByName('Runner 1'),e,1,true)];
  for(const runner of runners){runner.crew.visible=false;world.add(runner.crew)}
  const get=name=>world.getObjectByName(name);
  const alert=new Set(['bell','sway','flap','signal','vane','peck']);
  const rapid=rigs.filter(r=>alert.has(r.o.anim[0]));
  const keep=rigs.filter(r=>r.o.anim[0]==='maker');
  const postalRigs=rigs.filter(r=>r.o.anim[0]==='postal');
  const swivel=get('Gramophone • swivel'),horn=get('Gramophone • horn'),mouth=get('Gramophone • mouth');
  const cast=['Owl / head','Android / head','Go • following the current','Sloth / head','Traefik • watch the load'].map(get);
  const cheer=get('Android • free hand'),manifold=get('Windmill sails');
  const sights=rigs.filter(r=>r.o.anim[0]==='blink');
  const makerState=keep.map(({node})=>({node,p:new Vector3(),q:new Quaternion()}));
  const letter=rigs.filter(r=>['airmail','flutter'].includes(r.o.anim[0]));
  const oldVisibility=new Map();
  let acting=false;
  function restore(){
    if(!acting)return;
    for(const {node} of animals)node.visible=true;
    for(const {crew} of runners)crew.visible=false;
    for(const [node,visible] of oldVisibility)node.visible=visible;
    oldVisibility.clear();
    w.swing(-1);e.swing(-1);acting=false;
  }
  function perform(c,clock){
    acting=true;
    const {t,time,fear,panic,intake,blow,flash}=c;
    const cut=atShelter(time);
    if(cut)advance(apparatus,outage(t));
    w.swing(t);e.swing(t);
    if(cut)for(const {run} of animals)run(t);
    for(const {run} of runners)run(t);
    if(t>2.735&&t<24.823){
      for(const {node} of letter){oldVisibility.set(node,node.visible);node.visible=false}
    }
    if(fear>0)advance(rapid,clock+fear*(t-3.496)*.93);
    for(let i=0;i<cast.length;i++){
      const h=cast[i],s=i<3?-1:1;
      const flinch=bell(t,4.604+i*.08,.153)+.698*bell(t,13.253+i*.049,.15);
      h.rotateZ(s*(.428*fear+.133*panic*sin(t*7.3+i)));
      h.rotateX(-.362*fear-.145*flinch+.172*blow);
      h.rotateY(.086*panic*sin(17.347*t+i)+.133*flinch);
      h.position.z+=.099*flinch-.029*fear;
    }
    // The angler raises a hand over its head while the left glove keeps hold.
    cheer.rotateX(-1.521*fear+.217*panic*sin(t*15));
    cheer.rotateZ(.599*fear);
    for(const {node,o} of sights)node.scale.z*=1+.172*fear-.787*bell(t,18.689+.037*o.anim[1],.096);
    workshop.prepare(cut?outage(t):clock,fear,bell(t,4.693,.153),fear,panic);
    for(const {node,p,q,o} of postalRigs)workshop.apply(o.anim[1],o.anim[2],o.anim[3],node,p,q);
    // Swing the bell into the wind. The visible gust starts at its moving rim.
    const lead=gate(t,14.557,16.201,25.078,26.423);
    if(lead){
      for(const r of makerState){r.p.copy(r.node.position);r.q.copy(r.node.quaternion)}
      swivel.rotation.z=-.642-.583*blow+.207*intake+.026*flash*sin(t*19);
      horn.rotation.x=-.37+.131*intake+.174*blow-.072*flash+.019*blow*sin(17*t);
      for(const {node,p,q} of makerState){
        node.position.lerp(p,1-lead);node.quaternion.slerp(q,1-lead);
      }
    }
    manifold.rotateY(tau*2*step(t,18.934,21.878));
  }
  return {restore,perform,mouth,portal:{w,e},animals,runners};
}
