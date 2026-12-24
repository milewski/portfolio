// Shared walk / drive map. Coordinates are Blender metres, +Z up. The
// crossing decks use the same elevations as the couriers in lanes.js.
// Intersections overlap by a full turning radius at both ends so the
// controller can move diagonally across tile, wood and lift boundaries.
import {height,quay} from './lanes.js';
import {promenadeHeight} from './promenade-paths.js';

// [west, east, south, north]. Clear of eaves, shop fronts and workshop
// tables at head height. Barrier posts are excluded separately below.
const yards=[
  // East maker wharf, side alleys and the clockmaker’s back street.
  [9.04,15.34,-6.25,-4.16],
  [13.35,15.36,-5.48,3.58],
  [13.19,15.02,2.11,4.11],
  [5.08,14.62,3.34,5.56],
  [4.72,7.31,2.192,5.01],
  [4.89,6.669,-.309,4.19],
  [4.754,5.814,-2.994,1.095],
  [3.76,5.592,-2.202,-.311],
  // West lock, dispatch room and the landing at the electronics desk.
  [-15.31,-13.147,-4.93,4.63],
  [-14.937,-6.103,2.576,5.32],
  [-13.21,-6.563,3.431,5.721],
  [-7.132,-3.411,3.231,5.163],
  [-6.681,-4.838,-.941,4.653],
  [-6.343,-4.707,-3.839,1.313],
  [-6.455,-5.237,-4.425,-2.034],
  // Flare the upper entrances so that turning on the ramps is possible.
  [3.389,6.164,3.494,5.613],
  [-6.239,-3.327,3.552,5.57],
];
const bollards=[
  [9.414,-5.771,.345],[11.937,-6.153,.119],[13.228,-6.153,.119],[15.22,-6.153,.119],
  [-7.269,-2.49,.278],[-4.205,-.578,.26],[-4.424,-1.472,.414],[-4.427,-2.789,.194],
  [4.493,-2.092,.348],[-3.731,3.438,.175],[5.312,5.597,.366],[-5.328,5.594,.367],
];

export function streetHeight(x,y,radius=0){
  const r=Math.max(0,radius);
  // Mini Me can sit here by switching to the seat action, but the
  // controller should never walk or drive through the bench itself.
  if(Math.abs(x+11.58)<.58+r&&Math.abs(y+17.61)<.245+r)return null;
  const promenade=promenadeHeight(x,y,r);
  if(promenade!==null)return promenade;
  const a=Math.abs(x);
  // The vermilion bridge's handrail starts just south of y=0. Avoid
  // dropping to quay level near it when the road still has a steep camber.
  if(a<5.694&&y>.022+r&&y<2.771-r)return height(x,1.39);
  if(a<4.341&&y>4.099+r&&y<5.656-r)return height(x,4.881);
  // Keep the upper corner clear of the cottage stoop and the angled
  // east lock wall. The bridge returns in front of the lane at both ends.
  if(x>13.725-r&&y>4.347-r||x>14.953-r&&y>2.801-r)return null;
  if(a>4.624-r&&a<5.498+r&&(Math.abs(y+.107)<.185+r||Math.abs(y-2.889)<.178+r))return null;
  if(a<3.25||a>15.5||y>5.75||y< -6.27)return null;
  for(let i=0;i<bollards.length;i++){
    const [bx,by,wall]=bollards[i];
    if((x-bx)**2+(y-by)**2<(wall+r)**2)return null;
  }
  // The ground-floor arch of the airmail depot is angled seven degrees.
  if(x< -13&&y> -4.695-r&&y< -2.343+r&&Math.abs(x+14.209+.122785*(y+3.534))>.682-r)return null;
  for(let i=0;i<yards.length;i++){
    const [left,right,south,north]=yards[i];
    if(x<left+r||x>right-r||y<south+r||y>north-r)continue;
    if(y < -4.104&&x>9)return 1.045;
    if(a<5.703&&y>0&&y<2.85)return height(x,1.39);
    return quay;
  }
  return null;
}
