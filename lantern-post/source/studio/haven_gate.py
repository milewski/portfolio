"""Locksmith's drawings. Dimensions fit the seventeen stones in outskirts.py."""
from haven_craft import *

JOINT=2.76
WIDTH=2.084
RISE=1.444
GOLD=('ce8751',METAL,.04)
EDGE=('ffcf74',METAL,.16)
IRON=('222039',METAL,.02)
JADE=('14617b',METAL,.1)
ENAMEL=('102c4e',METAL,.03)
CORE=('94fff6',WICK,1.)
RAY=('20cfed',TRACE,.94)
WHITE=('edfff8',WICK,1.)
PEACH=('ffac54',WICK,.9)
# Positive X leaves the dock. Negative X returns empty.
EAST=16.45
WEST=-16.984
QUAY=-7.979


def arc(phi,r=0):
    return ((WIDTH+r)*cos(phi),JOINT+(RISE+r)*sin(phi))


def band(root,name,a,b0,r1,r2,y,depth,col,n=9):
    # Four continuous edge loops. The two open ends stay square so a
    # mason can replace one section without taking down the rest.
    v=[]
    for j in range(n+1):
        angle=a+(b0-a)*j/n
        for r,off in [(r1,-1),(r2,-1),(r2,1),(r1,1)]:
            x,z=arc(angle,r)
            v.append((x,off*depth/2,z))
    return solid(name,root,(0,y,0),v,connect(4,n+1),col)


def lock():
    c=group(None,'Locksmith','01 • Threshold')
    c['Canal east']=EAST
    c['Canal west']=WEST
    c['Canal Y']=QUAY
    c['Half width']=WIDTH
    c['Spring']=JOINT
    c['Rise']=RISE
    # One broad dark shoulder inside the masonry, a copper cap and two
    # recessed light pipes. Return them into the sockets at water level.
    for name,r1,r2,d,w,colour_ in [
        ('Iron throat',-.134,.099,-.129,.296,IRON),
        ('Copper lining',-.11,-.017,-.288,.074,GOLD),
        ('Enamel lining',-.119,-.039,-.321,.056,ENAMEL),
        ('Outer rail',-.036,-.017,-.345,.042,EDGE),
        ('Induction winding',-.154,-.128,-.202,.116,CORE),
        ('Pilot light',-.126,-.106,-.345,.032,RAY),
        ('Rimlight',-.163,-.146,-.044,.046,WHITE)]:
        band(c,name,0,pi,r1,r2,d,w,colour_,85)
        for s in (-1,1):
            slab(name,c,(s*(WIDTH+(r1+r2)/2),d,(JOINT-.15)/2),(r2-r1,w,JOINT+.15),colour_)
    for j in range(17):
        a=pi/17
        band(c,'Circuit',a*(j+.202),a*(j+.798),-.096,-.059,-.355,.022,RAY if j%4 else PEACH)
        x,z=arc(a*(j+.5),-.075)
        cylinder('Guide',c,(x,-.374,z),.027,.022,WHITE if j%4 else PEACH,10,True)
        if j==8:continue
        x,z=arc(a*(j+.5),.048)
        unit=Quaternion((0,1,0),-a*(j+.5))
        for color,w,y in ((ENAMEL,.073,-.505),(GOLD,.048,-.516),(CORE,.018,-.526)):
            gem=slab('Inlaid pin',c,(x,y,z),(.118,.025,w),color,.004)
            gem.rotation_euler=unit.to_euler()
    for s in (-1,1):
        for k in range(7):
            z=.082+.411*k
            slab('Power bar',c,(2.006*s,-.36,z),(.029,.018,.256),RAY if k%4 else PEACH,.006)
            slab('Switch',c,(2.006*s,-.372,z),(.052,.016,.052),CORE,.005).rotation_euler.y=.785
        for j,z in enumerate((.4,1.61,JOINT)):
            x=2.159*s
            slab('Sleeve',c,(x,-.329,z),(.412,.555,.214),IRON,.035)
            slab('Coil',c,(x,-.384,z),(.433,.499,.092),GOLD,.017)
            slab('Cornice',c,(x,-.426,z+.088),(.472,.466,.035),EDGE,.011)
            for r,y,col in [(.126,-.644,ENAMEL),(.108,-.659,EDGE),(.091,-.674,JADE),
                            (.068,-.686,IRON),(.042,-.692,CORE if j==2 else PEACH)]:
                cylinder('Relay',c,(x,y,z),r,.024,col,8,True)
        # Branch traces in the masonry, ending in solder pads.
        for j in range(2):
            az=1.61+.72*j
            p=[(2.15*s,-.597,az+.09),(2.15*s,-.597,az+.212),
               (2.263*s,-.597,az+.327),(2.263*s,-.597,az+.491)]
            wire('Bus',c,p,.019,IRON)
            wire('Bus',c,[(x,y-.017,z) for x,y,z in p],.008,CORE)
            cylinder('Pin',c,p[-1],.05,.029,GOLD,12,True)
            cylinder('Pin',c,(p[-1][0],-.622,p[-1][2]),.027,.025,PEACH,10,True)
        for i in range(3):
            x=(.324+i*.104)*s
            slab('Keystone vane',c,(x,-.54,4.426-.034*i),(.067,.105,.266-.053*i),GOLD,.011).rotation_euler.y=s*.32
    # A pair of angle brackets inset like a shipping seal at the apex.
    p=(0,-.524,4.389)
    for r,y,c0 in ((.362,0,IRON),(.324,-.036,GOLD),(.287,-.054,EDGE),(.25,-.067,ENAMEL)):
        socket=cylinder('Gate seal',c,(0,p[1]+y,p[2]),r,.098,c0,8,True)
        socket.rotation_euler.y=pi/8
    ring('Seal ring',c,(0,-.645,p[2]),.222,.012,RAY,48).rotation_euler.x=pi/2
    for s in (-1,1):
        wire('Angle bracket',c,[(.084*s,-.661,4.47),(.166*s,-.661,p[2]),(.084*s,-.661,4.308)],.019,CORE,quality=1)
    wire('Slash',c,[(-.035,-.66,4.287),(.035,-.66,4.49)],.018,PEACH,quality=1)
    opening=group(None,'Aperture','01 • Threshold')
    # A light window only. It is transparent when the native harbor is in view.
    points=[(-WIDTH-.006,0,-.08),(WIDTH+.006,0,-.08)]
    points+=[(x,0,z) for x,z in (arc(pi*i/85,.006) for i in range(86))]
    pane=solid('Projection surface',opening,_ZERO,points,[tuple(range(len(points)))],('247284',VOID,0))
    pane.hide_render=True
    pane.display_type='WIRE'
    return c


_ZERO=(0,0,0)
