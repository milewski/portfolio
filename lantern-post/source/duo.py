"""Duo, the airborne language courier. The owl looks down local -Y.

The body and each pinion are hand sectioned closed quad cages. The face
and bib are fitted to the limit surface, so editing a pose doesn't peel
the markings off. The three characters are ink strokes, with no font or
texture dependency. The only copy of Duo lives in the village sky.
"""
from silhouette import *
from bunting import applique

grasscoat='64d309'
apple='a8f32f'
pear='b1f747'
pine='449908'
wax='ffb507'
apricot='f18a0c'
navy='071735'
charcoal='102146'
porcelain='fffefa'
webbing='1351a0'
cornflower='348afa'
sky='61bdff'
thread='a4deff'
indigo='112e67'

# z, half-width, half-depth and centre of the horizontal slice.
# The chin goes into the bib in one stroke. The crown has a wide flat arc.
coat=[
    (-.628,.047,.044,.028),(-.613,.158,.131,.034),
    (-.547,.308,.255,.039),(-.431,.419,.357,.038),
    (-.313,.477,.416,.027),(-.148,.503,.44,.012),
    (.015,.502,.449,.001),(.172,.501,.44,-.009),
    (.307,.482,.407,-.012),(.44,.415,.338,-.01),
    (.546,.309,.255,-.002),(.603,.179,.155,.006),
    (.617,.062,.06,.009)]
meridians=24

def cubic(p0,*segments):
    t=np.arange(12)[:,None]/12
    q=1-t
    path=[]
    for a,b,c in segments:
        path.append(np.hstack([q**3,3*t*q*q,3*t*t*q,t**3]) @ np.array((p0,a,b,c)))
        p0=c
    return np.vstack([*path,[p0]])

def costume():
    # Pull the final lateral loops into the swept top feathers. A single
    # uninterrupted surface runs from cheek to crest and over the back.
    rings=[]
    for i,(z,w,d,y) in enumerate(coat):
        row=[]
        for a in np.arange(meridians)*tau/meridians:
            dx,dz,dy={8:(.009,.009,.004),9:(.103,.069,.028),
                      10:(.23,.183,.068),11:(.062,-.039,.009)}.get(i,(0,0,0))
            tuft=abs(cos(a))**15
            row.append(((w+tuft*dx)*cos(a),y+d*sin(a)+dy*tuft,z+dz*tuft))
        rings.append(row)
    quilt(rings,grasscoat,BROCADE)
    # Evaluate the cubic limit at the mask edges as well as the cheeks.
    # The silhouette changes near the ears and isn't an ellipsoid there.
    from mathutils.bvhtree import BVHTree
    t=np.linspace(0,1,12,endpoint=False)[:,None]
    u=1-t
    W=np.column_stack([u**3,4-6*t*t+3*t**3,4-6*u*u+3*u**3,t**3])/6
    def sample(v):
        return np.concatenate([np.einsum('ij,jkl->ikl',W,v[i:i+4]) for i in range(len(v)-3)])
    skin=sample(np.array(rings)).swapaxes(0,1)
    skin=sample(np.concatenate([skin[-1:],skin,skin[:2]]))
    n,m,_=skin.shape
    bvh=BVHTree.FromPolygons(skin.reshape(-1,3).tolist(),
        [(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)])
    def front(x,z,lift=.0042):
        def depth(a,b):
            hit=bvh.ray_cast((a,-1.,b),(0,1,0))[0]
            if hit is None:raise ValueError(('Face beyond contour',a,b))
            return hit.y-lift
        if np.ndim(x)==0:return depth(x,z)
        return np.array([depth(a,b) for a,b in zip(x,z)])
    def shield(half,c):
        border=np.vstack([half,half[-2:0:-1]*(-1,1)])
        applique(gp.Polygon(border),lambda x,z:(x,front(x,z),z),.018,c,BLUSH)
    # The two little points above each eye are part of the same lime mask.
    shield(cubic((0,.326),
        ((.077,.326),(.103,.408),(.152,.483)),
        ((.178,.527),(.201,.5),(.213,.469)),
        ((.242,.508),(.249,.481),(.273,.448)),
        ((.371,.4),(.423,.31),(.421,.177)),
        ((.418,.026),(.331,-.041),(.226,-.041)),
        ((.111,-.041),(.091,.052),(0,.052))),apple)
    shield(cubic((0,-.11),
        ((.163,-.11),(.257,-.255),(.306,-.385)),
        ((.338,-.474),(.196,-.56),(0,-.581))),pear)
    for x,z,r in [(-.104,-.26,-5),(.104,-.26,5),(0,-.349,1)]:
        with group((x,front(x,z)+.0008,z),(-35 if x==0 else -23,r,30*x/.21)):
            # Each scallop has a short rolled lip above the flat bib.
            upright([(-.043,.014,.007,0,-.005),(-.035,.046,.015,0,-.009),
                (-.005,.074,.021,0,-.006),(.025,.083,.017,0,0),
                (.022,.073,.009,0,.01),(.015,.047,.007,0,.015)],
                'd6ff79',10,finish=BLUSH)
    return front

def crown(s):
    # Twin swept ear tufts. Their back edges part like the pages of a book.
    with joint('Duo • crest '+str(s),(.228*s,.027,.409),anim=['duo','crest',s]):
        lock([(-.12*s,.016,-.071,.078,.054),
              (-.035*s,.009,-.018,.112,.099),
              (.047*s,.008,.002,.149,.092),
              (.145*s,.015,.026,.122,.067),
              (.259*s,.011,.062,.086,.053),
              (.306*s,.018,.103,.041,.033),
              (.321*s,.018,.133,.01,.011)],
             grasscoat,(0,1,0),10,finish=BROCADE)

def eyes(s,front):
    x,z=.197*s,.21
    with group((x,front(x,z)-.002,z),(-13,0,19*s)):
        with joint('Duo • eyelid '+str(s),anim=['duo','lid',s]):
            ball(O,(.17,.034,.191),navy,BLUSH,k=32)
            ball((0,-.009,-.003),(.164,.043,.182),porcelain,BLUSH,k=34)
            with joint('Duo • iris '+str(s),(-s*.013,-.049,.004),anim=['duo','iris',s]):
                ball(O,(.089,.017,.112),navy,BLUSH,k=27)
                ball((0,-.004,.011),(.081,.018,.1),'04112a',BLUSH,k=26)
                ball((-.052,-.016,.051),(.031,.007,.032),porcelain,INK,k=16)
                ball((.033,-.014,-.053),(.009,.004,.009),'85c9fc',INK,k=10)
        with joint('Duo • squint '+str(s),(0,-.022,-.012),anim=['duo','squint',s]):
            path([(-.125,.019,-.019,.24),(-.084,.004,.022,1),
                  (-.019,-.006,.045,1.11),(.049,-.005,.035,1.077),
                  (.124,.018,-.022,.15)],.019,navy,BLUSH,k=9,smooth=4)

def bill():
    # The ridge runs to a rounded tip. There is a real hinge between the
    # upper beak and the darker bowl of the lower mandible.
    with group((0,-.435,.055)):
        upper=[(.027,.076,.031,.012,-.025),(-.014,.123,.088,.023,-.021),
               (-.067,.117,.093,.021,-.013),(-.116,.089,.068,.012,-.017),
               (-.163,.047,.033,.001,-.021),(-.191,.015,.012,-.016,-.025),
               (-.195,.006,.004,-.021,-.028)]
        def roof(row,a):
            y,w,high,cornerz,low=row
            u=sin(a)
            edge=cornerz-.016*(1-abs(cos(a)))
            return (w*cos(a),y,edge+max(0,u)*(high-edge)+max(0,-u)*(low-edge))
        quilt([[roof(row,a) for a in np.arange(16)*tau/16] for row in upper],wax,PERIWINKLE)
        with joint('Duo • calling',(0,.001,.006),anim=['duo','beak']):
            # The open beak has a coloured lining all the way to the corners.
            inner=[(.018,.107,.047,.004,0),(-.029,.115,.057,0,-.008),
                   (-.072,.094,.073,0,-.025),(-.107,.061,.052,0,-.046),
                   (-.126,.036,.026,0,-.053),(-.132,.009,.009,0,-.049)]
            bowl=[[(w*cos(a),y,z+d*sin(a)) for a in np.arange(12)*tau/12] for y,w,d,_,z in inner]
            quilt(bowl,'56152c',BLUSH)
            lip=[(-.129,.022,.021,0,-.085),(-.111,.075,.049,0,-.072),
                 (-.059,.095,.052,0,-.049),(-.012,.119,.031,0,-.023),
                 (.026,.117,.02,0,-.01),(.047,.084,.011,0,-.004)]
            upright(lip,apricot,12,finish=BROCADE)
            for s in (-1,1):
                path([(s*.004,-.13,-.108),(s*.052,-.116,-.097),
                      (s*.089,-.068,-.047),(s*.103,-.041,.015,.32)],
                     .0095,wax,k=8,smooth=4)
            ball((0,-.12,-.053),(.052,.013,.023),'ff5d64',BLUSH,r=(-26,0,0),k=18)

def wing(s):
    # One uninterrupted smooth leading edge and three scalloped primaries.
    # Each chord retracts towards the shoulder at the feather notches.
    contour=[
        (-.208,.124,.216,.01),(-.195,.038,.315,.042),
        (-.166,-.019,.401,.071),(-.12,-.063,.485,.089),
        (-.098,-.076,.488,.092),(-.091,-.081,.36,.092),
        (-.067,-.09,.489,.093),(-.026,-.095,.576,.094),
        (.019,-.087,.643,.093),(.048,-.083,.627,.088),
        (.05,-.077,.49,.084),(.083,-.068,.611,.081),
        (.189,-.036,.654,.067),(.254,.019,.672,.053),
        (.274,.149,.65,.037),(.304,.427,.612,.017)]
    with joint('Duo • wing '+str(s),(.463*s,.009,.029),anim=['duo','wing',s]) as idx:
        nodes[idx]['feathers']=s
        rings=[]
        for v,a,b,depth in contour:
            row=[]
            for j in range(12):
                u=j*tau/12
                t=(1+cos(u))/2
                x=a+(b-a)*t
                y=depth*sin(u)*s+.034-.087*x-.74*v*x+.074*v*v
                z=v-.083+.083*x+.22*x*x
                row.append((s*x,y,z))
            rings.append(row)
        quilt(rings,grasscoat,BROCADE)

def tail():
    with joint('Duo • tail',(0,.273,-.394),anim=['duo','tail']):
        for j in [-1,1,0]:
            k=abs(j)
            with group((.063*j,0,-.015*k),-j*21):
                rows=[(0,.04,.021,0),(.07,.081,.051,-.033),
                      (.199,.128,.073,-.073),(.324,.132,.065,-.078),
                      (.512-.066*k,.078,.039,-.053),(.594-.075*k,.025,.014,-.026)]
                quilt([[(w*cos(a),y,z-d*sin(a)) for a in np.arange(10)*tau/10]
                       for y,w,d,z in rows],grasscoat if not k else '51b907',BROCADE)

def foot(s):
    with joint('Duo • leg '+str(s),(.175*s,.035,-.522),anim=['duo','leg',s]):
        lock([(0,0,.031,.031,.03),(0,0,-.014,.047,.042),
              (.013*s,.02,-.133,.037,.04),(.009*s,-.002,-.228,.032,.033),
              (0,-.025,-.278,.034,.032),(0,-.039,-.299,.032,.022)],
             wax,finish=BROCADE)
        with joint('Duo • toes '+str(s),(0,-.021,-.267),anim=['duo','foot',s]):
            ball((0,-.03,-.019),(.085,.091,.036),apricot,BLUSH,k=16)
            ball((0,-.033,-.008),(.09,.099,.041),wax,BROCADE,k=18)
            for j in (-1,0,1):
                with group((.042*j,-.057,0),j*16):
                    lock([(0,.036,-.007,.031,.012),(0,.007,-.008,.046,.034),
                        (0,-.04,-.003,.041,.039),(0,-.102+.025*abs(j),.005,.034,.034),
                        (0,-.126+.026*abs(j),.019,.019,.016)],
                        wax,n=8,finish=BROCADE)

def straps(s):
    # The shoulder strap passes in front of the wing root then turns
    # under it into the base of the bag. The buckle sits on the webbing.
    route=[(.162,.363,.371),(.351,.256,.343),(.441,.105,.302),
           (.495,-.044,.206),(.475,-.178,.09),(.453,-.207,-.059),
           (.444,-.187,-.182),(.476,-.069,-.241),(.454,.108,-.262),
           (.371,.29,-.271),(.214,.441,-.26)]
    p=np.array([(s*x,y,z) for x,y,z in route])
    axis=unit(np.gradient(p,axis=0))
    surf=unit(p*(1.1,1.,.57))
    across=unit(np.cross(axis,surf))
    out=np.cross(across,axis)
    for w,d,push,hue in [(.071,.029,0,indigo),(.056,.022,.017,cornflower)]:
        rings=[]
        for r,a,n in zip(p,across,out):
            ring=[]
            for j in range(8):
                u=j*tau/8
                ring.append(r+a*w*corner(cos(u),.51)+n*(push-d*corner(sin(u),.51)))
            rings.append(ring)
        quilt(rings,hue,BROCADE)
    with group((.491*s,-.205,-.144),(0,33*s,62*s)):
        box(O,(.153,.033,.126),indigo,.017)
        box((0,-.007,0),(.141,.034,.114),'e2f1ff',.016,mode=METAL)
        box((0,-.024,0),(.102,.016,.071),indigo,.008)
        box((0,-.027,.007),(.079,.018,.048),'2983e1',.008)
        box((0,-.039,-.007),(.102,.012,.015),'cce0e6',.005,mode=METAL)

def backpack():
    # Rounded rectangular cross-sections with a raised yoke, welt,
    # zipped front pocket, side gussets, and a soft grab handle.
    with joint('Duo • schoolbag',(0,.443,.023),anim=['duo','bag']):
        def shell(w,d,y,t,b,c):
            half=(t-b)*.5
            rows=[(-1,.46),(-.986,.81),(-.934,.94),(-.776,.993),
                  (-.53,1),(.36,1),(.683,.968),(.887,.899),
                  (.992,.731),(1,.458)]
            upright([(b+half*(z+1),w*r,d*r,0,y) for z,r in rows],c,16,.52,BROCADE)
        shell(.377,.194,.102,.37,-.334,indigo)
        shell(.362,.194,.124,.377,-.318,'176ac5')
        shell(.342,.178,.169,.351,-.311,cornflower)
        # Satin piping along both zipper tracks.
        for y,c in [(.197,indigo),(.216,sky)]:
            path([(-.359,y,-.186,.4),(-.356,y,.129),
                  (-.297,y,.282),(-.214,y,.333),(0,y,.35),
                  (.214,y,.333),(.297,y,.282),(.356,y,.129),
                  (.359,y,-.186,.4)],.014,c,smooth=5,k=9)
        path([(-.131,.011,.271),(-.09,.007,.42),(0,.005,.454),
              (.09,.007,.42),(.131,.011,.271)],.026,indigo,k=10,smooth=4)
        path([(-.131,.014,.27),(-.091,.016,.42),(0,.015,.45),
              (.091,.016,.42),(.131,.014,.27)],.021,cornflower,k=8,smooth=4)
        # The top slit holds the reserve cards.
        with group((0,.12,.341)):
            box(O,(.429,.129,.049),indigo,.022)
            for i,(dg,h) in enumerate([(-7,.042),(5,.032),(0,.017)]):
                box((.012*(i-1),.027*(i-1),h),(.258,.018,.115),
                    ['e2f4ff','fff2b5',porcelain][i],.006,(0,dg,0))
        with group((0,.329,-.109),180):
            box(O,(.513,.096,.288),indigo,.043)
            box((0,-.016,0),(.498,.105,.272),'217fe7',.043)
            box((0,-.05,.067),(.5,.056,.131),sky,.025)
            box((0,-.08,.015),(.457,.015,.012),thread,.005)
            for j in range(-6,7):
                box((.034*j,-.068,-.092),(.018,.004,.005),thread,.001)
            box((0,-.081,.023),(.089,.017,.081),indigo,.008)
            box((0,-.093,.032),(.076,.012,.05),'ffbd3b',.005,mode=METAL)
            # Tiny return address on the back of the schoolbag.
            with group((0,-.017,.277),(-9,0,0)):
                box(O,(.229,.014,.109),webbing,.007)
                box((0,-.01,0),(.209,.011,.091),porcelain,.005)
                for j in (0,1):
                    box((-.033,-.016,j*.029-.015),(.094-.017*j,.006,.008),'4783af',.003)
                box((.063,-.015,0),(.048,.009,.052),'ff765e',.004,(0,-8,0))
        for s in (-1,1):
            with group((.351*s,.127,-.121),90*s):
                box(O,(.232,.098,.249),indigo,.042)
                box((0,-.011,.002),(.215,.109,.229),'227ee1',.042)
                box((0,-.024,.087),(.224,.116,.075),sky,.032)
                box((0,-.075,.062),(.177,.016,.014),thread,.006)
                with joint('Duo • zip pull '+str(s),(.077,.004,.263),anim=['duo','zip',s]):
                    ball(O,(.025,.026,.029),'ecf7fe',METAL,k=12)
                    box((0,-.012,-.039),(.032,.024,.074),'ffd864',.011,mode=METAL)
                    box((0,-.023,-.057),(.016,.008,.018),indigo,.003)

# Stroke knots on a ten-unit grid. Read the three stickers from top to bottom, 拉斐尔.
writing=[
    [[(2.34,.92),(2.34,8.47),(2.24,9.04),(1.23,8.94)],
     [(.74,3.08),(3.68,3.08)],[(.8,6.17),(3.62,4.91)],
     [(6.06,.94),(6.51,2.13)],[(4.33,2.57),(9.02,2.57)],
     [(4.95,4.1),(5.41,5.55),(5.66,6.86)],
     [(8.23,3.94),(7.73,6.07),(6.99,8.2)],[(3.74,8.46),(9.27,8.46)]],
    [[(3.81,.65),(3.81,3.48),(3.65,4.41),(3.01,5.27)],
     [(1.41,1.36),(3.75,1.36)],[(1.64,2.76),(3.81,2.76)],[(.94,4.27),(3.68,4.04)],
     [(6.09,.62),(6.09,5.11)],[(6.09,1.36),(8.69,1.36)],[(6.09,2.76),(8.32,2.76)],
     [(6.1,4.21),(9.02,4.21)],[(4.68,5.07),(5.04,5.89)],[(.99,6.11),(9,6.11)],
     [(2.91,6.17),(3.88,7.29),(5.17,8.04),(6.84,8.72),(9.01,9.18)],
     [(7.12,6.13),(6.3,7.16),(5.14,8.01),(3.45,8.74),(1.11,9.15)]],
    [[(3.53,.92),(2.57,2.73),(1.05,4.31)],[(2.98,2.39),(9.13,2.39),(8.33,4.13)],
     [(5.06,3.86),(5.06,8.48),(4.96,9.08),(3.74,8.97)],
     [(2.81,5.19),(2.16,6.49),(1.09,7.84)],[(7.2,5.21),(8.21,6.43),(9.02,7.87)]]]

def street_stickers():
    """Three individually pasted stickers on the courier house side wall.

    In the masonry frame the plaster face is Y=0. Only the lower outer
    corner of each sheet rolls off the wall, so the ink stays crisp when
    looking down the street from either end of the bridge.
    """
    with joint('Post office • name stickers',(-1.363,0,1.373),tag='拉斐尔'):
        for i,(u,h,tilt) in enumerate([(-.053,.59,-6),(.057,.014,5),(-.027,-.572,-3)]):
            with joint('Sticker • '+'拉斐尔'[i],(u,0,h),(0,tilt,0)):
                with group(O,0,1.286):
                    def edge(x,z):
                        return -.005-.045*(np.maximum(0.,x-z-.249)/.107)**2
                    for col,inset,y,r in [('282237',0,0,.024),('fff5d8',.009,.003,.014)]:
                        w=.173;ht=.196
                        shape=gp.box(-w+r+inset,-ht+r+inset,w-r-inset,ht-r-inset).buffer(r,quad_segs=6)
                        applique(shape,lambda x,z:(x,edge(x,z)-y,z),.027,col,BLUSH)
                    lines=[gp.LineString([((x-5)*.029,(5-y)*.029) for x,y in pts]) for pts in writing[i]]
                    glyph=gp.union_all(lines).buffer([.0142,.0116,.0159][i],quad_segs=6)
                    applique(glyph,lambda x,z:(x,edge(x,z)-.0053,z),.026,navy,BLUSH)
                    # A short piece of coloured tape closes the top edge.
                    with group((-.014,-.011,.191),(0,(-3,7,3)[i],0)):
                        box(O,(.119,.005,.037),('e79a46','5ba998','da6947')[i],.002,mode=CLOTH)
                        for j in (-1,0,1):
                            box((j*.034,-.0032,0),(.008,.002,.035),'ffe9b0',0,(0,17,0))

def messenger():
    with joint('Duo • language courier',anim=['duo','route'],tag='Duolingo'):
        with joint('Duo • pitch and bank',anim=['duo','body']):
            front=costume()
            for s in (-1,1):
                crown(s)
                eyes(s,front)
                wing(s)
                foot(s)
                straps(s)
            bill()
            tail()
            backpack()

def fold(ob,node):
    """Bind two deformation poses to the *control* net, below subdivision.

    Curl from the wrist and twist the primaries around the long axis. The
    shoulder is pinned. The folded return presents a narrower leading edge.
    """
    assert len(ob.modifiers)==1 and ob.modifiers[0].type=='SUBSURF'
    s=node['feathers']
    node['targets']=['Catch the air','Feather the return']
    node['morphFile']='duo-'+('right' if s>0 else 'left')+'.npy'
    rest=ob.shape_key_add(name='Basis',from_mix=False)
    for name,bend,twist,pull in zip(node['targets'],(.316,-.437),(.23,-.491),(.077,.218)):
        key=ob.shape_key_add(name=name,from_mix=False)
        for v,v0 in zip(key.data,rest.data):
            x,y,z=v0.co+ob.location
            span=max(0.,(abs(x)-.056)/.627)
            aft=sin(twist*span)
            camber=.199*abs(x)-.04
            depth=y*cos(twist*span)-(z-camber)*aft+pull*span**2
            height=camber+(z-camber)*cos(twist*span)+y*aft+bend*span**2*.387
            width=x-s*(bend*bend*.219+pull*.096)*span**3
            v.co=(width-ob.location.x,depth-ob.location.y,height-ob.location.z)
        key.value=0.
