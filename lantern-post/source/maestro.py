"""Composer's concert coat, gesture and portrait. Local front is -Y.

The coat is cut on the bias around each elbow. Its two-tone windowpane
check is carried in the same vertex paint as the village, including the
back, so it follows each gesture without a texture or an extra pass.
"""
from silhouette import *

skin='ffcd98'
linen='fff7e8'
coal='171728'
oxford='17141f'
chestnut='80411e'
umber_hair='4a2317'
cocoa='6a351e'
walnut='815134'
flap='92623f'
stitch='57301f'


def cross_sections(rows,n=16,e=.86):
    # Each row gives height, left/right and front/back radii, and centre Y.
    return np.asarray([[(w*corner(cos(a),e),y+d*corner(sin(a),e),z)
                        for a in np.arange(n)*tau/n] for z,w,d,y in rows])


def cut(rows,n=12):
    """Sweep a cuff, sleeve or trouser over sections perpendicular to its axis."""
    rows=np.asarray(rows)
    axis=unit(np.gradient(rows[:,:3],axis=0))
    horizontal=unit(np.cross(axis,(0,1,0)))
    depth=np.cross(horizontal,axis)
    return np.asarray([[p[:3]+p[3]*cos(a)*u+p[4]*sin(a)*v for a in np.arange(n)*tau/n]
                       for p,u,v in zip(rows,depth,horizontal)])


def limit(cage,stations,cycle=False):
    """Cubic B-spline limit of the hand-set loops, with a periodic side seam."""
    rows=len(cage)
    x=np.asarray(stations)*(rows if cycle else rows-1)
    i=np.floor(x).astype(int)
    t=x-i
    u=1-t
    weights=np.column_stack((u**3,4-6*t*t+3*t**3,4-6*u*u+3*u**3,t**3))/6
    indices=i[:,None]+np.arange(-1,3)
    if cycle:indices%=rows
    else:indices=np.clip(indices,0,rows-1)
    return np.einsum('ik,ikjf->ijf',weights,cage[indices])


def finished(panel,color,finish,kind):
    """Close a panel with quads and keep a single editable loop per seam."""
    rows,n,_=panel.shape
    faces=list(stock.strips(rows,n,True))
    for end in (0,rows-1):
        pole=rows*n+int(end>0)
        for start in range(0,n,2):
            quad=[end*n+(start+k)%n for k in range(3)]+[pole]
            faces.append(quad if end else quad[::-1])
    pts=np.vstack((panel.reshape(-1,3),panel[0].mean(0),panel[-1].mean(0)))
    geom(pts,faces,color,finish,kind=kind)
    return panel


def smallwork(cage,color,finish=PLAIN,spokes=12):
    # Sample the fine trim at one level. The principal face and the six
    # locks across the forehead retain live, two-level subdivision cages.
    fine=limit(np.asarray(cage),np.linspace(0,1,len(cage)*2))
    fine=limit(fine.swapaxes(0,1),np.arange(spokes)/spokes,True).swapaxes(0,1)
    return finished(fine,color,finish,'Fitted trim')


def sew(panel,pattern,width,dye=stitch):
    """Local pattern coordinates run along and around a bent strip of cloth."""
    rows,n,_=panel.shape
    pts=[]
    for u,v,w in pattern:
        i=min(rows-1,max(0,round(u*(rows-1))))
        j=round(v*n)%n
        p=panel[i,j]
        p=p+unit(p-panel[i].mean(axis=0))*.00087
        pts.append((*p,w))
    path(pts,width,dye,k=6,smooth=2)


def tweed(cage,around,down,dye=walnut):
    """A closed garment panel. Narrow warp and weft highlights bound each check."""
    def thread(n):
        return (np.arange(n)[:,None]+[0,.18,.82]).ravel()/n
    # Space the woven rows by arc length through the elbow and the knee.
    u=np.linspace(0,1,112)
    section=limit(cage,u)
    travelled=np.linalg.norm(np.diff(section,axis=0),axis=2).mean(axis=1)
    length=np.r_[0,np.cumsum(travelled)]
    station=np.interp(np.r_[thread(down),1.],length/length[-1],u)
    panel=limit(limit(cage,station).swapaxes(0,1),thread(around),True).swapaxes(0,1)
    rows,n,_=panel.shape
    i,j=np.indices((rows,n))
    light=np.where((i%3==0)|(j%3==0),.081,0)+.027*((i//3+j//3)%2)
    shade=np.asarray(pigment(dye))
    colors=(1+light.ravel()[:,None])*shade
    return finished(panel,np.vstack((colors,shade,shade)),BROCADE,'Tweed')


def tailor(surface):
    """Place facial lines and tailored seams on the curved front of the mesh."""
    from mathutils.bvhtree import BVHTree
    n,m,_=surface.shape
    faces=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j)
           for i in range(n-1) for j in range(m)]
    tree=BVHTree.FromPolygons(surface.reshape(-1,3).tolist(),faces)
    def point(x,z,rise=0):
        hit=tree.ray_cast((x,-.7,z),(0,1,0))[0]
        if hit is None:raise ValueError(('Maestro outside the contour',x,z))
        return (x,hit.y-rise,z)
    return point


def pinstripe(on,rows,c,w,lift=.001):
    path([(*on(x,z,lift),f) for x,z,f in rows],w,c,k=6,smooth=3)


def facing(on,rows,hue,height,steps=4):
    """A pressed fabric panel defined by left/right edges on the jacket."""
    pts=[]
    for z,l,r in rows:
        pts.append([on(x,z,height) for x in np.linspace(l,r,steps+1)])
    if rows[0][1]>rows[0][2]:pts=[row[::-1] for row in pts]
    grid(pts,hue,BROCADE)


def dinner_jacket():
    coat=cross_sections([
        (.039,.169,.115,.029),(.047,.214,.145,.023),
        (.078,.223,.153,.022),(.126,.202,.146,.013),
        (.164,.173,.131,.009),(.223,.165,.121,.004),
        (.27,.17,.127,.004),(.361,.197,.144,.006),
        (.421,.225,.132,.006),(.445,.224,.123,.009),
        (.472,.193,.107,.013),(.483,.093,.084,.01),
        (.492,.072,.064,.01)],16,.81)
    fabric=tweed(coat,28,14)
    jacket=tailor(fabric)
    sew(fabric,[(t,.25,1) for t in np.arange(0,.98,.065)],.0018)
    for s in (-1,1):
        sew(fabric,[(.08,.25+.122*s,.18),(.21,.25+.11*s,.82),(.37,.25+.098*s,.83),
                    (.59,.25+.11*s,.62),(.78,.25+.13*s,.13)],.0021)
    # Tailoring, welt pockets and overlapping lapels.
    facing(jacket,[(.2,-.004,.004),(.252,-.027,.027),(.308,-.054,.054),
                   (.373,-.079,.079),(.422,-.094,.094),(.456,-.081,.081),
                   (.474,-.061,.061)],linen,.005,10)
    pinstripe(jacket,[(0,.219,.4),(0,.323,.9),(0,.389,1)],'b69577',.0019,.008)
    for z in (.271,.306,.342):ball(jacket(.009,z,.008),.0052,'564037',k=8)
    for s in (-1,1):
        facing(jacket,[(z,l*s,r*s) for z,l,r in [
            (.18,.002,.007),(.248,.017,.052),(.292,.04,.082),
            (.351,.062,.115),(.397,.079,.14),(.407,.083,.116),
            (.413,.084,.126),(.428,.088,.144),(.455,.083,.115),
            (.469,.074,.089)]],flap,.009)
        pinstripe(jacket,[(x*s,z,r) for x,z,r in [
            (.002,.183,.4),(.064,.268,1),(.106,.335,.9),(.139,.397,.95),
            (.116,.407,1),(.142,.428,1),(.087,.469,.24)]],stitch,.0036,.011)
        pinstripe(jacket,[(x*s,z,r) for x,z,r in [
            (.002,.183,.56),(.031,.281,.91),(.073,.369,.9),(.089,.433,1),(.076,.468,.16)]],
            '653a28',.0034,.012)
        # Pearl-white wings fold over the top of the checked cloth.
        facing(jacket,[(z,l*s,r*s) for z,l,r in [
            (.359,.056,.058),(.404,.03,.084),(.444,.001,.09),
            (.472,.045,.079)]],linen,.016)
        pinstripe(jacket,[(.088*s,.162,.2),(.117*s,.164,.88),(.159*s,.172,1)],stitch,.0031,.003)
        for z in (.167,.18):
            pinstripe(jacket,[(.088*s,z,.21),(.119*s,z+.003,1),(.155*s,z+.011,.6)],'ac7551',.0022,.004)
    pinstripe(jacket,[(.091,.318,.1),(.136,.321,.89),(.162,.329,.6)],stitch,.0035,.002)
    pinstripe(jacket,[(-.002,.194,1),(-.01,.164,1),(.019,.11,.94),(.066,.063,.2)],stitch,.0038,.003)
    ball(jacket(.012,.18,.009),(.015,.008,.015),oxford,k=12)
    for s in (-1,1):
        ball(jacket(.012+s*.004,.182,.016),.0022,'cb8c52',k=8)
    # A standing collar, neck, and a silk bow with separately rolled edges.
    profile(O,[(.42,.074,.067,0,-.008),(.465,.078,.074,0,-.005),
               (.526,.074,.077,0,-.011),(.61,.079,.084,0,-.015)],skin,BLUSH,k=18)
    profile(O,[(.425,.084,.072,0,-.011),(.454,.093,.084,0,-.006),
               (.492,.093,.091,0,-.008),(.506,.085,.084,0,-.008),
               (.507,.081,.082,0,-.008)],linen,k=18)
    with group((0,-.149,.407)):
        for s in (-1,1):
            lock([(.007*s,.0,0,.013,.017),(.023*s,.002,0,.023,.019),
                  (.062*s,.005,.004,.039,.026),(.072*s,.013,.006,.041,.025),
                  (.076*s,.016,.006,.024,.012)],coal,(0,0,1),finish=VELVET)
            path([(.016*s,-.012,0),(.039*s,-.018,.006),(.065*s,-.009,.022,.1)],.0028,'4c4250',smooth=3)
        upright([(-.024,.012,.012,0,-.009),(-.017,.022,.021,0,-.012),
                 (.014,.022,.021,0,-.012),(.024,.012,.012,0,-.011)],oxford,8,e=.66,finish=VELVET)


def patent_leather(s):
    # Double welt, stacked heel, toe cap and three separate pairs of eyelets.
    with group((.45*s,-.16,-.23),s*9):
        def sole(z,w,d,cy,col):
            rim=cross_sections([(z,.061*w,.124*d,cy),(z+.003,.069*w,.13*d,cy),
                                (z+.012,.069*w,.13*d,cy),(z+.015,.065*w,.127*d,cy)],24,.7)
            finished(rim,col,PLAIN,'Sole')
        sole(-.06,.99,1,-.025,'14111b')
        sole(-.068,.94,.362,.052,'17141e')
        sole(-.05,1.01,.99,-.025,'382429')
        # Heel, arch and gently squared toe. Low stations keep the upper
        # continuous with the flat top of the welt along its entire length.
        sections=[]
        for y,w,h in [(.093,.029,.026),(.081,.053,.057),(.045,.068,.069),
                      (.008,.068,.071),(-.029,.065,.065),(-.058,.062,.049),
                      (-.084,.063,.032),(-.11,.063,.021),(-.137,.051,.014),
                      (-.149,.029,.006),(-.15,.015,-.01)]:
            sections.append([(w*corner(cos(a),.8),y,-.041+(.041+h)*(.5+.5*corner(sin(a),.8)))
                             for a in np.arange(12)*tau/12])
        upper=smallwork(sections,oxford,VELVET,20)
        front=tailor(upper[:,:,[0,2,1]]*(1,-1,1))
        def top(x,y,w=.001):
            return (x,y,-front(x,y,w)[1])
        path([top(x,-.107+.008*(x/.052)**2) for x in np.linspace(-.052,.052,11)],
             .0017,'47383f',k=6,smooth=2)
        for i in range(3):
            y=-.084+.017*i
            path([top(x,y-.003*(1-(x/.03)**2),.002) for x in np.linspace(-.03,.03,7)],
                 .0031,'524249',k=7,smooth=2)
        path([(*top(x,-.131-.005*i),w) for i,(x,w) in enumerate(
            [(-.029,.05),(-.016,.85),(-.004,.075)])],.0048,'876858',k=6,smooth=3)


def breeches(s):
    rows=[(.056,.023,.069,.081,.069),(.133,.007,.085,.096,.082),
          (.235,-.046,.102,.093,.088),(.318,-.108,.087,.086,.082),
          (.388,-.167,.051,.088,.086),(.412,-.192,.025,.086,.084),
          (.423,-.191,-.012,.078,.075),(.428,-.172,-.053,.067,.068),
          (.437,-.155,-.083,.072,.074),(.446,-.149,-.136,.068,.064),
          (.449,-.155,-.163,.064,.065),(.449,-.154,-.174,.067,.065),
          (.45,-.154,-.177,.067,.064)]
    leg=tweed(cut([(x*s,y,z,w,h) for x,y,z,w,h in rows]),12,13,'744729')
    sew(leg,[(u,.5-.25*s,.84) for u in np.linspace(.31,.99,21)],.0024)
    sew(leg,[(u,.5+v*s,w) for u,v,w in [
        (.59,-.17,.08),(.63,-.105,1),(.65,-.05,.25)]],.0029)
    sew(leg,[(u,.5+v*s,w) for u,v,w in [
        (.74,-.09,.16),(.72,.006,.89),(.695,.08,.12)]],.0024)
    sew(leg,[(.962,u,1.) for u in np.linspace(0,1,19)],.0016)
    patent_leather(s)


def portrait():
    # One continuous face. Close stations across the bridge of the nose
    # define the brow, tip, philtrum and chin without a separate nose piece.
    # Each row is (height, width, depth, offset, nasal projection).
    bone=[
        (-.181,.021,.023,-.092,.0),(-.176,.052,.061,-.067,.0),
        (-.156,.074,.091,-.046,.0),(-.124,.098,.11,-.028,.0),
        (-.107,.11,.119,-.023,.002),(-.087,.12,.129,-.016,.003),
        (-.074,.126,.133,-.013,.012),(-.066,.13,.135,-.012,.046),
        (-.053,.135,.136,-.011,.054),(-.032,.142,.139,-.008,.03),
        (-.006,.146,.144,-.003,.016),(.011,.148,.149,-.001,.006),
        (.028,.151,.154,0,.003),(.058,.153,.155,.002,.0),
        (.105,.148,.151,.004,.0),(.145,.128,.128,.006,.0),
        (.177,.081,.087,.007,.0),(.185,.034,.048,.008,.0)]
    rows=[]
    shades=[]
    for z,w,d,y,nose in bone:
        half=[]
        for t in (0,.096,.218,.408,.616,.812,.947,1):
            tip=nose*(1. if t==0 else .46 if t<.10 else 0)
            cheek=.006*exp(-((t-.57)/.294)**2-((z+.039)/.044)**2)
            half.append((w*t,y-d*sqrt(1-t**2.45)-tip-cheek,z))
        ring=half+[(w*cos(a),y+d*sin(a)*1.07,z) for a in np.arange(1,10)*pi/10]
        ring.extend([(-x,y,z) for x,y,z in half[:0:-1]])
        rows.append(ring)
        for x,y,_ in ring:
            rose=exp(-((abs(x)-.092)/.044)**2-((z+.052)/.032)**2) if y<-.056 else 0
            shades.append(np.asarray(pigment(skin))-(0,27*rose,15*rose))
    quilt(rows,np.vstack([*shades,pigment(skin),pigment(skin)]),BLUSH)
    smooth=limit(np.asarray(rows),np.linspace(0,1,130))
    front=tailor(limit(smooth.swapaxes(0,1),np.arange(192)/192,True).swapaxes(0,1))
    for s in (-1,1):
        with group((.144*s,-.011,-.009),(0,14*s,s*25)):
            upright([(-.052,.012,.013,-.004*s,0),(-.036,.027,.019,.005*s,.001),
                     (-.008,.036,.022,.008*s,.0),(.026,.028,.02,.01*s,.0),
                     (.039,.016,.011,.003*s,0)],skin,8,finish=BLUSH)
            path([(.008*s,-.016,-.023,.1),(.019*s,-.02,-.008,.98),
                  (.021*s,-.019,.012),(.008*s,-.018,.02,.25)],.0051,'c67750',smooth=3)
        # A relaxed closed lid and sharply focused, hand-shaped brow.
        pinstripe(front,[(x*s,z,w) for x,z,w in [
            (.023,-.008,.13),(.041,-.014,.84),(.063,-.019,1.07),
            (.082,-.016,.88),(.098,-.006,.36),(.105,-.005,.11)]],'311c1c',.0056,.0024)
        pinstripe(front,[(x*s,z,w) for x,z,w in [
            (.032,-.004,.12),(.066,-.01,.84),(.09,-.003,.11)]],'d68c5b',.0025,.0009)
        pinstripe(front,[(x*s,z,w) for x,z,w in [
            (.009,.033,.17),(.019,.022,.82),(.034,.019,1.13),
            (.065,.029,.91),(.093,.036,.72),(.119,.029,.09)]],
            '401f16',.0087,.003)
        pinstripe(front,[(.012*s,-.069,.18),(.022*s,-.067,.87),(.028*s,-.062,.1)],
                  'a75536',.0029,.0016)
    pinstripe(front,[(-.042,-.106,.12),(-.027,-.099,.87),(-.012,-.098,1),
              (0,-.101,1),(.014,-.098,.89),(.03,-.097,.8),(.042,-.101,.18)],
              '612c25',.0045,.0021)
    pinstripe(front,[(-.019,-.117,.1),(-.001,-.114,.93),(.018,-.116,.15)],
              'b76642',.0034,.0019)


def comb(sections,shade,normal=(1,0,0)):
    rows=np.asarray(sections)
    tangent=unit(np.gradient(rows[:,:3],axis=0))
    side=unit(np.cross(tangent,normal))
    edge=np.cross(side,tangent)
    return smallwork([[p[:3]+u*p[3]*cos(a)+v*p[4]*sin(a) for a in np.arange(8)*tau/8]
                      for p,u,v in zip(rows,edge,side)],shade,VELVET)


def coiffure():
    # Offset part with swept locks over an asymmetric, closed hairline.
    # The half-ring at the back drops to the nape behind the ears.
    rows=[]
    for z,w,d,drop in [(.104,.073,.104,.154),(.077,.147,.148,.145),(.062,.169,.177,.129),
                       (.092,.183,.194,.081),(.138,.168,.173,.044),(.194,.13,.122,.013),
                       (.221,.069,.074,0),(.227,.026,.027,0)]:
        row=[]
        for a in np.arange(16)*tau/16:
            back=(sin(a)+1)/2
            row.append((w*cos(a)*(1-.074*back),.007+d*sin(a)*(1-.154*back**3),z-drop*back**.71))
        rows.append(row)
    smallwork(rows,cocoa,VELVET,26)
    # Fan the short layers diagonally around the crown. The last point of
    # each one kicks out at a slightly different height behind the ears.
    for i,(azimuth,fall) in enumerate(((-63,.086),(-41,.113),(-14,.139),
                                      (12,.126),(39,.11),(63,.095))):
        with group(O,azimuth):
            side=1 if azimuth<0 else -1
            comb([(-.026*side,.022,.185,.028,.017),
                  (-.01*side,.099+.012*(i%2),.166,.055,.036),
                  (-.009*side,.157+.013*(i%2),.115,.063,.043),
                  (.007*side,.175+.005*(i%2),.052,.063,.043),
                  (.023*side,.165,-.023,.058,.037),
                  (.011*side,.154,-fall+.027,.04,.027),
                  (-.015*side,.174,-fall,.003,.004)],
                 ('733919','783a1c','693218')[i%3])
    for side in (-1,1):
        comb([(.092*side,-.014,.149,.035,.041),(.159*side,-.011,.104,.049,.044),
              (.172*side,-.042,.047,.029,.047),(.147*side,-.055,.005,.02,.032),
              (.139*side,-.056,-.03,.002,.003)],umber_hair)
        comb([(.059*side,-.027,.179,.046,.044),(.143*side,-.026,.141,.058,.056),
              (.176*side,.014,.103,.047,.044),(.19*side,.065,.058,.04,.032),
              (.204*side,.115,.016,.021,.018),(.198*side,.136,-.019,.002,.003)],
              chestnut,(0,1,0))
    # Wide, ribbon-shaped sections taper independently at each point.
    forelocks=[
        (chestnut,[(.049,-.06,.165,.042,.049),(.044,-.079,.199,.043,.049),
          (-.019,-.09,.208,.059,.064),(-.114,-.079,.165,.048,.071),
          (-.175,-.042,.096,.033,.053),(-.207,.004,.068,.008,.005)]),
        (cocoa,[(.029,-.078,.132,.035,.036),(.051,-.121,.126,.035,.045),
          (-.004,-.156,.091,.033,.044),(-.101,-.135,.067,.037,.036),
          (-.175,-.109,.039,.036,.032),(-.187,-.062,-.008,.019,.016),
          (-.175,-.028,-.056,.002,.003)]),
        ('95532a',[(.038,-.096,.193,.024,.037),(.052,-.153,.16,.045,.049),
          (.013,-.185,.122,.057,.055),(-.06,-.166,.108,.056,.058),
          (-.139,-.144,.092,.039,.049),(-.195,-.101,.064,.024,.031),
          (-.217,-.053,.019,.003,.003)]),
        (chestnut,[(.024,-.069,.167,.031,.035),(.071,-.069,.18,.042,.047),
          (.125,-.068,.159,.05,.055),(.174,-.052,.106,.042,.05),
          (.197,-.023,.088,.02,.021),(.222,-.004,.101,.002,.002)]),
        ('8b4825',[(.04,-.113,.18,.012,.011),(.048,-.154,.136,.04,.03),
          (.088,-.166,.102,.042,.046),(.145,-.138,.084,.034,.045),
          (.184,-.077,.073,.019,.026),(.209,-.038,.08,.003,.003)]),
        (cocoa,[(.04,-.119,.135,.017,.024),(.056,-.176,.086,.023,.028),
          (.104,-.156,.066,.03,.038),(.158,-.129,.057,.023,.033),
          (.196,-.082,.034,.014,.017),(.211,-.046,.004,.002,.003)])]
    for shade,sections in forelocks:
        lock(sections,shade,(0,0,1),finish=VELVET)
    path([(.015,-.213,.148,.06),(-.016,-.227,.125,.71),(-.056,-.219,.112,.95),
          (-.112,-.193,.103,.64),(-.166,-.144,.079,.06)],.0031,'b67138',smooth=3)
    path([(.068,-.184,.146,.08),(.094,-.195,.114,.74),(.141,-.176,.094,.61),
          (.167,-.141,.084,.05)],.0028,'b47440',smooth=3)


def fingertip(rows,radius):
    """Round the nail end of an articulated digit with a short turned cap."""
    tip=vec(rows[-1][:3])
    direction=unit(tip-vec(rows[-2][:3]))
    r=radius*rows[-1][3]
    path([*rows,(*(tip+.68*r*direction),.69*rows[-1][3]),
          (*(tip+.92*r*direction),.18*rows[-1][3])],radius,skin,BLUSH,k=7,smooth=3)


def baton_hand():
    upright([(-.019,.028,.028,.002,.003),(.018,.044,.032,.001,.005),
             (.042,.059,.032,-.004,.007),(.077,.059,.036,-.003,.008),
             (.117,.047,.031,.003,.004),(.133,.025,.017,.009,.003)],skin,10,.81,BLUSH)
    # The walnut grip lies across the crease of the hand. Knuckles and
    # thumb curl around it in opposite directions.
    axis=unit(vec((.545,-.196,1.)))
    base=vec((-.027,-.026,.018))
    along=lambda length:base+axis*length
    rod(along(-.009),along(.141),.012,'39222a',k=10,end=.008)
    ball(along(-.009),.013,'c38941',METAL,k=10)
    rod(along(.125),along(.149),.011,'e9b35a',METAL,k=10,end=.009)
    rod(along(.148),along(.466),.0074,'ffe8b7',k=10,end=.0036)
    ball(along(.466),.0045,linen,k=8)
    for i in range(4):
        x=-.048+.011*i
        z=.049+i*.026
        y=-.017-i*.004
        fingertip([(x+.009,.006,z-.013,.9),(x-.004,y,z,.985),
                   (x+.001,y-.018,z+.009,1.),(x+.019,y-.025,z+.002,.96),
                   (x+.029,y-.022,z-.012,.82),(x+.032,y-.016,z-.018,.65)],
                  .0145+i*.00065)
    fingertip([(.022,.002,.026,1.6),(.035,-.018,.051,1.5),(.043,-.03,.08,1.14),
               (.032,-.052,.098,.985),(.027,-.05,.119,.88)],.017)


def open_hand():
    upright([(-.016,.033,.028,0,.0),(.018,.036,.029,-.002,0),
             (.049,.053,.027,-.008,-.001),(.082,.061,.027,-.009,.002),
             (.102,.051,.021,-.003,.001),(.11,.038,.014,.001,.0)],skin,10,.78,BLUSH)
    # Four distinct arcs, from the high index finger to the curled little
    # finger. The thumb is foreshortened against the back of this hand.
    fingertip([(.024,.001,.07,1.45),(.035,-.002,.112,1.14),(.038,-.002,.155,1),
               (.027,-.013,.186,.93),(.019,-.028,.204,.78)],.0149)
    fingertip([(.004,.003,.073,1.38),(.004,-.004,.114,1.16),(-.021,-.009,.155,1.02),
               (-.059,-.015,.181,.88),(-.079,-.029,.19,.78)],.0156)
    fingertip([(-.024,.003,.063,1.37),(-.038,-.003,.099,1.18),(-.065,-.012,.119,.99),
               (-.09,-.023,.124,.89),(-.111,-.039,.126,.75)],.0158)
    fingertip([(-.029,.002,.049,1.49),(-.055,.002,.064,1.25),(-.086,-.009,.069,1.04),
               (-.107,-.021,.066,.84),(-.119,-.035,.064,.68)],.0145)
    fingertip([(.017,.008,.023,1.62),(.04,.011,.049,1.29),(.043,.023,.078,1.05),
               (.032,.039,.09,.85),(.004,.045,.098,.67)],.0176)


def gesture(s):
    if s<0:
        centre=vec((-.331,-.188,.092))
        direction=unit(vec((-.46,-.59,.78)))
        elbow=[(-.103,-.017,-.043,.071,.075),(-.166,-.026,-.069,.073,.072),
               (-.211,-.055,-.077,.072,.072),(-.237,-.084,-.062,.066,.071),
               (-.248,-.102,-.032,.057,.064)]
    else:
        centre=vec((.318,-.159,.137))
        direction=unit(vec((.181,-.505,.9)))
        elbow=[(.128,-.021,-.028,.072,.071),(.194,-.033,-.047,.07,.067),
               (.24,-.051,-.039,.071,.072),(.268,-.068,-.023,.062,.069),
               (.287,-.093,.011,.071,.064)]
    rows=[(-.032*s,.009,.014,.049,.047),(.0,.0,.01,.08,.078),
          (.047*s,-.004,-.007,.079,.081),*elbow]
    for t,w in [(-.113,.075),(-.083,.065),(-.064,.064),(-.05,.068),(-.047,.068)]:
        rows.append((*list(centre+direction*t),w,w*.976))
    sleeve=tweed(cut(rows),12,12)
    for offset in (0,.054):
        sew(sleeve,[(u+offset,.5+v*s,w) for u,v,w in [
            (.49,-.16,.12),(.522,-.092,.93),(.55,.002,.18)]],.0023,'5f321f')
    sew(sleeve,[(.171,v,1.) for v in np.linspace(0,1,19)],.0016)
    with group(centre,frame(direction)):
        profile(O,[(-.061,.056),(-.055,.062),(-.05,.059),(-.006,.052),(.003,.049)],linen,k=16)
        profile(O,[(-.055,.067),(-.05,.068),(-.046,.066)],stitch,k=16)
        for i in (0,1):
            z=-.026-.045*i
            color=oxford if i==0 else '442b23'
            with group((0,0,z),s*36):
                ball((0,-.053-.011*i,0),(.009,.004,.009),color,k=9)
                ball((-.002,-.057-.011*i,.002),.0025,'dda955',METAL,k=7)
    with group(centre,(11,-22,-4) if s<0 else (7,5,2)):
        if s<0:baton_hand()
        else:open_hand()


def conductor():
    with joint('Composer • allegro',O,anim=['rider',2.94],tag='Composer'):
        for s in (-1,1):breeches(s)
        # Widen the gesture about the waist while retaining the saddle fit.
        with group((0,0,-.009),0,1.12):
            dinner_jacket()
            with joint('Composer • count in',(0,-.017,.703),anim=['jumbo','maestro']):
                with group(O,(5,-3,-4)):
                    portrait()
                    coiffure()
            for s in (-1,1):
                with joint('Composer • cue',(.171*s,0,.389),anim=['jumbo','conduct',s]):
                    gesture(s)
