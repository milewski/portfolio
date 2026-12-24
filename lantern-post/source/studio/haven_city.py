"""Skyline of the far harbor, in physical layers along the water."""
from haven_craft import *
import math, random
from math import sqrt, atan, tan

INK='171434'
NIGHT='1c1b45'
SHALE='2b2c62'
TEAL='176084'
BLUE='3277ae'
PINE='115264'
RUST='cc5b5e'
BARK='362153'
SAND='ffbc82'
COPPER=('db805a',METAL,.09)
GOLD=('ffc465',METAL,.28)
GLASS=('145080',METAL,.13)
GLINT=('5bfaff',WICK,.89)
MINT=('55ffd7',WICK,.76)
CYAN=('27c6ff',WICK,.76)
BERRY=('ef5ccb',WICK,.79)
CORAL=('ff746c',WICK,.81)
MOCHI=('ffeaaa',WICK,.92)
MAUVE=('9b82ff',WICK,.69)
PAPER=('f5ffff',WICK,.98)
BLAZE=('ffd870',WICK,.93)
GLOW=('ff9745',WINDOW,.88)
AQUA=('2bdfeb',WINDOW,.81)
PRISM=('dd8af4',WINDOW,.66)
DAWN=('ff8997',SUN,1.)
TRAIL=('69eaff',ORBIT,.82)
LEAF=('36eaca',FLUX,.72)
LIGHT=('ffbc69',FLUX,.86)
ZERO=(0.,0.,0.)
UP=(0.,0.,1.)


def lozenge(root,name,p,w,h,c):
    return cut(name,root,p,[(0,h*.5),(-w*.5,0),(0,-h*.5),(w*.5,0)],.038,c,front=True)


def star(root,p,r,c):
    cut('Pole star',root,p,[(0,r),(-.139*r,.177*r),(-.71*r,0),(-.139*r,-.177*r),
            (0,-r),(.139*r,-.177*r),(.71*r,0),(.139*r,.177*r)],.012,c,front=True)


def firmament():
    # Geometry covers even very oblique sightlines past the canal wall.
    space=group(None,'Astronomical twilight','08 • Night sky')
    vault=turn('Vault of heaven',space,ZERO,[(137.,-6.),(137.,126.),(35.,178.)],
               ('2b2864',CLOUD,.65),96,soft=True)
    for f in vault.data.polygons:f.flip()
    sea=group(None,'Lagoon','02 • Lagoon')
    slab('Rippling grid',sea,(0,47,-.07),(223.,125.,.14),('136990',TIDE,.19))
    # A segmented persimmon moon. The orange-pink terminator is painted by
    # the viewer from the elevations, so the stripes remain solid shapes.
    sun=group(None,'Orchard moon','08 • Night sky',(-10.47,71,6.17))
    radius=5.54
    for low,high in [(-.994,-.924),(-.854,-.801),(-.729,-.649),(-.593,-.495),(-.448,-.314),
                      (-.276,-.129),(-.099,.102),(.124,.36),(.373,.99985)]:
        n=max(4,round((high-low)*56))
        a,b0=math.asin(low),math.asin(high)
        arc=[(radius*cos(a+(b0-a)*k/n),radius*sin(a+(b0-a)*k/n)) for k in range(n+1)]
        cut('Solar layer',sun,ZERO,arc+[(-x,y) for x,y in reversed(arc)],.069,DAWN,front=True)
    ring('Ionosphere',sun,ZERO,5.68,.017,MOCHI,n=128).rotation_euler.x=pi/2
    for i,(r,col) in enumerate(((8.22,MOCHI),(9.37,CORAL),(17.91,MAUVE))):
        axis=group(sun,'Orbit '+str(i),'08 • Night sky')
        axis.rotation_quaternion=Quaternion((0,1,0),-.249-i*.042)@Quaternion((1,0,0),.255+i*.024)
        ring('Ecliptic',axis,ZERO,r,.021 if i else .043,col,128)
        satellite=group(axis,'Satellite '+str(i),'08 • Night sky')
        revolutions(satellite,UP,1+i,i*2.257)
        turn('Little moon',satellite,(r,0,0),[(.08,-.27),(.24,-.141),(.29,0),(.227,.162),(.089,.256)],col,16,soft=True)
        ring('Antenna',satellite,(r,0,0),.47,.021,GLINT,32).rotation_euler.y=.614
    rng=random.Random(8241)
    stars=group(None,'Constellations','08 • Night sky')
    for i in range(128):
        x=rng.uniform(-63,63)
        z=rng.uniform(4.,35.)
        y=62.+rng.random()*22.
        if (x+9.53)**2+(z-6.75)**2<42.:continue
        star(stars,(x,y,z),.069+.275*rng.random()**2,rng.choice([('ffefbd',STAR,.81),('93e9ff',STAR,.97)]))
    # Translucent-looking ribbons between the towers. Short bands have
    # different gradients in the browser but are real polylines in Blender.
    for i in range(4):
        path=[]
        for j in range(98):
            x=(j-45.)*1.26
            path.append((x,85.+.162*x,11.637+.57*i+1.991*sin(.18*x-.128*i)+.242*x))
        wire('Polar bow',stars,path,.074 if i!=1 else .121,('fdb0c9' if i&1 else '9f9ffd',ORBIT,.5))


def islands():
    """Several overlapping ranges of cut-crystal hills in atmospheric light."""
    rng=random.Random(8553)
    for line,(depth,colour_,top) in enumerate(((88,'a078a6',7.4),(67,'624b9b',5.65),(45,'473781',3.13))):
        root=group(None,'Far shore '+str(line),'07 • Far district')
        for i in range(37):
            x=4.1*(i-18)+rng.uniform(-1.11,1.11)
            y=depth+rng.uniform(-3,3)
            h=(.422+.539*rng.random())*top+min(abs(x)*.209,6.)
            turn('Blue ridge',root,(x,y,-1),[(6.,0),(5.1,.5*h),(3.12,.69*h),(.41,h)],colour_,7,rng.uniform(-.38,.38))
    # Three stepped silhouettes, each with an unbroken edge for the glints.
    for side in (-1,1):
        for layer,(y,minX,n) in enumerate(((42,3.1,18),(29,3.32,12),(21,4.43,7))):
            root=group(None,'Cloud district '+str((side,layer)),'07 • Far district')
            for i in range(n):
                x=side*(minX+i*1.333+rng.random()*.43)
                d=y+rng.uniform(-2.,1.9)
                w=rng.uniform(.697,1.893)
                h=rng.uniform(2.85,7.3)+min(.168*abs(x),4.)
                if side<0 and abs(x-(-10.47*(d+8.)/79.))<2.95:h*=.613
                if abs(x)<5.8:h*=.748
                if i in (2,7,13) and side==1:h*=1.24
                sky_tower(root,rng,(x,d,0),w,h,layer,i)


def sky_tower(root,rng,p,w,h,layer,i):
    x,y,z=p
    c=rng.choice((['50397d','724697','543c8e'],['313272','3a327f','282757'],['182444','1b2857','203367'])[layer])
    glint=rng.choice([AQUA,GLOW,PRISM,PRISM,('9b97fe',WINDOW,.726)])
    scope=rng.choice([MAUVE,CYAN,BERRY,GLINT,CORAL])
    slab('Headquarters',root,(x,y,h*.5),(w,1.65*w,h),c)
    slab('Plant room',root,(x+.053*w,y,h+.056*h),(.76*w,.982*w,.123*h),c)
    face=y-.83*w
    slit=.031+w*.014
    if i%3!=2:
        slab('Wire edge',root,(x-.371*w,face,h*.627),(slit,.024,h*.719),scope)
        slab('Beacon',root,(x,y-.533*w,1.123*h),(.74*w,.119*w,.081),scope)
        cylinder('Aerial',root,(x-.14*w,y,h*1.163),.032,.29*h,c,6)
        cylinder('Redeye',root,(x-.14*w,y,h*1.311),.054,.084,CORAL,8)
    else:
        for j in range(3):
            slab('Aerial spine',root,(x+.202*w*j-w*.29,y,h+.48),(.091,.108,1.86-j*.281),scope)
        slab('Radiant panel',root,(x,face,.957*h),(.923*w,.036,.094),glint)
    for j in range(int(1.79*h)):
        if rng.random()>.72:continue
        z=.719+j*.427
        if i%3==1:
            slab('Piano window',root,(x+.047*w,face,z),(.562*w,.04,.071),glint)
        else:
            for k in range(3):
                if rng.random()<.561:continue
                slab('Office window',root,(x+(k-.819)*w*.198,face,z),(.119*w,.046,.22),glint)


def platform(root,p,r=1.8,n=12,lit=CYAN,drop=False):
    x,y,z=p
    section=[(.23*r,-.746-r*.265),(.542*r,-.665-r*.095),(.604*r,-.585),(.813*r,-.476),
             (.825*r,-.326),(.962*r,-.195),(r,-.086),(.942*r,0)]
    turn('Levitation platform',root,p,section,INK,n,pi/n)
    for distance,dz,c,depth in ((.917,-.225,lit,.04),(.995,-.073,COPPER,.087),(.935,-.027,SHALE,.062),
                                 (.609,-.498,MAUVE,.038)):
        cylinder('Luminous foundation',root,(x,y,z+dz),r*distance,depth,c,n).rotation_euler.z=pi/n
    cylinder('Boardwalk',root,(x,y,z+.018),.886*r,.051,'72588a',n).rotation_euler.z=pi/n
    ring('Mooring lights',root,(x,y,z+.051),r*.786,.026,lit,n*3)
    for i in range(n):
        t=tau*i/n
        if i%2:continue
        slab('Box beam',root,(x+r*.806*cos(t),y+r*.806*sin(t),z-.242),(.369*r,.198*r,.311),
             '443665',.017,t)
        slab('Landing lamp',root,(x+r*.994*cos(t),y+r*.994*sin(t),z-.218),(.048,.122*r,.132),MOCHI,0,t)
    if drop:
        for i in range(3):
            for j in range(7):
                a=tau*i/3+.023*j-.781
                x1=x+r*.836*cos(a)
                y1=y+r*.836*sin(a)
                c=('7dfcff' if j%3 else '40bce9',FALL,.757)
                slab('Cascade',root,(x1,y1,(z-.352)*.5),(.032,.018*r,z-.12),c,0,a)
            cylinder('Foam',root,(x1,y1,.064),.21,.104,GLINT,9)
            for k in range(2):ring('Ripple',root,(x1,y1,.045),.273+.186*k,.021,CYAN,26)


def roof(root,p,r,c,n=8):
    # Slight curvature in the eaves, with tips that turn up at the hips.
    x,y,z=p
    v=[]
    layers=[(1.,-.044,.157),(.995,.058,.18),(.731,.119,.051),(.421,.353,.025),(.251,.469,.022)]
    for r0,dz,rise in layers:
        for j in range(4*n):
            a=tau*j/(4*n)+pi/n
            t=j%4/4
            length=cos(pi/n)/cos((2*t-1)*pi/n)
            v.append((r*r0*length*cos(a),r*r0*length*sin(a),r*(dz+rise*(2*t-1)**4)))
    solid('Swept pavilion roof',root,p,v,connect(4*n,len(layers)),c)
    for k in range(n):
        i=4*k
        wire('Bronze hip',root,[(x+v[i+j*4*n][0],y+v[i+j*4*n][1],z+v[i+j*4*n][2]) for j in range(1,5)],
             .024*r,COPPER)
        cylinder('Roof pin',root,(x+v[i][0],y+v[i][1],z+.188*r),.033*r,.152*r,BLAZE,8)
    wire('Neon eave',root,[(x+a,y+b0,z+h-.013*r) for a,b0,h in v[4*n:8*n]],.022*r,GLINT,True)


def pavilion(root,p,scale,floors):
    x,y,z=p
    for k in range(floors):
        factor=scale*(.841**k)
        n=8
        h=1.101*factor
        r=.701*factor
        for a,w,b0,c in [(0,.834,.116,COPPER),(.12,.762,.152,INK),(.196,.719,.782,'843558'),
                          (.248,.726,.619,GLOW),(.837,.754,.144,INK)]:
            cylinder('Switchhouse',root,(x,y,z+h*(a+b0/2)),w*factor,h*b0,c,n).rotation_euler.z=pi/n
        for j in range(16):
            a=tau*j/16.
            offset=r*(.957 if j%2==0 else 1.02)
            slab('Mullion',root,(x+offset*cos(a),y+offset*sin(a),z+.531*h),
                 (.091*factor,.059*factor,h*.715),RUST if j%2 else INK,.0,a)
        roof(root,(x,y,z+h*.971),1.201*factor,TEAL,n)
        z+=h*1.22
    cylinder('Finial',root,(x,y,z+factor*.541),.039*factor,1.149*factor,COPPER)
    cylinder('Finial light',root,(x,y,z+1.069*factor),.072*factor,.131*factor,MOCHI)


def exchange():
    """A cube suspended above the trading floor, nested in a tilted armillary."""
    x,y=.533,14.22
    root=group(None,'The exchange','04 • Exchange',(x,y,0))
    platform(root,(0,0,.736),2.22,12,GLINT)
    for i in range(3):
        z=.837+.327*i
        r=1.696-.255*i
        turn('Dais',root,(0,0,z),[(r,-.081),(r,.119),(r+.098,.231),(r+.128,.284)],GLASS,12,pi/12)
        ring('Trim',root,(0,0,z+.277),r+.121,.044,BLAZE if i==2 else CYAN,48)
        for j in range(12):
            a=tau*j/12.
            slab('Diode',root,(r*cos(a),r*sin(a),z+.082),(.051,.225,.079),MOCHI if j%2 else BERRY,0,a)
    for i in range(8):
        a=tau*i/8+pi/8
        x1,y1=1.934*cos(a),1.934*sin(a)
        z=2.161 if i in (0,3,4,7) else 1.601
        turn('Needle',root,(x1,y1,.678),[(.212,.011),(.224,.456),(.138,.726),(.091,z-.164),(.019,z)],GLASS,6)
        for j in range(3):
            cylinder('Flare bands',root,(x1,y1,1.035+j*.158),.199-.034*j,.042,GOLD if j!=1 else BERRY,8)
        line('Acceptor',root,(x1-.071,y1-.031,1.534),(x1-.043,y1-.031,z+.614),.022,BERRY if i%2 else MINT)
        cylinder('Antenna',root,(x1,y1,.729+z),.034,.293,MOCHI,8)
        star(root,(x1,y1,z+.928),.114,PAPER)
    for k in range(12):
        a=tau*k/12
        cylinder('Light spring',root,(.402*cos(a),.402*sin(a),2.141),.012+.006*(k%3),1.244-.221*(k%3),('73f8ff',FALL,.788),7)
    ring('Lower halo',root,(0,0,2.),.98,.036,MINT)
    ring('Upper halo',root,(0,0,2.117),.66,.018,PAPER)
    suspension=group(root,'Float','04 • Exchange')
    motion(suspension,[(i*3,(0,0,3.51+.183*sin(i*pi/2)),None,None) for i in range(17)])
    jewel=group(suspension,'Kernel','04 • Exchange')
    # The brass gimbal rotates in world Z. Pitch the cube independently.
    revolutions(jewel,UP,3,.829)
    cube=group(jewel,'Packet','04 • Exchange')
    cube.rotation_quaternion=Quaternion((1,0,0),.427)@Quaternion((0,1,0),-.11)
    slab('Core',cube,ZERO,(1.032,)*3,'1b70b1',.086)
    for s in (-1,1):
        for t in (-1,1):
            for j in range(3):
                p=[.551*s,.551*t];p.insert(j,0)
                dims=[.063,.063];dims.insert(j,1.175)
                slab('Data edge',cube,p,dims,MINT,.008)
        for j in range(3):
            dims=[.692,.692];dims.insert(j,.041)
            p=[0.,0.];p.insert(j,.517*s)
            slab('Tile',cube,p,dims,('088ed5',WICK,.422),.014)
            for size,c,offset in [(.406,GLINT,.54),(.188,PAPER,.566)]:
                p[j]=offset*s
                dims=[size,size];dims.insert(j,.034)
                slab('Core tile',cube,p,dims,c,.013)
    for i in range(2):
        axis=group(suspension,'Equator '+str(i),'04 • Exchange')
        axis.rotation_quaternion=Quaternion((0,1,0),(-.53 if i else .617))@Quaternion((1,0,0),1.14 if i else .324)
        r=1.421 if i else 1.16
        ring('Gyro',axis,ZERO,r,.037 if i else .026,GOLD if i else MAUVE,84)
        relay=group(axis,'Route '+str(i),'04 • Exchange')
        revolutions(relay,UP,-5 if i else 8,.962)
        for j in range(3):
            t=tau*j/3
            wire('Arc',relay,[(r*cos(t+a*.044),r*sin(t+a*.044),0) for a in range(15)],.044,MOCHI if i else GLINT)
            slab('Delivery',relay,(r*cos(t),r*sin(t),0),(.127,)*3,GLINT if i else BERRY,.012,t)
    # Two outboard quays at different depths. The gap between the buildings
    # keeps the moon, the cube and the water line visually separate.
    for i,(x,y,z,r,size,floors) in enumerate([(-4.317,12.76,.649,1.622,.773,2),
            (4.52,11.26,.761,1.809,.812,3),(7.83,19.83,1.36,2.747,1.32,3),(-9.1,23.8,1.12,2.073,1.188,3)]):
        quay=group(None,'Pier '+str(i+1),'04 • Exchange',(x,y,0))
        platform(quay,(0,0,z),r)
        pavilion(quay,(0,0,z+.04),size,floors)


def tree(root,p,scale,tint):
    x,y,z=p
    rng=random.Random(623+int(100*x))
    def at(x0,y0,z0):return (x+x0*scale,y+y0*scale,z+z0*scale)
    def twig(a,b0,r):
        line('Orchard bough',root,at(*a),at(*b0),r*scale,BARK,7)
    twig((0,0,0),(.161,.042,.378),.117)
    twig((.161,.042,.378),(-.084,.024,.702),.089)
    twig((-.084,.024,.702),(.041,0,1.204),.069)
    berry=[('85368c','dc3483','fa77ab','ffb599'),('145264','008f9b','14e9c2','86ffe2')][tint]
    lamps=[BERRY,MINT][tint]
    for i,(x1,y1,z1,s0) in enumerate([(-.531,-.06,.772,.378),(.59,-.031,.94,.52),(-.31,.14,1.293,.555),(.124,-.101,1.541,.518)]):
        twig((-.071,.027,.631+.127*i),(x1*.633,y1,z1-.127),.041)
        twig((x1*.633,y1,z1-.127),(x1,y1,z1),.025)
        for j in range(8):
            a,b0=i*.72+2.411*j,-.163+.117*(j%4)
            k=.423+.252*rng.random()
            t=s0*k
            px=x1+cos(a)*s0*.621
            py=y1+sin(a)*s0*.59
            pz=z1+b0
            w=scale*t
            turn('Pixel blossom',root,at(px,py,pz),[(.61*w,-.672*w),(.921*w,-.337*w),(w,.114*w),(.693*w,.393*w),(.35*w,.594*w)],
                 berry[j%4],7,a,True)
            if j%2==0:
                slab('Blossom light',root,at(px+.034,py-t,pz-.012),(.109*w,.119*w,.222*w),lamps,0,a)
            if j%3==0:
                slab('Pixel bud',root,at(px+t,py,pz+.077),(.267*w,)*3,berry[3],.016,a)
        tip=at(x1,y1-.157,z1-.18)
        foot=at(x1,y1-.157,z1-.448)
        line('Lantern cord',root,tip,foot,.008*scale,GOLD)
        cylinder('Tree lantern',root,foot,.059*scale,.131*scale,MOCHI,8)


def gardens():
    for j,(x,y,z,r,h,col) in enumerate([(-2.988,5.856,.71,1.154,1.072,0),(3.064,4.545,.623,.96,1.18,1),
              (-6.594,18.072,4.034,1.413,1.071,1),(5.346,15.853,4.652,1.307,1.174,0),
              (-6.974,9.73,1.225,1.774,1.717,1),(7.861,13.287,1.288,1.803,1.514,0)]):
        suspended=z>4.
        root=group(None,'Orchard '+str(j),'05 • Lantern gardens',(x,y,0))
        if suspended:
            motion(root,[(2*i,(x,y,.21*cos(tau*i/8+j)),None,None) for i in range(25)])
        platform(root,(0,0,z),r,10,(MINT if col else BERRY),suspended)
        tree(root,(.16,0,z),h,col)
        for i in range(8):
            t=tau*i/8
            p0=(.71*r*cos(t),.71*r*sin(t),z)
            turn('Ground cover',root,p0,[(.265,.057),(.245,.214),(.14,.29)],PINE if i%2 else TEAL,8)
            if i%2:slab('Flower',root,(p0[0],p0[1],z+.346),(.089,.091,.162),CORAL,.011,t)


def span(sign):
    # Successive intervals along a gentle banked curve. The vehicles climb
    # above the quay and disappear into the far skyline before looping.
    root=group(None,'Causeway '+str(sign),'06 • Packet traffic')
    def lane(t):
        a=t*1.76
        return Vector((sign*(7.56-5.321*sin(a+.387)),2.66+18.579*t,1.79+.728*sign+.568*cos(4.84*t)+1.126*t))
    landing(sign,lane)
    def section(t):
        p=lane(t)
        side=Vector((1.,-(lane(t+.01).x-p.x)/.18579,0)).normalized()
        return p,side
    def bank(dx,dz):
        return [p+side*dx+Vector((0,0,dz)) for p,side in (section(j/52) for j in range(53))]
    for dx in (-.151,.151):
        wire('Raised transit',root,bank(dx,.042),.051,INK)
        wire('Ready track',root,bank(dx,.083),.021,MOCHI if sign<0 else GLINT)
        wire('Blue steel',root,bank(dx,-.082),.021,MAUVE)
    wire('Fiber',root,bank(0,-.012),.121,TEAL)
    for j in range(36):
        p,side=section(j/35)
        line('Rail tie',root,p-side*.17,p+side*.17,.031,TEAL,6)
        if j%8==0:
            line('Pier',root,(p.x,p.y,.026),p,.092,SHALE)
            cylinder('Foot',root,(p.x,p.y,.421),.239,.846,INK,8)
            cylinder('Marker',root,(p.x,p.y,.803),.247,.081,CYAN,8)
    for i in range(3):
        car=group(None,'Packet '+str((sign,i)),'06 • Packet traffic')
        slab('Shipment',car,ZERO,(.331,.445,.262),'32408b',.041)
        for sz in (-1,1):
            slab('Carrier light',car,(0,sz*.208,0),(.358,.077,.268),GOLD,.018)
        for j in (-1,0,1):
            slab('Louver',car,(0,j*.112,.024),(.347,.051,.221),GLINT if sign<0 else CORAL,.01)
        slab('Code cube',car,(0,0,.15),(.254,.251,.071),PAPER,.016)
        poses=[]
        for j in range(289):
            t=j/6.
            u=(j+i*16)%48/48.
            v=1-u if sign<0 else u
            pos=lane(v)+Vector((0,0,.269))
            f=(lane(v+.02)-lane(v)).normalized()
            orient=f.to_track_quat('Y','Z')
            size=max(.0002,min(1.,u*12,(1-u)*12))
            # Collapse along the rail, hold a guard pose across the seam.
            if j%48==47-16*i:size=.0002
            poses.append((t,pos,orient,size))
        motion(car,poses,'LINEAR')


def outer_quays():
    """Wrap the distant city around the window. Seen mainly when leaning
    sideways or using the inside shot on an ultrawide monitor."""
    rng=random.Random(457266)
    for side in (-1,1):
        for layer,count,dist in [(0,20,42),(1,13,29)]:
            for fan in range(3):
                mid=side*(.581+(fan+.5)*.336)
                block=group(None,f'Outer ward {side} {layer} {fan}','07 • Far district')
                block.rotation_quaternion=Quaternion(UP,-mid)
                for i in range(count):
                    angle=.581+1.008*(i+rng.random()*.38)/count
                    if int((angle-.581)/.336)!=fan:continue
                    skew=side*angle-mid
                    r=dist+rng.uniform(-1.3,1.3)
                    width=1.15+.971*rng.random()
                    height=(.573+.447*rng.random())*(6.15+2.384*sin(angle*13.+side)+2.56*layer)
                    sky_tower(block,rng,(sin(skew)*r,cos(skew)*r,0),width,height,layer,i+fan)
        # A pair of copper antennae, each with its own slow beacon.
        bearing=.969*side+.092
        mast=group(None,'Antenna garden '+str(side),'07 • Far district',
                   (sin(bearing)*20.3,cos(bearing)*20.3,0))
        mast.rotation_quaternion=Quaternion(UP,-bearing)
        height=6.78+side*1.09
        platform(mast,(0,0,.716),1.664,12,MAUVE)
        turn('Antenna trunk',mast,ZERO,[(1.085,.66),(.823,1.23),(.634,3.17),(.272,height-.46),(.302,height)],NIGHT,12)
        for j in range(8):
            a=j*tau/8
            def spire(r,h):return (r*cos(a),r*sin(a),h)
            wire('Light riser',mast,[spire(1.076,.743),spire(.841,1.226),spire(.658,3.183),spire(.276,height-.441)],
                 .032,CYAN if j%2 else MAUVE)
        for dz,r,c in ((-.21,.79,MINT),(0,1.05,BERRY),(.31,.691,MOCHI)):
            cylinder('Relay floor',mast,(0,0,height+dz),r,.144,TEAL,16)
            ring('Office',mast,(0,0,height+dz),r,.035,c,32)
        cylinder('Antenna pin',mast,(0,0,height+1.209),.061,2.171,GOLD,12)
        turn('Aircraft light',mast,(0,0,height+2.313),[(.072,-.176),(.123,-.06),(.094,.04),(.027,.263)],CORAL,10)
        gyro=group(mast,'Dish '+str(side),'07 • Far district',(0,0,height+.894))
        revolutions(gyro,UP,side*2,.176)
        ring('Observatory',gyro,ZERO,1.439,.022,GLINT,56).rotation_euler.x=.366
        for j in [-1,1]:slab('Reflector',gyro,(j*1.439,0,0),(.149,)*3,MOCHI,.018)
        # A fibre loop carries a continuous stream of light between piers.
        piers=group(None,'Outer seawall '+str(side),'07 • Far district')
        for k,w,c in [(0,.118,SHALE),(.082,.027,MAUVE),(.169,.028,CORAL)]:
            arc=[]
            for j in range(69):
                a=side*(.471+j*.01636)
                arc.append((16.74*sin(a),16.74*cos(a),.936+.51*sin(7.*a)+k))
            wire('Fibre loop',piers,arc,w,c)
        for j in range(4,69,8):
            px,py,h=arc[j]
            cylinder('Seawall post',piers,(px,py,h/2),.165,h,SHALE,8)
            cylinder('Quay beacon',piers,(px,py,h+.063),.112,.117,AQUA,8)


def landing(sign,lane):
    """Sort the luminous rail packets at the two ends of the causeway."""
    p=lane(0)
    station=group(None,'Packet office '+str(sign),'06 • Packet traffic',p)
    station.rotation_quaternion=Quaternion(UP,atan2(p.x-lane(.01).x,lane(.01).y-p.y))
    c=CORAL if sign<0 else GLINT
    # The station is tucked just behind the end of the line, keeping the
    # little cars and their entry slot visible in profile from the water.
    cylinder('Pylon',station,(0,-.41,-p.z/2),.361,p.z,INK,12)
    for h in (.151,.329):
        cylinder('Water mark',station,(0,-.41,h-p.z),.39,.06,MAUVE,12)
    cylinder('Fender',station,(0,-.41,-.224),.664,.217,SHALE,12)
    slab('Threshold',station,(0,-.445,-.071),(1.313,1.434,.15),GLASS,.068)
    slab('Ticket office',station,(0,-.836,.484),(.987,.326,.993),NIGHT,.084)
    for j in (-1,1):
        slab('Side wall',station,(j*.454,-.456,.477),(.129,.52,.964),SHALE,.038)
        for n in range(4):
            slab('Packet slot',station,(j*.523,-.454,.179+n*.173),(.028,.329,.084),c if n%2 else MOCHI)
        line('Station column',station,(j*.46,.138,.012),(j*.46,.138,.911),.043,COPPER)
        slab('Entry light',station,(j*.453,.142,.541),(.112,.078,.116),c,.026)
    roof(station,(0,-.349,.937),.882,GLASS,6)
    ring('Receipt',station,(0,-.349,1.398),.209,.027,MOCHI,28)
    lozenge(station,'Token',(0,-.351,1.498),.182,.315,c)
