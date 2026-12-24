// The tug shares water with physically animated swimmers, including two
// rowing blades. Measure their actual Blender transforms after the town
// has posed for this frame, so the two clocks and all route seeks agree.
import {Vector3} from 'three';

const {abs,cos,sin,max,min,hypot,PI}=Math;
const clamp=v=>max(0,min(1,v));
export function clearWater(x,y){
  const a=abs(x);
  if(a>15.89||y< -9.792||y>6.79)return false;
  if(y< -6.785)return true;
  if(y< -3.984)return a<3.783-.752*clamp((y+5.602)/1.618);
  if(y<.018)return a<3.031-.595*clamp((y+1.484)/1.502);
  // Taper the entrance to the falls so turning under the upper bridge
  // never pins the stern against an abrupt corner.
  return a<2.436-.865*clamp((y-2.78)/1.819);
}

export function boatTraffic(rigs){
  const shapes=[];
  // A line with round ends fits a hull and has a continuous contact
  // normal along the planking. The 43 cm fender clears the tug's prow.
  function hull(actor,a,b,width){
    const from=new Vector3(...a),to=new Vector3(...b);
    const shape={actor,start:new Vector3(),end:new Vector3(),r:width+.435};
    shape.sample=()=>{
      actor.updateWorldMatrix(true,false);
      shape.start.copy(from).applyMatrix4(actor.matrixWorld);
      shape.end.copy(to).applyMatrix4(actor.matrixWorld);
      // Follow the lifted blade on the return stroke. Leave a soft
      // margin over the water it will enter on the next catch.
      shape.r=width+.435-.29*clamp((shape.end.z-.53)/.19);
      shape.dx=shape.end.x-shape.start.x;
      shape.dy=shape.end.y-shape.start.y;
      shape.scale=1/max(.00001,shape.dx*shape.dx+shape.dy*shape.dy);
    };
    shapes.push(shape);
  }
  let whale=null,skiff=null;
  for(const {o,node} of rigs){
    const [role,side]=o.anim;
    if(role==='tug')whale=node;
    if(role==='duck'){
      const s=side?.607:1;
      hull(node,[-.228*s,0,0],[.344*s,0,0],.302*s);
    }
    if(role==='skiff'){
      skiff=node;
      hull(node,[-.984,0,0],[.954,0,0],.672);
    }
    if(role==='row')hull(node,[0,.009*side,0],[0,1.291*side,-.29],.132);
  }

  // On the wharf side of the whale there is too little space to pass
  // between the concrete apron and the flippers. Follow the swell onto
  // the seaward rail early. A boat in the north canal can wait there.
  function wake(p){
    if(!whale||whale.scale.x<.7)return;
    const x=abs(whale.position.x-p.x);
    if(x>=5.8)return;
    const wave=clamp((5.8-x)/4.11);
    const line=max(-9.791,whale.position.y-1.836);
    const south=-6.784+(line+6.784)*(wave*wave*(3-2*wave));
    const north=max(-6.784,whale.position.y+1.844*clamp((3.877-x)/2.046));
    if(abs(p.x)<3.95&&p.y>(south+north)*.5){
      // A long frame may contain several steering steps. At either
      // corner of the basin, slide along its wall through those steps.
      if(abs(p.x)>=3.783&&south< -6.912)p.x=Math.sign(p.x)*3.782;
      if(abs(p.x)<3.783)p.y=max(p.y,north);
    }
    else p.y=min(p.y,south);
  }

  function distance(x,y,s){
    const dx=x-s.start.x,dy=y-s.start.y;
    const t=clamp((s.dx*dx+s.dy*dy)*s.scale);
    s.nx=dx-t*s.dx;s.ny=dy-t*s.dy;
    return hypot(s.nx,s.ny)-s.r;
  }
  function open(x,y){
    if(!clearWater(x,y))return false;
    for(const s of shapes)if(distance(x,y,s)<-.00001)return false;
    return true;
  }
  function separate(p){
    const x=p.x,y=p.y;
    wake(p);
    if(abs(p.x)<4.05&&p.y> -7.393&&p.y<5.424){
      for(const s of shapes)s.sample();
      // Project onto each surface. A few short steps keep the helmsman
      // alongside a moving object while still letting the boat slide.
      for(let pass=0;pass<5;pass++){
        let moved=false;
        for(const s of shapes){
          const d=distance(p.x,p.y,s);
          if(d>=-.00001)continue;
          const k=(.0001-d)/max(.00001,d+s.r);
          const px=p.x+k*s.nx,py=p.y+k*s.ny;
          if(clearWater(px,py)){p.x=px;p.y=py;moved=true}
        }
        if(!moved)break;
      }
      // Two vessels can converge against a bank. Choose a short escape
      // tangent on the same side of the canal instead of crossing a hull.
      if(!open(p.x,p.y)){
        outside: for(let r=.024;r<2.9;r*=1.28){
          for(let i=0;i<32;i++){
            const a=i*PI/16,px=x+r*cos(a),py=y+r*sin(a);
            if(open(px,py)){p.x=px;p.y=py;break outside}
          }
        }
      }
    }
    return hypot(p.x-x,p.y-y);
  }
  function clearance(x,y){
    // Leave room for the trailing camera when turning away from a
    // swimmer. The oars and ducklings are below the lens.
    let room=5;
    if(whale&&whale.scale.x>.7){
      const dx=x-whale.position.x;
      room=hypot(max(0,abs(dx-.066)-1.164),y-whale.position.y)-1.16;
    }
    if(skiff)room=min(room,hypot(x-skiff.position.x,y-skiff.position.y)-.876);
    return room;
  }
  return {separate,open,clearance};
}
