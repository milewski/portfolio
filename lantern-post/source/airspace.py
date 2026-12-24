"""Bake compact overhead clearance data from the current Blender scene.

The second pass marks moving objects that sweep above the permanent ground.
This data is only for free flight. The animated takeoff and landing follow
the original Blender actions on either side of the handoff.
"""
import numpy as np

def survey(scene,folder):
    y,x=np.mgrid[-16:13.01:.10,-20:20.01:.10]
    ray=np.zeros((x.size,3),'f4')
    ray[:,2]=-1
    origin=np.stack((x,y,np.full_like(x,18.)),2).reshape(-1,3).astype('f4')
    high=np.zeros_like(x)
    for dx,dy in [(0,0),(.032,.032),(-.031,.03),(.029,-.034),(-.033,-.032)]:
        z=scene.run(origin+np.array([dx,dy,0],dtype='f4'),ray,query='DISTANCE')
        high=np.maximum(high,18-z.reshape(x.shape))
    def grant(mask,h):np.maximum(high,h,out=high,where=mask)
    def disc(u,v,r,h):grant((x-u)**2+(y-v)**2<r*r,h)
    def lane(a,b,c,d,h):grant((x>a)&(x<b)&(y>c)&(y<d),h)
    # Jib sweep, weather vane, both tramways and moving vanes.
    disc(-6.42,-5.491,2.776,4.97)
    disc(10.017,.987,1.107,8.473)
    lane(-5.57,5.57,4.06,7.19,8.232)
    lane(3.971,11.56,5.933,7.341,9.664)
    lane(-10.23,-6.237,6.15,9.52,11.875)
    lane(-2.441,2.441,-5.858,3.658,1.584)
    lane(-6.437,6.437,-.063,3.302,4.998)
    lane(-15.127,14.914,3.306,5.873,4.045)
    lane(-4.516,4.516,-6.193,-2.986,2.094)
    lane(-12.12,-5.83,-4.282,-2.09,3.817)
    lane(4.658,13.817,-5.077,-.977,4.023)
    lane(-15.431,-13.151,-4.743,-2.396,5.063)
    # Full cargo, pilot and wake pass under any route over the canal.
    lane(-10.031,-3.287,-9.117,-6.254,3.664)
    lane(-17.583,17.583,-9.198,-6.543,2.871)
    # Inflate by the diagonal rotor radius with margin for the bank angle.
    raw=np.pad(high,7,mode='edge')
    roof=high.copy()
    for i in range(-7,8):
        for j in range(-7,8):
            if i*i+j*j<=49:
                np.maximum(roof,raw[i+7:i+7+len(y),j+7:j+7+x.shape[1]],out=roof)
    # A cone under each high point prevents a sample from rising like a
    # step. Nearby peaks can be anticipated with two ordinary texture reads.
    for i in range(29):
        e=np.pad(roof,1,mode='edge')
        for dx,dy in [(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(1,1),(-1,1),(1,-1)]:
            np.maximum(roof,e[1+dy:y.shape[0]+1+dy,1+dx:x.shape[1]+1+dx]-.25*np.hypot(dx,dy),out=roof)
    # Quantize up, in 6.25 cm steps.
    surface=np.ceil(np.clip(roof+.264,.53,15.7)*16).astype('u1')
    assert surface.shape==(291,401)
    (folder/'ceiling.bin').write_bytes(surface.tobytes())
