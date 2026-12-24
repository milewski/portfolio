"""Moby's reply. A twisting column of water plus two rims of liquid light.

The column is a set of small sculpted poses in a shape key action. Its source
stays on the blowhole and the leading edge lands on the near eye at frame 1037.
"""
from .workroom import *
from . import palette as P,props,performance,keys

def blowhole(t):
    p,r,k=props.transform(t,'Moby')
    q=Euler(r,'XYZ').to_matrix()@Vector((1.389,0.,1.656))
    return np.asarray(p)+k*np.array(q)
def impact(t):
    return performance.world_eye(t,1)+np.array([.17,-.683,.128])
def jet(t,u):
    origin=blowhole(t)
    head=impact(max(t,17.275))
    # Start vertically at the spout, strengthen the arc and whip across
    # to the eye. The launch arc is readable against the darker half of town.
    a=origin[None,:]
    b=a+[-.617,-.729,2.18+.38*sin(18.64*t)]
    d=head[None,:]
    c=d+[1.136,-.764,1.417+.113*cos(17.3*t)]
    u=np.asarray(u)[:,None]
    v=1-u
    return v**3*a+3*u*v*v*b+3*u*u*v*c+u**3*d

def stream(t,j):
    start=ease(t,18.119,18.432)
    reach=max(start+.001,ease(t,16.806,17.274))
    s=np.linspace(start,reach,33)
    wave=14.428*s-t*21.822
    path=jet(t,s)
    tangent=unit(np.gradient(path,axis=0))
    left=unit(np.cross(tangent,[0.,-1.,0.]))
    front=np.cross(left,tangent)
    width=(.111+.173*s+.053*s*s+.022*np.sin(wave)-.031*np.cos(wave*1.797))*arc(t,16.794,16.942,18.304,18.455)
    width=np.maximum(.001,width)
    width[:3]*=[.538,.71,.86]
    if j!=0:
        bias=[0.,.866,-.684][j]
        path+=width[:,None]*(front*(.784+.143*np.sin(wave*.477))[:,None]+bias*left*(.83+.277*np.cos(wave*.467))[:,None])
        width=width*(.262 if j==1 else .154)
    sections=16 if j==0 else 8
    a=tau*np.arange(sections)/sections
    coords=left[:,None,:]*np.cos(a[None,:,None])+front[:,None,:]*np.sin(a[None,:,None])
    return (path[:,None,:]+coords*width[:,None,None]).reshape(-1,3)

def shifting(label,shapes,faces,mat,samples,frames,t0=None,t1=None):
    base=shapes[0]
    ob=mesh(None,label,base,faces,mat)
    ob.shape_key_add(name='Rest',from_mix=False)
    for t,v in zip(samples[1:],shapes[1:]):
        name='Frame %04d'%frame(t)
        morph=ob.shape_key_add(name=name,from_mix=False)
        morph.data.foreach_set('co',np.array(v,dtype='f').ravel())
        morph.value=0.
    bag=keys.action(ob.data.shape_keys,label+' • successive drawings','Inbetweens')
    for i,morph in enumerate(list(ob.data.shape_keys.key_blocks)[1:],1):
        times=samples[max(0,i-1):i+2]
        keys.points(bag,morph.path_from_id('value'),times,[0.,1.,0.][:len(times)],'LINEAR')
    if t0 is not None:
        bag=keys.action(ob,label+' • appear','Visibility')
        x=np.array([t0-.035,t0,t1,t1+.035])
        keys.points(bag,'scale',x,np.repeat(np.array([.00001,1.,1.,.00001])[:,None],3,axis=1),'CONSTANT')
    return ob
def build():
    stamps=np.unique(np.r_[np.arange(16.83,17.361,.067),np.arange(17.396,17.859,.116),np.arange(17.906,18.456,.078),18.442])
    for j,m in enumerate([P.stream,P.foam,P.deep]):
        samples=[stream(t,j) for t in stamps]
        n=16 if j==0 else 8
        faces=webbing(n,33,True,flip=True)
        faces+=[tuple(range(n)),tuple(range(32*n,33*n))[::-1]]
        shifting(['Spout','Silver streak','Deep blue streak'][j],samples,faces,m,stamps,None,16.835,18.436)
