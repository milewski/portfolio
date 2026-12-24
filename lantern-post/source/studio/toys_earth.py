"""A pocket world, cast in relief.

The map uses radians on a sphere of radius 4.32. Within each island a
chart maps from metres at the tangent to arc length at sea level. Shore
rings, roads and bridges follow that curvature, while tiny buildings have
their local vertical through the centre of the planet.
"""
from toys_studio import *
from random import Random

SEA, LAND, SNOW, LIGHTS, CLOUD, SKY, STARS, SUN, AIR, CRYSTAL = range(31, 41)
R = 4.32
PI2 = pi / 2
rng = Random(8241)
MINT = '66cbb0'
OCEAN = '227f98'
DEEP = '196784'
SAND = 'edbe69'
CLIFF = '985950'
ROCK = '75526b'
PINE = '1f6966'
GRASS = '83b857'
GLACIER = 'ddf2eb'
SEAFOAM = '6ddad0'
LIGHT = ('ffcf70', LIGHTS, .64)


def unit(phi,theta):
    return Vector((sin(phi)*cos(theta),-cos(phi)*cos(theta),sin(theta)))


def orientation(normal, angle=0):
    pole = normal.normalized()
    east = Vector((-pole.y, pole.x, 0)).normalized()
    north = pole.cross(east)
    return Matrix((east,north,pole)).transposed().to_quaternion() @ Quaternion(Z,angle)


class Chart:
    def __init__(self, host, lon, lat, twist=0):
        self.host = host
        self.center = unit(radians(lon),radians(lat))
        self.basis = orientation(self.center,radians(twist))

    def at(self, x=0, y=0, h=0):
        d = sqrt(x*x + y*y)
        if d < .00001:
            return self.center*(R+h)
        a = d/R
        return (self.basis @ Vector((x*sin(a)/d,y*sin(a)/d,cos(a))))*(R+h)

    def ob(self, obj, x=0, y=0, h=0, yaw=0, scale=1):
        """Place local model origin on a radial socket, preserving child rotation."""
        p = self.at(x,y,h)
        q = self.center.rotation_difference(p.normalized()) @ self.basis @ Quaternion(Z,yaw)
        obj.location = p + scale*(q @ obj.location)
        if obj.rotation_mode=='QUATERNION':
            obj.rotation_quaternion = q @ obj.rotation_quaternion
        else:
            obj.rotation_euler = (q @ obj.rotation_euler.to_quaternion()).to_euler()
        obj.scale *= scale
        return obj


def assign(obj, swatches, ids):
    obj.data.materials[0] = paint(swatches[0])
    for swatch in swatches[1:]:
        obj.data.materials.append(paint(swatch))
    for poly,i in zip(obj.data.polygons,ids):
        poly.material_index = i


def coast(chart,name,path,heights=None,layers=None):
    """A closed ring mesh with a convex spherical crown, kept as editable quads."""
    if sum(x*j - y*i for (x,y),(i,j) in zip(path,path[1:] + path[:1])) < 0:
        path = path[::-1]
    # Ease each shoulder of the shoreline before cutting the tide bands.
    path = [((1-k)*x+k*i,(1-k)*y+k*j) for (x,y),(i,j)
            in zip(path,path[1:]+path[:1]) for k in (.164,.836)]
    points = []
    for (x,y),(a,c) in zip(path,path[1:] + path[:1]):
        count = max(1, round(sqrt((x-a)**2+(y-c)**2)/.155))
        points.extend((x+(a-x)*k/count,y+(c-y)*k/count) for k in range(count))
    palette = layers or [DEEP, SEAFOAM, CLIFF, SAND, GRASS]
    rings = heights or [(.88,-.31,0),(1.057,-.024,0),(1.049,.011,1),(1.001,.028,1),
                        (.986,.059,2),(.958,.081,3),(.916,.093,3),(.896,.116,4)]
    wide = max(sqrt(x*x+y*y) for x,y in path)
    n = max(2, int(wide/.172))
    rings += [(rings[-1][0]*(1-i/n),rings[-1][1],len(palette)-1) for i in range(1,n)]
    verts = [chart.at(x*a,y*a,h) for a,h,_ in rings for x,y in points]
    obj = solid(name,chart.host,ORIGIN,verts,connect(len(points),len(rings)),palette[0])
    assign(obj,palette,[0,len(palette)-1]+[k for _,_,k in rings[1:] for _ in points])
    for f in obj.data.polygons:
        if f.material_index==len(palette)-1:
            f.use_smooth = True
    return obj


def island(chart, rx, ry, name, palette=None, count=21):
    path = []
    for j in range(count):
        a = tau*j/count
        w = rng.uniform(.83,1.14)
        path.append((rx*cos(a)*w,ry*sin(a)*w))
    coast(chart,name,path,layers=palette)


def shade(chart, x, y, w, d, height=.117, tint='528e55', angle=0):
    # Soft contact colours painted into the miniature, even on the night side.
    obj = oval('Ground occlusion',chart.host,ORIGIN,(w,d,.011),tint,10,4)
    chart.ob(obj,x,y,height,angle)


def sphere(name,parent,pos,r,c,segments=48,latitudes=32):
    # Watertight polar plugs, with straight quad loops away from the poles.
    profile = []
    for i in range(latitudes+1):
        a = (i/latitudes-.5)*(pi-.009)
        profile.append((r*cos(a),r*sin(a)))
    return turn(name,parent,pos,profile,c,segments,soft=True)


def tree(chart,x,y,size=1.,kind=0,height=.106):
    if kind==0:
        levels = [(.034,-.009),(.034,.071),(.134,.071),(.124,.105),(.077,.218),
                  (.118,.209),(.074,.315),(.092,.31),(.01,.486)]
        obj = turn('Fir',chart.host,ORIGIN,levels,'1a5a55',10,rng.random(),True)
        assign(obj,['7a5145','1a5a55','247669','34865d'],[0,3]+[min(3,j) for j in (0,1,1,1,2,2,3,3) for _ in range(10)])
    elif kind==1:
        obj = turn('Cypress',chart.host,ORIGIN,[(.023,-.01),(.023,.035),(.094,.091),(.096,.184),
            (.077,.279),(.031,.376),(.009,.39)],'277352',10,soft=True)
    else:
        obj = turn('Maple',chart.host,ORIGIN,[(.034,-.01),(.034,.117),(.091,.123),(.139,.158),
            (.155,.237),(.12,.299),(.076,.337),(.017,.353)],'b8754c',12,soft=True)
        c = 'e77242' if kind==2 else 'e7a049' if kind==3 else '45a46c'
        assign(obj,['844237',c],[0,1]+[min(1,i) for i in range(7) for _ in range(12)])
    chart.ob(obj,x,y,height,scale=size)
    # Independent foliage cushions give the silhouettes a hand-pruned
    # shape. Greens cool toward the underside and warm at the crown.
    place = anchor(chart,x,y,height,scale=size)
    if kind in (2,3,4):
        warm = [('bf4b32','e56938','ff9960'),('bd6924','e99430','ffbf53'),
                ('227e59','53a954','97c956')][kind-2]
        for i in range(4):
            a=i*2.399963+.68+size
            r=.091-.012*i
            place(oval('Maple spray',chart.host,(r*cos(a),r*sin(a),.167+.043*i),
                (.094,.083,.095),warm[i//2],10,6))
            place(oval('Sun leaf',chart.host,(1.33*r*cos(a),1.27*r*sin(a),.231+.043*i),
                (.046,.035,.028),warm[2],8,4))
    if kind==0:
        for j in range(5):
            a=j*tau/5+size
            tip=place(oval('Fir bough',chart.host,(.069*cos(a),.069*sin(a),.163+.055*(j%3)),
                    (.057,.057,.073),('246556','27735a','308268')[j%3],8,5))


def grove(chart, points, size=1, height=.106, winter=False):
    for k,(x,y) in enumerate(points):
        scale = rng.uniform(.66,1.31)*size
        tree(chart,x,y,scale,kind=rng.choice([0,0,0,0,1,2,3,4] if not winter else [0,0,1]),height=height)
        if k%3==0 and not winter:
            shade(chart,x+.044*scale,y,.134*scale,.084*scale)


def peak(chart,x,y,size,stone='7791ab',hat=GLACIER,h=.082):
    # Fluted ridges and a wavy snow line. Keep the radial rows intact for
    # sculpt edits and split the surface at the snow boundary only in paint.
    form=[(.34,-.106),(.414,.026),(.371,.108),(.336,.178),(.292,.282),
          (.255,.381),(.221,.444),(.208,.469),(.175,.542),(.128,.639),
          (.079,.712),(.042,.768),(.018,.779)]
    n=28
    phase=rng.random()
    points=[]
    for j,(r,z) in enumerate(form):
        for i in range(n):
            a=tau*i/n
            cut=.163*cos(5*a+phase)+.074*cos(8*a-3*phase)+.037*cos(3*a+.16*j)
            radius=r*(1+cut)
            crest=.035*cos(5*a+phase)+.031*sin(7*a-.9)
            level=z+crest*(max(0,1-abs(j-7)/4))
            points.append((radius*cos(a)-.14*z,radius*sin(a)+.045*sin(z*3),level))
    mountain=solid('Icecap',chart.host,ORIGIN,points,connect(n,len(form)),stone,soft=True)
    assign(mountain,[stone,hat,'c0dfec' if hat in (GLACIER,WHITE) else hat],
           [0,1]+[0 if i<6 else 2 if i==6 else 1 for i in range(len(form)-1) for _ in range(n)])
    yaw=rng.random()*tau
    chart.ob(mountain,x,y,h,yaw,size)
    place=anchor(chart,x,y,h,yaw,size)
    for j in range(5):
        a=j*2.39996+phase
        r=.369-.013*(j%2)
        place(oval('Glacial debris',chart.host,(r*cos(a),r*sin(a),.08),
                (.082,.073,.104+.037*(j%3)),stone,10,6))


def anchor(chart, x, y, h, yaw=0, scale=1):
    """Return a socket for a static group without adding another draw call."""
    def place(obj):
        return chart.ob(obj,x,y,h,yaw,scale)
    return place


def house(chart, x, y, h=.116, size=1., yaw=0, tile=FLAME, plaster='f8c883', grand=False):
    p = anchor(chart,x,y,h,yaw,size)
    root = chart.host
    timber = '704043'
    p(slab('Stucco',root,(0,0,.198),(.548,.382,.417),plaster))
    for level in (.048,.208,.392):
        p(slab('Lintel',root,(0,0,level),(.565,.403,.027),timber))
    for sx in (-1,1):
        p(slab('Corner beam',root,(.259*sx,0,.21),(.041,.414,.433),timber))
        for y in (-.198,.198):
            for z in (.114,.304):
                p(slab('Fenestration',root,(sx*.152,y,z),(.113,.015,.102),NIGHT))
                p(slab('Sunlit sash',root,(sx*.152,y*1.058,z),(.082,.013,.073),LIGHT))
        p(slab('Gable glass',root,(.28*sx,.014,.259),(.023,.117,.127),NIGHT))
        p(slab('Gable light',root,(.291*sx,.014,.259),(.012,.095,.102),LIGHT))
        for direction in (-1,1):
            x0=sx*.152
            for z in (.113,.303):
                p(slab('Window mullion',root,(x0,direction*.224,z),(.008,.008,.078),timber))
                p(slab('Sill',root,(x0,direction*.222,z-.06),(.132,.032,.014),timber))
        if grand:
            p(slab('Window box',root,(sx*.153,-.228,.254),(.149,.05,.043),timber,.004))
            for j in range(4):
                p(oval('Geranium',root,(sx*.153+(j-1.5)*.033,-.241,.281),
                       (.026,.024,.025),('5f8a3e','de6440','eab744','699847')[j],8,5))
    p(slab('Doorway',root,(0,-.2,.111),(.105,.018,.192),BLUE))
    p(slab('Fanlight',root,(0,-.217,.178),(.069,.008,.037),LIGHT))
    p(side('Roof support',root,0,[(-.207,.398),(0,.57),(.207,.398)],.552,timber))
    p(slab('Keystone',root,(0,-.224,.041),(.157,.087,.035),'b88969',.004))
    if grand:
        for j in range(9):
            xg=(j-4)*.052
            shroud = slab('Market awning',root,(xg,-.259,.205),(.052,.136,.028),
                          ENAMEL if j%2 else (FLAME if tile==BLUE else JADE))
            shroud.rotation_euler.x = .284
            p(shroud)
        p(cylinder('Crest',root,(0,-.236,.31),.071,.026,NIGHT,14,True))
        p(cylinder('Seal',root,(0,-.253,.31),.05,.012,GOLD,14,True))
    for s in (-1,1):
        eave = p(slab('Glazed roof',root,(0,s*.123,.482),(.638,.322,.036),tile))
        eave.rotation_euler = (eave.rotation_euler.to_quaternion() @ Quaternion(X,-.665*s)).to_euler()
        p(slab('Eaves',root,(0,s*.245,.38),(.677,.045,.033),tile))
        if grand:
            for k in range(1,6):
                e = k/6
                p(line('Ceramic course',root,(-.319,s*.241*e,.604-.19*e),
                       (.319,s*.241*e,.604-.19*e),.0087,'af492e' if tile==FLAME else '1a5364',8))
            for j in range(7):
                xx = (j-3)*.093
                p(line('Tile rolls',root,(xx,s*.229,.419),(xx,0,.601),.009,'f68b4b' if tile==FLAME else BLUE,7))
    p(line('Ridgecap',root,(-.354,0,.593),(.354,0,.593),.026,tile,9))
    p(slab('Chimney',root,(.185,.126,.559),(.072,.076,.199),timber))
    p(slab('Rain hood',root,(.185,.126,.659),(.097,.094,.028),BONE))
    shade(chart,x+.048*size,y,.386*size,.289*size,h+.001,angle=yaw)


def tower(chart,x,y,scale=1,lighthouse=False):
    point = anchor(chart,x,y,.118,scale=scale)
    root = chart.host
    if lighthouse:
        for j,col in enumerate((INK,ENAMEL,FLAME,ENAMEL,FLAME,ENAMEL)):
            r0 = .183-j*.011
            point(turn('Beacon stripes',root,(0,0,.133*j),[(r0,0),(r0-.011,.133)],col,20,soft=True))
        point(cylinder('Watch deck',root,(0,0,.816),.176,.052,NIGHT,20))
        point(cylinder('Lens',root,(0,0,.906),.102,.158,LIGHT,18))
        for j in range(6):
            a = j*pi/3
            point(cylinder('Guard',root,(.105*cos(a),.105*sin(a),.921),.009,.172,INK,6))
        point(turn('Lamp hood',root,ORIGIN,[(.152,.996),(.15,1.03),(.022,1.127)],FLAME,16))
        point(oval('Finial',root,(0,0,1.14),(.027,.027,.031),GOLD,10,5))
    else:
        point(slab('Bell tower',root,(0,0,.423),(.363,.363,.873),'e2924e'))
        for x1 in (-1,1):
            for y1 in (-1,1):
                point(slab('Corner brace',root,(x1*.17,y1*.17,.462),(.038,.038,.916),'78423c'))
        for h in (.35,.578,.836):
            point(slab('Bell loft',root,(0,0,h),(.41,.413,.042),NIGHT))
        for h in (.155,.44):
            for sx in (-1,1):
                point(slab('Slit',root,(sx*.079,-.19,h),(.066,.018,.114),LIGHT))
        point(cylinder('Clock frame',root,(0,-.207,.708),.136,.063,NIGHT,24,True))
        point(cylinder('Clock face',root,(0,-.242,.708),.114,.014,LIGHT,24,True))
        for xx,z in [(.038,.798),(-.069,.708)]:
            point(line('Hand',root,(0,-.251,.708),(xx,-.251,z),.01,INK))
        point(turn('Verdigris spire',root,ORIGIN,[(.37,.87),(.329,.937),(.163,1.17),
            (.108,1.252),(.029,1.321)],JADE,4,pi/4))
        point(cylinder('Flagstaff',root,(0,0,1.376),.015,.208,GOLD,8))
        point(cross('Pennant',root,0,[(0,1.397),(0,1.484),(.183,1.436)],.017,FLAME))


def bridge(chart,y,x1,x2,width,rise,base=.131,color=FLAME):
    span = x2-x1
    count = max(8, int(span/.094))
    def road(i,d,h=0):
        u = i/count
        return chart.at(x1+u*span,y+d,base+h+rise*sin(pi*u)**1.42)
    for j in range(count):
        start = road(j,0)
        end = road(j+1,0)
        mid = (start+end)/2
        t = (end-start).normalized()
        q = Matrix((t,mid.normalized().cross(t).normalized(),
                    t.cross(mid.normalized().cross(t).normalized()))).transposed().to_quaternion()
        ob = slab('Bridge plank',chart.host,mid,((end-start).length+.003,width,.071),
                  'af643d' if j%2 else 'c37d4d')
        ob.rotation_euler = q.to_euler()
    for s in (-1,1):
        offset = s*width*.45
        for j in range(0,count+1,3):
            line('Handrail post',chart.host,road(j,offset,-.041),road(j,offset,.178),.024,color,7)
            cylinderTop = oval('Lantern',chart.host,road(j,offset,.182),(.026,.026,.028),LIGHT,8,5)
        for z in (.094,.148):
            wire('Red rail',chart.host,[road(i,offset,z) for i in range(count+1)],.014,color)
        for i in (count//4,3*count//4):
            x=x1+i*span/count
            line('Pilings',chart.host,chart.at(x,offset+y,-.067),road(i,offset),.037,NIGHT,9)


def mill(chart, x, y, size=.82):
    root = chart.host
    p = anchor(chart,x,y,.11,scale=size)
    p(turn('Granary',root,ORIGIN,[(.247,0),(.176,.73)],ENAMEL,16,soft=True))
    p(turn('Mill cap',root,ORIGIN,[(.226,.73),(.198,.803),(.036,.949)],FLAME,12))
    p(slab('Ladder door',root,(0,-.215,.126),(.097,.051,.218),NIGHT))
    hub = p(pivot(root,'Pinwheel',(0,-.272,.598)))
    orient = hub.rotation_quaternion.copy()
    motion(hub,[(i*1.25,None,orient @ Quaternion(Y,i*pi/4),None) for i in range(17)],'LINEAR')
    cylinder('Hub cowling',hub,ORIGIN,.06,.103,alloy(GOLD),12,True)
    for k in range(4):
        a = pi/2*k
        ob = cross('Sail',hub,0,[(-.037,.034),(.036,.034),(.089,.485),(-.037,.473)],.022,BONE,.003)
        ob.rotation_euler = (Quaternion(Y,a) @ Quaternion(X,pi/2)).to_euler()
        line('Spar',hub,ORIGIN,(.506*sin(a),0,.506*cos(a)),.014,NIGHT)


def garden(chart):
    # Red high bridge and the tea room sit on the banks of the familiar cut.
    coast(chart,'West quay',[(-1.49,-.623),(-1.048,-1.031),(-.34,-1.107),
          (.583,-1.032),(.92,-.74),(.806,-.2),(.97,.57),(.594,.96),
          (.11,1.155),(-.727,1.081),(-1.077,.763),(-1.353,.319)])
    house(chart,-.037,-.222,size=1.31,tile=FLAME,grand=True)
    tower(chart,.223,.471,scale=.817)
    house(chart,-.524,.538,size=.689,yaw=.17,tile=BLUE)
    house(chart,-.772,-.038,size=.694,yaw=-.32,tile=JADE)
    grove(chart,[(-1,-.412),(-.881,-.591),(-.67,-.649),(-.471,-.642),
          (.571,-.562),(.652,-.193),(-.997,.34),(-.846,.26),(-.789,.503),(-.624,.769),
          (.5,.57),(.624,.413),(.484,.344),(-.191,.81),(-.099,.824)])
    p = anchor(chart,-.128,-1.048,.112,scale=1)
    p(slab('West wharf',chart.host,(0,0,0),(1.323,.207,.037),'b7774a'))
    p(cylinder('Crane post',chart.host,(.422,0,.234),.047,.45,INK,12))
    p(line('Crane arm',chart.host,(.44,0,.45),(-.036,-.207,.582),.031,GOLD))
    p(line('Crane hoist',chart.host,(-.036,-.207,.582),(-.036,-.207,.292),.008,INK,6))
    for j,col in enumerate((GOLD,BLUE,FLAME)):
        p(slab('Dispatch package',chart.host,(-.401+j*.165,0,.085),(.134,.137,.143),col))
    p(slab('Incoming box',chart.host,(-.036,-.207,.225),(.14,.129,.15),BLUE))


def lock(chart, x):
    """Two little glowing arches mark the ends of the container run."""
    p = anchor(chart,x,-1.487,-.034)
    root = chart.host
    dark = '214166'
    for depth, width, swatch in [(.145,.321,dark),(.157,.298,alloy(GOLD)),
        (.167,.279,('60f6fd',CRYSTAL,.69)),(.174,.255,('293981',41,.35))]:
        profile = [(-width,0),(-width,.236)]
        for i in range(1,17):
            a = i*pi/16
            profile.append((-width*cos(a),.236+width*sin(a)*.908))
        profile.append((width,0))
        p(side('Gate halo',root,0,profile,depth,swatch))
    for j in range(12):
        a = (j+.5)*pi/12
        key = slab('Ceramic arch stone',root,(0,-.338*cos(a),.236+.307*sin(a)),
                   (.152,.061,.068),'eab677' if j%2 else 'c17c67',.004)
        key.rotation_euler.x = -a
        p(key)
    for k in (-1,1):
        p(slab('Jamb',root,(0,k*.331,.122),(.16,.092,.245),dark,.006))
        p(slab('Lamp plinth',root,(0,k*.357,.215),(.176,.093,.063),alloy(GOLD)))
        p(oval('Lock lamp',root,(0,k*.369,.306),(.048,.051,.076),LIGHT,10,6))
    p(slab('Copper keystone',root,(0,0,.557),(.189,.108,.105),GOLD,.008))
    p(oval('Gate jewel',root,(0,0,.615),(.067,.067,.063),('87f9e2',CRYSTAL,.4),12,6))


def harbors(rock):
    root = pivot(rock,'LanternPost',layer='01 • Lantern Post')
    west = Chart(root,-17,0)
    east = Chart(root,17,0)
    garden(west)
    coast(east,'East quay',[(-.812,-.833),(-.348,-1.098),(.385,-1.038),
          (.928,-.945),(1.254,-.507),(1.453,.162),(.826,.903),(.38,1.148),
          (-.325,1.22),(-.725,.843),(-.884,.32),(-.815,-.261)])
    house(east,.071,-.214,size=1.393,tile=BLUE,grand=True)
    house(east,.726,.272,size=.721,yaw=-.51,tile=FLAME)
    house(east,-.248,.551,size=.613,yaw=.328,tile=JADE)
    mill(east,.122,.609)
    grove(east,[(-.662,.493),(-.637,.107),(-.66,-.316),(-.524,-.438),(-.543,-.627),
                (.443,.751),(.679,.566),(.75,-.348),(.892,-.283),(.826,-.532),
                (.658,-.63),(.974,-.053),(.889,-.149)])
    p = anchor(east,0,-1.066,.106)
    p(slab('Millwright dock',root,ORIGIN,(1.257,.213,.035),'b8784c'))
    p(slab('U1 cover',root,(0,0,.19),(.314,.283,.373),WHITE))
    p(slab('U1 window',root,(0,-.145,.195),(.261,.017,.291),NIGHT))
    p(slab('Gold bed',root,(0,-.154,.151),(.241,.014,.041),GOLD))
    for s in (-1,1):
        for j,col in enumerate((FLAME,AQUA)):
            p(cylinder('Filament',root,(.18*s,0,.092+.159*j),.079,.079,col,10,True))
    c = Chart(root,0,0)
    bridge(c,-.054,-.589,.589,.265,.238)
    bridge(c,.568,-.746,.746,.18,.071,color='553752')
    bridge(c,-1.964,-1.583,1.583,.253,.036,.166,'584051')
    # The two lift spans sit high enough for the little container whale
    # to clear both of them. A short rising stair reaches each abutment.
    for s in (-1,1):
        lock(c,s*2.146)
        chart = Chart(root,s*17,-.1)
        deck = [.144,.217,.309,.362,.369,.369,.362,.31,.248,.195]
        for i,z in enumerate(deck):
            chart.ob(slab('Approach deck',root,ORIGIN,(.181,.109,.079),
                     'b4734b' if i%2 else 'bd8551'),0,-1.031-i*.104,z)
        for side in (-1,1):
            x = .082*side
            wire('Lift rail',root,[chart.at(x,-1.031-i*.104,z+.091)
                 for i,z in enumerate(deck)],.011,JADE)
            for i in (1,3,6,8):
                y = -1.031-i*.104
                line('Guard',root,chart.at(x,y,deck[i]),chart.at(x,y,deck[i]+.109),.013,JADE,7)
                oval('Walk light',root,chart.at(x,y,deck[i]+.109),(.019,.019,.02),LIGHT,8,4)
        for i in (0,9):
            y = -1.031-i*.104
            line('Pier',root,chart.at(0,y,deck[i]),chart.at(0,y,-.01),.048,NIGHT)
    crown = Chart(root,0,23)
    island(crown,2.114,.735,'Autumn ridge')
    for x,y,sz in [(-1.385,.12,.685),(-.442,.072,1.382),(.14,.286,1.689),(.926,.102,1.038)]:
        peak(crown,x,y,sz)
    grove(crown,[(rng.uniform(-1.5,1.5),rng.uniform(-.48,-.223)) for _ in range(19)])
    return root


def beacons(planet):
    # The postage beacons are also navigation marks. Their positions are
    # read from the edited scene, so moving a marker moves the destination.
    stations = [
        ('Lantern Post',0,3,1.05), ('Citrine Sound',61,-29,1.34),
        ('Northlight',92,42,1.73), ('Opal Observatory',159,5,1.53),
        ('The Fir Coast',-122,31,1.28), ('Dawn Atoll',-72,-27,1.31),
        ('South Cape',-164,-59,1.58)]
    layer = '07 • Field stamps'
    # The punch is sampled independently on each pinned destination.
    punch = pivot(planet,'StampPunch',layer=layer)
    motion(punch,[(t,None,None,k) for t,k in [(0,1),(.083,1.09),(.18,1.38),
           (.293,1.17),(.514,.061),(.576,.001)]])
    for index,(title,lon,lat,h) in enumerate(stations):
        u = unit(radians(lon),radians(lat))
        point = pivot(planet,'Stamp'+str(index),u*(R+h),layer)
        point['region'] = title
        q = orientation(u)
        # Flat, embossed golden stars surround glass cores. The pin itself is
        # always normal to the globe, independent of the world's rotation.
        motion(point,[(j*1.25,u*(R+h+.059*sin(j*pi/2)),
                       q @ Quaternion(Z,j*pi/4),None) for j in range(17)],'LINEAR')
        capsule = star('Survey medal',point,ORIGIN,.17,('ffd058',CRYSTAL,.63),.043)
        capsule.rotation_euler.x = pi/2
        ring('Survey ring',point,ORIGIN,.186,.011,('ffec99',CRYSTAL,.64),24,5).rotation_euler.x = pi/2
        for s in (-1,1):
            cylinder('Jewel',point,(0,s*.022,0),.044,.016,('fff9d3',CRYSTAL,.86),10,True)
        for j in range(3):
            oval('Path light',point,(0,0,-.258-j*.089),(.018,.018,.018),('ffc483',CRYSTAL,.39),6,3)


def other_lands(planet):
    root = pivot(planet,'Saffron',layer='02 • Sound and sea')
    lemon = Chart(root,61,-29,7)
    island(lemon,2.031,1.497,'Citrine Sound',[DEEP,'5ad7bf','cb6756','ffc476','e99452'])
    for x,y,z in [(-1.367,.095,.602),(-.753,.471,.796),(-.078,.591,1.015),
                  (.6,.614,1.012),(.968,.287,.476),(1.451,-.048,.641)]:
        peak(lemon,x,y,z,'b5524d','ffce86')
    tower(lemon,-.245,-.365,.793,True)
    house(lemon,.334,-.32,size=.917,tile=JADE)
    for i in range(21):
        x = rng.uniform(-1.46,1.46)
        y = rng.uniform(-.94,-.441)
        tree(lemon,x,y,rng.uniform(.48,1.035),rng.choice((0,2,3)))
    estuary = Chart(root,42,-44,-22)
    island(estuary,1.112,.657,'Lemon Quay')
    house(estuary,-.13,0,size=.699,yaw=.22,tile=FLAME)
    grove(estuary,[(-.603,.008),(-.483,-.094),(-.392,.256),(.462,.167),(.381,-.274),(.278,.204)])
    for a,d in [(33,-22),(38,-14),(41,-12),(55,-6),(61,1),(79,5)]:
        skerry = Chart(root,a,d)
        island(skerry,rng.uniform(.207,.456),rng.uniform(.237,.398),'Barrier reef',count=10)
        tree(skerry,0,0,.83,rng.choice((1,2,3)))

    ice = pivot(planet,'Boreal',layer='03 • Aurora fjords')
    blue = Chart(ice,92,42,14)
    frozen = [OCEAN,'77d5d8','4d84af','9bcbd8','d5f2ed']
    island(blue,2.24,1.816,'Northlight',frozen)
    for x,y,s in [(-1.337,-.048,1.033),(-.747,.495,1.582),(.184,.434,1.968),
                  (.857,.572,1.081),(.067,-.351,.748),(1.47,.269,1.06)]:
        peak(blue,x,y,s,'5794ac',WHITE)
    tower(blue,-.637,-.657,.658,True)
    house(blue,.683,-.71,size=.854,tile=FLAME,plaster=BLUE)
    grove(blue,[(rng.uniform(-1.44,1.44),rng.uniform(-1.191,-.672)) for _ in range(24)],.834,winter=True)
    cap = Chart(ice,9,83)
    island(cap,1.92,1.198,'Polar ice',frozen)
    for i in range(8):
        peak(cap,rng.uniform(-1.361,1.361),rng.uniform(-.491,.491),
             rng.uniform(.467,.949),'7dbbac',GLACIER)
    for a,d in [(62,21),(70,18),(81,15),(125,16),(135,23),(151,52),(155,64),(-138,59),(-112,65),(-94,63)]:
        chart = Chart(ice,a,d)
        island(chart,rng.uniform(.232,.638),rng.uniform(.195,.489),'Ice floe',frozen,count=9)
        peak(chart,0,0,rng.uniform(.284,.516),'80c6cc',WHITE)

    jade = pivot(planet,'Garden',layer='04 • The Observatory')
    opal = Chart(jade,159,5)
    island(opal,2.313,1.791,'Opal Observatory',[DEEP,'5bd3ca','645685','cfac6b','5aa872'])
    p = anchor(opal,0,0,.112)
    p(turn('Observatory',jade,ORIGIN,[(.61,0),(.616,.116),(.483,.167),(.468,.574)],ENAMEL,24,soft=True))
    for j in range(10):
        a = tau*j/10
        p(slab('Astronomer window',jade,(.477*sin(a),-.477*cos(a),.346),(.122,.033,.194),NIGHT,0,a))
        p(slab('Desk light',jade,(.492*sin(a),-.492*cos(a),.346),(.077,.023,.132),LIGHT,0,a))
    p(cylinder('Equatorial mount',jade,(0,0,.587),.506,.056,GOLD,24))
    p(oval('Dome',jade,(0,0,.602),(.487,.487,.432),JADE,22,9))
    p(line('Telescope',jade,(0,-.194,.881),(.341,-.516,1.254),.092,NIGHT,14))
    p(line('Glass',jade,(.335,-.512,1.247),(.377,-.551,1.292),.112,glow(AQUA),14))
    for k in range(8):
        a = k*pi/4
        house(opal,1.246*cos(a),.962*sin(a),size=.692,yaw=a+.5*pi,tile=(FLAME,BLUE,JADE)[k%3])
        for j in range(4):
            phi = a+(j-1.5)*.178
            tree(opal,1.692*cos(phi),1.256*sin(phi),rng.uniform(.737,1.36),rng.choice((0,1,2,3,4)))
    head = Chart(jade,129,-28,-27)
    island(head,1.53,.882,'Beech head')
    mill(head,.166,.071,.985)
    grove(head,[(rng.uniform(-1.151,1.151),rng.uniform(-.499,.523)) for _ in range(16)])
    west = Chart(jade,-169,-21,12)
    island(west,1.061,.734,'Pine strait')
    peak(west,0,.169,1.074)
    grove(west,[(-.576,-.269),(-.346,-.411),(-.808,.046),(.319,-.297),(.461,-.258),(.543,.041)])

    coastland = pivot(planet,'Forest',layer='05 • Fir Coast')
    fir = Chart(coastland,-122,31,19)
    island(fir,2.437,1.533,'The Fir Coast')
    for x in (-1.696,-.757,.24,1.176,1.826):
        peak(fir,x,.294,rng.uniform(.885,1.535))
    for x,y in [(-.831,-.521),(.085,-.678),(1.145,-.411)]:
        house(fir,x,y,size=.848,yaw=.08,tile=FLAME)
    grove(fir,[(rng.uniform(-1.784,1.784),rng.uniform(.01,.74)) for _ in range(27)])
    bluff = Chart(coastland,-91,16,-32)
    island(bluff,1.914,1.075,'Timber island')
    tower(bluff,.316,.146,.704)
    grove(bluff,[(rng.uniform(-1.294,1.29),rng.uniform(-.759,.725)) for _ in range(21)])
    passage = Chart(coastland,-57,29,14)
    island(passage,1.369,.937,'Copper Kettle')
    mill(passage,-.349,.065,.751)
    peak(passage,.496,.121,.866)
    grove(passage,[(rng.uniform(-.956,.726),rng.uniform(-.499,.411)) for _ in range(10)])

    coral = pivot(planet,'Reef',layer='06 • The Southern Cape')
    atoll = Chart(coral,-72,-27,24)
    island(atoll,1.773,1.282,'Dawn Atoll')
    tower(atoll,.072,0,.952,True)
    for j in range(4):
        a = j*pi/2-.58
        house(atoll,.979*cos(a),.654*sin(a),size=.641,yaw=a+pi/2,tile=(FLAME,JADE)[j%2])
    grove(atoll,[(rng.uniform(-1.162,1.162),rng.uniform(-.751,.914)) for _ in range(17)],.786)
    for a,d in [(-46,-37),(-42,-31),(-55,-8),(-76,-48),(-57,-49),(-52,-55),
                (-115,-19),(-108,-11),(-99,-7),(-128,-5),(-139,-11),(-94,-39)]:
        shore = Chart(coral,a,d)
        island(shore,rng.uniform(.281,.821),rng.uniform(.269,.614),'Diving reef',count=12)
        tree(shore,.063,.021,.887,2)
        tree(shore,-.063,-.072,.657,4)
    south = Chart(coral,-164,-59,-13)
    island(south,2.727,1.296,'South Cape',frozen)
    for i in range(5):
        peak(south,(i-2)*.84,.227,rng.uniform(1.,1.737),'6386a4')
    tower(south,-.684,-.461,.811,True)
    house(south,.145,-.517,size=.693,tile=FLAME)
    grove(south,[(rng.uniform(-1.493,1.793),rng.uniform(-.819,-.358)) for _ in range(15)],.75,winter=True)


def breeze(planet):
    sky = pivot(planet,'Clouds',layer='08 • Trade winds')
    swivel(sky,Z,20,1)
    # Patchy banks leave space over the seven navigation marks.
    for lon,lat in [(-103,-59),(-14,-57),(26,-34),(37,32),(-30,42),
                    (106,-8),(-70,3),(70,57),(139,28),(176,44),(142,-46),
                    (-127,16),(-156,-41),(-43,-2),(13,60),(83,-23)]:
        front = Chart(sky,lon,lat,rng.uniform(-26,26))
        h = rng.uniform(.712,1.085)
        for i in range(4):
            w = rng.uniform(.145,.269) * (.8 if i in (0,3) else 1.23)
            c = oval('Cloud',sky,ORIGIN,(w*1.39,w*.824,w*.682),('fbebd7',CLOUD,.31),18,11)
            front.ob(c,(i-1.5)*.276,rng.uniform(-.087,.086),h+(i%2)*.052)
    ripples = pivot(planet,'Salt',layer='08 • Trade winds')
    for k in range(162):
        chart = Chart(ripples,rng.uniform(-180,180),rng.uniform(-75,75),rng.uniform(-40,30))
        w = rng.uniform(.08,.24)
        chart.ob(oval('Ripple',ripples,ORIGIN,(w,.012,.008),('92f5e8',SEA,.162),8,4),0,0,.006)


def celestial():
    cosmos = pivot(None,'Constellations',layer='09 • Constellations')
    sphere('Velvet sky',cosmos,ORIGIN,75,('101537',SKY,0),32,18)
    for i in range(421):
        n = unit(rng.random()*tau,rng.uniform(-1.545,1.545))
        pos = n*rng.uniform(42.,62.)
        r = rng.uniform(.044,.183)
        col = rng.choice(('ffe6b5','f8edd8','f2f7ff','a0d5ef','8fbffd'))
        if i%6:
            capsule = turn('Starlight',cosmos,pos,[(.17*r,-.31*r),(r,0),(.17*r,.31*r)],
                           (col,STARS,rng.random()),5,soft=True)
        else:
            outline=[(r*(1.7 if j%2==0 else .365)*cos(j*pi/4),
                      r*(2.18 if j%2==0 else .365)*sin(j*pi/4)) for j in range(8)]
            capsule = cut('Light burst',cosmos,pos,outline,.035,(col,STARS,.846))
        capsule.rotation_euler = orientation(n).to_euler()
    planets = pivot(None,'Neighbors',layer='09 • Constellations')
    for x,y,z,r,col,ringed in [(16,22,4.8,2.87,'e4905d',True),
                               (-18,-19,12,3.136,'8e88c5',False),
                               (-8,27,-19,2.35,'5edacc',False)]:
        sphere('Companion',planets,(x,y,z),r,col,32,20)
        if ringed:
            for rr,th,band in [(1.454,.051,'fec785'),(1.612,.074,'9e6571'),(1.842,.022,'fed9ac')]:
                bandMesh = ring('Dust belt',planets,(x,y,z),r*rr,r*th,band,72,7)
                bandMesh.rotation_euler = (.316,.58,0)
        else:
            for j in range(12):
                n = unit(rng.random()*tau,rng.uniform(-1.31,1.361))
                pos = Vector((x,y,z))+n*r*.986
                mark = oval('Crater',planets,pos,(.47,.49,.097),'5d5991' if z>0 else '39a5b8',10,5)
                mark.rotation_euler = orientation(n).to_euler()
    companion = pivot(None,'Spark',layer='09 • Constellations')
    swivel(companion,(.348,.593,.873),20,1)
    chart = Chart(companion,37,12,-16)
    ob = anchor(chart,0,0,3.022)
    ob(slab('Weather satellite',companion,ORIGIN,(.261,.292,.325),GOLD,.027))
    ob(cylinder('Navigation lamp',companion,(0,0,.172),.053,.065,LIGHT,12))
    for s in (-1,1):
        ob(slab('Camera surround',companion,(0,.148*s,.008),(.203,.029,.201),INK,.008))
        ob(cylinder('Survey lens rim',companion,(0,.173*s,.008),.076,.042,alloy(BONE),16,True))
        ob(cylinder('Deep field',companion,(0,.197*s,.008),.056,.023,JADE,16,True))
        ob(oval('Sensor',companion,(0,.214*s,.008),(.041,.023,.041),glow(AQUA),10,6))
    for z in (-.133,.126):
        ob(slab('Foil tape',companion,(0,0,z),(.273,.29,.027),alloy('c6813d')))
    ob(line('Antenna',companion,(.075,0,.11),(.184,0,.356),.011,NIGHT))
    ob(oval('Tip lamp',companion,(.184,0,.357),(.026,.026,.026),glow(FLAME),8,5))
    for s in (-1,1):
        ob(line('Solar arm',companion,(0,0,0),(.631*s,0,0),.029,alloy('ccd8da')))
        ob(slab('Array frame',companion,(s*.452,0,0),(.514,.041,.272),ENAMEL,.012))
        for i in range(4):
            for j in (-1,1):
                ob(slab('Cell',companion,(s*(.274+i*.119),0,j*.061),(.107,.05,.106),'3659b9'))


def orbit():
    scene = begin('Seven ports • the night flight',20)
    scene['publisher'] = 'orbit'
    globe = pivot(None,'Planet',layer='00 • The tide')
    globe['span'] = R
    sphere('Water',globe,ORIGIN,R,(OCEAN,SEA,0),174,102)
    little_port(harbors(globe))
    other_lands(globe)
    beacons(globe)
    breeze(globe)
    celestial()
    studio(scene,6.5)
    camera(scene,(3.893,-16,3.929),(0,0,.045),16.41)
    note('Survey chart',"""FOUR DIGITS OF BLUE   /   A spherical chart of Lantern Post
The seven enamel pins are radially anchored travel destinations. Move any
one along its local frame to adjust its location. Keep the Region property
on the pivot. The cloud bank and Spark have a separate orbit from ground.

The sky, marker cores and pin lamps use a custom shader in the viewer.
The scene collections group the continents by the nearest port.
""")
    return scene


def little_port(root):
    water = Chart(root,0,0)
    ferry = pivot(root,'PennyWhale')
    # A continuous fluked silhouette small enough to pass under the arches.
    rings = [(-.3,.013,.019,.036),(-.255,.019,.022,.018),(-.192,.044,.036,.014),
             (-.125,.083,.065,.009),(-.035,.103,.091,.001),(.105,.111,.096,0),
             (.167,.096,.088,.018),(.211,.063,.059,.021),(.222,.011,.021,.028)]
    points = [(x,r*cos(j*tau/14),z+h*sin(j*tau/14)) for x,r,h,z in rings for j in range(14)]
    shell = solid('Porcelain whale',ferry,ORIGIN,points,connect(14,len(rings)),'308fea',soft=True)
    assign(shell,['308fea','d5effb'],[0,0]+[int(j>=8 and j<13 and i>2) for i in range(len(rings)-1) for j in range(14)])
    for sign in (-1,1):
        fin = oval('Tail fluke',ferry,(-.309,sign*.042,.059),(.061,.026,.021),'2480ca',10,5)
        fin.rotation_euler = (0,.34,sign*2.49)
        oval('Eye',ferry,(.131,.106*sign,.033),(.017,.009,.018),INK,10,5)
        oval('Reflector',ferry,(.139,.113*sign,.039),(.006,.004,.006),WHITE,8,4)
        oval('Flipper',ferry,(-.031,.105*sign,.003),(.046,.038,.023),'2359ac',10,5)
    for i,j,x,c in [(0,0,-.087,'1b5580'),(1,0,0,FLAME),(2,0,.084,'2a7caa'),(0,1,-.044,GOLD),(1,1,.043,BLUE)]:
        slab('Cargo',ferry,(x,0,.114+j*.064),(.08,.127,.062),c,.004)
        for s in (-1,1):
            slab('Binding',ferry,(x+s*.023,0,.114+j*.064),(.007,.132,.064),ENAMEL)
    poses=[]
    for i in range(49):
        t=i/48
        a=tau*t
        # A return loop around the two little delivery piers.
        x=1.736*sin(a-.31)
        y=-1.488-.12*cos(a)
        heading = atan2(.12*sin(a),1.736*cos(a-.31))
        p = water.at(x,y,.016+.01*cos(8*a))
        q = orientation(p,heading)
        poses.append((20*t,p,q,.889))
    motion(ferry,poses)
    tram = pivot(root,'Firefly')
    slab('Tiny roadster',tram,(0,0,.039),(.159,.081,.044),FLAME,.007)
    slab('Pilot',tram,(0,0,.072),(.074,.066,.033),NIGHT,.008)
    slab('Roof',tram,(0,0,.091),(.076,.072,.014),FLAME,.004)
    for s in (-1,1):
        for d in (-1,1):
            cylinder('Tiny wheel',tram,(s*.044,d*.045,.019),.022,.015,INK,10,True)
        oval('Headlight',tram,(.081,.026*s,.041),(.009,.01,.011),LIGHT,8,4)
    positions=[]
    for i in range(65):
        a=tau*i/64
        x=1.389*sin(a)
        road=.165+.036*max(0,cos(pi*x/3.166))**1.42
        p=water.at(x,-1.964+.039*cos(a),road+.035)
        heading=atan2(-.039*sin(a),1.389*cos(a))
        positions.append((20*i/64,p,orientation(p,heading),None))
    motion(tram,positions)
