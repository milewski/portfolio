"""Ferris's open electronics, on a removable mezzanine.

The pin rails sit under his native solder contact points. Each module can be
moved as an assembly in the master. The patch leads retain editable curves.
"""
from toys_studio import *

LEADS = ('ff593d','ffbf30','46d9bf','5689ef','df5a99')
BOARD = '104646'
PAD = 'ebac52'


def patch(host, points, color, radius=.005, name='Jump lead'):
    """Round a hand-laid cable route. Preserve the ferrule contacts."""
    route = [Vector(p) for p in points]
    for _ in range(2):
        pairs = zip(route,route[1:])
        route = [route[0]]+[p.lerp(q,k) for p,q in pairs for k in (.25,.75)]+[route[-1]]
    wire(name,host,route,radius,color,quality=1)
    for p in [route[0],route[-1]]:
        cylinder('Crimp',host,p,radius*1.56,radius*3.39,INK,8)


def legend(host,z):
    # Raised silkscreen, entirely solid. No font or external textures needed.
    outlines = [
        ('E',[(4,7),(0,7),(0,0),(4,0),(4,1),(1,1),(1,3),(3.6,3),(3.6,4),(1,4),(1,6),(4,6)]),
        ('S',[(4,7),(0,7),(0,3),(3,3),(3,1),(0,1),(0,0),(4,0),(4,4),(1,4),(1,6),(4,6)]),
        ('P',[(0,0),(1,0),(1,3),(4,3),(4,7),(0,7)]),
        ('3',[(0,7),(4,7),(4,0),(0,0),(0,1),(3,1),(3,3),(1,3),(1,4),(3,4),(3,6),(0,6)]),
        ('2',[(0,7),(4,7),(4,3),(1,3),(1,1),(4,1),(4,0),(0,0),(0,4),(3,4),(3,6),(0,6)])]
    for j,(c,out) in enumerate(outlines):
        path = [((x-2+(j-2)*5.114)*.0034,(y-3.5)*.0034-.004) for x,y in out]
        loft('Silk • '+c,host,path,[(z-.0001,1,1,0),(z+.00064,1,1,0)],INK)
    slab('P counter',host,(0,.013,z+.00067),(.0069,.0068,.00065),alloy('d9e1dc'))


def pcb(host,name,xyz,angle=0,scale=1):
    unit = pivot(host,name,xyz)
    unit.scale = (scale,)*3
    unit.rotation_euler.z = angle
    slab('Woven epoxy',unit,(0,0,.012),(.209,.158,.016),BOARD,.005)
    slab('Copper edge',unit,(0,0,.006),(.205,.154,.004),PAD,.0013)
    slab('Module base',unit,(0,-.001,.022),(.119,.142,.008),INK,.002)
    slab('Nickel shield',unit,(0,-.004,.036),(.102,.067,.023),alloy('d9e1dc'),.004)
    legend(unit,.0475)
    # Edge antenna, matching network, reset, power, and two pin headers.
    wire('Tuned trace',unit,[(-.055,.036,.027),(-.054,.062,.027),(-.043,.062,.027),
        (-.043,.038,.027),(-.027,.038,.027),(-.027,.062,.027),(-.01,.062,.027),
        (-.01,.038,.027),(.006,.038,.027),(.006,.062,.027),(.022,.062,.027),
        (.022,.038,.027),(.038,.038,.027),(.038,.062,.027),(.055,.062,.027)],.00185,PAD)
    slab('USB socket',unit,(0,-.069,.035),(.047,.028,.018),alloy('bac6cd'),.003)
    slab('USB cavity',unit,(0,-.083,.035),(.036,.003,.01),INK,.001)
    for sign in (-1,1):
        x=.093*sign
        for y in (-.065,.065):
            cylinder('Brass corner',unit,(x,y,.021),.008,.004,PAD,12)
            cylinder('Through hole',unit,(x,y,.023),.0048,.003,INK,10)
        slab('Header',unit,(x,0,.027),(.014,.112,.018),RUBBER,.0016)
        slab('Switch base',unit,(.04*sign,-.055,.03),(.018,.019,.009),alloy('e4dca9'),.0015)
        cylinder('Tactile switch',unit,(.04*sign,-.055,.036),.006,.006,INK,10)
        for j in range(6):
            y=(j-2.5)*.019
            slab('Header pin',unit,(x,y,.038),(.005,.005,.015),alloy(PAD))
            slab('Tinned pad',unit,(sign*.067,y,.023),(.012,.009,.006),alloy(BONE))
            slab('Signal trace',unit,(sign*.08,y,.02),(.014,.003,.0018),PAD)
        for k,col in enumerate([glow('59f9b7',.7),glow('ff603e',.64)]):
            slab('Carrier LED',unit,(.073*sign,.04+.014*k,.025),(.008,.007,.008),col)
    return unit


def install():
    car=b.data.objects['Springs']
    boat=b.data.objects['Tugboat']
    booster=b.data.objects['Booster']
    upper=b.data.objects['Orbiter']
    # Exposed breadboard towers replace the roof racing number.
    for s in (-1,1):
        for v in (-1,1):
            cylinder('PCB foot',car,(s*.064,.019+.085*v,.327),.008,.032,alloy(GOLD),10)
    road=pcb(car,'RoadsterKit',(0,.019,.339),-pi/2)
    for i,(s,x,y,end) in enumerate([(-1,.09,.258,.231),(1,.112,.256,.221),
                                    (1,.089,.232,.216),(-1,.063,-.254,.219),
                                    (-1,.094,-.23,.226),(1,.077,-.258,.225)]):
        v=-1 if y>0 else 1
        k=i%3
        # The board is rotated to face the engineer during assembly.
        path=[(.093*v,-.019*s*(1+k*.64),.038),(.108*v,-s*.04,.101+.015*k),
            (.141*v,-s*(.098+.015*k),.116-.017*k),(.182*v,-s*(.135+.009*k),.035),
            ((.019-y)*.91,-s*x,-.06),(.019-y,-s*x,end-.339)]
        patch(road,path,LEADS[i%len(LEADS)],.0058)
    for s in (-1,1):
        slab('ESC housing',car,(s*.089,.245,.221),(.059,.063,.023),NIGHT,.004)
        for i in range(4):
            slab('Fin sink',car,(s*.089,.225+.013*i,.236),(.053,.006,.009),alloy(SMOKE))
    # Roof-mounted sensor/receiver for the tug, clear of the flagstaff.
    for a in (-1,1):
        for v in (-1,1):
            cylinder('Bridge mount',boat,(a*.06,-.111+.084*v,.343),.006,.032,GOLD,10)
    deck=pcb(boat,'TugboatKit',(0,-.105,.351),-pi/2,.874)
    for i,s in enumerate((-1,1)):
        patch(deck,[(.093,.038*s,.041),(.146,.044*s,.096),(.188,.107*s,.049),
                    (.214,.111*s,-.043),(.23,.111*s,-.201)],LEADS[i],.0051)
    # The service module runs along the exposed silver side of the booster.
    # As the stack lies on the tray the top of the PCB faces upward.
    bay=pcb(booster,'SkylarkKit',(0,.08,.365),0,.792)
    bay.rotation_euler.x=-pi/2
    for j in range(4):
        s = 1 if j<2 else -1
        x = .093*s
        y = .02*(-1 if j%2 else 1)
        d = -1 if j%2==0 else 1
        patch(bay,[(x,y,.043),(x*1.26,y*2,.107),(x*1.39,y*3,.024),
                   (x*1.29,y*4,-.086),(x*.84,.098*d,-.128),
                   (.053*s,.137*d,-.115)],LEADS[j],.0071)
    # A miniature second controller stays with the nose once the stages part.
    # The chase camera sees this side along the whole journey.
    nav=pcb(upper,'NavigationKit',(0,-.079,.157),0,.633)
    nav.rotation_euler.x=pi/2
    for j in range(4):
        s=1 if j<2 else -1
        v=1 if j%2 else -1
        patch(nav,[(s*.093,v*.023,.043),(s*.127,v*.062,.111),
                   (s*.158,v*.106,.04),(s*.148,v*.14,-.09),
                   (s*.117,v*.171,-.147)],LEADS[j],.0076)
    # Saddle clips and two long woven harnesses follow the exposed body.
    for host,z0,z1,s in [(booster,.082,.295,1),(upper,.032,.12,-1)]:
        for i in range(2):
            x=(.034+i*.011)
            wire('Umbilical lead',host,[(x,.063*s,z0),(x,.077*s,z0+.017),
                  (x,.085*s,z1-.02),(x,.084*s,z1)],.0038,LEADS[i+1],quality=1)
        for a in (.12,.62):
            slab('Cable tie',host,(.039,.077*s,z0+(z1-z0)*a),(.028,.014,.009),NIGHT,.002)
