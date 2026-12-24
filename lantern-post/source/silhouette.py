"""Closed, hand-sectioned edit cages for the two bridge couriers.
Rings run anticlockwise looking back towards the first station. A quad
fan closes each end. The subdivision surfaces stay live in the .blend.
"""
from mascots import *

def quilt(rings,c,finish=PLAIN):
    a=vec(rings)
    rows,n,_=a.shape
    assert rows>=3 and n%2==0 and n>=8
    v=list(a.reshape(-1,3))
    faces=list(stock.strips(rows,n,True))
    for end in (0,rows-1):
        pole=len(v)
        v.append(a[end].mean(axis=0))
        for i in range(0,n,2):
            cap=[end*n+(i+j)%n for j in range(3)]+[pole]
            faces.append(cap if end else cap[::-1])
    geom(v,faces,c,finish,kind='SubD')

def corner(q,e):
    return math.copysign(abs(q)**e,q)

def upright(rows,col,steps=12,e=1,finish=PLAIN):
    """z, width, depth, lateral shift, forward shift, from base to tip."""
    layers=[]
    for z,w,h,x,y in rows:
        layers.append([(x+w*corner(cos(a),e),y+h*corner(sin(a),e),z)
                       for a in np.arange(steps)*tau/steps])
    quilt(layers,col,finish)

def lock(rows,col,normal=(1,0,0),n=8,finish=PLAIN):
    """A shaped tress or curled limb, with a fixed reference for its roll."""
    centers=vec(rows)
    along=unit(np.gradient(centers[:,:3],axis=0))
    across=unit(np.cross(along,vec(normal)))
    wide=np.cross(across,along)
    layers=[]
    for row,x,y in zip(centers,wide,across):
        layers.append([row[:3]+row[3]*cos(a)*x+row[-1]*sin(a)*y
                       for a in np.arange(n)*tau/n])
    quilt(layers,col,finish)

def spiral_mouth(p,s,w,c,wide=.01):
    with group(p):
        path([(-s,0,.008,.25),(-.74*s,-.002,-.006,.92),
              (0,-.003,-w,1),(.74*s,-.002,-.006,.92),(s,0,.008,.25)],wide,c,smooth=5,k=9)
