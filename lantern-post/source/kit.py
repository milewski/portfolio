"""Lantern Post. Blender layout tools. One world unit is a metre.
Each joint owns the props built in its local space. +Z is up and the quay
faces -Y. Static data and colour utilities can be read outside Blender.
"""
import os, sys, json, random, struct, itertools, math, time
from pathlib import Path
from functools import lru_cache
from math import sin,cos,atan2,pi,tau,sqrt,radians,exp,floor
import numpy as np
from contextlib import contextmanager
BASE=Path(__file__).resolve().parents[1]
OUT=BASE/'studies'
OUT.mkdir(exist_ok=True)
random.seed(517)
pick,rng,rand=random.choice,random.uniform,random.random
F=np.float32
def vec(p):return np.asarray(p,dtype=F)
def unit(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-16)
def rot(r):
    if isinstance(r,(int,float)):r=(0,0,r)
    if isinstance(r,np.ndarray):return r
    a,b,c=map(radians,r);x,y,z=map(cos,(a,b,c));u,v,w=map(sin,(a,b,c))
    return vec(((z*y,z*v*u-w*x,z*v*x+w*u),(w*y,w*v*u+z*x,w*v*x-z*u),(-v,y*u,y*x)))
eye3=rot(0);O=(0,0,0)
nodes=[];pieces=[];techs=[''];lights=[];points={}
# Packed surface styles. Keep marks flat so the print, windows and lenses retain their colour.
PLAIN,WOOD,LEAF,EMIT,ROOF,METAL,STONE,CLOTH,WATER,FOAM,FALL,INK,SMOKE,VISTA,SPARK,WAKE,CLOUD,DEEP,PBT,ALLOY,RGB=range(21)
# 21..27 are reserved for the error swarm, 40+ for individual switches.
FLEECE,VELVET,BLUSH,BROCADE,SILK,GLAZE,PERIWINKLE=range(28,35)
def addnode(name,parent=-1,p=O,r=O,anim=None):
    nodes.append(dict(name=name,parent=parent,p=list(p),r=list(r),anim=anim))
    pieces.append([]);return len(nodes)-1
current=addnode('The valley');basis=eye3;offset=vec(O);tech=0
@contextmanager
def group(p=O,yaw=0,scale=1,tag=None):
    global offset,basis,tech
    old=offset,basis,tech
    offset=offset+basis@vec(p)
    basis=basis@(rot(yaw)*scale)
    if tag is not None:
        if tag not in techs:techs.append(tag)
        tech=techs.index(tag)
    try:yield
    finally:offset,basis,tech=old
def xyz(p):return (offset+basis@vec(p)).astype(float).tolist()
def point(name,p=O):points[name]=xyz(p)
def lamp(p,w,h='ff9d48',power=1):lights.append([*xyz(p),float(w*np.linalg.norm(basis[:,0])),h,power])
@contextmanager
def joint(name,p=O,yaw=0,anim=None,tag=None):
    global current,basis,offset
    old=current,offset,basis
    with group(p,yaw,tag=tag):
        center=offset.copy()
        scale=np.linalg.norm(basis[:,0]);R=basis/scale
        # The hierarchy uses rigid transforms. Apply scale directly to descendant geometry.
        a,b,c=atan2(R[2,1],R[2,2]),-math.asin(float(np.clip(R[2,0],-1,1))),atan2(R[1,0],R[0,0])
        current=addnode(name,current,center.astype(float),(a,b,c),anim)
        offset=vec(O);basis=eye3*scale
        try:yield current
        finally:current=old[0]
@lru_cache(None)
def pigment(h):return tuple(bytes.fromhex(h))
def tint(c,k):return ''.join(f'{min(255,max(0,int(u*k))):02x}' for u in pigment(c))

# These recipes run in an isolated Blender process. They create the actual
# editable master. The web exporter reads saved Blender objects and F-curves.
if 'bpy' in sys.modules:from studio import stock
labels={}
splines=[]
art=[]
def feature():
    """Keep things made at the same station together in the outliner."""
    f=sys._getframe(1)
    while f is not None and f.f_globals.get('__name__')=='kit':
        f=f.f_back
    return (f.f_code.co_name if f else 'detail').replace('_',' ').capitalize()
def geom(v,f,c,mode=0,n=None,p=O,r=0,s=1,*,kind='Inlay',flat=False,ends=0):
    m=(basis@rot(r))*s
    v=vec(vec(v)@m.T+(offset+basis@vec(p)))
    if n is not None:
        n=unit(vec(n)@(m/np.maximum(1.e-17,(m*m).sum(axis=0))).T)
    elif 'targets' in nodes[current]:
        n=stock.tint_average(v,f)
    a=np.empty((len(v),6),np.uint8)
    a[:,:3]=pigment(c) if isinstance(c,str) else c
    a[:,3:]=[mode,tech,255]
    labels[current,len(pieces[current])]=(feature(),kind,flat,ends)
    pieces[current].append((v,n,a,f))
def sphere(k):return stock.round_cage(k)
def ball(p,s,c,mode=0,r=0,k=12):
    v,f=sphere(k)
    geom(v,f,c,mode,v,p,r,s,kind='Round')
def box(p,d,c,b=0,r=0,mode=0):
    b=min(b,min(d)*.45)
    width=b*np.linalg.norm(basis[:,0])
    seg=3 if width>.041 and tech else (2 if width>.0068 or tech else 1)
    v,f,n=stock.chamfer(tuple(map(float,d)),float(b),seg)
    geom(v,f,c,mode,n,p,r,kind='Edges',flat=n is None)
def grid(pts,c,mode=0,close=False,n=None,*,cap=False):
    a=vec(pts)
    l,w,_=a.shape
    f=stock.strips(l,w,close)
    if cap and close:
        if np.array_equal(a[0],a[-1]):
            cap=False
        else:
            f=[*f,tuple(reversed(range(w))),tuple(range(l*w-w,l*w))]
    geom(a.reshape(-1,3),f,c,mode,n,kind='Surface',ends=2 if cap else 0)
def frame(direction):
    e=unit(direction)
    a=unit(np.cross(vec((0,1,0) if abs(e[1])<.93 else (1,0,0)),e))
    return np.stack((a,np.cross(e,a),e),1)
def rod(p,q,w,c,mode=0,k=10,end=None):
    a,b=vec(p),vec(q);l=float(np.linalg.norm(a-b))
    if l<.00001:return
    cyl((a+b)/2,w,l,c,mode,k,frame(b-a),end)
def cyl(p,w,l,c,mode=0,k=16,r=0,end=None):
    if abs(l)<1.e-8:return
    if end is None:end=w
    k=int(k)
    v,f=stock.turn(k,float(w),float(end))
    geom(v,f,c,mode,None,p,r,(1,1,l),kind='Turned',flat=k<=6,ends=-1)
def disc(p,w,l,c,mode=0,k=20):cyl(p,w,l,c,mode,k,(90,0,0))
def profile(p,rings,c,mode=0,k=18,turn=0):
    with group(p,turn):
        rows=[]
        for u in rings:
            h,R=u[:2];v=R if len(u)<3 else u[2];x=0 if len(u)<4 else u[3];y=0 if len(u)<5 else u[4]
            rows.append([(x+R*cos(i*tau/k),y+v*sin(i*tau/k),h) for i in range(k)])
        grid(rows,c,mode,True,cap=True)
def path(pts,w,c,mode=0,k=7,smooth=0):
    """Unbaked guide splines. Keep the control points and widths editable."""
    a=vec([(*p,1.) if len(p)==3 else tuple(p) for p in pts])
    if len(a)<2 or w<=0:return
    cyclic=len(a)>2 and np.linalg.norm(a[0,:3]-a[-1,:3])<.0000001
    if cyclic:a=a[:-1]
    keep=np.r_[True,np.linalg.norm(np.diff(a[:,:3],axis=0),axis=1)>1.e-7]
    a=a[keep]
    if len(a)<2:return
    p=a[:,:3]@basis.T+offset
    rad=np.maximum(a[:,3],.002)*w*np.linalg.norm(basis[:,0])
    splines.append((current,feature(),mode,tech,c,int(k),int(smooth),p,rad,cyclic))
def hoop(p,r,w,c,mode=0,turn=0,ratio=1,k=24):
    with group(p,turn):
        # Simple ellipse with four cubic arcs and tangent handles.
        path([(r,0,0),(0,0,r*ratio),(-r,0,0),(0,0,-r*ratio),(r,0,0)],
             w,c,mode,10 if tech else 8,-max(4,round(k/4)))
def prism(points,y,depth,c,mode=0):
    v,f=stock.wedge(points,depth)
    geom(v,f,c,mode,p=(0,y,0),kind='Carving',flat=True)
def beam(p,q,w,h,c,mode=WOOD,b=.009):
    u,v=vec(p),vec(q);l=np.linalg.norm(v-u)
    box((u+v)/2,(w,h,l),c,b,frame(v-u),mode)
def arc(p,r,h,w,c,mode=0):
    with group(p):
        path([(r*cos(a*pi/18),0,h*sin(a*pi/18)) for a in range(19)],w,c,mode,8)
def shadow(p,x,y):ball(p,(x,y,.014),'27303b',DEEP,k=14)
def pin(name,shape,col,mode=INK):
    if not shape.is_empty:
        art.append((current,name,mode,tech,col,shape,offset,basis))
def output():
    from studio.smith import assemble
    return assemble(sys.modules[__name__])
