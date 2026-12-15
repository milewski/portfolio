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
const elbows=[V(),V()],sockets=[V(),V()],wrists=[left,right],ends=[V(),V()];
const tray=V(),linkRadius=Math.hypot(.671,.066),parkAngle=Math.atan2(.066,.671);
const upper=.264,fore=.294;
const v=V(),w=V(),q=Q(),rot=Q();
function armPose(t,j,roll,arrival,inspection,connect,back){
  // Rigid two-link shell. Bury the wrist peg just inside the hand.
  // The elbow travels on the circle where the two fixed radii meet.
  const p=sockets[j],elbow=elbows[j];
  v.subVectors(wrists[j],p).normalize();
  ends[j].copy(wrists[j]).addScaledVector(v,-.069);
  if(!j && connect){
    // When rolled up to show the board, the wrist folds around the
    // outside of the palm to clear the propellers.
    ends[j].add(w.set(-.078*connect,(.006+.005*back)*connect,-.018*connect).applyQuaternion(seat));
  }
  const reach=v.subVectors(ends[j],p).length();
  if(reach>=upper+fore||reach<=Math.abs(upper-fore))throw Error('Ferris cannot reach the workpiece at '+t+' s');
  v.normalize();
  const along=(upper*upper-fore*fore+reach*reach)/(2*reach);
  const bend=Math.sqrt(upper*upper-along*along);
  // The right elbow rolls up while the iron is parked. On the left
  // keep the elbow outside the board and below the moving lens.
  if(j)w.set(-v.y,v.x,0).normalize().applyAxisAngle(v,roll);
  else{
    w.set(-.92,-.75+.135*arrival,.115-.231*inspection+.12*back);
    w.addScaledVector(v,-w.dot(v)).normalize();
  }
  elbow.copy(p).addScaledVector(v,along).addScaledVector(w,bend);
}
const state={};
const taps=[.875,1.461,2.057,7.513,8.105,8.741,9.32,14.721,15.314,15.937,27.18,27.489];
function prepare(time,fear=0,hop=0,watched=0,flinch=0){
  const t=time-48*Math.floor(time/48);
  const feel=(a,b,c,d)=>gate(t,a,b,c,d);
  const inspection=feel(2.476,3.679,6.414,7.122)+feel(9.63,10.704,12.709,13.491);
  const arrival=feel(16.221,19.033,24.163,25.231);
  const assembly=feel(15.985,17.481,26.694,27.266);
  const unplug=feel(24.876,25.752,25.866,26.185);
  const click=bump(t,26.611,.124);
  const service=feel(12.72,13.73,15.93,16.655);
  const fly=feel(30.122,32.511,44.251,45.794);
  const retreat=feel(28.364,29.416,46.459,47.756);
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
  core.set(-.372*back-.017*service,
      -.773+.023*inspection+.043*feel(17.272,18.927,25.36,26.196)+.079*back-.038*unplug,
      .007+.021*seatDown+.061*inspection+.617*lift+.073*back+.067*feel(25.671,26.12,26.231,26.607)+.016*g*back-.445*(1-emerging));
  if(t>=47.3)core.z-=.021;
  tilt(seat,.195*inspection+1.142*back+.061*back*g,-.182*back+.034*inspection*g,-.061*inspection-.318*back-.037*back*breath);
  const loupe=inspection;
  lens.set(-.94+.726*loupe-.101*lift+.024*sin(PI*t)*loupe,-.379-.141*loupe,.641-.145*loupe+.192*sin(PI*loupe)+.009*g*loupe);
  tilt(glass,-.103-.242*loupe,.191*(1-loupe),-.039+.056*loupe);
  hinges[2].set(-.34,0,.071).applyQuaternion(glass).add(lens);
  hinges[1].copy(hinges[0]).lerp(hinges[2],.45);
  const h=sin(loupe*PI);
  hinges[1].add(w.set(-.114-.044*h,-.046-.115*h,.221+.023*h));
  // Iron travels between the castellations. Solder briefly wets the pad
  // before the hot tip lifts. No flash is emitted during the approach.
  let moment=-20,dip=0,side=1,pad=0;
  for(let j=0;j<taps.length;j++){
    const at=taps[j];
    // Advance to the next pad only after the previous joint is done.
    // Its sparks and the iron glow have a separate contact clock.
    const move=step(t,j?max(at-.43,taps[j-1]+.106):0,at-.104);
    pad=mix(pad,j%4,move);
    side=mix(side,j>=3&&j<7?-1:1,move);
    if(t>=at-.038)moment=t-at;
    dip+=gate(t,at-.133,at,at+.088,at+.197);
  }
  // The return from the second rest crosses the loop boundary.
  const park=feel(16.217,16.974,26.211,26.929)+gate(t<.214?t+48:t,27.696,28.335,47.541,48.214);
  const rest=1-ready;
  const witness=feel(4.516,5.417,5.922,6.361)+feel(10.964,11.742,12.339,12.893);
  iron.set(.094*side,(pad-1.4)*.019+.014,.161+.063*(1-dip)).applyQuaternion(seat).add(core);
  w.set(.384+.045*witness+.02*g,-.719-.053*breath,.151+.133*witness+.017*breath);
  iron.lerp(w,rest);
  iron.lerp(v.set(.793,-.597,.066),park);
  iron.z+=.081*sin(PI*park);
  tilt(tool,-.176,.615-.115*side-.192*inspection,.117*breath);
  tool.slerp(tilt(q,-.084,.041,-.056),park);
  // Ferris takes two steps back and the cradle swings over the drone,
  // then the jaws close on the rubber grips before lifting the set.
  const hoist=feel(28.766,30.022,46.311,47.536);
  const up=feel(30.439,30.92,45.391,45.889),take=feel(31.388,32.728,44.611,45.391);
  const radioJog=sin(PI*.5*t)*fly;
  state.boom=parkAngle-PI*hoist;
  tray.set(0,-.763-linkRadius*cos(state.boom),.122-linkRadius*sin(state.boom));
  screen.set(.044*radioJog,-.119*take,.106+.075*up+.044*take+.014*g*fly).add(tray);
  tilt(radio,.031*up+.137*take,-.103*radioJog,.084*sin(t*2.53)*fly);
  // Left pincer. Open, approach and close on the tab. The point is shared
  // by the protective battery shell and claw so there is no sliding.
  const connect=feel(15.999,16.486,26.145,26.538);
  const reach=feel(30.024,30.424,45.91,46.309);
  const handover=feel(28.512,29.376,46.62,47.327);
  const prep=feel(.383,.821,16.024,16.526);
  left.set(-.586-.025*breath,-.569-.088*prep-.058*inspection,.319+.021*g-.01*inspection+.024*witness+.088*feel(26,26.444,28.28,28.74));
  tilt(pincer,.082,-.216*breath-.647*witness,-.317+.06*sin(t*PI/4));
  slab.set(-.226,0,.151).applyQuaternion(seat).add(core);
  q.copy(seat).multiply(tilt(rot,0,.692-.323*back-.47*unplug,0));
  v.set(-.184,0,0).applyQuaternion(q).add(slab);
  left.lerp(v,connect);pincer.slerp(q,connect);
  if(t>26)left.z+=.056*sin(connect*PI);
  const letGo=feel(16.976,17.553,25.552,26.206)+feel(28.34,28.857,47.079,47.537);
  // Right pincer holds a fixed point along the handle until the tip has
  // settled into its insulated rest.
  spanner.copy(tool).multiply(tilt(q,0,0,1.427*park));
  right.set(.167+.009*park,0,.323).applyQuaternion(spanner).add(iron);
  v.set(.55+.063*sin(t*13)*wave,-.536,.473+(.172+.042*cos(t*13))*wave);
  right.lerp(v,letGo);
  const liftOut=sin(PI*letGo);
  right.x-=.018*liftOut;right.y-=.067*liftOut;right.z+=.041*liftOut;
  spanner.slerp(tilt(q,-.161,1.018*wave,-.043),letGo);
  // Hands stay clear of the tray on its arc, then move in for a grip.
  for(let j=0;j<2;j++){
    const side=j?1:-1,hand=wrists[j],orientation=j?spanner:pincer;
    v.set(.492*side,-.017,.467);
    hand.lerp(v,handover);
    v.set(side*(j?.384:.387),-.034,.045).applyQuaternion(radio).add(screen);
    hand.lerp(v,reach);
    hand.z+=.079*Math.sin(reach*PI);
    if(j)orientation.slerp(tilt(q,0,.312,.013),handover);
    orientation.slerp(radio,reach);
  }
  const wavelet=.094*wave*sin(t*13);
  const follow=.411*fly*sin(.638*(t-32.8));
  // Rock back as the two rear propellers pass the shell. Keep a little
  // room for RabbitMQ to slide in the empty guards from the right.
  const lean=.041*bump(t,17.625,.293)+.025*bump(t,26.125,.19)+.034*bump(t,23.752,.467);
  head.set(-.038*inspection-.028*back+.021*fear*sin(t*19),
    -.047+lean+.028*inspection-.043*ready+.057*assembly+.101*link+.012*back+.555*retreat-.066*take,
    .358+.013*breath+.043*inspection+.063*lift+.024*arrival-.044*click+
    .037*fly+.07*hop-.046*flinch+.026*witness+.047*retreat);
  tilt(shell,.097-.014*inspection+.139*ready+.122*click-.209*arrival-.556*fly-.34*watched,
    .072*breath+.112*inspection+.124*click+.051*back+.074*radioJog+wavelet+.117*fear*cos(t*19),
    -.139*inspection+.072*ready+.416*arrival+.029*g+.343*watched+follow);
  state.blink=0;
  for(const at of [2.217,4.914,8.47,11.572,15.403,19.879,22.544,26.61,28.153,31.332,35.44,39.116,43.998,47.381])
    state.blink+=.954*gate(t,at-.084,at-.011,at+.051,at+.135);
  Object.assign(state,{moment,t,fly,
    wink:.951*feel(18.749,18.882,19.131,19.244)+.959*feel(28.764,28.863,29.041,29.259),
    gaze:-.009*inspection+.021*arrival+.025*follow,down:-.018*ready-.012*inspection+.013*fly+.021*watched,
    squash:1-.089*click+.021*wavelet+.026*inspection,
    open:(.372+.073*g+.15*witness)*(1-connect)*(1-reach)+.089*reach,
    release:-.14*(1-letGo)+.393*letGo*(1-handover)+.186*reach+.284*wave});
  const roll=.326+.916*park*(1-letGo)-.52*wave-.41*reach;
  q.identity().slerp(shell,.19);
  for(let j=0;j<2;j++){
    const side=j?1:-1,carry=j?0:lift;
    sockets[j].set((.43-.042*fly)*side-.038*carry,-.242+.032*fly-.074*carry,.019+.053*carry)
      .applyQuaternion(q).add(head);
    armPose(t,j,roll,arrival,inspection,connect,back);
  }
}
function loupeStrut(node,from,to){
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
    node.position.copy(b?elbows[j]:sockets[j]);
    v.subVectors(b?ends[j]:elbows[j],node.position).normalize();
    node.quaternion.setFromUnitVectors(zAxis,v);
  }else if(task==='step'){
    // Alternate diagonal pairs so two feet stay planted throughout.
    const t=state.t,phase=(a>0)!==Boolean(b) ? .254 : 0;
    for(let i=0;i<2;i++){
      const u=gate(t,28.23+phase+.508*i,28.478+phase+.508*i,
                      46.66+phase+.508*i,46.908+phase+.508*i);
      node.position.y+=.235*u;
      node.position.z+=.04*sin(PI*u);
    }
  }else if(task==='boom')tilt(node.quaternion,state.boom);
  else if(task==='tray')node.position.copy(tray);
  else if(task==='wrench'){node.position.copy(right);node.quaternion.copy(spanner)}
  else if(task==='grip'){node.position.copy(left);node.quaternion.copy(pincer)}
  else if(task==='iron'){node.position.copy(iron);node.quaternion.copy(tool)}
  else if(task==='remote'){node.position.copy(screen);node.quaternion.copy(radio)}
  else if(task==='stick')tilt(node.quaternion,state.fly*.3*cos(state.t*5+a),a*state.fly*.342*sin(state.t*3.5),0);
  else if(task==='lens'){node.position.copy(lens);node.quaternion.copy(glass)}
  else if(task==='support')loupeStrut(node,hinges[a],hinges[a+1]);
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
