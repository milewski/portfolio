"""Slice the Blender primitive into printable horizontal bands for both renderers."""
from shops import *

def split(poly,z,sign):
    # Preserve smooth shading by interpolating normals as well as positions.
    result=[]
    for i,b in enumerate(poly):
        a=poly[i-1]
        d1=sign*(a[2]-z);d2=sign*(b[2]-z)
        if (d1<0)!=(d2<0):result.append(a+(b-a)*(d1/(d1-d2)))
        if d2>=0:result.append(b)
    return result

def print_suzanne():
    asset=np.load(BASE/'source/suzanne.npz')
    v=np.hstack((asset['vertices'],asset['normals']))
    slices=24;dz=.452/slices
    bins=[([],[]) for _ in range(slices)]
    for poly in v[asset['faces']]:
        lo,hi=min(poly[:,2]),max(poly[:,2])
        for i in range(max(0,int(lo/dz)),min(slices,int(hi/dz)+1)):
            facet=split(split(poly,dz*i,1),dz*(i+1),-1)
            if len(facet)<3:continue
            points,faces=bins[i]
            base=len(points)
            for j in range(2,len(facet)):
                faces.append((base,base+j-1,base+j))
            points.extend(facet)
    with group((0,-.11,.007),11,tag='Blender'):
        cyl((0,0,.023),.223,.043,'c64e16',k=32,end=.205)
        cyl((0,0,.044),.186,.025,'fca83f',k=32)
        for i,(points,faces) in enumerate(bins):
            hi=vec(points);hi[:,2]-=i*dz
            with joint('Suzanne • layer %02d'%(i+1),(0,0,.051+i*dz),anim=['slice',i,slices]):
                hue=['e26b25','e6782b','fa8735','fb923d'][i//6]
                geom(hi[:,:3],faces,tint(hue,1-.038*(i%2)),0,unit(hi[:,3:]))
