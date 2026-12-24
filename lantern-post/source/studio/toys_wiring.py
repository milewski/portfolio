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


def roadster(car):
    centre_y, board_z, scale = .019, .326, .9
    slab('Radio mounting tray', car, (0,centre_y,.32), (.211,.177,.012), NIGHT, .004)
    road = pcb(car, 'RoadsterKit', (0,centre_y,board_z), scale=scale)
    road.rotation_mode = 'QUATERNION'
    road.rotation_quaternion = Quaternion(Z,pi)
    to_board = Matrix.LocRotScale(road.location, road.rotation_quaternion, road.scale).inverted()
    for side in (-1,1):
        pin_x = side*.093*scale
        for end in (-1,1):
            cylinder('Radio standoff', car, (pin_x,centre_y+end*.065*scale,.328),
                     .0075,.008,alloy(GOLD),12)
            socket_y = -.205 if end<0 else .194
            slab('Chassis socket', car, (side*.095,socket_y,.221),
                 (.025,.026,.022), INK, .003)
            path = [(pin_x,centre_y+end*.0475*scale,board_z+.044*scale),
                    (pin_x+side*.019,centre_y+end*.067,.379),
                    (side*.122,centre_y+end*.112,.332),
                    (side*.12,socket_y-end*.035,.265),
                    (side*.095,socket_y,.234)]
            colour = LEADS[(side+1)+int(end>0)]
            patch(road,[to_board@Vector(p) for p in path],colour,.0046)
        slab('ESC housing',car,(side*.089,.245,.221),(.059,.063,.023),NIGHT,.004)
        for i in range(4):
            slab('Fin sink',car,(side*.089,.225+.013*i,.236),(.053,.006,.009),alloy(SMOKE))


def flight_computer(stage,name,side,z,radius,scale):
    # The curved underside seats on the hull. Its flat face keeps both
    # pin rails in one plane, with the long edge along the flight axis.
    half_width = .079*scale+.008
    half_length = .137*scale
    face = radius+.004
    across = [half_width*i/4 for i in range(-4,5)]
    section = [(x,side*(sqrt(radius**2-x**2)-.002)) for x in across]
    section += [(half_width,side*face),(-half_width,side*face)]
    loft('Avionics saddle',stage,section,
         [(z-half_length,1,1,0),(z+half_length,1,1,0)], NIGHT,.0018)
    board = pcb(stage,name,(0,side*(face-.004*scale),z),scale=scale)
    board.rotation_mode = 'QUATERNION'
    board.rotation_quaternion = Quaternion(X,-side*pi/2) @ Quaternion(Z,-side*pi/2)
    for end in (-1,1):
        for side_pin in (-1,1):
            y = .0285*side_pin
            slab('Avionics cable socket',board,(.125*end,y,.012),
                 (.018,.019,.02),INK,.002)
            patch(board,[(.093*end,y,.044),(.103*end,y,.059),
                         (.118*end,y,.052),(.126*end,y,.024)],
                  LEADS[(end+1)+int(side_pin>0)],.0038)


def install():
    car=b.data.objects['Springs']
    boat=b.data.objects['Tugboat']
    booster=b.data.objects['Booster']
    upper=b.data.objects['Orbiter']
    roadster(car)
    # Roof-mounted sensor/receiver for the tug, clear of the flagstaff.
    for a in (-1,1):
        for v in (-1,1):
            cylinder('Bridge mount',boat,(a*.06,-.111+.084*v,.343),.006,.032,GOLD,10)
    deck=pcb(boat,'TugboatKit',(0,-.105,.351),-pi/2,.874)
    for i,s in enumerate((-1,1)):
        patch(deck,[(.093,.038*s,.041),(.146,.044*s,.096),(.188,.107*s,.049),
                    (.214,.111*s,-.043),(.23,.111*s,-.201)],LEADS[i],.0051)
    # The booster faces up on the print tray. The orbiter keeps a smaller
    # controller on the side viewed by the chase camera after separation.
    flight_computer(booster,'SkylarkKit',1,.288,.0745,.65)
    flight_computer(upper,'NavigationKit',-1,.183,.075,.495)
