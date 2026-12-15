"""Honey hood and almond mask, keyed for the Moonlander performance.

The shell is one ring cage from the centre of the face, around the lip
of the hood and over the back of the head. The two markings and the lips
are fitted to the same curved cream surface. No camera-facing artwork.
"""
from math import cos,sin,tau,sqrt
from kit import O,grid,ball,path,profile,joint,pigment,INK,VELVET,BLUSH
import numpy as np

HONEY='dc9d67'
LIGHT='edb47a'
SHADE='b57448'
WARM='c88855'
CREAM='fff6d9'
BISCUIT='f3e6be'
COCOA='764637'
CHAR='211820'
COAL='100f19'

# The cheeks flare below the eye line, then turn in under the chin.
RX,RZ,Z0=.447,.33,-.024
def power(v,k):
    return abs(v)**k*(-1 if v<0 else 1)
def across(z):
    return RX*(1-.071*((z-Z0)/RZ))
def face(x,z):
    r=abs(x/across(z))**2.4+abs((z-Z0)/RZ)**2.4
    return -.218-.242*sqrt(max(.0001,1-r))

def hood():
    steps=56
    angles=[-tau*k/steps for k in range(steps)]
    rings=[];rgb=[]
    def ring(row,colour):
        rings.append(row);rgb.extend([pigment(colour)]*steps)
    def mask(a,q,lift):
        dz=q*power(sin(a),5/6)
        z=Z0+dz*RZ
        x=q*across(z)*power(cos(a),5/6)
        return (x,face(x,z)-lift,z)
    for q,c,h in [
        (.027,CREAM,0),(.118,CREAM,0),(.219,CREAM,0),(.323,CREAM,0),
        (.421,CREAM,0),(.508,CREAM,0),(.587,CREAM,0),(.672,CREAM,0),
        (.743,CREAM,0),(.813,CREAM,0),(.867,CREAM,0),(.906,CREAM,0),
        (.937,BISCUIT,0),(.95,'d9c497',0),(.955,'543025',.002),
        (.962,'563022',.014),(.974,SHADE,.031),(.994,WARM,.053)]:
        ring([mask(a,q,h) for a in angles],c)
    # The band's rolled edge and the heavy mass behind the small fringe.
    for w,h,cy,cz,slope,c in [
        (.457,.348,-.288,-.017,.067,WARM),(.471,.366,-.277,-.01,.061,HONEY),
        (.487,.391,-.253,.0,.056,HONEY),(.503,.416,-.211,.012,.043,HONEY),
        (.517,.443,-.152,.02,.027,HONEY),(.526,.457,-.082,.025,.017,HONEY),
        (.529,.464,.005,.024,.011,HONEY),(.523,.456,.097,.019,0,HONEY),
        (.494,.431,.186,.012,0,HONEY),(.451,.394,.268,.005,0,HONEY),
        (.391,.341,.334,0,0,HONEY),(.313,.27,.383,0,0,HONEY),
        (.217,.183,.419,0,0,HONEY),(.112,.094,.44,0,0,HONEY),
        (.036,.031,.445,0,0,HONEY)]:
        ring([(w*power(cos(a),.88)*(1-slope*power(sin(a),.88)),cy,
              cz+h*power(sin(a),.88)) for a in angles],c)
    grid(rings,np.array(rgb,dtype=np.uint8),VELVET,True,cap=True)

def fringe():
    # The brushed crown has a short upright point behind a longer curl.
    profile(O,[(.356,.188,.191,-.163,-.036),(.407,.166,.17,-.17,-.03),
               (.453,.127,.137,-.172,-.028),(.489,.091,.104,-.164,-.024),
               (.521,.057,.074,-.14,-.02),(.54,.031,.044,-.115,-.019),
               (.548,.014,.023,-.102,-.022),(.549,.005,.009,-.096,-.023)],
            HONEY,VELVET,k=24)
    profile(O,[(.335,.253,.195,-.028,-.059),(.392,.22,.179,-.023,-.083),
               (.44,.181,.159,-.013,-.1),(.485,.146,.135,.006,-.098),
               (.519,.119,.111,.034,-.084),(.546,.087,.082,.059,-.073),
               (.565,.058,.057,.084,-.068),(.571,.034,.035,.099,-.063),
               (.572,.014,.016,.104,-.057)],HONEY,VELVET,k=28)
    # Layer the two scallops from the temples past the corners of the
    # cheeks. Wind the lower curl around the back for rear dolly shots.
    for s in (-1,1):
        profile(O,[(-.111,.006,.013,s*.487,-.24),(-.101,.025,.047,s*.494,-.233),
                   (-.069,.046,.087,s*.498,-.198),(-.013,.062,.133,s*.49,-.167),
                   (.059,.071,.161,s*.464,-.141),(.133,.07,.166,s*.445,-.122),
                   (.207,.067,.15,s*.412,-.121),(.267,.054,.136,s*.369,-.114),
                   (.313,.044,.109,s*.322,-.093),(.337,.018,.062,s*.276,-.087)],
                HONEY,VELVET,k=26)
        profile(O,[(-.312,.008,.018,s*.439,-.054),(-.29,.031,.067,s*.444,-.056),
                   (-.255,.052,.119,s*.449,-.047),(-.197,.071,.164,s*.456,-.028),
                   (-.121,.084,.185,s*.451,-.019),(-.052,.079,.168,s*.442,-.021),
                   (.022,.067,.128,s*.432,-.037),(.083,.038,.089,s*.414,-.044)],
                WARM,VELVET,k=24)
        profile(O,[(-.414,.007,.015,s*.244,.079),(-.397,.041,.052,s*.258,.092),
                   (-.352,.074,.097,s*.292,.114),(-.307,.09,.132,s*.314,.125),
                   (-.253,.105,.157,s*.318,.133),(-.182,.099,.149,s*.325,.139),
                   (-.077,.077,.123,s*.331,.149),(.021,.027,.052,s*.335,.15)],
                HONEY,VELVET,k=22)
    # A sweep toward the right, ending in a double comma over the mask.
    profile(O,[(.255,.018,.017,.112,-.38),(.262,.044,.026,.106,-.382),
               (.278,.061,.039,.092,-.365),(.298,.07,.044,.072,-.344),
               (.318,.066,.052,.047,-.314),(.338,.051,.062,.033,-.273),
               (.352,.022,.055,.012,-.23)],WARM,VELVET,k=22)
    profile(O,[(.207,.017,.014,.045,-.424),(.212,.042,.025,.03,-.422),
               (.23,.07,.041,.014,-.405),(.253,.082,.056,-.003,-.384),
               (.277,.084,.061,-.023,-.351),(.312,.085,.069,-.046,-.314),
               (.346,.074,.069,-.062,-.272),(.37,.056,.066,-.072,-.231),
               (.388,.026,.048,-.081,-.205)],HONEY,VELVET,k=24)
    path([(-.084,-.337,.337,.18),(-.064,-.386,.301),(-.037,-.433,.257,.7),
          (.001,-.449,.232,.07)],.0047,LIGHT,VELVET,k=7,smooth=4)

def closed(points,steps=3):
    # Cubic cage interpolation, periodic at the seam.
    v=np.asarray(points)
    result=[]
    for i,b in enumerate(v):
        a,c,d=v[i-1],v[(i+1)%len(v)],v[(i+2)%len(v)]
        for k in range(steps):
            t=k/steps
            result.append(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))
    return result

def inset(points,centre,colour,depth,origin=O,style=VELVET):
    # A fitted, closed patch with turned edges. The boundary is clockwise
    # as seen from the canal. Keep the middle raised clear of the larger
    # shell's chords, including on the return around the temple.
    outline=closed(points)
    xc,zc=centre
    u,v,w=origin
    rows=[]
    for q,h in [(.069,.004),(.286,.004),(.473,.004),(.647,.003),
                (.764,.003),(.858,.002),(.926,.002),(.975,.001),
                (.997,0),(1,-.003),(.983,-.024)]:
        row=[]
        for a,b in outline:
            x=xc+(a-xc)*q
            z=zc+(b-zc)*q
            row.append((x-u,face(x,z)-depth-h-v,z-w))
        rows.append(row)
    grid(rows,colour,style,True,cap=True)

def mask(s):
    # Rounded inner corner, sloping outer tail and cream cheek underneath.
    contour=[(.038,.03),(.051,.101),(.103,.16),(.17,.184),
             (.244,.165),(.318,.118),(.385,.044),(.423,-.029),
             (.43,-.077),(.416,-.135),(.381,-.114),(.339,-.109),
             (.275,-.139),(.2,-.156),(.134,-.139),(.076,-.086),(.045,-.037)]
    points=[(s*x,z) for x,z in (contour if s==1 else contour[::-1])]
    inset(points,(s*.195,0),COCOA,.006)

def eye(s,phase):
    # Tilt in the direction of the surface normal and turn the rim into
    # the fur. This keeps the side silhouette inside the roll of the hood.
    with joint('Unsloth • blink',(s*.173,-.442,.008),s*12.8,anim=['blink',phase]):
        def lens(rows,colour):
            circles=[]
            for y,rx,rz in rows:
                row=[]
                for i in range(36):
                    x=rx*cos(i*tau/36)
                    z=rz*sin(i*tau/36)
                    row.append((x,y+.055*z+.66*z*z,z))
                circles.append(row)
            grid(circles,colour,INK,True,cap=True)
        lens([(.049,.082,.092),(.016,.109,.124),(.004,.116,.137),
              (-.005,.116,.136),(-.011,.105,.119),(-.015,.055,.063)],CHAR)
        lens([(.008,.091,.108),(-.005,.109,.13),(-.01,.111,.13),
              (-.017,.101,.121),(-.022,.08,.092),(-.026,.052,.063),
              (-.028,.024,.028)],'fffcf8')
        with joint('Unsloth • pupil',(0,-.026,-.019),anim=['typeEye',s]):
            profile(O,[(-.019,.07,.082),(-.01,.083,.099),(-.002,.084,.098),
                       (.003,.081,.098),(.006,.072,.091),(.009,.05,.064),
                       (.011,.021,.024)],COAL,INK,k=36,turn=(90,0,0))
            # Green moon, not a ring. Both catchlights follow the pupil.
            path([(-.055,-.007,-.032,.075),(-.052,-.006,-.053,.76),
                  (-.031,-.005,-.072),(-.001,-.005,-.078),( .033,-.005,-.067),
                  (.053,-.006,-.044,.91),(.054,-.007,-.021,.1)],.0142,'009951',INK,k=12,smooth=5)
            path([(-.019,-.033,-.069,.12),(-.014,-.019,-.077),
                  (.009,-.019,-.075),(.031,-.019,-.064,.1)],.0046,'38ed95',INK,k=8,smooth=5)
            ball((-.034,-.01,.042),(.023,.009,.026),'ffffff',INK,k=18)
            ball((.046,-.015,-.028),(.0117,.006,.0125),'ffffff',INK,k=14)
    with joint('Unsloth • brow',(s*.173,-.445,.116),s*12.8,anim=['typeBrow',s]):
        path([(-.105,.001,-.044,.14),(-.079,.001,-.006,.86),(-.039,.003,.018),
              (0,.004,.025),(.041,.003,.017),(.08,.001,-.007,.84),
              (.105,.001,-.044,.12)],.018,COAL,INK,k=12,smooth=5)
    with joint('Unsloth • hot cheek',(s*.248,face(.248,-.172)-.006,-.172),
               (-22,0,18*s),anim=['typeCheek',s]):
        ball(O,(.056,.014,.023),'ff846c',BLUSH,k=16)
        for x in (-.014,.014):
            path([(x-.006,-.013,-.01),(x+.004,-.013,.008)],.003,'ffc5a4',INK,k=6)

def grin():
    p=(0,face(0,-.159)-.012,-.159)
    with joint('Unsloth • smile',p,anim=['typeSmile']):
        outline=[(-.096,-.109),(-.034,-.115),(.047,-.113),(.096,-.105),
                 (.085,-.17),(.047,-.207),(-.004,-.217),(-.062,-.193),(-.09,-.154)]
        inset(outline,(0,-.148),CHAR,.011,p,INK)
        inset([(x*.829,-.149+(.149+z)*.796) for x,z in outline],
              (0,-.149),'a21d26',.017,p,INK)
        inset([(-.059,-.18),(-.042,-.17),(-.003,-.163),(.038,-.167),
               (.06,-.177),(.035,-.19),(-.007,-.199),(-.038,-.192)],
              (0,-.181),'ff7475',.024,p,INK)
    with joint('Unsloth • sigh',(0,-.446,-.161),anim=['typeSigh']):
        ball(O,(.082,.023,.064),CHAR,INK,k=24)
        ball((.003,-.017,-.018),(.051,.01,.026),'ed5e60',INK,k=18)
        ball((0,-.019,.023),(.043,.007,.011),'fff6ce',INK,k=18)
    with joint('Unsloth • scowl',(0,-.46,-.148),anim=['typeScowl']):
        path([(-.088,.024,-.028,.22),(-.054,.01,.0),(.007,.003,.013),
              (.056,.009,-.002),(.09,.024,-.026,.21)],.012,COAL,INK,k=12,smooth=5)

def face_rig(phase):
    hood()
    fringe()
    for s in (-1,1):
        mask(s)
        eye(s,phase)
    ball((0,-.465,-.052),(.045,.024,.031),COAL,INK,k=22)
    ball((-.012,-.487,-.042),(.017,.005,.008),'645c60',INK,k=14,r=(0,-17,0))
    grin()
