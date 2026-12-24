// Three Blender tentacles lift the actual waiting parcels. The remaining
// five brace against the current, then kick back in a travelling wave.
import {gate,ease,step,cos,sin,bell} from './incident-score.js';
import {handWeights} from './toss.js';

export function inkPose(rigs){
  return ({t,roar,surge,emerged,lunge,stop,anchored})=>{
    const blink=bell(t,6.111,.072)+bell(t,10.699,.051)+bell(t,14.345,.078)+bell(t,18.836,.075);
    const peek=gate(t,6.1,6.611,8.935,9.64);
    const attack=gate(t,10.359,11.222,12.638,13.491);
    const blinkBack=gate(t,17.372,18.111,18.749,19.72);
    const snap=bell(t,11.355,.192)+bell(t,11.91,.161)+bell(t,12.409,.164);
    for(const {node,o,p,q} of rigs){
      const [role,a]=o.anim;
      node.position.copy(p);node.quaternion.copy(q);node.scale.setScalar(1);
      if(role==='ink'){
        node.rotation.z=(1-anchored)*(.058+.12*surge+.063*sin(t*3.98)+.069*stop);
        node.rotation.x=(1-anchored)*(.033*sin(t*4.33)+.043*surge-.048*roar);
        node.rotation.y=(1-anchored)*(-.027*sin(t*3.74)+.056*lunge-.121*stop);
      }else if(role==='mantle'){
        const d=.018*sin(t*5.227)+.033*roar-.028*snap;
        node.scale.set(1-d*.482,1-d*.354,1+d);
        node.rotation.z=.156+.198*peek+.038*surge+.043*sin(t*4.096)+.138*blinkBack;
        node.rotation.x=-.241+.041*sin(t*4.748)+.051*peek+.064*stop-.038*attack+.114*surge;
        node.rotation.y=.071*sin(t*2.741)+.116*snap-.062*attack+.143*lunge-.098*stop;
      }else if(role==='glower'){
        node.scale.z=1-.933*blink;
        node.position.y-=.051*blink;
      }else if(role==='focus'){
        node.position.x+=.023*peek+.031*surge+.013*attack;
        node.position.y-=.012;
        node.position.z+=.008*sin(t*4.145)-.014*peek+.015*blinkBack;
      }else if(role==='brow'){
        node.position.z+=.005*sin(t*6.739+a*.524)+.02*blink;
        node.rotateY(-a*(.022*roar+.012*cos(t*5.135)));
      }else if(role==='roar'){
        node.scale.z=.89+.074*sin(t*6.174)+.182*roar-.161*peek-.111*stop;
        node.position.y-=.047+.063*Math.abs(1-node.scale.z);
      }else if(role==='curl'){
        const phase=t*(3.817+.104*a)+a*1.724;
        const w=node.weights;
        const free=a<3?1-handWeights(t,a,w):1;
        const trail=.49*(1-emerged)+(.366+.222*sin(phase+.36))*surge;
        const tide=.5+.426*sin(phase)+.069*cos(t*4.429+a);
        w[2]=trail*free;
        w[0]=(free-w[2])*(1-tide)*.918;
        w[1]=(free-w[2])*tide*.954;
        node.rotation.x=free*(.053*cos(phase)+.071*surge);
        node.rotation.y=free*(.077*sin(phase*1.013)+.068*roar+.054*stop);
        node.rotation.z=free*(.064*cos(phase+.573)+.043*surge);
      }
    }
  };
}
