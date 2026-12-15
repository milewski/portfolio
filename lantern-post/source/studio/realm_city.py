"""The three-dimensional city behind the Digital Haven tide locks.

The harbour has a service canal at low altitude, the monorail at 10 m,
the armillary at 19 m, and rooftop gardens above the traffic. Each quarter
can be isolated in Blender. All animation takes live on named pivots.
"""
from math import sqrt, acos, atan, asin, hypot
from random import Random
from haven_craft import *
from mathutils import Euler

# The first 14 identifiers share the light vocabulary of digital-haven.
# The remaining circuits describe the glass of the orb, gill lights,
# checkpoints, banners and the two animated return doors.
WORLD, PRISM, TARGET, PORTAL, MATRIX, VEIN, POINT = range(15,22)
DARK=('172045',METAL,0)
STEEL=('34385c',METAL,0)
NAVY=('101731',METAL,0)
INK=('0b1230',METAL,0)
GOLD=('bc7652',METAL,0)
JADE=('166981',METAL,0)
SILVER=('adc4d4',METAL,0)
PLUM=('743256',METAL,0)
CORAL=('ff5a86',WICK,.94)
MELON=('ff8979',WICK,.96)
SUNLIT=('ffcb7a',WICK,.98)
LIGHT=('e6faff',WICK,.88)
MINT=('4affe6',WICK,.88)
ICE=('49ddff',WICK,.95)
SAPPHIRE=('4489ff',WICK,.96)
VIOLET=('b483ff',WICK,.88)
SEA=('5dffb5',WICK,.87)
CENTRE=(0.,55.,18.)
Z=(0,0,1)
Y=(0,1,0)
X=(1,0,0)
R=Random(8847)

# Ordered octagonal floor plans leave broad flat faces for the shop fronts.
def corner(w,d,b):
    x,y=w*.5,d*.5
    return [(-x+b,-y),(x-b,-y),(x,-y+b),(x,y-b),(x-b,y),(-x+b,y),(-x,y-b),(-x,-y+b)]


def panelled(name,root,levels,swatch):
    # (centre x, centre y, width, depth, chamfer, elevation)
    vertices=[(u+x,v+y,z) for x,y,w,d,b,z in levels for u,v in corner(w,d,b)]
    return solid(name,root,(0,0,0),vertices,connect(8,len(levels)),swatch)


def frame(obj,w,d,floor,cap):
    obj['clearance']=[float(w*.5),float(d*.5),float(floor),float(cap)]


def plinth(root,w,d,b,z,h,swatch,label='Foundation',off=(0,0)):
    return cut(label,root,(*off,z),corner(w,d,b),h,swatch)


def border(root,w,d,b,z,t,paint,label='Circuit edge',off=(0,0)):
    return wire(label,root,[(off[0]+x,off[1]+y,z) for x,y in corner(w,d,b)],t,paint,True)


def disc(root,p,r,h,c,label='Lens',n=20):
    return cylinder(label,root,p,r,h,c,n)


def tube(root,p,r,t,c,label='Rail',n=48):
    return ring(label,root,p,r,t,c,n,5)


def arcs(root,p,r,lo,hi,t,c,n=24,vertical=False,tag='Filament'):
    x,y,z=p
    pts=[]
    for i in range(n+1):
        a=lo+(hi-lo)*i/n
        pts.append((x+r*cos(a),y if vertical else y+r*sin(a),z+r*sin(a) if vertical else z))
    return wire(tag,root,pts,t,c)


def bead(root,p,r,c,label='Glass',n=12):
    return turn(label,root,p,[(r*cos(a*pi/12),r*sin(a*pi/12)) for a in (-5,-3,-1,1,3,5)],c,n,soft=True)


# Bent glass typography. Each path lives in a 4 by 6 signwriter's grid.
TYPE={
 'A':'0602204246 0444','B':'06003041423303 033344453606','C':'401001051646',
 'D':'06002041452606','E':'40000646 0333','F':'400006 0333','G':'401001051636454323',
 'H':'0006 4046 0343','I':'0040 2026 0646','J':'004045361605',
 'K':'0006 400346','L':'000646','M':'0600234046','N':'06004640','O':'103041453616050110',
 'P':'06003041423303','Q':'103041453616050110 2446','R':'06003041423303 2346',
 'S':'40100102133344453606','T':'0040 2026','U':'000516364540','V':'002640',
 'W':'0006234640','X':'0046 4006','Y':'002340 2326','Z':'00400646','+':'0343 2125',
 '0':'103041453616050110 0541','1':'012026 0646','2':'0110304142230546',
 '3':'003041423344453606 1333','4':'3036 20040444','5':'4000033344453606',
 '6':'40100105163645443303','7':'004016','8':'103041423313020110 1304051636454433',
 '9':'0646401001021343','/':'0640','<':'400346','>':'004306','-':'0343'
}


def glass(root,word,p,size,c,yaw=0,weight=.048,vertical=False,tag='Glass letters'):
    # Local front normal points towards -Y. All miter corners are reused.
    x,y,z=p
    step=size/6
    for i,ch in enumerate(word):
        if ch==' ':continue
        for path in TYPE[ch].split():
            pts=[]
            for a,j in zip(path[::2],path[1::2]):
                dx=(int(a)-2)*step
                dz=(3-int(j))*step
                if vertical:dz+=(len(word)*.5-.5-i)*size*1.34
                else:dx+=(i-len(word)*.5+.5)*size*1.063
                point=(x+cos(yaw)*dx,y+sin(yaw)*dx,z+dz)
                if not pts or point!=pts[-1]:pts.append(point)
            loop=pts[0]==pts[-1]
            wire(tag+' '+ch,root,pts[:-1] if loop else pts,size*weight,c,loop,1)


def daytime():
    env=group(None,'Sky vault','00 | Water and horizon',(0,55,0))
    turn('Vault of light',env,(0,0,0),[(206,-35),(206,70),(161,128),(89,191),(2,220)],
         ('19234c',CLOUD,.22),48,soft=True)
    sea=group(None,'Mirror sea','00 | Water and horizon',(0,55,0))
    # The water in Blender is a separate sealed sheet of dark glass.
    slab('Tidal basin',sea,(0,0,-.08),(278,298,.16),('072148',TIDE,.16))
    skyline=group(None,'Long shore','01 | Horizon')
    # Two irregular bands of distant rack towers with spires and aerials.
    for count,rad,depth in [(86,79.,10.),(92,97.,12.)]:
        for i in range(count):
            a=i*tau/count+R.uniform(-.02,.02)
            rr=rad+R.uniform(-4,6)
            h=R.uniform(18.,60.) if rad>85 else R.uniform(6.,33.)
            x,y=rr*cos(a),55+rr*sin(a)*1.39
            w,d=R.uniform(3.3,8),R.uniform(3.5,depth)
            c=R.choice(['152550','242958','302452','272553','123362'])
            block=('Horizon tower',skyline,(x,y,h/2-.22),(w,d,h),(c,WINDOW,.16))
            slab(*block)
            slab('Beacon strip',skyline,(x,y,h-.27),(w+.04,d+.04,.092),R.choice([VIOLET,ICE,CORAL,SAPPHIRE]))
            if i%3==0:
                slab('Crown',skyline,(x,y,h+1.79),(w*.59,d*.64,4.24),STEEL)
                mast(skyline,x,y,h+3.77,R.uniform(2.,8.),R.choice([CORAL,MINT]))
    # Two cut suns at opposite horizons give pilots a bearing at a glance.
    for i,(yaw,r,z,col) in enumerate([(-.295,19,69,'ff859e'),(pi+.418,18,67,'ffcf94')]):
        sun=group(None,['Dawn','Twin star'][i],'00 | Water and horizon',
                  (-162*sin(yaw),55+162*cos(yaw),z))
        sun.rotation_quaternion=Quaternion(Z,yaw)
        orb=cylinder('Striped horizon',sun,(0,0,0),r,.291,(col,SUN,.89),112,True)
        for j in (1.07,1.115,1.375):
            tube(sun,(0,0,0),r*j,.105,(col,WICK,.62),'Halo',108).rotation_euler.x=pi/2
    # Tiny prismatic pilots at different altitudes give parallax over roofs.
    lights=group(None,'Night signals','01 | Horizon')
    for i in range(244):
        r=R.uniform(61.,162.)
        a=R.uniform(0,tau)
        h=R.uniform(17.,97.)
        point=(r*cos(a),55+r*sin(a),h)
        c=R.choice(['ffa392','55fff4','759eff','d7e4ff'])
        slab('Sky signal',lights,point,(.093,.093,.179),(c,POINT,1.))


def mast(o,x,y,z,h,c):
    if o.get('Layer')!='01 | Horizon':
        support=group(o,'Aerial '+o['Harbor'],o['Layer'],(x,y,z))
        frame(support,.394,.394,0,h+.113)
    turn('Transceiver',o,(x,y,z),[(.191,0),(.158,h*.23),(.095,h*.34),(.052,h)],STEEL,8)
    for i in (0.,.4):
        disc(o,(x,y,z+h*(1-i)),.088,.21,c,'Aerial warning',8)


def deck(o,w,d,tint):
    plinth(o,w+.38,d+.38,.88,.07,1.24,NAVY,'Floating caisson')
    plinth(o,w+.51,d+.51,.87,.716,.198,STEEL,'Maintenance walk')
    border(o,w+.54,d+.54,.86,.618,.058,tint,'Running light')
    for sign in (-1,1):
        for side in (-1,1):
            x,y=sign*(w*.5-.46),side*(d*.5-.39)
            disc(o,(x,y,.78),.196,.61,DARK,'Mooring')
            disc(o,(x,y,1.101),.134,.052,SUNLIT,'Pilot lamp')


def tower(o,w,d,h,swatch,tint,kind):
    # A two-stage service plinth and a narrower setback crown.
    deck(o,w,d,tint)
    facade=(swatch,WINDOW,.24)
    a,b=w*.5,d*.5
    cham=min(w,d)*.135
    inset=1.12 if kind%2==0 else 1.83
    top=h-inset-1
    levels=[(0,0,w,d,cham,.678),(0,0,w,d,cham,2.9),
            (0,0,w-.65,d-.65,cham,3.47),(0,0,w-.65,d-.65,cham,top-.31),
            (0,0,w-1.37,d-1.37,cham-.22,top+.39)]
    panelled('Glass atrium',o,levels,facade)
    plinth(o,w-1.456,d-1.456,cham-.21,h-inset*.5-.44,inset+.889,DARK,'Penthouse')
    border(o,w-1.24,d-1.24,cham-.21,h-.03,.095,tint,'Crown')
    for z in (2.97,top-.38):
        plinth(o,w-.113,d-.113,cham,z,.24,STEEL,'Brace')
        border(o,w-.048,d-.048,cham,z+.079,.049,tint)
    for s in (-1,1):
        # The two banks of pilasters stand proud of the glass.
        for m in (-1,1):
            x,y=s*(a-.334),m*(b-.39-cham)
            slab('Spandrel',o,(x,y,h/2),(.391,.65,h-.64),STEEL)
            slab('Current',o,(x+s*.21,y,h/2),(.05,.138,h-1.2),(tint[0],FALL,.87))
        off=(s*(a-cham-.604),0)
        for sign in (-1,1):
            slab('Upright',o,(off[0],sign*(b-.34),h*.49),(.28,.38,h-.64),NAVY)
    if kind%3==0:
        # Cantilevered blocks with rooftop radio fins.
        for j in range(4):
            z=4.62+j*(top-5.4)/4
            slab('Service floor',o,(0,0,z),(w-.108,d-.108,.235),NAVY)
        for j in range(5):
            slab('Thermal fin',o,((j-2)*.53,0,h+.7-.169*abs(j-2)),(.25,d*.59,2.06-.32*abs(j-2)),STEEL)
    elif kind%3==1:
        x=.43
        turn('Roof beacon',o,(x,0,h),[(w*.27,0),(w*.25,.57),(w*.19,1.3)],DARK,16)
        for j in range(3):
            tube(o,(x,0,h+.25+.331*j),w*(.277-.028*j),.065,tint,'Rotary marker',28)
    else:
        slab('Server loft',o,(0,.581,h+.596),(w*.64,d*.52,1.47),facade)
        for i in (-1,1):
            slab('Finial',o,(i*w*.29,.42,h+.846),(.24,d*.4,2.11),SILVER)
    mast(o,-w*.299,d*.222,h,2.25+(kind%4)*.92,MELON)
    frame(o,w+.61,d+.61,-1,h+1.983)
    if abs(o.location.x)<43 and 0<o.location.y<110:storefront(o,w,d,h,tint,kind)


def needle(o,w,d,h,swatch,tint,kind):
    deck(o,w,d,tint)
    r=min(w,d)*.433
    turn('Cloud spindle',o,(0,0,0),[(r,.674),(r,2.8),(r*.796,3.33),
         (r*.795,h-3.67),(r*.56,h-2.68),(r*.386,h-.65),(.22,h+.02)],(swatch,WINDOW,.28),20)
    for k in range(10):
        a=tau*k/10
        line('Lift',o,(r*.805*cos(a),r*.805*sin(a),3.39),
             (r*.805*cos(a),r*.805*sin(a),h-3.68),.097,NAVY,6)
    for z in (2.51,h*.48,h*.78,h-3.71):
        disc(o,(0,0,z),r*.97,.49,STEEL,'Observation deck',24)
        tube(o,(0,0,z+.199),r*.982,.072,tint,'Ledge',32)
    turn('Scanner',o,(0,0,h-3.32),[(r*.77,.185),(r*1.04,.582),(r,1.491),(r*.75,1.87)],NAVY,32)
    for j in range(3):
        tube(o,(0,0,h-2.574+.264*j),r*1.038,.058,tint,'Signal',32)
    mast(o,0,0,h,4.616,CORAL)
    frame(o,w+.518,d+.518,-1,h+.7)


def signage(o,word,x,y,z,yaw,tint,w=.887):
    span=w*1.063*(len(word)+.179)
    face=(sin(yaw),-cos(yaw))
    slab('Enamel',o,(x,y,z),(span+.31,.217,1.503*w),DARK,0,yaw)
    for s in (-1,1):
        slab('Backlight',o,(x,y,z+s*w*.794),(span+.38,.261,.053),tint,0,yaw)
    glass(o,word,(x+face[0]*.14,y+face[1]*.14,z),w,tint,yaw,.057)


def pagoda(o,w,d,h,swatch,tint,kind):
    deck(o,w,d,tint)
    count=max(2,int(h/3))
    for i in range(count):
        z=.804+i*3.02
        a,b=w-i*.548,d-i*.55
        plinth(o,a*.668,b*.668,.36,z+1.34,2.828,(swatch,WINDOW,.189),'Lantern hall')
        for side in (-1,1):
            for end in (-1,1):
                x,y=side*a*.309,end*b*.304
                slab('Lacquer column',o,(x,y,z+1.332),(.236,.237,2.769),PLUM)
                turn('Lampion',o,(side*a*.36,end*b*.37,z+1.721),
                     [(.112,-.388),(.247,-.245),(.247,.244),(.112,.388)],
                     SUNLIT if (i+kind)%2==0 else CORAL,10,soft=True)
                px,py=side*a*.36,end*b*.37
                line('Lantern cord',o,(px,py,z+2.031),(px,py,z+2.681),.036,GOLD,8)
                for dz in (1.367,2.064):
                    disc(o,(px,py,z+dz),.14,.077,GOLD,'Lantern cap',12)
        # A shallow double curvature in each hip and raised eave tips.
        for j in range(4):
            theta=j*pi/2
            p,q=(a,b) if j%2==0 else (b,a)
            def offset(x,y,u):
                return x*cos(theta)-y*sin(theta),x*sin(theta)+y*cos(theta),u+z
            pts=[]
            for dz in (0.,.178):
                for t in (0.,.51,1.):
                    for k in (-1.,-.6,0.,.6,1.):
                        pts.append(offset((.5-.204*t)*p*k,-(.5-.204*t)*q,2.192+dz+.713*t*t+.394*abs(k)**3*(1-t)))
            faces=[]
            for a0 in (0,15):
                for row in (0,5):
                    for k in range(4):
                        n=a0+row+k
                        face=(n,n+1,n+6,n+5)
                        faces.append(face if a0 else face[::-1])
            contour=[0,1,2,3,4,9,14,13,12,11,10,5]
            for n,m in zip(contour,contour[1:]+contour[:1]):faces.append((n,m,m+15,n+15))
            solid('Swept roof',o,(0,0,0),pts,faces,JADE if i%2 else STEEL)
            wire('Edge trace',o,pts[15:20],.06,tint)
    mast(o,0,0,count*3.02+.86,3.32,SUNLIT)
    frame(o,w+.51,d+.51,-1,count*3.02+1.13)

def metropolis():
    # Alternating rooflines form broad crossings through the two dense banks.
    # The intervening 6–11 metre alleys can all be flown at canal height.
    chart=[
       (-12,  9, 9, 9,14,'D','14516b',ICE,'CLOUD'),
       ( 13, 10,10,10,11,'P','603355',CORAL,''),
       (-15, 23,11,10,21,'N','234072',VIOLET,''),
       ( 13, 24,10,11,32,'D','283763',MINT,'DNS'),
       (-14, 40,10,11,28,'D','433260',CORAL,'443'),
       ( 15, 41,10,11,14,'P','722f5d',SUNLIT,''),
       (-19, 55, 9,10,18,'P','4c3162',SUNLIT,''),
       ( 19, 55, 9,10,24,'N','153a65',SAPPHIRE,''),
       (-14, 70,11,10,15,'N','223a6e',MINT,''),
       ( 14, 69,10,10,29,'D','264476',VIOLET,'SSH'),
       (-13, 86, 9,11,31,'D','31335a',SAPPHIRE,'EDGE'),
       ( 14, 87,11,10,22,'N','462359',CORAL,''),
       (-13,100,10,10,13,'P','4d2a48',MELON,''),
       ( 12,100, 9, 9,16,'D','1d4d68',MINT,'CACHE'),
       (-29,  7,10, 9,23,'N','245079',ICE,''),
       (-31, 25,12,11,32,'D','4d254d',MELON,'TLS'),
       (-31, 41,11,11,18,'P','4e265a',CORAL,''),
       (-34, 55,10,10,39,'D','262951',VIOLET,'GPU'),
       (-31, 69,11,10,27,'N','3c295d',VIOLET,''),
       (-30, 86,11,11,17,'P','323771',MINT,''),
       (-28,102,11,12,24,'D','352963',ICE,'NODE'),
       ( 29,  7, 9,10,27,'D','372865',VIOLET,'HTTP'),
       ( 31, 24,11,10,16,'P','663459',CORAL,''),
       ( 31, 40,11,11,31,'N','173459',ICE,''),
       ( 34, 55,11,10,42,'D','214569',MINT,'AI'),
       ( 30, 70,11,11,19,'P','55306e',MELON,''),
       ( 31, 86,11,11,33,'D','462854',CORAL,'WIFI'),
       ( 29,102, 9,10,18,'N','362573',VIOLET,'')
    ]
    for side in (-1,1):
        for j in range(10):
            a=R.choice([MINT,VIOLET,ICE,MELON,SAPPHIRE])
            chart.append((side*(52+R.randint(-2,2)),4+11*j,9,8,R.randint(19,46),
                          R.choice(['D','N']),'2e325e',a,''))
        for j in range(6):
            chart.append((-39+15*j,55+68*side,10,10,R.randint(14,32),
                          R.choice(['N','D']),'1a355b',R.choice([MELON,MINT,VIOLET]),''))
    for i,(x,y,w,d,h,kind,col,tint,word) in enumerate(chart):
        layer='02 | West bank' if y<40 else '03 | Junction' if y<72 else '04 | East bank'
        if abs(x)>43 or y<0 or y>110:layer='01 | Horizon'
        tag=word or ('Plaza' if kind=='P' else 'Terminal')
        o=group(None,f'{tag} {i+1:02d}',layer,(x,y,0))
        {'D':tower,'N':needle,'P':pagoda}[kind](o,w,d,h,col,tint,i)
        if word:
            s=1 if x>0 else -1
            signage(o,word,-s*(w/2+.156),2.096 if y<12 else -2.096 if y>96 else 0,5.082,-s*pi*.5,tint,.955)
            face=(1 if y>55 else -1)
            signage(o,word,0,face*(d/2+.162),h*.66,pi if face>0 else 0,tint,.991)
            if h>17:
                # Scan strip in glass below the large radiator panel.
                for j in range(4):
                    slab('Vertical code',o,(-s*(w*.5-.242),-1.03+j*.437,h*.672),
                         (.33,.181,h*.342),('45cee8' if i%2 else 'f365af',MATRIX,.75))
    for i,(x,y,a,tint) in enumerate([
         (-22.82,31,0,ICE),(22.82,30,pi,CORAL),(-22.82,77,0,MELON),(22.82,77,pi,MINT),
         (-21.6,95,pi,VIOLET),(21.6,15,0,MINT)]):
        # Lantern moorings. A forked branch carries the suspended leaves
        # above an enamel reservoir. The fronds are tapered quadrilateral fans.
        o=group(None,f'Lantern tree {i+1}','05 | Canopy',(x,y,0))
        w=2.77
        disc(o,(0,0,.278),1.37,.784,DARK,'Basin',20)
        disc(o,(0,0,.715),1.24,.17,JADE,'Moss',20)
        tube(o,(0,0,.62),1.33,.069,tint)
        line('Bole',o,(0,0,.712),(.086,.11,2.21),.105,GOLD)
        for j in range(7):
            angle=a+j*tau/7
            r=1.14+.165*cos(j*1.7)
            end=(r*cos(angle),r*sin(angle),2.51+.114*sin(j*1.723))
            wire('Petiole',o,[(.05,.079,1.51),(.29*cos(angle),.29*sin(angle),2.23),end],.052,GOLD)
            for k in range(5):
                theta=angle-.87+k*.435
                p0=Vector(end)
                p1=Vector(end)+Vector((.64*cos(theta),.64*sin(theta),.473))
                p2=Vector(end)+Vector((1.14*cos(theta),1.14*sin(theta),.076))
                side=Vector((-.183*sin(theta),.183*cos(theta),0))
                v=[tuple(p+side*s) for p,t in ((p0,.13),(p1,1),(p2,.036)) for s in (-t,t)]
                v+=[(u,vv,h+.053) for u,vv,h in v]
                faces=[(0,1,3,2),(2,3,5,4),(6,8,9,7),(8,10,11,9)]
                rim=[0,2,4,5,3,1]
                for n,m in zip(rim,rim[1:]+rim[:1]):faces.append((n,m,m+6,n+6))
                solid('Neon palm',o,(0,0,0),v,faces,(tint[0],PRISM,.34))
            bead(o,(end[0],end[1],end[2]-.19),.153,SUNLIT,'Pulse berry',8)
        frame(o,3.42,3.42,-1,3.01)


def locks():
    for i,(y,name,paint) in enumerate([(0,'WEST',ICE),(110,'EAST',MELON)]):
        lock=group(None,name+' lock','06 | Tide locks',(0,y,0))
        lock.rotation_quaternion=Quaternion(Z,pi*(1-i))
        # The round door is a physical, layered iris. Its glass faces the
        # interior of the basin, with low ramps and a waterline pilot light.
        lock['gateway']=name.lower()
        lock['emitter']='door'+str(i)
        r=4.35
        for j,(radius,depth,c) in enumerate([(4.75,.46,NAVY),(5.18,.229,STEEL),
                (5.38,.083,paint),(4.31,.094,paint),(4.48,.076,SILVER),(4.97,.053,GOLD)]):
            tube(lock,(0,-.096*j,3.86),radius,depth,c,'Lock ring',88).rotation_euler.x=pi/2
        for j in range(48):
            a=j*tau/48
            rad=5.12
            if sin(a)<-.69:continue
            x,z=rad*cos(a),3.86+rad*sin(a)
            ob=slab('Receiver',lock,(x,-.513,z),(.17,.166,.572 if j%4==0 else .336),
                    LIGHT if j%4==0 else paint)
            ob.rotation_euler.y=pi*.5-a
        for s in (-1,1):
            plinth(lock,2.513,2.42,.398,1.521,3.75,DARK,'Abutment',(s*4.87,0))
            for j in range(5):
                slab('Ballast',lock,(s*4.873,-1.231,.531+j*.478),(1.48,.2,.135),
                     paint if j%2 else STEEL)
        signage(lock,name,0,-.685,9.638,0,paint,.973)
        cylinder('Tide mirror',lock,(0,0,3.86),4.397,.216,(paint[0],PORTAL,1.),88,True)
        for j in range(3):
            yy=-2.01-j*1.36
            for s in (-1,1):
                line('Tide arrow',lock,(0,yy,.137),(.661*s,yy-.486,.137),.075,paint)


def globe_path(points,r):
    # Longitude, latitude on a sphere with the prime meridian at the quay.
    pts=[]
    for i,(a,b) in enumerate(points):
        if i:
            n=max(1,round(hypot(a-x,b-y)/3.85))
            for j in range(n):
                lon,lat=radians(x+(a-x)*j/n),radians(y+(b-y)*j/n)
                pts.append((r*sin(lon)*cos(lat),-r*cos(lon)*cos(lat),r*sin(lat)))
        x,y=a,b
    lon,lat=radians(x),radians(y)
    pts.append((r*sin(lon)*cos(lat),-r*cos(lon)*cos(lat),r*sin(lat)))
    return pts


def hub():
    pivot=group(None,'Internet exchange','07 | Exchange',CENTRE)
    pivot['emitter']='relay'
    # The canal and the whole carriageway through the hub pass beneath it.
    frame(pivot,22.7,22.7,-10.32,10.36)
    ball=group(pivot,'Atlas','07 | Exchange')
    revolutions(ball,Z,-1,radians(-39))
    r=6.88
    turn('Holography glass',ball,(0,0,0),[(r*cos(j*pi/64),r*sin(j*pi/64))
         for j in range(-31,32)],('104377',WORLD,.52),96,soft=True)
    for j in range(-4,5):
        a=j*pi/10
        tube(ball,(0,0,r*sin(a)),r*cos(a)+.024,.024,('6abffc',WICK,.42),'Latitude',72)
    for j in range(8):
        ob=tube(ball,(0,0,0),r+.025,.024,('6abffc',WICK,.44),'Meridian',80)
        ob.rotation_euler=Euler((pi/2,0,j*pi/8))
    # Hand plotted coastlines of six continuous landmasses.
    coasts=[
      [(-165,61),(-152,69),(-137,69),(-125,72),(-96,75),(-83,66),(-95,55),(-83,52),
       (-73,64),(-58,52),(-74,41),(-81,31),(-81,26),(-87,30),(-97,28),(-94,19),
       (-85,20),(-82,9),(-91,14),(-105,20),(-116,32),(-125,46),(-130,53),(-147,59),(-165,61)],
      [(-79,8),(-72,12),(-61,10),(-51,3),(-35,-7),(-41,-21),(-52,-33),
       (-62,-42),(-67,-54),(-73,-51),(-72,-34),(-75,-18),(-81,-6),(-79,8)],
      [(-17,15),(-16,27),(-7,36),(8,37),(13,31),(28,32),(32,29),(43,13),(51,11),
       (42,1),(40,-13),(34,-24),(25,-34),(17,-34),(11,-18),(13,-2),(9,5),(-6,5),(-17,15)],
      [(-10,36),(-9,44),(0,45),(5,53),(13,55),(5,60),(20,70),(37,68),(43,62),
       (61,69),(72,73),(109,76),(123,73),(135,70),(150,71),(169,66),(151,59),
       (144,51),(137,54),(128,42),(122,40),(121,30),(111,21),(106,12),(99,14),
       (94,21),(87,22),(79,8),(70,21),(60,26),(52,27),(54,17),(44,13),
       (35,30),(36,35),(27,37),(21,41),(26,45),(16,46),(10,43),(4,42),(-10,36)],
      [(112,-22),(121,-18),(128,-14),(136,-16),(143,-11),(153,-27),(149,-38),(139,-36),
       (132,-31),(119,-35),(113,-31),(112,-22)],
      [(-53,60),(-61,68),(-69,77),(-46,83),(-20,78),(-25,69),(-41,60),(-53,60)],
      [(130,32),(135,34),(141,42),(144,44)],[(47,-14),(51,-16),(46,-25),(44,-21),(47,-14)],
      [(99,3),(107,-6),(116,-8)],[(140,-6),(151,-8),(145,-4),(140,-6)]]
    for j,coast in enumerate(coasts):
        closed=coast[0]==coast[-1]
        points=globe_path(coast,r+.078)
        wire('Shoreline',ball,points[:-1] if closed else points,.064,MINT,closed,1)
    sites=[(-122,38),(-46,-23),(-74,41),(-1,51),(13,52),(37,55),(121,31),(139,36),(77,29),(151,-34),(104,1),(18,-34)]
    for i,point in enumerate(sites):
        bead(ball,globe_path([point],r+.135)[0],.129,SUNLIT,'Internet point',10)
    for p,q in [(0,2),(1,2),(2,3),(3,4),(3,11),(4,5),(5,6),(7,6),(7,9),(6,10),(10,8),(11,8),(9,10)]:
        a,b=[Vector(globe_path([sites[k]],r+.145)[0]) for k in (p,q)]
        pts=[tuple(a.lerp(b,i/20).normalized()*(r+.128+.875*sin(pi*i/20))) for i in range(21)]
        wire('Backbone',ball,pts,.031,MELON)
    for j,(z,a,loops,paint) in enumerate([(0,.412,2,ICE),(.19,-.42,-2,CORAL)]):
        axle=group(pivot,'Declination '+str(j),'07 | Exchange',(0,0,z))
        axle.rotation_quaternion=Quaternion(Y,a)@Quaternion(X,.35+j*.2)
        ringlet=group(axle,'Satellite '+str(j),'07 | Exchange')
        revolutions(ringlet,Z,loops)
        radius=9.003+j*.861
        tube(ringlet,(0,0,0),radius,.111,STEEL,'Orbit',96)
        tube(ringlet,(0,0,0),radius-.169,.041,paint,'Signal',96)
        for k in range(3):
            a=k*tau/3
            arcs(ringlet,(0,0,0),radius+.264,a,a+.97,.089,paint)
            x,y=(radius+.21)*cos(a),(radius+.21)*sin(a)
            bead(ringlet,(x,y,0),.39,paint,'Transponder')
            for s in (-1,1):
                slab('Solar array',ringlet,(x+.854*s*cos(a),y+.854*s*sin(a),0),(.873,.641,.12),SAPPHIRE,0,a)
    for s in (-1,1):
        for i in range(3):
            tube(pivot,(0,0,s*(7.623+.52*i)),4.88-i*.902,.071+i*.019,
                 ICE if i%2==0 else VIOLET,'Flux',72)

def skyway():
    # Circular shared datum for both banking traffic and the express cars.
    # A narrow rail and sparse hangers keep the canal open below.
    base=group(None,'Line 443','08 | Rapid transit',(0,55,10.374))
    r=11.454
    base['track_radius']=r
    for dr,z,w,c in [(0,-.32,.249,NAVY),(-.417,0,.059,ICE),(.417,0,.059,MINT),
                      (0,-.023,.226,STEEL),(0,-.622,.063,VIOLET)]:
        tube(base,(0,0,z),r+dr,w,c,'Loop track',172)
    for j in range(92):
        a=j*tau/92
        x,y=r*cos(a),r*sin(a)
        slab('Tie',base,(x,y,-.18),(1.19,.246,.186),DARK,0,a)
        if j%23==0:
            # Distant stop lamps over the central underpasses.
            disc(base,(x,y,-.687),.342,.076,SUNLIT)
    for j in (0,1,3,4,5,7):
        a=j*tau/8
        support=group(None,'Guide pier '+str(j+1),'08 | Rapid transit',(r*cos(a),55+r*sin(a),0))
        frame(support,1.83,1.83,-1,10.4)
        turn('Maglev column',support,(0,0,0),[(.906,-.41),(.906,.51),(.734,.873),(.533,1.1),
             (.431,8.619),(.528,8.844),(.895,9.692),(.884,9.851)],STEEL,12)
        for k in range(4):
            tube(support,(0,0,1.107+k*.121),.549,.032,MINT if j%2 else MELON,'Gantry code',24)
            tube(support,(0,0,8.994+k*.121),.642+k*.057,.031,ICE,'Magnetic guide',24)
            theta=a+k*pi*.5+.21
            u,v=cos(theta),sin(theta)
            line('Glass cable',support,(.513*u,.513*v,1.631),(.464*u,.464*v,8.711),.052,
                 ('68f7ff' if k%2 else '96b4ff',FALL,.63),6)
        for m in (-1,1):
            line('Truss',support,(0,0,7.063),(-sin(a)*1.798*m,cos(a)*1.798*m,9.92),.15,DARK,10)
    halo=group(base,'Monorail','08 | Rapid transit')
    revolutions(halo,Z,3,-pi*.467)
    for j in range(4):
        a=-j*.414
        car=group(halo,'Express '+str(j+1),'08 | Rapid transit',(r*cos(a),r*sin(a),0))
        if j==0:car['emitter']='train'
        car.rotation_quaternion=Quaternion(Z,a)
        outline=[(-.562,-2.098),(.562,-2.098),(.682,-1.89),(.681,1.62),(.45,2.09),
                 (0,2.27),(-.45,2.09),(-.681,1.62),(-.682,-1.89)]
        cut('Carriage',car,(0,0,.917),outline,1.297,SILVER,.075)
        cut('Panoramic screens',car,(0,0,1.063),[(x*1.027,y*1.02) for x,y in outline],.509,INK,.042)
        for s in (-1,1):
            for k in range(5):
                y=(k-2)*.746
                slab('Stanchion',car,(s*.705,y,1.065),(.05,.076,.499),STEEL)
                slab('Train light',car,(s*.71,y-.24,1.17),(.032,.304,.062),MINT)
            slab('Running lights',car,(s*.685,-.065,.511),(.052,3.583,.143),CORAL)
            disc(car,(.449*s,1.714,.617),.135,.654,LIGHT,'Headlight').rotation_euler.x=pi/2
        plinth(car,.959,3.21,.219,1.628,.146,DARK,'Driver')
        for k in range(3):
            slab('Collector',car,(0,-.885+.383*k,1.751),(.748,.098,.144),STEEL)
    # Each air lane has its own direction, speed and signal colour. The
    # vehicles yaw with the route and hang two small fins under their keel.
    for i,(radius,z,loops,paint,count) in enumerate([
        (7.04,6.623,4,MINT,3),(10.97,29.73,-3,ICE,4),(24.322,34.82,2,SUNLIT,6),
        (36.855,45.62,-2,VIOLET,5),(41.264,40.294,2,CORAL,9)]):
        o=group(None,'Packet lane '+str(i+1),'09 | Packets',(0,55,z))
        revolutions(o,Z,loops,i*2.41)
        for j in range(count):
            a=j*tau/count+.137*sin(j*2.831)
            p=(radius*cos(a),radius*sin(a),.164*cos(j*5.17))
            mover=group(o,f'Packet {i+1}.{j+1}','09 | Packets',p)
            mover.rotation_quaternion=Quaternion(Z,a+(pi if loops<0 else 0))@Quaternion(Y,.178)
            panelled('Air taxi',mover,[(0,0,.48,1.365,.139,-.226),(0,0,.797,1.764,.247,-.016),
                     (0,0,.68,1.542,.193,.136)],STEEL if j%2 else PLUM)
            panelled('Crosswind shield',mover,[(0,.067,.616,1.262,.187,.11),(0,-.024,.473,.69,.148,.344)],
                     (paint[0],PRISM,.418))
            for s in (-1,1):
                wire('Exhaust',mover,[(s*.212,-.862,.024),(s*.212,-1.221,.024),(s*.212,-1.97,.024)],.042,paint)
                slab('Lamp',mover,(s*.228,.78,.042),(.119,.194,.074),LIGHT)
                slab('Winglet',mover,(s*.39,-.271,-.171),(.072,.516,.267),DARK)
            slab('Rear light',mover,(0,-.808,.032),(.565,.206,.082),paint)


def manta(part,side):
    # Two moving joints per wing. Matched rows at the elbow make the
    # stained-glass web meet without any detached fins at full extension.
    outline=[(0,1.022,-1.26,.163),(.58,1.04,-1.144,.147),(1.27,.952,-.791,.11),
             (2.067,.523,-.858,.066),(2.92,-.12,-1.047,.047),(3.44,-.728,-1.368,.018),
             (3.646,-1.16,-1.452,.012)]
    root=group(part,'Wing hinge '+str(side),'10 | Sky ray',(.402*side,0,0))
    tip=group(root,'Wing curl '+str(side),'10 | Sky ray',(2.067*side,0,0))
    for j,(bone,start,end,dx) in enumerate([(root,0,4,0),(tip,3,7,2.067)]):
        sections=outline[start:end]
        v=[]
        for x,a,b,h in sections:
            u=.5*(a+b)
            for y,z in [(a,0),(.57*a+.43*u,h*.783),(u,h),(.57*b+.43*u,h*.62),(b,0),
                        (.58*b+.42*u,-.676*h),(u,-h),(.58*a+.42*u,-.742*h)]:
                v.append((side*(x-dx),y,z))
        f=connect(8,len(sections))
        if side<0:f=[face[::-1] for face in f]
        solid('Enameled wing',bone,(0,0,0),v,f,('3ca4d7',PRISM,.69),0,True)
        for k in (0,2,4):
            wire('Wing vein',bone,[v[8*l+k] for l in range(len(sections))],.037,MINT if k!=2 else VIOLET)
        for k in range(len(sections)-1):
            x,a,b,h=sections[k]
            if x<.25:continue
            bead(bone,(side*(x-dx),(.6*a+.4*b),h*.96),.061,MELON,'Gill light',8)
        motion(bone,[(i*.25,None,Quaternion(Y,side*(.419 if j==0 else .561)*sin(i*tau/12-j*.98)),None)
                     for i in range(193)])


def fauna():
    trail=group(None,'Patrol','10 | Sky ray',(0,55,0))
    revolutions(trail,Z,1,2.117)
    # The glass ray swims high over the inward tiers. It dives towards
    # the gateway on each crossing and banks away from the roofline.
    o=group(trail,'Glass manta','10 | Sky ray',(34,0,36))
    o['emitter']='ray'
    motion(o,[(i*.5,(34,0,38.26+6.866*cos(tau*i/48+4.234)),Quaternion(X,-.302*sin(i*tau/48+4.234)),None)
              for i in range(97)])
    rings=[(-1.87,.078,.079),(-1.38,.237,.149),(-.619,.518,.27),(.297,.739,.356),
           (1.082,.652,.277),(1.334,.448,.161),(1.437,.187,.073)]
    v=[(x*cos(i*tau/16),y,-z*sin(i*tau/16)) for y,x,z in rings for i in range(16)]
    solid('Dorsal mantle',o,(0,0,0),v,connect(16,len(rings)),('237dbd',PRISM,.76),0,True)
    for s in (-1,1):
        manta(o,s)
        bead(o,(.469*s,1.091,.187),.156,INK,'Eye')
        bead(o,(.491*s,1.209,.231),.07,LIGHT,'Lens')
        wire('Cephalic fin',o,[(.384*s,1.097,.101),(.522*s,1.475,.062),(.747*s,1.718,.091)],.08,MINT)
    parent=o
    for j in range(5):
        t=group(parent,'Tail '+str(j+1),'10 | Sky ray',(0,-1.728 if j==0 else -.652,0))
        line('Sting',t,(0,0,0),(0,-.669,0),.064-j*.008,VIOLET if j==4 else MINT,8)
        motion(t,[(i*.25,None,Quaternion(Z,.226*sin(i*tau/12-j*.752)),None) for i in range(193)])
        parent=t


def marker():
    # A continuous low route is flyable from either lock. All checkpoints
    # are native rings with a clear inner diameter and a spinning crown.
    for j,(x,y,z) in enumerate([(0,13,3.25),(0,31,3.25),(0,55,3.25),(0,79,3.25),(0,97,3.25)]):
        o=group(None,f'Beacon {j+1}','11 | Slipstream',(x,y,z))
        o['checkpoint']=j+1
        o.rotation_quaternion=Quaternion(X,pi*.5)
        tube(o,(0,0,0),2.875,.126,STEEL,'Flight collar',64)
        tube(o,(0,0,0),2.688,.052,('6affe9',TARGET,.94),'Entry stripe',64)
        for s in (-1,1):
            wire('Strut',o,[(s*2.132,-1.934,0),(s*2.132,-3.127,0),(s*2.814,-3.127,0)],.128,DARK)
            slab('Grounding pad',o,(s*2.338,-3.072,0),(1.104,.318,.958),NAVY)
            slab('Yard light',o,(s*2.338,-2.895,0),(.789,.088,.634),SUNLIT)
        arm=group(o,'Tracker '+str(j+1),'11 | Slipstream')
        revolutions(arm,Z,4 if j%2 else -4,.63*j)
        for k in range(4):
            a=k*pi*.5
            arcs(arm,(0,0,0),3.086,a,a+.774,.086,('58dfff',TARGET,.94),10)
            bead(arm,(3.041*cos(a),3.041*sin(a),0),.143,LIGHT,'Follower',8)


def quay():
    from haven_city import tree,platform
    # Replant cuttings from the two tide locks, directly under the same
    # species of hanging lamp visible from the village side of the mirrors.
    for j,(x,y,h,scale,col) in enumerate([
        (-5.694,10.43,.91,1.667,0),(5.993,10.96,1.274,1.772,1),
        (-7.674,17.013,2.25,1.713,1),(7.321,19.614,.94,1.667,0),
        (5.752,99.52,.91,1.667,0),(-6.061,99.064,1.274,1.76,1),
        (7.386,93.264,2.24,1.713,1),(-6.664,90.55,.94,1.65,0),
        (-7.136,35.61,1.498,1.81,0),(7.487,74.5,1.52,1.79,0),
        (-14.205,31.672,1.126,1.865,1),(14.328,78.671,1.27,1.818,1)]):
        o=group(None,f'Moon garden {j+1}','12 | Lantern gardens',(x,y,0))
        frame(o,3.043,2.81,-1,h+scale*1.806)
        platform(o,(0,0,h),1.205,10,MINT if col else CORAL,h>1.4)
        if h>1.4:
            disc(o,(0,0,.654),.36,1.389,DARK,'Riser',10)
        tree(o,(0,0,h+.06),scale,col)
        for k in range(7):
            a=k*tau/7+.211
            u,v=.733*cos(a),.733*sin(a)
            turn('Foliage',o,(u,v,h+.019),[(.231,.012),(.29,.141),(.173,.294),(.068,.325)],
                 JADE if k%2 else PLUM,8,soft=True)
            if k%2:bead(o,(u,v,h+.384),.073,MELON,'Star fruit',7)
    # Floating packet kiosks. A miniature armillary echoes the exchange
    # that Moby visits beyond the lock. Both have an independent take.
    for i,(x,y) in enumerate([(-6.733,23.331),(6.947,86.336)]):
        dock=group(None,'Transfer buoy '+str(i+1),'12 | Lantern gardens',(x,y,0))
        frame(dock,3.48,3.54,-1,6.192)
        platform(dock,(0,0,.887),1.693,12,MELON)
        turn('Server',dock,(0,0,.942),[(1.331,.014),(1.221,.347),(.855,.711),
             (.856,1.127),(1.184,1.343)],INK,12)
        for j in range(4):
            tube(dock,(0,0,.934+j*.291),1.374-j*.148,.052,MINT if j%2 else SAPPHIRE,'Upload',32)
        for k in range(6):
            a=k*tau/6
            u,v=.65*cos(a),.65*sin(a)
            line('Uplink',dock,(u,v,1.756),(u,v,3.011),.047,('5bdcff',FALL,.74),6)
        pivot=group(dock,'Orbital packet '+str(i+1),'12 | Lantern gardens')
        motion(pivot,[(j*2,(0,0,4.162+.153*cos(j*pi/2)),None,None) for j in range(25)])
        arm=group(pivot,'Packet cradle '+str(i+1),'12 | Lantern gardens')
        revolutions(arm,Z,4 if i==0 else -4)
        tube(arm,(0,0,0),1.514,.057,SUNLIT,'Signal ring',48).rotation_euler.x=pi*.426
        tube(arm,(0,0,0),1.658,.029,SAPPHIRE,'Signal ring',48).rotation_euler.y=pi*.271
        cube=group(arm,'Haven parcel '+str(i+1),'12 | Lantern gardens')
        cube.rotation_quaternion=Quaternion(X,.51)@Quaternion(Y,-.367)
        slab('Payload',cube,(0,0,0),(1.392,)*3,JADE,.091)
        for axis in range(3):
            for s in (-1,1):
                p=[0,0,0];p[axis]=s*.727
                dim=[.56]*3;dim[axis]=.031
                slab('Mark',cube,p,dim,CORAL if i else VIOLET)
                for sign in (-1,1):
                    p=[s*.711,sign*.711];p.insert(axis,0)
                    dim=[.087,.087];dim.insert(axis,1.49)
                    slab('Seal',cube,p,dim,MINT)

def storefront(o,w,d,h,tint,number):
    """Service alcoves, retractable shades and the rooftop receiver bank."""
    # Door surrounds and mounted rails occupy the 26 cm deck lip. Their
    # leading edges remain within the building's flight clearance.
    for k in range(4):
        theta=k*pi/2
        direction=Vector((cos(theta),sin(theta),0))
        normal=Vector((sin(theta),-cos(theta),0))
        span,depth=(w,d) if k%2==0 else (d,w)
        def point(u,v,z):
            p=direction*u+normal*(.5*depth+v)
            return p.x,p.y,z
        def trim(name,u,v,z,a,b,c,coat):
            slab(name,o,point(u,v,z),(a,b,c),coat,0,theta)
        # The lightbox is recessed inside a two-step chamfered bezel.
        trim('Dock recess',0,.029,1.813,span*.63,.084,1.886,NAVY)
        trim('Gutter',0,.119,2.851,span*.69,.269,.149,STEEL)
        trim('Arcade light',0,.248,2.786,span*.636,.034,.044,tint)
        trim('Threshold',0,.088,.878,span*.677,.229,.122,JADE)
        for sign in (-1,1):
            x=sign*span*.227
            trim('Shop screen',x,.089,1.788,span*.153,.064,1.411,
                 ('2c5274' if k%2 else '5c315b',WINDOW,.181))
            trim('Shop welt',x,.134,2.542,span*.156,.041,.052,GOLD)
            for n in (0,1,2):
                trim('Slat',x,.137,1.388+n*.358,span*.157,.037,.059,DARK)
            trim('Door track',sign*1.028,.144,1.807,.121,.196,1.738,STEEL)
            trim('Glass door',sign*.468,.098,1.765,.886,.048,1.597,JADE)
            trim('Handle',sign*.166,.151,1.736,.052,.066,.524,SILVER)
            trim('Biometric scan',sign*.638,.139,2.285,.283,.063,.076,SUNLIT if sign>0 else tint)
        if (k+number)%2==0:
            # A service run tied to the inside of the corner post.
            for sign in (-1,1):
                for c in (0,1):
                    u=sign*(.293*span+c*.174)
                    wire('Fibre bundle',o,[point(u,-.251,h-3.322),point(u,-.197,4.673),
                         point(u+.131*sign,-.114,4.251),point(u+.131*sign,-.009,3.117)],
                         .048,JADE if c else GOLD)
            for arm in (-1,1):
                pin=.182*arm*span
                for z in range(7,round(h-3.9),4):
                    trim('Sun visor',pin,-.269,z,.192*span,.281,.11,STEEL)
                    trim('Guide edge',pin,-.117,z-.019,.125*span,.036,.054,tint)
    # Low sky markings surround the cooling fins. Rows and colours change
    # between buildings, with a clear datum for the moving dish.
    for sign in (-1,1):
        for k in range(3):
            slab('Roof louvre',o,(sign*w*.232,-d*.18+.373*k,h+.078),
                 (w*.123,.18,.157),STEEL)
        slab('Roof marker',o,(sign*w*.268,-d*.311,h+.112),(.654,.08,.178),tint)
    if number in (0,3,4,9,10,13,15,20):
        x,y=-.242*w,-.211*d
        dock=group(o,'Uplink '+str(number),'13 | Radio telescope',(x,y,h))
        # Counter-rotating receivers are keyed in the master, including the
        # eccentricity and back-and-forth elevation of the feed.
        disc(dock,(0,0,.337),.421,.779,NAVY,'Pedestal',16)
        tube(dock,(0,0,.553),.421,.047,tint,'Bearing',24)
        bearing=group(dock,'Tracking '+str(number),'13 | Radio telescope',(0,0,.86))
        revolutions(bearing,Z,-1 if number%2 else 1,number*.79)
        receiver=group(bearing,'Dish '+str(number),'13 | Radio telescope')
        motion(receiver,[(j*2,None,Quaternion(Y,.773+.261*cos(j*pi/2+.59)),None) for j in range(25)])
        turn('Parabola',receiver,(0,0,.041),[(.036,-.033),(.37,.004),(.66,.137),(.819,.29),
          (.797,.354),(.646,.209),(.38,.099),(.036,.062)],SILVER,26,soft=True)
        tube(receiver,(0,0,.365),.817,.034,tint,'Dish rim',42)
        for a in (0,tau/3,2*tau/3):
            line('Focal bracket',receiver,(.731*cos(a),.731*sin(a),.447),(0,0,.991),.029,STEEL,6)
        disc(receiver,(0,0,1.01),.113,.288,GOLD,'Receiver',12)
        disc(receiver,(0,0,1.174),.071,.067,CORAL,'Link status',10)
