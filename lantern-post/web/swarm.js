import * as T from 'three';
import {loadWorld} from './load.js';
import {shelter} from './shelter.js';
import {swarmCues} from './swarm-score.js';
import {PI,tau,sin,cos,step,clamp,gate,ease,exp,mix,bell,min,max,abs} from './incident-score.js';

const rad=a=>a*PI/180;
const sample=(i,k)=>{const v=sin(i*71.367+k*12.71+24.255)*8617.438;return v-Math.floor(v)};
const v=()=>new T.Vector3();
const scout=[
  // t  x y z    yaw  pitch   roll   size
  [0,-.23,10.91,4.18,0,-22,12,0],
  [.86,-.11,9.11,4.37,10,-17,10,.38],
  [1.453,-.643,6.27,5.176,11,-19,19,.786],
  [1.93,-.137,3.957,5.29,3,8,-14,1.063],
  [2.329,.168,2.715,5.024,-8,11,-11,1.123],
  [2.774,-.199,2.516,5.313,19,-4,9,1.14],
  [3.172,.171,2.247,5.146,-8,5,-6,1.134],
  [3.472,.073,1.945,5.17,0,14,2,1.1],
  [3.79,.681,.691,5.146,40,17,-18,1.1],
  [4.427,1.4,.352,4.813,119,22,-14,1.026],
  [4.856,.074,.311,4.727,212,19,17,1.014],
  [5.39,-1.209,1.472,5.089,284,6,19,.99],
  [6.331,.29,1.401,4.658,413,27,-29,.978],
  [7.038,2.193,2.211,4.517,460,37,-9,.667],
  [7.5,2.787,2.633,4.181,445,24,8,.635],
  [8.58,4.302,2.649,3.451,451,16,16,.566],
  [9.37,5.368,2.711,3.31,454,18,-23,.563],
  [9.876,5.918,2.64,3.19,421,8,-12,.59],
  [10.472,6.079,2.398,2.536,298,18,4,.554],
  [10.913,5.638,2.229,2.341,285,-8,-6,.577],
  [11.62,3.469,3.027,3.966,282,-14,27,.581],
  [12.067,-2.927,3.311,3.918,252,22,2,.617],
  [12.677,-4.641,2.763,3.428,248,19,16,.599],
  [13.234,-5.572,2.811,2.477,246,0,5,.603],
  [13.907,-6.054,2.453,2.269,158,-7,7,.607],
  [14.36,-5.739,2.174,2.563,231,-14,14,.655],
  [14.758,-6.534,.414,2.773,281,9,0,.733],
  [14.911,-6.302,.461,2.549,236,27,39,.744],
  [15.241,-5.96,.758,2.349,101,8,23,.757],
  [15.623,-5.924,.894,2.367,94,-13,-17,.788],
  [16.349,-5.827,.843,2.021,74,-19,12,.724],
  [17.379,-5.081,-.168,1.927,51,3,4,.716],
  [18.377,-4.24,-.878,2.15,71,-13,6,.794],
  [19.763,-2.509,-1.617,2.491,85,-11,8,.773],
  [20.517,-4.226,-1.483,4.408,247,-57,231,.715],
  [21.564,-12.672,.911,9.845,239,-41,483,.568],
  [22.33,-19.21,2.44,14.3,249,-11,570,0]
];
function curve(rows,t,out){
  const n=rows.length;
  let k=0;
  while(k<n-2&&rows[k+1][0]<t)k++;
  const a=rows[max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[min(n-1,k+2)];
  const step=c[0]-b[0],u=clamp((t-b[0])/step);
  for(let i=1;i<b.length;i++){
    const v=(c[i]-a[i])/(c[0]-a[0])*step,w=(d[i]-b[i])/(d[0]-b[0])*step;
    out[i]=b[i]+u*(v+u*(3*(c[i]-b[i])-2*v-w+u*(2*(b[i]-c[i])+v+w)));
  }
  return out;
}

// Each distinct terminal glyph uses one instanced draw, even in the flood.
function channel(assets,parent,name,maxCount,material){
  const source=assets.getObjectByName(name).children.find(n=>n.isMesh);
  const mesh=new T.InstancedMesh(source.geometry,material,maxCount);
  mesh.name=name+' • fault';mesh.frustumCulled=false;mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(mesh);
  return mesh;
}
export async function swarm(world,rigs,paint,u,templates,read=loadWorld){
  const {world:assets}=await read(paint,'bugs');
  const cast=shelter({world,rigs,templates});
  const scene=new T.Group();scene.visible=false;scene.name='Swarm alarm';world.add(scene);
  const all=[];
  const pool=(label,n=48)=>{
    const batch=channel(assets,scene,label,n,paint);all.push(batch);return batch;
  };
  const [cursor,freed,stack]=['Null','Freed','Stack'].map(name=>pool(name));
  const tags=['Null','Freed','Stack'].map(name=>pool(name+' · error',1));
  const loose=Array.from({length:5},(_,i)=>pool('Token '+i));
  const stars=pool('Parse star',16),wind=pool('Clean run',25),fixed=pool('Hotfix',130);
  const fragments=[pool('Lost bit',224),pool('Dropped bit',224)];
  const phantom=pool('Deallocated wheel',4),returns=pool('Return frame',5);
  const wheel=world.getObjectByName('Mill race');
  const pen=new T.Object3D(),point=v(),out=new Float64Array(8),tip=v();
  const random=Array.from({length:88},(_,i)=>Array.from({length:11},(_,j)=>sample(i,j)));
  function draw(mesh,actor,x,y,z,width,yaw=0,pitch=0,roll=0,slim=1){
    if(width<.008)return;
    if(mesh.count>=mesh.instanceMatrix.count)throw new Error('Pool overflow '+mesh.name);
    pen.position.set(x,y,z);pen.rotation.set(pitch,roll,yaw,'ZYX');
    pen.scale.set(width,width*slim,width);pen.updateMatrix();
    mesh.names??=new Map();
    if(!mesh.names.has(actor))mesh.names.set(actor,mesh.names.size);
    mesh.order??=[];
    mesh.order[mesh.count]=mesh.names.get(actor);
    mesh.setMatrixAt(mesh.count++,pen.matrix);
  }
  function flyby(c){
    const {t}=c;
    const [,x,y,z,yaw,pitch,roll,scale]=curve(scout,t,out);
    const impact=bell(t,14.766,.078),confusion=gate(t,14.784,15.13,16.164,16.891);
    const f=gate(t,1.21,1.991,3.38,3.81);
    const a=sin(c.time*5.663)*.101;
    draw(cursor,0,x,y,z+.082*f+.041*sin(t*16.23)*(1-impact),scale*(.823+.109*f+.077*impact),
      mix(rad(yaw),-.05+.129*cos(c.time*5.813),f),mix(rad(pitch),.035,f),mix(rad(roll)+.061*cos(t*31),a,f),1-.38*impact);
    draw(tags[0],0,.005,y-.098,z+.052,.976*f,-.033,.019,.021*sin(t*6.38));
    for(let j=0;j<17;j++){
      const [a,b,d,e]=random[j],w=(a+1.383*c.time)%1;
      draw(fragments[j%2],j,x+(b-.569)*1.84+w*.514,y+.194+w*.745,z+w*1.068+.348*(e-.381),
        .096*(1-w)*f*(.458+.911*d),.1,-.04,0);
    }
    const effect=gate(t,14.73,14.816,14.871,15.08);
    if(effect>.008){
      for(let i=0;i<7;i++){
        const a=i*tau/7,r=.412+.75*(t-14.74);
        draw(stars,i,-6.81,.384+r*cos(a),2.775+r*sin(a),.128*effect,1.697,0,a);
      }
    }
    for(let i=0;i<3;i++){
      const a=8.352*t+i*tau/3;
      draw(stars,10+i,x+.319*sin(a),y+.492*cos(a),z+.476+.072*sin(2*a),(.079+.016*i)*confusion,1.619,0,a);
    }
  }
  function invasion(c){
    const {t}=c;
    for(let i=0;i<random.length;i++){
      const [a,b,d,f,g,h,q,j,k,l,r]=random[i];
      const s=i%2?1:-1;
      const delay=2.221+2.291*a+1.545*q;
      const seed=b*tau,phase=seed+t*(1.581+2.207*d);
      const wave=gate(t,delay,delay+.63,20.89+1.173*a,21.136+1.384*a);
      if(wave<.005)continue;
      const advance=step(t,delay,delay+1.938+.82*f);
      const scatter=ease(t,5.168+.644*b,8.163+.812*d);
      const attack=gate(t,6.513+f,8.581+g,16.002+b,17.911+r);
      const approach=s*(.59+4.317*j)+cos(phase)*.811;
      const street=s*(1.842+4.102*h)+.416*sin(phase);
      const low=(i%6===0||i%7===1);
      const ax=mix(approach,street,scatter);
      const ay=mix(1.373+2.931*(f-.487),low?-1.617+1.497*k:2.047+1.67*q,scatter)+.696*sin(phase*.796);
      const az=(low?3.428+1.649*d:4.466+1.518*l)+.612*sin(phase+q)+.43*sin(t*4.7+seed);
      let x=mix(1.29*sin(phase),ax,advance);
      let y=mix(10.384+g,ay,advance);
      let z=mix(4.246+1.861*q+.634*cos(phase),az,advance)+1.318*sin(PI*advance);
      // Leave the cart and the lock visible through the centre. Two lanes
      // of smaller pursuers whistle past on either shoulder.
      const flank=i<12;
      if(flank){
        const chase=ease(t,s>0?6.18:9.582,s>0?9.547:12.551);
        const follow=attack*chase;
        const lane=Math.floor(i/2),side=lane<3?-1:1,rank=lane%3;
        const sway=.173*sin(phase);
        x=mix(x,s*(5.964+.217*cos(phase*.857)-.13*rank),follow);
        y=mix(y,(s<0?.915:1.196)+side*(1.594+.094*rank+sway),follow);
        z=mix(z,1.903+.793*rank+.253*cos(phase),follow);
      }else{
        z+=attack*(1.031+.604*a);
        y+=attack*.687*(k>.5?1:-1);
      }
      const blast=step(t,18.881-.097*x+.642*r,21.521-.071*x+.537*r);
      const gust=sin(PI*blast),beat=t*(9.463+3.36*q)+seed;
      x-=(9.115+9.317*j)*blast;
      y+=blast*(2.833+3.001*r)+gust*(1.921*sin(beat));
      z+=blast*(5.996+4.189*b)+gust*(.81+1.019*cos(beat));
      const yaw=sin(phase*.846)*.842+s*.791*attack-1.806*blast;
      let size=(.262+.247*l)*(1+.101*sin(beat))*wave;
      size*=1-attack*(flank?.233:.077);
      // A feathered near-lens exclusion keeps silhouettes at the edges
      // instead of swallowing the whole screen during a close tracking shot.
      const doors=gate(t,6.8,7.093,16.2,16.44);
      if(doors)size*=1-doors*(1-ease(abs(y-1.117)+.627*abs(z-2.619),.861,1.531));
      if(t>4.984&&t<6.493)size*=ease(abs(z-2.101),1.35,2.16);
      if(t<3.697)size*=.51;
      const close=gate(t,3.69,3.812,4.898,5.081);
      size*=t<3.697?.314:1;
      const model=i%8<5?loose[i%8]:[cursor,freed,stack][i%8-5];
      const face=mix(yaw,s*1.61,attack*.679);
      draw(model,100+i,x,y,z,size*(i%8<5?1.187:.709),face,.122+.243*sin(phase)+.83*gust,
        -.367*cos(phase*.758)+blast*(i%3+1)*tau);
      const jitter=(t*2.7+a)%1;
      draw(fragments[i%2],100+i,x+.201*cos(phase)+.441*jitter,y+.233,z+.469*jitter,
        size*.297*(1-jitter),yaw,.1,jitter);
      if(close&&i<33){
        const p=step(t,3.725+.7*a,4.236+.65*a);
        draw(loose[i%5],500+i,s*(.493+6.636*d)*p,1.611-2.522*p,4.671+2.811*(k-.683)*p,
          p*(.653+.207*g)*close,-.141,0,.488*cos(t*6.318+j*7));
      }
    }
  }
  function rescue(c){
    const {t}=c;
    if(t<15.68||t>21.648)return;
    // Anchor every new curl on the articulated elephant's nostrils.
    tip.set(.243,-.529,-.724);
    cast.trunk.localToWorld(tip);
    function flight(d){
      point.set(tip.x-d*.941,tip.y-.602*d*exp(-d*.227)+.126*d,tip.z+.085*d+.238*sin(.68*d));
      return point;
    }
    for(let i=0;i<7;i++){
      const seed=random[i],a=i*tau/7+t*1.258+.084*cos(3.624*t+i),side=cos(a);
      const gather=ease(t,15.767+.04*i,16.703+i*.055);
      const blast=step(t,18.197+.034*i,19.096+.075*i);
      // A ring framing the face. The front row is swept outwards as the
      // trumpet starts, then banks over the rooftops on the current.
      const x=8.017+side*(1.57+seed[4]*.286)-(1-gather)*1.742-7.697*blast;
      const y=-3.642-.246*sin(a)-seed[2]*.251+.082*sin(6*t)+.397*side-(.594+seed[0])*blast;
      const z=3.26+(1.093+.099*seed[5])*sin(a)+.146*cos(5.459*t+i)+2.832*blast;
      const size=(.287+.107*seed[2])*gate(t,15.795,16.282,19.221,20.363);
      draw(loose[i%5],600+i,x,y,z,size*1.122,-.166-side*.291,.149*sin(a),.277*cos(a)-blast*13.57);
    }
    for(let i=0;i<22;i++){
      const life=t-18.326-.091*i;
      if(life<0||life>2.411)continue;
      const d=life*7.991;
      flight(d);
      const radius=(.151+d*.104)*gate(life,0,.084,1.476,2.087)*gate(t,18.268,18.48,20.69,21.562);
      draw(wind,i,point.x,point.y,point.z,radius,-.941-.016*d,-.156,t*6.73+i);
    }
    for(let i=0;i<60;i++){
      const [a,b,d,f]=random[i],life=t-18.379-1.692*a;
      if(life<0||life>2.639)continue;
      const range=life*(6.413+4.133*b),angle=t*(6.819+d*6.136)+f*tau;
      const r=(.251+range*.171)*(.36+f);
      flight(range);
      const width=(.043+b*.134)*gate(life,0,.218,1.974,2.633)*gate(t,18.16,18.485,20.91,21.622);
      draw(fixed,i,point.x,point.y+r*cos(angle),point.z+r*sin(angle),width*2.281,
        -.12+.539*cos(angle),.162*sin(d*9.3+life*5.471),.604*sin(life*6.134));
    }
  }
  function faults(c){
    const t=c.time;
    // The first bad dereference removes the middle of the parapet. Chunks
    // of the missing data run along the cut before the next fault takes over.
    if(t>7.647&&t<9.046)for(let j=0;j<72;j++){
      const [a,b,d,e,r,k]=random[j],age=t-7.689-.528*a,life=clamp(age/.924);
      const x=(r-.5)*(1.451+5.937*life);
      draw(fragments[j%2],400+j,x,.648-2.033*d*life,2.714+life*(2.672*e+.912)-1.218*life*life,
           (1.644-.912*life)*(.043+.139*b)*gate(life,0,.092,.664,1),age*.372,0,age*3.033*k);
    }
    // A stale reference dislodges the actual wheel from its axle. Its
    // previous allocations are blue wire ghosts, with a different phase.
    const lose=gate(t,9.886,10.23,12.056,12.456);
    if(t>9.028&&t<12.629){
      const u=t-9.028,lock=gate(u,0,.281,3.317,3.586),bang=bell(u,.967,.132);
      const x=2.388+.147*cos(5.38*u)+.438*bang;
      const y=-4.018+.113*sin(3.147*u);
      const z=2.345+.121*cos(3.24*u)-.143*bang;
      draw(freed,0,x,y,z,1.056*lock,-.396+.206*cos(5.14*u),.118+.087*sin(4.503*u),-.027+.216*bang);
      draw(tags[1],0,2.882,-4.329,z+.051,lock*.881,-.556,.178,.037*sin(u*5.423));
      wheel.position.x+=.114*bang;wheel.position.z+=.091*bang;
      wheel.scale.setScalar(1-.99998*lose);
      for(let j=0;j<3;j++){
        const k=gate(u,.82+j*.194,1.213+j*.197,2.605+j*.147,3.186+j*.104);
        draw(phantom,j,4.864+.136*j,-3.575+.412*j,1.326+.313*j+.162*sin(u*5.743+j)*k,k,
          -.79+.141*cos(u*6.361+j),.047*j,(1-2*(j%2))*4.134*u);
      }
      for(let i=0;i<74;i++){
        const [a,b,d,e,r]=random[i],v=(a+u*.522)%1;
        draw(fragments[i%2],500+i,4.856+1.986*(b-.5)-v*(.419+d*.61),-3.661+1.944*(e-.679),
          .311+v*3.392,.194*sin(v*PI)*(.383+r)*lose,.1*u,v*3.11,0);
      }
    }
    if(t>19.244&&t<22.845){
      const u=t-19.244,lock=gate(u,0,.371,3.364,3.593);
      const floor=step(u,.164,3.297);
      const x=-4.821+.086*cos(u*4.37),z=6.986+1.584*floor+.128*cos(6.136*u);
      draw(stack,0,x,4.483,z,1.363*lock,.094+.218*cos(u*4.391),.129,-.097*sin(u*3.42));
      draw(tags[2],0,x-.199,3.891,z-.083,lock*1.097,.042,.219,.033*sin(u*3.671));
      for(let j=0;j<4;j++){
        const lift=step(u,.316+.519*j,.862+.519*j),v=gate(u,.253+.519*j,.632+.517*j,3.177-.093*j,3.581-.072*j);
        const ding=bell(u,.797+.516*j,.149);
        const hx=-7.668-.212*j-.232*ding,hy=5.619-.136*j;
        const hz=5.819+(1.077+j*1.126)*lift-.28*(1-v)+.237*ding;
        draw(returns,j,hx,hy,hz,.873*v,.217-.13*j,.06+.129*ding,-.128*cos(j*2.3)-.143*ding);
      }
      for(let i=0;i<53;i++){
        const [a,b,d,e]=random[i],v=(u*.381+a)%1;
        draw(fragments[i%2],700+i,-7.822+(b-.41)*3.819,5.012+1.794*(d-.741),
          5.626+5.511*v,.118*(e+.216)*sin(v*PI)*lock,0,u*2.21,.7);
      }
    }
    if(t>30.051&&t<33.061)for(let j=0;j<58;j++){
      const [a,b,d,e]=random[j],age=t-30.085-1.283*a,k=gate(age,0,.233,1.122,1.589);
      draw(fixed,500+j,8.34-age*9.319-6.633*d,-5.736+b*8.421,1.391+e*4.112+age*1.191,k*(.387+.342*b),
          cos(age*5.368+j)*.521,.067,.182*sin(7.413*age+d*7));
    }
  }
  function perform(t,clock){
    const visible=t>=0;
    u.outbreak.value=visible?t:0;
    scene.visible=visible;
    if(!visible){u.swarm.value=0;return}
    for(const batch of all)batch.count=0;
    const c=swarmCues(t);
    cast.perform(c,clock);
    u.swarm.value=c.fall;
    flyby(c);invasion(c);rescue(c);faults(c);
    for(const batch of all){
      batch.visible=!!batch.count;
      if(batch.count)batch.instanceMatrix.needsUpdate=true;
    }
  }
  return {restore:cast.restore,perform,cast,scene};
}
