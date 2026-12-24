"""The balloon concert. Smooth section cages for the PHP courier.
The eye line, curled trunk, ball and four toes have named editing pivots.
+X is the embroidered side. The animal faces along local -Y.
"""
from bunting import applique,section,affinity
from silhouette import *

coat='838fdf'
edge='5459a2'
violet='3e3e82'
nightsky='151d4c'
lash='161537'
porcelain='fffaff'
syrup='8dded6'
toes='c4c7f4'
r = .335
def around(a,bank):
    # The distal curl veers in front of the sphere and then turns up.
    # Rotate the section frame along this three-dimensional path to avoid
    # the pinched underside of a tight planar curve.
    return np.array((-.4671,-.8843,0))*cos(bank)*sin(a)+np.array(
        (.8843,-.4671,0))*sin(bank)+np.array((0,0,1))*cos(bank)*cos(a)

def curl(a,dist,x=0):
    return np.array((-.038,-.411,-.701))+around(a,0)*dist+np.array((.8843,-.4671,0))*x

def body():
    # The apex is offset towards the tail. A slightly squarer silhouette
    # under the belly leaves the legs distinct in a back three-quarter shot.
    stations=[
      (-.483,.081,.09,.039),(-.401,.257,.278,.033),(-.252,.373,.389,.023),
      (-.076,.43,.468,.016),(.131,.455,.502,.028),(.318,.453,.523,.048),
      (.514,.399,.48,.068),(.661,.268,.365,.055),(.738,.118,.187,.053),(.757,.048,.062,.046)]
    quilt([[(w*cos(a),y,z-h*sin(a)) for a in np.arange(16)*tau/16] for y,w,h,z in stations],coat,PERIWINKLE)
    # The reference has the three dark letters directly on the flank.
    # Give them a cream keyline, both fitted to the subdivision limit.
    with joint('PHP • flank lettering',tag='PHP'):
        ys,widths,heights,centres=section(stations,16)
        heights*=(2+cos(tau/16))/3
        word=outline('php','ariblk',lettering=True)
        a,b,c,d=word.bounds
        word=affinity.translate(word,-(a+c)*.5,-(b+d)*.5)
        word=affinity.skew(word,xs=10,origin=(0,0))
        word=affinity.scale(word,.589,.662,origin=(0,0))
        def silk(u,v):
            y=u+.237
            z=v+.127+.06*u
            half=np.interp(y,ys,widths)
            rise=np.interp(y,ys,heights)
            z0=np.interp(y,ys,centres)
            return half*np.sqrt(1-((z-z0)/rise)**2)+level,y,z
        for level,shape,col in [(.003,word.buffer(.019,quad_segs=4),'faf6ff'),(.006,word,nightsky)]:
            applique(shape,silk,.028,col)
    # Small opposite-side post bag, in place of a repeated badge.
    with group((-.425,.229,.047),-90,.794):
        box(O,(.579,.112,.487),'652d35',.043,mode=WOOD)
        box((0,-.047,.031),(.542,.073,.395),'984d30',.032,mode=CLOTH)
        for i in [-1,1]:
            for k in range(6):box((k*.078-.196,-.088,.034+i*.151),(.044,.012,.012),'f0b668',.003)
            box((i*.219,-.087,.016),(.018,.012,.31),brass,.004)
        with group((0,-.088,.025),(0,-8,0)):
            box(O,(.295,.014,.174),paper,.007)
            for d in [-1,1]:beam((d*.137,-.012,.071),(0,-.012,-.024),.014,.012,red)
            disc((0,-.02,-.019),.03,.016,red,k=16)
        box((0,-.091,-.181),(.095,.043,.111),maple,.016)
        box((0,-.121,-.178),(.066,.031,.067),brass,.012)

def step(side,end):
    # A swept calf with a round hock, a raised instep and a small heel.
    # Nails turn around the footprint, rather than sitting on one plane.
    fore=end<0
    with joint('PHP • instep',anim=['jumbo','ground',side,end]):
        with joint('ElePHPant • step',(.227*side,-.237 if fore else .474,.53),anim=['jumbo','step',side,end]):
            hock=.041 if fore else .066
            upright([(-.531,.059,.077,0,-.035),(-.529,.118,.121,0,-.031),
              (-.511,.156,.153,0,-.029),(-.468,.17,.17,0,-.025),
              (-.408,.165,.164,.006*side,-.023),(-.342,.144,.141,.012*side,.003),
              (-.242,.139,.147,.016*side,hock),(-.126,.16,.174,.009*side,hock*.71),
              (.025,.18,.185,-.001*side,.012),(.126,.197,.186,-.03*side,.007),
              (.222,.157,.142,-.071*side,.009),(.264,.061,.075,-.104*side,.012)],
              coat,12,.88,PERIWINKLE)
            for j in [-1,0,1]:
                with group((0,-.028,0),j*36):
                    with group((0,-.151,-.497)):
                        upright([(-.015,.03,.014,0,.009),(-.008,.049,.019,0,.002),
                                (.019,.051,.023,0,-.002),(.057,.039,.019,0,.002),
                                (.074,.016,.014,0,.009)],toes,8,finish=PERIWINKLE)
            ball((0,-.029,-.526),(.111,.113,.006),edge,BLUSH,k=16)
            for i in [-1,0,1]:
                ball((i*.053,-.087+.022*abs(i),-.532),(.022,.026,.002),'a7adec',k=10)

def ear(s):
    with joint('elePHPant • ear',(.257*s,-.178,-.021),(1,5*s,45*s),anim=['jumbo','ear',s]):
        # The rolled leading edge falls away from the head and curls in at
        # the very bottom. Each station can be moved on the live SubD cage.
        ear=[(-.35,.035,.028,.125,.004),(-.322,.099,.064,.151,.001),
             (-.235,.147,.097,.163,.014),(-.117,.187,.114,.173,.003),
             (.063,.206,.12,.153,.008),(.196,.19,.119,.119,.034),
             (.285,.134,.096,.097,.054),(.33,.069,.064,.066,.058),
             (.336,.032,.038,.052,.069)]
        upright([(z,w,h,s*x,y) for z,w,h,x,y in ear],coat,12,finish=PERIWINKLE)
        lock([(.038*s,-.039,.253,.006,.007),(.074*s,-.046,.267,.016,.016),
              (.152*s,-.059,.244,.017,.015),(.217*s,-.063,.189,.009,.015),(.25*s,-.074,.126,.003,.004)],
              'b8befb',(0,1,0),finish=PERIWINKLE)
        path([(.071*s,-.029,-.253,.05),(.112*s,-.064,-.251,.78),
              (.177*s,-.084,-.232,1),(.24*s,-.075,-.19,.075)],.009,edge,smooth=4,k=7)

def cheek_surface(rings):
    # Evaluate the regular Catmull-Clark patch at the eye line. This lets
    # facial details sit flush without cutting up the quad face topology.
    from mathutils.bvhtree import BVHTree
    t=np.linspace(0,1,10,endpoint=False)[:,None]
    u=1-t
    w=np.hstack([u**3,4-6*t*t+3*t**3,4-6*u*u+3*u**3,t**3])/6
    def sample(a,closed):
        if closed:a=np.concatenate([a[-1:],a,a[:2]])
        return np.concatenate([np.einsum('ij,jkl->ikl',w,a[i:i+4]) for i in range(len(a)-3)])
    p=sample(sample(np.array(rings[:13]),False).swapaxes(0,1),True)
    n,m,_=p.shape
    polys=[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)]
    bvh=BVHTree.FromPolygons(p.reshape(-1,3).tolist(),polys)
    def point(x,z):
        hit=bvh.ray_cast((x,-1.2,z),(0,1,0))[0]
        if hit is None:raise ValueError(('missed cheek',x,z))
        return (x,hit.y,z)
    return point

def expression(s,skin):
    # A shallow convex eye with two separate catchlights. The blink follows
    # the compression of the lid and resolves into a single smiling crease.
    x,y,z=skin(.163*s,.014)
    with group((x,y-.007,z),(-7,0,33*s),1.16):
        with joint('PHP • eyelid',anim=['jumbo','lid',s]):
            ball(O,(.078,.024,.083),lash,BLUSH,k=28)
            ball((0,-.005,-.001),(.069,.026,.074),porcelain,BLUSH,k=28)
            with joint('PHP • iris',(0,-.024,-.011),anim=['jumbo','pupil',s]):
                ball(O,(.036,.011,.043),'302557',BLUSH,k=23)
                ball((0,-.005,.002),(.029,.009,.035),'111632',BLUSH,k=21)
                ball((.012,-.012,.021),(.013,.004,.014),porcelain,INK,k=14)
                ball((-.012,-.011,-.02),.005,'96deff',INK,k=10)
        with joint('PHP • smile crease',(0,-.012,0),anim=['jumbo','squint',s]):
            path([(-.061,-.002,-.008,.14),(-.022,-.005,.021,1.1),(.021,-.006,.023),(.061,.001,-.008,.17)],.011,lash,k=9,smooth=4)
    x,y,z=skin(.157*s,.157)
    with joint('PHP • brow',(x,y-.008,z),(17,0,31*s),anim=['jumbo','worry',s]):
        path([(-.074*s,.009,-.005,.137),(-.057*s,.001,.011,.936),(-.006*s,-.001,.013,1.029),
              (.043*s,.004,.011,.816),(.084*s,.009,.001,.098)],.017,nightsky,k=11,smooth=4)
    with group(skin(.224*s,-.08),(-15,0,42*s)):
        ball(O,(.043,.012,.017),'ed9aba',BLUSH,r=(0,-9*s,1),k=17)
    if s==1:
        with joint('PHP • last little drop',skin(.285,.101),(13,0,51),anim=['jumbo','drop']):
            upright([(-.057,.009,.009,0,-.02),(-.046,.038,.028,0,-.02),
                     (-.017,.042,.029,0,-.02),(.024,.027,.021,-.003,-.02),
                     (.061,.009,.006,-.012,-.02),(.089,.003,.004,-.021,-.02)],'3abbf6',10,finish=GLAZE)
            ball((.002,-.046,-.009),(.013,.007,.021),'dfffff',INK,k=13)
            ball((-.014,-.041,-.022),.006,white,INK,k=9)

def grin(skin):
    # One continuous, asymmetric crescent. It opens at the corner which
    # faces the audience. The tongue and upper lip share its curved surface.
    def bez(*pts):
        t=np.linspace(0,1,20)[:,None];u=1-t
        return np.hstack([u**3,3*t*u*u,3*t*t*u,t**3]) @ np.array(pts)
    def patch(curves,ink,h):
        def bend(x,z):
            return x,np.array([skin(i,j)[1] for i,j in zip(x,z)])-h,z
        applique(gp.Polygon(np.vstack(curves)).buffer(0),bend,.008,ink,BLUSH)
    mouth=bez((.096,-.155),(.139,-.155),(.182,-.131),(.192,-.088))
    patch([mouth,bez(mouth[-1],(.214,-.136),(.18,-.183),(.15,-.178)),
           bez((.15,-.178),(.126,-.177),(.11,-.167),mouth[0])],'20163b',.004)
    patch([bez((.141,-.168),(.155,-.149),(.168,-.157),(.188,-.127)),
           bez((.188,-.127),(.182,-.161),(.161,-.177),(.141,-.168))],'f4557c',.0065)
    def contour(coords,r):
        p=[]
        for (x,z),width in coords:
            x,y,z=skin(x,z);p.append((x,y-.007,z,width))
        path(p,r,lash,k=8,smooth=3)
    contour([(p,w) for p,w in zip(mouth[::2],np.linspace(.132,1,10))],.009)
    contour([((.174,-.091),.165),((.188,-.09),.992),((.201,-.099),.22)],.008)

def cheeks():
    # Single quad skin from the back of the skull, down the bridge of the
    # nose and round Nova. Roll the cross sections through the turn under
    # the sphere, leaving the sculpt free from a seam at the cheek.
    skull=[
        (.314,.037,.065,0,.084),(.29,.03,.204,0,.197),(.211,.038,.327,0,.309),
        (.084,.044,.392,0,.372),(-.066,.049,.397,0,.384),(-.196,.055,.362,0,.352),
        (-.284,.042,.281,-.004,.3),(-.344,.004,.195,-.025,.235),
        (-.382,-.069,.127,-.058,.159),(-.401,-.143,.118,-.092,.117),
        (-.458,-.218,.122,-.097,.075)]
    sectors=16
    rings=[]
    for y,z,w,dy,dz in skull:
        f=max(0,(-z-.025)/.193)**1.86
        rings.append([(-.079*f+w*cos(a),y+dy*sin(a)-.035*f*cos(a),z+dz*sin(a)) for a in np.arange(sectors)*tau/sectors])
    bends=[(18,0,.125,.114,.019),(32,0,.121,.105,.012),(47,0,.107,.097,.008),
        (61,0,.091,.084,.005),(75,0,.076,.071,.005),(88,.007,.066,.064,.005),
        (101,.041,.06,.059,.005),(113,.103,.057,.057,.005),(121,.209,.054,.054,.006),
        (124,.345,.056,.055,.006),(123,.464,.057,.056,.006),(121,.532,.06,.059,.007),
        (119,.589,.062,.06,.008),(118,.619,.046,.043,.01),(117.5,.632,.022,.022,.011)]
    normals=np.array([around(radians(arc),bank) for arc,bank,*_ in bends])
    across=unit(np.cross(normals,np.gradient(normals,axis=0)))
    for (_,_,w,d,push),normal,right in zip(bends,normals,across):
        center=np.array((-.038,-.411,-.701))+(r+d+push)*normal
        rings.append([center+right*w*cos(a)+normal*d*sin(a) for a in np.arange(sectors)*tau/sectors])
    quilt(rings,coat,PERIWINKLE)
    # Soft folds run over the dorsal surface of the curl.
    for j in range(3):
        k=radians(47+9*j)
        w=.103-.009*j;R=r+2*(.097-.009*j)
        pts=[]
        for a in np.linspace(-.91,.91,13):
            h=k-.043*a*a
            d=R-w*(1-cos(a))-.002
            pts.append((*curl(h,d,w*sin(a)),.93-a*a))
        path(pts,.0069,'626dc7',PERIWINKLE,k=7)
    # Nostrils perpendicular to the turned-back tip.
    with group(center,np.column_stack([right,normal,np.cross(right,normal)])):
        for s in [-1,1]:
            ball((.024*s,.002,.001),(.011,.012,.008),violet,k=11)
    skin=cheek_surface(rings)
    pivot=skin(.167,-.138)
    with joint('PHP • crooked smile',pivot,anim=['jumbo','grin']):
        with group(-vec(pivot)):grin(skin)
    with joint('PHP • gasp',pivot,(-27,0,33),anim=['jumbo','gasp']):
        ball((0,-.004,0),(.038,.013,.048),'20163b',BLUSH,k=22)
        ball((.001,-.014,-.022),(.024,.005,.014),'f4557c',BLUSH,k=16)
    return skin

def fracture():
    """Twenty curved pieces cut from the same hollow shell.

    Put one pole at the centre of the enamel. Its five great-circle
    boundaries then project to straight lines through the spiral.
    """
    def latitude(angles,heights):
        return [np.array((cos(radians(a))*sqrt(1-y*y),y,sin(radians(a))*sqrt(1-y*y)))
                for a,y in zip(angles,heights)]
    a=latitude([11,78,165,223,301],[-.32,-.38,-.30,-.34,-.37])
    b=latitude([39,109,199,254,336],[.44,.29,.53,.38,.32])
    for j in range(5):
        k=(j+1)%5
        yield np.array((0.,-1.,0.)),a[j],a[k]
        yield b[j],a[k],a[j]
        yield a[k],b[j],b[k]
        yield np.array((0.,1.,0.)),b[k],b[j]

def porcelain_shell(a,b,c,origin):
    # A welded rim joins the continuous radial normals to the inner glaze.
    # Use the very same samples on both sides of every break.
    n=12
    points=[];faces=[];at={}
    for i in range(n+1):
        for j in range(n+1-i):
            at[i,j]=len(points)
            points.append(unit((n-i-j)*a+i*b+j*c))
            if i+j>0 and j>0 and i>0:
                faces.append((at[i-1,j-1],at[i,j-1],at[i-1,j]))
                faces.append((at[i,j-1],at[i,j],at[i-1,j]))
    for i in range(n):
        faces.append((at[i,n-1-i],at[i+1,n-1-i],at[i,n-i]))
    h=len(points)
    rim=[at[i,0] for i in range(n)]+[at[n-i,i] for i in range(n)]+[at[0,n-i] for i in range(n)]
    faces+=[(h+k,h+j,h+i) for i,j,k in faces]
    faces+=[(j,i,h+i,h+j) for i,j in zip(rim,rim[1:]+rim[:1])]
    surface=np.array(points)
    verts=np.vstack((surface*r,surface*(r-.031)))-origin
    colors=[pigment('08354c')]*h+[pigment('24baba')]*h
    geom(verts,faces,colors,GLAZE,np.vstack((surface,-surface)),kind='Shell',ends=len(rim))

def nova():
    # The actual marked pieces tumble and return. There is no replacement
    # sphere or intact duplicate of the print hiding behind the fragments.
    with joint('Nova • held sphere',(-.038,-.411,-.701),anim=['jumbo','orb'],tag='Laravel Nova'):
        spiral=affinity.scale(outline('Laravel Nova'),.552,.552,origin=(0,0))
        for i,(a,b,c) in enumerate(fracture()):
            pivot=unit(a+b+c)*(r-.045)
            with joint('Nova • shard %02d'%(i+1),pivot,anim=['jumbo','shard',i]):
                porcelain_shell(a,b,c,pivot)
                if i%4==0:
                    petal=gp.Polygon([(0,0),b[[0,2]],c[[0,2]]])
                    def wrap(x,z):
                        return x-pivot[0],-np.sqrt((r+.0024)**2-x*x-z*z)-pivot[1],z-pivot[2]
                    applique(spiral.intersection(petal),wrap,.018,'22efcb')

def accents():
    # Paired tapered action lines sit just outside the ear, like the print.
    with joint('PHP • shiver',(.383,-.232,.267),(0,0,44),anim=['jumbo','shiver']):
        for i in range(2):
            path([(.015,-.031,.097+.05*i,.08),(.095,-.016,.086+.046*i,1),
                  (.158,.004,.035+.054*i,.72),(.174,.013,-.006+.059*i,.07)],
                 .011,nightsky,INK,k=8,smooth=4)

def streamer():
    with joint('PHP • upturned tail',(0,.605,.141),anim=['jumbo','tail']):
        upright([(-.031,.066,.071,0,0),(.029,.061,.062,0,.004),(.123,.039,.041,0,.019),
                 (.234,.031,.032,0,.014),(.32,.031,.033,0,0),(.377,.041,.04,0,0)],coat,10,finish=PERIWINKLE)
    with joint('PHP • grip',(0,.68,.402),anim=['jumbo','grip']):
        # A tuft sweeps around the bottom of the snap ring.
        for x,y,j in [(-.041,.066,-1),(-.009,.081,-1),(.032,.089,1),(.061,.056,1)]:
            lock([(0,-.002,-.031,.029,.021),(x*.45,-.043,.002,.031,.026),
              (x*.86+.014*j,-.062,y*.61,.026,.022),(x+.013*j,-.063,y,.022,.018),
              (x+.016*j,-.054,y+.013,.008,.008)],'6877ce',(0,1,0),n=8,finish=PERIWINKLE)
        ball((0,-.027,-.006),(.053,.042,.037),coat,PERIWINKLE,k=16)

def elephant():
    for side in (-1,1):
        for end in (-1,1):step(side,end)
    with joint('elePHPant • mount',(0,0,.75),anim=['jumbo','mount']):
        body()
        streamer()
        with joint('elePHPant • head',(0,-.47,.418),anim=['jumbo','head']):
            with joint('elePHPant • trunk'):
                skin=cheeks()
            for s in (-1,1):
                ear(s);expression(s,skin)
            accents()
            nova()
