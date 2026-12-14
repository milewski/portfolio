export const levelAt=(s,v,r)=>s.visible?v*s.weight/(1+(s.distance/(.858*r))**2.327):0;

// One spatializer per active emitter, shared by all its layers. Looping
// sources and long decays keep following the listener after the attack.
export function soundstage(ctx,stems){
  const listener=ctx.listener;
  const supported=!!(ctx.createPanner&&listener?.positionX&&listener.forwardX&&listener.upX);
  const budget=(navigator.hardwareConcurrency||4)<=4?7:14;
  const groups=new Map(),beds=[],hits=[];
  const bedCount=Math.ceil(budget*.54);
  const blend=.074;
  let requested=true,positions,head,at=0;
  function axis(obj,prefix){
    const nodes=['X','Y','Z'].map(s=>obj[prefix+s]);
    const last=[NaN,NaN,NaN];
    return function point(v,instant=false){
      const raw=[v.x,v.y,v.z];
      for(let i=0;i<3;i++){
        if(Math.abs(last[i]-raw[i])<.0006)continue;
        const t=nodes[i];
        if(instant||!Number.isFinite(last[i]))t.setValueAtTime(raw[i],at);
        else t.setTargetAtTime(raw[i],at,.013);
        last[i]=raw[i];
      }
    };
  }
  const origin=supported&&axis(listener,'position'),front=supported&&axis(listener,'forward'),up=supported&&axis(listener,'up');
  function listen(time,pose,sources){
    if(!supported)return;
    at=time;head=pose;positions=sources;
    origin(head.mic);front(head.toward);up(head.up);
  }
  // Keep continuous water and engines in separate slots from the short
  // contacts. A hoof strike should never change the timbre of the waterfall.
  function output(group,hrtf,fadeIn){
    const node=ctx.createPanner(),gain=ctx.createGain();
    node.panningModel=hrtf?'HRTF':'equalpower';
    // Distance and wall filtering have already been applied by the mixer.
    node.distanceModel='inverse';node.refDistance=1;node.rolloffFactor=0;
    node.channelCount=1;node.channelCountMode='explicit';
    const point=axis(node,'position');
    point(group.site.point,true);
    if(fadeIn){
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(1,at+blend);
    }
    group.node.connect(node).connect(gain).connect(stems[group.key]);
    return {node,gain,point,hrtf};
  }
  function dispose(group,path){
    if(!path)return;
    group.node.disconnect(path.node);path.node.disconnect();path.gain.disconnect();
  }
  function acquire(name,key,loop){
    if(!supported||!name||!positions)return null;
    const source=positions[name]?.impact??positions[name];
    if(!source)throw Error('Unknown audio emitter '+name);
    const fixed=!loop&&source.contact===key;
    // A splash belongs to the water, even as the fish arcs into the air.
    // Hits in the same instant share one spatializer. A second footfall can
    // start while the first still rings at a different point on the deck.
    const base=key+'/'+name;
    let id=base,route=groups.get(id),n=0;
    while(fixed&&route?.voices&&route.site.point.distanceToSquared(source.point)>.0001){
      id=base+'/'+(++n);route=groups.get(id);
    }
    if(!route){
      const site=fixed?{point:source.point.clone(),visible:true}:source;
      route={name,key,site,fixed,node:ctx.createGain(),path:null,tail:null,end:0,
        voices:0,loops:0,priority:0,until:0};
      groups.set(id,route);
    }
    if(fixed&&!route.voices){
      const {site}=route;
      site.point.copy(source.point);head.measure(site);
      route.path?.point(site.point,true);route.tail?.point(site.point,true);
    }
    route.voices++;
    if(loop)route.loops++;
    return route;
  }
  function release(route,loop){
    if(!route)return;
    route.voices--;
    if(loop)route.loops--;
    if(!route.voices)route.until=ctx.currentTime+.49;
  }
  function assign(list,count){
    // A transition already in progress owns its destination slot. Reserve
    // that slot before the next contact, even if its distance rank changed.
    for(const g of list)if(g.tail&&g.path.hrtf)count--;
    list.sort((a,b)=>a.priority-b.priority);
    for(const g of list){
      if(g.tail)continue;
      const use=requested&&count>0&&g.priority<12.8;
      if(use)count--;
      if(g.path?.hrtf===use)continue;
      // Never switch the panning algorithm on an audible signal. The two
      // outputs share a single source clock during a short transition.
      if(g.path){
        g.tail=g.path;g.end=at+blend;
        g.tail.gain.gain.setValueAtTime(1,at);
        g.tail.gain.gain.linearRampToValueAtTime(0,g.end);
      }
      g.path=output(g,use,!!g.tail);
    }
  }
  function finish(){
    if(!supported||!positions)return;
    beds.length=hits.length=0;
    for(const [id,g] of groups){
      if(g.tail&&at>=g.end){dispose(g,g.tail);g.tail=null}
      if(!g.voices){
        if(g.until<at){dispose(g,g.path);groups.delete(id)}
        continue;
      }
      const s=g.site;
      if(g.fixed)head.measure(s);
      g.path?.point(s.point);g.tail?.point(s.point);
      const hold=g.path?.hrtf?(g.loops ? .74 : .38):1;
      g.priority=(s.distance+.162)*(1+.87*s.wall)*hold;
      (g.loops?beds:hits).push(g);
    }
    assign(beds,bedCount);
    assign(hits,budget-bedCount);
  }
  function inspect(){
    return {supported,headphones:requested&&supported,budget,
      listener:head&&{mic:head.mic.toArray(),forward:head.toward.toArray(),up:head.up.toArray(),range:head.range},
      emitters:[...groups.values()].filter(g=>g.voices).map(g=>({
        at:g.name,bus:g.key,voices:g.voices,model:g.path?.node.panningModel,transition:!!g.tail,
        xyz:g.site.point.toArray(),pan:g.site.pan,distance:g.site.distance,wall:g.site.wall,cut:g.site.cut
      }))};
  }
  return {supported,listen,acquire,release,finish,inspect,headphones:v=>{requested=v}};
}
