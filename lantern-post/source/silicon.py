"""A canal-side burn-in bench. Board and card coordinates are in millimetres."""
from mascots import *
from keyboard import key, molding

CARD='ASUS ROG Astral RTX 5090'
BOARD='ROG Crosshair X870E Extreme'
KEYS='Keychron K8-J3'
MM=.00516
graphite='31343e';carbon='171b24';deep='0d121c';silver='abb5bb';alum='888e99'
steel='596072';board='21262c';snow='e4ebed';contact='d1a04e';smoke='434855'
prismatics=['6bb7fb','6c87fc','8b74ff','b760f2','ed71e0','fc74b3','fc9279']
def bolt(x,y,z,r=2.25):
    disc((x,y,z),r,1.15,alum,ALLOY,10)
    for a in (45,-45):
        box((x,y-.601,z),(.237*r,.175,1.472*r),carbon,r=(0,a,0))

def frame_rail(w,h,cut,y,d,col,thickness):
    for s in (-1,1):
        box((0,y,(h/2-thickness/2)*s),(w-2*cut,d,thickness),col,1.08,mode=ALLOY)
        box(((w/2-thickness/2)*s,y,0),(thickness,d,h-2*cut),col,1.08,mode=ALLOY)
        for j in (-1,1):
            beam(((w/2-cut-.7)*s,y,(h/2-thickness/2)*j),
                 ((w/2-thickness/2)*s,y,(h/2-cut-.7)*j),thickness*1.09,d,col,ALLOY,.64)

def axial(x,y,z,index):
    # Annular axial-tech rotors. Each airfoil twists from its broad root to
    # the outer shroud. The middle rotor turns against its neighbours.
    direction=-1 if index in (1,3) else 1
    with group((x,y,z)):
        profile(O,[(-6,55),(.61,55.8),(2,54.6),(2.16,52.7),(1.44,51.8),(-6,51.8),(-6,55)],carbon,ALLOY,72,(90,0,0))
        hoop((0,-2.12,0),53.61,.41,silver,ALLOY,k=72)
        if index in (2,3):
            profile(O,[(-1,56),(1.4,56.9),(2.2,56.9),(2.4,52.8),(1,52.8),(-1,52.8),(-1,56)],silver,ALLOY,72,(90,0,0))
            for j in range(48):
                if 19<j<35:continue
                with group(O,(0,7.5*j+90,0)):
                    box((0,-2.63,54.821),(.62,.48,2.06 if j%3==0 else 1.14),graphite)
        with joint('Astral • '+str(index+1)+' / '+('rear' if index==3 else 'intake'),anim=['axial',direction,index]):
            for i in range(7):
                rows=[];shades=[]
                for u in np.linspace(0,1,12):
                    row=[]
                    for f in np.linspace(0,1,7):
                        r=14.92+36.92*u
                        sweep=.49*u*u+.157*sin(pi*u)+(.77-.225*u+.077*sin(pi*u))*(f-.5)
                        a=direction*sweep+i*tau/7
                        height=-6.18+.921*u+4.44*sin(pi*f)*(1.05-.224*u)+5.36*(f-.5)
                        row.append((r*cos(a),-height,r*sin(a)))
                        value=32+9*u+22*(1-f)+5*sin(pi*f)
                        shades.append([value-6,value-3,value+8])
                    rows.append(row)
                grid(rows,shades,ALLOY)
                # A thin rolled edge gives real thickness to the swept blade.
                path([v[0] for v in rows],.497,smoke,ALLOY,k=5)
            profile(O,[(-11,17),(-1.9,17.8),(1.41,17.4),(2.48,16.1),(2.91,8.7),(2.97,.03)],graphite,ALLOY,48,(90,0,0))
            hoop((0,-2.42,0),15.79,.616,silver,ALLOY,k=48)
            for a in range(3):
                with group(O,(0,120*a,0)):
                    box((0,-2.98,12.63),(1.4,.39,1.1),silver,.11)
            disc((0,-3.09,0),5.3,.489,smoke,ALLOY,k=20)
            hoop((0,-3.36,0),4,.322,alum,ALLOY,k=22)

def astral():
    # 357.6 by 149.3 by 76 mm including the mounting bracket and the gold fingers.
    with joint('ROG Astral • test cradle',tag=CARD):
        box((0,0,0),(341,37,122),deep,2.7)
        # A folded, finned cooler behind the intake openings.
        for j in range(112):
            x=(j-55.5)*3.013
            box((x,-5.4,0),(1.113,33.8,124),graphite,mode=ALLOY)
            box((x,-1.5,59.72),(1.11,48.116,3.76),smoke,mode=ALLOY)
        for s in (-1,1):
            for j in range(4):
                box((s*171.89,4,-47+j*30),(4,46,1.6),alum,mode=ALLOY)
        # Chamfered dark frame and brighter milled stamping behind two fan bezels.
        frame_rail(353,134,10,-30,11,graphite,7.1)
        frame_rail(353,134,10,31,8.6,graphite,6.4)
        for i in (-1,1):
            for j in (-1,1):box((i*172.7,0,j*52.71),(6.7,61,13.4),graphite,1.13,mode=ALLOY)
        for s in (-1,1):
            points=[(-165,53*s),(-165,19*s),(-132,19*s),(-112,48*s),(-82,36*s),(-57,5*s),(-23,42*s),
                    (5,51*s),(46,18*s),(60,20*s),(81,55*s),(76,58*s),(-155,58*s)]
            # The fan rings are actual openings in this aluminium sheet.
            poly=gp.Polygon(points).buffer(0)
            for x in (-111.7,0,111.7):poly=poly.difference(gp.Point(x,0).buffer(52,quad_segs=22))
            for f in gp.constrained_delaunay_triangles(poly).geoms:
                coords=list(f.exterior.coords)[:3]
                if not f.exterior.is_ccw:coords=coords[::-1]
                geom([(x,-29,z) for x,z in coords],[(0,1,2)],silver,ALLOY)
            for x in (-113.61,-11.41):
                beam((x,-29.74,s*55),(x+43,-29.74,s*55),.712,.94,steel,ALLOY,0)
            beam((84.47,-30,s*62.61),(57.31,-30,s*32.7),6.111,12.516,graphite,ALLOY,1.15)
            beam((151,-29.98,s*59.9),(170,-29.98,s*42.7),6.23,11.111,graphite,ALLOY,.67)
        for i in range(3):axial((i-1)*111.7,-34.1,0,i)
        box((-57,-30,47),(26,1.91,10.01),graphite,1.21)
        logo('ASUS',(-57,-31.21,47),21.222,snow,tag=CARD)
        for s in (-1,1):
            for j in (-1,1):bolt(169*s,-35.37,54*j,1.99)
        # The glowing side bar is segmented under one smoked diffuser.
        for j in range(35):
            box((-151.3+j*8.9,-19,64.4),(8.945,6.5,3.1),prismatics[min(6,j//5)],.325,mode=RGB)
        for s in (-1,1):
            box((s*103.22,27.73,63.17),(119,12.6,6.78),graphite,.991,mode=ALLOY)
        box((-94,-30,66.6),(132,12,1.4),graphite,.636)
        for j in range(12):
            box((-151+10*j,-30,67.58),(2.37,7.31,.8),steel,r=-18)
        box((14,23,61),(34,18,10),deep,1.2)
        for j in range(6):
            for k in (-1,1):box((j*4.59+2.11,22.1+k*3.457,66),(3.14,4.1,1.005),steel)
        # Bracket with an open grille, two HDMI and three DisplayPort sockets.
        with group((-177,0,0),-90):
            box(O,(69.04,2.08,107.71),alum,1.12,mode=ALLOY)
            for j in range(5):
                z=-41+j*20.5
                box((-17,-1.33,z),(8.62,2.77,17.14),carbon,1.15)
                box((-17,-2.88,z),(5.71,.61,13.11),deep,.195)
                box((-17,-3.11,z),(1.79,.43,11.12),contact)
            for j in range(11):
                for k in range(4):
                    box((-3+j*3.01,-1.19,-36.917+24.4*k),(1.48,.65,20.11),carbon,.22)
        # Single rear exhaust cut into a diagonally scribed backplate.
        with group((0,0,0),180):
            box((52.72,-29,.73),(219.67,6.16,122.9),graphite,2.52,mode=ALLOY)
            for j in (-1,1):
                for i in (0,1):
                    beam((-49+i*66,-32.46,51*j),(-6+i*66,-32.46,3*j),.68,.98,steel,ALLOY,.093)
            axial(-111.7,-34,0,3)
            for x in (-47,154):
                for s in (-1,1):bolt(x,-33,s*51,2.52)
            with group((66,-32.74,1.72)):
                box(O,(67,2.1,76.591),carbon,3.16)
                box((0,-1.36,0),(42,1.3,42),deep,2.586)
                for j in range(10):
                    for i in range(10):
                        box(((i-4.5)*3.57,-2.17,(j-4.5)*3.57),(1.6,.74,2.62),contact if (i+2*j)%5 else alum)
                for s in (-1,1):
                    for n in (-1,1):bolt(s*29,-1.61,n*31,2.47)
            logo('32 GB',(12,-33.52,4),28,snow,tag=CARD)
            logo('GDDR7',(12,-33.54,-5),23,silver,tag=CARD)
        box((-87,22,-69),(103,2.67,24),board,.6)
        for i in range(48):
            if i==12:continue
            box((-135+i*2.066,20.48,-75),(1.43,.84,10.642),contact,mode=ALLOY)

def pcie(x,z):
    with group((x,-9.381,z)):
        box(O,(108,16,10.5),alum,1.151,mode=ALLOY)
        box((0,-8,0),(103.75,2.311,6.421),deep,.71)
        for j in range(45):
            box((-49.22+2.192*j,-9.24,1.076),(.816,.74,1.651),contact)
        box((-33,-8.95,0),(1.41,1.116,7.65),silver)
        box((57,-4,1.33),(11,15.44,15.62),carbon,1.34)
        box((60,-12,4.58),(6.12,2.477,6.79),steel,.362)

def crosshair():
    with joint('Crosshair • bench test',tag=BOARD):
        box((0,0,152.5),(277,2.75,305),board,.94)
        # Plated mounting holes, edge headers and copper vias on both faces.
        for x in (-130,-28,128):
            for z in (8,151,297):
                disc((x,-1.32,z),4.05,1.41,contact,ALLOY,14)
                disc((x,-2.29,z),2.293,1.39,deep,k=12)
                disc((x,1.42,z),3.72,1.741,alum,k=12)
        for j in range(49):
            x=2.678*j-58.11
            path([(x,1.592,252),(x,1.592,131.63),(x+31.47,1.592,100.16),
                  (x+31.47,1.592,65),(x+26.33,1.592,59.8)],.384,'4e5256',k=4)
        box((-8.3,4.4,216),(94.3,5.64,101),graphite,1.72,mode=ALLOY)
        for s in (-1,1):
            for d in (-1,1):
                disc((-8.3+s*39,7.166,216+d*43),4.227,1.766,alum,k=12)
        for j in range(7):
            x=(j-3)*31
            box((x,-4.151,8.25),(26.76,5.7,9.942),deep,.427)
            for i in range(6):
                for z in (-1,1):box((x-10+4*i,-7.48,8.25+z*2.076),(1.56,1.94,1.654),contact)
        # AM5 socket, load frame, latch lever and two cooler mounting bars.
        with group((-9,-4,214)):
            box(O,(64,7.95,76),deep,2.78)
            box((0,-4.683,0),(55.4,4.753,66.266),silver,1.541,mode=ALLOY)
            box((0,-7.436,0),(48.16,3.453,48.16),carbon,1.893)
            box((0,-9.446,0),(42.69,3.223,43.75),smoke,1.173,mode=ALLOY)
            box((0,-11.056,0),(34.91,1.08,36.18),'606778',1.235,mode=ALLOY)
            for s in (-1,1):
                for j in (-1,1):
                    bolt(j*22,-7.387,s*28.211,2.22)
                    box((18.6*s,-11.332,j*13),(4.7,1.16,5.83),graphite,.628)
                box((0,-5.75,43.163*s),(76,11.4,8.72),carbon,1.43)
                for j in (-1,1):bolt(32*j,-11.826,43.163*s,2.913)
            path([(23,-10,-30),(29,-10,-30),(29,-10,25),(33,-11,30),(33,-10,34)],1.222,alum,ALLOY,k=10)
            prism([(-14,13),(-10,13),(-14,17)],-11.996,.8,contact)
        for i in range(12):
            x=-51.22
            z=168.16+i*8.517
            box((x,-6,z),(8.779,8.52,6.414),steel,.44)
            disc((-61.4,-6.48,z),3.21,9.44,graphite,ALLOY,12)
            disc((-61.4,-11.42,z),2.438,1.082,alum,ALLOY,10)
            box((-58.6+i*8.098,-5.44,268),(6,8.11,9.5),smoke,.793)
        # Overlapping VRM heatsinks and the live diagnostic display.
        box((-18,-12,286.61),(122,23.46,22.145),graphite,2.171,mode=ALLOY)
        for i in range(11):
            box((-65.2+8*i,-24.414,286.42),(4.89,3.41,15.09),carbon,.55,r=(0,-23,0))
        for j in (0,1):
            box((-51.88+j*22.123,-9.88,301.42),(20.6,17.2,7.6),deep,.77)
            for k in range(4):
                box((-59.78+k*5.302+j*22.123,-18.475,301.144),(2.311,.61,3.183),steel)
        box((-100.3,-19.231,229.2),(71.913,38.26,128.664),graphite,3.492,mode=ALLOY)
        for i in range(6):box((-82+i*2.293,-38.722,227.981),(1.05,2.94,114.24),alum)
        box((-110,-39.243,230),(50.827,5.51,119.72),deep,2.91)
        for i in (-1,1):box((-110,-42.28,230+i*55.185),(45.022,1.25,1.664),'6d90ce',mode=RGB)
        # A tiny animated POST waveform within the LCD, leaving the name readable.
        logo('CROSSHAIR',(-110,-42.651,181),44.114,snow,tag=BOARD)
        for j in range(5):
            with joint('Crosshair • OLED',(-126+j*8,-42.31,209),anim=['boot',j]):
                box((0,0,10),(4.47,1,20),prismatics[j],.47,mode=RGB)
        for j in range(8):
            box((-110,-42.2,251+2.68*j),(31.41-j*2.864,.85,1.12),'89a1ce',mode=INK)
        # Four memory sockets with polarisation keys and individual pale latches.
        for i in range(4):
            x=39.02+i*11.44
            box((x,-8.836,218.5),(8.32,14.997,142),graphite,.914)
            box((x,-16.514,218.5),(3.897,1.132,131),deep,.366)
            for j in (-1,1):
                box((x,-17.115,218.5+67.77*j),(6.366,4.184,7.79),alum,1.02)
                box((x+2.68*j,-17.07,218.5),(.563,.44,125.85),steel)
            box((x,-16.985,225),(4,.711,2.48),silver)
        for i in range(20):
            box((88,-5,172+i*5.78),(11.73,7.633,3.733),smoke,.831)
            box((87,-8.546,172+i*5.78),(6.89,1.275,.674),alum)
        box((117,-12.414,220),(33.07,23,142.9),carbon,1.352)
        logo('A M 5',(117,-24.63,188),21.62,silver,tag=BOARD)
        with group((116.29,-24.073,278.389)):
            box(O,(28.5,2.07,17),deep,.478)
            logo('88',(0,-1.281,0),19.416,'ff7257',tag=BOARD)
            for s in (-1,1):
                disc((s*7.34,0,-23.889),6.485,4.721,alum,ALLOY,16)
                disc((s*7.34,-2.154,-23.889),5.24,3.22,graphite,k=16)
                hoop((s*7.34,-3.84,-23.889),3.52,.592,'ff7a72' if s>0 else '68d4ff',RGB,k=16)
        # Lower armoured M.2 panels, PCIe slots and the single ROG eye.
        box((-.49,-6.71,81.08),(263.7,11.2,116.45),graphite,2.06,mode=ALLOY)
        box((-48.047,-12,142.226),(161.42,18.73,15.047),smoke,1.32,mode=ALLOY)
        for i in range(4):box((-93+i*11.712,-21.281,142.226),(6.6,2.08,10.66),graphite,.731,r=(0,32,0))
        for z in (23.141,119.76):
            box((-43,-12.916,z),(132.88,7.463,16.172),deep,1.037)
            with group((0,-8.675,0)):pcie(-47,z)
        for x in [-109.33,116.19]:
            for z in [33.7,126.91]:bolt(x,-13.92,z,2.87)
        for x in [-117.98,126.63]:
            for j in range(7):box((x,-13.89,49.843+9.407*j),(7.533,2.11,1.661),alum,.35)
        for j in range(3):
            beam((-73+j*12,-13.44,32.694),(9+j*12,-13.44,112.417),4.66,1.663,carbon,ALLOY,.34)
        logo('E X T R E M E',(73,-13.98,114.52),75.92,snow,tag=BOARD)
        logo('Republic of Gamers',(4.221,-15.323,71.5),134.4,'d5e5ff',tag=BOARD)
        # Shielded rear connectors and an array of tiny bus capacitors.
        for j in range(5):
            z=185+21.76*j
            with group((-136.1,-19.34,z),-90):
                box(O,(26,6.3,17.6),silver,1.335,mode=ALLOY)
                for k in (-1,1):
                    box((6.17*k,-3.112,0),(8.241,1.497,12.21),deep,.628)
                    box((6.17*k,-4.3,0),(3.112,.938,10.132),'4471b3' if j%2 else 'cf5537')
        for i in range(19):
            disc((-121.33,-5.23,23.69+6.179*i),2.452,7.411,graphite,ALLOY,8)

def benchside():
    from keychron import k8
    from market import bench
    with joint('West bank • test bench',(-14.326,-5.675,1.064)):
        # Cantilever from the stone quay, braced on oak piles in the water.
        with joint('West bank • footing'):
            for i in range(13):
                box((-.139*12+i*.278,0,.021),(.269,1.701,.111),['a66335','bb7647','ce874e'][i%3],.018,mode=WOOD)
            for i in (-1,1):
                box((0,i*.71,-.077),(3.664,.157,.149),umber,.016,mode=WOOD)
                for x in (-1.694,-.613,.617,1.683):
                    cyl((x,i*.719,-.642),.085,1.296,umber,WOOD,12)
                    for j in range(3):cyl((x,i*.719,-.212-.041*j),.092,.036,maple,WOOD,12)
                    beam((x,i*.715,-.565),(x,i*.151,-.083),.092,.087,paint)
        bench((0,0,.078),3.681,1.571,.73)
        box((0,0,.824),(3.57,1.484,.032),'204454',.014,mode=CLOTH)
        for s in (-1,1):
            box((0,s*.71,.843),(3.521,.007,.008),'abac78')
            box((s*1.734,0,.843),(.007,1.414,.008),'abac78')
        # Small brass easels keep both boards upright, and the reverse side of
        # the card remains accessible when orbiting the camera around it.
        with group((-1.016,.083,.937),7,tag=BOARD):
            for s in (-1,1):
                x=s*.54
                box((x,0,-.057),(.112,.774,.074),umber,.018,mode=WOOD)
                beam((x,.32,-.028),(x,.084,.922),.064,.042,brass,METAL)
                box((x,.045,.126),(.061,.055,.369),brass,.009)
            box((0,0,-.022),(1.497,.235,.051),brass,.009)
            with group(O,(-4,0,0),MM):crosshair()
            box((0,-.117,-.008),(1.504,.075,.069),graphite,.011,mode=ALLOY)
            logo('X870E',(0,-.158,-.009),.228,'a0f3ff',tag=BOARD)
        with group((.82,.346,1.53),2,tag=CARD):
            box((0,.012,-.579),(1.803,.518,.209),graphite,.019,mode=ALLOY)
            box((0,-.258,-.585),(1.719,.044,.15),carbon,.014)
            for j in range(29):box((j*.056-.784,-.281,-.581),(.016,.015,.087),steel,.005,r=(0,23,0))
            for x in (-.842,.842):disc((x,-.284,-.586),.017,.009,alum,k=10)
            for s in (-1,1):
                x=.764*s
                box((x,0,-.44),(.141,.453,.066),graphite,.018)
                cyl((x,0,-.405),.047,.148,brass,METAL,k=20)
                box((x,0,-.356),(.163,.323,.044),carbon,.01)
            box((-.456,.115,-.426),(.611,.117,.097),graphite,.012)
            with group(O,(-5,0,0),MM):astral()
            box((0,-.235,-.398),(1.333,.077,.155),carbon,.031,mode=ALLOY)
            box((0,-.277,-.398),(1.306,.015,.124),deep,.009)
            logo('NVIDIA',(-.528,-.287,-.396),.134,'9be04d',tag=CARD)
            logo('GEFORCE RTX 5090',(-.123,-.287,-.394),.617,snow,tag=CARD)
            logo('ASTRAL ',(.404,-.286,-.398),.323,'b3b6ed',tag=CARD)
            # Black braided power leads bend around the far corner of the rack.
            box((.071,.146,.351),(.145,.075,.101),carbon,.01)
            for i in range(4):
                x=.029+i*.028
                path([(x,.146,.381),(x,.164,.453),(x,.271,.475),(x,.344,.281),
                      (x+.16,.363,-.296),(x+.376,.292,-.451)],.013,graphite if i%2 else carbon,k=8,smooth=6)
            cyl((.465,.286,-.475),.098,.019,carbon,k=20)
            cyl((.465,.286,-.578),.087,.211,carbon,k=20)
        with group((.723,-.376,.935),(13,0,0),tag=KEYS):
            for x in [-.76,.76]:
                box((x,-.238,-.027),(.131,.082,.05),carbon,.008,r=(-13,0,0))
                box((x,.225,-.08),(.136,.095,.14),carbon,.016,r=(-13,0,0))
            k8()
        # Bench rail with a small enamel nameplate, signal light and storage drawers.
        with group((.717,-.804,.645),tag=KEYS):
            box(O,(1.325,.068,.209),graphite,.022,mode=ALLOY)
            box((0,-.026,0),(1.252,.042,.159),carbon,.01)
            logo('Keychron K8-J3',(0,-.052,0),1.044,paper,tag=KEYS)
            for s in (-1,1):disc((.601*s,-.05,0),.016,.013,brass,k=10)
        # Diagnostic probes on a folded cloth and a little meter in reach of the socket.
        with group((-1.024,-.504,.871),-4):
            box(O,(1.292,.29,.046),'91664d',.022,mode=CLOTH)
            for j,c in enumerate(['d65032','27587a']):
                y=.061*j-.037
                rod((-.451,y,.065),(-.093,y,.065),.028,c,k=12)
                rod((-.139,y,.065),(.119,y,.065),.014,alum,ALLOY,k=10,end=.002)
                path([(-.451,y,.065),(-.559,y-.009,.047),(-.439,y-.06,.031),
                      (.134,y-.08,.024),(.25,y,.08)],.009,c,k=6,smooth=4)
            with group((.392,0,.096),(0,0,7)):
                box(O,(.328,.213,.14),'e29928',.029)
                box((-.038,0,.071),(.157,.14,.014),'d7f4d1',.003,mode=EMIT)
                cyl((.097,0,.08),.043,.057,ink,k=16)
                box((.096,0,.11),(.024,.075,.005),white,r=-33)
        point('Test bench',(0,0,1.183))
