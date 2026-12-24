// Kite makes 119 full turns between starting and stopping. Use the same
// spool-up and coast on the blocking stage and in the Blender take.
const turns=119,lap=48,start=29.831,brake=44.136,ramp=1.252,coast=1.284;
export const rotorRate=turns/(brake-start+(coast-ramp)*.5);
const mod=(t,n)=>t-Math.floor(t/n)*n;
function span(x,n){
  return x<=0?0:x>=n?x-.5*n:x*x*x/(n*n)*(1-.5*x/n);
}
export function revolutions(t){
  return (span(t-start,ramp)-span(t-brake,coast))*rotorRate;
}

// The CVE rush squeezes an extra 48-second delivery into the scene. At
// normal gearing, three blades would reverse visually as the speed crossed
// 60 degrees per frame. For this extra circuit only, use 30 whole turns.
// Measure from the *actual* encounter pose so the ends meet no matter when
// the player triggers the tear. Leave the lift and all cargo timing alone.
const steady=31.5,steadyTurns=revolutions(steady);
// The web player samples its baked quaternion keys by normalized linear
// interpolation. Account for that small phase shift on fractional keys or
// a parked blade nudges backwards as the time warp comes to a stop.
function sampled(t,fps){
  if(!fps)return revolutions(t);
  const at=t*fps,i=Math.floor(at),u=at-i,a=revolutions(i/fps);
  const half=Math.PI*(revolutions((i+1)/fps)-a);
  return a+Math.atan2(u*Math.sin(half),1-u+u*Math.cos(half))/Math.PI;
}
function steadyTime(t,fps){
  if(!fps)return t;
  const at=t*fps,i=Math.floor(at),u=at-i,half=Math.PI*rotorRate/fps;
  const left=Math.sin(u*half),right=Math.sin((1-u)*half);
  return (i+left/(left+right))/fps;
}
export function rotorTime(home,extra,fps=0){
  const at=mod(home,lap);
  if(extra<=0||extra>=lap)return at;
  const base=sampled(at,fps),t=at+extra;
  const full=sampled(mod(t,lap),fps)+(t>=lap?turns:0);
  const phase=base+(full-base)*(30/turns);
  // Sample a pair of turns in the uniform part of the existing action.
  // Two full turns also close the quaternion's sign at the sampling seam.
  return steadyTime(steady+mod(phase-steadyTurns,2)/rotorRate,fps);
}
