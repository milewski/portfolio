// Extra Blender actions visible in the village films. Sample the exported
// actors on the same clocks as main.js instead of retracing their paths.
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ShaderMaterial} from 'three';
import {promenade} from './promenade.js';
import {workshop} from './toys-workshop.js';

export async function foleySet(world,nodes,objects){
  const loader=new GLTFLoader();
  function asset(name){
    const bytes=readFileSync(new URL('../'+name+'.glb',import.meta.url));
    return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  }
  const [bridge,shop]=await Promise.all([asset('promenade'),asset('print-shop')]);
  const rigs=objects.map((node,j)=>({node,o:nodes[j],q:node.quaternion.clone(),p:node.position.clone()}));
  const set={world,names:[''],paint:new ShaderMaterial(),rigs};
  const line=promenade(bridge,set),printer=workshop(shop,set);
  const village={};
  return (t,boat,mode='')=>{
    line.tick(t,-1,16/9,boat);
    printer.ambient(t,true);
    const radio=printer.radio??village;
    radio.mode=mode;radio.riders=line.riders;
    return radio;
  };
}
