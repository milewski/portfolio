"""Reusable Blender edit cages in metres. Cages are copied before any painting.
Rounding an edge here uses Blender's own bevel. A sphere has six gridded
patches, eliminating the high-valence poles of a latitude/longitude globe.
"""
from functools import lru_cache
import bmesh
import numpy as np
from mathutils import Vector
from math import pi, cos, sin

def unpack(bm):
    bm.verts.index_update()
    bm.normal_update()
    v=np.asarray([u.co[:] for u in bm.verts],np.float32)
    f=[tuple(x.index for x in face.verts) for face in bm.faces]
    bm.free()
    return v,f

@lru_cache(maxsize=128)
def round_cage(k):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=2.)
    steps=max(3,round(k*.299))
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=steps-1,use_grid_fill=True)
    v,faces=unpack(bm)
    # An equal-area cube map. The corner quads stay useful when sculpting.
    u=np.roll(v,1,axis=1)**2
    w=np.roll(u,1,axis=1)
    v=v*np.sqrt(1-.5*(u+w)+u*w/3)
    assert all(len(f)==4 for f in faces)
    return v,np.array(faces,'i4')

@lru_cache(maxsize=8996)
def chamfer(d,b,segs):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1.)
    bmesh.ops.scale(bm,vec=Vector(d),verts=bm.verts[:])
    if b>1.e-7:
        bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=segs,affect='EDGES',
                        clamp_overlap=True,profile=.5,loop_slide=True)
    v,faces=unpack(bm)
    n=None
    if b>1.e-7:
        lower=np.asarray(d)*.5-b
        n=v-np.clip(v,-lower,lower)
        n[n**2<b*b*1e-7]=0
        n/=np.maximum(1.e-12,np.linalg.norm(n,axis=1,keepdims=True))
    return v,faces,n

@lru_cache(maxsize=4490)
def turn(k,r1,r2):
    bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=k,
                           radius1=r1,radius2=r2,depth=1.)
    v,faces=unpack(bm)
    # Cylinder tools in Blender place the first axis through +Y.
    v=v[:,[1,0,2]];v[:,1]*=-1
    return v,faces

@lru_cache(maxsize=420)
def strips(rows,cols,cycle):
    lo=np.arange((rows-1)*cols,dtype='i4').reshape(rows-1,cols)
    hi=np.roll(lo,-1,axis=1)
    if not cycle:lo,hi=lo[:,:-1],hi[:,:-1]
    return np.stack((lo,hi,hi+cols,lo+cols),axis=2).reshape(-1,4)

def wedge(points,depth):
    """Closed extruded outlines. A concave cap stays one editable polygon."""
    bm=bmesh.new()
    verts=[bm.verts.new((x,-depth*.5,z)) for x,z in points]
    face=bm.faces.new(verts)
    result=bmesh.ops.extrude_face_region(bm,geom=[face,*face.edges,*verts])
    bmesh.ops.translate(bm,verts=[x for x in result['geom'] if isinstance(x,bmesh.types.BMVert)],vec=(0,depth,0))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    return unpack(bm)

def tint_average(v,faces):
    """Normals for expression keys, with cyclic derivative at their seams."""
    vn=np.zeros_like(v)
    ix=np.array(faces)
    q=v[ix]
    n=np.cross(q[:,2]-q[:,0],q[:,-1]-q[:,1])
    for j in range(ix.shape[1]):np.add.at(vn,ix[:,j],n)
    return vn/np.maximum(1.e-14,np.linalg.norm(vn,axis=1,keepdims=True))
