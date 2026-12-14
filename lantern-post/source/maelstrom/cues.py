"""Blocking, prop sockets and cuts. Coordinates are relative to the centre of the paper."""
from .workroom import *

markers=[
(0,'Two on board'),(1.72,'First tear'),(2.23,'The eye'),(3.28,'Thread the needle'),
(3.91,'Heave'),(4.64,'Rip the page'),(5.24,'Roar'),(6.12,'Spot the cargo'),
(6.96,'First grip'),(7.37,'Third box'),(7.79,'Don’t pull the cable'),(8.18,'Uproot the wheel'),
(9.25,'Five prizes'),(10.29,'Across the bow'),(10.78,'Left hook'),(11.31,'At the reader'),
(12.32,'Duck'),(12.59,'Roll the wheel'),(13.12,'Full steam'),(14.28,'Caught'),
(15.46,'The last bite'),(16.32,'Signal'),(16.86,'Spout'),(17.27,'Bullseye'),
(18.31,'Slipped free'),(19.08,'Get away'),(19.78,'Return to sender'),
(20.67,'Let go'),(21.68,'One arm left'),(22.67,'Pop'),(23.18,'All clear'),(24.8,'Resume the run')]
# Contact positions can be recalculated from the reference camera using project().
# The halves of the page slide apart by exactly SHIFT when the Kraken pushes through.
SHIFT=2.68
FOV=36.35
ELEV=16.
DIST=34.764
def project(x,y,z):
    z-=3.
    a=radians(ELEV)
    scale=6./(np.tan(radians(FOV/2))*(DIST+y*cos(a)-z*sin(a)))
    return x*scale+(SHIFT if x>0 else -SHIFT),(y*sin(a)+z*cos(a))*scale,scale

# Smooth, non-overshooting piecewise Hermite interpolation. Each authored row
# begins with a time in seconds. All channels in that row use the same playhead.
class Poses:
    def __init__(self,rows):
        data=np.array(rows,'d')
        self.at=data[:,0];self.values=data[:,1:]
        spans=np.diff(self.at)
        assert (spans>0).all()
        slopes=np.diff(self.values,axis=0)/spans[:,None]
        before=slopes[:-1];after=slopes[1:]
        self.tan=np.zeros_like(self.values)
        good=(before*after)>1.e-10
        self.tan[1:-1][good]=2/(1/before[good]+1/after[good])
    def __call__(self,t):
        if t<=self.at[0]:return self.values[0].copy()
        if t>=self.at[-1]:return self.values[-1].copy()
        i=int(np.searchsorted(self.at,t)-1)
        dt=self.at[i+1]-self.at[i];u=(t-self.at[i])/dt;v=1.-u
        return self.values[i]*(1+2*u)*v*v+self.values[i+1]*(1+2*v)*u*u+dt*u*v*(self.tan[i]*v-self.tan[i+1]*u)

# The front of the page passes behind the creature as the arms force it open.
# Every model has its own track, with anticipation, overshoot and follow through.
# Each row contains seconds, centre x, height, depth, size and in-plane roll in degrees.
belt=[project(-8.62-.928*i,-5.491,1.4645) for i in range(3)]
berth=project(-6.718,-7.691,0)
sluice=project(4.866,-3.543,1.327)
lift=project(2.47826052,4.864,6.21652639)

def dock(t,spot,y=-1.41):
    x,z,s=spot
    return [t,x,z,y,s,0]
boxpair=Poses([
  dock(6.96,((belt[0][0]+belt[1][0])*.5,belt[0][1],belt[0][2])),
  [7.11,-8.27,-1.896,-1.56,.634,-4],
  [7.48,-8.04,-.633,-2.097,1.126,12],
  [8.167,-6.186,1.7,-3.036,1.712,21],
  [8.84,-5.217,2.818,-3.679,2.014,-14],
  [9.35,-5.781,2.49,-3.719,2.261,-7],
  [9.867,-6.983,2.193,-3.316,2.168,21],
  [10.181,-6.166,3.313,-3.778,2.333,13],
  [10.29,-5.683,3.612,-4.17,2.522,9],
  [10.647,-4.931,2.817,-4.666,2.031,-13],
  [10.988,-6.788,1.677,-4.313,2.257,32],
  [11.223,-6.354,1.612,-4.623,2.441,12],
  [11.31,-5.706,1.346,-4.975,2.504,-6],
  [11.714,-4.621,.737,-5.688,1.671,-53],
])
single=Poses([
  dock(7.37,belt[2],-2.989),
  [7.51,-9.161,-1.894,-3.154,.655,-6],
  [7.84,-9.227,-.847,-3.501,1.236,-17],
  [8.411,-8.367,.976,-4.019,2.171,21],
  [8.941,-7.961,.343,-4.698,2.619,-16],
  [9.47,-7.945,-.146,-4.721,2.831,-11],
  [10.043,-8.813,-1.051,-4.56,2.173,28],
  [10.412,-8.548,.282,-4.812,2.342,22],
  [10.78,-6.727,-.55,-5.5,2.837,-21],
  [11.19,-5.314,-1.418,-5.747,2.031,-41],
])
wheel=Poses([
  dock(8.18,sluice,-2.21),
  [8.38,5.471,-1.688,-2.634,.571,2],
  [8.883,7.779,-.531,-3.418,.797,16],
  [9.38,7.942,-.171,-3.631,.949,-4],
  [10.522,7.26,-1.521,-4.019,.957,15],
  [11.44,7.965,-1.081,-4.129,.899,-4],
  [12.139,8.417,.416,-3.661,.848,-19],
  [12.41,7.529,-.235,-4.669,.978,16],
  [12.59,6.133,-1.237,-5.159,1.038,34],
  [12.9,4.859,-2.621,-5.7,.961,71],
])
rail=Poses([
  dock(7.79,lift,-2.413),
  [7.91,4.049,2.034,-2.554,.514,4],
  [8.3,5.033,3.27,-3.012,.822,19],
  [8.921,6.26,3.101,-3.763,1.237,-21],
  [9.448,5.79,2.456,-3.417,1.414,-9],
  [10.583,6.887,2.942,-3.618,1.119,27],
  [11.242,5.836,2.413,-3.873,1.222,14],
  [11.822,6.831,2.972,-3.158,1.27,-13],
  [12.358,6.937,2.917,-3.261,1.219,10],
  [12.988,5.637,2.573,-3.123,1.223,-3],
  [13.28,6.78,2.329,-3.536,1.312,-11],
  [13.605,6.418,3.956,-4.613,1.487,22],
  [13.81,5.847,4.936,-5.137,1.368,36],
  [14.2,5.362,5.483,-5.14,.71,51],
])
# The whale is initially flush with the print. The near arm catches the tail
# as the waterwheel races past. A short pause is reserved for the wet sneeze.
swimmer=Poses([
  dock(12.372,berth,-4.67),
  [12.65,-7.119,-3.437,-4.89,.699,-4],
  [12.93,-6.418,-3.26,-5.228,.803,-11],
  [13.47,-3.227,-3.94,-5.912,.974,6],
  [14.112,2.749,-4.229,-6.488,1.132,-4],
  [14.283,4.308,-4.337,-6.576,1.142,-6],
  [14.522,5.343,-4.48,-6.714,1.157,11],
  [14.761,5.008,-4.151,-6.734,1.128,13],
  [15.106,3.858,-3.256,-6.581,1.137,6],
  [15.62,2.326,-2.236,-6.767,1.16,-15],
  [15.93,2.145,-2.287,-6.823,1.161,-17],
  [16.314,2.321,-2.711,-6.943,1.181,-11],
  [16.691,2.233,-2.456,-6.989,1.156,-13],
  [16.93,2.681,-2.957,-7.167,1.176,-26],
  [17.237,2.883,-3.047,-7.221,1.239,-33],
  [17.88,3.244,-3.102,-7.417,1.249,-31],
  [18.178,3.501,-2.918,-7.639,1.263,-23],
  [18.514,4.439,-3.614,-7.846,1.284,12],
  [18.824,5.251,-4.871,-7.991,1.074,22],
  [19.012,5.769,-4.866,-7.821,1.129,-4],
  [19.355,6.937,-4.216,-7.782,1.202,-14],
  [19.872,12.764,-3.649,-8.453,1.31,6],
  [20.029,16.691,-4.211,-8.821,1.103,9],
  [20.438,25.547,-7.777,-10.743,.873,13],
  [20.697,33.821,-11.571,-11.794,.621,17],
])

def centre(track,t,mirror=1):
    x,z,y,k,a=track(t)
    return np.array([mirror*x,y,z]),k,radians(a)*mirror
shots={
  # slot : (release, arm, split, fly by, peak, roll, direction)
  2:(10.29,boxpair,1,11.237,(6.924,3.471,-10.676,4.714),1,-1),
  3:(11.31,boxpair,-1,12.287,(1.67,-1.877,-11.503,7.16),-1,1),
  4:(10.78,single,0,11.778,(-5.368,-2.306,-11.079,5.841),1,1)
}
def rotate_y(v,a):
    x,y,z=v
    return np.array([x*cos(a)+z*sin(a),y,-x*sin(a)+z*cos(a)])
def cargo(slot,t):
    release,carrier,side,at,q,roll,spin=shots[slot]
    x,z,y,k,s=carrier(min(t,release))
    if side:
        split=mix(.464,.316,ease(t,6.986,7.526))
        pos=.316*side
        if slot==3:pos*=1.-smooth(t,10.327,10.755)
        else:pos=split*side
        if slot==3:pos+=-(split-.316)
        x+=pos*k*cos(radians(s))
        z-=pos*k*sin(radians(s))
    a=radians(ELEV-7*ease(t,6.96,7.831))
    c=radians(17*sin(t*3.638+.811*slot))*ease(t,7.39,8.031)
    if t<release:return (x,y,z),k,(a,radians(s),c)
    # Follow a parabolic arc across the screen, then tumble into the wake.
    u=clamp((t-release)/(at-release))
    bx,bz,by,bk=q
    v=u*(.86+.14*u)
    h=1.916 if slot==2 else 1.314
    drop=clamp((t-at)/.913)
    x=mix(x,bx,v)+drop*([6.614,2.26,-5.982][slot-2])
    z=mix(z,bz,u)+4*h*u*(1-u)-drop*(3.32+5.91*drop)
    y=mix(y,by,u)+drop*5
    k=mix(k,bk,u*u)*(1.-.746*drop)
    return (x,y,z),k,(mix(a,.194+.481*slot-.477*slot,u)+tau*spin*(u+.455*drop),
        mix(radians(s),[-.358,.082,.364][slot-2],u)+roll*tau*(u+.294*drop),mix(c,.417*roll,u)+.816*spin*sin(u*tau)+1.994*drop)
