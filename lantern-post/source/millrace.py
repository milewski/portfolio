"""KiCad mill race. Dimensions in metres. +Y points toward the quay.
The drive wheel, two layshafts and two pinions all close on the 48 s loop.
"""
from shops import *

ORIGIN=(4.64,-4.37,1.327)
YAW=-38
M=.027
GEAR_Y=-.550
BRONZE='c27139'
GILT='ffc15a'
RIM='13384b'
MASK='087575'
EDGE='103e49'
TRACE='93ebcf'
STEEL='afc6c7'
DARK='192938'


def rim(ri,ro,y,w,c,mode=METAL,b=.009,k=64):
    """Closed, bevelled cross section revolved around the axle."""
    b=min(b,w*.45,(ro-ri)*.45)
    a=y+w/2;d=y-w/2
    profile=[(ri+b,a),(ro-b,a),(ro,a-b),(ro,d+b),
             (ro-b,d),(ri+b,d),(ri,d+b),(ri,a-b)]
    vertices=[(r*cos(tau*i/k),v,r*sin(tau*i/k)) for r,v in profile for i in range(k)]
    faces=[]
    for j in range(len(profile)):
        j1=(j+1)%len(profile)
        for i in range(k):
            i1=(i+1)%k
            faces.append((j*k+i,j*k+i1,j1*k+i1,j1*k+i))
    geom(vertices,faces,c,mode,kind='Lathe')


def gear(teeth,colour):
    """20 degree involute teeth. Both flanks share the same pitch point.
    Root clearance and a small angular backlash keep the gears separated.
    A continuous quad band follows the root, flank, tip and centre bore.
    """
    pitch=teeth*M/2
    root=pitch-1.26*M
    tip=pitch+.935*M
    angle=radians(20)
    base=pitch*cos(angle)
    def half(r):
        t=math.acos(min(1,base/r))
        return .454*pi/teeth+math.tan(angle)-angle-(math.tan(t)-t)
    start=max(base,root+.18*M)
    flank=[(root,half(start)+.106*pi/teeth)]
    flank.extend((r,half(r)) for r in np.linspace(start,tip,5))
    tooth=[(r,-a) for r,a in flank]+list(reversed(flank))
    outline=[(r,tau*j/teeth+a) for j in range(teeth) for r,a in tooth]
    inner=pitch*.692
    vertices=[]
    for depth,inset,solid in ((.035,.004,False),(.035,.004,True),(.03,0,True),
                              (-.03,0,True),(-.035,.004,True),(-.035,.004,False),
                              (-.03,0,False),(.03,0,False)):
        for radius,theta in outline:
            r=radius-inset if solid else inner+inset
            vertices.append((r*cos(theta),depth,r*sin(theta)))
    n=len(outline)
    faces=[]
    for j in range(8):
        for i in range(n):
            a=(i+1)%n;k=(j+1)%8
            faces.append((j*n+i,j*n+a,k*n+a,k*n+i))
    geom(vertices,faces,colour,METAL,kind='Involute',flat=True)
    rim(inner+.008,root-.007,-.036,.008,BRONZE if teeth>12 else brass,k=teeth*2)
    for i in range(6):
        with group(O,(0,60*i,0)):
            # The web leaves six clear apertures between the hub and rim.
            box((0,0,pitch*.441),(pitch*.154,.043,pitch*.532),colour,.007)
            if teeth>12:
                disc((0,-.041,pitch*.803),pitch*.047,.011,DARK,k=10)
    if teeth==36:
        disc(O,pitch*.323,.073,colour,METAL,k=24)
        disc((0,-.044,0),pitch*.23,.019,RIM,k=16)
    else:
        # Cut the actual spindle bore into each rotating gear.
        rim(.025,pitch*.323,0,.073,colour,k=24,b=.003)
        rim(.025,pitch*.23,-.044,.019,RIM,k=20,b=.002)


def mesh_phase(n,q,theta,m):
    # Measured counter-clockwise in XZ. Positive Blender Y rotates clockwise.
    return ((pi-n*(theta+q))/m-theta-pi)%(tau/m)


def lantern_gears():
    for sign in (-1,1):
        angle=radians(228 if sign<0 else 312)
        phase=mesh_phase(36,.2,angle,18)
        x,z=27*M*cos(angle),27*M*sin(angle)
        suffix='west' if sign<0 else 'east'
        crank=radians(-60 if sign<0 else 240)
        u,v=x+15*M*cos(crank),z+15*M*sin(crank)
        secondary=mesh_phase(18,phase,crank,12)
        # Fixed gunmetal cheek plates sit behind the brass gear faces.
        for first,last in [((x*.21,z*.21),(x,z)),((x,z),(u,v)),((u,v),(0,-1.22))]:
            beam((first[0],-.443,first[1]),(last[0],-.443,last[1]),.104,.047,EDGE,METAL,.012)
        for name,a,b,count,turns,offset,col in [
                ('Layshaft',x,z,18,-6,phase,GILT),('Pinion',u,v,12,9,secondary,BRONZE)]:
            with joint('KiCad • '+name+' '+suffix,(a,GEAR_Y,b),anim=['spin',1,turns,offset]):
                gear(count,col)
            disc((a,-.534,b),.022,.181,STEEL,METAL,k=12)
            disc((a,-.62,b),.049,.024,RIM,k=16)
            disc((a,-.638,b),.032,.021,GILT,METAL,k=6)


def copper_board():
    # Conformal solder mask, two widths of copper, pads and gold test vias.
    rim(.976,1.269,-.305,.071,RIM)
    rim(1.012,1.242,-.343,.016,MASK,PLAIN,b=.004)
    for r in (1.003,1.252):
        rim(r-.014,r+.014,-.35,.021,GILT,b=.004)
    for j in range(18):
        with group(O,(0,j*20,0)):
            for n,ink_colour in enumerate((GILT,TRACE)):
                y=-.355
                z=1.063+n*.057
                route=[(-.158,y,z),(-.102,y,z),(-.065,y,z+.037),
                       (.048,y,z+.037),(.085,y,z),(.139,y,z)]
                path(route,.0055,ink_colour,INK,k=5)
                for pt in (route[0],route[-1]):
                    disc(pt,.014,.011,ink_colour,METAL,k=9)
                    disc((pt[0],y-.007,pt[2]),.006,.005,DARK,k=8)
            disc((0,-.352,1.206),.031,.02,BRONZE,METAL,12)
            disc((0,-.365,1.206),.018,.014,GILT,METAL,6)
            if j%3==0:
                box((0,-.357,1.047),(.084,.024,.029),DARK,.006)
                for s in (-1,1):
                    box((s*.035,-.362,1.047),(.012,.024,.028),STEEL,.004)
                box((0,-.372,1.047),(.037,.009,.015),'66ead4',.003,mode=EMIT)


def drum():
    # Two laced cheeks, staggered brass rings and eighteen curved buckets.
    for sign in (-1,1):
        y=sign*.262
        rim(1.074,1.261,y,.048,'864126',WOOD)
        rim(.939,1.016,y,.064,BRONZE)
        for j in range(9):
            with group(O,(0,40*j,0)):
                for s in (-1,1):
                    beam((0,y,.217),(s*.186,y,1.111),.063,.055,BRONZE,METAL,.008)
                box((0,y,.701),(.088,.05,.774),EDGE,.013)
                box((0,y-.03,.708),(.021,.015,.515),GILT,.004)
                disc((0,y-.034,.946),.045,.024,RIM,k=12)
                disc((0,y-.05,.946),.023,.018,GILT,METAL,k=6)
    for j in range(18):
        with group(O,(0,20*j,0)):
            # Split wooden staves and a folded copper lip catch the water.
            prism([(-.157,1.219),(-.107,1.213),(-.042,1.292),(.118,1.327),
                   (.111,1.37),(-.069,1.331)],0,.508,
                  'ba6036' if j%2 else 'a14d31',WOOD)
            box((.119,0,1.35),(.042,.546,.057),GILT,.008,(0,-11,0),METAL)
            for s in (-1,1):
                box((-.021,.194*s,1.327),(.112,.031,.018),BRONZE,.004,(0,-14,0),METAL)
            disc((0,.29,1.172),.031,.036,brass,METAL,k=8)
    disc(O,.233,.602,EDGE,METAL,k=28)
    rod((0,-.632,0),(0,.396,0),.094,STEEL,METAL,k=20)
    copper_board()
    with group((0,GEAR_Y,0)):
        gear(36,'ec933c')


def pillow_block(sign):
    # Paired pedestals extend below the surface. The stationary flange and
    # its four tie bolts stay on the bridge when the wheel leaves the axle.
    y=-.73 if sign<0 else .493
    box((0,y,-1.095),(.163,.149,2.02),RIM,.017,mode=METAL)
    for n in (-1,1):
        beam((n*.054,y,-.284),(n*.228,y,-1.616),.057,.066,BRONZE,METAL,.009)
        cyl((n*.205,y,-1.883),.079,.683,paint,WOOD,k=12)
    for h in (-1.244,-1.517,-1.693):
        box((0,y,h),(.563,.203,.091),RIM,.019)
        for n in (-1,1):
            disc((n*.208,y-.107,h),.029,.021,brass,METAL,6)
    for s in (-1,1):
        box((0,y,s*.041),(.534,.174,.067),BRONZE,.013,mode=METAL)
        for j in (-1,1):
            x=.221*j
            cyl((x,y,s*.089),.035,.037,GILT,METAL,k=6)
    disc((0,y,0),.211,.191,EDGE,METAL,k=32)
    rim(.109,.171,y+sign*.103,.027,GILT,k=28)
    disc((0,y+sign*.117,0),.095,.046,iron,METAL,k=20)


def enamel_face():
    # Enamel wordmark is the project's original KiCad vector. Its carrier
    # remains level while the shaft and three sizes of gear turn behind it.
    disc((0,-.873,0),.314,.078,RIM,k=48)
    rim(.271,.315,-.922,.037,GILT,b=.007,k=48)
    disc((0,-.925,0),.267,.029,'203b76',k=48)
    logo('KiCad',(0,-.944,0),.462,'fff7df')
    for j in range(6):
        with group(O,(0,30+60*j,0)):
            disc((0,-.943,.292),.009,.009,BRONZE,METAL,k=8)


def wheel():
    with joint('Sluice',ORIGIN,YAW,tag='KiCad'):
        for s in (-1,1):pillow_block(s)
        rim(.099,.183,-.443,.047,EDGE,k=24)
        # Submerged bed sills tie the two driven piles into a single frame.
        for s in (-1,1):
            box((s*.205,-.118,-1.833),(.141,1.417,.134),paint,.021,mode=WOOD)
        with joint('Mill race',anim=['spin',1,3,.2]):
            drum()
        lantern_gears()
        enamel_face()
        # Keep the town's downstream random sequence unchanged.
        for i in range(28):
            x,y,h=rng(-.61,.606),rng(-.67,.583),rng(.056,.159)
            ball((x*.91,y*.74,-1.306),(.081+h*.27,.072+h*.36,h*.72),'e1f5df',FOAM,k=8)
