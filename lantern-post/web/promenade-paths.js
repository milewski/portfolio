// Shared by Blender's bridge drawing and the two ground controllers. The
// rectangle for the apron overlaps the village at each drop kerb so a wheel
// never sees a dry gap, even with its clearance radius applied.
export const promenadePlan = {
  "waterfront": -15.623, "elevation": 1.627, "halfWidth": 1.625,
  "extent": 14.61, "market": 9.28, "canopy": 13.29, "terrace": -18.12,
  "foot": -10.54, "crest": 1.762, "halfPassage": 0.868,
  "west": [-13.76, -6.44, 1.051], "east": [10.54, -6.236, 1.045],
  "lane": 10.54, "beacon": [-18.942, 0.796, 0.918],
  "liftWindows": [[40.58, 42.5, 45.02, 46.79], [33.51, 35.27, 37.69, 39.45]]
};
const p=promenadePlan, N=p.waterfront+p.halfWidth, S=p.waterfront-p.halfWidth;
const ramps=[p.west,p.east], lifts=[0,0];
const mix=(a,b,s)=>a+(b-a)*Math.min(1,Math.max(0,s));

export function setCrossingLift(which,metres){ lifts[which]=metres }

// Z at the soles (or the car's contact patch). Callers compare heights at
// the current and next position on the *same* tick before stepping on/off.
export function promenadeHeight(x,y,radius=0){
  const a=Math.abs(x), r=radius;
  // The return door of the printed RC car occupies the tea bar alcove.
  if(x>11.08-r&&x<12.08+r&&y< -17.19+r)return null;
  if(a<=p.canopy-.12-r){
    if(y<=N-.086-r && y>=S+.091+r)return p.elevation;
    if(a>=p.market+.076+r && y>=p.terrace+.108+r && y<=N-.1-r)return p.elevation;
  }
  const [end,z,span]=p.beacon;
  if(a<=span-.072-r && y>=end-.072-r && y<=S+.108+r)
    return mix(p.elevation,z,(S-y)/(S-end));
  // A little strip of the existing Signal station dock. Don't route through
  // the desk legs, its mooring posts or the badger's stack of parcels.
  if(y<=end-.045-r && y>=-20.13+r && x>=-1.945+r && x<=1.99-r){
    if(y>-19.24-r && Math.abs(a-1.254)<.135+r)return null;
    return z;
  }
  // Flare into the portal beneath the airmail hangar.
  if(x< -13 && y> -4.69-r && y<=-4.456 && Math.abs(x+14.209+.122785*(y+3.534))>.682-r)return null;
  if(x>=-15.952+r && x<=-13.147-r && y>=p.west[1]+.068+r && y<=-4.456)return p.west[2];
  if(y<N-.11-r || y>-5.831)return null;
  const side=x<0?0:1, [mx,lip,quay]=ramps[side];
  if(y>lip+.097+r)return null;
  if(y>p.foot){
    const cx=mix(mx,Math.sign(mx)*p.lane,(lip-y)/(lip-p.foot));
    if(Math.abs(x-cx)>p.halfPassage-.066-r*(side?1:1.275))return null;
    if(y>=lip)return quay;
    return mix(quay,p.crest,(lip-y)/(lip-p.foot))+lifts[side];
  }
  const handoff=Math.sign(mx)*p.lane;
  if(Math.abs(x-handoff)<=p.halfPassage-.073-r)
    return mix(p.crest,p.elevation,(p.foot-y)/(p.foot-N));
  return null;
}
