// Blocking keys for the Blender animator. The viewer plays the F-curves
// from the released .blend, including the two subdivision poses per wing.
// Each row is four one-second control stations, in village coordinates.
const route=[
  [13.35,-.96,8.56],[12.8,-4.23,7.95],[9.93,-5.04,7.69],[6.18,-4.52,9.03],
  [2.762,-4.31,10.781],[-.386,-5.653,11.92],[-2.15,-7.647,9.907],[-3.321,-9.12,6.94],
  [-4.82,-9.93,4.55],[-6.33,-10.42,3.39],[-8.71,-10.17,4.03],[-11.7,-8.36,4.69],
  [-13.87,-6.02,5.41],[-14.01,-3.24,7.45],[-12.89,.07,8.93],[-10.37,1.93,9.92],
  [-7.31,2.96,9.32],[-4.58,1.24,8.05],[-2.63,.26,7.84],[-.38,-.22,7.85],
  [1.55,-1.3,8.18],[2.25,-3.66,8.05],[3.12,-6.23,7.96],[5.23,-8.02,6.879],
  [8.81,-8.17,5.72],[11.83,-7.68,4.51],[13.71,-8.93,4.83],[13.21,-10.73,4.41],
  [10.58,-11.9,3.91],[7.79,-12.65,2.56],[4.77,-12.43,1.762],[1.15,-11.546,1.42],
  [-2.38,-11.6,1.67],[-5.64,-12.05,2.79],[-9.06,-11.9,3.76],[-11.25,-10.3,4.33],
  [-10.91,-8.33,5.56],[-9.33,-6.84,5.96],[-6.987,-6.2,5.73],[-4.97,-5.367,6.846],
  [-3.85,-3.32,6.88],[-4.29,-.76,5.86],[-3.03,0,7.057],[-.027,.28,7.76],
  [2.87,1.53,8.14],[5.6,2.55,8.69],[8.61,2.8,9.22],[11.8,1.38,9.45]
];
const {cos,sin,PI,atan2,hypot,min,max,tanh}=Math,tau=PI*2;
const clip=x=>max(0,min(x,1));
function rise(t,a,b){const q=clip((t-a)/(b-a));return q*q*(3-2*q)}
const windowAt=(t,a,b,c,d)=>rise(t,a,b)-rise(t,c,d);
const coasts=[[.8,2.4],[4.45,5.64],[7.33,8.95],[10.43,11.26],
  [15.56,18.06],[20.01,21.138],[23.58,24.39],[28.62,31.41],[33.407,34.297],
  [37.031,38.433],[40.24,41.103],[44.15,45.74]];
const blinks=[.712,4.029,6.714,9.494,13.728,14.04,18.532,21.704,25.628,29.163,
  31.744,35.523,39.001,41.577,41.847,46.139];
export const whistles=[1.866,4.879,9.292,16.18,22.438,26.915,31.139,37.624,41.251,45.177];
const air={};
// C2 B-spline. Derivatives give heading, bank and pitch without an
// orientation jump when the owl crosses the cut at midnight.
export function flightPose(t){
  const k=Math.floor(t),v=t-k,u=1-v,f=t*tau/48;
  const a=route[(k+47)%48],b=route[k],c=route[(k+1)%48],d=route[(k+2)%48];
  const position=i=>(a[i]*u**3+b[i]*(4-6*v*v+3*v**3)+c[i]*(4-6*u*u+3*u**3)+d[i]*v**3)/6;
  const velocity=i=>((b[i]-a[i])*u*u+(c[i]-b[i])*(1+2*u*v)+(d[i]-c[i])*v*v)/2;
  const curve=i=>(c[i]-2*b[i]+a[i])*u+(d[i]-2*c[i]+b[i])*v;
  const dx=velocity(0),dy=velocity(1),dz=velocity(2),speed=hypot(dx,dy);
  const turn=(-dy*curve(0)+dx*curve(1))/speed;
  let glide=0,blink=0,call=0;
  for(const [a,b] of coasts)glide+=windowAt(t,a-.32,a+.12,b-.13,b+.21);
  for(const a of blinks)blink+=windowAt(t,a-.09,a-.012,a+.022,a+.131);
  for(const a of whistles){
    const u=t-a;
    call+=.73*windowAt(u,-.081,-.021,.056,.134)+windowAt(u,.107,.163,.272,.412);
  }
  const flap=1-glide;
  const cycle=102*f+1.43*sin(f*12-.53)+.5*sin(f*7)+.22*sin(f*25+.416);
  const beat=cycle+.168*sin(cycle-.312);
  const glance=windowAt(t,3.759,4.934,5.559,6.584)+windowAt(t,20.56,21.213,22.18,22.89)
    +windowAt(t,27.49,28.926,31.157,32.472);
  const notice=windowAt(t,38.614,39.965,41.081,42.106);
  const skim=windowAt(t,28.91,29.804,32.201,33.055);
  const heel=windowAt(t,4.073,4.833,5.311,6.751)+windowAt(t,21.411,22.353,22.674,24.015)
    +windowAt(t,30.03,30.68,31.442,32.851);
  // Open into a shallow wingover, then level out over the clock and river.
  const salute=windowAt(t,4.103,4.912,5.517,6.449);
  const bank=.444*tanh(.57*turn)+.081*sin(6*f-.3)-.149*glance-.275*salute;
  Object.assign(air,{
    x:position(0),y:position(1),z:position(2)+.051*cos(f*21-.9)+.019*sin(f*13),
    heading:atan2(dx,-dy),pitch:.15-.176*tanh(.983*dz)+.067*sin(13*f+.676)-.108*glance+.197*notice,
    look:.129*cos(f*8-.647)+.201*glance-.467*notice,
    bank,cycle,beat,flap,glide,blink,call,skim,heel,notice,salute,f,speed
  });
  return air;
}

export function courierPose(node,part,s,m){
  const {bank,cycle,beat,flap,glide,blink,call,skim,heel,notice,salute,f}=m;
  const wave=sin(beat),lift=.033*sin(beat+1.124)*flap;
  let x=0,y=0,z=0;
  if(part==='route'){
    node.position.set(m.x,m.y,m.z);z=m.heading;
  }else if(part==='body'){
    node.position.z+=lift+.023*glide*cos(f*18)+.038*call;
    x=m.pitch+.032*flap*sin(cycle-.634)-.083*call;
    y=bank+.019*sin(f*17);z=m.look;
  }else if(part==='wing'){
    // The quills lag the wrist on the return, turn edge-on, then cup air.
    const a=beat+.109*s*sin(f*7);
    x=.186+.373*glide-.42*salute+.278*cos(a)*flap+.074*sin(12*f);
    y=-s*(-.091+.677*flap*sin(a)+.145*glide+.096*sin(9*f+.5)+.207*salute)-.31*bank-.152*salute;
    z=s*(.104+.158*sin(a+.85)*flap+.11*glide+.055*sin(14*f));
    if(node.weights){
      const feather=flap*cos(a-.27);
      node.weights[0]=min(1,max(0,-feather)**1.34+.223*glide);
      node.weights[1]=max(0,feather)**1.18;
    }
  }else if(part==='crest'){
    x=.143+.109*flap*sin(beat-1.5)+.115*sin(17*f+s*.39);y=-s*.067*sin(21*f);
  }else if(part==='bag'){
    x=.04*flap*cos(beat-.19)+.026*sin(10*f);y=-.137*bank;
    node.position.z+=.017*flap*sin(beat-.792)+.018*cos(12*f);
  }else if(part==='zip'){
    x=.326*flap*sin(beat-2.18)+.283*sin(29*f+s*.24);y=.16*cos(21*f);
  }else if(part==='tail'){
    x=.14*glide+.12*sin(beat-1.34)*flap+.095*sin(f*11);z=-.722*bank+.088*cos(15*f);
  }else if(part==='leg'){
    x=.687+.182*glide-.566*heel+s*(.136*sin(f*21)+.72*heel)+.101*flap*sin(beat-1.047)-.212*skim;
    y=-s*(.136+.068*cos(f*14));
  }else if(part==='foot'){
    x=.81+.141*sin(f*17+s)+.147*wave*flap-.782*heel*(s<0?1:.12);z=s*(.489+.084*cos(18*f+s));
  }else if(part==='beak'){
    x=-.076+.498*call+.145*glide+.043*sin(17*f);
    node.scale.z=.547+.296*glide+.414*call;
  }else if(part==='lid'){
    node.scale.z=max(.003,1-blink);
    node.scale.y=1-.961*blink;
    node.scale.x=1-.997*rise(blink,.85,1);
  }else if(part==='squint'){
    node.scale.setScalar(.001+.999*rise(blink,.611,.91));
  }else if(part==='iris'){
    node.position.x+=.012*sin(9*f)-.018*notice+.016*tanh(bank*6);
    node.position.z+=.014*sin(13*f-.288)-.018*notice-.011*skim;
  }
  node.rotation.set(x,y,z,'ZYX');
}
