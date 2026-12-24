// The moving sound sources come from the animated Blender pivots in the
// harbour. Their coordinates live in a separate world from the village
// wall tests, so pan in the listener's basis and filter by distance here.
import {levelAt} from './spatial.js';
const names={relay:'havenRelay',train:'havenTram',ray:'havenWing'};
const tune=[62,69,76,78,81,85,78,74,64,71,78,81,85,88,78,71];
export function realmSound(bus,{mic,toward,up},state,jump,sources,arrival=jump){
  const {time,emitters}=state;
  const air=Math.max(0,Math.min(1,mic.z/25)),pulse=.91+.09*Math.sin(time*.524);
  bus.loop('canalL','water',.126*(1-air),-.69,.712,6140,'havenL');
  bus.loop('canalR','water',.121*(1-air),.71,.769,6820,'havenR');
  bus.loop('wind','nature',.075+.117*air,.063,.61+.16*air,6340,'havenWind');
  const beat=Math.floor(time*4/3);
  if(arrival){
    bus.hit('wake','water',.175,0,1.58);
    bus.hit('sync','air',.106,.085,.787);
    bus.hit('glass','nature',.096,-.12,.667);
  }
  for(const src of emitters){
    const x=src.x-mic.x,y=src.y-mic.y,z=src.z-mic.z,d=Math.max(.1,Math.hypot(x,y,z));
    const pan=(x*(toward.y*up.z-toward.z*up.y)+y*(toward.z*up.x-toward.x*up.z)
      +z*(toward.x*up.y-toward.y*up.x))/d;
    const behind=(x*toward.x+y*toward.y+z*toward.z)/d<0;
    // Reuse one moving source across the tram's two layers. Capture
    // distance again each frame so a ringing relay follows the listener.
    const id=names[src.id]??src.id,from=sources?id:undefined;
    const site=(sources??state)[id]??={visible:true,wall:0};
    site.point=src;site.distance=d;site.weight=behind?.74:1;site.pan=pan;
    const radius=src.reach/.858,vol=levelAt(site,1,radius),filter=1700+10800*vol;
    site.cut=filter;
    if(src.id==='relay'){
      bus.loop('cooling','nature',.185*vol*pulse,pan,.556,filter,'havenRelay',from);
      if(!jump&&beat===state.beat+1)bus.hit('glass','nature',.079*vol,pan,2**((tune[beat%16]-88)/12),filter,from,.079,radius);
    }else if(src.id==='train'){
      bus.loop('drive','work',.167*vol,pan,.58+.27*vol,filter,'havenTram',from);
      bus.loop('cable','air',.183*vol,pan,1.15+.19*vol,filter,'havenRail',from);
    }else if(src.id==='ray'){
      bus.loop('spray','nature',.166*vol,pan,.549,filter,'havenWing',from);
    }else{
      bus.loop('dockwash0','water',.211*vol,pan,.728,filter,src.id,from);
    }
  }
  if(!jump&&state.pass>state.lastPass){
    bus.hit('glass','nature',.116,.09,2**((tune[(state.pass*3)%16]-81)/12));
    bus.hit('peep','air',.071,-.09,1.124);
  }
  state.lastPass=state.pass;
  state.beat=beat;
}
