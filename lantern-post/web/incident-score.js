// Seconds from the first uneasy chime. Shared by the tear, rig, foley and film.
export const duration=22.4;
export const waitForIncident=42;
export const impact=14.56;
export const clamour=6.42;
export const {sin,cos,PI,exp,abs,min,max,sqrt}=Math;
export const tau=2*PI;
export const clamp=x=>min(1,max(0,x));
export const mix=(x,y,r)=>x+(y-x)*r;
export const ease=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
export const step=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*k*(10+k*(-15+6*k))};
export const gate=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
export const bell=(t,at,width)=>exp(-(((t-at)/width)**2));
export const spring=(t,at,duration=.5,osc=19)=>{
  const x=max(0,t-at);
  return sin(osc*x)*exp(-4.7*x/duration);
};
// The scare may begin during any lift. Keep the acting inside the
// available room, both when authoring the take and when retiming it.
export function pilotRoom(boat,side=0){
  const room=1-gate(boat.freight.v,1.53,2.215,3.593,3.917);
  if(side>0)return room*(1-gate(boat.lap,.6,1.066,39.72,40.55));
  // The first upper crate stands just behind the earmuffs. Once it lands
  // leave room for a small glance until the cargo clears the lock.
  return side<0?room:room*(1-.8*gate(boat.lap,16.6,17.5,40.56,41.42));
}
export function canoeBend(whaleX,y,t){
  const bend=(1-ease(abs(whaleX),1.817,4.746))*ease(-y,3.571,4.788);
  return .606*bend*gate(t,2.822,3.927,18.663,19.818);
}
export function cues(t){
  const scratch=gate(t,1.861,2.167,18.63,19.23);
  const split=gate(t,2.611,3.171,18.37,19.114);
  const peep=gate(t,3.453,3.898,17.98,18.351);
  const heave=gate(t,4.971,5.604,17.294,18.065);
  const pull=gate(t,5.87,6.431,17.036,17.633);
  const open=.161*split+.164*peep+.279*heave+.396*pull;
  const pressure=.046*spring(t,3.864,.685)+.113*spring(t,5.561,1.12,14.6)+.159*spring(t,6.346,1.408,15.5)
    +.033*bell(t,7.4,.72)+.046*bell(t,9.47,.347)+.079*bell(t,12.06,.486)
    -.064*bell(t,14.844,.415)+.028*spring(t,16.614,.829);
  const bridge=gate(t,1.64,2.9,18.1,19.67);
  const roar=gate(t,6.179,6.693,7.813,8.482)+.715*gate(t,11.49,11.97,12.517,13.06);
  const fear=gate(t,3.427,4.231,15.763,18.091);
  const hit=bell(t,impact+.123,.145);
  const rattle=.178*bell(t,2.123,.18)+.346*bell(t,2.897,.227)+.409*bell(t,3.864,.218)+
     .714*bell(t,5.569,.293)+bell(t,6.437,.375)+.327*roar+.366*bell(t,9.49,.252)+
     .379*bell(t,10.716,.289)+.977*hit+.344*bell(t,17.835,.207)+.381*bell(t,18.657,.145);
  const yaw=gate(t,3.009,3.321,3.625,4.41)*.121-.345*gate(t,8.207,8.784,9.374,10.077)
    +.405*gate(t,9.607,10.32,10.979,11.693)-.192*gate(t,12.838,13.457,14.201,14.759);
  return {t,scratch,split,peep,heave,pull,open,reach:open+pressure,roar,bridge,fear,hit,rattle,yaw};
}

// Ease the loading crane and other long programmed routes into a hold.
// Keep the approach pose exactly fixed until the last runner is clear.
function integral(t,lo,hi){
  const u=clamp((t-lo)/(hi-lo));
  return max(0,t-hi)+(hi-lo)*u*u*u*(1-.5*u);
}
export function villageDelta(t){
  return t-integral(t,2.12,3.342)+integral(t,19.78,21.706);
}
// Complete exactly one extra circuit so the fast inhabitants rejoin seamlessly.
export function fastForward(t){
  return 48*(integral(t,2.93,5.912)-integral(t,15.172,19.831))/((15.172+19.831-2.93-5.912)*.5);
}
