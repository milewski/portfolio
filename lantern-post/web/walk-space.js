// One sample every 10 cm. Heights use world Z, as in the Blender survey.
export const grid={x0:-19,y0:-23,z0:.5,nx:380,ny:320,nz:92,unit:10};
const {x0,y0,z0,nx,ny,nz,unit}=grid;
const {floor,min,max}=Math;
const slab=nx*ny;
export function clearances(buffer){
  const field=new Uint8Array(buffer);
  if(field.length!==nx*ny*nz)throw Error('Walk survey is out of date');
  function room(px,py,pz){
    const x=(px-x0)*unit-.5,y=(py-y0)*unit-.5,z=(pz-z0)*unit-.5;
    const i=floor(x),j=floor(y),k=floor(z);
    if(i<0||j<0||k<0||i>=nx-1||j>=ny-1||k>=nz-1)return .5;
    const base=i+nx*j+slab*k,u=x-i,v=y-j,w=z-k;
    const c0=base+nx,c1=base+slab,c2=c0+slab;
    const low=(field[base]*(1-u)+field[base+1]*u)*(1-v)+(field[c0]*(1-u)+field[c0+1]*u)*v;
    const high=(field[c1]*(1-u)+field[c1+1]*u)*(1-v)+(field[c2]*(1-u)+field[c2+1]*u)*v;
    return (low*(1-w)+high*w)/unit;
  }
  function trace(p,dx,dy,dz,dist,margin=.16){
    for(let d=.19;d<dist+.036;){
      const r=room(p.x+d*dx,p.y+d*dy,p.z+d*dz);
      if(r<margin)return max(0,d+(r-margin)*.72);
      d+=min(.142,max(.034,(r-margin)*.44));
    }
    return dist;
  }
  return {room,trace};
}
