"""Two articulated ceramic fish. Their shadows meet their fins at water level."""
from math import atan2, hypot
from haven_craft import *
from haven_city import INK, GOLD, CORAL, MINT, MOCHI, BLAZE, PAPER, GLINT, UP, ZERO

LAYER='09 • Glass stream'
# Time of breach, airtime (frames), direction, reach, depth. The first
# pair gives chase and the second crosses at different depths in the canal.
JUMPS=[
    [(4.90,30,1,1.292,1.965),(20.40,27,-1,1.482,3.158),(32.1,31,1,1.138,2.145)],
    [(5.47,25,1,1.184,2.725),(20.73,29,1,1.272,1.688)]
]


def shell(name,parent,profile,col):
    # Cross sections are biased toward the spine behind the forehead.
    n=24
    v=[(x,ry*cos(i*tau/n),z+rz*sin(i*tau/n)) for x,ry,rz,z in profile for i in range(n)]
    return solid(name,parent,ZERO,v,connect(n,len(profile)),col,soft=True)


def pupil(parent,s):
    def bead(p,r,c,name):
        v=[(r*cos(k*pi/12),r*sin(k*pi/12)) for k in range(-5,6)]
        turn(name,parent,p,v,c,16,soft=True)
    bead((.216,s*.101,.037),.044,GOLD,'Iris')
    bead((.221,s*.118,.041),.037,INK,'Pupil')
    bead((.237,s*.147,.054),.011,PAPER,'Eye glint')


def paint_fish(index):
    warm=not index
    name='Amber' if warm else 'Beryl'
    c=('ff692d',METAL,.36) if warm else ('00aabd',METAL,.36)
    rim=BLAZE if warm else GLINT
    ink=('92205a',METAL,.152) if warm else ('253f9b',METAL,.224)
    panel=CORAL if warm else MINT
    body=group(None,name,LAYER)
    body['Key']='Jump times in seconds, local time in the lock'
    body['Schedule']=[(round(t*FPS)+n)/FPS for t,n,*_ in JUMPS[index]]
    shell('Silk body',body,[(-.278,.035,.059,.006),(-.221,.068,.083,.012),(-.148,.105,.12,.008),
          (-.036,.133,.16,.009),(.069,.147,.166,.016),(.158,.137,.155,.008),(.225,.108,.119,-.006),
          (.268,.076,.071,-.019),(.288,.047,.039,-.022),(.295,.022,.014,-.017)],c)
    # The belly enamel, dorsal sail, scalloped tail and flank patterns
    # are modelled on both sides so the return jump reads in reverse.
    shell('Belly',body,[(-.21,.042,.033,-.044),(-.069,.092,.061,-.086),(.073,.122,.062,-.09),
          (.179,.102,.052,-.076),(.245,.066,.031,-.062),(.277,.027,.021,-.046)],MOCHI if warm else PAPER)
    cut('Dorsal sail',body,(0,0,0),[(-.193,.032),(-.227,.191),(-.145,.19),(-.086,.247),(-.033,.211),
              (.051,.232),(.154,.132),(.07,.08)],.029,ink,.011,True)
    wire('Crest',body,[(-.22,0,.19),(-.145,0,.189),(-.086,0,.245),(-.033,0,.211),(.051,0,.232),(.14,0,.14)],.01,rim)
    fins=[]
    for s in (-1,1):
        pupil(body,s)
        wire('Gills',body,[(.115,s*.139,.046),(.097,s*.148,-.014),(.124,s*.129,-.071)],.01,ink)
        wire('Sensor',body,[(.252,s*.034,-.046),(.316,s*.071,-.049),(.341,s*.092,-.114)],.007,rim)
        wire('Light trace',body,[(-.269,s*.036,.014),(-.129,s*.114,.026),(-.057,s*.129,.059),(.025,s*.142,.051)],.009,rim)
        for k,x in enumerate([-.131,-.049,.036]):
            y=(.116,.135,.148)[k]
            cut('Scale light',body,(x,y*s,.008),[(-.034,0),(0,.022),(.032,0),(0,-.025)],.021,rim,.003,True)
        fin=group(body,name+' fin '+str(s),LAYER,(.065,s*.094,-.024))
        cut('Pectoral',fin,ZERO,[(.008,0),(-.118,.051*s),(-.209,.204*s),(-.119,.173*s),
            (-.095,.239*s),(-.029,.182*s),(.026,.049*s)],.023,panel,.009)
        wire('Pearl edge',fin,[(-.095,.239*s,.004),(-.029,.182*s,.004),(.026,.049*s,.004)],.008,rim)
        fins.append(fin)
    tail=group(body,name+' tail',LAYER,(-.227,0,.015))
    shell('Tail hinge',tail,[(-.148,.023,.047,0),(-.092,.044,.052,0),(-.032,.055,.068,0),(.017,.051,.067,0)],c)
    cut('Forked caudal fin',tail,ZERO,[(-.075,.033),(-.135,.102),(-.261,.158),(-.333,.151),
         (-.274,.095),(-.268,.069),(-.206,-.014),(-.302,-.134),(-.268,-.14),
         (-.188,-.119),(-.111,-.069),(-.075,-.031)],.029,panel,.011,True)
    for edges in [[(-.115,.079),(-.26,.157),(-.326,.151)],[(-.11,-.069),(-.188,-.119),(-.29,-.138)]]:
        wire('Caudal light',tail,[(x,0,z) for x,z in edges],.011,rim)
    return name,body,tail,fins,rim


def jump(index):
    name,body,tail,fins,rim=paint_fish(index)
    water=(0,2.,-1.25)
    keys=[(0,water,Quaternion(),None)]
    beats=[(0,None,Quaternion(),None)]
    flap=[[],[]]
    for start,n,sign,span,y in JUMPS[index]:
        start=round(start*FPS)/FPS
        duration=n/FPS
        for frame in range(-6,n+7):
            t=frame/FPS
            progress=t/duration
            vz=9.81*(duration*.5-t)
            vx=2*span*sign/duration
            vy=.414*cos(pi*progress)*pi/duration
            p=(span*sign*(2*progress-1),y+.414*sin(pi*progress),4.905*t*(duration-t))
            phase=tau*(progress*2.+.131*index)
            bearing=atan2(vy,vx)+.072*sin(phase)
            angle=atan2(vz,hypot(vx,vy))
            q=Quaternion(UP,bearing)@Quaternion((0,1,0),-angle)@Quaternion((1,0,0),-.322*sin(pi*progress)*sign)
            keys.append((start+t,p,q,None))
            beats.append((start+t,None,Quaternion(UP,.537*sin(phase-.61))@Quaternion((0,1,0),.209*sin(phase*.5)),None))
            for j in range(2):
                flap[j].append((start+t,None,Quaternion((1,0,0),(1-2*j)*(.311+.679*cos(phase+.311))),None))
    keys.append((48,water,Quaternion(),None))
    beats.append((48,None,Quaternion(),None))
    # Give the turn below the surface a mid-pose. Linear F-curves for a
    # half-turn would otherwise collapse the quaternion at the midpoint.
    body_keys=[]
    for pose in keys:
        if body_keys and abs(body_keys[-1][2].dot(pose[2]))<.61:
            t,_,r,_=body_keys[-1]
            body_keys.append(((t+pose[0])*.5,water,r.slerp(pose[2],.5),None))
        body_keys.append(pose)
    motion(body,body_keys,'LINEAR')
    motion(tail,beats,'LINEAR')
    for i,ob in enumerate(fins):
        motion(ob,[(0,None,Quaternion(),None)]+flap[i]+[(48,None,Quaternion(),None)],'LINEAR')
    for k in (0,1):
        wake=group(None,name+' splash '+str(k),LAYER)
        ring('Wake',wake,ZERO,.37,.012,rim,32)
        ring('Echo',wake,(0,0,-.015),.237,.011,PAPER,28)
        poses=[(0,water,None,.0001)]
        for start,n,sign,span,y in JUMPS[index]:
            p=span*sign*(1 if k else -1)
            for seconds,height,size in [(-.086,-.066,.012),(0,.037,.237),(.133,.073,.773),(.433,.026,1.327),(.557,-.13,1.461),(.7,-.29,.0001)]:
                poses.append((start+n/FPS*k+seconds,(p,y,height),None,size))
        poses.append((48,water,None,.0001))
        motion(wake,poses,'LINEAR')
