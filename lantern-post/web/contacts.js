// Triggers read the evaluated Blender joints. They do not count distance
// travelled or attempt to play every missed cue after a scrub.
import {taps} from './tap-score.js';
const {abs,min,max,sin,floor}=Math;
const unit=x=>min(1,max(x));
// Voice, weight of a planted foot, pitch, audible radius, timber creak.
const walkers=[
  ['llama',.345,1.037,4.295,.082],
  ['php',.457,.937,4.75,.146],
  ['march',.287,1,4.17,0]
];
export function deck(p){
  if(p.y>3.92&&p.y<5.84&&abs(p.x)<3.66)return 2;
  if(p.y>-.22&&p.y<3&&abs(p.x)<5.412)return 1;
  return 0;
}
export function contacts(src,one,measure){
  let turn=0;
  // The walking rig counts planted shoes, including a last step on
  // stopping. Keep the counter here, independent of the village clock.
  let previousStep,wasWaving=false;
  function walk(live,actor){
    if(!actor){previousStep=undefined;wasWaving=false;return}
    const {position,ground,speed,step,run,waving}=actor;
    const shoes=src.miniSole??={point:position.clone(),visible:true,contact:'steps'};
    const jacket=src.miniCoat??={point:position.clone(),visible:true};
    shoes.point.copy(actor.sole??position);
    jacket.point.copy(position);jacket.point.z+=.71;
    measure(shoes);measure(jacket);
    if(live&&previousStep!==undefined){
      if(step>previousStep){
        // One dry attack per contact. Trainers creak on planks and
        // scuff on paving. Leave the decay on the ground as we move on.
        // The running action covers 1.026 metres in 33 frames at 60 Hz.
        const timber=ground==='wood',effort=unit(speed/1.87);
        const variant=step+(step>>2);
        const sample=timber?'step'+variant%3:'llamaStone'+variant%4;
        const gain=(.167+.058*effort+(run?.034:0))*(.94+.06*sin(step*2.4));
        const pitch=(timber?1.061:.914)+.131*effort+(run?.026:0)+.039*sin(step*2.057);
        one(sample,'miniSole',gain,pitch,run?4.64:3.87,'steps');
      }
      if(waving&&!wasWaving)one('taffeta','miniCoat',.059,1.326,3.56,'steps');
    }
    previousStep=step;wasWaving=waving;
  }

  // The shortest rebound only plants for 30 ms. A slow display can
  // miss the entire rest. Require a real lift in the evaluated rig,
  // then use the shared Blender contact mark to identify its landing.
  let lastStreet=-1;
  function feet(when,live,street){
    const time=street+1e-8;
    const beat=live&&time>lastStreet&&time-lastStreet<.41
      ?taps.findLast(tap=>tap[3]>lastStreet&&tap[3]<=time):null;
    lastStreet=time;
    for(const [kind,weight,tone,radius,creak] of walkers){
      const root=src[kind];
      const power=unit(root.speed*1.31);
      const quiet=kind==='march'&&power<.106;
      if(!live)root.last=-5;
      // A dangling leg can extend before the deck comes up to meet it.
      // While the tuft holds the brass ring the landing has its own cue.
      const tethered=kind==='php'&&src.tassel.point.distanceToSquared(src.rigging.point)<.04;
      for(let i=0;i<4;i++){
        const id=kind+i,s=src[id],o=s.obj,q=o.quaternion;
        // Height of the sole in the pitched local frame of the animal.
        // Two thresholds prevent double triggers while a hoof is planted.
        const roll=kind==='march'?.121*abs(2*(q.w*q.x+q.y*q.z)):0;
        const z=o.position.z+s.offset.z*(1-2*(q.x*q.x+q.y*q.y))-roll;
        if(tethered){s.raised=false;continue}
        if(!live){s.raised=z>.043;s.liftTime=-1;s.rest=null;s.last=-5}
        const bridge=deck(s.point);
        if(quiet&&i%2===0&&bridge===1){
          const strike=beat&&(beat[0]<0?0:2)===i&&s.liftTime>=beat[1]&&s.liftTime<beat[3];
          // Remember the actual planted point in case the next lift is
          // already visible. Its decay stays there as the leg lifts away.
          if(z>.011)s.liftTime=time;
          if(z<.0005){
            const rest=s.rest??={point:s.point.clone(),visible:true,contact:'steps'};
            rest.point.copy(s.point);
          }
          s.raised=false;
          if(!strike||!root.visible||root.obj.scale.x<.3)continue;
          const n=s.count++,variant=(3*n+i+(n>>2))%4;
          if(s.rest){measure(s.rest);s.impact=s.rest}
          one('marchBoard'+variant,id,.067+.071*unit(beat[4]/.208),1.132+.063*sin(n*2.39+i),3.74,'steps');
          s.impact=null;
          continue;
        }
        if(!live)continue;
        if(z>.043)s.raised=true;
        if(z>(kind==='march'?.0018:.012)||!s.raised)continue;
        s.raised=false;
        if(!root.visible||root.obj.scale.x<.3||power<.106||when-s.last<.118)continue;
        // FrankenPHP walks in four beats. Coalesce a pair of contacts
        // landing within 40 ms, especially during a scramble.
        if(kind==='march'&&when-root.last<.04)continue;
        root.last=when;
        s.last=when;
        const n=s.count++,side=i%2,variant=(3*n+i+(n>>2))%4;
        const level=weight*(.64+.36*power)*(side?.724:1)*(.932+.068*sin(1.921*n+i));
        const pitch=tone+.053*sin(2.81*n+i*.91);
        one(kind+(bridge?'Board':'Stone')+variant,id,level,pitch,radius,'steps');
        if(creak&&bridge&&!side&&(n+i)%5===1)
          one('creak'+(n%3),bridge===1?'redBridge':'highBridge',creak,.857+.137*bridge,4.94,'steps');
        // Only the heavier swings bring the links together. The necklace
        // travels on with the animal after a foot has left the board.
        if(kind==='march'&&root.count++%9===4)
          one('marchChain'+(floor(root.count/9)%2),'trunk',.061*power,1+.078*sin(root.count),3.46,'steps');
      }
    }
    // The cart has two axles. They pass the same crossmember a fraction
    // of a second apart. It makes no wheel sounds when waiting for a frame.
    for(let i=0;i<2;i++){
      const id='axle'+i,s=src[id],p=s.point;
      const bridge=deck(p);
      const joint=bridge===1?floor((p.x+5.41)/.8115):floor((p.x+3.665)/.7583);
      if(live&&bridge&&s.bridge===bridge&&s.joint!==joint&&src.cart.speed>.29&&
          abs(joint-s.joint)===1&&when-s.last>.103&&src.cart.visible&&src.cart.obj.scale.x>.35){
        // The west lip extends 2 mm past the first crossmember. A
        // negative remainder here requests the nonexistent "joint-1".
        one('joint'+(((joint+i)%3+3)%3),id,(i?.121:.168)*(.45+.55*unit(src.cart.speed*.53)),.93+.061*i+.033*sin(joint),4.19,'steps');
        s.last=when;
      }
      s.bridge=bridge;s.joint=joint;
    }
  }
  function surface(id,when,live,high,low,above,below){
    const s=src[id],p=s.point;
    const line=s.waterline??={prior:p.clone(),point:p.clone(),contact:'water',visible:true};
    if(!live||s.above==null){
      s.above=p.z>(high+low)*.5;
    }else if(s.above?p.z<low:p.z>high){
      const play=s.above?below:above,z=s.above?low:high;
      // A late frame can already show the fish hidden underwater. Intersect
      // the segment from the last rendered pose with the trigger plane.
      if(play&&(line.seen||s.visible)&&when-s.last>.086){
        line.point.lerpVectors(line.prior,p,unit((z-line.prior.z)/(p.z-line.prior.z)));
        measure(line);
        s.impact=line;
        play(s);
        s.impact=null;
      }
      s.above=!s.above;
      s.last=when;
    }
    line.prior.copy(p);line.seen=s.visible;
  }
  function water(when,live,t){
    // The fish leave and re-enter the water at different points. The exit
    // splashes, tail flicks and much deeper entries have separate voices.
    for(let i=0;i<4;i++){
      // Trigger only the lead bead of each stream. Its last small rise
      // disturbs the surface and the pop stays behind at that contact.
      const vent='pearl'+i;
      surface(vent,when,live,-.115,-.235,s=>{
        const gain=[.103,.076,.087,.064][i];
        one(vent,vent,gain,.924+.129*sin(.745*(s.count++)+.25*i),3.48,'water');
      });
      const k='koi'+i;
      surface(k,when,live,.091,.064,()=>{
        one('leap'+i,k,.385,1.043-.02*i,5.74,'water');
      },s=>{
        const n=s.count++;
        one('plunge'+i,k,.55,.958+.041*sin(i+.814*n),6.48,'water');
        one('drops'+(3-i),k,.121,1.22-.051*i,4.338,'water');
      });
      const b='beak'+i;
      surface(b,when,live,i?.148:.255,i?.048:.161,null,()=>{
        one('flick'+i,b,i?.083:.102,1.386+.037*i,3.65,'water');
      });
    }
    surface('catch',when,live,.168,.075,()=>{
      one('leap2','catch',.366,1.086,5.787,'water');
      one('drops1','catch',.132,1.229,4.757,'water');
    },()=>{
      one('plunge0','catch',.512,.862,6.532,'water');
      one('drops3','catch',.172,1.111,4.981,'water');
    });
    for(let i=0;i<2;i++){
      const k='blade'+i;
      surface(k,when,live,.075,.027,s=>{
        one('drops'+(i+2),k,.094,1.019+.057*sin(++s.count),4.166,'water');
      },s=>{
        one('scull'+i,k,.196,.901+.052*sin(s.count+1.617*i),5.088,'water');
      });
    }
    // Each of the sixteen paddles turns through the water once per
    // revolution. Match the keyed shaft rotation, including the phase.
    const wheel=src.wheel.obj.quaternion;
    const step=Math.floor(16*Math.atan2(wheel.y,wheel.w)/Math.PI);
    if(live&&turn!==step&&when-src.wheel.last>.412&&src.wheel.visible){
      src.wheel.last=when;
      const j=(step+32)%16;
      one('flick'+j%4,'sluice',.196+.025*sin(j),.79+.034*(j%5),4.98,'water');
      if(j%4===1)one('creak'+j%3,'wheel',.097,.839+.086*sin(t),4.72,'water');
    }
    turn=step;
  }
  return {feet,water,walk};
}
