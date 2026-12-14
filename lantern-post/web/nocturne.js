// "Tailwind", a little 6/8 air on a stopped wooden pipe organ.
// All times are in seconds on the street clock. One score opens the
// physical pallet valves in Blender and triggers the spatial samples.
const measures=[
  [50, [0,69],[3,74],[5,76]],
  [55, [0,78],[2,81],[3,83]],
  [54, [0,81],[3,78],[4,76],[5,74]],
  [57, [0,76],[2,74],[3,73]],
  [50, [0,74],[1,76],[2,78],[3,81],[5,83]],
  [55, [0,86],[3,83],[4,81],[5,78]],
  [59, [0,76],[3,73],[5,71]],
  [54, [0,69],[3,66],[4,65],[5,66]],
  [55, [0,71],[1,74],[2,78],[3,83],[5,81]],
  [52, [0,79],[3,76],[4,74],[5,73]],
  [57, [0,76],[2,78],[3,81],[5,76]],
  [50, [0,74],[3,69],[4,73],[5,74]],
];
const valves=[50,52,54,55,57,59,65,66,69,71,73,74,76,78,79,81,83,86];
export const notes=[];
function strike(time,n,sample,level){
  const tone=sample==='bourdon'?57:sample==='piccolo'?81:74;
  const rate=2**((n-tone)/12);
  const pallet=valves.indexOf(n);
  const key=pallet<6?pallet%3:3+Math.floor((pallet-6)*.58);
  notes.push({time,sample,level,rate,key});
}
measures.forEach(([bass,...phrase],i)=>{
  const beat=23.147+i;
  strike(beat,bass,'bourdon',i===7?.057:.079);
  for(const [j,[at,n]] of phrase.entries()){
    const held=(phrase[j+1]?.[0]??6)-at>=2;
    strike(beat+at/6+(j===0?.012:0),n,held?'flute':'piccolo',(at===0?.104:at===3?.084:.067)*(i===7?.76:1));
  }
});
strike(35.148,50,'bourdon',.089);
strike(35.167,74,'flute',.093);
strike(35.213,81,'piccolo',.065);
const byPipe=Array.from({length:10},(_,i)=>notes.filter(note=>note.key===i));
export function valve(i,time){
  let height=0;
  for(const item of byPipe[i]){
    const dt=time-item.time;
    if(dt<-.108||dt>.401)continue;
    const fall=item.sample==='piccolo'?.151:.291;
    const q=Math.max(0,Math.min(1,(dt+.095)/.072,(fall-dt)/(.872*fall)));
    height=Math.max(height,q*q*(3-2*q));
  }
  return height;
}
