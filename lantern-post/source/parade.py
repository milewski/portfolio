"""A travelling conductor on FrankenPHP, facing -Y with Z up.

The skull and entire trunk share a closed cage, from the forehead down
to the inside of the nostril. The trumpet poses are sculpted on the same
vertices and smoothed *after* deformation, inside Blender.
"""
from silhouette import *
from bunting import affinity,applique

pistachio='b0cd38'
lime='c6da5b'
olive='728329'
plum='35215c'
plum_light='594187'
purple='2b204a'
seam='231933'
lens='120f22'
sugar='fff4d0'
parchment='fffcf5'
metal='bba8dc'
brass_light='ffdf6b'
honey='efaa31'
leather='8e4829'
welt='522536'
bitters='633228'
stitches='efbd74'

def skull():
    # y, z, radius, meridian pitch (dy, dz). The first sections sculpt the
    # flat crown, high temples, smiling cheekbones and underside of the jaw.
    slices=[
        (.359,.033,.057, .005,.059),(.342,.036,.169,.002,.163),
        (.304,.035,.279, .004,.284),(.207,.047,.36,.008,.343),
        (.071,.052,.392, .004,.364),(-.078,.053,.396,-.002,.368),
        (-.19,.044,.371,-.019,.354),(-.261,.026,.336,-.038,.317),
        (-.304,-.014,.277,-.044,.269),(-.318,-.081,.192,-.057,.189),
        (-.34,-.151,.145,-.07,.124),(-.372,-.183,.129,-.073,.094)]
    rings=[]
    for i,(y,z,w,dy,dz) in enumerate(slices):
        def pt(t):
            x=corner(cos(t),.88 if i<9 else .97)
            q=corner(sin(t),.87 if i<9 else 1.)
            return w*x,y+dy*q,z+dz*q
        rings.append([pt(a) for a in np.arange(20)*tau/20])
    return rings

# Hermite stations for the raised lip. Tangents follow constant segment
# length from the nose, including through the upturn and recessed nostril.
snout=[
    # length, section angle, radius across/along, raised angle, low angle
    (.057,43,.121,.108, 40,44),
    (.06,48,.113,.104, 38,54),
    (.062,51,.105,.095, 30,59),
    (.065,48,.098,.087, 16,64),
    (.063,39,.09,.081, -5,60),
    (.061,25,.084,.075,-22,49),
    (.061, 8,.078,.073,-38,38),
    (.06,-14,.073,.069,-55,26),
    (.055,-36,.065,.065,-70, 9),
    (.052,-58,.059,.059,-79,-13),
    (.051,-74,.054,.055,-85,-37),
    (.045,-82,.052,.052,-89,-56),
    (.038,-89,.052,.052,-91,-69),
    (.022,-92,.058,.059,-92,-76),
    (.013,-94,.071,.067,-93,-80),
    (.011,-96,.069,.066,-94,-82),
    (.006,-96,.053,.055,-94,-82),
    (.000,-96,.046,.047,-94,-82),
    (-.008,-96,.043,.044,-94,-82),
    (-.023,-94,.039,.04,-94,-80),
    (-.011,-92,.033,.031,-94,-78),
    (-.006,-90,.016,.015,-94,-78)]
moods=['Play the high note','Find the bass','Curl to starboard','Curl to port']

def rings_for(mood=0):
    rings=skull()
    p=np.array((0.,-.372,-.183))
    last=radians(39)
    for j,(span,a,w,h,b,d) in enumerate(snout):
        tilt=radians((a,b,d,a,a)[mood])
        t=min(1.,j/11)
        turn=radians(-10.+(0,14,-5,40,-28)[mood])*sin(t*pi*.5)
        forward=(tilt+last)*.5
        p=p+span*np.array((sin(turn)*cos(forward),-cos(turn)*cos(forward),-sin(forward)))
        last=tilt
        u=w*np.array((cos(turn),sin(turn),0))
        v=h*np.array((-sin(turn)*sin(tilt),-cos(turn)*sin(tilt),cos(tilt)))
        rings.append([p+u*cos(k)+v*sin(k) for k in np.arange(20)*tau/20])
    return np.array(rings)

def call_shapes(ob,node):
    assert len(ob.modifiers)==1 and ob.modifiers[0].type=='SUBSURF'
    rest=ob.shape_key_add(name='Basis',from_mix=False)
    node['targets']=moods
    node['morphFile']='trumpet.npy'
    for i,name in enumerate(moods,1):
        rings=rings_for(i)
        centers=np.vstack((rings.reshape(-1,3),rings[0].mean(axis=0),rings[-1].mean(axis=0)))
        key=ob.shape_key_add(name=name,from_mix=False)
        assert len(centers)==len(rest.data)
        key.data.foreach_set('co',(centers-np.asarray(ob.location)).astype('f').ravel())
        key.value=0.

def skin(rings):
    from mathutils.bvhtree import BVHTree
    x=np.arange(12)[:,None]/12
    u=1-x
    weights=np.hstack((u**3,4-6*x*x+3*x**3,4-6*u*u+3*u**3,x**3))/6
    def limit(q):
        return np.concatenate([np.einsum('ij,jkl->ikl',weights,q[k:k+4]) for k in range(len(q)-3)])
    pole=np.broadcast_to(rings[0].mean(axis=0), (2,len(rings[0]),3))
    rest=limit(np.concatenate((pole,rings))).swapaxes(0,1)
    fine=limit(np.concatenate([rest[-1:],rest,rest[:2]]))
    n,m,_=fine.shape
    faces=[(i*m+j,(i+1)%n*m+j,(i+1)%n*m+j+1,i*m+j+1) for i in range(n) for j in range(m-1)]
    mesh=BVHTree.FromPolygons(fine.reshape(-1,3).tolist(),faces)
    def temple(theta,z,extra=.005):
        side=np.array((sin(theta),-cos(theta),0))
        pos=mesh.ray_cast((0,0,z),side)[0]
        assert pos is not None,(theta,z)
        return np.array(pos)+side*extra
    def cheek(x,z,extra=.003):
        hit=mesh.ray_cast((x,-.46,z),(0,1,0))[0]
        assert hit is not None,(x,z)
        return x,hit[1]-extra,z
    return temple,cheek

def trumpet():
    rings=rings_for()
    with joint('FrankenPHP • trunk',anim=['march','trunk']) as idx:
        nodes[idx]['trumpet']=True
        quilt(rings,pistachio,PERIWINKLE)
        paint=pieces[idx][0][2]
        # Grow a rolled highlight out of the outer lip. Turn down the
        # inside of the nostril so it has depth from a steep overhead view.
        for j,tint in enumerate(('b6cd42','c3d851','e1e88b','b0bf45','6b7e21','3a4723','303421','28271e')):
            paint[(26+j)*20:(27+j)*20,:3]=pigment(tint)
        paint[-1,:3]=pigment('28271e')
        for row in [13,15,17]:
            for j in range(1,10):
                shade=sin(pi*j/10)**2*.49
                paint[row*20+j,:3]=np.rint((1-shade)*np.array(pigment(pistachio))+shade*np.array(pigment(olive)))
    return skin(rings[:13])

def hairline(temple):
    # Two rings per lock keep the pointed fringe sharp in silhouette.
    # The quiet back of the cap connects all the way round to the temples.
    n=20
    ring=n*8
    panels=[]
    for t in np.arange(ring)*tau/ring:
        tooth=(1-abs(((t*n/tau+.5)%1)*2-1))
        valley=.305-.134*tooth-.044*(1-cos(t))
        panels.append([temple(t,valley-.002,-.004),temple(t,valley,.007),
                       *[temple(t,valley+(.316-valley)*u,.012) for u in (.067,.3,.57,.82,1.)],
                       temple(t,.34,.011),temple(t,.364,.011),temple(t,.385,.01),temple(t,.4,.01)])
    a=np.array(panels).transpose((1,0,2))
    # Add a soft, domed crown over the last horizontal loop.
    last=a[-1]
    for u,z in [(.8,.417),(.46,.422),(.14,.423)]:
        p=last*u;p[:,2]=z
        a=np.concatenate((a,p[None]))
    grid(a,plum,BLUSH,close=True,cap=True)
    # A hint of reflective purple on the trailing side of the hair.
    for i in [-1,1,2]:
        theta=.31415927*i+.15708
        path([(*temple(theta-.044,.306,.011),.14),
              (*temple(theta,.344,.011),1),(*temple(theta+.064,.372,.011),.041)],
             .004,'533b80',BLUSH,k=6,smooth=4)

def sutures(temple):
    def seam_at(t):return .094-.025*t*t
    path([temple(k,seam_at(k),.004) for k in np.linspace(-1.36,1.36,35)],.009,seam,k=10)
    for j,theta in enumerate([-.846,-.528,-.188,.158,.497,.819]):
        slant=[.021,.048,-.029,.021,.044,-.038][j]
        z=seam_at(theta)
        pts=[temple(theta+slant*u,z+.039*u,.007) for u in [-1,-.5,0,.5,1]]
        path(pts,.012,seam,k=9)
        for end in (pts[0],pts[-1]):ball(end,.012,seam,k=10)

def ear(s):
    with joint('FrankenPHP • ear',(.297*s,-.048,.012),(0,4*s,25*s),anim=['march','ear',s]):
        # A shallow bowl with a convex back and a turned lip. The stem disappears
        # behind the skull and the top corner projects free of the temple bolt.
        stations=[
            (-.359,.026,.031,.16,.011),(-.343,.085,.063,.169,.007),
            (-.281,.145,.086,.173,.003),(-.183,.191,.109,.169,.003),
            (-.063,.201,.104,.169,.021),(.071,.193,.1,.164,.028),
            (.193,.194,.091,.176,.023),(.291,.173,.083,.211,.026),
            (.355,.129,.059,.235,.045),(.378,.063,.029,.244,.051),
            (.384,.022,.016,.241,.061)]
        rings=[]
        for z,w,d,x,y in stations:
            row=[]
            for a in np.arange(16)*tau/16:
                h=sin(a)
                cup=.055*max(0,-h)**5*max(0,1-((z-.169)/.22)**2)
                row.append((s*x+w*cos(a),y+d*h+cup,z))
            rings.append(row)
        quilt(rings,pistachio,PERIWINKLE)
        lock([(s*.055,-.024,.182,.006,.007),(s*.083,-.055,.263,.019,.021),
             (s*.162,-.051,.32,.023,.018),(s*.23,-.04,.335,.016,.012),
             (s*.298,-.02,.313,.006,.004)],'e2ec82',(0,1,0),finish=BLUSH)
        path([(s*x,y,z,w) for x,y,z,w in [(.101,-.037,.139,.02),(.164,-.033,.218,1),
              (.233,-.025,.273,1),(.291,-.025,.278,.07)]],.017,olive,PERIWINKLE,k=10,smooth=5)
        path([(s*x,y,z,w) for x,y,z,w in [(.054,-.044,-.22,.05),(.147,-.087,-.275,.86),
              (.266,-.058,-.257,1),(.327,-.052,-.187,.04)]],.011,'83962a',PERIWINKLE,k=8,smooth=5)

def bolts(s):
    # Fixed to the temples. Only the soft outer ear moves.
    with group((.328*s,-.203,.068),(0,90*s,-19*s)):
        cyl(O,.055,.092,purple,k=18)
        cyl((0,0,.057),.039,.113,'8b78b1',METAL,k=18)
        for z in [.049,.063,.077]:
            cyl((0,0,z),.042,.005,'f0d5fa',METAL,k=18)
        cyl((0,0,.104),.074,.06,purple,k=8,r=22.5)
        cyl((0,0,.112),.066,.063,metal,METAL,k=8,r=22.5)
        cyl((0,0,.144),.051,.006,'e1cbeb',METAL,k=8,r=22.5)
        box((0,0,.149),(.065,.013,.004),'817097',.001,27)

def glasses(temple):
    # Cut the pixels out of a *continuous* strip. The bridge, stepped lenses
    # and white squares follow the temples and have a real bevel and depth.
    g=.031
    pieces=[gp.box(-.375,-.037,.375,-.001)]
    for s in (-1,1):
        for row in range(4):
            a,b=(.034+g*row)*s,(.338-g*row)*s
            pieces.append(gp.box(min(a,b),-.04-g*(row+1),max(a,b),-.022-g*row))
    shape=gp.union_all(pieces).buffer(.0021,quad_segs=2)
    def xyz(u,z,lift):
        a=u/.377
        return (sin(a)*(.386+lift),-.383*cos(a)-lift-.048*(1-cos(a))-.035,z+.012*cos(a)+.022)
    def layer(shape,depth,col,mode):
        def bend(u,z):
            return np.array([xyz(i,j,depth) for i,j in zip(u,z)]).T
        applique(shape,bend,.024,col,mode)
    layer(shape,.009,lens,VELVET)
    # Facing the back, the same strip has a satin lining.
    def back(u,z):return np.array([xyz(-i,j,-.014) for i,j in zip(u,z)]).T
    applique(shape,back,.025,'171329',VELVET)
    for loop in (shape.exterior,*shape.interiors):
        xy=list(loop.segmentize(.021).coords)[:-1]
        grid([[xyz(x,z,k) for x,z in xy] for k in [.009,-.014]],'211738',VELVET,True)
    for s in (-1,1):
        # White checker spray is on the same side of each lens.
        for i,j in [(0,0),(1,1),(2,2),(2,0),(3,1)]:
            u=(-.273 if s<0 else .073)+g*i
            z=-.036-g*j
            layer(gp.box(u,z-g*.94,u+g*.96,z),.012,parchment,INK)
        path([xyz(s*.36,-.019,0),(.353*s,-.199,-.001),(.381*s,-.102,-.016),
              (.387*s,-.023,-.061)],.013,lens,k=9,smooth=3)

def ivory_tip(s):
    lock([(s*.182,-.265,-.199,.044,.042),(s*.205,-.292,-.214,.065,.064),
          (s*.219,-.322,-.249,.065,.062),(s*.225,-.363,-.292,.054,.052),
          (s*.226,-.412,-.322,.043,.042),(s*.213,-.473,-.345,.029,.03),
          (s*.198,-.513,-.344,.014,.014),(s*.182,-.54,-.335,.004,.004)],
         'fffbf3',(1,0,0),n=12,finish=GLAZE)

def grin(cheek):
    for s in [-1,1]:
        points=[(.097,-.234,.17),(.139,-.224,.85),(.191,-.211,1),
                (.238,-.179,.97),(.272,-.138,.8),(.281,-.108,.14)]
        path([(*cheek(x*s,z,.006),q) for x,z,q in points],.0092,seam,k=8,smooth=4)
        path([(*cheek(x*s,z,.006),w) for x,z,w in [(.261,-.125,.12),(.275,-.117,.84),(.291,-.12,.08)]],.0077,seam,k=7,smooth=4)
        with group((.039*s,-.036,-.069),0,.831):ivory_tip(s)

def face():
    with joint('FrankenPHP • head',(0,-.488,.398),anim=['march','head']):
        temple,cheek=trumpet()
        hairline(temple)
        sutures(temple)
        for s in [-1,1]:
            ear(s)
            bolts(s)
        glasses(temple)
        grin(cheek)

def hide():
    # High rounded haunches at the croup, narrow chest between the arms.
    stations=[
        (-.543,.054,.074,.061),(-.483,.173,.202,.06),(-.39,.289,.343,.028),
        (-.233,.362,.423,.018),(-.103,.395,.453,.022),
        (.064,.421,.465,.035),(.224,.432,.457,.052),
        (.36,.428,.458,.049),(.511,.39,.422,.025),(.646,.303,.354,.021),
        (.742,.177,.205,.022),(.771,.046,.057,.046)]
    quilt([[(w*cos(a),y,z-h*sin(a)) for a in np.arange(16)*tau/16] for y,w,h,z in stations],
          pistachio,PERIWINKLE)

def calf(s,end):
    front=end<0
    with joint('FrankenPHP • instep',anim=['march','grade',s,end]):
        with joint('FrankenPHP • step',(.217*s,-.242 if front else .472,.53),anim=['march','step',s,end]):
            # Hand-pinched sole, ankle, bent hock and upper shoulder.
            a=.038 if front else .079
            rows=[(-.531,.096,.098,.018,-.017),(-.529,.141,.14,.017,-.017),
                  (-.509,.165,.162,.016,-.019),(-.474,.168,.169,.012,-.022),
                  (-.399,.152,.158,.007,-.016),(-.317,.147,.149,.006,.012),
                  (-.218,.136,.144,.003,a*.86),(-.116,.139,.147,.002,a),
                  (-.047,.155,.16,.001,a*.64),(.026,.175,.176,-.004,.014),
                  (.133,.197,.188,-.016,0),(.23,.178,.174,-.036,-.016),
                  (.309,.116,.105,-.078,-.043),(.35,.042,.051,-.101,-.072)]
            upright([(z,w,h,s*x,y) for z,w,h,x,y in rows],pistachio,12,.92,PERIWINKLE)
            with group((s*.014,-.017,0),5*s):
                for j in [-1,0,1]:
                    with group(O,j*34):
                        with group((0,-.152,-.491)):
                            upright([(-.032,.031,.008,0,.002),(-.028,.046,.016,0,0),
                                (-.006,.048,.019,0,-.002),(.021,.045,.017,0,-.003),
                                (.041,.03,.014,0,0),(.048,.013,.009,0,.001)],
                                sugar,8,.82,BLUSH)
                ball((0,-.003,-.528),(.126,.115,.004),'929d3b',BLUSH,k=17)

def tail():
    with joint('FrankenPHP • tail',(0,.666,.074),anim=['march','tail']):
        lock([(0,0,0,.036,.036),(.005,.102,.014,.032,.031),(.02,.17,.002,.021,.022),
              (.04,.215,-.072,.02,.019),(.067,.245,-.151,.018,.018),
              (.118,.26,-.214,.018,.018),(.175,.251,-.245,.021,.021),(.212,.232,-.23,.02,.02)],
             pistachio,(0,0,1),n=10,finish=PERIWINKLE)
        with joint('FrankenPHP • tuft',(.196,.241,-.238),anim=['march','tuft']):
            lock([(-.014,.004,-.001,.008,.01),(.023,-.006,.006,.051,.044),
                 (.054,-.011,.034,.066,.058),(.079,-.004,.068,.048,.05),
                 (.116,.007,.118,.022,.023),(.123,.012,.148,.004,.003)],
                 plum,(0,1,0),n=10,finish=SILK)
            path([(.053,-.058,.013,.2),(.073,-.057,.044),(.1,-.038,.082,.15)],.005,plum_light,smooth=3)

def medallion():
    # PHP 8 in blue and charcoal enamel, screwed onto a single gilded plate.
    def fit(shape,w,z=0):
        x,y,u,v=shape.bounds
        s=w/(u-x)
        q=affinity.translate(shape,-.5*(x+u),-.5*(v+y))
        return affinity.translate(affinity.scale(q,s,s,origin=(0,0)),0,z)
    word=fit(affinity.skew(outline('php','ariblk',lettering=True),xs=11,origin=(0,0)),.327,-.009)
    word=affinity.translate(word,-.043,0)
    eight=fit(affinity.skew(outline('8','ariblk',lettering=True),xs=16,origin=(0,0)),.094,.007)
    eight=affinity.translate(eight,.156,0)
    face=gp.union_all([word,eight])
    with group(O,tag='PHP 8'):
        pin('PHP 8 • casting',face.buffer(.031,quad_segs=4).buffer(-.004),honey,METAL)
        with group((0,-.014,0)):
            pin('PHP 8 • bevel',face.buffer(.015,quad_segs=4),parchment,INK)
        with group((0,-.021,0)):
            pin('PHP 8 • letters',word,lens,INK)
            pin('PHP 8 • figure',eight,'566aad',INK)
    for s in [-1,1]:
        hoop((s*.089,0,.087),.018,.0065,brass_light,METAL,ratio=1.21,k=16)
        rod((s*.089,.002,.075),(s*.089,.001,.046),.009,honey,METAL,k=10)

def collar():
    with joint('FrankenPHP • necklace',(0,-.069,-.031),anim=['march','collar']):
        # Fit interlocking oval links around the widest part of the chest.
        # The rear runs underneath the saddle. The badge hangs on two eyes.
        run=np.array([[-.306,.048,.39],[-.378,-.071,.318],[-.396,-.174,.231],
                      [-.37,-.297,.116],[-.317,-.387,.027],[-.235,-.468,-.047],
                      [-.117,-.516,-.078],[.03,-.545,-.081],[.175,-.519,-.076],
                      [.266,-.448,-.009],[.344,-.356,.081],[.389,-.218,.205],
                      [.399,-.094,.315],[.338,.025,.4]])
        knots=spline(run,13)
        arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(knots,axis=0),axis=1))]
        def part(d):return np.array([np.interp(d,arc,x) for x in knots.T])
        for i,d in enumerate(np.linspace(.009,arc[-1]-.009,43)):
            p=part(d)
            ax=unit(part(d+.008)-part(d-.008))
            normal=unit(p*(1,1,.55))
            h=unit(np.cross(ax,normal));v=np.cross(ax,h)
            a=(-.51 if i%2 else 1.061)+.123*sin(.15*i)
            z=h*cos(a)+v*sin(a)
            with group(p,np.column_stack((ax,np.cross(z,ax),z))):
                hoop(O,.036,.0089,brass_light if i%2==0 else honey,METAL,ratio=.599,k=16)
        with joint('FrankenPHP • PHP 8 charm',(.034,-.547,-.164),(2,0,14),anim=['march','charm']):
            medallion()

def saddle():
    with joint('FrankenPHP • saddle',(0,.201,.515)):
        # The saddle wraps from one flank to the other. Concentric short
        # stitches sit on the raised seam, clear of the seat cushions.
        def seat(a,u,push):
            v=min(1,abs(u))
            theta=a*(1.344-.298*v**5)
            x=(.429+push)*sin(theta)
            y=u*.302
            z=(.471+push)*cos(theta)-.466-.021*u*u+.012*u
            return np.array((x,y,z))
        def border(k,push):
            return [seat(k*corner(cos(a),.54),k*corner(sin(a),.54),push) for a in np.arange(72)*tau/72]
        # The seat is a solid leather mantle with a rolled-out cantle.
        rows=[]
        for c,h in [(.059,.003),(.4,.001),(.82,-.007),(.974,-.003),(1,.008),(1.003,.022),
                    (.992,.042),(.931,.04),(.801,.034),(.614,.04),(.35,.041),(.05,.043)]:
            rows.append(border(c,h)[::3])
        quilt(rows,leather,BROCADE)
        p=border(.978,.036)
        path(p+[p[0]],.011,welt,k=9,smooth=2)
        curve=border(.913,.041)
        for i in range(0,len(curve),2):rod(curve[i],curve[i+1],.0039,stitches,k=6)
        for y,r,col in [(-.214,-19,bitters),(.212,22,bitters)]:
            ball((0,y,.043),(.234,.068,.061),col,CLOTH,r=(r,0,0),k=22)
        ball((0,0,.052),(.239,.218,.074),bitters,BROCADE,k=26)
        for s in [-1,1]:
            path([(s*.185,-.038,.021),(s*.318,-.042,-.087),(s*.425,-.033,-.237),
                     (s*.452,.006,-.374),(s*.439,.035,-.566)],.053,leather,CLOTH,smooth=5)
            # Polished iron stirrup and the narrow buckle under the shoe.
            with group((s*.462,-.028,-.494),90*s):
                for j in [-1,1]:
                    path([(j*.083,0,-.048),(j*.081,0,.005),(j*.076,0,.053),
                          (j*.046,0,.112),(0,0,.12)],.013,'ac9ba3',METAL,k=8,smooth=4)
                box((0,0,-.054),(.191,.076,.03),'b6aea1',.011,mode=METAL)
                box((0,0,.128),(.091,.044,.061),bitters,.012,mode=BROCADE)
                disc((0,-.024,.132),.015,.01,honey,METAL,k=12)
                disc((.164*s,.087,.343),.022,.026,honey,METAL,k=16)

def procession(rider=True):
    with joint('FrankenPHP • parade',anim=['courier',3],tag='FrankenPHP'):
        for side in (-1,1):
            for end in (-1,1):calf(side,end)
        with joint('FrankenPHP • mount',(0,0,.756),anim=['march','mount']):
            hide()
            tail()
            saddle()
            collar()
            face()
        if rider:
            from maestro import conductor
            with joint('Composer • travelling seat',(0,.201,1.346),anim=['march','seat'],tag='Composer'):
                conductor()
