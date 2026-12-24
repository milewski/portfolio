import * as T from 'three';
import {ease,gate,bell,spring,step,mix,impact,max,sin,cos,PI} from './incident-score.js';

// The joint transforms are independent of the viewport. The native Blender
// and glTF versions can therefore sample the very same performance.
export function puppet(objects){
  const parts=new Map(objects.map(x=>[x.name,x]));
  const rest=new Map(objects.map(x=>[x,{p:x.position.clone(),q:x.quaternion.clone()}]));
  const turn=new T.Quaternion(),e=new T.Euler(),up=new T.Vector3(0,0,1),delta=new T.Vector3();
  const get=name=>parts.get(name);
  const root=get('The paper mite');
  const chest=get('Carapace'),head=get('Crown'),mouth=get('Palate'),tag=get('Incident tag');
  function pose(name,x=0,y=0,z=0){
    const o=get(name),k=rest.get(o);
    o.position.copy(k.p);o.scale.setScalar(1);
    o.quaternion.copy(k.q).multiply(turn.setFromEuler(e.set(x,y,z,'ZYX')));
    return o;
  }
  return c=>{
    const {t,heave,pull,reach,roar,yaw,hit}=c;
    const sniff=bell(t,9.45,.278)+bell(t,10.727,.35);
    const glance=-gate(t,3.29,3.54,3.89,4.233)+gate(t,4.043,4.354,4.682,5.002);
    const brace=bell(t,4.882,.222)+bell(t,5.804,.176);
    const dazed=gate(t,impact,impact+.228,16.25,16.692);
    const rattle=spring(t,impact,.96,24.5);
    const dangling=gate(t,15.751,16.054,16.616,17.04);
    const shake=.034*roar*sin(t*36)+.1*spring(t,6.374,1.23,14.5)+.148*rattle;
    const shudder=.094*spring(t,5.556,1.17)+.134*spring(t,6.357,1.587,16.31);
    const recoil=bell(t,14.811,.281);
    const blink=gate(t,3.701,3.759,3.817,3.91)+gate(t,5.745,5.83,5.863,6.009)+gate(t,8.323,8.4,8.45,8.564)
      +gate(t,11.129,11.211,11.246,11.368)+gate(t,impact-.014,impact+.053,impact+.251,impact+.397)
      +gate(t,15.658,15.728,15.771,15.856);
    // It grows behind the slit, then leans towards us. Keep the knuckles
    // pinned to the page even when the head ducks or the body drops away.
    const size=.714+.165*heave+.121*pull+.038*roar+.035*sniff-.088*recoil;
    const breath=.051*sin(4.278*t)+.037*cos(2.616*t);
    const shift=1.04*yaw-.057*glance+.234*rattle+.302*gate(t,2.417,2.912,3.562,4.672);
    const lift=breath+.184*heave+.11*pull-.161*roar-.196*brace-.121*sniff+.222*recoil-.379*wobble(dazed)
       -1.13*dangling-7.45*step(t,16.121,17.091);
    function wobble(x){return x+.18*sin(17*t)*x;}
    root.scale.setScalar(size);
    root.position.set(shift,0,5.066-5.19*size+lift+shudder*.531);
    pose('Carapace',.019*cos(4*t)+.028*roar,.013*sin(3*t)+.043*yaw,.14*yaw);
    const jawOpen=.109+.066*sin(3.1*t)+.79*roar+.249*sniff+.44*wobble(dazed)+.261*heave*(1-pull)+.082*glance;
    pose('Crown',-.012-.105*roar+.075*brace-.202*recoil+.144*wobble(dazed)+.06*sniff+shake*.36,
      .041*sin(2.68*t)+.268*yaw-.088*glance+.193*wobble(dazed)-.446*rattle+shake*.166,
      yaw-.017*sin(3*t)+.086*glance+.085*shake);
    head.position.z+=.084*sin(t*5.18)+shudder-.056*brace+.139*roar+.085*shake+.091*rattle;
    head.position.y-=.293*roar+.191*sniff-.388*recoil;
    pose('Jaw',.254*jawOpen+.014*sin(t*21)*roar);
    get('Jaw').position.z+=.112-.211*jawOpen;
    pose('Palate');mouth.scale.z=.94+.373*jawOpen;mouth.position.z-=.197*jawOpen;
    pose('Incident tag',.025+.061*sin(t*5.796)+.076*shudder,
      .076*cos(t*3.436)+.52*shudder+.222*yaw+.315*rattle,0);
    tag.position.z-=.138*roar;
    for(const s of [-1,1]){
      const brow=gate(t,13.68,14.19,14.61,14.838);
      const eye=pose('Eye '+s);
      eye.scale.z=(1-.979*blink)*(1-.223*roar-.163*sniff+.128*dazed+.066*brow);
      eye.position.z-=blink*.051;
      const gaze=pose('Gaze '+s);
      gaze.position.x+=.526*yaw+.149*glance+.137*sin(5.7*t)*wobble(dazed)-.077*s*roar
        -.188*s*gate(t,14.02,14.381,14.59,14.802);
      gaze.position.z+=.039*cos(t*5.87)-.061*sniff+.137*gate(t,13.8,14.22,14.596,14.887)+.089*dazed*cos(17.2*t);
      gaze.scale.setScalar(1-.164*roar-.385*dazed);
      const b=pose('Brow '+s,0,-s*(.114*roar-.416*wobble(dazed)-.146*brow+.142*blink));
      b.position.z+=.197*dazed+.059*sin(6.43*t+.74*s)-.087*roar-.113*blink+.183*brow+.141*recoil;
      pose('Horn '+s,0,-s*(.029*roar+.043*shake));
      pose('Feeler '+s,.112*sin(8.466*t+s)+.123*roar,.134*sin(6.021*t+s)+s*(.22*roar+.443*rattle+shudder-.244*wobble(dazed)),.054*cos(11*t));
      for(let lower=0;lower<2;lower++){
        const name=(lower?'Lower':'Grip')+' '+s;
        const arrival=lower?5.495+(s>0?.412:0):s<0?3.55:4.123;
        const release=lower?15.64+s*.168:16.481+s*.158;
        const land=step(t,arrival,arrival+.375),gone=step(t,release,release+.43);
        const clench=gate(t,arrival+.113,arrival+.437,release-.075,release+.194);
        const wiggle=.5+.5*sin(6.41*t+s+lower*2.847);
        const slip=.947*spring(t,arrival+.251,1.01)+.711*spring(t,5.605,1.061,18.6)+.528*spring(t,6.43,1.53,14.81)+.383*rattle;
        const go=land*(1-gone);
        const z=lower?2.781+.122*s+.154*wiggle:5.296-.422*s+.171*wiggle;
        const hand=pose(name,.041*shake,.136*s+.113*s*cos(3.256*t+s)+s*.35*slip-.843*s*gone,
          s*(.594*(1-clench)+.73*gone-.04-.039*roar));
        const scale=(lower?.719:.657)+reach*(lower?.281:.343);
        hand.scale.setScalar(max(.0001,scale*go/size));
        const gripX=(lower?2.227:2.783)*reach+.177+slip*.227-.271*(1-go);
        const gripZ=z+.11*slip+.23*brace-.184*roar+(.413*s+sin(t*26)*.083)*dangling-1.543*gone;
        hand.position.x=(s*gripX-shift)/size;
        hand.position.z=(gripZ-root.position.z)/size;
        hand.position.y=-2.788+1.131*(1-go)+slip*.394;
        for(let j=-1;j<=1;j++){
          const tap=bell(t,8.721+j*.155+s*.18,.131)+.77*bell(t,11.247+j*.176-s*.331,.148);
          pose(name+' finger '+j,.026*s*sin(t*7.323+j),s*(.063*cos(t*4+j*2)-.146*j*(1-clench)),
            s*(.643*(1-clench)+.553*tap-.229*slip-.03*wiggle));
        }
        pose(name+' thumb',s*.091,s*.12*wiggle,s*(.072-.197*slip));
        const arm=pose(name+' arm');
        hand.position.lerp(arm.position,1-go);
        delta.copy(hand.position).sub(arm.position);
        arm.scale.set(.001+.999*go,.001+.999*go,max(.001,delta.length()));
        if(go>0)arm.quaternion.setFromUnitVectors(up,delta.normalize());
      }
    }
  };
}
