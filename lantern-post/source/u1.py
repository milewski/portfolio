"""The print shed's four U1 extruders and the CoreXY swapper.

Each moving pivot is at its contact datum. The distance between sockets, the
length of the return bends and the nozzle datum are also used in web/u1.js.
"""
from shops import *

# In order from the left. Each of these is a physical spool and a tool.
FILAMENT = ('f15c37', '17546c', '21bda8', 'fff1cb')
GRAPHITE, MOULDING, ALLOY, LATCH = '171d2c', '353c4c', 'bcc6c9', 'ffa21d'
DOCK, PITCH, TIP, MANIFOLD = .718, .320, 1.217, .882
GLAND, RISE, BEND, PORT = 1.954, .167, .062, .006


def parking_bracket(x, index):
    with group((x, DOCK, TIP)):
        # The U-shaped backing plate and two locating slots are revealed
        # behind the head at pickup. Keep the clearance all the way to Z0.
        box((0,.087,.329),(.289,.032,.519),iron,.013)
        box((0,.077,.331),(.208,.015,.388),GRAPHITE,.006)
        for sign in (-1,1):
            box((sign*.115,.078,.291),(.024,.023,.369),ALLOY,.007,mode=METAL)
            for z in (.153,.443):
                disc((sign*.115,.066,z),.009,.009,GRAPHITE,k=6)
        for z in (.097,.521):
            box((0,.074,z),(.077,.024,.033),slate,.006)
        box((0,.07,.329),(.084,.009,.184),ink,.004)
        for i in (-1,0,1):
            box((0,.065,.329+i*.043),(.052,.009,.016),brass,.004,mode=METAL)
        # A matching tab remains visible in the empty cell.
        box((0,.073,.567),(.117,.019,.031),FILAMENT[index],.005,mode=INK)
        # Silicone parking pad. The PEI sheet stops before the row of tips.
        box((0,.047,-.018),(.118,.126,.019),iron,.005)
        box((0,0,-.006),(.077,.072,.011),GRAPHITE,.003)
        for k in range(5):
            box(((k-2)*.014,-.022,-.003),(.005,.02,.005),slate)


def latch_plate():
    # Three ball seats, the exposed data contacts and the latch window.
    box((0,-.064,.319),(.241,.017,.422),GRAPHITE,.007)
    for side in (-1,1):
        box((side*.117,-.074,.32),(.008,.005,.401),'ffd33e',.002,mode=INK)
        for j in range(6):
            box((side*.125,.001,.175+j*.022),(.004,.074,.01),GRAPHITE)
        for z in (.197,.434):
            rod((.121*side,.013,z),(.135*side,.013,z),.014,ALLOY,METAL,k=10)
    box((0,-.073,.542),(.076,.022,.045),GRAPHITE,.008)
    box((0,-.086,.542),(.056,.006,.027),slate,.002)
    for i in (-1,0,1):
        disc((i*.017,-.091,.542),.005,.006,gold,METAL,10)
    for x,z in ((0,.488),(-.087,.212),(.087,.212)):
        box((x,-.076,z),(.047,.009,.042),ALLOY,.004,mode=METAL)
        disc((x,-.083,z),.013,.008,iron,k=12)
        ball((x,-.087,z),.009,'dfe7e8',METAL,k=10)
    for z in (.165,.356):
        disc((-.087,-.075,z),.013,.006,'090f1b',k=12)
    box((-.063,-.075,.295),(.069,.007,.027),'090f1b',.003)
    disc((-.083,-.081,.295),.009,.008,ALLOY,METAL,10)
    box((.012,-.075,.295),(.047,.006,.051),'090f1b',.003)
    for x in (-.001,.012,.025):
        box((x,-.08,.312),(.007,.004,.011),brass)
    # Small pinch-warning badge, readable even from the street.
    prism([(-.044,.181),(.044,.181),(0,.262)],-.078,.005,'ffce24',INK)
    box((0,-.082,.224),(.008,.004,.033),ink,.001)
    disc((0,-.082,.196),.005,.004,ink,k=8)


def extruder(index):
    colour=FILAMENT[index]
    # Dark split housing with a coloured numbered grip and orange release.
    box((0,-.002,.327),(.249,.119,.465),MOULDING,.018)
    box((0,-.005,.554),(.252,.124,.093),'3f4859',.022)
    box((0,-.006,.597),(.24,.111,.024),GRAPHITE,.011)
    box((.099,.002,.61),(.046,.071,.045),LATCH,.012)
    for i in range(3):
        box((.1,(i-1)*.015,.634),(.036,.006,.004),'ffd153')
    for x in (-.095,.075):
        cyl((x,-.042,.611),.009,.007,ink,k=8)
    # One angled label is legible both from the street and over the bed.
    box((-.009,-.041,.619),(.224,.093,.054),colour,.013,mode=INK)
    label=ink if index in (2,3) else white
    with group((-.009,-.068,.634),(-38,0,0)):
        box(O,(.217,.042,.088),colour,.011,mode=INK)
        logo(str(index+1),(0,-.0225,0),.05,label,tag='Snapmaker U1')
    box((-.055,-.071,.414),(.077,.009,.049),colour,.004,mode=INK)
    latch_plate()
    # Hot-end sock, cooling fins, hex flats and the tapered brass point.
    box((0,0,.09),(.144,.112,.059),GRAPHITE,.017)
    for z in (.055,.069,.083):
        cyl((0,0,z),.057,.01,iron,METAL,14)
    cyl((0,0,.044),.038,.023,brass,METAL,6)
    cyl((0,0,.018),.008,.036,'ffc157',METAL,14,end=.033)
    # Feed coupling and strain relief swivel together about Z.
    cyl((0,PORT,.656),.041,.101,MOULDING,k=18)
    cyl((0,PORT,.691),.043,.024,colour,k=18)
    cyl((0,PORT,.711),.037,.018,GRAPHITE,k=18)


def lead(index,x):
    # Short constant-radius return bends at both ends. Only the straight
    # run between them telescopes. Twin live Beziers stay circular even
    # when the carriage crosses the entire diagonal of the bed.
    for side,y in [('plug',MANIFOLD),('inlet',DOCK+PORT)]:
        with joint('U1 %d • %s'%(index+1,side),(x,y,GLAND),anim=['tool',index,side]):
            for dx,col,r in [(-.019,GRAPHITE,.014),(.019,'d4d7cb',.012)]:
                cyl((dx,0,-.004),.018,.036,iron,k=12)
                cyl((dx,0,.011),.017,.009,FILAMENT[index] if dx>0 else ink,k=12)
                sense=-1 if side=='plug' else 1
                path([(dx,0,.008),(dx,0,.068),(dx,.009*sense,.128),
                      (dx,.031*sense,.159),(dx,BEND*sense,RISE)],r,col,k=7,smooth=4)
    with joint('U1 %d • feed'% (index+1),(x,MANIFOLD-BEND,GLAND+RISE),anim=['tool',index,'feed']):
        for dx,col,r in [(-.019,GRAPHITE,.014),(.019,'d4d7cb',.012)]:
            rod((dx,0,0),(dx,-(MANIFOLD-DOCK-PORT-2*BEND),0),r,col,k=10)


def fan_cover():
    # Closed, continuous quad rings from the rounded rectangular outer rim
    # to a recessed circular intake. The orange impeller sits *inside* it.
    def corner_ring(y,inset):
        row=[]
        for k,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for j in range(7):
                a=(k+j/6)*pi/2
                row.append((sx*.099+(.036-inset)*cos(a),y,
                            .33+sz*.155+(.036-inset)*sin(a)))
        return row
    def intake(y,r):
        return [(r*cos(a),y,.269+r*sin(a))
                for a in ((j+.5)*tau/28 for j in range(28))]
    rings=[corner_ring(-.162,.006),corner_ring(-.17,0),
           corner_ring(-.238,0),corner_ring(-.249,.004),
           corner_ring(-.263,.02),corner_ring(-.264,.024),
           intake(-.264,.089),intake(-.257,.081),
           intake(-.252,.08),intake(-.162,.08)]
    grid([*rings,rings[0]],'f0f2ec',PLAIN,True)
    # A recessed vent above the fan leaves one wordmark on the frame.
    for i in range(-2,3):
        box((i*.026,-.265,.428),(.012,.006,.052),iron,.003,(0,21,0))
    disc((0,-.177,.269),.079,.022,GRAPHITE,k=28)
    # Separate curved cooling duct, tapering back towards the nozzle.
    with group((0,0,.137)):
        box((0,-.201,-.039),(.258,.116,.079),'d2dadb',.026)
        box((0,-.171,-.073),(.227,.161,.041),'dbe3e2',.019)
        box((0,-.085,-.076),(.178,.017,.027),iron,.008)
        for i in range(6):
            box(((i-2.5)*.027,-.126,-.095),(.014,.045,.005),ink)


def impeller():
    with group((0,-.216,.269)):
        disc(O,.055,.047,'f3a125',k=28)
        disc((0,-.024,0),.051,.007,'ffbc40',k=28)
        disc((0,-.029,0),.009,.006,brass,METAL,k=12)
        for i in range(19):
            a=tau*i/19
            box((.065*cos(a),0,.065*sin(a)),(.026,.035,.006),'ffb030',
                r=(0,-i*360/19-24,0))


def gantry():
    with joint('Carriage',(0,0,TIP),anim=['gantry']):
        for z in (.193,.429):
            rod((-.692,-.128,z),(.692,-.128,z),.019,'b7c3ca',METAL,k=14)
        for z in (.25,.374):
            box((0,-.127,z),(1.336,.016,.021),GRAPHITE)
        for sign in (-1,1):
            box((.657*sign,-.128,.307),(.069,.115,.322),ink,.016)
            for z in (.193,.429):
                rod((.614*sign,-.128,z),(.637*sign,-.128,z),.027,iron,METAL,k=12)
    # Keep the audio emitter on the moving carrier in every edition.
    with joint('Tool head',(0,0,TIP),anim=['gantry','swapper']):
        box((0,-.135,.322),(.252,.075,.416),GRAPHITE,.014)
        for side in (-1,1):
            for z in (.193,.429):
                x=.118*side
                rod((x,-.128,z),(.142*side,-.128,z),.028,iron,METAL,k=12)
        box((0,-.134,.534),(.245,.073,.037),'d7dfdb',.012)
        box((0,-.117,.555),(.077,.026,.007),'92fadd',.003,mode=EMIT)
        fan_cover()
        with joint('U1 • centrifugal fan',(0,-.216,.269),anim=['gantry','fan']):
            with group((0,.216,-.269)):
                impeller()


def toolchanger():
    box((0,.866,1.925),(1.408,.114,.049),iron,.016)
    for slot in range(4):
        x=(slot-1.5)*PITCH
        parking_bracket(x,slot)
        cyl((x,MANIFOLD,1.944),.041,.032,GRAPHITE,k=16)
        with joint('U1 • toolhead %d'%(slot+1),(x,DOCK,TIP),anim=['tool',slot]):
            extruder(slot)
        lead(slot,x)
        with joint('U1 • channel %d'%(slot+1),(.406+slot*.068,-.981,1.829),
                   anim=['tool',slot,'light']):
            box(O,(.047,.009,.009),FILAMENT[slot],.003,mode=EMIT)
    gantry()
