// Transport foley uses the existing local sample bank and mixer channels.
// Keep the bus names distinct from the real printer, crane and drone.
import {levelAt} from './spatial.js';
const {sin,abs}=Math;
const motif=[62,66,69,73,76,78,81];
export function toysSound(bus,head,radio,discontinuity,sources){
  for(let r=radio;r?.toy;r=r.next)voice(bus,head,r,discontinuity,sources);
}

function voice(bus,head,radio,discontinuity,sources){
  const {age,load,toy,space,stamps,ambient}=radio;
  const prior=discontinuity||radio.last==null||abs(age-radio.last)>.48?age:radio.last;
  const name='u1-'+toy;
  const input=sources||radio;
  const site=input[name]??={visible:true};
  site.point=radio.position;
  head.measure(site);
  const pan=site.pan,cut=site.cut;
  const radius=space?8.46:5.49;
  const from=sources?name:undefined;
  const gainAt=level=>levelAt(site,level*(ambient?.68:.872),radius);
  const loop=(sample,channel,gain,rate,id=sample,balance=0)=>{
    if(gain>.0001)bus.loop(sample,channel,gainAt(gain),pan+balance,rate,cut,name+'-'+id,from);
  };
  const cue=(sample,channel,gain,rate)=>
    bus.hit(sample,channel,gainAt(gain),pan,rate,cut,from,gain*(ambient?.68:.872),radius);
  const once=(t,sample,channel,gain,rate)=>{
    if(prior<t&&age>=t)cue(sample,channel,gain,rate);
  };
  if(radio.reentry!=null){
    const t=radio.reentry,last=radio.prevEntry??t;
    const gain=Math.min(1,(5+t)/3);
    if(t<0){
      bus.loop('wind','nature',.16+gain*.41,-.131,.342+gain*.74,7200,'toy-reentry');
      bus.loop('spray','air',gain*.46,.097,.47+gain*.24,5120,'toy-flame');
    }
    if(last<0&&t>=0){
      bus.hit('wake','water',.89,0,.51);
      bus.hit('stop','work',.48,.055,.44);
    }
    if(t>=0&&t<3.14){
      bus.loop('spray','water',.81*(1-t/3.14),-.052,.629+t*.1,8750,'toy-plume');
      bus.loop('dockwash0','water',.64*(1-t/3.14),.16,.55,6200,'toy-lake');
    }
    if(t>=8&&t<=21)bus.loop('paddling','water',.23*sin((t-8)/13*Math.PI),-.12,.61,4200,'toy-refill');
    radio.prevEntry=t;
  }else if(!ambient&&radio.build>=5.613&&radio.build<36.4){
    const t=radio.build;
    if(t>28.66)loop('cooling','air',.179,1.29);
    else if(t<24.28)loop('cart','steps',.069,.91);
    if(t>=26.607&&radio.prevBuild<26.607)cue('sync','work',.17,1.34);
    radio.prevBuild=t;
  }else if(space){
    if(!radio.wasSpace)bus.hit('sync','air',.135,0,.815);
    bus.loop('wind','nature',.114+.023*sin(age*.73),-.38,.377,3220,'toy-night');
    bus.loop('cooling','air',.116+.052*load,.276,.331+.126*load,2890,'toy-drive');
    loop('cable','air',.183*load,.498+.45*load);
    if(stamps>radio.lastStamps&&!discontinuity){
      const pitch=2**((motif[(stamps-1)%7]-79)/12);
      bus.hit('glass','nature',.191,0,pitch);
      bus.hit('handbell','nature',.059,0,pitch*1.5);
    }
  }else{
    if(age>.41&&age<3.56){
      loop('stepper','work',.203,.87+.19*sin(age*18.12));
      loop('drive','work',.133,.735);
    }
    if((age>=3.56&&age<6.27)||(age>7.31&&age<8.93)){
      loop('pulley','work',.133,.789+.163*sin(age*3.8));
      loop('lift','work',.145,1.115);
    }
    once(3.562,'peep','work',.111,1.29);
    once(4.815,'shackle','work',.148,1.59);
    once(6.274,toy==='ship'?'wake':'stop',toy==='ship'?'water':'work',.165,.834);
    if(toy==='rocket'){
      for(let i=0;i<3;i++)once(6.342+.591*i,'peep','work',.124,.77+.113*i);
      once(8.134,'sync','air',.24,.66);
      once(10.538,'shackle','air',.173,.71);
      if(age>=8.1){
        loop('spray','air',.575,.506,'plume',-.084);
        loop('wind','air',.74,.698+.13*sin(age*2.64),'ascent',.087);
        loop('drive','work',.37,.557,'rumble');
      }
    }else if(age>6.25){
      if(toy==='car'){
        if(ambient)once(13.975,'peep','work',.119,1.426);
        loop('drive','work',(ambient?.012:.072)+.218*load,.412+load*.97);
        loop('cart','steps',.166*load,.842+load*.578);
        loop('stepper','work',.042*abs(radio.steer),1.28,'servo');
      }else{
        loop('paddling','water',.072+.229*load,.775+.414*load);
        loop('drive','work',.066+.119*load,.379+.383*load);
        loop('dockwash0','water',.114*load,.95,'foam');
      }
      if(radio.blocked&&!radio.lastBump&&!discontinuity&&age-(radio.bumpAt??-2)>.84){
        radio.bumpAt=age;
        if(toy==='ship')cue('wake','water',.167,1.32);
        else cue('stop','work',.115,.917);
      }
    }
  }
  radio.wasSpace=space;radio.last=age;
  radio.lastStamps=stamps;radio.lastBump=radio.blocked;
}
