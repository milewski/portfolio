// One contact sheet for Blender, the LCD and positional audio. Each
// bar lasts 2 s. Both hands alternate but the accents change mid-word.
// Offsets are expressed in the village action's native 60 Hz frames.
const offsets=[
  [0,-1,-2,1,0,-2,-3,-1,2,1,0,2],
  [0,1,3,2,1,-1,-2,0,-1,-2,1,2],
  [0,-2,0,-1,-2,0,3,1,0,-1,-2,1],
  [0,2,1,0,-2,-3,0,-1,-2,1,3,2],
  [0,-1,0,2,1,-1,-3,-2,0,2,1,-1]
];
// Each string is the route of a hand, read from the typist's side.
// Columns are numbered outwards, including the inside row of modifiers.
const left=['SDFGRE','RTFVDR','EWSDCR','DEFGTR','TDSFEW','CVDEFR',
            'FGDESA','SDETVB','VFRGDE','WASDER','ERFTFG','DSWREF'];
const right=['JKLIUO','MINUJK','YHUIOL','KJMNIJ','OILKJU','NMJHUI',
             'UIOPLK','LJHYHN','KJM,IL','YUIOPL','L;KJIU','MHJNIU'];
const rows=[['_54321_','_TREWQ_','_GFDSA_','_BVCXZ_'],
            ['_67890_','_YUIOP_','_HJKL;_','_NM,./_']];
export const backspace=6;
export const strokes=288;
export const chart=Array.from({length:strokes},(_,serial)=>{
  const hand=serial%2,bar=Math.floor(serial/12),j=serial%12;
  const pattern=(bar*(hand?7:5)+(bar>=12?hand?5:7:0))%12;
  const letter=(hand?right:left)[pattern][Math.floor(j/2)];
  const key=rows[hand].join('').indexOf(letter);
  if(key<0)throw Error('Missing key '+letter);
  const frame=serial*10+offsets[(bar*3+Math.floor(bar/5))%offsets.length][j];
  return {serial,frame,when:frame/60,side:hand?1:-1,key,letter};
});
export function strike(t){
  const frame=(t-48*Math.floor(t/48))*60+1e-7;
  // The rubato never shifts a contact more than three frames off the grid.
  const i=Math.min(strokes-1,Math.floor(frame*.1));
  if(chart[i].frame>frame)return chart[i-1];
  return i+1<strokes&&chart[i+1].frame<=frame?chart[i+1]:chart[i];
}
