"""Unsloth at the parcel desk. Real elbow, wrist and knuckle pivots.

The shoulder and elbow point down their local +Z axes. The palm has
the same X axis as the machine room. The three fingertips point down
and towards -Y. These frames are shared with the animation source.
"""
from kit import (O,cos,sin,tau,joint,group,grid,profile,path,ball,
                 CLOTH,PLAIN,VELVET,INK,METAL,WOOD,rod,box)

WOOL='14ac91'
SHADOW='0c897a'
MINT='61dbb2'
HEM='136a60'
CARAMEL='f7c78e'
FUR='d59662'
CREAM='ecf6f2'

def knit(rows,side,colour=WOOL,k=24):
    """Shaped cross-sections of the sweater in the straight bind pose.

    The inside of the elbow bunches. The outside keeps its long silhouette.
    A small eccentricity softens the transitions around the rolled fabric.
    """
    rings=[]
    for z,rx,ry,pleat in rows:
        rim=[]
        for i in range(k):
            a=tau*i/k
            wave=sin(3*a+side*.74+z*7)+.46*cos(2*a-z*4)
            rim.append((rx*cos(a),ry*sin(a),z+pleat*wave))
        rings.append(rim)
    grid(rings,colour,CLOTH,True,cap=True)

def sleeve_cap(s):
    knit([
        (-.112,.025,.026,0),(-.103,.052,.053,0),(-.087,.083,.081,0),
        (-.058,.107,.102,.003),(-.024,.124,.12,.003),
        (.014,.137,.134,.004),(.057,.143,.141,.005),(.101,.142,.14,.005),
        (.165,.132,.132,.004),(.238,.125,.125,.007),(.303,.124,.125,.007),
        (.348,.126,.129,.011),(.37,.12,.122,.011),(.382,.121,.123,.009),
        (.413,.132,.13,.008),(.454,.132,.131,.005),(.503,.124,.124,.003),
        (.544,.115,.115,.002),(.578,.093,.093,0),(.605,.055,.055,0),(.614,.019,.019,0)],s)
    # Two lines of topstitching rolled into the shoulder seam.
    for z,r,tint in [(.106,.1437,'129c85'),(.116,.1424,'32ba99')]:
        knit([(z-.004,r-.002,r-.004,.005),(z,r,r-.001,.005),
              (z+.004,r-.002,r-.004,.005)],s,tint)

def rolled_sleeve(s):
    knit([
        (-.083,.026,.026,0),(-.068,.068,.068,0),(-.028,.104,.108,0),
        (.006,.122,.122,.001),(.053,.122,.125,.005),(.09,.117,.12,.006),
        (.131,.122,.119,.009),(.155,.124,.124,.011),(.172,.121,.121,.01),
        (.194,.113,.113,.01),(.217,.111,.11,.006),
        (.249,.117,.119,.007),(.283,.121,.123,.013),(.308,.12,.121,.014),
        (.326,.112,.113,.012),(.338,.11,.111,.012),
        (.354,.12,.118,.009),(.38,.128,.125,.006),(.405,.127,.126,.003),
        (.428,.119,.117,.001),(.448,.1,.1,0),(.457,.079,.081,0)],s)
    # The two welts sit proud of the slightly narrower ribbed cuff.
    profile(O,[(.408,.107),(.417,.121),(.426,.124),(.435,.122),(.442,.114),
               (.457,.111),(.49,.107),(.509,.106),(.521,.102),(.533,.095),
               (.539,.085),(.54,.073)],HEM,CLOTH,k=28)
    for i in range(24):
        a=tau*i/24
        path([(.111*cos(a),.111*sin(a),.445,.48),(.112*cos(a),.112*sin(a),.455),
              (.106*cos(a),.106*sin(a),.501),(.104*cos(a),.104*sin(a),.508,.36)],
             .0031,'1f7967',CLOTH,k=6)
    for z,r,w,c in [(.432,.124,.009,MINT),(.506,.107,.006,'efc465'),(.518,.105,.008,SHADOW)]:
        profile(O,[(z-w,r-.004),(z-.37*w,r),(z+.37*w,r),(z+w,r-.004)],c,CLOTH,k=26)

def paw(s):
    # Broad metacarpal arch, flatter at the bottom. The fur runs down
    # toward the three knuckles. The tucked thumb stays above the keys.
    profile(O,[(-.131,.031,.026,0,.019),(-.116,.064,.054,0,.019),
               (-.088,.087,.07,0,.016),(-.039,.102,.072,0,.013),
               (0,.107,.069,0,.009),(.037,.103,.056,0,.004),
               (.064,.093,.045,0,.002),(.078,.071,.032,0,.002),
               (.084,.028,.017,0,.002)],FUR,VELVET,k=24,turn=(90,0,0))
    ball((s*.084,-.01,-.021),(.035,.05,.026),'bb7545',VELVET,k=16,r=(22,0,-19*s))
    for f in (-1,0,1):
        path([(.031*f,.011,.075,.14),(.039*f,-.009,.073),
              (.046*f,-.024,.069,.14)],.0044,CARAMEL,VELVET,k=6,smooth=3)

def digit():
    # A continuous dark knuckle and a short hooked horn. The tiny flat
    # on the end is centred on (0, -.127, -.084), the contact reference.
    profile(O,[(-.018,.012,.012),(-.006,.024,.026),(.016,.03,.032,0,.001),
               (.042,.031,.032,0,.003),(.066,.03,.029,0,-.001),
               (.087,.027,.026,0,-.011),(.104,.022,.021,0,-.023),
               (.115,.014,.015,0,-.031),(.118,.009,.009,0,-.034)],
            'ca8756',VELVET,k=16,turn=(90,0,0))
    profile(O,[(-.084,.004,.003,0,-.127),(-.083,.007,.005,0,-.128),
               (-.079,.01,.008,0,-.129),(-.068,.013,.011,0,-.13),
               (-.057,.016,.015,0,-.128),(-.046,.018,.019,0,-.124),
               (-.035,.02,.023,0,-.117),(-.022,.02,.024,0,-.109),
               (-.012,.018,.02,0,-.103),(-.008,.012,.012,0,-.102)],
            CREAM,PLAIN,k=16)

def sleeves(s):
    # s = -1 means the typist's left. The desk is seen from the canal.
    side='left' if s<0 else 'right'
    with joint('Unsloth • typing sleeve',(.401-.324*s,.758+.046*s,1.393),
               anim=['reach',s],tag='Unsloth'):
        sleeve_cap(s)
    with joint('Unsloth • '+side+' elbow',anim=['forearm',s],tag='Unsloth'):
        rolled_sleeve(s)
    with joint('Unsloth • fingertips',anim=['pawKeys',s],tag='Unsloth'):
        paw(s)
        for f in (-1,0,1):
            name=('index','middle','outer')[1-f*s]
            with joint('Unsloth • '+side+' '+name,(.063*f,-.048,-.006),anim=['typeDigit',s,f]):
                digit()

# Dimensions are in seated character space. The top of the pad is z=0.
# Keep a hair of separation at rest even after the viewer quantizes vertices.
STEP=-.412
REST=.0006

def drafting_stool(height):
    """A short, oval saddle. The toes rest on the little brass-bound step."""
    timber='a55a33'
    dark='582c23'
    brass='e79a45'
    with group((0,.071,0)):
        profile(O,[(-.125,.27,.176),(-.122,.306,.2),(-.114,.324,.213),
                   (-.096,.337,.222),(-.062,.337,.222),(-.051,.332,.216),
                   (-.045,.316,.208)],timber,WOOD,k=40)
        profile(O,[(-.091,.336,.221),(-.089,.339,.224),(-.081,.339,.224),
                   (-.079,.336,.221)],brass,METAL,k=40)
        profile(O,[(-.057,.318,.205),(-.045,.333,.214),(-.031,.333,.214),
                   (-.018,.324,.207),(-.006,.302,.197),(0,.276,.181)],
                'e78b3f',CLOTH,k=40)
    for s in (-1,1):
        for side in (-1,1):
            top=(.193*s,.071+.101*side,-.11)
            foot=(.238*s,.071+.153*side,-height+.022)
            rod(foot,top,.031,dark,WOOD,k=16,end=.043)
            profile((foot[0],foot[1],-height),[(0,.027),(.006,.034),
                    (.027,.035),(.043,.032)],dark,WOOD,k=16)
            rod(foot,(foot[0]-.002*s,foot[1]-.002*side,-height+.043),
                .035,brass,METAL,k=16)
        rod((s*.228,-.064,STEP-.057),(s*.228,.183,STEP-.057),
            .022,timber,WOOD,k=16)
        path([(s*.222,-.052,-.309),(s*.234,-.111,-.386),
              (s*.248,-.164,STEP-.047),(s*.248,-.29,STEP-.047)],
             .015,brass,METAL,k=10,smooth=4)
    rod((-.231,.204,STEP-.057),(.231,.204,STEP-.057),.021,dark,WOOD,k=16)
    box((0,-.26,STEP-.021),(.589,.143,.042),timber,.012,mode=WOOD)
    for s in (-1,1):
        box((s*.286,-.26,STEP-.021),(.021,.147,.043),brass,.007,mode=METAL)
    box((0,-.331,STEP-.021),(.564,.005,.009),brass,.002,mode=METAL)

def lap():
    """Curve each thigh over the front welt into a hanging shin.

    The two entries for the YZ radius rotate the loops through the knee.
    The radius contracts inside the fold so the quads never reverse.
    """
    denim='244455'
    profile(O,[(REST,.147,.087),(.007,.203,.128),(.036,.273,.196),
               (.094,.296,.225),(.158,.298,.233),(.221,.262,.206),
               (.257,.223,.167),(.274,.143,.142)],denim,CLOTH,k=32)
    for s in (-1,1):
        x=s*.161
        rings=[]
        for y,z,rx,dy,dz in [
                (-.254,-.281,.069,.067,0),(-.254,-.247,.074,.072,0),
                (-.253,-.21,.076,.073,0),(-.252,-.148,.077,.076,0),
                (-.251,-.073,.085,.079,0),(-.25,-.02,.09,.08,0),
                (-.249,.017,.094,.08,-.016),(-.245,.052,.101,.079,-.044),
                (-.234,.081,.108,.074,-.068),(-.217,.101,.116,.061,-.087),
                (-.192,.113,.122,.044,-.101),(-.161,.119,.127,.021,-.112),
                (-.119,.121,.131,0,-.119),(-.068,.121,.134,0,-.12),
                (.009,.122,.134,0,-.121),(.062,.121,.122,0,-.118),
                (.103,.126,.095,0,-.107),(.133,.134,.052,0,-.069)]:
            rings.append([(x+rx*cos(a),y+dy*sin(a),z+dz*sin(a))
                          for a in (i*tau/24 for i in range(24))])
        grid(rings,denim,CLOTH,True,cap=True)
        # Cuffed trousers with a short line of stitching down the outside.
        with group((x,-.253,0)):
            profile(O,[(-.233,.076,.073),(-.229,.085,.082),(-.217,.087,.083),
                       (-.191,.086,.082),(-.184,.083,.08),(-.182,.076,.073)],
                    '416975',CLOTH,k=24)
            for k in range(5):
                z=-.171+.033*k
                path([(s*(.079+.0015*k),0,z),(s*(.08+.0015*k),0,z+.017)],
                     .0022,'699193',CLOTH,k=5)
            profile(O,[(-.312,.078,.076),(-.294,.085,.079),(-.252,.084,.083),
                       (-.247,.074,.074)],'572f28',CLOTH,k=24)
            # Flat sole on the tread, with a gently raised, rounded toe.
            profile(O,[(STEP+REST,.088,.105,0,-.017),(STEP+.007,.102,.119,0,-.018),
                       (-.39,.107,.125,0,-.019),(-.377,.106,.124,0,-.019),
                       (-.368,.101,.12,0,-.02)],'362331',k=28)
            profile(O,[(-.381,.104,.122,0,-.02),(-.356,.105,.123,0,-.02),
                       (-.333,.102,.117,0,-.019),(-.311,.095,.103,0,-.015),
                       (-.289,.084,.081),(-.277,.076,.067)],'8e4631',k=28)
            path([(s*.081,.014,-.285),(s*.09,-.01,-.292),
                  (s*.092,-.04,-.307)],.012,'b96035',CLOTH,k=8,smooth=3)
            ball((s*.098,-.023,-.299),(.006,.012,.012),'f7b558',METAL,k=12)

def collar():
    # Place a knitted turtleneck behind the chin for the recoil poses.
    profile(O,[(.499,.246,.216),(.521,.275,.233),(.561,.304,.256),
               (.606,.304,.252),(.643,.274,.237),(.676,.22,.199),
               (.769,.18,.164)],HEM,CLOTH,k=28)
    profile(O,[(.56,.293,.247),(.568,.308,.257),(.579,.309,.259),
               (.588,.301,.253)],MINT,CLOTH,k=28)
