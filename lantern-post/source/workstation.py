"""The machine room. Dimensions inside the case are in millimetres.

The chassis opens on its connector side, toward the airmail arch. The
glass wraps round the intake, visible from the quay. The board and the
vertical card sit on separate trays, joined by a ribbed PCIe riser.
"""
from silicon import *

CPU='AMD Ryzen 9 9950X3D'
DIMM='G.Skill DDR5-6000 · 2 × 48 GB'
SNAP='Samsung 9100 PRO · 2 TB'
DRIVE='Samsung 980 · 1 TB'
PC='Unsloth’s workstation'
# The case is a custom two-chamber enclosure, not a claimed case model.
BASELINE=(-12.673,-5.286,1.051)
PLINTH=.694
teal='49e0d8';sky='69beff';ice='b6e5ff';orchid='9876eb'
obsidian='101524';anodized='272d3a';nickel='737c92';brushed='444d60'
sides=(-1,1)


def pump():
    """Exchangeable AM5 water block, temperature dial and a braided return."""
    with joint('Crosshair • AM5 cold plate',(-74,49,289),tag=CPU):
        for j in sides:
            box((0,-19,43*j),(74,11,8),steel,1.42,mode=ALLOY)
            for a in sides:
                disc((32*a,-23,43*j),4.73,12.12,alum,ALLOY,16)
                disc((32*a,-29.7,43*j),3.89,2.535,carbon,ALLOY,14)
                bolt(32*a,-31.33,43*j,2.94)
                beam((29*a,-22,41*j),(16*a,-23,21*j),8,5,nickel,ALLOY,1.12)
        box((0,-17,0),(48,5.7,49),'bd8365',3.15,mode=ALLOY)
        profile(O,[(19,34),(22,39.8),(28,41),(29,39),(52,39),
                   (57,38),(60,35.3)],anodized,ALLOY,56,(90,0,0))
        hoop((0,-29,0),39.2,.85,alum,ALLOY,k=56)
        disc((0,-60,0),35,2.8,deep,ALLOY,48)
        hoop((0,-61.25,0),34.5,.85,nickel,ALLOY,k=52)
        for i in range(36):
            with group(O,(0,(i-17.5)*8,0)):
                box((0,-61.65,29),(2.06,.82,4.4 if i%3==0 else 2.86),
                    [teal,sky,orchid,'fc9a6b',steel][i//8],.265,mode=RGB)
        logo('RYZEN 9',(0,-61.96,5.14),44.71,snow,tag=CPU)
        logo('9950X3D',(0,-61.95,-6.82),37.21,'ff915f',tag=CPU)
        for s in sides:
            x=14*s
            cyl((x,-34,36.8),9.44,21.31,graphite,ALLOY,k=16)
            cyl((x,-34,45),9.86,5.63,nickel,ALLOY,k=16)
            cyl((x,-34,46.8),9.99,1.37,teal,RGB,k=16)
    for i in range(2):
        dx=i*28
        controls=[(-88+dx,15,335),(-88+dx,14,348),
                  (-95+16*i,2-20*i,360),(-123+19*i,-27-22*i,360),
                  (-145+21*i,-52-19*i,345),(-165+21*i,-59-19*i,350),
                  (-168+22*i,-59-19*i,378),(-168+22*i,-59-19*i,392)]
        path(controls,6.34,carbon,ALLOY,k=10,smooth=5)
        for z,rad,tone in [(385,9.1,graphite),(381,9.23,steel),(379,8.52,alum)]:
            cyl((-168+22*i,-59-19*i,z),rad,3,tone,ALLOY,16)


def memory():
    # Latch the two populated DIMM sockets. The heat-spreader fins drop
    # into the unoccupied channels between the light pipes.
    with joint('Crosshair • dual channel',tag=DIMM):
        for j,x in enumerate((-14.54,8.34)):
            with group((x,49,293.5)):
                box((0,-22.8,0),(1.87,18.9,129.2),deep,.72)
                box((0,-34.4,0),(7.84,29.3,127.4),steel,1.62,mode=ALLOY)
                box((0,-46,0),(8.38,7.22,125.4),obsidian,1.151,mode=ALLOY)
                for s in sides:
                    for k in range(9):
                        z=-51.9+k*12.745
                        box((s*4.18,-34.2,z),(1.65,28.68,6.6),silver if j else alum,
                            .76,(15,0,0),mode=ALLOY)
                for k in range(15):
                    z=(k-7)*7.958
                    tone=prismatics[(k//3+2*j)%7]
                    box((0,-50.28,z),(5.54,3.25,8.017),tone,.65,mode=RGB)
                for s in sides:
                    box((0,-48.43,60.17*s),(8.14,7.36,3.176),nickel,.77,mode=ALLOY)
                with group((0,-53.36,0),(0,-90,0)):
                    box(O,(54,3.29,9.37),carbon,.83,mode=ALLOY)
                    logo('G.SKILL' if not j else '96 GB  •  6000',(0,-1.91,0),
                         29.52 if not j else 45.44,ice if j else snow,tag=DIMM)


def storage():
    # Removable vertical NVMe sleds beside the board's right-angle I/O.
    for i,tag in enumerate((SNAP,DRIVE)):
        with joint('Crosshair • M.2 '+str(i+1),(101+37*i,33,296),tag=tag):
            box(O,(34.82,12.1,121.4),graphite,1.872,mode=ALLOY)
            box((0,-7,0),(28.64,6.82,111.91),carbon,1.43,mode=ALLOY)
            box((0,-10,0),(23.11,2.1,95.14),'28504a',.431)
            for a in sides:
                for n in range(6):
                    box((a*13.23,-11.21,(n-2.5)*13.81),(2.9,4.22,6.61),steel,.62,mode=ALLOY)
                bolt(0,-10.35,a*51.98,2.97)
                box((0,-12,15.66*a),(22.14,5,29),deep,.7,mode=ALLOY)
            with group((0,-15.27,0),(0,-90,0)):
                box(O,(76.69,3.01,22.43),obsidian,.61,mode=ALLOY)
                col=sky if i else 'ff7359'
                for k in range(3):box((31.65-2.8*k,-1.85,0),(1.37,.683,18),col,mode=RGB)
                if not i:logo('SAMSUNG',(-8,-1.966,5.68),37.77,silver,tag=tag)
                else:logo('NVMe',(-11,-1.966,5.68),21,alum,tag=tag)
                logo('980  1TB' if i else '9100 PRO  2TB',(-6,-1.946,-4.26),40.91 if i else 57.21,snow,tag=tag)
            disc((0,-11.93,-42.47),1.941,1.14,teal if i else sky,RGB,k=10)


def riser():
    with joint('Crosshair • PCIe Gen 5 riser',tag=BOARD):
        box((-112,16,194.76),(108,11.84,9.41),graphite,1.18,mode=ALLOY)
        box((-116,-30,29),(112,11.97,10.19),carbon,1.422,mode=ALLOY)
        for j in range(16):
            x=-158+j*6.247
            path([(x,15,194.76),(x,6,194.76),(x,-2,188),
                  (x,-2,38),(x,-14,24),(x,-26,23),(x,-30,25)],
                 2.969,smoke if j%3 else carbon,ALLOY,k=6,smooth=3)
        for x in (-176,129):
            box((x,-49,33),(29,71,19),graphite,1.523,mode=ALLOY)
            box((x,-51,41),(27,66,5),deep,.827,mode=ALLOY)
        box((0,-82.55,26),(348,22.4,24),anodized,1.95,mode=ALLOY)
        box((0,-119.72,22),(348,6.41,22),obsidian,1.993,mode=ALLOY)
    with group((0,-123.61,22),tag=CARD):
        logo('NVIDIA',(-137.21,0,0),33.28,'a8e053',tag=CARD)
        logo('GEFORCE RTX 5090',(-29.13,0,0),139.67,snow,tag=CARD)
        logo('ASTRAL',(112,0,0),65.176,'bec3fe',tag=CARD)
        for s in sides:
            box((63+4*s,0,0),(2.316,.901,16.83),teal if s<0 else sky,.298,(0,17,0),mode=RGB)


def harness():
    # Twelve-pin adapter and its sense connector. Conductors turn toward
    # the grommet at the card's nose, away from the pump and RAM.
    with group((-15,-29,178),tag=CARD):
        box(O,(32.807,17.01,15),carbon,1.38,mode=ALLOY)
        box((0,-8,2),(12.145,3.427,9.823),steel,.96,mode=ALLOY)
        for j in range(6):
            x=(j-2.5)*4.59
            tone=brushed if j in (1,4) else obsidian
            path([(x,0,6),(x,0,17.6),(.3*x+4,0,27.76-.735*x),
                  (22,0,31.54-x),(76,3,31.54-x),
                  (106,13,31.54-x),(124,41,31.54-x),(138,94,31.54-x)],
                 2.08,tone,ALLOY,k=7,smooth=5)
        for j in range(2):
            x,y=42+j*41,1.03+j*3.3
            box((x,y,31),(4.27,10.83,31.44),graphite,.818,mode=ALLOY)
            box((x,y-5.27,31),(2.939,1.14,21.51),nickel,.237,mode=ALLOY)
    for j in range(5):
        x=-110+j*6
        path([(x,39,375),(x,37,386),(x,52,389),(x,75,377)],
             2.722,brushed if j%2 else carbon,ALLOY,k=7,smooth=4)
    for z in (224,367):
        box((125,46,z),(64.1,8.3,22.899),deep,3.77)


def air_unit(title,phase,polarity=1):
    """A separate 120 mm case fan. The aluminium surround stays bolted.
    The blades turn on the local Y pivot after the unit has been mounted.
    """
    with group(tag=PC):
        profile(O,[(-10,57),(8,57),(10,56),(10,52),(8,51),(-9,51),(-10,52),(-10,57)],
                carbon,ALLOY,k=40,turn=(90,0,0))
        for s in sides:
            box((0,0,56*s),(121,21,9),anodized,1.96,mode=ALLOY)
            box((56*s,0,0),(9,21,109),anodized,1.77,mode=ALLOY)
            for u in sides:
                with group((50*s,0,50*u)):
                    box(O,(18.82,20.09,18.82),carbon,2,mode=ALLOY)
                    bolt(0,-10.67,0,3.548)
                beam((7.613*s,11.34,7.613*u),(41*s,11.34,41*u),3.58,3.23,graphite,ALLOY,.78)
        disc((0,11.533,0),11.783,5.139,graphite,ALLOY,24)
        hoop((0,-10.04,0),53,1.565,ice,RGB,k=40)
        hoop((0,9.96,0),52.1,1.1,teal,RGB,k=40)
        for j in range(8):
            with group(O,(0,45*j+23,0)):
                arc=[(55.81*sin(a),-10.68,55.81*cos(a)) for a in np.linspace(-.371,.37,6)]
                c=(teal,sky,sky,orchid,'d778d0','d778d0',orchid,teal)
                path(arc,1.083,c[(j+int(phase))%8],RGB,k=6)
        with joint('Crosshair • '+title,anim=['axial',polarity,phase]):
            for j in range(7):
                skin=[];shades=[]
                for u in np.linspace(0,1,8):
                    rib=[]
                    for t in np.linspace(0,1,5):
                        angle=(tau*j/7+polarity*(.832*u*u-.162*u+(.71-.28*u)*(t-.5)))
                        r=12.813+37.59*u-4.44*u**4*(t-.386)**2
                        down=(t-.5)*(11.39-u*4.16)+2.333*sin(t*pi)
                        rib.append((r*cos(angle),down,r*sin(angle)))
                        k=57+u*u*63+29*(1-t)
                        shades.append([k*.728,k*.969,k*1.265])
                    skin.append(rib)
                foil(skin,shades,1.116)
            disc(O,15.23,16.2,carbon,ALLOY,24)
            disc((0,-8.44,0),13.61,1.231,steel,ALLOY,24)
            hoop((0,-9.5,0),11.64,.851,teal,RGB,k=24)
            disc((0,-9.357,0),9.66,.922,deep,ALLOY,22)
            for k in range(3):
                with group((0,-10.01,0),(0,k*120,0)):
                    box((0,0,5),(2.566,1.333,5.63),ice,.34,(0,25,0),mode=ALLOY)


def cooling():
    for j in range(3):
        with group((184,-9,85+j*123),90):
            air_unit('intake '+str(j+1),j+2.866)
    # Fin stack, coolant plenum and two extractors. Leave a dedicated
    # 50 mm bay at the back for the pair of right-angle fittings.
    with group((0,-17,412)):
        box((0,0,10),(385,164,17.213),deep,3.384,mode=ALLOY)
        for s in sides:
            box((0,79*s,0),(386,6,34.388),brushed,1.57,mode=ALLOY)
            box((190*s,0,0),(11,158,36.22),graphite,1.947,mode=ALLOY)
        box((-154,0,-7),(58.67,157.11,25.92),carbon,2.047,mode=ALLOY)
        for i in range(53):
            box((-123+5.81*i,0,-3.66),(1.254,148.89,24.2),brushed,mode=ALLOY)
        for j in range(2):
            with group((-53+127*j,0,-27),(-90,0,0)):
                air_unit('radiator '+str(j+1),4.497+j,-1)


def roof():
    # A framed mesh filter with exposed brushed grilles and a recessed
    # power key. All these remain legible from the high village camera.
    box((0,0,434),(428,230,9.37),deep,2,mode=ALLOY)
    for s in sides:
        box((0,110.2*s,438.5),(433,15.1,9.37),brushed,1.82,mode=ALLOY)
    for i in range(39):
        x=-193+i*9.116
        for s in sides:
            beam((x,-3,438.5),(x+22.07,91*s,438.5),3.73,4.337,anodized,ALLOY,.921)
    for y in (-92,0,92):
        box((-10,y,439.12),(392,5.886,3.844),brushed,.87,mode=ALLOY)
    with group((187.7,0,439.62)):
        box(O,(38.941,186.67,5.991),anodized,.926,mode=ALLOY)
        for j in range(2):
            y=9+j*31
            box((0,y,3.69),(8.978,17.03,2.93),silver,.468,mode=ALLOY)
            box((0,y,4.52),(7.127,15.66,1.841),deep,.49,mode=ALLOY)
            box((.518,y,5.36),(2.634,12.016,.811),'269ac6')
        box((0,-16,3.731),(5.344,12.627,3.87),silver,1.378,mode=ALLOY)
        box((0,-16,5.487),(4.243,11.772,.916),obsidian,.654)
        for v in (4.02,5.11):
            cyl((0,71,v),5.459 if v<5 else 4.06,2,alum if v<5 else deep,ALLOY,k=18)
        cyl((0,-56,4),13.1,5,deep,ALLOY,k=28)
        cyl((0,-56,7),10.541,2.354,graphite,ALLOY,k=28)
        hoop((0,-56,7.972),10.048,1.173,teal,RGB,(90,0,0),k=28)
        box((0,-51,8.239),(1.418,6.414,.473),ice,mode=RGB)
        for s in sides:bolt(s*15,-90,-3,1.67)


def shell():
    # Rear chamber with cable gutters, removable corner pillars and a
    # bank of alternating exhaust slots close to the motherboard tray.
    with joint('Crosshair • chassis',tag=PC):
        box((0,0,14.25),(434,232,16.49),anodized,3.417,mode=ALLOY)
        box((0,0,24.5),(416,221,5.419),graphite,1.571,mode=ALLOY)
        box((0,107,229),(428,16,418),anodized,3.617,mode=ALLOY)
        box((0,67,229),(419,8.83,398),brushed,1.58,mode=ALLOY)
        box((0,59.2,228),(412,5.741,401),deep,1.521,mode=ALLOY)
        for x in (-195,-93,63):
            for z in (83,226,372):
                disc((x,53.716,z),4.451,9.399,'b88652',METAL,k=10)
        for s in sides:
            for j in sides:
                box((s*189,j*89,4),(42.19,31.69,8),carbon,2.067,mode=ALLOY)
                box((s*208,104*j,228),(16.7,22.74,418),brushed,3.18,mode=ALLOY)
                with group((208*s,117*j,228),0 if j<0 else 180):
                    for v in (-195,195):bolt(0,0,v,3.87)
            box((0,s*110,429),(421,14.59,16.297),anodized,1.827,mode=ALLOY)
            box((0,s*110,28),(421,14.59,14.397),anodized,1.827,mode=ALLOY)
            box((215*s,0,430),(4.242,216,15.371),brushed,1.031,mode=ALLOY)
            box((215*s,0,22),(4.242,216,22.371),brushed,1.181,mode=ALLOY)
        box((-208,0,229),(4.322,201,403),carbon,1.04,mode=ALLOY)
        box((212,86,228),(8.36,46,405),brushed,1.148,mode=ALLOY)
        for s in sides:
            with group((0,110*s,0),0 if s<0 else 180):
                for z in (31,425):
                    box((0,-5.6,z+6 if z<100 else z),(389.42,5.04,2.13),teal if z>100 else orchid,.978,mode=RGB)
                if s>0:
                    box((0,-5.51,223),(393.29,3.88,362),carbon,1.8,mode=ALLOY)
                    for x in (-153.197,153.197):
                        for j in range(33):
                            box((x,-7.607,81+8.616*j),(56,2.441,3.027),steel,1.023,(0,-12.63,0),mode=ALLOY)
                    for i in (-1,0,1):
                        box((i*31,-8.048,226),(14.19,2.8,122),graphite,.982,(0,-31,0),mode=ALLOY)
        with group((-212.1,0,0),-90):
            for j in range(5):
                z=71+j*20.5
                box((35,0,z),(10.59,6.17,17.96),nickel,.912,mode=ALLOY)
                box((35,-3,z),(7.47,2.626,14.172),deep,.401)
                box((35,-4.03,z),(1.754,.996,11.352),contact)
            for j in range(21):
                box((36,0,209+j*8.94),(87.582,3.24,4.288),brushed,.791,mode=ALLOY)
            for j in range(5):
                box((-30,0,254+j*21.76),(27.08,4.982,18.1),steel,.983,mode=ALLOY)
                for s in sides:
                    box((-30+6.1*s,-2.313,254+j*21.76),(8.541,2.481,13.15),deep,.754)
                    box((-30+6.1*s,-3.51,254+j*21.76),(3.679,.923,10.11),'388acc' if j%2 else 'dc5429')
            box((-71,0,53),(40.918,6.717,37.63),brushed,1.673,mode=ALLOY)
            box((-71,-3.739,53),(33.918,7.517,24.63),obsidian,2.673)
            box((-71,-11,53),(28.918,15.517,22.63),carbon,3.123)
        roof()
        cooling()
    # These panels get a separate optical pass in the browser. Their
    # alpha is retained in the editable Blender file and glTF exchange.
    with joint('Crosshair • corner glass'):
        box((0,-112.76,228),(397.7,3,386.81),'5a9bc5',.761,mode=SMOKE)
        box((212.76,-18,228),(3,163.55,386.81),'5a9bc5',.761,mode=SMOKE)


def service_drawer():
    """Keyboard cradle below the swivel stand, facing the delivery alley."""
    from keychron import k8
    with joint('West bank • footing'):
        # Bridge the joint between the oak pier and the raised planking.
        # A return at the east foot hangs above the original lower dock.
        for i in range(6):
            box((.742-.254*i,.263,-.057),(.244,.423,.107),
                [oak,'bb7942','d18c4a'][i%3],.011,mode=WOOD)
        for x in (-.65,.626):
            box((x,.233,-.129),(.126,.551,.123),umber,.012,mode=WOOD)
            box((x,.277,-.335),(.09,.098,.412),umber,.011,mode=WOOD)
            box((x,.277,-.201),(.101,.108,.046),brass,.004,mode=METAL)
        for s in sides:
            for j in sides:
                box((s*.753,.346*j,.327),(.086,.114,.646),umber,.008,mode=WOOD)
                for z in (.054,.582):
                    box((s*.753,.346*j,z),(.103,.123,.041),brass,.005,mode=METAL)
            box((s*.758,.012,.317),(.063,.68,.527),paint,.01,mode=WOOD)
            for k in range(7):
                box((s*.797,.084*(k-3),.325),(.022,.076,.497),oak if k%2 else 'a56441',.007,mode=WOOD)
        box((0,.35,.333),(1.48,.067,.528),ocean,.011,mode=WOOD)
        box((0,.006,.047),(1.57,.793,.079),umber,.012,mode=WOOD)
        box((0,-.379,.064),(1.394,.093,.066),oak,.012,mode=WOOD)
        box((0,0,.646),(1.691,.888,.085),'c57e47',.014,mode=WOOD)
        box((0,0,.691),(1.614,.858,.006),'275063',.002,mode=CLOTH)
        # Copper endplate and a four-light release meter underneath the
        # console. Activity is read from the same boot cycle as the GPU.
        with group((.811,0,.325),90,tag=PC):
            box(O,(.501,.073,.311),ink,.025,mode=ALLOY)
            box((0,-.032,0),(.462,.034,.269),deep,.021,mode=ALLOY)
            logo('BUILD',(0,-.057,.076),.225,ice,tag=PC)
            for k,c in enumerate((teal,sky,orchid,'ff9161')):
                x=(k-1.5)*.096
                box((x,-.054,-.049),(.084,.015,.116),carbon,.006)
                with joint('Clock signal • dispatch '+str(k),(x,-.068,-.095),anim=['boot',k]):
                    box((0,0,.028),(.056,.011,.056),c,.004,mode=RGB)
    with group((0,-.263,.324),(58,0,0),.737,tag=KEYS):
        box((0,0,-.037),(1.925,.728,.051),teal,.016,mode=METAL)
        box((0,0,-.023),(1.91,.716,.046),carbon,.012,mode=ALLOY)
        for s in sides:
            box((s*.516,-.351,.019),(.198,.049,.107),brass,.012,mode=ALLOY)
        k8()
    with group((0,-.448,.668),tag=KEYS):
        box(O,(.706,.045,.088),graphite,.017,mode=ALLOY)
        box((0,-.019,0),(.677,.019,.077),deep,.006)
        logo('Keychron K8-J3',(0,-.032,0),.513,snow,tag=KEYS)
        for j in sides:disc((j*.304,-.032,0),.012,.008,brass,METAL,k=10)
    # Removable USB-C jumper and two fingers of Velcro behind the keys.
    path([(-.684,-.239,.407),(-.705,-.237,.405),(-.719,-.159,.446),
          (-.714,-.067,.466),(-.707,.118,.472),(-.741,.207,.571),
          (-.841,.207,.649),(-.852,.194,.835),(-.81,.127,1.255)],
         .009,carbon,ALLOY,k=7,smooth=4)


def leads():
    """Saved side-on centreline of the LG stand and its two cable ends."""
    with joint('Clock signal • cable loom',tag=PC):
        # Blue DisplayPort from the vertical bracket, power from the PSU.
        # Round each turn behind the lamp instead of passing through it.
        board_edge=BASELINE[1]+.215*3.58
        cables=[
            [(-12.7983,board_edge,2.146),(-12.7983,-4.437,2.146),
             (-12.779,-4.358,2.08),(-12.566,-4.363,1.857),
             (-12.378,-4.466,1.831),(-12.268,-4.526,1.832),
             (-12.069,-4.459,1.831),(-11.949,-4.413,1.806),(-11.89625,-4.35408,1.798)],
            [(-12.4188,board_edge,1.9347),(-12.4188,-4.404,1.9347),
             (-12.321,-4.366,1.757),(-12.296,-4.487,1.59),
             (-12.249,-4.553,1.56),(-12.178,-4.618,1.837),
             (-12.034,-4.603,1.877),(-11.926,-4.553,1.813),(-11.84005,-4.49316,1.798)]]
        for j,points in enumerate(cables):
            x,y,z=points[0]
            box((x,y+.044,z),(.041,.088,.063),graphite,.009,mode=ALLOY)
            box((x,y+.061,z),(.043,.011,.065),teal if not j else 'ed745a',.003,mode=RGB)
            path(points,.0125 if not j else .014,steel if not j else carbon,ALLOY,k=8,smooth=5)
        # The status wire continues behind the T3 terminal and down to the
        # crate press. Its armoured section is clamped to the trestle.
        path([(-12.232,-5.004,1.929),(-12.155,-5.004,1.915),
              (-12.123,-4.976,1.803),(-12.122,-5.001,1.607),
              (-12.078,-5.089,1.506),(-11.984,-5.187,1.398),(-11.931,-5.192,1.193)],
             .013,'426f84',ALLOY,k=8,smooth=5)
        path([(-12.27,-4.81,1.879),(-12.154,-4.813,1.898),(-12.053,-4.791,1.902)],
             .011,carbon,ALLOY,k=8,smooth=5)


def install():
    with joint('West bank • test bench',BASELINE,-90):
        service_drawer()
        with group((0,0,PLINTH),scale=MM):
            shell()
            with group((-65,49,75),tag=BOARD):
                crosshair()
            pump()
            memory()
            storage()
            riser()
            with group((-29,-52,112),tag=CARD):
                astral()
            harness()
        target=(0,-.143,PLINTH+MM*220)
        point('Test bench',target)
    leads()
    lamp((-12.973,-5.09,2.814),.529,'73c7ff',.391)
