// Blocking for the Blender walk cycles. Positions are shared by the print
// carriage and the courier so the payload stays pinned even on either arch.
// Entries are [second, east, north, optional explicit heading in degrees].
// Leave a full stopping interval on a repeated point to turn or wait.
const {PI,cos,sin,max,min,abs,hypot,atan2}=Math,tau=2*PI;
const mod=(t,n)=>t-n*Math.floor(t/n),clip=x=>min(1,max(0,x));
const smooth=x=>clip(x)**2*(3-2*clip(x));
const step=(t,a,b)=>smooth((t-a)/(b-a));
const shortest=(a,b)=>atan2(sin(b-a),cos(b-a));
export const quay=1.056;
export const pickup=[10.936,-3.241,-9],bench=[-7.508,-3.542,9];
function anchor([x,y,d],u,v,turn=0){
  const a=d*PI/180;
  return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),d+turn];
}
export const port=anchor(pickup,0,-2.055,180);
export const mat=anchor(bench,-.38,-.657);
export const bay=anchor(bench,1.547,-.657,-90);
// A deep off-street passing place at each shop. The saddle rider explores
// the long avenue while the conductor takes two shorter circuits.
const post=[
  [0,-5.381,.732],[2,-2.688,.732],[4,0,.732],[6.1,2.862,.732],[7.96,5.481,.764],
  [8.677,6.176,1.245],[9.5,6.147,2.264],[10.503,6.535,3.552],
  [11.684,8.299,4.525],[12.789,9.946,4.936],[13.706,11.435,5.263],
  [14.583,12.298,5.551],[15.431,11.622,5.596],[16.563,9.689,5.16],
  [18.192,7.231,4.666],[19.367,5.783,4.311],[20.261,4.487,4.399],[21.08,3.55,4.881],
  [23.776,0,4.881],[26.03,-3.256,4.881],[26.88,-4.338,4.739],
  [28.081,-6.349,3.725],[30.326,-9.381,3.815],[34.41,-12.619,3.385],
  [36.236,-14.251,2.424],[38.296,-14.575,.136],
  [39.326,-14.478,-1.083],[40.374,-13.976,-.418],[41.768,-13.952,1.574],
  [43.343,-12.533,3.209],[45.674,-7.548,3.444],[46.467,-6.461,2.883],
  [47.382,-6.033,1.399]
];
const concert=[
  [.44,5.844,3.378],[.924,6.04,2.411],[1.426,5.454,2.057],[3.207,2.756,2.053],[5.043,0,2.054],
  [7.105,-2.908,2.055],[8.873,-5.431,2.068],[9.422,-5.996,2.499],[10.038,-5.996,3.275],
  [11.44,-4.362,4.523],[12.218,-3.326,4.881],[14.627,0,4.881],
  [16.877,3.459,4.881],[17.803,4.542,4.417],[18.724,5.93,2.873],
  [19.283,5.752,2.282],[19.91,4.694,2.034],[21.167,2.421,2.03],
  // The feet stop at the organ on the second crossing. The balloon act
  // leaves from here and settles on exactly the same boards before walking on.
  [22.023,1.7,2.03,-90],[36.862,1.7,2.03,-90],
  [37.668,.823,2.039],[39.251,-2.631,2.056],[40.584,-5.358,2.067],
  [41.003,-5.99,2.539],[41.645,-5.646,3.721],
  [42.659,-3.39,4.881],[44.76,-.247,4.881],[46.987,3.36,4.881],
  [47.811,4.543,4.443]
];
const parcels=[
  [4.143,...port],[8.136,...port],[8.935,port[0],port[1],90],
  [9.698,12.226,-5.237,90],[10.407,13.857,-4.771],[10.954,14.323,-3.687],
  [12.106,14.268,-.294],[13.132,14.264,2.694],[13.624,13.494,3.61],
  [14.797,9.994,3.813],[15.876,6.79,3.889],[16.281,6.129,2.925],
  [16.794,5.282,2.055],[17.745,2.533,2.055],[18.599,0,2.055],[19.52,-2.684,2.055],
  [20.439,-5.352,2.047],[20.743,-5.908,1.544],[21.452,-5.723,-.855],
  [22.217,-5.521,-3.085,-13],[22.847,...bay],[25.58,...bay],
  [26.538,bay[0],bay[1],171],[27.226,-5.71,-2.111],[28.416,-5.858,1.211],
  [29.465,-5.922,3.416],[30.337,-4.657,4.431],[31.044,-3.266,4.881],
  [32.747,0,4.881],[34.475,3.754,4.881],[35.16,5.027,4.024],
  [36.008,6.805,4.173],[37.35,9.517,4.188],[39.18,13.228,3.814],
  [39.931,14.204,2.893],[41.74,14.251,-1.058],[42.936,14.227,-3.751],
  [43.517,13.903,-4.754],[44.311,12.338,-5.221],[45.757,port[0],port[1],-90],
  [46.818,...port]
];
export function height(x,y){
  if(y<.235||y>5.736)return quay;
  if(y>3.535){
    return 1.066+.622*max(0,cos(min(abs(x),3.665)*PI/7.33))**1.47;
  }
  return quay+step(abs(x),5.703,5.258)*(.043+1.489*max(0,cos(min(abs(x),5.39)*PI/10.78))**1.13);
}
// Cubic Hermite curves with arc-length matched derivatives. A repeated
// position stops wheels completely. Tangents at the wrap are continuous.
export function road(points,id,stride){
  const n=points.length;
  const stop=(x,y)=>hypot(x[1]-y[1],x[2]-y[2])<.0001;
  const get=i=>{const p=points[mod(i,n)];return [p[0]+48*Math.floor(i/n),...p.slice(1)]};
  const route=[];
  for(let i=-1;i<=n;i++){
    const l=get(i-1),p=get(i),r=get(i+1);
    const before=p[0]-l[0],after=r[0]-p[0];
    const dl=hypot(p[1]-l[1],p[2]-l[2]),dr=hypot(p[1]-r[1],p[2]-r[2]);
    const dx=(p[1]-l[1])/(dl||1)+(r[1]-p[1])/(dr||1),dy=(p[2]-l[2])/(dl||1)+(r[2]-p[2])/(dr||1);
    const v=stop(p,l)||stop(r,p)?0:2/(before/dl+after/dr);
    const yaw=p.length>3?p[3]*PI/180:atan2(dx,-dy);
    route.push({t:p[0],x:p[1],y:p[2],vx:sin(yaw)*v,vy:-cos(yaw)*v,yaw,marked:p.length>3});
  }
  function path(t){
    const time=mod(t,48);
    let k=0;
    while(route[k+1].t<time)k++;
    const a=route[k],b=route[k+1],dt=b.t-a.t,u=clip((time-a.t)/dt),v=1-u;
    const p=u*u*(3-2*u),l=u*v*v*dt,r=-v*u*u*dt;
    const x=a.x+(b.x-a.x)*p+a.vx*l+b.vx*r;
    const y=a.y+(b.y-a.y)*p+a.vy*l+b.vy*r;
    const z=height(x,y);
    const dx=(b.x-a.x)*6*u*v/dt+(1-4*u+3*u*u)*a.vx+(3*u*u-2*u)*b.vx;
    const dy=(b.y-a.y)*6*u*v/dt+(1-4*u+3*u*u)*a.vy+(3*u*u-2*u)*b.vy;
    const speed=hypot(dx,dy);
    const aim=a.yaw+shortest(a.yaw,b.yaw)*p;
    const yaw=aim+shortest(aim,atan2(dx,-dy))*(a.marked&&b.marked?0:smooth(speed/.421));
    return {x,y,z,speed,yaw};
  }
  // Distance, not seconds, drives the crank and the two diagonal footfalls.
  const rate=240,table=new Float64Array(48*rate+1);
  let a=path(0);
  for(let i=1;i<table.length;i++){
    const b=path(i/rate);
    table[i]=table[i-1]+hypot(b.x-a.x,b.y-a.y,b.z-a.z);a=b;
  }
  const laps=Math.round(table.at(-1)/stride);
  return t=>{
    const tm=mod(t,48),v=tm*rate,i=Math.floor(v),d=table[i]+(table[i+1]-table[i])*(v-i);
    const f=path(tm),a=path(tm-.137),b=path(tm+.137);
    if(id!==1||tm>9.1&&tm<21.51||tm>27.7&&tm<44.73){
      f.yaw+=.249*(shortest(f.yaw,a.yaw)+shortest(f.yaw,b.yaw));
    }
    const sx=sin(f.yaw),sy=-cos(f.yaw),up=height(f.x+sx*.356,f.y+sy*.356),down=height(f.x-sx*.356,f.y-sy*.356);
    f.pitch=-atan2(up-down,.712);
    f.z+=(up+down-f.z*2)*.37;
    f.run=smooth(f.speed/.91);
    f.phase=tau*laps*d/table.at(-1);
    f.lean=shortest(a.yaw,b.yaw)*f.run;
    return f;
  };
}
export const tracks=[road(post,0,.977),road(parcels,1,.217*tau),road(concert,2,1.097)];
export function crossing(t){return tracks.map(fn=>fn(t))}
