// Frames on the editable 60 Hz desk action. Every continuous Backspace
// roll starts halfway through the lift and loops after six actual taps.
// The repair flourish is cut after the required number of characters.
export const rate=60;
export const correction=[{side:-1,key:17},{side:1,key:16},{side:-1,key:9},{side:1,key:17}];
export const firstFix=13,fixInterval=9;
export const takes=[];
let frame=0;
function take(name,kind,mood,duration){
  const cue={name,kind,mood,offset:frame,duration};
  frame+=duration+1;
  takes.push(cue);
  return cue;
}
take('Regular shift','type',0,282);
export const score=[null];
for(const mood of [1,2,3]){
  const beat=[0,12,10,8][mood];
  score.push({beat,
    look:take(['','Come again?','Off the keys','Seriously?!'][mood],'look',mood,[0,40,71,91][mood]),
    erase:take('Backspace '+mood,'erase',mood,6*beat),
    repair:take('Rewrite '+mood,'repair',mood,52)});
}
export const length=frame-1;
