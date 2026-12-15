// The two canal passes live on an independent 37 second clock. Play the
// falls and catches at 60 fps and pick up speed only on the high turns.
// The viewer, moving camera and positional audio share this sample time.
export const impacts=[7.8,30.8];
export const balloonPeriod=37;
export function balloonTime(t){
  const s=t-balloonPeriod*Math.floor(t/balloonPeriod);
  const ramp=(a,b)=>{
    const x=Math.max(0,Math.min(1,(s-a)/(b-a)));
    return x*x*(3-2*x);
  };
  return (s+37+6*ramp(3.5,10)+5*ramp(15.5,22))%48;
}

export function balloonTrack([role,part]=[]){
  return role==='courier'&&part===2||
    role==='jumbo'&&part!=='maestro'&&part!=='conduct'||
    role==='silk'&&['fan','line','envelope','echo','spray'].includes(part);
}
