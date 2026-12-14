// The harbor short uses a continuous section of the 48-second village.
// Times stay in the same coordinates as the browser and the Blender actions.
import {MathUtils} from 'three';
import {delivery} from './route.js';
import {whaleCamera} from './lock-camera.js';

export const boarding=20,berth=48;
const {lerp,smootherstep}=MathUtils;
export function nightFerry(t){
  const {x,y}=delivery(t);
  const tween=(a,b,start,end)=>{
    const u=smootherstep(t,start,end);
    return a.map((v,i)=>lerp(v,b[i],u));
  };
  let camera;
  if(t<23.983){
    // Meet the carp and then pull through the doorway into the village.
    camera=tween([16.45,-7.979,1.807,2.59,-85.13,5.882],
                 [16.45,-7.979,1.921,8.184,-98.31,6.915],21.16,24.46);
  }else if(t<26.814){
    camera=tween([-9.28,-5.938,2.18,7.347,12.7,26.53],
                 [-8.209,-6.191,2.261,5.683,-18.182,23.43],23.28,27.71);
  }else if(t<31.262){
    // Follow the last sling down and leave the post office behind.
    camera=tween([x-.15,y+.289,1.95,7.935,-18.537,22.863],
                 [x-.07,y,1.497,6.873,27.588,8.809],26.184,31.351);
  }else if(t<34.641){
    camera=tween([x+.32,y-.033,1.336,7.794,13.82,15.591],
                 [x-.138,y+.217,1.564,9.677,-29.42,30.215],30.843,35.411);
  }else if(t<41.683){
    // Chase the stern through the threshold. The final ease lets the
    // viewer see the delivery without a cut at the hidden swimmer reset.
    camera=tween([16.45,-7.979,1.906,13.743,-84.277,9.345],
                 [16.45,-7.979,1.894,2.415,-90.691,4.614],34.36,41.77);
  }else{
    const returning=[-16.984,-7.979,1.737,7.402,86.899,6.83];
    camera=tween(returning,whaleCamera(t,16/9),41.563,43.081);
    // Follow Moby as he turns out toward the dock. Lead him by a little
    // on the way out so the smile stays in shot past the stonework.
    if(t>=42.292&&t<45.533){
      const lead=[x+.27,y+.033,1.361,8.454,56.673,11.544];
      camera=tween(camera,lead,42.292,43.894);
      camera=tween(camera,whaleCamera(t,16/9),43.894,45.533);
    }
  }
  const evening=.324+.412*smootherstep(t,27,40)-.313*smootherstep(t,42.91,48);
  return [t,evening,camera];
}
