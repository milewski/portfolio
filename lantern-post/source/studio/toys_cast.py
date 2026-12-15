"""Bay 03. Native scale in metres with the vehicles looking down -Y.

Each pivot is an editable action. The wheel animation is a full revolution,
steering is sampled from the toe-in action, and the sprung body is a third
independent movement. The same exports are used in the U1 and on the road.
"""
from toys_studio import *


def mechanism(parent, name, p, motor):
    root = pivot(parent, name, p)
    root['motor'] = motor
    return root


def wheel(car, tag, sx, sy):
    """Separate turntable, rim and knobbly rubber tread."""
    anchor = (sx*.186, sy*.225, .103)
    steering = mechanism(car, tag+'Knuckle', anchor, 'steer' if sy < 0 else 'fixed')
    if sy < 0:
        angle(steering, Z, [(0,-27.), (1,0), (2,27.)])
    rotor = mechanism(steering, tag+'Tyre', ORIGIN, 'axle')
    swivel(rotor, X)
    band = [(.046,-.044), (.076,-.044), (.086,-.041), (.092,-.036),
            (.099,-.024), (.099,.024), (.095,.035), (.089,.041), (.076,.044), (.046,.044)]
    twist(turn('Shoulder rubber', rotor, ORIGIN, band, RUBBER, 28, soft=True), Y, pi/2)
    for k in range(16):
        a = k*tau/16
        for s in (-1, 1):
            block = slab('Herringbone tread', rotor,
                         (s*.016, -.096*sin(a), .096*cos(a)), (.035, .018, .014),
                         '31303e' if k%2 else '242534')
            block.rotation_euler = (Quaternion(X,a) @ Quaternion(Z,.35*s)).to_euler()
    x = sx*.044
    twist(cylinder('Dished rim', rotor, (x,0,0), .057,.005, NIGHT, 24), Y, pi/2)
    twist(ring('Ivory rim', rotor, (x,0,0), .054,.006, ENAMEL, 24, 6), Y, pi/2)
    for i in range(5):
        a = i*tau/5 + .12
        arm = slab('Forged spoke', rotor, (x+.003*sx, -.031*sin(a), .031*cos(a)),
                   (.009,.011,.041), alloy(BONE))
        arm.rotation_euler.x = a
    for radius, offset, color in [(.022,.005,FLAME),(.014,.013,alloy(GOLD)),(.006,.018,INK)]:
        twist(cylinder('Hub lock',rotor,(x+sx*offset,0,0),radius,.009,color,12),Y,pi/2)
    # Dark suspension cross members tie the axle to the sprung body.
    line('Axle', car, (.065*sx,.225*sy,.102),(.168*sx,.225*sy,.102),.017,alloy(SMOKE),12)
    line('Damper', car, (.089*sx,.225*sy,.17),(.151*sx,.225*sy,.101),.011,GOLD)


def rally():
    rover = pivot(None, 'Roadster', (-1.09, 0, 0), '01 • Reef runner')
    for sx, corner in [(-1,'L'), (1,'R')]:
        for sy, end in [(-1,'Front'),(1,'Rear')]:
            wheel(rover, end+corner, sx, sy)
    car = mechanism(rover, 'Springs', ORIGIN, 'suspension')
    motion(car, [
        (t, (0,0,z), Euler((radians(a), radians(roll), 0),'XYZ').to_quaternion(), None)
        for t,z,a,roll in [(0,0,0,0),(.23,.003,.46,-.5),(.49,-.004,-.65,.18),
                           (.72,.002,.65,.42),(.9,-.001,-.32,0),(1.2,.003,0,-.43),
                           (1.53,-.004,-.8,.52),(1.8,.001,.65,.3),(2,0,0,0)]])
    slab('Running chassis', car, (0,0,.094),(.243,.639,.058),INK,.015)
    # The ends are tucked in to give the front wheels steering clearance.
    shell = [(0,-.357),(.104,-.353),(.128,-.327),(.129,-.122),
             (.162,-.083),(.162,.094),(.128,.137),(.128,.313),
             (.108,.337),(0,.351)]
    shell += [(-x,y) for x,y in shell[-2:0:-1]]
    loft('Wraparound rocker', car, shell,
         [(.098,.872,.968,0),(.12,1,1,0),(.143,.994,1,0)],DARK_RED,.004)
    loft('Coachwork • vermilion',car,shell,
         [(.135,.967,.995,0),(.151,1,1,0),(.202,.963,.965,.003),(.212,.86,.93,.004)],
         FLAME,.004)
    # Flared arches are partial annuli. Clear the tyres through the suspension stroke.
    for sideSign in (-1,1):
        for s in (-1,1):
            path = [(.225*s + rad*cos(radians(deg)),.103+rad*sin(radians(deg)))
                    for rad,angles in [(.127,range(25,156,10)),(.115,range(155,24,-10))]
                    for deg in angles]
            side('Fender arch',car,.151*sideSign,path,.082,FLAME,.003)
        slab('Sill line',car,(sideSign*.163,0,.129),(.013,.18,.012),BONE,.003)
        slab('Door inlay',car,(sideSign*.158,0,.176),(.014,.171,.041),ENAMEL,.006)
        for i in range(3):
            ob = slab('Rally chevron',car,(.166*sideSign,-.046+.033*i,.176),(.003,.016,.033),FLAME)
            ob.rotation_euler.x = -.39
    # A two-piece canopy with separate pillars and a white visor.
    canopy = [(.095,-.165),(.123,-.133),(.128,.127),(.111,.169),
              (-.111,.169),(-.128,.127),(-.123,-.133),(-.095,-.165)]
    loft('Window seals',car,canopy,[(.207,.979,1,.011),(.223,.97,.94,.014)],INK,.003)
    loft('Ocean glass',car,canopy,[(.219,.953,.94,.013),(.303,.845,.605,.02)],'23405e',.004)
    for s in (-1,1):
        for y, end, x, ex in [(-.15,-.082,.091,.079),(.18,.119,.105,.092),(.023,.024,.121,.107)]:
            line('Roll pillars',car,(s*x,y,.209),(s*ex,end,.307),.009,FLAME)
        line('Headlight reflection',car,(s*.089,-.136,.236),(s*.075,-.088,.295),.0025,'4e92a6')
        slab('Wing mirror',car,(s*.153,-.078,.244),(.048,.023,.023),FLAME,.005)
        slab('Mirror glass',car,(s*.153,-.065,.244),(.033,.003,.014),alloy('a8d4dc'))
        line('Mirror stalk',car,(s*.126,-.069,.224),(s*.144,-.082,.245),.005,INK)
    slab('Roof panel',car,(0,.019,.307),(.235,.213,.021),FLAME,.01)
    slab('Roof stripe',car,(0,.019,.319),(.119,.198,.005),ENAMEL,.002)
    # A bold roof number makes the toy readable in map view.
    for y in (-.008,.046):
        ring('Number 8',car,(0,y,.323),.028,.0084, NIGHT, 20, 6)
    for s in (-1,1):
        slab('Double speed stripe',car,(s*.029,-.233,.213),(.039,.164,.003),ENAMEL,.001)
        slab('Matching deck stripe',car,(s*.029,.249,.213),(.039,.116,.003),ENAMEL,.001)
        line('Deck wing mount',car,(s*.091,.283,.199),(s*.091,.322,.278),.012,INK)
        end = slab('Spoiler end cap',car,(s*.173,.33,.277),(.012,.085,.046),DARK_RED,.005)
        end.rotation_euler.x = .18
    ob = slab('Aerowing',car,(0,.332,.282),(.343,.067,.018),GOLD,.005)
    ob.rotation_euler.x = .18
    slab('Front bumper',car,(0,-.35,.106),(.31,.044,.035),INK,.009)
    slab('Rear buffer',car,(0,.347,.106),(.31,.04,.035),INK,.009)
    slab('Rear panel',car,(0,.343,.159),(.221,.022,.056),NIGHT,.007)
    slab('Number plaque',car,(0,.355,.16),(.092,.004,.035),BONE,.002)
    for i in range(6):
        slab('Plaque lettering',car,((i-2.5)*.012,.358,.16),(.006,.002,.016),INK)
    for x in (-.089,.089):
        slab('Stop light',car,(x,.355,.16),(.042,.008,.032),glow('ff3726',.65),.003)
        line('Exhaust',car,(x,.323,.087),(x,.375,.087),.016,alloy('c1c6cd'),14)
        line('Exhaust throat',car,(x,.374,.087),(x,.377,.087),.012,INK,14)
    slab('Grille recess',car,(0,-.353,.161),(.125,.014,.047),INK,.005)
    for i in range(7):
        slab('Grille rib',car,((i-3)*.015,-.361,.161),(.004,.003,.032),alloy(SMOKE))
    for s in (-1,1):
        for y,r,h,c in [(-.343,.035,.027,INK),(-.357,.029,.008,alloy(BONE)),
                        (-.362,.022,.008,glow('fff6b2',.65))]:
            cylinder('Headlamp',car,(s*.093,y,.169),r,h,c,20,True)
    line('Aerial mount',car,(-.081,.192,.209),(-.081,.205,.234),.008,INK,12)
    line('Aerial',car,(-.081,.205,.234),(-.093,.228,.344),.0026,alloy('85a5b5'))
    oval('Aerial tip',car,(-.093,.228,.344),(.009,.009,.009),GOLD,10,6)
    return rover

def buoy(parent,sx):
    x = .146*sx
    twist(ring('Life ring', parent, (x, .03, .217), .039, .009, FLAME, 24, 7), Y, pi/2)
    for j in range(4):
        a = j*pi/2+.45
        y, z = .03+.039*cos(a), .217+.039*sin(a)
        piece = cylinder('Canvas tape', parent, (x, y, z), .00975, .018, WHITE, 10)
        piece.rotation_euler.x = a


def tug():
    ferry = pivot(None, 'Tugboat', ORIGIN, '02 • Penny packet')
    # Four successive shells follow the same hand-drawn waterlines. The
    # keel is at zero on the PEI sheet and .073 m below the canal surface.
    sidep = [(0,-.427),(.037,-.412),(.098,-.362),(.148,-.284),(.183,-.179),
             (.194,-.049),(.19,.132),(.173,.287),(.147,.352),(.108,.372),(0,.375)]
    stations = sidep + [(-x,y) for x,y in sidep[-2:0:-1]]
    loft('Deep keel',ferry,stations,
         [(.001,.31,.70,.028),(.009,.45,.75,.026),(.045,.777,.897,.02),
          (.082,.922,.956,.012),(.086,.931,.958,.011)],'a0353c',sub=1)
    loft('Boot top',ferry,stations,[(.078,.926,.955,.012),(.093,.95,.964,.01)],BONE)
    loft('Carvel planking',ferry,stations,
         [(.091,.95,.964,.01),(.108,.995,.98,.006),(.142,1,1,0)],BLUE,.003)
    loft('Skipper stripe',ferry,stations,[(.126,1.002,.994,.002),(.137,1.008,1,0)],ENAMEL)
    loft('Fender rail',ferry,stations,[(.14,1.04,1.018,0),(.158,1.04,1.018,0)],INK,.004)
    loft('Maple deck',ferry,stations,[(.153,.969,.974,0),(.163,.964,.969,0)],'d88750',.002)
    for n in range(-5,6):
        depth = [.379,.372,.353,.334,.29,.198][abs(n)]
        span = [.341,.339,.337,.331,.297,.215][abs(n)]
        slab('Deck seam',ferry,(n*.03,(span-depth)/2,.163),(.0022,span+depth,.0012),'915043')
    for sign in (-1,1):
        # Woven towline around the bow, clear of the wheelhouse.
        rail = []
        for x,y in sidep[:6]:
            p = (.896*sign*x, .914*y, .213)
            rail.append(p)
            if sign == 1 or x:
                line('Bow stanchion',ferry,(*p[:2],.161),p,.0047,alloy(GOLD))
        wire('Bow safety rail',ferry,rail,.0053,BONE,quality=1)
        wire('Stern safety rail',ferry,[(sign*x*.91,y*.91,.205) for x,y in sidep[6:]],.005,ENAMEL,quality=1)
        for x,y in sidep[6:10]:
            line('Stern stanchion',ferry,(sign*x*.91,y*.91,.16),
                 (sign*x*.91,y*.91,.206),.004,alloy(GOLD))
        for y,x in [(-.164,.191),(.134,.198),(.257,.187)]:
            twist(ring('Tyre fender',ferry,(x*sign,y,.119),.032,.011,RUBBER,20,6),Y,pi/2)
            line('Spliced line',ferry,((x-.023)*sign,y,.177),(x*sign,y,.149),.003,BONE)
        for x,y in [(.065,-.298),(.089,.252)]:
            cylinder('Mooring cleat',ferry,(x*sign,y,.176),.011,.025,INK,10)
            slab('Mooring horn',ferry,(x*sign,y,.192),(.042,.016,.008),alloy(SMOKE),.002)
    for i in range(3):
        ring('Coiled line',ferry,(-.067,.274,.168+i*.006),.035,.003,ENAMEL,18,5)
    # Recessed wheelhouse windows and copper visor.
    slab('Deckhouse',ferry,(0,-.045,.194),(.243,.257,.072),ENAMEL,.014)
    slab('Teal sill',ferry,(0,-.055,.229),(.254,.253,.018),JADE,.005)
    slab('Wheelhouse glass',ferry,(0,-.062,.265),(.219,.211,.068),NIGHT,.01)
    for sx in (-1,1):
        for j in range(3):
            slab('Side mullion',ferry,(sx*.11,-.159+j*.096,.263),(.014,.015,.076),BONE,.002)
            slab('Front mullion',ferry,(sx*(.033+j*.035),-.166,.266),(.008,.011,.074),ENAMEL,.001)
        slab('Pilot side lights',ferry,(sx*.119,-.081,.332),(.026,.049,.019),
             glow(STARBOARD if sx>0 else PORT,.64),.005)
        buoy(ferry,sx)
        for x in (.016,.056,.09):
            line('Glass glint',ferry,(sx*x,-.17,.247),(sx*(x+.011),-.17,.273),.002,'537e9f')
    slab('Wheelhouse eaves',ferry,(0,-.069,.304),(.278,.258,.024),FLAME,.008)
    slab('Cream visor',ferry,(0,-.078,.318),(.278,.257,.009),ENAMEL,.004)
    slab('Top hatch',ferry,(0,-.106,.326),(.119,.072,.011),GOLD,.004)
    for i in range(3):
        slab('Hatch louver',ferry,(0,-.123+i*.017,.333),(.088,.009,.005),NIGHT,.002)
    cylinder('Beacon plinth',ferry,(0,-.02,.332),.026,.022,alloy(GOLD))
    oval('Rotating beacon',ferry,(0,-.02,.345),(.017,.017,.019),glow('ffb654',.72),12,7)
    turn('Funnel', ferry, (0,.136,0),
         [(.066,.161),(.066,.195),(.052,.214),(.052,.318)],INK,24,soft=True)
    for z,r,h,col in [(.257,.054,.044,FLAME),(.282,.055,.009,ENAMEL),
                      (.312,.056,.026,INK),(.326,.043,.003,'0c182b')]:
        cylinder('Funnel bands',ferry,(0,.136,z),r,h,col,24)
    # Mast extends only after the ship has cleared the printer.
    mast = mechanism(ferry,'Antenna',(0,.081,.18),'mast')
    motion(mast, [(0,None,None,(1,1,.48)),(1,None,None,(1,1,.48)),
                  (1.42,None,None,(1,1,1)),(2,None,None,(1,1,1))])
    cylinder('Mast',mast,(0,0,.137),.005,.275,alloy(BONE),10)
    pennant = mechanism(mast,'Pennant',(0,0,.245),'idle')
    angle(pennant, Z, [(0,7),(.46,-11),(.69,6),(.97,-2),(1.41,-9),(1.79,10),(2,7)])
    side('Signal pennant',pennant,0,[(0,.022),(.111,.008),(.066,-.009),(.11,-.034),(0,-.025)],.006,FLAME)
    for k in (-1,1):
        side('Flag diamond',pennant,k*.003,[(.015,0),(.028,.012),(.044,0),(.028,-.016)],.003,ENAMEL)
    rotor = mechanism(ferry, 'Screw', (0,.328,.052), 'shaft')
    swivel(rotor,Y,2,3)
    cylinder('Screw axle',rotor,ORIGIN,.012,.088,alloy(BONE),12,True)
    for i in range(3):
        a = i*tau/3
        ob = oval('Brass propeller',rotor,(.022*cos(a),.039,.022*sin(a)),(.021,.005,.01),alloy(GOLD),10,5)
        ob.rotation_euler = (Quaternion(Y,-a) @ Quaternion(X,.56)).to_euler()
    wake = mechanism(ferry,'Spindrift',(0,.15,.073),'wake')
    wake.scale = (.0001,)*3
    # Break the Kelvin wake into three scalloped fronts. Each front
    # surges at its own phase and slips under the surface at the tips.
    for i in range(3):
        surface = mechanism(wake, 'Wave'+str(i), ORIGIN, 'spray')
        keys = []
        for k in range(61):
            roll = k*tau/30 + 2.1*i
            keys.append((k/30,(0,.023*sin(roll),.008*cos(roll)),
                         None,(1+.046*sin(roll),1+.074*cos(roll),1)))
        motion(surface, keys)
        for s in (-1,1):
            for j in range(3):
                rings = []
                phase = 1.32*i+.82*j+.74*s
                for k in range(11):
                    t = k/10
                    u = .015*i+.248*j+.201*t+.031*sin(phase)
                    width = .148+.353*u+.064*sin(2.73*u)+i*.033
                    width += .021*sin(t*pi)+.008*sin(u*24+phase)
                    length = -.331+i*.179+1.063*u
                    r = .001 + (.015-.003*i)*sin(t*pi)
                    z = .013*sin(pi*t)+.01*sin(phase)-.006
                    for m in range(6):
                        a = -tau*m/6
                        rings.append((s*width+r*cos(a),length,z+.51*r*sin(a)))
                solid('White caps',surface,ORIGIN,rings,connect(6,11),
                      ('d5fffa','98e8e3','68c5cf')[i],soft=True)
    for j in range(7):
        a = j*2.39996
        kick = mechanism(wake, 'Foam'+str(j), ORIGIN, 'spray')
        oval('Foam bead', kick, ORIGIN, (.012,.019,.007),'e8ffed',8,5)
        keys = []
        # A one-step hold at the wrap prevents a bead reversing across the wake.
        j0 = j*4
        for k in range(61):
            t = ((k+j0)%30)/29
            keys.append((k/30,(cos(a)*(.051+.219*t), .197+.63*t,.003+.043*sin(pi*t)),
                         None, .01+1.45*sin(pi*t)))
        motion(kick,keys,'LINEAR')
    return ferry


def rocket():
    # A tiny silver mechanical pencil for the sky. Two articulated stages,
    # rounded fins, jewel lights and an unmistakable red mission medallion.
    toy = pivot(None, 'Skylark', (1.02,0,0), '03 • Skylark')
    silver = alloy('c0d1db')
    steel = alloy('8298ae')
    pewter = alloy('58738c')
    moon = alloy('e2edf0')
    booster = pivot(toy,'Booster')
    lower = [(.076,.022),(.08,.026),(.08,.048),(.075,.055),(.073,.444),
             (.075,.456),(.075,.477),(.068,.484),(.068,.504)]
    turn('Booster • spun aluminium',booster,ORIGIN,lower,silver,40,soft=True)
    for z,r,h,c in [(.028,.082,.016,pewter),(.059,.076,.009,pewter),
                    (.066,.076,.006,GOLD),(.332,.075,.011,steel),
                    (.432,.075,.009,NIGHT),(.446,.077,.009,FLAME),
                    (.459,.079,.009,steel),(.47,.078,.008,moon),
                    (.487,.07,.014,INK),(.501,.075,.006,GOLD)]:
        cylinder('Collar',booster,(0,0,z),r,h,c,40)
    for j in range(8):
        cylinder('Barrel seam',booster,(0,0,.094+j*.044),.0753-j*.0002,.0022,steel,32)
    for i in range(8):
        a = tau*i/8
        x,y = .076*cos(a),.076*sin(a)
        line('External rib',booster,(x,y,.044),(x*.97,y*.97,.148),.003,steel,8)
    for s in (-1,1):
        line('Silver stringer',booster,(s*.075,-.003,.065),(s*.074,-.003,.414),.006,steel,10)
        line('Orange return',booster,(s*.077,.009,.065),(s*.076,.009,.417),.0026,FLAME,8)
        for i in range(4):
            slab('Band keeper',booster,(s*.075,.002,.103+.092*i),(.013,.027,.007),moon)
    for i in range(4):
        # Heat-darkened grilles. The proud rims and open lattice stay crisp
        # in the underbelly camera at the end of the ascent.
        a = tau*i/4 + pi/4
        d, w = Vector((cos(a),sin(a),0)), Vector((-sin(a),cos(a),0))
        for sign in (-1,1):
            arm = d*.079 + sign*w*.017
            line('Folded hinge',booster,(*arm[:2],.388),(*arm[:2],.431),.006,pewter)
        for n in range(-2,3):
            arm = d*.086 + w*.015*n
            line('Grid fin vertical',booster,(*arm[:2],.366),(*arm[:2],.426),.0025,NIGHT,6)
            arm = d*.087 + Vector((0,0,.396+.015*n))
            line('Grid fin horizontal',booster,arm-w*.031,arm+w*.031,.0025,NIGHT,6)
    cylinder('Engine ring',booster,(0,0,.021),.075,.007,INK,28)
    for i in range(9):
        a = tau*i/9
        x,y = .052*cos(a),.052*sin(a)
        turn('Brass bell',booster,(x,y,0),[(.014,.001),(.015,.004),(.008,.021)],pewter,12,soft=True)
        cylinder('Ceramic jewel',booster,(x,y,0),.01,.002,glow(CORAL,.42),12)
    turn('Bell cluster',booster,ORIGIN,[(.03,.001),(.031,.004),(.018,.024)],steel,18,soft=True)
    cylinder('Core light',booster,(0,0,.001),.022,.003,glow('b3efff',.55),16)

    orbiter = pivot(toy, 'Orbiter', (0,0,.501))
    profile = [(.063,.009),(.073,.012),(.075,.016),(.075,.186),(.074,.22),
               (.071,.245),(.063,.276),(.048,.308),(.026,.336),(.012,.348),(.003,.351)]
    hull = turn('Orbiter • faceted heat tiles',orbiter,ORIGIN,profile,moon,48,soft=True)
    # A split finish across an already continuous surface, with no decal
    # coplanarity or disconnected sheets down the length of the nose.
    hull.data.materials.append(paint('25354a'))
    hull.data.materials.append(paint('314058'))
    for polygon in hull.data.polygons:
        if polygon.center.y > .001:
            polygon.material_index = 1 + int(polygon.center.z>.257)
    for i in range(3):
        a = tau*i/3
        x,y=.035*cos(a),.035*sin(a)
        turn('Orbital bell',orbiter,(x,y,0),[(.019,-.002),(.02,.001),(.014,.027)],pewter,16,soft=True)
        cylinder('Ion light',orbiter,(x,y,-.003),.011,.003,glow(AQUA,.62),12)
    for z,r,h,c in [(.021,.076,.009,pewter),(.037,.076,.008,GOLD),
                    (.138,.0757,.004,steel),(.215,.0748,.003,steel)]:
        cylinder('Orbiter collar',orbiter,(0,0,z),r,h,c,40)
    for s in (-1,1):
        # Bold black edges, pale inset panels and compact side markers.
        for aft in (True,False):
            shape = ([(.062,.022),(.135,.003),(.137,.036),(.107,.104),(.068,.122)]
                     if aft else [(.057,.228),(.103,.205),(.106,.227),(.064,.284),(.049,.29)])
            fin = [(s*x,z) for x,z in shape]
            cross('Aft flap' if aft else 'Canard',orbiter,.004,fin,.017,NIGHT,.003)
            x0,z0 = np.mean(fin,axis=0)
            inset = [(x0+(x-x0)*.83,z0+(z-z0)*.83) for x,z in fin]
            cross('Tiled leading edge',orbiter,-.005,inset,.006,silver,.0012)
        line('Aerodynamic cap',orbiter,(s*.103,-.011,.074),(s*.123,-.011,.026),.003,FLAME)
        line('Tip marker',orbiter,(s*.13,.001,.008),(s*.136,.001,.03),.004,glow(PORT if s<0 else STARBOARD))
        for i in range(2):
            a = s*(.22+.46*i)
            c,sn = cos(a),sin(a)
            pos = (.069*sn,-.069*c,.25-.012*i)
            iris = oval('Observation glass',orbiter,pos,(.014,.005,.018),INK,12,6)
            iris.rotation_euler = (-.245,0,a)
            glint = oval('Ocean reflection',orbiter,(pos[0]+.003*sn,pos[1]-.005*c,pos[2]-.002),
                         (.009,.002,.011),glow('55c3e1',.13),12,6)
            glint.rotation_euler = (-.245,0,a)
    for unit,z,rad in [(orbiter,.092,.028),(booster,.248,.034)]:
        cylinder('Enamel patch',unit,(0,-.074,z),rad,.008,FLAME,24,True)
        twist(star('North Star',unit,(0,-.079,z),rad*.8,WHITE),X,pi/2)
    for j in range(3):
        slab('Flight bars',orbiter,(0,-.076,.167+.012*j),(.044-j*.008,.004,.006),NIGHT)
    # The nested nozzle plume is a native animation with slight extrusion
    # pulses. Interactive thrust only changes its master scale.
    for parent, tag, r in [(booster,'Lift',.063),(orbiter,'Cruise',.038)]:
        engine = mechanism(parent,tag+'Engine',ORIGIN,'engine')
        for i,(outer,depth,col) in enumerate([(1.,1.,'ffa03b'),(.76,1.26,'92e3ff'),(.46,1.64,'ffedb1')]):
            emitter = mechanism(engine,tag+'Cone'+str(i),ORIGIN,'flame')
            sect = [(.002,-depth*.212),(.28*r*outer,-depth*.153),
                    (.87*r*outer,-depth*.059),(r*outer,-.031),(.85*r*outer,-.009)]
            turn('Silk flame', emitter,ORIGIN,sect,glow(col,.79),20,soft=True)
            keys = []
            for j in range(17):
                pulse = sin((j*3+i)*pi/4)
                keys.append((j/8, None, None, (1-.042*pulse,1-.042*pulse,1+.145*pulse)))
            motion(emitter,keys)
    return toy


def crane(ship):
    """Parallel window washers carry a detachable build raft from U1 to a berth.

    Coordinates relative to the centre of the lowered PEI plate. The bridge on
    the east bank is at x=10.54. For the boat we slew 27 degrees to starboard
    to clear the bridge apron before paying out the longer lifting cables.
    """
    name = 'Marina' if ship else 'Driveway'
    base = pivot(None, name, (3.25 if ship else -3.25,1.7,.126),
                 ('05 • Quayside winch' if ship else '04 • Launch cradle'))
    y0, deck, mast = -.845, .02, .744
    # Cantilever bracket bolts to either black post at the door.
    slab('Header',base,(0,y0,mast), (1.307,.081,.056),NIGHT,.009)
    for s in (-1,1):
        slab('White clamp',base,(s*.622,-.801,mast),(.122,.17,.117),ENAMEL,.012)
        cylinder('Pivot cap',base,(s*.623,-.896,mast),.029,.026,alloy(GOLD),16,True)
        for k in range(3):
            slab('PI strip',base,(s*(.226+.059*k),y0-.042,mast),(.037,.009,.022),
                 glow(AQUA if k else GOLD))
    cylinder('Slewing bearing',base,(0,y0,mast+.028),.095,.036,alloy(GOLD),24)
    # The rail extends and retracts symmetrically about each winch cable.
    jib = mechanism(base,name+'Jib',(0,y0,mast),'loader')
    angle(jib,Z,[(0,0),(.66,0),(1.31,27.88 if ship else 4.5),(2,27.88 if ship else 4.5)])
    reach = 3.858 if ship else 1.244
    down = -2.34 if ship else -1.197
    rate = [(0,.1,.004),(.53,.1,.004),(.695,.125,.057),(.818,.279,.057),
            (1.197,reach,.057),(1.286,reach,0),(1.836,reach,down),(2,reach,down)]
    arm = mechanism(jib,name+'Truss',ORIGIN,'loader')
    motion(arm,[(t,None,None,(1,l,1)) for t,l,z in rate])
    for s in (-1,1):
        slab('Extrusion',arm,(s*.039,-.5,.066),(.029,1.,.052),alloy('798b9c'))
        slab('Safety strip',arm,(s*.056,-.5,.066),(.006,.99,.013),GOLD)
    for i in range(1,9):
        slab('Retainer',arm,(0,-i/9,.055),(.129,.014,.038),NIGHT)
    trolley = mechanism(jib,name+'Spreader',ORIGIN,'loader')
    motion(trolley,[(t,(0,-l,0),None,None) for t,l,z in rate])
    slab('Spreader bar',trolley,ORIGIN,(.756,.084,.055),INK,.012)
    slab('Reel enclosure',trolley,(0,0,.017),(.18,.131,.092),CORAL,.009)
    slab('Reel ID',trolley,(0,-.068,.017),(.116,.006,.041),ENAMEL,.002)
    for j in range(4):
        slab('Reel bars',trolley,((j-1.5)*.023,-.073,.017),(.012,.004,.021),INK)
    strings = mechanism(trolley,name+'Payout',ORIGIN,'loader')
    motion(strings,[(t,None,None,(1,1,mast-z-deck-.017 if t else .007)) for t,l,z in rate])
    for s in (-1,1):
        x=s*.324
        cylinder('Fairlead',trolley,(x,0,.004),.049,.119,alloy(GOLD),18,True)
        cylinder('Hub',trolley,(x,-.063,.004),.018,.01,NIGHT,12,True)
        for q in (-1,1):
            wire('Tension stays',strings,[(x,q*.015,-.019),(x,q*.033,-.26),
                                          (x,q*.315,-1.)],.004,alloy(BONE))
    # Payload attachment is a child of the plate, exact through both strokes.
    raft = mechanism(jib,name+'Raft',ORIGIN,'loader')
    motion(raft,[(0,(0,-y0,-mast),None,None)]+[(t,(0,-l,z-mast),None,None) for t,l,z in rate if t])
    slab('PEI shuttle',raft,(0,0,deck/2),(.686,.918,deck),NIGHT,.005)
    slab('Plywood nest',raft,(0,0,deck),(.604,.887,.005),'c9864e',.002)
    for s in (-1,1):
        x = s*.324
        slab('Runner',raft,(x,0,deck+.007),(.033,.903,.02),GOLD,.003)
        for q in (-1,1):
            slab('Hook socket',raft,(x,q*.315,deck+.013),(.059,.063,.027),alloy(SMOKE),.006)
            slab('Lock light',raft,(x,q*.316,deck+.028),(.026,.029,.004),glow(AQUA,.48))
    for j in range(5):
        slab('Toe tread',raft,((j-2)*.083,-.46,.011),(.054,.007,.014),FLAME)
    return base


def slicer():
    """Guide curves in machine space. The PEI sheet follows each layer, the
    hot end traverses the matching outline and returns to the original park.
    There is space under the printer's four fixed tool changers at the back.
    """
    guides = pivot(None,'Toolpaths',ORIGIN,'06 • Slicer paths')
    # Altitudes are a fraction of each toy's height, the two following
    # columns describe its footprint at that altitude.
    jobs = [
        ('Roadster',.355,[(0,.139,.296),(.285,.221,.344),(.541,.192,.338),
                           (.61,.151,.291),(.692,.126,.161),(.888,.117,.127),(1,.092,.184)]),
        ('Tugboat',.365,[(0,.058,.243),(.26,.171,.339),(.421,.195,.396),(.47,.179,.362),
                         (.58,.128,.203),(.827,.13,.179),(.903,.126,.188),(1,.031,.076)]),
        ('Skylark',.197,[(0,.041,.342),(.22,.054,.38),(.486,.096,.411),(.57,.125,.411),
                         (.838,.076,.368),(1,.022,.342)])]
    for name,h,profile in jobs:
        nozzle = mechanism(guides,'Tool'+name,ORIGIN,'tool')
        plate = mechanism(guides,'Bed'+name,ORIGIN,'tool')
        travel = 1.217*.859 - .788*.859
        tray = .0225
        hot = []
        height = []
        for i in range(61):
            t = i/30
            if i<7:
                x,y = -.478*.859,.117*.859
                v = i/7
                z = v*v*(3-2*v)*(travel-tray)
            elif i<=54:
                progress = (i-7)/47
                upper = next(k for k in range(1,len(profile)) if profile[k][0]>=progress)
                k0,a,b0 = profile[upper-1]
                k1,c,d = profile[upper]
                u = (progress-k0)/(k1-k0)
                w = (a*(1-u)+c*u)
                length = b0*(1-u)+d*u
                # Alternating diagonal infill and two passes around each shell.
                theta = tau*(i-7)/7.7
                s = .53 if i%11 in (2,3) else 1
                x = w*sin(theta)*s
                y = length*cos(theta)*s
                if name=='Skylark':
                    x,y = x*cos(pi/6)+y*sin(pi/6), -x*sin(pi/6)+y*cos(pi/6)
                if name=='Tugboat' and i>46:
                    y = y-.041
                z = travel-tray-h*progress
            else:
                x,y = -.478*.859,.117*.859
                v = 1-(i-54)/6
                z = v*v*(3-2*v)*(travel-tray-h)
            hot.append((t,(x,y,travel),None,None))
            height.append((t,(0,0,z),None,None))
        motion(nozzle,hot)
        motion(plate,height)
    spool = mechanism(guides,'FilamentDrive',ORIGIN,'tool')
    swivel(spool,X,2,2)


def ascent():
    """The ascent, pitch-over and stage release live in a camera-independent
    Blender action. The game takes the upper stage only after separation.
    """
    rig = pivot(None,'Ascent',ORIGIN,'07 • Flight deck')
    lift = mechanism(rig,'AscentPath',ORIGIN,'ascent')
    separation = mechanism(rig,'Handover',ORIGIN,'ascent')
    motion(lift,[(t,(x,y,z),Euler((radians(a),radians(b0),0)).to_quaternion(),None)
                 for t,x,y,z,a,b0 in [(0,0,0,0,0,0),(.22,0,0,.004,0,0),
                    (.44,0,-.01,.214,.7,-.6),(.76,-.018,-.064,1.807,4,-1.2),
                    (1.12,-.081,-.561,5.034,11,-1.9),(1.45,-.195,-1.637,9.21,21,-3.6),
                    (1.66,-.41,-2.723,12.28,31,-4.9),(2,-.916,-6.694,18.556,43,-6.2)]])
    motion(separation,[(t,(x,0,z),Quaternion(Y,radians(a)),None)
                       for t,x,z,a in [(0,0,0,0),(1.233,0,0,0),(1.361,.012,-.194,-3.4),
                            (1.58,.076,-.827,-12),(1.84,.342,-2.058,-23),(2,.836,-4.48,-42)]])


def ignition():
    """Two curling puffs and a spreading pressure ring at the launch cradle."""
    root = pivot(None,'SteamBurst',(3.4,0,0),'08 • Steam')
    for i in range(11):
        a = i*tau/11 + .119*sin(7.3*i)
        begin = .027*((i*5)%7)
        puff = mechanism(root,'Steam'+str(i),ORIGIN,'steam')
        diameter = .107 + .029*((5*i+3)%4)
        color = ['ffdec0','f8e7dc','eddacc','f8ecd1'][i%4]
        ellipse = (diameter*1.15,diameter*.894,diameter*.766)
        oval('Cloudlet',puff,ORIGIN,ellipse,color,12,7)
        if i%3:
            oval('Cloud curl',puff,(.093,0,.035),tuple(d*.62 for d in ellipse),color,10,6)
        keys = []
        for t,d,h,size in [(0,.021,.031,.0001),(.18,.121,.075,.48),(.44,.278,.181,1.09),
                           (.69,.419,.19,1.15),(.96,.631,.272,.663),(1.38,.834,.471,.0001)]:
            angle = a+.31*t
            d *= .823+.155*((i*3)%4)
            keys.append((begin+t,(d*cos(angle),d*sin(angle),h*(.736+.214*(i%3))),
                         Euler((i,t*.474,angle)).to_quaternion(),size))
        motion(puff,keys)
    for j in range(2):
        ringlet = mechanism(root,'Shock'+str(j),ORIGIN,'steam')
        ring('Lift ripple',ringlet,ORIGIN,.332,.009,glow('ffd19a',.44),32,5)
        keys = []
        for t,s in [(0,.001),(.084,.334),(.178,.784),(.327,1.146),(.545,1.814)]:
            keys.append((t+.113*j,(0,0,.036+.376*t),None,(s,s,max(.001,1-2*t))))
        # Scale the entire ring away at the tip of the action.
        keys.append((.58+.113*j,(0,0,.269),None,.0001))
        motion(ringlet,keys)


def garage():
    """A shuttered battery booth on the eastern market terrace."""
    pod = pivot(None,'PitLane',(4.789,0,0),'09 • Pit lane')
    beam = '743a34'
    eave = '165565'
    for s in (-1,1):
        slab('Panel wall',pod,(s*.417,0,.24),(.045,.791,.469),ENAMEL,.005)
        slab('Kick plate',pod,(s*.429,0,.058),(.067,.8,.103),beam,.005)
        for y in (-.391,.391):
            slab('Corner post',pod,(s*.406,y,.249),(.072,.061,.504),beam,.008)
            slab('Foot',pod,(s*.406,y,.048),(.086,.076,.092),GOLD,.004)
        for j in range(6):
            slab('Air vents',pod,(s*.444,-.227+j*.091,.223),(.014,.052,.122),JADE,.005)
        slab('Header',pod,(0,s*.395,.461),(.857,.067,.059),beam,.007)
        slab('Charge panel',pod,(0,s*.43,.466),(.299,.018,.077),NIGHT,.005)
        slab('Charge pin',pod,(.159,s*.432,.466),(.022,.022,.041),GOLD,.002)
        for j in range(5):
            slab('Status lights',pod,((j-2)*.052,s*.441,.465),(.041,.009,.052),
                 glow([GOLD,'bde679',STARBOARD,AQUA,AQUA][j],.41),.002)
        # A clear loading mouth on the road side and a matching viewing
        # shutter on the water side. The service bay is visible from both.
    doors = mechanism(pod,'Rollup',(0,0,.43),'shutters')
    for s in (-1,1):
        slab('Roller backing',doors,(0,s*.393,-.22),(.757,.029,.439),INK)
        for j in range(8):
            slab('Copper shutter',doors,(0,s*.412,-.027-j*.054),(.746,.018,.05),
                 'cb6542' if j%2 else 'c45538',.003)
        cylinder('Roundel',doors,(0,s*.432,-.21),.126,.026,INK,24,True)
        cylinder('Centre enamel',doors,(0,s*.449,-.21),.107,.011,JADE,24,True)
        cross('Flash',doors,s*.458,[(-.027,-.124),(.05,-.124),(.006,-.188),
                                    (.058,-.188),(-.044,-.302),(-.015,-.221),(-.069,-.221)],
              .009,GOLD,.002)
    motion(doors,[(0,None,None,(1,1,1)),(1.705,None,None,(1,1,.024)),(2,None,None,(1,1,.024))])
    cross('Triangle tympanum',pod,0,[(-.474,.484),(.474,.484),(0,.686)],.84,beam)
    for s in (-1,1):
        obj = slab('Green roof',pod,(s*.233,0,.59),(.518,.873,.037),eave,.005)
        obj.rotation_euler.y = s*.398
        for j in range(8):
            y = -.389+j*.111
            line('Tile rib',pod,(0,y,.707),(.479*s,y,.504),.017,JADE,8)
        line('Fascia',pod,(.479*s,-.443,.498),(.479*s,.443,.498),.022,GOLD)
        for x in (-.347,.347):
            cylinder('Door light',pod,(x,.432*s,.467),.023,.017,glow('ffe975',.39),10,True)
    line('Ridge',pod,(0,-.441,.707),(0,.441,.707),.022,GOLD,10)
    for y in (-.438,.438):
        oval('Finial',pod,(0,y,.714),(.032,.03,.033),FLAME,12,7)
    return pod
