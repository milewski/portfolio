// Foley sheet for the 48-second village. Cues are in the time of the
// actual object they belong to. An orbit, a jump to a camera or a scrub
// can change distance but never causes missed notes to pile up.
import {levelAt} from './spatial.js';
import {promenadeSound} from './promenade-sound.js';
import {toysSound} from './toys-sound.js';
import {realmSound} from './realm-sound.js';
import {notes} from './nocturne.js';
import {balloonTime,impacts} from './tailwind.js';
import {contacts} from './contacts.js';
import {ease,gate} from './incident-score.js';
import {readyAt} from './freight.js';
import {whistles} from './duo.js';
import {strike} from './typing-score.js';
const {abs,sin,cos,min,max,sqrt,PI}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),wrap=(v,d)=>v-d*Math.floor(v/d);
const tapTimes=[.875,1.461,2.057,7.513,8.105,8.741,9.32,14.721,15.314,15.937,27.18,27.489];
// Distances from each threshold in metres. The glass take is E6.
// A D major call at the east mouth resolves an octave higher on return.
const portals=[
  ['eastGate','dockwash1',.682,[[-1.16,74,.093],[-.534,78,.078],[0,81,.087]]],
  ['westGate','dockwash0',.813,[[-1.57,76,.066],[-1.12,78,.071],[-.67,81,.079],[0,86,.077]]]
];

const receiptNotes=[81,85,86,90,93,98];
export function locations({sources:src,head,listen,havenMarks},bus){
  let prev=-1,stamp='',flight='',roll=0,domain='village';
  const marks=new Map(),tracks=new Map();
  const sync=contacts(src,one,head.measure);
  const wing=src.sky.obj.getObjectByName('Duo • wing 1');
  let trigger=false,now=0,latch='';
  function watch(){
    // The mechanical cues are on the work bus. Fire them after listen()
    // updates the microphone for the moving close-up.
    switch(latch){
      case 'lift':one('shackle','watch',.217,1.57,2.64);break;
      case 'wind':one('escapement','watch',.141,1.53,2.32);break;
      case 'chime':
        one('handbell','watch',.118,1.262,2.76);
        one('glass','watch',.069,1.413,2.38);
        break;
      case 'shut':
        one('key3','watch',.193,.774,2.65);
        one('shackle','watch',.162,1.072,2.51);
    }
    latch='';
  }
  function bed(id,obj,gain,pace=1,radius=7.1,key='work',offset=0,name=id){
    const s=src[obj];
    bus.loop(id,key,levelAt(s,gain,radius),s.pan+offset,pace,s.cut,name,obj);
  }
  function one(id,obj,value,pace=1,radius=6.7,key='work'){
    const s=src[obj].impact??src[obj];
    bus.hit(id,key,levelAt(s,value,radius),s.pan,pace,s.cut,obj,value,radius);
  }
  function strip(label,t,length=48){
    const value=wrap(t,length),last=tracks.get(label);
    tracks.set(label,value);
    const distance=last==null?0:wrap(value-last,length);
    const play=trigger&&distance>1e-7&&distance<min(length*.5,.527);
    return (at,...args)=>{
      // Treat a key within floating-point noise of the current time
      // as reached. Use the same tolerance at the previous frame so a
      // quantized position at the loop join cannot fire twice or skip.
      if(play&&wrap(value-at+1e-8,length)<distance)one(...args);
    };
  }
  function wildlife(t,light){
    const night=ease(light,.398,.94),day=1-night;
    // A low, diffuse stereo bed connects the named stretches of river.
    // Bring discrete eddies, fast water and the two quays into focus as
    // the camera descends. Keep some air over the rooftops at long range.
    const open=ease(head.range,4.9,21.6);
    const altitude=clamp((head.mic.z-1.1)/12);
    const wash=(.49+.423*open)*(1-.32*altitude);
    bus.loop('canalL','water',wash*(.197+.042*sin(t*.43)),-.711,1,9687);
    bus.loop('canalR','water',wash*(.187+.038*cos(t*.68)),.712,1.024,10453);
    bus.loop('leaves','nature',(.132+.038*sin(.389*t))*(.97+.51*altitude),src.trees.pan*.597,.947,8925);
    bed('falls','falls',.423,1,8.72,'water');
    bed('spray','spray',.294,.973,4.72,'water');
    bed('brook','brook',.242,1.047,5.63,'water');
    bed('dockwash0','westJetty',.272,.934,4.94,'water');
    bed('dockwash1','eastJetty',.249,1.012,4.76,'water');
    bed('paddling','duck',.093+.067*clamp(src.duck.speed),.881+.132*clamp(src.duck.speed),3.43,'water');
    bed('reeds','reed',.037+.293*night,.921,13.8,'nature');
    bed('wheel','wheel',.248,1,5.47,'water');
    bed('leaves','cedar',.137+.054*sin(t*.33),1.173,5.37,'nature',0,'cedar');
    const drip=strip('dockside',t,19.731);
    for(const [a,j,where] of [[.447,0,'westJetty'],[2.734,2,'eastJetty'],[4.243,1,'highBridge'],
      [6.571,3,'sluice'],[9.421,2,'redBridge'],[11.283,0,'eastJetty'],[14.186,3,'westJetty'],[16.325,1,'spray']])
      drip(a,'drops'+j,where,.135,.902+.041*j,4.1,'water');
    const calls=strip('canopy',t,61.743);
    for(const [a,i,o,p] of [[.83,1,'pines',1.08],[3.553,3,'trees',.968],[7.39,0,'trees',1.074],
          [9.49,1,'sign',.891],[14.497,2,'pines',.939],[17.91,0,'roof',.896],[18.811,1,'pines',.948],
          [25.42,3,'trees',1.013],[27.91,3,'trees',.935],[31.219,2,'pines',1.078],[36.818,0,'trees',.793],
          [40.83,1,'pines',1.03],[44.786,3,'roof',.951],[46.1,3,'pines',.869],[53.792,1,'trees',1.072],
          [57.22,2,'sign',1.038],[58.051,0,'trees',1.162]]){
      calls(a,'bird'+i,o,.153*day+.012,p,16.33,'nature');
    }
    const pond=strip('pond',t,21.407);
    for(const [a,p] of [[1.274,1.03],[4.72,.89],[5.931,1.11],[12.423,.91],[18.82,1.193]])
      pond(a,'pond','reed',night*.183,p,12,'nature');
    const flock=strip('ducks',t,29.214);
    for(const [a,i,p] of [[4.253,0,.96],[4.661,1,1.16],[13.72,1,.98],[18.141,1,1.11],[18.577,0,.933],[24.181,1,.728]]){
      flock(a,'quack'+i,'beak0',.209*(.723+.277*day),p,7.951,'nature');
    }
    const chime=strip('chimes',t,36.273);
    for(const [a,p] of [[2.208,.891],[2.647,1.059],[8.896,.707],[23.13,.891],[23.316,.794],[24.671,.707],[31.447,1.059]])
      chime(a,'glass',a>20?'sign':'roof',.081,p,10.54,'nature');
  }
  function courier(cue,dusk){
    const {sky}=src,level=1-.58*ease(dusk,.398,.94);
    // Cue the breath just before the beak opens fully. Both syllables
    // share one moving voice, including through a turn or a camera move.
    for(let i=0;i<whistles.length;i++){
      const variant=(i+(i>>2))%2;
      cue(whistles[i]-.043,'duo'+variant,'sky',level*(.122+.016*sin(i*4.23)),1+.036*cos(i*2.73),8.65,'nature');
    }
    // The first Blender shape cups the feathers on a downstroke. A
    // gliding wing never passes the upper threshold. Re-arm on recovery.
    const cup=wing.weights[0];
    if(!trigger||cup<.29)sky.raised=cup<.29;
    if(!sky.raised||cup<.45)return;
    sky.raised=false;
    const n=sky.count++,effort=clamp(.19*sky.speed+.097*sky.velocity.z);
    one('pinion'+((n+(n>>2))%2),'sky',.048+.038*effort,.926+.128*effort+.052*sin(2.28*n),3.56,'nature');
  }
  function haven(t,incident,lap){
    // Sparse reflections in the stone mouths belong to the background
    // mix, even while Moby is loading or the village clock is interrupted.
    const air=strip('havenAir',t,24);
    air(2.51,'glass','eastGate',.038,.44545,4.71,'nature');
    air(3.19,'glass','eastGate',.023,.66742,4.28,'nature');
    air(8.66,'glass','westGate',.033,.5,4.62,'nature');
    air(9.49,'glass','westGate',.022,.74915,4.31,'nature');
    air(13.32,'glass','eastGate',.028,.56123,4.53,'nature');
    air(21.73,'glass','westGate',.032,.44545,4.41,'nature');

    if(havenMarks&&!incident){
      const beat=strip('glassStream',lap);
      const nearest=src.eastGate.distance<src.westGate.distance?'eastGate':'westGate';
      for(const at of havenMarks.splashes){
        beat(at,'flick2',nearest,.114,1.239,4.64,'water');
        beat(at+.108,'drops3',nearest,.081,1.311,3.76,'water');
      }
      // Each receipt at the exchange lights one ring and plays one note.
      for(let i=0;i<havenMarks.receipts.length;i++){
        beat(havenMarks.receipts[i],'glass','eastGate',.049,2**((receiptNotes[i]-88)/12),6.18);
      }
    }

    // Read the performed position so the sound follows the swimming
    // clock. At about 3 m/s the cue strip rejects the hidden jump between
    // mouths as a seek. Each note decays at its own fixed gate.
    const {whale}=src,x=whale.point.x;
    const crossing=strip('havenPass',x/3);
    for(const [where,water,pace,chord] of portals){
      const centre=src[where].point.x;
      const swell=incident||!whale.visible?0:gate(x-centre,-2.85,-.37,.26,2.76);
      bed(water,where,.062+.151*swell,pace+.244*swell,5.26,'water',0,where);
      if(!swell)continue;
      crossing((centre-.67)/3,'wake',where,.157,pace,7.46,'water');
      for(const [offset,note,level] of chord)
        crossing((centre+offset)/3,'glass',where,level,2**((note-88)/12),8.93);
    }
  }
  function village(t,post,dusk){
    const own=strip('village',t),round=strip('twelve',t,12);
    for(let i=0;i<4;i++){
      own(i*12+.087,i%2?'time':'tower','clock',i?.229:.311,1,13);
      if(!i)own(.79,'time','clock',.184,.943,13);
    }
    round(3.46,'switch','line',.191,.812);
    round(4.432,'peep','line',.148,1.282,5);
    bed('pulley','line',.168*gate(wrap(t,12),3.91,4.261,5.799,6.164),1.451,4.629,'work',0,'reel');
    const letter=strip('post',post,16);
    letter(.079,'paper','paper',.261,1.11,7.73);
    letter(5.122,'paper','paper',.138,.782,7.46);
    letter(9.761,'flutter','paper',.148,1.127,7.23);
    letter(11.987,'paper','registry',.166,.91);
    letter(12.41,'tray','registry',.104,1.176);
    courier(own,dusk);
    const crossing=strip('cars',t,16);
    crossing(3.827,'handbell','lift',.137,1.007,9.232);
    crossing(11.916,'handbell','lift2',.111,1.17,8.139);
    for(const name of ['lift','lift2']){
      const v=clamp(src[name].speed*.53);
      bed('cable',name,.131*v,.568+.54*v,6.816,'work',0,name);
    }
    bed('mill','mill',.143,.941,7.714);
    // The front intake runs a little slower than the card's three fans.
    bed('cooling','intake',.076,.694+.026*cos(t*.71),3.12,'work',0,'case-fan');
    own(3.418,'tick','fan',.101,.631,3.919);
    own(27.197,'tick','fan',.112,.793,3.67);
  }
  let lastLap,lastTap,lastGuest=0,lastRebuke=0,lastMotion='type',guestAt=-1;
  function keyboard(boat){
    const {serial,side,key,motion='type',mood=0,guest=0,guestSide=side,rebuke=0}=boat.typing??strike(boat.lap);
    // Live visitors can stop one clock while the swimmer keeps moving.
    // Snapshot the counters even on a seek and never replay the backlog.
    // The speed control tops out at 2x. Allow a little skew between
    // the audio device and the display before treating a skip as a seek.
    const play=trigger&&wrap(boat.lap-lastLap,48)<min(.333,2*(now-prev)+.04);
    const injected=guest>lastGuest;
    const resume=motion==='type'&&(lastMotion!=='type'||(!guest&&lastGuest>0));
    if(play&&injected){
      // A brighter cap on every visitor press. Ring once per burst so
      // rapid input leaves room in the mixer for the other characters.
      const half=guestSide<0?'keysLeft':'keysRight';
      one('key'+(3+guest%2),half,.233,1.118+.025*sin(guest*2.3),4.93);
      if(now-guestAt>.38)one('tick',half,.032,guestSide<0?.749:.891,3.46);
      guestAt=now;
    }
    if(play&&rebuke>lastRebuke&&mood>0){
      // The same questioning squeak drops into a longer, lower grumble.
      one('peep','unsloth',.064+.024*mood,.748-.114*mood,5.21);
      if(mood>1)one('marchBreath1','unsloth',.029*mood,1.712-.212*mood,4.6);
    }
    if(play&&!injected&&!resume&&motion!=='hold'&&serial!==lastTap){
      const half=side<0?'keysLeft':'keysRight';
      const accent=cos(serial*2.391),bend=.024*sin(serial*3.317);
      if(motion==='erase'){
        // The long key has a low spring and a heavier first impact.
        one('key0',half,.197+.033*mood+.012*accent,.883-.039*mood+bend,4.95);
        if(lastMotion!==motion)one('stop',half,.065+.013*mood,1.216,4.02);
      }else{
        const fixing=motion==='repair';
        const gain=fixing?.169+.024*mood:.147;
        const rate=fixing?.948+.044*mood:.904+.011*wrap(key,5);
        one('key'+wrap(key+serial,5),half,gain+.014*accent,rate+bend,4.57);
      }
    }
    lastTap=serial;lastLap=boat.lap;lastGuest=guest;lastRebuke=rebuke;lastMotion=motion;
  }
  function port(boat){
    const f=boat.freight,load=f.time,pressClock=f.beltTime;
    const dock=strip('dock',load),press=strip('press',pressClock);
    keyboard(boat);
    // Follow the same six releases as the rollers, even if a visitor
    // pauses the delivery clock to play with Unsloth's keyboard.
    bed('cooling','fan',.119+.038*f.press.lift,.989+.145*f.press.lift,3.82);
    bed('belt','belt',.036+.153*f.press.light,.725+.315*f.press.lift,5.448);
    const travel=load>=0&&load<28.78?gate(f.v,.051,.354,4.553,4.787):0;
    bed('pulley','winch',.174*travel,.673+.42*sin(f.v*PI/4.8),6.36);
    for(const [j,stamp] of readyAt.entries()){
      press(stamp,'sync','keys',.097,1+.012*j,5.425);
      press(stamp+.058,'servo','belt',.157,.914,6.388);
      press(stamp+.61,'wood','belt',.186,.987,6.923);
      press(stamp+1.903,'tray','crates',.131,.971,6.257);
      const t=4.8*j;
      dock(t+.48,'lock','clamp',.234,1.086,7.21);
      dock(t+1.333,'tray','dock',.098,.962,5.452);
      dock(t+3.193,'wood','berth',.338,1-.018*j,9.263);
      dock(t+3.29,'lock','berth',.134,.908,6.686);
      dock(t+3.48,'dip','whale',.23,1.186,7.53,'water');
    }
    dock(28.179,'spout','whale',.377,.987,10);
    dock(28.588,'signal','whale',.167,1,12.896);
    dock(29.981,'wake','whale',.272,1,9.117,'water');
    dock(35.821,'spout','whale',.318,1.116,10.444);
    dock(47.463,'handbell','berth',.152,.775,8.41);
    for(let j=0;j<9;j++){
      const t=28.967+1.332*j;
      dock(t,'splash','whale',.15*(.84+.159*sin(j*4)),.823+.038*cos(j),8.17,'water');
    }
    bed('paddling','whale',.29*boat.speed*(1-boat.hidden),.724+.311*boat.speed,8.64,'water',0,'current');
  }
  function traffic(t,cartTime,elapsed){
    const crew=strip('crew',t);
    crew(3.733,'bleat','llamaHead',.172,.973,7.743);
    crew(28.654,'bleat','llamaHead',.172,1.138);
    const sky=strip('sky',balloonTime(elapsed));
    for(const at of [8.041,10.297,15.231,21.46,24.353,27.264,29.827,30.911,32.607,34.262])
      sky(at,'taffeta','balloon',.102+.043*cos(3.21*at),.993+.19*sin(9.124*at),5.819);
    sky(23.79,'shackle','rigging',.151,1.147,6.13);
    sky(33.22,'trunk','phpHead',.127,.89,7.253);
    for(const at of impacts){
      sky(at-.677,'trunk','phpHead',.183,1.19,7.28);
      sky(at,'glass','nova',.319,1.389,8.14);
      sky(at+.031,'flick0','nova',.163,.869,6.96,'water');
      sky(at+.081,'glass','nova',.109,1.891,6.45);
      sky(at+.164,'drops2','nova',.102,1.247,5.88,'water');
      sky(at+1.139,'hemp','rigging',.117,1.212,6.36);
      sky(at+1.822,'shackle','rigging',.121,1.34,6.13);
    }
    // Start the air just before the five trunk lifts. The G above the
    // ninth bar's bass is a quiet reply, leaving the melody to the pipes.
    crew(6.776,'marchCall','trunk',.144,1,6.48);
    crew(16.703,'marchBreath1','trunk',.076,1.234,4.65);
    crew(22.082,'marchBreath0','trunk',.073,1,3.97);
    crew(31.083,'marchEcho','trunk',.065,1,5.24);
    crew(43.314,'marchBreath1','trunk',.089,1,4.12);
    if(t>21.5&&t<38.2){
      // Composer stays on the bridge while PHP drifts over the mill race.
      for(const {time,sample,rate,level} of notes)crew(time,sample,'organ',level,rate,8.73);
      crew(22.176,'marchSaddle0','saddle',.112,1,4.23,'steps');
      crew(22.972,'wood','organ',.169,.837,6.17);
      for(const at of [22.997,23.954,34.854,35.858])
        crew(at,'escapement','organ',.102,.96+.052*cos(5*at),5.97);
      crew(36.773,'marchSaddle1','saddle',.151,1,4.84,'steps');
    }
    // Only RabbitMQ follows the manual pilot's delivery clock.
    const cart=strip('cart',cartTime);
    const speed=clamp(src.cart.speed/2.929);
    bed('cart','cart',.217*sqrt(speed),.496+.794*speed,6.689,'steps');
    bed('drive','cart',.096*speed,.537+.729*speed,5.632);
    for(const at of [5.62,6.192,7.237,22.539,23.002,24.184]){
      cart(at,'servo','cart',.211,at>20?1.076:.991,7.48);
    }
    for(const at of [6.947,8.407,22.863,24.11,25.42,45.662])
      cart(at,'tray','cart',.257,.924+.078*cos(at*2.385),6.892);
    for(const at of [8.71,16.896,21.874,25.994,30.817,35.516,45.29])
      cart(at,'handbell','cart',.136,1.07+.06*cos(at),8.26);
  }
  function workshop(t){
    const fire=strip('workshop',t);
    const print=gate(t,.142,.269,5.395,5.68);
    const arm=gate(t,5.423,5.639,6.236,6.465)+gate(t,46.658,46.892,47.754,47.989);
    bed('stepper','nozzle',print*.194,.746+.201*clamp(src.nozzle.speed/4.11)+.089*cos(t*25.237),6.92);
    bed('drive','printer',print*.108,.819+.039*sin(t*5.61),6.19,'work',0,'fan');
    bed('lift','printer',arm*.143,.835+.209*arm,6.6);
    fire(.114,'switch','printer',.135,1.061);
    for(let j=0;j<21;j++)fire(.172+j*5.226/21,'key'+(j%4),'nozzle',.084,1.149+(j%5)*.054,4.8);
    fire(5.414,'test','printer',.172,.933,8.925);
    fire(6.242,'lock','printer',.214,.863);
    fire(46.738,'switch','printer',.128,.892);
    for(const [i,at] of tapTimes.entries()){
      fire(at,'flux'+(i%2),'tool',.361+.043*sin(11*i),.921+.093*cos(i),6.532);
    }
    for(const at of [2.515,6.392,9.654,12.788])fire(at,'servo','bench',.094,1.156,4.68);
    // Read the cradle's moving socket. The servo peaks in mid-swing
    // and falls silent while Ferris is holding the transmitter.
    const cradle=src.cradle;
    if(cradle){
      const load=clamp(cradle.speed/2.52);
      const socket=cradle.obj.position;
      const last=cradle.lastSocket??=socket.clone();
      // Smoothed velocity controls the motor pitch. Use actual socket
      // displacement for the two latches so the filter cannot delay them.
      const moving=trigger&&last.distanceToSquared(socket)>.0000001;
      last.copy(socket);
      if(moving)bed('lift','cradle',.116*load,.913+.343*load,4.38,'work',0,'radio-hoist');
      if(trigger&&cradle.moving!=null&&cradle.moving!==moving){
        if(moving)one('switch','cradle',.092,1.243,4.61);
        else one('stop','cradle',.117,1.162,4.72);
      }
      cradle.moving=trigger?moving:null;
    }
    for(const at of [3.626,7.15,10.671,13.397,16.457,17.011,26.727])
      fire(at,'switch','bench',.163,1.047+.171*cos(at*.58),5.716);
    fire(18.217,'peep','bench',.099,1.29,4.724);
    fire(26.572,'board','bench',.327,.973,8.785);
    fire(26.641,'lock','bench',.156,.711,5.57);
    fire(27.574,'sync','bench',.167,1.128,7.642);
    fire(29.644,'arm','bench',.194,1,8.041);
    fire(30.796,'switch','bench',.173,.817,7.135);
    fire(40.183,'servo','depot',.159,1,7.041);
    fire(41.011,'lock','depot',.143,.849);
    fire(44.972,'tray','depot',.25,.893,8.209);
    fire(45.128,'home','depot',.197,.958,8.861);
    fire(46.37,'servo','depot',.17,.989,7.323);
    fire(47.094,'wood','depot',.179,.94,7.594);
  }

  function rotor(t,pilot,mode,dt){
    const manual=mode==='home'||mode==='free',radio=mode&&mode!=='build';
    const {drone}=src;
    const mix=manual?1:gate(t,29.831,31.083,44.163,45.448);
    const speed=clamp(drone.speed/6.48);
    const climb=clamp(drone.velocity.z/4.91,-1,1);
    const thrust=manual?clamp(.53*speed+.241*abs(pilot.lift)+.281*abs(pilot.turn)):.527*speed;
    const acceleration=clamp((speed-roll)/max(.023,dt)*.207,0,1);roll=speed;
    const rpm=(.426+.573*mix)*(1+.156*thrust+.166*climb+.065*acceleration);
    const bank=manual?.054*pilot.turn+.034*pilot.bank:.027*sin(3.843*t);
    const near=radio?1.12:1;
    const muffled=mode==='free'&&pilot.camera==='nose'?.741:1;
    const drive=near*muffled*(.188+.081*thrust+.076*Math.max(0,climb));
    const arc=mode==='free'&&pilot.camera==='map'?17.53:8.926;
    if(mode!==flight){
      if(mode==='launch')bus.hit('arm','air',.231,-.094,1.2);
      else if(mode==='free'&&!pilot.realm)bus.hit('sync','air',.101,.085,1.146);
      else if(mode==='home')bus.hit('home','air',.193,.124,1.291);
      flight=mode;
    }
    if(mix>.0001){
      bed('rotorL','motorL',mix*drive,rpm*(1+bank),arc,'air',-.153);
      bed('rotorR','motorR',mix*drive,rpm*(1-bank),arc,'air',.153);
      const flow=mix*(.033+.131*speed+.088*thrust);
      bed('wind','drone',flow,.78+.523*speed,arc,'air');
    }
    const doors=gate(t,40.192,40.567,41.791,41.932)+gate(t,45.41,45.53,47.021,47.132);
    if(!manual&&doors>0)bed('lift','depot',.145*doors,.924,6.78,'air',0,'depot');
  }
  function update(seconds,camera,range,dusk,day,boat,post,express,incident,radio){
    const mode=radio?.mode||'';
    const next=radio?.realm?'realm':radio?.space?'orbit':'village';
    const context=next!=='village'?next:(!radio?.ambient&&radio?.toy)||incident||mode||(radio?.walk?'walk':'village');
    const dt=prev<0?0:max(0,seconds-prev);
    if(dt<.024&&context===stamp&&prev>=0)return;
    // A real crossing retires the previous room's decays. Pausing or
    // skipping a frame within it must not replay a gate or hide a rotor.
    const crossing=next!==domain;
    if(crossing&&prev>=0)bus.quiet?.();
    if(!bus.frame(seconds,incident?1:0))return;
    domain=next;
    const discontinuity=stamp!==context||dt>.333||prev<0;
    now=seconds;trigger=!discontinuity;
    listen(camera,range,dt,discontinuity,domain!=='village');
    bus.listen?.(head,src);
    if(radio?.realm){
      realmSound(bus,head,radio.realm,discontinuity,src,crossing);
      rotor(wrap(express,48),radio,mode,dt);
      bus.close();prev=seconds;stamp=context;return;
    }
    if(radio?.toy){
      toysSound(bus,head,radio,discontinuity,src);
      if(radio.space){bus.close();prev=seconds;stamp=context;return}
    }
    if(radio?.riders)promenadeSound(bus,head,radio.riders,express,discontinuity,src);
    if(latch)watch();
    wildlife(now,dusk);
    haven(now,incident,boat?.lap);
    const prevDay=marks.get('day');
    const continuing=trigger&&prevDay!=null&&abs(day-prevDay)<.41;
    marks.set('day',day);
    sync.water(now,continuing,day);
    sync.feet(now,continuing,incident?-1:wrap(express,48));
    sync.walk(continuing,radio?.walk);
    const bite=strip('bite',day,12);
    bite(2.679,'dip','fishing',.251,1.067,4.468,'water');
    bite(3.141,'flick1','fishing',.174,1.272,4.471,'water');
    bite(5.641,'drops3','catch',.109,1.148,4.187,'water');
    bite(7.231,'flick2','catch',.131,1.243,5.847,'water');
    // Transients take their actual stage time. A pause fades the acoustics
    // out, leaving the clocks untouched until the next visible frame.
    if(!incident){
      village(day,post,dusk);
      port(boat);
      const t=wrap(express,48);
      const override=mode==='home'||mode==='free';
      traffic(t,override?radio.cart:t,express);
      if(!override)workshop(t);
      rotor(t,radio,mode,dt);
    }
    bus.close();prev=seconds;stamp=context;
  }
  return {update,
    latch(cue){if(src.watch)latch=cue},
    pause(){prev=-1;stamp='';latch='';bus.quiet()}
  };
}
