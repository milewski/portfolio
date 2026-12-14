// Keep character poses independent from the water particles and the renderer.
// The same performance can then be sampled for motion and clearance tests.
import {sin,cos,gate,mix,bell,abs} from './incident-score.js';

export function skipper(world,rigs){
  const byRole=role=>rigs.filter(r=>r.o.anim[0]===role);
  const find=n=>world.getObjectByName(n);
  const eyes=byRole('whaleBlink'),lids=byRole('whaleLid'),pupils=byRole('watch'),fins=byRole('swimFin');
  const pilot=find('Traefik • line up'),face=find('Traefik • watch the load');
  const brow=byRole('blink').filter(({o})=>o.name==='Traefik • eyelids');
  const signal=byRole('baton'),tail=find('Moby • flukes');
  const sloth=find('Sloth / head');
  const crew=['Android / head','Go • following the current','Owl / head'].map(find);
  const ears=byRole('march').filter(r=>r.o.anim[1]==='ear');
  const salute=find('Gramophone • horn');
  return function castAway(c,b){
    const {fright,gasp,worry,sink}=c;
    // Let the pilot see the first grab, signal the swimmer, then look back
    // just as the second parcel passes overhead.
    const t=c.t<10.08?c.t-2.876:c.t<12.332?7.204+(c.t-10.08)*.778:8.957+(c.t-12.332)*1.11;
    const wind=gate(t,6.377,7.09,8.905,9.799);
    const watch=gate(t,5.72,6.701,9.529,10.617)+.58*gate(t,11.653,12.046,13.941,14.732);
    const run=gate(t,9.044,9.623,15.757,16.309);
    const shake=bell(t,7.226,.169),leap=bell(t,6.957,.146);
    const spot=gate(t,6.53,6.95,9.362,9.964)+.71*gate(t,11.713,11.968,13.287,14.063);
    const shiver=gate(t,7.143,7.531,8.918,9.146);
    // Both eyes stay on the creature until the first sprint. A second glance
    // over the shoulder coincides with the reach of the upper pair of arms.
    for(const {node} of eyes)node.scale.z=mix(node.scale.z,1.163-.093*sin(t*11.743),gasp);
    for(const {node,o} of lids)node.position.y-=o.anim[1]*.134*gasp;
    for(const {node,o} of pupils){
      const s=o.anim[1];node.rotateZ(s*(.649*spot-.271*run));
      node.position.x+=s*(.061*spot-.029*run);
      node.position.z+=.047*gasp+.014*sin(t*17.519)*shiver;
      node.scale.setScalar(1-.337*gasp);
    }
    for(const {node,o} of fins){
      const dir=o.anim[1];
      node.rotateX(dir*(.336*shiver+.192*sin(t*14.647)*run));
      node.rotateY(-.277*sink+run*.216*sin(14.663*t+dir*.25));
      node.rotateZ(-.18*dir*shiver);
    }
    for(let j=0;j<4;j++){
      const q=t*9.64-1.38*j;
      tail.weights[j]=mix(tail.weights[j],.191+.17*cos(q),run*.432);
    }
    // The pilot stays planted on the step. Only the torso and head bounce.
    pilot.position.z+=leap*.124+.027*run*abs(sin(t*15.347));
    pilot.rotateZ(-.221*watch);
    pilot.rotateY(.121*shake-.138*run+.073*fright*sin(t*16.159));
    face.rotateZ(-.647*watch+.061*cos(39.317*t)*fright);
    face.rotateX(-.036*wind+.058*sin(t*26)*worry);
    face.position.z+=.041*worry;
    for(const {node} of brow)node.scale.z=mix(node.scale.z,1.103-.786*bell(t,7.618,.064),worry);
    for(const {node,o,p} of signal){
      const side=o.anim[1],panic=sin(t*16.263+side*1.577);
      node.position.z+=.14*wind+.054*run*(1+panic);
      node.position.x=p.x*(1-.122*worry);
      const out=side===1?.82:.47;
      node.rotateZ(side*.373*worry);
      node.rotateX(.148*wind+.221*panic*run);
      node.rotateY(side*(out*1.197*wind+.271*panic*run));
    }
    sloth.rotateZ(1.152*gate(t,5.961,6.712,12.415,13.09));
    const startled=gate(t,10.836,11.549,16.619,17.644);
    for(const {node,o} of ears)node.rotateZ(-o.anim[2]*startled*(.127+.065*sin(t*21.936)));
    salute.rotateY(-startled*(.072+.051*sin(13.731*t)));
    crew.forEach((head,i)=>{
      const y=gate(t,9.346+i*.51,10.217+i*.492,15.038+i*.636,16.21+i*.61);
      head.rotateZ((-.474+.21*sin(t*5.829+i))*y);head.rotateX(.436*y);
    });
  }
}
