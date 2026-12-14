// Choreography for Kite's demonstration sortie. The flight controller can
// take the same vehicle off this path while its pilot keeps operating the radio.
import {Vector3,Quaternion,Euler} from 'three';
import {mat} from './lanes.js';
const PI=Math.PI,rad=PI/180;
const level=1.910;
const schedule=[
  // seconds, X, Y, altitude, heading, pitch, bank
  [30.99,mat[0],mat[1],level,9,0,0],
  [31.414,mat[0],mat[1],level+.068,9,0,0],
  [32.092,mat[0]-.016,mat[1]-.033,2.893,7,.018,.071],
  [32.512,mat[0]-.061,mat[1]-.097,2.81,-1,.033,-.03],
  // Rise between the light string and the jib before tipping into the
  // canal. The trolley and six loaded boxes can be anywhere on their cycle.
  [33.418,-7.984,-4.351,5.139,-12,.083,.041],
  [33.831,-8.234,-5.785,5.437,8,.132,-.198],
  [34.579,-7.165,-8.454,5.113,52,-.152,-.26],
  [35.548,-3.921,-8.106,4.183,99,.016,-.138],
  [36.847,1.411,-5.039,3.17,108,.066,.138],
  // Clear Android's raised rod even when the emergency clock sends the
  // courier forward a lap while the other villagers are startled in place.
  [37.65,4.372,-5.127,4.299,59,.08,.284],
  [38.679,6.248,-7.41,4.196,-10,.038,.293],
  [39.546,4.764,-8.998,3.622,-57,.047,.154],
  [40.827,.023,-8.943,4.863,-96,.063,.059],
  [42.147,-6.632,-7.351,6.261,-107,-.093,.099],
  [43.063,-11.816,-5.929,5.733,-92,-.076,.18],
  [43.881,-14.041,-3.998,4.942,-11,-.04,.192],
  [44.486,-14.209,-3.534,4.342,7,.029,-.033],
  [44.982,-14.209,-3.534,3.963,7,0,0],
  [45.39,-14.209,-3.534,3.963,7,0,0]
];
const clamp=x=>Math.min(1,Math.max(0,x));
function step(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export const open=t=>step(t,40.18,40.925)-step(t,46.347,47.093);
export const platform=t=>1.963+.922*(step(t,41.003,41.827)-step(t,45.406,46.279));
function tangent(i,j){
  if(!i||i===schedule.length-1)return 0;
  const [a,b,c]=[schedule[i-1],schedule[i],schedule[i+1]];
  const s=(b[j]-a[j])/(b[0]-a[0]),f=(c[j]-b[j])/(c[0]-b[0]);
  return s*f>0?2*s*f/(s+f):0;
}
export function route(t){
  const i=Math.max(0,schedule.findLastIndex(row=>t>=row[0]));
  if(i===schedule.length-1)return [-14.209,-3.534,1.078+platform(t),7,0,0];
  const a=schedule[i],b=schedule[i+1],m=b[0]-a[0],u=clamp((t-a[0])/m);
  return a.slice(1).map((v,k)=>{
    const j=k+1;
    return v+(b[j]-v)*u*u*(3-2*u)+m*u*(1-u)*((1-u)*tangent(i,j)-u*tangent(i+1,j));
  });
}
const e=new Euler();
export function autonomous(t,frame,rotation){
  const [x,y,z,head,pitch,bank]=route(t);
  frame.set(x,y,z);rotation.setFromEuler(e.set(pitch,bank,head*rad,'ZYX'));
}
