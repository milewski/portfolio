import * as T from 'three';
import {finger,placeCargo} from './freight.js';
import {workshop} from './workbench.js';
import {crossing} from './lanes.js';
import {letterRide} from './saddle.js';
import {concert} from './festival.js';
import {flightPose,courierPose} from './duo.js';
import {dock,forks,printing,craft} from './assembly.js';
const {sin,cos,PI}=Math,tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
function rise(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function gate(t,a,b,c,d){return rise(t,a,b)-rise(t,c,d)}
function posmod(t,n){return ((t%n)+n)%n}
// Invert the arc length of the swimming route so the last duckling has
// space to turn around, even where the outer bend tightens.
const swim=[0];
for(let j=1;j<=360;j++){
  const a=j*PI/180,b=(j-1)*PI/180;
  swim.push(swim[j-1]+Math.hypot(2.93*(cos(a)-cos(b)),.973*(sin(a)-sin(b))));
}
function bend(phase){
  const m=posmod(phase,tau)*swim[360]/tau;
  let a=0,b=360;
  while(b-a>1){const mid=(a+b)>>1;if(swim[mid]<m)a=mid;else b=mid}
  return (a+(m-swim[a])/(swim[b]-swim[a]))*PI/180;
}
import {airmail,delivery} from './route.js';
export {airmail,delivery};
// Cubic basis with a moving overlap between the four cross-section lofts.
// The stroke originates in the stock and rolls outwards through the notch.
const sweep=[
  [.27,0,0,.03],[0,.56,0,.16],[0,.86,.14,0],[0,.015,.985,0],
  [0,.305,.685,.01],[0,.724,0,.271],[0,.21,0,.664],[.08,.071,0,.259]
];
function stroke(weights,m,t){
  const r=posmod(m.phase*8/tau,8),j=Math.floor(r),v=r-j,h=1-v;
  const brace=gate(m.u,6.81,7.527,7.584,8.235);
  const idle=.142+.131*Math.cos(t*tau*9/48+.8);
  for(let n=0;n<4;n++){
    const swim=(h*h*h*sweep[(j+7)%8][n]+(4-6*v*v+3*v*v*v)*sweep[j][n]+(4-6*h*h+3*h*h*h)*sweep[(j+1)%8][n]+v*v*v*sweep[(j+2)%8][n])/6;
    const wait=n===0?idle+.493*brace:n===3?.096+.089*sin(t*tau*9/48):0;
    weights[n]=wait+(swim-wait)*m.run;
  }
}
const e=new T.Euler(),q=new T.Quaternion();
const axis=new T.Vector3(0,0,1),grip=new T.Vector3();
export function advance(rigs,t,dispatch=.18,voyage=null){
  const walks=crossing(t);
  const clock=posmod(t,48);
  const ride=letterRide(clock,walks[0]);
  const festival=concert(clock,walks[2]);
  const messenger=flightPose(clock);
  dock(clock,walks[1]);
  workshop.prepare(t);
  const letter=airmail(t+dispatch);
  const boat=delivery(voyage?.swim??t);
  if(voyage)voyage.handoff(boat);
  const {u,freight}=boat;
  const {v:lift,programming:editor}=freight;
  const second=t*tau/48;
  const minute=posmod(t,12);
  const bite=gate(minute,2.46,3.03,3.92,4.251);
  const reel=gate(minute,4.039,5.749,8.52,9.958);
  const poleAngle=.036*sin(second*13)+.917*reel+bite*(-.088+.057*cos(second*49));
  const tipHeight=1.532+2.058*sin(poleAngle)+.566*cos(poleAngle);
  const tipX=-.391-2.058*cos(poleAngle)+.566*sin(poleAngle);
  const lineDepth=tipHeight-.041+.029*cos(second*26)+bite*.118-reel*1.55;
  const jump=clamp((minute-7.061)/1.33);
  for(const {o,node,p,s,q:rest} of rigs){
    const [task,a,b,c,d,f,g,h]=o.anim;
    const gait=second*34+a;
    let x=0,y=0,z=0;
    node.position.copy(p);node.scale.copy(s);
    if(task==='duo'){courierPose(node,a,b,messenger);node.quaternion.premultiply(rest);continue}
    if(task==='spin'){const v=a===0?0:tau*t*b/48+c;if(a===1)y=v;else if(a===2)z=v;else x=v}
    if(task==='axial'){
      // Integer turns keep the 48 s loop continuous. Ramp up in sync with the bench readout.
      const speed=tau*t/48;
      y=a*(speed*29-2.82*sin(6*speed)+.154*sin(12*speed))+b*.576;
    }
    if(task==='boot')node.scale.z=.314+1.174*(.5+.5*cos(second*6+.764*a))+.296*(.5+.5*cos(second*(18+a)-a));
    if(task==='sway')y=c*sin(tau*Math.round(48/a)*t/48+b);
    if(task==='bell')y=.57*Math.pow(.5+.5*cos(tau*t/12),11)*sin(second*20);
    if(task==='tug'){
      node.position.set(boat.x,boat.y,0);z=boat.yaw;node.scale.setScalar(1-.99995*boat.hidden);
    }
    if(task==='gaspWhale'&&node.weights)node.weights[0]=voyage?.gasp||0;
    // Retract the fine resting smile as the new mouth opens. Both brows
    // follow the dome and disappear just below its surface at rest.
    if(task==='smileWhale')node.scale.setScalar(1-.046*rise(voyage?.gasp||0,.081,.354));
    if(task==='concern')node.position.z=-.263*(1-rise(voyage?.gasp||0,.25,.94));
    if(task==='gaspPilot')node.scale.setScalar(.0001+(voyage?.worry||0));
    if(task==='whale'){node.position.z=boat.z;x=boat.roll;y=boat.pitch}
    if(task==='stroke'&&node.weights)stroke(node.weights,boat,t);
    if(task==='swimFin'){
      const heave=gate(u,6.871,7.655,7.669,8.709);
      x=a*(.052*sin(second*8+.117*a)+.166*heave-.139*boat.run);
      y=.059*sin(second*8+.51)+.21*heave-.149*boat.run+.094*cos(boat.phase-1.038)*boat.run;
      z=a*(-.096-.269*heave+.129*boat.run+.115*sin(boat.phase)*boat.run);
      if(a>0){
        const fold=1-gate(u,9.153,10.616,20.14,21.83);
        z+=(.349-z)*fold;
        y-=.253*fold;
      }
    }
    if(task==='whaleBlink'||task==='whaleLid'){
      const blink=gate(lift,.459,.563,.611,.7)+gate(lift,3.068,3.137,3.209,3.32)+gate(u,10.88,10.951,11.002,11.112)+gate(u,15.98,16.055,16.148,16.262)+gate(u,22.736,22.813,22.843,22.973);
      const shut=rise(blink,.714,.986)*(1-(voyage?.gasp||0));
      if(task==='whaleBlink'){
        node.scale.z=1-.947*blink;
        node.scale.y=1-.94*shut;
        if(shut>0)node.position.y-=Math.sign(p.y)*.101*shut;
      }else node.position.y=-a*.067*(1-shut);
    }
    if(task==='watch'){
      const crane=gate(lift,.57,1.313,3.121,3.543),aft=gate(lift,.204,.844,1.957,2.813),rest=gate(lift,2.645,3.078,3.228,3.626);
      const go=gate(u,7.129,7.38,12.776,13.878);
      const glance=gate(u,12.848,13.172,14.532,15.038);
      x=-.052-.337*crane+.213*rest-.055*go+.233*glance-.032*sin(second*8);
      z=-a*(.257-.508*aft-.324*crane+.044*go+.06*sin(second*9));
      node.position.x=-a*(.017-.036*aft-.023*crane+.007*go);
      node.position.z+=.021*crane;
      node.position.y+=.005*go+.007*crane;
    }
    if(task==='exhale'){
      const puff=posmod(boat.lap-28.18,48),age=puff>=7.642?puff-7.642:puff;
      const burst=gate(age,.003,.26,.309,.503);
      const core=gate(age,.008,.244,.286,.466);
      node.scale.set(.0001+core,.0001+core,.0001+burst*1.072);
      node.position.z-=.016*(1-core);
      y=-(.444*boat.speed+.071)*burst;
    }
    if(task==='blow'){
      // A short, staggered fan once the parcel lands and a second breath
      // while passing the market. Leave a long interval of quiet between.
      const puff=posmod(boat.lap-28.18,48),age=puff>=7.642?puff-7.642:puff;
      const r=2.399963*a,life=.746+.23*(.5+.5*cos(8.33*a));
      const w=(age-.012*a)/life;
      if(w>=0&&w<1){
        const k=4*w*(1-w),v=.59+.367*sin(31.7*a);
        node.position.x+=(.279+.841*cos(r))*w-boat.speed*w*w*.833;
        node.position.y+=.694*sin(r)*w;
        node.position.z+=(.784+.801*v)*k-.424*w*w;
        const size=gate(w,0,.106,.61,.947)*(.571+.713*v)+.0001;
        node.scale.set(size,size,size*(1.401-.51*k));
        x=.489*sin(r)*w;y=.258+1.83*w;
      }else node.scale.setScalar(.0001);
    }
    if(task==='wash'){
      const {speed}=boat;
      if(b===0){
        const size=.001+.999*rise(speed,.011,.627);
        node.scale.set(size,size,size);node.position.z+=.006*cos(second*33);
      }else{
        const r=posmod(t*1.25+.25*b+(a>0?.089:0),1);
        const crest=gate(r,.012,.237,.584,.985)*speed;
        node.position.x-=2.278*r;
        node.position.y+=a*(.062+.476*r+.041*cos(second*23+r));
        node.position.z+=.007*sin(second*28+.7*b);
        node.scale.set(.001+.979*crest,.001+crest,.001+crest);
      }
    }
    if(task==='bubble'){
      const w=posmod(t*1.375+.25*b+a*.067,1),push=gate(w,0,.192,.354,.973);
      node.position.x-=2.319*w;
      node.position.y+=a*(.012+.696*w+.136*sin(second*13+b));
      node.scale.setScalar(.001+boat.speed*push*(.85+.28*cos(second*21+b)));
      node.position.z+=.07*sin(w*PI)-.034;
    }
    if(task==='lapping'){
      const w=posmod(t*12/48+a/3,1);
      const swell=(1-boat.speed)*gate(w,.009,.19,.332,.651);
      node.position.z=-.021+.034*swell;
      node.position.x=.147+.063*sin(second*11);
      node.scale.set(1.678+w*1.259,1.011+1.039*w,.311+.734*swell);
    }
    if(task==='marshalBody'){
      const brace=gate(lift,2.94,3.14,3.243,3.66);
      node.scale.z=1+.021*sin(second*18)-.048*brace;
      z=.081*sin(second*11);
      y=-.057*gate(u,7.73,8.615,8.661,9.719)-.021*boat.speed*sin(boat.phase);
      x=.067*brace;
    }
    if(task==='marshalHead'){
      const loading=gate(lift,.556,1.82,3.104,4.55);
      z=.21+.175*cos(second*7)+.446*loading;
      x=.04*sin(second*8)-.347*loading+.081*gate(lift,3.01,3.241,3.382,3.739);
      y=.094*sin(second*13);
    }
    if(task==='baton'){
      const lift=gate(freight.v,.441,1.356,2.146,2.953), wave=gate(u,6.26,7.433,9.55,11.07);
      // Keep the two luminous rods on the outside of the visor. The
      // signalman holds the starboard one closer once the bay is occupied.
      const full=gate(boat.lap,.764,1.499,40.56,41.608);
      y=a*(-.321+.211*cos(second*14)-.243*lift+.229*wave*sin(second*34));
      if(a>0)y-=.392*full;
      x=.386-.456*lift+.173*wave+.091*sin(second*15+.73*a);
      z=-a*(.26+.493*full+.145*lift);
      if(a<0){y+=.173;x-=.166;z+=.1}
      node.position.z+=.084*lift+.045*wave;
    }
    if(task==='wisp'){
      const h=posmod(a+t*7/48,1);
      node.position.x=(b?-1:1)*(h*(.61+.31*sin(8*second+6*h))+1.253*h*h);
      node.position.y=.193*h*cos(second*5+5*h);
      node.position.z=h*(b?1.42:2.94);
      node.scale.setScalar(.001+(.48+h*1.014)*(b?.83:1)*gate(h,0,.08,.58,.999));
    }
    if(task==='slew')z=freight.angle;
    if(task==='winch')y=freight.hook*6.572;
    if(task==='trolley'||task==='cable'||task==='clamp')node.position.x=-freight.radius;
    if(task==='cable')node.scale.z=Math.max(.042,4.295-freight.hook-.116);
    if(task==='clamp'){
      node.position.z=freight.hook-.542;
      x=freight.lock*boat.roll;y=freight.lock*boat.pitch;z=-freight.angle;
    }
    if(task==='feed')node.position.z-=.533*(1-freight.press.lift);
    if(task==='cursor')node.scale.z=.003+.997*rise(cos(second*48),-.1,.28);
    if(task==='feedLight')node.scale.x=.053+.947*freight.press.light;
    if(task==='freight'){placeCargo(node,a,boat);continue}
    if(task==='skiff'){
      const a=second*2+1.53;
      node.position.set(.883*cos(a)-.02,4.129*sin(a)-.944,.027*sin(second*19));
      x=.046*sin(second*28);z=Math.atan2(4.129*cos(a),-.883*sin(a));
    }
    if(task==='row'){z=.571*sin(second*26)*a;x=a*.342*sin(second*26-PI/2)}
    if(task==='keystroke'||task==='reach'||task==='pawKeys'){
      const {key,weight:w,down,rest}=finger(editor,a);
      if(task==='keystroke'){
        if(key===b)node.position.z-=.009*down;
      }else{
        const k=b[key],next=b[(key+1)%4];
        grip.fromArray(k);
        grip.x+=(next[0]-k[0])*w;
        grip.y+=(next[1]-k[1])*w+.041;
        grip.z+=.023-.009*down+.083*Math.sin(PI*w);
        grip.x+=(.393-.558*a-grip.x)*rest;
        grip.y+=(.417-grip.y)*rest;
        grip.z+=.114*rest;
        if(task==='pawKeys')node.position.copy(grip);
        else{
          grip.y+=.066;grip.z+=.107;grip.sub(p);node.scale.z=grip.length();
          node.quaternion.setFromUnitVectors(axis,grip.normalize());continue;
        }
      }
    }
    if(task==='rowingHead'){z=.483*sin(second*6);x=-.119+.195*cos(second*26)}
    if(task==='grip'){
      grip.set(.046,-a*.301,.083).applyEuler(e.set(a*.342*sin(second*26-PI/2),0,.571*sin(second*26)*a,'ZYX'));
      grip.x+=.282;grip.y+=a*.275;grip.z-=.225;
      node.scale.z=grip.length();
      node.quaternion.setFromUnitVectors(axis,grip.normalize());continue;
    }
    if(task==='tram'){
      const w=second*3-.124;
      const xpos=3.746*a*Math.tanh(1.643*sin(w));
      node.position.x=xpos;node.position.z=7.933-.916*(1-(xpos/5.31)**2);
      y=-a*.119*sin(w*2+.171);
    }
    if(task==='fork'){forks(a,b,node,p,rest);continue}
    if(task==='jumbo'||task==='silk'||task==='courier'&&a===2){
      festival(task,a,b,c,node,p,rest);
      continue;
    }
    if(task==='courier'){
      const v=walks[a];
      node.position.set(v.x,v.y,v.z);
      x=v.pitch;z=v.yaw;
    }
    if(task==='ears')z=-a*(.153+.199*cos(second*14)+.141*sin(second*7));
    if(task==='trunk'){x=-.161+.385*sin(second*9);z=.36*cos(second*11+.31)}
    if(task==='ride'||task==='sniff'||(task==='rider'&&a===.4)||
       (a===0&&['lookAcross','saddle','trot'].includes(task))){
      [x,y,z]=ride(task,a,b,c,node);
      node.quaternion.copy(rest).multiply(q.setFromEuler(e.set(x,y,z,'ZYX')));
      continue;
    }
    if(task==='lookAcross'){
      const v=walks[a],dir=sin(v.yaw);
      const glance=.68+.313*cos(second*4+a);
      z=-dir*b*glance+.115*sin(second*8+c)+v.lean*.137;
      x=-.041+.064*sin(second*17+c)-.32*v.pitch+.031*cos(v.phase*2+c);y=.058*cos(second*7+a);
    }
    if(task==='trot'||task==='saddle'){
      const {run,phase:step,lean}=walks[a];
      if(task==='saddle'){
        node.position.z+=.035*(.5+.5*cos(step*2-.124))*run;
        y=.031*sin(step)+.067*lean;x=.023*cos(step*2+.133);
        node.scale.z=1+.014*sin(second*19);
      }else{
        x=b*.434*sin(step)*run;
        node.position.z+=.097*run*Math.max(0,-b*cos(step))-.041*(sin(step)**2);
      }
    }
    if(task==='rider'){y=.061*cos(second*11+a);x=.04*sin(second*19)}
    if(task==='suspension'){
      const w=walks[1];node.position.z+=.012*(.5+.5*sin(w.phase*1.565))*w.run;
      y=.054*w.lean;
    }
    if(task==='wheels')x=walks[1].phase;
    if(task==='mailDirection')z=-walks[1].yaw+PI*.5+.067*cos(second*10);
    if(task==='queueFlag'){x=.347*cos(second*12)}

    // Two schools trace the edge of the parcel, dipping beneath the
    // shipping lane. Bake the tangent, fin beats and drift into the master.
    if(task==='minnow'){
      const band=a<3?1:-1,i=a%3;
      const theta=band*(second*3-.249*i)+.11*sin(second*6-i*.34)+band*.412+.65;
      const rx=2.785+.303*i,ry=1.546+.228*i;
      const px=1.696+rx*cos(theta),py=-5.899+ry*sin(theta);
      // The two shoals pass at different depths at both ends of the
      // sandbar. Follow the bed down into the fairway, rising a little
      // where the long grass reaches up between the cable and the rocks.
      const slope=rise(-py,6.24,7.129);
      const bank=Math.exp(-(((px-.986)/1.353)**2))*rise(-py,7.01,7.585);
      const keel=(1-rise(-py,4.957,5.826))*(1-rise(Math.abs(px),1.307,2.653));
      const depth=.399+.033*i-.176*band+.433*slope-.363*bank+.195*keel;
      node.position.set(px,py,-depth+.046*sin(second*9+.76*a));
      z=Math.atan2(band*ry*cos(theta),-band*rx*sin(theta))+.043*sin(second*94+a*1.643);
      y=-.102*cos(second*9+.76*a);x=.108*sin(theta*2+.612);
    }
    if(task==='rudder')z=.624*sin(second*94+a*1.643-.436);
    if(task==='pondweed'){
      y=b*(.65*sin(second*11+a)+.35*sin(second*6+a*.718));
      x=.059*cos(second*9+a);
    }
    if(task==='pearl'){
      const w=posmod(second*(14+2*a)/tau+.17*a+.091*b+.02*b*b,1);
      node.position.z=p.z*(1-w)-.018*w;
      node.position.x+=.139*w+.049*sin(w*9+a+b)*w;
      node.position.y+=.064*sin(w*6+b)*w;
      node.scale.setScalar(.001+gate(w,0,.117,.861,.967)*(.626+.476*w));
    }
    if(task==='duck'){
      const w=bend(second*2+5.135-(a===0?0:.525+.377*(a-1))+.367*sin(second*4));
      node.position.set(2.93*cos(w),-2.95+.973*sin(w),.021+.018*sin(gait*2.0));
      z=Math.atan2(.973*cos(w),-2.93*sin(w));
      x=.069*sin(second*23+a);
    }
    if(task==='peck'){
      y=.061+1.62*Math.pow(.5+.5*sin(second*8+a*1.504),16);
      z=.473*sin(second*5+a*3.179);
    }
    if(task==='flutter'){
      node.position.x+=.724*cos(second*11+a);
      node.position.y+=.381*sin(second*17+a*1.741);
      node.position.z+=.625*sin(second*6+a)+.081*sin(second*37+a);
      z=second*8+a;y=.497*sin(second*13+a);
    }
    if(task==='butterfly')y=-b*(.501+.881*sin(second*256+a));
    if(task==='drift'){
      const w=posmod(t*b/48+a,1);
      node.position.x+=1.062*sin(w*tau+a*13.7)+w*1.733*c;
      node.position.y+=.61*cos(w*tau*2+a*7.2)-w*1.662;
      node.position.z-=d*w-.119*sin(w*tau*4.5);
      const clear=voyage&&p.y< -7?gate(voyage.t,1.07,1.916,29.33,31.106):0;
      node.scale.setScalar(.0001+.9999*gate(w,0,.07,.875,1)*(1-clear));
      x=w*tau*3.047+.611*sin(w*tau*5.12);y=.611*sin(w*tau*4.66);z=tau*w*2+a*19.18;
    }
    if(task==='petal'){
      const f=posmod(second*3+a/21*6.283185,2*PI)/(2*PI);
      node.position.set(p.x*.726+.421*sin(f*6.283+a),1.018-9.15*f,p.z+.011*cos(gait));
      node.scale.setScalar(.038+.972*gate(f,0,.14,.832,1));
      z=2.9*sin(second*4+a);
    }
    if(task==='koi'||task==='spray'){
      const w=posmod(t+a*2.853,12),side=(a%2?1:-1);
      const x0=side*(a>1?3.468:1.595),y0=-5.396+.711*a;
      const delta=side*1.407;
      if(task==='koi'){
        const i=clamp((w-1.34)/1.52);
        node.position.set(x0+delta*(i-.5),y0+.346*sin(PI*i),-.297+1.28*4*i*(1-i));
        node.scale.setScalar(.001+.998*gate(w,1.361,1.517,2.672,2.823));
        z=side<0?PI:0;y=1.16*(2*i-1);x=.218*sin(w*19);
      }else{
        const k=w-2.666-.036*b;
        node.position.set(x0+delta*.419+.851*k*cos(b*.898),y0+.841*k*sin(b*.898),.022+2.31*k-3.81*k*k);
        node.scale.setScalar(.001+.998*gate(k,0,.059,.426,.612));
      }
    }
    if(task==='airmail'){
      const {u,r}=letter;
      node.position.set(letter.x,letter.y,letter.z);
      node.scale.setScalar(.001+.998*gate(u,.002,.1,.931,.998));
      x=.582*sin(tau*r*2.0);
      z=Math.atan2(-5.28*cos(PI*r)+8.794*cos(tau*1.536*r),19.89);
      y=-.547*cos(PI*r)-.398*cos(tau*2*r);
    }
    if(task==='accept'){
      const collect=gate(letter.flight,9.815,10.556,12.306,12.988);
      node.position.z-=.247*collect;
      node.scale.setScalar(.001+.999*(1.-collect));
    }
    if(task==='trace'){
      const k=posmod(t*23/48,1)*20;
      node.position.x=.029*k-.302;
      node.position.z=.324+.059*sin(.761*k)+.142*Math.exp(-.8*(k-13)**2);
    }
    if(task==='vane')z=.689*sin(second*3)+.327*cos(second*8)+.114*sin(second*19);
    if(task==='pole')y=poleAngle;
    if(task==='line'){y=-poleAngle;node.scale.z=lineDepth}
    if(task==='fish'){
      y=-poleAngle-.45*sin(second*71)*reel;
      const submerge=jump>0?(-1.88*jump*jump+.571*sin(jump*PI)):0;
      const deltaX=-1.27*jump,deltaZ=-lineDepth+submerge;
      node.position.x+=cos(poleAngle)*deltaX-sin(poleAngle)*deltaZ;
      node.position.z+=sin(poleAngle)*deltaX+cos(poleAngle)*deltaZ;
      node.scale.setScalar(Math.max(.004,gate(minute,3.397,4.26,8.16,8.396)));
      z=.73*sin(second*46);
    }
    if(task==='rings'){
      const cycle=posmod(minute*1.25+a/3,1);
      node.scale.setScalar(.063+.383*cycle*(1+1.133*bite));
      node.position.x=tipX-1.27*jump;
      node.position.z=-.496-.06*rise(cycle,.724,.998)-(reel>.777&&jump<.84?.1:0);
    }
    if(task==='splash'){
      const k=posmod(minute-.207-.017*a,4);
      const delta=a*.897;
      node.position.x=tipX+cos(delta)*k*.616-1.27*jump;
      node.position.y=p.y+sin(delta)*k*.517;
      node.position.z=p.z+1.696*k-2.618*k*k;
      node.scale.setScalar((k<.68&&minute>3.81)?.981:.001);
    }
    if(task==='spool'||task==='bed'||task==='gantry'||task==='tool'){printing(clock,task,a,b,node,p,rest);continue}
    if(task==='quad'){craft(clock,a,b,node,p,rest,workshop);continue}
    if(task==='postal'){workshop.apply(a,b,c,node,p,rest);continue}
    if(task==='android'){
      const stare=gate(minute,1.696,2.487,4.37,4.771),escape=gate(minute,7.091,7.763,8.819,10.202);
      z=-.216-.37*stare-.27*reel-.29*escape+.116*sin(second*8);
      x=.115+.127*stare-.217*reel+.249*escape+.016*sin(second*23);
      y=.064*sin(second*7)+.119*bite-.213*gate(minute,8,8.456,9.173,9.981);
    }
    if(task==='aerial')y=a*(.034*sin(second*23+a)+bite*.112*cos(second*51+a)+reel*.054*sin(second*39));
    if(task==='dangle')x=-.121-.21*sin(second*13+a*1.54)-reel*(.272+.239*sin(second*32+a*1.57));
    if(task==='cheer'){
      const joy=gate(minute,4.233,5.85,7.734,8.391);
      x=-.112-.38*bite-joy*(1.742+.185*sin(second*36))+.103*sin(second*19);
      y=-.206-joy*.624;
      z=.98*joy-.154*bite;
    }
    if(task==='maker'){
      // Straighten, check the reel, trumpet and fold into two offset dabs.
      // The trunk trails the head, the far ear catches up after the near one.
      const r=posmod(t+.754,8),open=gate(r,.662,1.893,5.603,6.403);
      const lift=gate(r,2.21,2.872,3.662,4.718);
      const hit=gate(r,5.981,6.317,6.398,6.792)+.51*gate(r,6.883,7.147,7.244,7.563);
      const wind=gate(r,4.81,5.462,5.624,6.204);
      if(a==='head'){
        x=.04*sin(second*13)+.214*open-.35*lift+.077*hit;
        y=.303*open+.059*wind-.111*hit+.044*sin(second*12);
        z=open*(-.179+.314*lift+.09*cos(second*6))+.061*sin(second*7)-.103*hit;
        node.position.z+=.052*open+.039*lift-.052*hit+.014*cos(second*18);
      }
      if(a==='wave'){
        x=-.19*open;
        y=.856*open-.757*lift-.179*lift*sin(second*32)+.205*wind-.157*hit+.039*cos(second*18);
        z=-.163*open-.171*wind;
      }
      if(a==='elbow'){
        y=-.911*open-.195*wind+.037*hit-.038*sin(second*12+.61);
        z=-.493*open-.116*wind-.104*hit;
        x=.292*open-.089*hit;
        node.position.x-=.036+.065*open+.07*wind+.022*hit;
      }
      if(a==='trunk'){
        x=-.181*open-.539*gate(r,2.456,3.12,3.916,4.82)+.117*hit+.045*cos(second*25+.834);
        y=.044*open+.077*lift*cos(second*18)+.059*sin(second*13-1.017);
        z=(.15+.108*sin(second*12))*open+.173*hit;
      }
      if(a==='ear'){
        const flap=gate(r,1.62,2.187,4.349,4.862);
        z=b*(.103*cos(second*19+b*.21)+.221*flap*sin(second*39+b*.54)+.218*hit);
        y=b*(.068*sin(second*18+b*.65)+.113*lift-.055*hit);
      }
      if(a==='tail'){z=.17+.532*sin(second*19)+.224*lift*sin(second*38);y=.246*cos(second*15)}
    }
    if(task==='blink'){
      const phase=posmod(t+a,4);
      node.scale.z=1-.924*gate(phase,.073,.131,.191,.286);
    }

    if(task==='foot'){x=b*.663*sin(gait);node.position.z+=.071*Math.max(0,-b*cos(gait))}
    if(task==='body'){
      node.scale.z=1+.023*sin(second*17+a);
      if(['walk','mail'].includes(b)){
        node.position.z+=.059*Math.abs(cos(gait));z=.194*sin(gait);
      }
      if(b==='row')x=.162*cos(second*26+.5);
    }
    if(task==='head'){
      const glance=sin(second*6+a*4.719);
      z=.394*Math.tanh(glance*2.4)+.092*sin(second*15+a);
      x=-.138+.091*sin(second*11+a);
      y=.098*sin(second*7+a*3);
      if(b==='read'||b==='type'){x=.212+.134*cos(second*31);z*=.31}
      if(b==='read'){
        const notice=gate(letter.flight,10.12,11.41,12.53,13.33);
        z-=.538*notice;x-=.534*notice;
      }
      if(b==='row')z=.477*sin(second*5);
      if(b==='pound'){x=.137+.132*sin(second*32+a);z=.117}
      if(b==='pilot'){z=-.177+.374*sin(second*7);x=.072*cos(second*13)}
      if(b==='type'){
        const check=editor.look,scan=sin(editor.hits*.696);
        z=-.802+.093*scan+.061*cos(second*8)+1.061*check;
        y=.046*cos(second*11)+.091*check;
        x=.012+.093*editor.progress+.043*cos(second*21)+.446*check;
      }
      if(b==='mail'||b==='walk')z-=.416;
    }
    if(task==='tail')z=.528*sin(second*19+a);
    if(task==='arm'){
      if(c==='walk'||c==='mail')x=-.424*b*sin(gait);
      if(c==='mail'&&b===1){x-=1.248;z+=.215}
      if(c==='pilot'){x=-.785+.115*sin(second*11);z=-b*.412}
      if(c==='row'){x=-.816+.458*sin(second*26+.389);z=-b*.442}
      if(c==='read'){x=-.654-.49*gate(letter.flight,11.142,12.133,12.824,13.46);z=-b*.113}
      if(c==='signal'&&b===1){x=-2.437+.174*sin(second*16);y=.79+.519*sin(second*14);z=.145+.195*sin(second*9)}
      if(c==='wave'&&b===1){y=-.812-.623*sin(second*11);x=-1.18}
      if(c==='pound'&&b===1)x=.196-.891*Math.pow(.5+.5*sin(second*32+a),1.78);
      if(c==='type')x=-.522+.259*sin(second*81+a+b*1.51);
    }
    node.quaternion.copy(rest).multiply(q.setFromEuler(e.set(x,y,z,'ZYX')));
  }
  return boat;
}
