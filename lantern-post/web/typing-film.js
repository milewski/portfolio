// Hands Off! A repeatable visit to the real keyboard. The input track
// only names visitor keys. Acting, correction and resumption belong to
// the same controller used by mouse, touch and physical keystrokes.
export const seconds=12;
export const taps=new Map([[92,'?'],[211,'u'],[231,'n'],[249,'s'],[278,'l'],
  [296,'o'],[316,'t'],[332,'h'],[344,'!'],[368,'!'],[379,'!']]);
export function handsOff(t){
  const f=Math.round(t*60);
  const drift=(a,b,start,end)=>{
    const u=Math.max(0,Math.min(1,(f-start)/(end-start))),s=u*u*(3-2*u);
    return a.map((x,i)=>x+(b[i]-x)*s);
  };
  let shot;
  if(f<80){
    shot=drift([-10.16,-4.17,1.91,1.94,186,89.2],[-10.156,-4.237,1.936,1.777,178,86],-18,103);
  }else if(f<199){
    shot=drift([-10.419,-4.046,2.41,3.778,20,18.4],[-10.352,-4.049,2.447,3.411,23.3,16.7],67,224);
  }else if(f<366){
    shot=drift([-10.215,-3.815,2.741,3.221,21.7,12.8],[-10.219,-3.858,2.798,3.064,24.2,12.5],183,389);
  }else if(f<527){
    shot=drift([-11.284,-4.249,2.369,2.966,81.4,14.46],[-11.004,-4.217,2.37,3.228,73.5,19.1],342,543);
  }else if(f<616){
    shot=drift([-10.164,-4.283,1.99,1.891,36,33],[-10.145,-4.258,2.014,2.073,24.7,28],513,621);
  }else{
    shot=drift([-10.342,-4.016,2.431,3.716,19,18.4],[-10.428,-4.103,2.441,4.152,25.5,23],597,717);
  }
  return [t,.244,shot,-1,-1,-1,taps.get(f)??''];
}
