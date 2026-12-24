"""Printed silk and the clockwork orchestra, built in Blender.
All graphics lie on the actual surfaces. No sprites or view-facing text.
"""
from silhouette import *
from shapely import affinity

cream='fff5e8'
lacquer='b13331'
cord='493049'
# A meridian through the inflated seam. Units relative to the widest radius.
panels=[(.014,.066),(.092,.211),(.285,.456),(.594,.743),
        (.978,.945),(1.411,1.035),(1.804,.97),(2.151,.748),
        (2.387,.391),(2.451,.123)]
# radius, silk, printed mark
silks=[(.377,'fa422b','Laravel'),(.32,'be3ace','Laravel Horizon'),
       (.318,'d639b6','Filament'),(.305,'5533d9','Laravel Telescope'),
       (.307,'5646a7','Laravel Pulse')]

def section(points,n):
    """Cubic limit of a regularly spaced Catmull–Clark control net."""
    s=np.linspace(0,1,32,endpoint=False)[:,None]
    v=1-s
    weights=np.hstack([v**3,4-6*s*s+3*s**3,4-6*v*v+3*v**3,s**3])/6
    data=np.array(points,'d')
    result=np.concatenate([weights@data[j:j+4] for j in range(len(points)-3)])
    result[:,1]*=(2+cos(tau/n))/3
    return result.T

def applique(shape,bend,cell,colour,finish=INK):
    # Dice long straight strokes too. A single long triangle would take
    # a chord through the inflated skin in a three-quarter view.
    x,y,r,t=shape.bounds
    cols=max(2,math.ceil((r-x)/cell));rows=max(2,math.ceil((t-y)/cell))
    a,b=np.meshgrid(np.linspace(x-.00001,r+.00001,cols+1),np.linspace(y-.00001,t+.00001,rows+1))
    grid=gp.box(a[:-1,:-1].ravel(),b[:-1,:-1].ravel(),a[1:,1:].ravel(),b[1:,1:].ravel())
    parts=gp.intersection(grid,shape)
    parts=parts[gp.area(parts)>1.e-11]
    faces=gp.get_parts(gp.constrained_delaunay_triangles(parts))
    faces=faces[gp.area(faces)>1.e-11]
    pts=gp.get_coordinates(gp.orient_polygons(faces)).reshape(-1,4,2)[:,:3].reshape(-1,2)
    v,idx=np.unique(pts.round(7),return_inverse=True,axis=0)
    mapped=bend(v[:,0],v[:,1])
    geom(np.column_stack(mapped),idx.reshape(-1,3),colour,finish)

def sparkle(cx,cy,size):
    quadrant=[]
    for a in np.linspace(0,tau,56,endpoint=False):
        quadrant.append((cx+size*corner(cos(a),3.0),cy+size*corner(sin(a),3.0)))
    return gp.Polygon(quadrant)

def emblem(i):
    # Preserve the simplified silhouettes of the supplied festival print.
    if i==0:return outline(silks[i][2]).buffer(.006,quad_segs=4)
    if i==1:return outline(silks[i][2])
    if i==2:
        return gp.union_all([gp.box(-.48,.235-k*.32,.48-.16*k,.44-k*.32) for k in range(3)])
    if i==3:
        disc=gp.Point(0,0).buffer(.5,quad_segs=24)
        return disc.difference(sparkle(-.064,-.068,.289).union(sparkle(.146,.208,.145)))
    return gp.Polygon([(-.495,.081),(-.204,.098),(-.146,-.027),(.079,.343),(.162,.344),
                       (.273,.042),(.489,.051),(.494,-.071),(.18,-.083),(.093,.119),
                       (-.106,-.298),(-.202,-.294),(-.286,-.036),(-.494,-.045)])

def envelope(i):
    r,c,mark=silks[i]
    with joint('Balloon • '+mark,anim=['silk','envelope',i],tag=mark):
        # Sculpted, closed meridians remain editable with subdivision.
        with group(O,0,r):
            upright([(h,w,w,0,0) for h,w in panels],c,16,finish=SILK)
            heights,widths=section(panels,16)
            def wrap(x,z):
                a=z+1.315
                width=np.interp(a,heights,widths)+.012
                return x,-np.sqrt(np.maximum(.003,width*width-x*x)),a
            size=(1.23,1.013,.947,.907,1.01)[i]
            printwork=affinity.rotate(emblem(i),(0,-11,9,-48,31)[i],origin=(0,0))
            applique(affinity.scale(printwork,size,size,origin=(0,0)),wrap,.067,'fffafa')
            # A cinched neck, gathered lip and little knot under every balloon.
            profile(O,[(-.193,.125),(-.161,.136),(-.132,.124),(-.042,.045),(.041,.069)],c,SILK,k=16)
            for side in (-1,1):
                path([(.036*side,-.026,-.048),(.068*side,-.066,-.118),
                      (.076*side,-.105,-.175,.4)],.015,tint(c,.66),k=7,smooth=3)
            ball(O,(.096,.084,.056),tint(c,.75),SILK,k=16)
            hoop((0,0,-.038),.057,.013,cream,turn=(90,0,0),k=14)
    with joint('Balloon • line '+str(i+1),anim=['silk','line',i],tag=mark):
        # A twisted cotton cord pulled taut. Its endpoints share the latch
        # and neck frames. Only its length changes as the fan opens.
        path([(0,0,0),(.002,-.003,.234),(.004,-.002,.555),(.003,0,.823),(0,0,1.)],
             .0088,cord,k=7,smooth=3)
        path([(.0045*cos(a),.0045*sin(a),a/(4*pi)) for a in np.linspace(0,4*pi,27)],
             .0041,'d8a56b',k=5)

def bouquet():
    with joint('Festival • balloon fan',anim=['silk','fan']):
        with joint('Balloon • keeper',tag='PHP'):
            hoop(O,.063,.018,red,METAL,k=24)
            hoop((0,.002,0),.046,.006,gold,METAL,k=24)
            for k in range(5):
                a=(k-2)*.532
                hoop((.063*sin(a),0,.063*cos(a)),.023,.006,'f1af43',METAL,turn=(0,a*180/pi,0),ratio=1.33,k=12)
        for i in range(5):envelope(i)

def score():
    # Etched staff, short beams and quavers on the two folded pages.
    for s in (-1,1):
        with group((.109*s,0,0),-s*8):
            box(O,(.222,.021,.265),'62342e',.008)
            box((0,-.013,0),(.207,.009,.249),'ffeaac',.004)
            for row in [-.062,.048]:
                for j in range(5):
                    box((0,-.02,row+.008*j),(.177,.003,.002),'ae6e43')
                for k in range(4):
                    x=k*.041-.066;h=row+.007*((k*3+s+(row>0))%5)
                    disc((x,-.023,h),.009,.004,'372037',k=10)
                    box((x+.008,-.023,h+.019),(.003,.004,.042),'372037')
            box((-.045,-.023,.104),(.047,.006,.009),ink)
            box((.033,-.023,.104),(.085,.006,.009),ink)

def orchestra():
    # A pipe-organ balcony cantilevered from the back of the red bridge.
    # The rider lands astride the red cushion and conducts from here.
    with joint('Festival • orchestra box',(2.99,3.32,3.031),tag='Composer'):
        for k in [-1,1]:
            x=k*.348
            beam((x,-.362,-.829),(x,.254,-.104),.1,.097,carmine,WOOD,.011)
            beam((x,-.362,-.869),(x,-.362,-.105),.14,.127,red,WOOD,.014)
            box((x,-.364,-.224),(.153,.148,.064),gold,.008,mode=METAL)
        for h,w,d,c in [(-.087,1.124,.722,carmine),(-.026,1.157,.755,brass),(.012,1.127,.747,maple)]:
            box((0,0,h),(w,d,.087),c,.019,mode=WOOD)
        box((.052,.039,.226),(.814,.519,.351),'24364b',.045,mode=WOOD)
        for k in [-1,1]:
            box((.052+.407*k,.039,.241),(.042,.529,.259),brass,.012,mode=METAL)
            box((.052,.039,.22+k*.155),(.858,.536,.038),'ecad52',.011,mode=METAL)
        for i in range(10):
            x=.049+(i-4.5)*.069;h=.147+.012*i
            c='efb655' if i%2 else 'fad385'
            cyl((x,-.249,.093+h*.5),.028,h,c,METAL,k=10)
            box((x,-.276,.073+h),(.032,.008,.016),umber)
            with joint('Composer • pipe '+str(i+1),(x,-.249,.095+h),anim=['silk','pipe',i]):
                cyl((0,0,-.044),.021,.101,'dc8c43',METAL,k=10)
                cyl(O,.033,.014,cream,METAL,k=12)
                cyl((0,0,.011),.021,.009,'8a2a27' if i%3 else '255669',k=12)
        for k in [-1,1]:
            for j in range(4):
                x=.059+.090*j;h=.318+.083*j
                with group((.05+k*x,.269,0)):
                    cyl((0,0,.091+.5*h),.037,h,brass,METAL,k=12)
                    cyl((0,0,.091+h),.048,.022,gold,METAL,k=12)
                    cyl((0,0,.104+h),.038,.008,ink,k=12)
                    box((0,-.035,h+.036),(.041,.008,.021),umber)
        box((.051,.023,.423),(.541,.377,.096),lacquer,.047,mode=CLOTH)
        ball((.05,-.078,.476),(.238,.226,.061),'a33f36',BROCADE,k=24)
        hoop((.05,-.078,.481),.222,.007,brass,METAL,(90,0,0),k=24)
        # Music stand, turned brass stem and butterfly adjuster.
        with group((-.425,-.196,.029),-44):
            cyl((0,0,.289),.029,.579,brass,METAL)
            cyl((0,0,.018),.126,.04,iron,METAL)
            hoop((0,0,.364),.041,.011,gold,METAL,(90,0,0),k=12)
            with group((0,0,.649),(-34,0,180)):
                box(O,(.508,.023,.272),umber,.008)
                box((0,-.025,-.135),(.507,.076,.025),brass,.008,mode=METAL)
                score()
        with group((-.687,-.333,-.051)):
            box(O,(.305,.25,.141),carmine,.029,mode=WOOD)
            cyl((0,0,.296),.061,.626,'2e4255',METAL,k=18)
            for j in range(3):cyl((0,0,.09+j*.193),.079,.058,brass,METAL,k=16)
        with joint('Festival • swivel',(-.687,-.333,.59),anim=['silk','pivot'],tag='PHP'):
            cyl((0,0,-.017),.097,.119,brass,METAL,k=18)
            disc(O,.107,.17,'3b3446',k=24)
            for s in [-1,1]:
                cyl((.091*s,0,0),.083,.043,brass,METAL,16,(0,90,0))
            with joint('Festival • lowering arm',anim=['silk','lever']):
                rod(O,(0,0,.92),.026,iron,METAL,k=14)
                for h in [.117,.23,.814,.879]:cyl((0,0,h),.041,.03,'ffbb57',METAL,k=14)
                with joint('Festival • clevis',(0,0,.946),anim=['silk','socket']):
                    for s in [-1,1]:
                        path([(.014*s,.014,-.002),(.061*s,.014,.037),(.046*s,-.017,.077)],
                             .009,brass,METAL,smooth=3,k=8)
                        ball((.046*s,-.017,.077),.013,gold,METAL,k=12)
                    ball((0,.009,0),(.024,.017,.027),brass,METAL,k=16)
    bouquet()
    skim()

def skim():
    # The low note. The lacquer ball just breaks the canal surface, leaving
    # two broken arcs of foam and a few drops flung clear of the flight.
    with joint('Tailwind • skim',(-1.956,-4.5,0)):
        for j in range(2):
            with joint('Tailwind • echo '+str(j),anim=['silk','echo',j]):
                for start,sweep in [(.11,1.139),(1.442,.451),(2.13,1.814),(4.33,.784),(5.29,.911)]:
                    pts=[]
                    for u in np.linspace(0,1,21):
                        a=start+u*sweep+1.25*j
                        w=1+.009*cos(8*a-1.1*j)+.012*sin(5*a-2*j)
                        pts.append((w*cos(a),w*sin(a),0,.041+.963*sin(pi*u)**.69))
                    path(pts,.012 if not j else .009,'94e8dd' if not j else '508fa4',k=6)
        for i in range(9):
            with joint('Tailwind • bead '+str(i+1),anim=['silk','spray',i]):
                upright([(-.061,.004,.005,0,0),(-.029,.023,.023,0,0),
                       (.011,.037,.037,0,0),(.029,.03,.031,0,0),(.043,.009,.01,0,0)],
                       '69d5d5',8,finish=GLAZE)
                ball((-.009,-.029,.015),.009,'d5fff8',INK,k=8)
