"""The keeper's illustration desk above the east canal lock."""
from shops import (
    ALLOY, CLOTH, EMIT, INK, METAL, O, RGB, WOOD, beam, box, brass,
    cos, cyl, disc, gold, group, hoop, ink, ivory, joint, lamp, maple, oak,
    outline, paper, path, pi, pin, point, prism, profile, rod, sin, tau, umber,
)
from mx_master import mouse
from retina import imac, keyboard

# Top face of bore()'s parapet slab. The shoulder of the sloping cottage
# roof beyond it leaves a little over three metres between the two beds.
BASE = (18.04, -7.89, 4.859+.269/2)
TOP = .80
TEAL = '18515a'
CYPRESS = '113844'
CEDAR = 'bd6841'
HONEY = 'f7b166'
STEEL = 'd2c4a6'
SIDES = (-1,1)


def typeface(chars,p,width,hue):
    surface = outline(chars,'segoeuib',lettering=True)
    left,bottom,right,top = surface.bounds
    with group(p,scale=width/(right-left)):
        with group((-(left+right)*.5,0,-(top+bottom)*.5)):
            pin(chars,surface,hue,INK)


def cabinetry():
    # Splayed trestles, timber rails and flat files with half-moon pulls.
    for side in SIDES:
        for front in SIDES:
            beam((side*1.367,front*.661,.024),(side*1.29,front*.577,.67),
                 .126,.12,umber,WOOD,.016)
            box((side*1.367,front*.661,.036),(.14,.14,.072),brass,.012,mode=METAL)
        beam((side*1.342,-.641,.222),(side*1.342,.641,.222),.099,.09,CEDAR)
        box((side*1.048,.006,.455),(.653,1.286,.513),TEAL,.026,mode=WOOD)
        for i in range(3):
            z=.307+i*.144
            box((side*1.048,-.654,z),(.594,.068,.128),CEDAR,.014,mode=WOOD)
            box((side*1.048,-.689,z),(.502,.019,.089),oak,.006,mode=WOOD)
            disc((side*1.048,-.71,z),.036,.03,brass,METAL)
    box((0,.61,.287),(2.571,.068,.17),oak,.016,mode=WOOD)
    box((0,0,.662),(2.818,1.426,.117),CYPRESS,.024,mode=WOOD)
    box((0,0,.706),(2.969,1.515,.039),brass,.012,mode=METAL)
    box((0,0,.763),(3.012,1.554,.074),maple,.018,mode=WOOD)
    for side in SIDES:
        for j in range(2):
            disc((side*(1.388-j*.095),-.775,.755),.018,.009,'ffe0a6',METAL,10)


def slide_drawer(p,colour):
    with group(p):
        box((0,0,.081),(.669,.504,.162),CYPRESS,.022,mode=WOOD)
        for j in range(2):
            z=.049+j*.069
            box((0,-.251,z),(.614,.029,.058),colour,.008,mode=WOOD)
            box((0,-.271,z),(.114,.016,.022),brass,.005,mode=METAL)
        box((0,0,.173),(.683,.518,.033),CEDAR,.009,mode=WOOD)


def glass_lamp():
    # Brass pantograph with two collaborative pointers on the hinged shade.
    # The five pieces of the F are separate panes of coloured glass.
    with joint('Atelier • prototype lamp',(-1.117,.509,.1895),tag='Figma'):
        cyl((-.23,0,.027),.088,.054,CYPRESS,METAL,22)
        joints=[(-.23,0,.047),(-.293,0,.829),(.064,0,1.182),(.064,-.156,1.182)]
        for a,b in zip(joints,joints[1:]):
            rod(a,b,.024,brass,METAL)
        rod((-.191,0,.064),(-.254,0,.829),.01,brass,METAL)
        for p in joints[:3]:
            disc(p,.044,.064,TEAL,ALLOY,18)
            disc((p[0],-.037,p[2]),.024,.017,gold,METAL,14)
        with group(joints[-1]):
            rod(O,(0,0,-.083),.024,brass,METAL)
            cyl((0,0,-.074),.056,.039,TEAL,ALLOY,k=20)
            with group((0,0,-.345),scale=.089):
                colours=['ff4823','ff857b','9d5af9','20c6ff','23e29d']
                for index,(x,z,start,end) in enumerate([
                    (-1,2,90,270),(1,2,-90,90),(-1,0,90,270),
                    (1,0,0,360),(-1,-2,90,360),
                ]):
                    if index==3:
                        disc((x,0,z),1.023,.87,ink,ALLOY,28)
                        disc((x,-.084,z),.96,.78,colours[index],INK,28)
                        continue
                    arc=[(x+cos(a*pi/180),z+sin(a*pi/180))
                         for a in range(start,end+1,9)]
                    if index==1: arc += [(0,z+1),(0,z-1)]
                    elif index==4: arc += [(0,z+1)]
                    else: arc += [(0,z-1),(0,z+1)]
                    prism(arc,0,.9,ink,ALLOY)
                    points=[(x+.958*(u-x),z+.958*(v-z)) for u,v in arc]
                    prism(points,-.128,.73,colours[index],INK)
            for x,z,tint,angle in [(-.216,-.256,'ffe49d',-23),(.156,-.513,'87f0fb',38)]:
                rod((x,0,z),(0,0,-.343),.007,brass,METAL)
                with group((x,-.012,z),(0,angle,0)):
                    prism([(-.04,.062),(.064,0),(.005,-.01),(-.027,-.057)],0,.023,tint,RGB)


def camera():
    # An instant camera feeds a small proof into the tray below the lens.
    with joint('Atelier • instant proof',(-1.113,.269,.1895),8,tag='Adobe Photoshop'):
        blue='124d82'
        box((0,0,.055),(.579,.354,.11),ink,.029)
        box((0,.026,.241),(.561,.297,.344),blue,.052)
        box((0,.024,.392),(.558,.293,.119),'97cee4',.032,mode=ALLOY)
        box((-.04,.035,.45),(.217,.204,.069),ink,.022)
        for x,w,c in [(-.179,.115,'ffdd98'),(-.067,.066,'164162'),(.188,.088,ink)]:
            box((x,-.123,.397),(w,.036,.054),c,.008,mode=INK)
        for i in range(3):
            box((-.179,-.143,.38+.016*i),(.094,.006,.004),paper)
        cyl((.193,.023,.469),.039,.035,'fa6349',k=18)
        for radius,y,d,c in [(.153,-.137,.072,ink),(.144,-.173,.03,'73bde9'),
                             (.131,-.196,.041,'072d53'),(.114,-.218,.015,'001e36')]:
            disc((0,y,.238),radius,d,c,ALLOY,36)
        hoop((0,-.227,.238),.107,.006,'229ceb',ALLOY,k=32)
        typeface('Ps',(0,-.229,.238),.144,'42b5ff')
        for x in SIDES:
            disc((x*.221,-.137,.23),.032,.033,brass if x==1 else 'ef5944',ALLOY,16)
        box((0,-.175,.05),(.44,.019,.028),ink,.005)
        with group((0,-.168,.052),(-57,0,0)):
            box((0,0,-.108),(.324,.009,.222),paper,.003)
            box((0,-.005,-.097),(.294,.004,.159),'ff9955')
            disc((.037,-.009,-.077),.048,.002,'ffec96',INK,24)
            prism([(-.147,-.175),(-.147,-.054),(-.108,-.103),(-.056,-.079),
                   (.021,-.14),(.116,-.063),(.147,-.076),(.147,-.175)],-.011,.004,'264070')


def projector():
    # Driven flanges and an offset take-up reel carry a short loop of film.
    with joint('Atelier • keyframe projector',(1.108,.431,.1895),-9,tag='Adobe After Effects'):
        violet='483079'
        iris='b8acff'
        for s in SIDES:
            for side in SIDES:
                cyl((s*.137,side*.091,.044),.031,.088,brass,METAL,12)
        box((0,0,.227),(.46,.268,.33),violet,.037)
        box((0,0,.093),(.497,.294,.048),ink,.011)
        for x,z in [(-.137,.541),(.153,.568)]:
            rod((x*.8,-.017,.294),(x,-.017,z),.037,brass,METAL)
            disc((x,-.062,z),.039,.116,STEEL,ALLOY)
        path([(-.133,-.085,.654),(.167,-.085,.68),(.261,-.085,.592),
              (.183,-.085,.38),(-.142,-.085,.369),(-.247,-.085,.532),
              (-.133,-.085,.654)],.011,'201c3b',smooth=4)
        for i,(x,z) in enumerate([(-.137,.541),(.153,.568)]):
            with joint('Projector • reel '+str(i+1),(x,-.091,z),anim=['spin',1,9,i*.34]):
                disc(O,.139,.06,ink,ALLOY,30)
                for side in SIDES:
                    disc((0,side*.038,0),.142,.017,iris,ALLOY,32)
                    for j in range(6):
                        a=j*tau/6
                        disc((.088*cos(a),side*.049,.088*sin(a)),.034,.009,'231a42',INK,14)
                disc((0,-.051,0),.037,.044,brass,METAL)
                disc((0,-.076,0),.012,.008,ink,ALLOY,8)
        with group((.197,0,.236),90):
            for y,r,d,c in [(0,.112,.072,ink),(-.063,.083,.126,violet),
                            (-.132,.094,.026,brass),(-.15,.081,.017,'ffcf8e')]:
                disc((0,y,0),r,d,c,EMIT if y<-.14 else ALLOY,24)
        disc((-.008,-.134,.246),.135,.047,'140a44',ALLOY,28)
        hoop((-.008,-.159,.246),.127,.007,iris,ALLOY,k=32)
        typeface('Ae',(-.008,-.16,.246),.18,iris)
        for i in range(4):
            box((.168,-.141,.176+i*.055),(.067,.023,.016),ink,.004)
        # Tiny gold keyframes along the brass transport.
        rod((-.18,-.163,.094),(.18,-.163,.094),.004,STEEL,METAL)
        for x in [-.162,.074,.158]:
            box((x,-.166,.094),(.023,.019,.023),gold,.002,(0,45,0),METAL)


def inkwell():
    with joint('Atelier • vector nib',(.68,.041,0),-8,tag='Adobe Illustrator'):
        cyl((0,0,.038),.117,.076,TEAL,WOOD,k=28)
        cyl((0,0,.083),.125,.019,brass,METAL,k=28)
        with group((0,0,.0925),scale=.862):
            pen()


def pen():
    orange='ffa322'
    profile(O,[(0,.105),(.02,.125),(.106,.132),(.192,.111),
               (.227,.066),(.264,.062)],'421906',ALLOY,32)
    for z,r in [(.031,.124),(.202,.099),(.244,.075)]:
        cyl((0,0,z),r,.017,orange,METAL,k=28)
    disc((0,-.121,.119),.081,.026,'381701',ALLOY,24)
    typeface('Ai',(0,-.136,.119),.111,orange)
    with group(O,(0,6,0)):
        cyl((0,0,.34),.039,.197,'ae4218',k=22,end=.059)
        for z in (.396,.434):
            cyl((0,0,z),.065,.023,brass,METAL,k=22)
        prism([(-.063,.444),(-.091,.532),(0,.705),(.091,.532),(.063,.444)],
              0,.025,'ffb037',METAL)
        prism([(-.066,.537),(-.012,.645),(-.028,.473)],-.014,.007,'ffeda5',INK)
        rod((0,-.016,.55),(0,-.016,.696),.004,'692118')
        disc((0,-.017,.551),.016,.009,ink,INK,16)
        # A Bézier handle springs from the tip of the pen.
        path([(0,0,.7),(.068,0,.747),(.143,0,.77),(.176,0,.861),
              (.128,0,.98)],.007,orange,RGB,smooth=5)
        rod((.161,0,.773),(.189,0,.953),.003,orange,RGB,k=6)
        for x,z in [(.161,.773),(.189,.953),(.128,.98)]:
            disc((x,0,z),.014,.012,orange,RGB,12)
        box((.176,0,.861),(.036,.018,.036),gold,.003)


def catalogue():
    # A two-page spread tilted on a lectern, with sewn sections, margin
    # guides, two columns of type, a bleed strip and a ribbon bookmark.
    with joint('Atelier • page proofs',(1.117,-.425,.147),-7,tag='Adobe InDesign'):
        raspberry='751441'
        pink='ff5b9f'
        for s in SIDES:
            with group((s*.196,0,-.004),90):
                prism([(-.218,-.143),(.197,-.143),(.197,.074)],0,.043,TEAL,WOOD)
        with group(O,(31,0,0)):
            box((0,0,-.028),(.695,.477,.034),raspberry,.013)
            for s in SIDES:
                box((s*.17,0,-.009),(.328,.445,.033),'ffefc4',.009)
                for i in range(4):
                    box((s*.167,0,.01+i*.003),(.32-i*.006,.438-i*.005,.004),paper,.001)
                for x in (.047,.287):
                    box((s*x,0,.025),(.002,.337,.002),pink)
            box((0,0,.007),(.017,.427,.028),'d78956',.005)
            box((-.026,-.114,.024),(.021,.29,.004),pink)
            with group((0,0,.027),(-90,0,0)):
                # Facing page title and a miniature sunset.
                box((-.167,0,.123),(.218,.003,.065),raspberry)
                typeface('Id',(-.166,-.003,.033),.116,'d31468')
                box((.164,0,.079),(.207,.004,.149),'ff8955')
                disc((.188,-.003,.076),.055,.003,gold,INK,20)
                prism([(.061,.007),(.061,.11),(.119,.06),(.159,.087),
                       (.22,.035),(.267,.075),(.267,.007)],-.006,.003,TEAL)
                for s in SIDES:
                    for column in SIDES:
                        for line in range(7):
                            width=.082 if line%3 else .063
                            box((s*.167+column*.054,-.002,-.037-.018*line),
                                (width,.002,.006),ink if line else pink)
                for j,col in enumerate(['17aece','e83471','ffc842',ink]):
                    box((.19+j*.023,0,-.182),(.019,.003,.016),col)


def peripherals():
    # The archived mice are in fitted, tilted charging trays. The current
    # mouse is next to the keyboard on the green cutting mat.
    with joint('Atelier • cutting mat'):
        box((.04,-.382,.008),(1.315,.598,.016),CYPRESS,.006)
        for i in range(3):
            for s in SIDES:
                box((.04+s*(.646-i*.009),-.382,.016),(.002,.56,.001),'6cae9f')
        for j in range(41):
            box((.04+(j-20)*.03,-.65,.016),(.002,.029 if j%5==0 else .015,.001),'79b8a2')
    keyboard()
    for version,x in [('2S',-1.261),('3',-.856)]:
        with group((x,-.404,0),tag='Logitech MX Master '+version):
            with group(O,90):
                prism([(-.272,0),(.239,0),(.239,.18),(-.272,.024)],0,.36,TEAL,WOOD)
            with group((0,0,.108),(17,0,0)):
                box(O,(.359,.534,.021),brass,.009,mode=ALLOY)
                box((0,0,.01),(.345,.52,.014),CYPRESS,.006,mode=CLOTH)
                box((0,-.227,.026),(.322,.052,.023),TEAL,.008)
                with group((0,-.229,.039),(-90,0,0)):
                    typeface('MX '+version,O,.118,ivory)
                mouse(version,(0,.01,.017),24)
    mouse('4',(.493,-.362,.016),19)
    with group((.493,-.594,.018),(-90,0,0),tag='Logitech MX Master 4'):
        typeface('MX 4',O,.116,ivory)


def atelier():
    point('Design quay',(BASE[0],BASE[1],BASE[2]+1.265))
    with joint('Design quay',BASE,-90):
        cabinetry()
        with group((0,0,TOP)):
            slide_drawer((-1.113,.37,0),'2f6976')
            slide_drawer((1.108,.43,0),'854164')
            imac()
            camera()
            glass_lamp()
            projector()
            inkwell()
            catalogue()
            peripherals()
    lamp((18.05,-6.83,6.694),.691,'ffbd7b',.93)
    lamp((17.915,-7.887,6.401),.702,'82d4ff',.47)
