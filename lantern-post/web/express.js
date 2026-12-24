// These parts share physical contact points. Warp the time of the entire
// delivery, including the print nozzle, right up to the launch pad.
const assembly=new Set(['courier','ride','jumbo','march','silk','trot','saddle','lookAcross','ears','sniff','rider','trunk','conduct','wheels',
  'suspension','mailDirection','queueFlag','fork','quad','gantry','bed','tool','spool','postal']);
const attention=new Set(['courier','saddle','lookAcross','sniff','trunk','conduct','suspension','queueFlag']);
export const isExpress=role=>assembly.has(role);
// Mona leans with the saddle. Composer reacts at the neck so his hands
// stay clear of the elephant's ears and the brass catch while in transit.
export const flinches=([role,part])=>attention.has(role)||
  (role==='rider'&&part===.4)||(role==='march'&&part==='ear')||
  (role==='jumbo'&&['ear','worry','pupil','maestro'].includes(part))||
  (role==='postal'&&part==='head');
export const shelterIn=3.2,shelterOut=37.48;
export const atShelter=time=>time>=shelterIn&&time<shelterOut;
// During the power cut the held print stays on the bed. Power is restored
// just before the editor cuts back to its green check marks.
export const outage=t=>1.647+Math.min(1.44,Math.max(t,0))+.131*Math.max(0,t-20.46);
