"""Fair individual gesture paths, then damp accumulated roll across adjacent poses.

The editable deformation rig lives in the Blender Action. This pass runs only
when the artist rebuilds that Action. It never runs in the viewer.
"""
from . import gestures as g
from .workroom import *

def filter_at(a,width,axis=0):
    taps=int(np.ceil(2.8*width))
    kernel=np.exp(-.5*(np.arange(-taps,taps+1,dtype=float)/width)**2)
    kernel/=np.sum(kernel)
    out=np.zeros_like(a)
    for j,w in enumerate(kernel):
        sel=np.clip(np.arange(a.shape[axis])+j-taps,0,a.shape[axis]-1)
        out+=np.take(a,sel,axis=axis)*w
    return out
def silhouette(points,rate):
    # Keep the locks at either end of a grip exact. The middle few loops
    # are allowed to spread to avoid folding back through the sleeve.
    n=points.shape[1];u=np.linspace(0,1,n)[None,:,None]
    mask=(np.sin(pi*u)**.69)
    path=filter_at(points,.0227*rate)
    for _ in range(12):
        speed=np.diff(path,axis=1)
        dx=unit(speed)
        bend=np.ones((len(path),n,1))
        bend[:,1:-1]=1.-np.sum(dx[:,1:]*dx[:,:-1],axis=-1,keepdims=True)
        bend[:,0]=bend[:,-1]=0
        # The larger proximal bands need a larger radius of curvature.
        stress=np.clip(bend*(14.-7.*u),0,1)*mask
        mean=filter_at(path,1.275,1)
        path+=(mean-path)*(.354*stress+.016*mask)
    return path
def frame_field(points,raw,rate):
    # Separate twist from turning. The only degree of freedom around a
    # tangent is the rotation of the sucker rows about that tangent.
    v=unit(filter_at(np.gradient(points,axis=1),.61,1))
    d=np.zeros_like(v)
    d[:,0]=unit(np.cross(v[:,0],[0.,-1.,0.]))
    mid=v[:,:-1]+v[:,1:]
    step=2*mid/np.maximum(1.e-9,(mid*mid).sum(-1,keepdims=True))
    for j in range(1,v.shape[1]):
        a=d[:,j-1]
        d[:,j]=unit(a-step[:,j-1]*np.sum(a*v[:,j],axis=1,keepdims=True))
    e=np.cross(d,v)
    first=(d[1:]*d[:-1]).sum(-1)
    second=(d[1:]*e[:-1]).sum(-1)
    phase=np.arctan2(second,first)
    # Unwrap on the arm as well as through time, so a full revolution
    # cannot put half of the rings on the opposite side of the skin.
    roll=np.cumsum(np.concatenate((np.zeros_like(first[:1]),np.unwrap(phase,axis=1))),0)
    change=filter_at(roll,rate*.097)-roll
    spin=raw-change
    x=d*np.cos(spin[:,:,None])-e*np.sin(spin[:,:,None])
    return np.stack((x,v,np.cross(x,v)),axis=3)
def bake(at,arm):
    p=[]
    for t in at:p.append(g.pose(arm,t,g.prepare(t))[0])
    rate=1/(at[1]-at[0])
    s=silhouette(np.asarray(p),rate)
    wave=np.linspace(0,1,s.shape[1])
    angle=g.angles(arm,p[0])[None,:]+.193*np.sin(2.628*at[:,None]+.714*arm+wave*5.477)*wave
    return s,frame_field(s,angle,rate)
