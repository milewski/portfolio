// Foley follows the actual Blender wheelbase, shoes and pistons. The
// village mixer owns muting, ducking, stereo fallback and voice limits.
import {Vector3} from 'three';
import {levelAt} from './spatial.js';
import {promenadePlan as plan} from './promenade-paths.js';

const casts=new WeakMap();
const {min,max,abs,exp,sin}=Math;
// Weight and pitch of the same timber recording for each pair of shoes.
const soles={
  'Captain Kettle':[.124,.947], 'Pomelo Scout':[.092,1.293],
  'Nimbus Gardener':[.107,1.069], 'Clockwork Spindle':[.101,1.183]
};

function cast(riders){
  const roots=riders[0].parent.children;
  const source=(actor,kind,offset=new Vector3())=>({
    actor,kind,offset,point:new Vector3(),previous:new Vector3(),speed:0,
    visible:true,contact:kind==='shoe'?'steps':null,down:false,serial:0,last:null
  });
  const all=riders.map(o=>source(o,'scooter',new Vector3(0,.18,.37)));
  for(const actor of roots){
    if(actor.userData.role==='Neighbour'){
      actor.traverse(part=>{
        if(!part.userData.name?.includes(' · sole '))return;
        const shoe=source(part,'shoe');
        [shoe.level,shoe.pitch]=soles[actor.userData.name]??[.105,1.063];
        all.push(shoe);
      });
    }
    if(actor.userData.role==='Lock lift'){
      const a=actor.userData.name.startsWith('West')?plan.west:plan.east;
      const x=(a[0]+Math.sign(a[0])*plan.lane)*.5;
      all.push(source(actor,'hydraulic',new Vector3(x,(a[1]+plan.foot)*.5,(a[2]+plan.crest)*.5)));
    }
  }
  casts.set(riders[0],all);
  return all;
}

export function promenadeSound(bus,head,riders,t,discontinuity,emitters){
  if(!riders?.length||!head?.measure)return;
  const sources=casts.get(riders[0])??cast(riders);
  for(let i=0;i<sources.length;i++){
    const site=sources[i];
    const {actor,point,previous,kind}=site;
    // The live mixer follows each moving motor and bell in 3D. Only
    // shoe contacts stay anchored to the board on which they landed.
    const from='quay-'+kind+i;
    if(emitters)emitters[from]=site;
    const dt=t-site.last;
    const seek=discontinuity||site.last==null||dt<0||dt>.3;
    actor.localToWorld(point.copy(site.offset));
    // The ankle origins sit 69 mm above the plank at touchdown. Leave
    // the source on the timber even as the shoe continues into its roll.
    const contact=kind==='shoe'&&point.z-plan.elevation<.076;
    if(contact)point.z=plan.elevation;
    head.measure(site);
    const once=(sample,stem,volume,pitch,reach)=>{
      if(seek)return;
      const gain=levelAt(site,volume,reach);
      if(emitters)bus.hit(sample,stem,gain,site.pan,pitch,site.cut,from,volume,reach);
      else bus.hit(sample,stem,gain,site.pan,pitch,site.cut);
    };
    if(kind==='shoe'){
      // Each ankle crosses this threshold once per landing. No replayed
      // footfalls when the film is scrubbed or an encounter changes take.
      if(contact&&!site.down&&!seek){
        const n=site.serial++;
        once('step'+((n+i)%3),'steps',site.level,site.pitch+.041*sin(i+n*2.13),3.08);
      }
      site.down=contact;
    }else{
      if(seek)site.speed=0;
      else if(dt>0){
        const velocity=min(7,point.distanceTo(previous)/dt);
        site.speed+=(velocity-site.speed)*(1-exp(-dt*11));
      }
      const loop=(sample,stem,volume,pitch,reach)=>{
        const gain=levelAt(site,volume,reach),id='quay-'+sample+i;
        if(emitters)bus.loop(sample,stem,gain,site.pan,pitch,site.cut,id,from);
        else bus.loop(sample,stem,gain,site.pan,pitch,site.cut,id);
      };
      if(kind==='scooter'){
        const load=min(1,site.speed/3);
        const pitch=i===0?.84:.688;
        const approach=seek||dt<=0?0:(site.distance-site.previousDistance)/dt;
        const doppler=1-min(.137,max(-.137,approach*.035));
        loop('drive','work',.038+.104*load,(pitch+.439*load)*doppler,4.82);
        loop('cart','steps',.087*load,(.738+.575*load)*doppler,4.37);
        if((previous.x<0)!==(point.x<0)&&abs(point.x-previous.x)>.001)
          once('handbell','steps',.126,i?1.33:1.02,5.81);
        site.previousDistance=site.distance;
      }else{
        const load=min(1,site.speed/1.9);
        if(load>.01)loop('lift','work',.18*load,.663+.179*load,6.38);
        const height=actor.position.z;
        const stop=height<.017||height>3.885;
        if(stop&&!site.down)once('shackle','work',.173,.837,6.88);
        site.down=stop;
      }
    }
    previous.copy(point);site.last=t;
  }
}
