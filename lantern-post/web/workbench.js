// Ferris's blocking guide. The grip coordinates are points on the actual
// parts. They drive the wrist targets and elbows through the whole exchange.
import {Vector3,Quaternion,Euler} from 'three';
const {sin,cos,PI,exp,min,max}=Math,tau=2*PI;
const clip=n=>min(1,max(0,n));
const mix=(a,b,u)=>a+(b-a)*u;
const step=(x,a,b)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)};
const gate=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
const bump=(t,a,b)=>exp(-(((t-a)/b)**2));
const V=()=>new Vector3(),Q=()=>new Quaternion(),e=new Euler(),zAxis=new Vector3(0,0,1);
function tilt(q,x=0,y=0,z=0){return q.setFromEuler(e.set(x,y,z,'ZYX'))}
const core=V(),seat=Q(),slab=V(),iron=V(),tool=Q(),left=V(),right=V(),pincer=Q(),spanner=Q();
const head=V(),shell=Q(),screen=V(),radio=Q(),lens=V(),glass=Q();
const hinges=[new Vector3(-.946,-.283,.031),V(),V()];
const elbows=[V(),V()],sockets=[V(),V()],wrists=[left,right];
const v=V(),w=V(),q=Q(),rot=Q();
const state={};
const taps=[.875,1.461,2.057,7.513,8.105,8.741,9.32,14.721,15.314,15.937,27.18,27.489];
function prepare(time,fear=0,hop=0,watched=0,flinch=0){
  const t=time-48*Math.floor(time/48);
  const feel=(a,b,c,d)=>gate(t,a,b,c,d);
  const inspection=feel(2.476,3.679,6.414,7.122)+feel(9.63,10.704,12.709,13.491);
  const arrival=feel(16.221,19.033,24.163,25.231);
  const assembly=feel(15.985,17.481,26.694,27.266);
  const unplug=feel(24.876,25.752,26.209,26.607);
  const click=bump(t,26.611,.124);
  const service=feel(12.72,13.73,15.93,16.655);
  const fly=feel(30.122,32.511,44.251,45.794);
  const timeToFly=feel(29.024,30.42,45.844,47.054);
  const wave=feel(17.38,18.103,19.587,20.221);
  const link=feel(26.719,27.056,27.563,28.392);
  const ready=feel(.158,.59,2.182,2.868)+feel(6.796,7.411,9.414,9.864)+service+link;
  const breath=sin(t*PI/2+.215),g=sin(t*tau*23/48);
  // Pick up the component by the lifting tab and roll its underside up
  // toward the viewer. Keep it above the incoming frame until the cart clears.
  const lift=feel(16.446,18.927,25.36,26.607);
  const back=feel(17.221,19.673,24.862,25.868);
  const seatDown=step(t,26.171,26.607);
  const emerging=t>=47.3?step(t,47.635,47.995):1;
  core.set(-.348*back-.017*service,
      -.773+.023*inspection-.072*back,
      .007+.021*seatDown+.061*inspection+.608*lift+.105*unplug+.016*g*back-.445*(1-emerging));
  if(t>=47.3)core.z-=.021;
  tilt(seat,.195*inspection+1.167*back+.061*back*g,-.145*back+.034*inspection*g,-.061*inspection+.14*back-.07*back*breath);
  const loupe=inspection;
  lens.set(-.94+.798*loupe+.069*sin(PI*.996*t)*loupe,-.379-.157*loupe,.641-.105*loupe+.013*g*loupe);
  tilt(glass,-.103-.242*loupe,.191*(1-loupe),-.039+.056*loupe);
  hinges[2].set(-.34,0,-.124).applyQuaternion(glass).add(lens);
  hinges[1].copy(hinges[0]).lerp(hinges[2],.45);
  const h=sin(loupe*PI);
  hinges[1].add(w.set(-.114-.044*h,-.046-.115*h,.221+.023*h));
  // Iron travels between the castellations. Solder briefly wets the pad
  // before the hot tip lifts. No flash is emitted during the approach.
  let moment=-20,dip=0,side=1,pad=0;
  for(let j=0;j<taps.length;j++){
    const at=taps[j];
    if(t>=at-.328){moment=t-at;pad=j%4;side=j>=3&&j<7?-1:1}
    dip+=gate(t,at-.133,at,at+.088,at+.197);
  }
  const park=feel(16.217,17.194,25.667,26.77)+feel(27.696,28.825,47.347,47.972);
  const rest=1-ready;
  const witness=feel(4.516,5.417,5.922,6.361)+feel(10.964,11.742,12.339,12.893);
  iron.set(.094*side,(pad-1.4)*.019+.014,.161+.063*(1-dip)).applyQuaternion(seat).add(core);
  w.set(.384+.045*witness+.02*g,-.719-.053*breath,.151+.133*witness+.017*breath);
  iron.lerp(w,rest);
  iron.lerp(v.set(.778,-.358,.056),park);
  tilt(tool,-.176,.615-.115*side-.192*inspection,.117*breath);
  tool.slerp(tilt(q,-.084,.041,-.056),park);
  const hold=feel(28.987,30.546,45.266,46.174),up=feel(29.474,30.773,45.671,46.714),take=feel(31.388,32.728,44.611,45.794);
  const radioJog=sin(PI*.5*t)*fly;
  screen.set(.067*radioJog,-1.434+.844*take,.084+.096*up+.082*take+.017*g*fly);
  tilt(radio,.031*up+.137*take,-.103*radioJog,.084*sin(t*2.53)*fly);
  // Left pincer. Open, approach and close on the tab. The point is shared
  // by the protective battery shell and claw so there is no sliding.
  const connect=feel(15.914,16.476,26.661,27.169);
  const reach=feel(29.066,29.777,46.583,47.263);
  const handover=feel(28.587,29.089,47.164,47.815);
  const prep=feel(.383,.821,16.024,16.526);
  left.set(-.665-.069*breath,-.63-.071*prep-.15*inspection,.326+.028*g-.048*inspection+.024*witness);
  tilt(pincer,.089,-.314*breath-.83*witness,.057*sin(t*PI/4));
  slab.set(-.226,0,.151).applyQuaternion(seat).add(core);
  q.copy(seat).multiply(tilt(rot,0,.692-.59*back,0));
  v.set(-.18,0,0).applyQuaternion(q).add(slab);
  left.lerp(v,connect);pincer.slerp(q,connect);
  const letGo=feel(16.972,17.561,25.553,26.412)+feel(28.662,29.249,47.236,47.928);
  // Right pincer holds a fixed point along the handle until the tip has
  // settled into its insulated rest.
  right.set(.166,0,.323).applyQuaternion(tool).add(iron);
  spanner.copy(tool);
  v.set(.631+.092*sin(t*13)*wave,-.586,.376+(.306+.042*cos(t*13))*wave);
  right.lerp(v,letGo);spanner.slerp(tilt(q,-.161,1.018*wave,-.043),letGo);
  // Lift out of the holster. Move down the outside edges of the table,
  // then inwards, keeping finger pads level with the transmitter grips.
  for(let j=0;j<2;j++){
    const side=j?1:-1,hand=wrists[j],orientation=j?spanner:pincer;
    v.set(.537*side,-1.472,.368);
    hand.lerp(v,handover);
    v.set(side*(j?.384:.387),-.034,.045).applyQuaternion(radio).add(screen);
    hand.lerp(v,reach);
    hand.z+=.079*Math.sin(reach*PI);
    orientation.slerp(radio,reach);
  }
  const wavelet=.094*wave*sin(t*13);
  const follow=.411*fly*sin(.638*(t-32.8));
  head.set(-.048*inspection+.042*arrival+.021*fear*sin(t*19),-.019*inspection+.025*hold+.061*back,
    .358+.013*breath+.024*arrival-.044*click+.031*fly+.07*hop-.046*flinch+.026*witness);
  tilt(shell,.097+.112*inspection+.139*ready+.122*click-.209*arrival-.556*fly-.34*watched,
    .072*breath+.112*inspection+.124*click+.051*back+.074*radioJog+wavelet+.117*fear*cos(t*19),
    -.139*inspection+.072*ready+.489*arrival+.029*g+.343*watched+follow);
  state.blink=0;
  for(const at of [2.217,4.914,8.47,11.572,15.403,19.879,22.544,26.61,28.153,31.332,35.44,39.116,43.998,47.381])
    state.blink+=.954*gate(t,at-.084,at-.011,at+.051,at+.135);
  Object.assign(state,{moment,t,fly,
    wink:.951*feel(18.749,18.882,19.131,19.244)+.959*feel(28.764,28.863,29.041,29.259),
    gaze:-.009*inspection+.021*arrival+.025*follow,down:-.018*ready-.012*inspection+.013*fly+.021*watched,
    squash:1-.089*click+.021*wavelet+.026*inspection,
    open:(.319+.098*g+.153*witness)*(1-connect)*(1-reach)+.089*reach,
    release:.393*letGo+.162*reach+.284*wave});
  for(let j=0;j<2;j++){
    const s=j?1:-1,hand=wrists[j];
    sockets[j].set(.421*s,-.11,.014).applyQuaternion(shell).add(head);
    elbows[j].set(s*(.696+.018*breath)+.049*arrival,-.191-.27*reach-.093*connect,
      max(.274,.343+(hand.z-.307)*.511+.023*g+.055*hop+.112*handover-.095*hold));
  }
}
function align(node,from,to){
  node.position.copy(from);v.subVectors(to,from);node.scale.z=v.length();
  node.quaternion.setFromUnitVectors(zAxis,v.normalize());
}
function apply(task,a,b,node,p,rest){
  node.position.copy(p);node.quaternion.copy(rest);node.scale.setScalar(1);
  if(task==='leaf'){
    const close=gate(state.t,43.372,43.696,47.31,47.602);
    node.scale.x=.00001+.99999*close;
    node.position.x+=a*.315*(1-close);
  }else if(task==='table'){
    node.position.z-=.445*gate(state.t,42.389,43.326,47.635,47.995);
  }else if(task==='head'){
    node.position.copy(head);node.quaternion.copy(shell);node.scale.z=state.squash;
  }else if(task==='eye'){
    node.position.x+=state.gaze;node.position.z+=state.down;
    node.scale.z=max(.021,1-state.blink-(a>0?state.wink:0));
  }else if(task==='jaw')tilt(node.quaternion,0,-a*state.open,0);
  else if(task==='spanner')tilt(node.quaternion,0,0,-a*state.release);
  else if(task==='arm'){
    const j=a>0?1:0;
    align(node,b?elbows[j]:sockets[j],b?wrists[j]:elbows[j]);
  }else if(task==='wrench'){node.position.copy(right);node.quaternion.copy(spanner)}
  else if(task==='grip'){node.position.copy(left);node.quaternion.copy(pincer)}
  else if(task==='iron'){node.position.copy(iron);node.quaternion.copy(tool)}
  else if(task==='remote'){node.position.copy(screen);node.quaternion.copy(radio)}
  else if(task==='stick')tilt(node.quaternion,state.fly*.3*cos(state.t*5+a),a*state.fly*.342*sin(state.t*3.5),0);
  else if(task==='lens'){node.position.copy(lens);node.quaternion.copy(glass)}
  else if(task==='support')align(node,hinges[a],hinges[a+1]);
  else if(task==='hinge')node.position.copy(hinges[a]);
  else if(task==='spark'){
    const u=clip((state.moment-a*.007)/.237),angle=a*2.39;
    const r=.103+.05*sin(a*17);
    node.position.set(r*u*cos(angle),r*u*sin(angle),u*(.584+.16*cos(a))-.693*u*u);
    tilt(node.quaternion,0,u*2.771,angle);
    node.scale.setScalar(.00001+.924*gate(u,0,.104,.563,.834));
  }else if(task==='fume'){
    const t=state.t,at=[2.057,9.32,27.489][a];
    const u=clip((t-at)/1.34);
    node.position.set(a===1?-.099:.098,-.758+.04*u,.182+.265*u);
    node.rotation.z=.9*sin(t*3+a);
    node.scale.setScalar(.00001+.846*gate(u,0,.244,.496,1));
  }else if(task==='ember')node.scale.setScalar(.00001+1.3*gate(state.moment,-.038,0,.112,.214));
}
export const workshop={prepare,apply,core,seat};
