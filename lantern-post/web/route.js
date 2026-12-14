// Camera guide and editor clock. All poses come from the saved Blender actions.
import {loading} from './freight.js';
const {sin,cos,PI}=Math,tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
function rise(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function gate(t,a,b,c,d){return rise(t,a,b)-rise(t,c,d)}
function posmod(t,n){return ((t%n)+n)%n}
// Constant-speed passage with finite acceleration at both docks. Integrate
// the easing curve so position and velocity agree even at the lock mouths.
function distanceAt(x,length){
  if(x<=0)return 0;
  if(x>=length)return x-length*.5;
  const k=x/length;
  return x*k*k*(1-.5*k);
}
export const canalLength=44.72;
export function delivery(t){
  const lap=posmod(t,48),beat=tau*t/48;
  // The pilot has six signals to give before the canal passage begins.
  // Remap only the swim clock, so its original stroke and lock easing survive.
  const u=lap<24?0:lap<28.8?(lap-24)*(7.52/4.8):7.52+(lap-28.8)*(16.48/19.2);
  const v=lap<28.8?lap%4.8:100;

  const off=7.52,on=23.87,push=2.96,brake=3.26,circuit=canalLength;
  const rate=circuit/(on-off-(push+brake)*.5);
  const s=rate*(distanceAt(u-off,push)-distanceAt(u-on+brake,brake));
  const speed=gate(u,off,off+push,on-brake,on);
  // The swimmer dissolves beyond the outbound gate and resolves at the return gate.
  const hidden=gate(s,27.17,28.971,29.26,30.741);
  const x=-6.718+s-(s>29.099?circuit:0);
  const y=-7.691-.397*gate(u,7.85,12.88,15.247,18.562)-.269*gate(u,15.247,18.562,20,23.58);
  const phase=tau*(u-7.41)/2.284;
  const run=gate(u,7.4,9.147,21.282,23.68);
  const weight=gate(v,3.067,3.271,3.301,3.677);
  const breath=.036*sin(beat*12-.312)+.018*sin(beat*7+.227);
  const z=breath*(1-.37*speed)+speed*(.065*cos(phase-1.18)-.017)-.047*weight+.052*gate(u,6.48,7.265,7.35,8.21);
  const yaw=-.049*gate(u,8.123,9.816,10.334,12.762)+.018*gate(u,15.102,16.73,16.89,18.614)+.032*gate(u,20,21.236,22.406,23.573);
  const roll=.014*sin(beat*6+.828)+.029*speed*sin(phase*.5);
  const pitch=.011*cos(beat*10+.591)-.012*weight-.039*speed*sin(phase-.84)-.044*gate(u,7.445,8.48,8.58,9.873);
  const boat={u,x,y,z,roll,pitch,yaw,speed,run,phase,hidden,lap,distance:s};
  boat.freight=loading(t,boat);
  return boat;
}
// A dispatch rises over the red bridge, banks round the windmill and
// clears the printer before the reader on the far quay takes it.
export function airmail(t){
  const flight=posmod(t,16),u=flight/12.751,r=clamp(u);
  const loft=sin(PI*r),sail=gate(r,.632,.894,.921,1);
  const x=-7.677+20.106*r,y=-3.825-1.677*loft+.916*sin(r*tau*1.536);
  const z=2.13+3.386*loft+.796*sin(tau*2*r)+1.23*sail;
  return {x,y,z,r,u,flight};
}
