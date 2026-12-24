"""Cargo, cable-car, wheel and whale tracks in the paper theatre.

A socket borrows a resident from the town. The out and back marks describe
the first and last frames on which the theatre owns the model.
"""
from .cues import *
from . import keys

# Origin and centre corrections on the local models live here instead of in
# a browser scene graph. Cable car and crate sockets have different pivots.
slots={
  'Cargo 2':(6.96,20.219,(0,0,-.2415)),
  'Cargo 3':(6.96,20.303,(0,0,-.2415)),
  'Cargo 4':(7.37,20.187,(0,0,-.2415)),
  'Waterwheel':(8.18,20.193,(0,0,0)),
  'Redis':(7.79,21.426,(0,0,1.)),
  'Moby':(12.372,20.689,(0,0,0))}
# A rotating cable car makes the return trip after its dramatic exit.
rebound=Poses([[13.605,6.418,3.956,-4.613,1.487,22.],[13.81,5.847,4.936,-5.137,1.368,36.],
  [14.273,4.381,9.459,-6.04,1.16,137.],[16.63,-15.23,12.749,-6.838,1.267,569.],
  [18.967,8.152,8.91,-5.644,1.739,941.],[19.376,5.48,5.549,-4.74,1.319,1026.],
  [19.681,2.516,3.633,-4.478,1.482,1066.],[19.78,1.148,2.684,-4.379,1.613,1092.],
  [20.071,1.971,4.137,-5.168,1.316,1157.],[20.459,3.926,3.472,-4.566,.963,1307.],
  [20.78,4.104,2.098,-3.69,.568,1423.],[20.912,3.893,2.02,-3.54,.476,1448.],
  [21.301,3.8548,2.101,-3.76,.474,1440.]])
# The wheel rolls past the tail, arcs off the paper and springs back onto the axle.
runaway=Poses([[12.41,7.529,-.235,-4.669,.978,16.],[12.59,6.133,-1.237,-5.159,1.038,34.],
  [12.977,2.718,-4.07,-5.317,1.097,126.],[13.135,1.056,-4.284,-5.434,1.143,147.],
  [13.41,-1.261,-3.777,-5.367,1.101,214.],[13.659,-3.213,-4.41,-4.946,1.076,248.],
  [14.041,-6.933,-5.469,-4.643,.923,306.],[14.233,-8.77,-7.939,-3.434,.646,337.],
  [18.559,8.027,-9.799,-4.459,.798,611.],[19.33,6.632,-2.431,-3.807,.926,682.],
  [19.773,5.771,-1.224,-3.017,.681,711.],[20.018,5.397,-1.551,-2.217,.598,721.],
  dock(20.193,sluice,-2.21)[:-1]+[720.]])
def transform(t,name):
    if name.startswith('Cargo'):
        slot=int(name[-1])
        point,scale,rot=cargo(slot,t)
        release,carrier,s,at,q,roll,spin=shots[slot]
        if t<at+.91:return point,rot,scale
        # All three come back tumbling end over end, like rubbish sucked
        # up by the undertow. Each returns to its original roller.
        final=slots[name][1]
        age=clamp((t-final+1.46)/(1.46))
        bx,bz,bk=belt[slot-2]
        start=(slot-2)*1.517-7.77
        h=smooth(age,0,1)
        x=mix(start,bx,h)-sin(h*pi)*.991
        y=mix(-5.49,-1.451,h)
        z=mix(-10.326,bz,h)+sin(pi*h)*1.513
        if age==0:return (start,y,-10.326),(0,0,0),.0001
        return (x,y,z),(radians(ELEV)*h,(1-h)*7.146*roll,.542*sin(6.31*h)),mix(1.616,bk,h)
    if name=='Redis':
        p,k,a=centre(rail if t<13.605 else rebound,t)
        jig=arc(t,7.79,8.28,20.339,21.075)
        return p,(radians(ELEV-6*jig),a+.094*(1-jig),.253*cos(3.86*t)*jig),k
    if name=='Waterwheel':
        p,k,a=centre(wheel if t<12.59 else runaway,t)
        yaw=radians(-38)+.532*arc(t,8.18,9.061,19.198,20.193)
        spin=3.971+.834*max(t-8.18,0)+8.467*max(0,min(t-12.63,2.))
        mat=Euler((radians(ELEV),a,yaw)).to_matrix()@Matrix.Rotation(spin,3,'Y')
        return p,mat.to_euler('XYZ'),k
    if name=='Moby':
        p,k,a=centre(swimmer,t)
        surf=arc(t,12.714,13.136,14.197,14.639)+arc(t,18.631,19.214,20.38,20.739)
        fight=arc(t,14.343,14.736,16.277,16.629)
        p[2]+=.081*sin(14.977*t)*surf+.069*sin(t*19.076)*fight
        pitch=a+.052*cos(14.74*t)*surf+.036*cos(15.14*t)*fight
        yaw=.094*surf+.114*arc(t,13.361,13.985,14.764,15.846)
        tilt=radians(ELEV-14*ease(t,12.372,13.471))+.07*sin(t*16.3)*fight
        return p,(tilt,pitch,yaw),k
    raise ValueError(name)
def build():
    racks={}
    for name,(start,end,shift) in slots.items():
        # This empty remains in the game GLB. The matching mesh is shared
        # with the live town, including the current shuffled language.
        turn=control('Handle • '+name)
        o=control('Carry • '+name,turn,shift)
        o['Prop']=name;o['Catch']=start;o['LetGo']=end
        def place(t):
            dt=min(end,max(start,t))
            p,r,k=transform(dt,name)
            turn.location=p;turn.rotation_euler=r;turn.scale=(max(.0001,k),)*3
        keys.transforms([turn],place,keys.keys(start-.2,end+.209,1),'Flight')
        racks[name]=o
    return racks
