import {aircraft} from './piloting.js';
import {MathUtils,Vector3} from 'three';
import {districtAt,tideLocks} from './realm-nav.js';
import {readRealm} from './realm.js';

const {sin,cos,PI,max,min}=Math;
const ease=MathUtils.smoothstep;
const label=side=>side<0?'West':'East';

// Crossings are evaluated in world metres. A short, reversible light wash
// hides the one change of coordinate system. Loading never takes the controls
// away permanently, even if the embedded GLB has been removed or damaged.
export function portals({locks,surface,drone,mark}){
  const tide=tideLocks(locks.gates,surface),village=aircraft(tide.floor,tide.constrain);
  const page=document.documentElement;
  const panel=document.getElementById('radio');
  const button=document.getElementById('droneGate');
  const text=button.querySelector('span');
  const E=new Vector3(),A=new Vector3();
  let zone=null,inside=false,loading=false,failed=false,trip=null,guide=null,arrived='';
  let dt=0,notice=0,enabled=false;
  function title(){
    const next=failed?'Offline':guide?'Cancel':inside?'Village':'Portal';
    if(text.textContent!==next)text.textContent=next;
    button.title=guide?'Cancel approach · G':inside?'Return to the village · G':'Fly through a portal · G';
    button.setAttribute('aria-label',button.title);
  }
  function warm(){
    enabled=true;
    if(zone||loading||failed)return;
    loading=true;
    readRealm(drone,locks.gates[0].uniforms.wire).then(value=>{
      zone=value;loading=false;mark();
    }).catch(error=>{
      failed=true;loading=false;title();mark();
      console.error('Could not open Digital Haven',error);
    });
  }
  function wash(v){
    panel.style.setProperty('--tide',v.toFixed(3));
  }
  function reset(){
    enabled=false;inside=false;trip=guide=null;arrived='';notice=0;dt=0;
    delete page.dataset.realm;wash(0);title();
  }
  function depart(g){
    inside=false;
    delete page.dataset.realm;
    tide.depart(village,g);
    arrived=label(g.side)+' lock';notice=1.9;
    title();
  }
  function landing(){
    if(inside)depart(tide.mouths.find(g=>g.name===nearest()));
    reset();
  }
  function nearest(){
    return zone.pilot.p.y<55?'west':'east';
  }
  function crossing(g,direct=false){
    guide=null;
    if(failed){tide.depart(village,g);return}
    if(!inside)warm();
    trip={g,enter:!inside,swapped:false,age:direct?.194:0};
    title();
  }
  function approach(side,direct=false){
    const g=tide.mouths.find(g=>g.name===side)||tide.mouths[1];
    tide.approach(village,g);warm();
    if(direct)crossing(g,true);
  }
  function action(){
    if(trip||failed)return;
    if(inside){
      crossing(tide.mouths.find(g=>g.name===nearest()));
    }else if(guide){
      guide=null;
    }else{
      const g=tide.near(village.p.x);
      warm();guide={g,age:0,motion:tide.guide(village,g)};
    }
    title();mark();
  }
  function transfer(delta){
    trip.age+=delta;
    if(!trip.swapped){
      wash(ease(trip.age,0,.194));
      if(trip.age<.194||(!zone&&!failed))return;
      const {g}=trip;
      if(trip.enter&&!failed){
        const doorway=zone.pilot.gates.find(door=>door.name===g.name);
        const lateral=g.side*(g.y-village.p.y);
        // Both canals run in the same global direction when traversing
        // from one lock to the other. Keep the pilot's angle of approach.
        const relative=village.yaw-g.side*PI*.5;
        const aim=Math.atan2(sin(relative),cos(relative));
        zone.pilot.reset(doorway,lateral*(g.side<0?1:-1),village.p.z+.94,aim);
        inside=true;page.dataset.realm='haven';notice=2.3;title();
      }else depart(g);
      trip.swapped=true;trip.age=0;
    }else{
      wash(1-ease(trip.age,0,.354));
      if(trip.age>=.354)trip=null;
    }
  }
  function tick(delta,control){
    dt=delta;
    notice=max(0,notice-delta);
    if(trip){transfer(delta);return}
    if(inside){
      zone.pilot.advance(dt,control);
      if(zone.pilot.exit)crossing(tide.mouths.find(g=>g.name===zone.pilot.exit));
    }else{
      if(guide&&(control.lift||control.forward||control.strafe||control.turn)){
        guide=null;title();
      }
      if(guide){guide.age+=dt;guide.motion(guide.age)}
      else village.advance(dt,control);
      const gate=tide.crossing(village.p);
      if(gate)crossing(gate);
    }
  }
  function chapter(){
    if(failed)return 'Portal offline';
    if(trip&&!trip.swapped)return trip.enter?'Opening portal':'Returning';
    if(guide)return label(guide.g.side)+' approach';
    if(!inside){
      if(notice>0&&arrived)return arrived;
      if(tide.visibility(village.p)>.61)return label(tide.near(village.p.x).side)+' portal';
      return '';
    }
    const {pilot}=zone;
    if(notice>0)return 'Digital Haven';
    if(pilot.hit>=0&&pilot.time-pilot.hit<1.58){
      const n=pilot.stamps.size;
      return n===5?'Link complete':'Relay '+n+' / 5';
    }
    return pilot.edge?'Proximity hold':districtAt(pilot.p);
  }
  function focus(eye,aim,mode,zoom){
    if(inside)return;
    const {p,yaw}=village;
    const a=tide.visibility(p);
    if(a<=0)return;
    const s=sin(yaw),c=cos(yaw),g=tide.near(p.x);
    const d=g.side*(g.x-p.x);
    const chase=mode==='chase';
    // Pull the lens clear of the lift cables on turns. The overhead view
    // sits just beneath the timber while passing through a covered span.
    const side=(g.half-.72+Math.sign(c)*(p.y-g.y))/max(.01,Math.abs(c));
    const distance=s*g.side<-.24?max(.38,min(d-.165,2.718*zoom)):min(3.492,2.76*zoom);
    const length=min(distance,max(.51,side));
    if(mode==='map'){
      E.set(p.x-s*.46,p.y-c*.46,min(4.378,p.z+1.972));
      A.copy(p);
      eye.lerp(E,a);aim.lerp(A,a);
      return;
    }
    if(chase){
      E.set(p.x-s*length,p.y-c*length,min(4.217,p.z+.356*length));
      eye.lerp(E,a);
    }
    A.set(p.x+s*2.96,p.y+c*2.96,p.z+(chase?.292:.095));
    aim.lerp(A,a);
  }
  function draw(renderer,eye,target,view){
    if(!inside)return false;
    zone.draw(renderer,eye,target,view,dt);
    dt=0;return true;
  }
  // Keep the ferry's delivery shot whenever Moby is physically passing
  // through the mirror. Otherwise a pilot looking into a nearby lock sees
  // the same district, rings and moving traffic they are about to enter.
  for(const gate of locks.gates){
    gate.projectPilot=(renderer,eye,view,ship)=>{
      if(!enabled||!zone||inside||Math.abs(ship)<3.3||-eye.position.y>10.2||
         gate.side*village.p.x<8.53||Math.abs(village.p.y-gate.root.position.y)>3.7)return false;
      zone.portal(renderer,eye,view,gate.side,dt);
      dt=0;return true;
    };
  }
  function inspect(){
    return {realm:inside,portal:trip?.g.name??guide?.g.name??null,
      approach:!!guide,transit:!!trip,cityReady:!!zone,beacons:inside?zone.pilot.stamps.size:0};
  }
  return {tide,warm,action,reset,draw,tick,chapter,focus,landing,approach,inspect,
    get inside(){return inside},get current(){return inside?zone.pilot:village},
    get audio(){return inside?zone.sound:null},get moving(){return !!trip||!!guide}};
}
