// Use the physical lock as an off-axis near plane. Local +Y points into
// the second world, local +X runs along the threshold, Z is up.
import {Vector4} from 'three';

export function windowFrustum(camera,visitor,crop){
  const d=-visitor.y;
  const left=crop.x-visitor.x,bottom=crop.y-visitor.z;
  camera.position.copy(visitor);
  camera.near=d;
  camera.far=d+236;
  camera.projectionMatrix.makePerspective(left,left+crop.z,bottom+crop.w,bottom,d,camera.far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
}

// Sutherland–Hodgman in the plane of the door. Clip the window together
// with its mirror image. Unlike projecting the four corners, this also
// works when zoomed in far enough that all four are behind the camera.
const a=new Float64Array(24),b=new Float64Array(24);
export function visibleWindow(frustum,side,x,y,extent,crop=new Vector4()){
  const w=extent.x*.5,h=extent.y;
  let src=a,dest=b,n=8;
  src[0]=-w;src[1]=h;src[2]=w;src[3]=h;
  src[4]=w;src[5]=-h;src[6]=-w;src[7]=-h;
  for(const plane of frustum.planes){
    const m=plane.normal,u=-side*m.y,v=m.z,k=m.x*x+m.y*y+plane.constant+.003;
    let count=0,ax=src[n-2],ay=src[n-1],da=ax*u+ay*v+k;
    for(let j=0;j<n;j+=2){
      const bx=src[j],by=src[j+1],db=bx*u+by*v+k;
      if((da<0)!==(db<0)){
        const t=da/(da-db);
        dest[count++]=ax+(bx-ax)*t;
        dest[count++]=ay+(by-ay)*t;
      }
      if(db>=0){dest[count++]=bx;dest[count++]=by}
      ax=bx;ay=by;da=db;
    }
    if(count===0)return false;
    n=count;
    const tmp=src;src=dest;dest=tmp;
  }
  let l=w,r=-w,bottom=h,top=-h;
  for(let i=0;i<n;i+=2){
    l=Math.min(l,src[i]);r=Math.max(r,src[i]);
    bottom=Math.min(bottom,src[i+1]);top=Math.max(top,src[i+1]);
  }
  // Fold the reflected portion back over the waterline and leave a guard
  // for the largest refraction and bloom taps near the edge of the screen.
  const z0=Math.max(0,Math.max(bottom,-top)-.042*h);
  const z1=Math.min(h,Math.max(top,-bottom)+.042*h);
  l=Math.max(-w,l-.054*w);r=Math.min(w,r+.054*w);
  crop.set(l,z0,r-l,z1-z0);
  return true;
}

// Keep the visible pixels sharp without allocating a 5K square for a wide
// 5K window. Coarse buckets and hysteresis prevent churn as the eye bobs.
export function sizeWindow(view,crop,pixels,limit,budget){
  const density=Math.min(pixels*1.112,Math.sqrt(budget/(crop.z*crop.w)),limit/Math.max(crop.z,crop.w));
  const bucket=(span,old)=>{
    const wanted=span*density;
    if(old>=128&&old<=limit&&old>=wanted*.927&&old*.714<=wanted)return old;
    const step=wanted>1536?256:128;
    return Math.min(limit,Math.max(step,Math.ceil(wanted/step)*step));
  };
  let width=bucket(crop.z,view.width),height=bucket(crop.w,view.height);
  // When the aspect changes, reusing just one old axis can keep a large
  // square allocated for what is now only a shallow strip of water.
  if(width*height>budget*1.165){
    width=Math.max(128,Math.floor(crop.z*density/64)*64);
    height=Math.max(128,Math.floor(crop.w*density/64)*64);
  }
  if(view.width!==width||view.height!==height)view.setSize(width,height);
}
