"""The sockets, forehead, teeth and lip controls. Each eye turns on its own pivot."""
from .workroom import *
from . import palette as P

def eye(parent,skin,s):
    # A rounded teardrop socket. The eye travels with the cheek and the lid
    # closes from above. A second hinge lifts the brow during the surprise.
    base=control(('Right' if s==1 else 'Left')+' eye socket',parent,(s*.967,-2.421,1.095),(0,0,s*.18))
    lid=control('Blink',base)
    def plane(t):
        u=t*s
        top=min(.866,.402+.507*u+.245*sqrt(max(0,1-u*u)))
        return -.858*sqrt(max(0,1-u*u))+.118*u,top*sqrt(max(0,1-u*u))+.118*u
    def dome(name,r,rise,color):
        rows=[]
        n=32
        for u in [.158,.403,.635,.8,.925,.998,1.021,1.028,.981,.954]:
            row=[]
            for j in range(n):
                a=tau*j/n
                x=cos(a)
                lo,hi=plane(x)
                v=hi if j<=n//2 else lo
                y=-rise-.367*sqrt(max(0,1-u**2))
                row.append((x*u*r*.934,y,v*u*r))
            rows.append(row)
        return loft(lid,name,rows,color,2,flip=True)
    dome('Lower lid • sea blue',1.127,.044,P.hudson)
    dome('Kohl ring',1.062,.141,P.ink)
    dome('Ivory',.971,.221,P.white)
    iris=control('Iris aim',lid,(-.224*s,-.567,-.084))
    # The iris is a nest of concentric convex surfaces, giving real parallax.
    for name,x,y,z,w,h,d,tone in [
        ('Iris rim',0,0,0,.502,.553,.106,P.ink),
        ('Vermilion',0,-.044,0,.476,.527,.112,P.orange),
        ('Amber',0,-.069,-.035,.45,.489,.103,P.honey),
        ('Lemon',0,-.081,-.144,.417,.368,.102,P.lemon)]:
        egg(iris,name,(x,y,z),(w,d,h),tone,n=28,rows=16)
    pupil=control('Dilate',iris,(-.057*s,-.163,.024))
    egg(pupil,'Pupil',(0,0,0),(.305,.121,.379),P.black,n=28,rows=16)
    egg(pupil,'Window',(-.087,-.111,.146),(.086,.033,.092),P.spark,n=18,rows=10)
    egg(pupil,'Spark',(.096,-.104,-.131),(.042,.023,.042),P.light,n=14,rows=8)
    closed=control('Closed lid',base,(0,-.172,-.013))
    stroke(closed,'Squint',[(-.819,-.223,-.112,.054),(-.64,-.323,-.138,.79),
            (-.194,-.412,.037,1.),(.164,-.428,.083,1.07),(.672,-.35,-.018,.847),(.849,-.243,-.123,.033)],.085,P.lapis)
    closed.scale=(.001,)*3
    # A stiff, pointed brow ridge folds down at the bridge of the nose.
    brow=control('Glare',base,(0,-.334,.555))
    rows=[]
    for x,y,z,w,h in [
            (-.916,-.092,-.562,.036,.034),(-.857,-.126,-.546,.124,.098),
            (-.696,-.158,-.443,.226,.201),(-.307,-.188,-.157,.29,.299),
            (.162,-.09,.192,.303,.361),(.547,.045,.376,.293,.377),
            (.875,.179,.469,.231,.27),(1.15,.281,.497,.113,.143),
            (1.434,.402,.374,.02,.027)]:
        rows.append([(s*x,y+w*cos(s*tau*i/12),z+h*sin(s*tau*i/12)) for i in range(12)])
    loft(brow,'Brow • lower ridge',rows,P.ink)
    stroke(brow,'Brow • blue crest',[(s*x,y,z,r) for x,y,z,r in [
       (-.713,-.326,-.332,.136),(-.008,-.431,.198,.884),
       (.544,-.203,.487,1.316),(.959,.013,.538,.911),(1.319,.225,.441,.056)]],.125,P.lapis)
    stroke(brow,'Brow • light catch',[(s*.061,-.431,.323,.057),(s*.466,-.23,.59,.81),
            (s*.813,-.042,.692,.029)],.029,P.cove)
    stroke(brow,'Expression accent',[(s*.842,.126,.943,.075),(s*1.112,.259,.954,.942),(s*1.368,.493,.754,.023)],.041,P.hudson)
    return base,lid,iris,pupil,brow,closed

def mouth(parent):
    root=control('Gasp',parent,(0,-2.242,-.917))
    # Slotted frown. Recede at the corners to meet the narrow jaw.
    def edge(a):
        t=cos(a)
        top=sin(a)>=0
        u=sqrt(max(.000001,1-t*t))
        h=-.712+.068*t
        upper=-.712+1.314*u+.261*u*u+.069*t
        lower=-.712-.062*u+.081*u*u+.094*u**3+.069*t
        return 1.38*t,upper if top else lower
    n=40
    ring=[]
    for j in range(n):
        a=tau*j/n
        x,z=edge(a)
        ring.append([x,z])
    def face_y(x,z):return -.443+.298*(x/1.39)**2-.115*z
    rows=[]
    for r,d in [(.066,-.064),(.387,-.04),(.717,.001),(.898,.126),(.969,.262),(1.019,.285),
                 (1.077,.263),(1.143,.107),(1.177,-.092),(1.153,-.413)]:
        rows.append([(x*r,face_y(x*r,z*r)-d,z*r) for x,z in ring])
    faces=webbing(n,len(rows),True,True)
    faces.append(tuple(range(n)))
    ids=[0]*3*n+[1]*n+[2]*2*n+[3]*n+[4]*2*n+[0]
    mesh(root,'Mouth • inner bowl and lip',[p for row in rows for p in row],faces,
         [P.mouth,P.gum,P.ink,P.lapis,P.hudson],ids,2)
    throat=control('Tongue',root,(-.09,-.466,-.399))
    egg(throat,'Tongue • left',(-.231,.008,.074),(.459,.108,.218),P.rose,(0,-.2,-.126),20,12)
    egg(throat,'Tongue • right',(.321,.008,.062),(.437,.108,.243),P.rose,(0,.073,.059),20,12)
    stroke(throat,'Tongue • crease',[(-.021,-.112,-.039,.059),(.023,-.117,.077,1.),
          (.094,-.099,.244,.069)],.019,P.cherry)
    stroke(throat,'Tongue • shine',[(.263,-.081,.23,.057),(.406,-.083,.224,.836),(.593,-.07,.184,.023)],.027,P.petal)
    def tooth(name,x,z,w,h,side,power,tilt):
        rows=[]
        # cap, chamfer, broad root and pointed incisor
        for t,k in [(1,.077),(.916,.266 if power==1 else .642),(.712,.517 if power==1 else .872),(.33,.871 if power==1 else .976),(.11,.986),(.0,.971),(-.177,.865),(-.27,.246)]:
            row=[]
            for j in range(12):
                a=tau*j/12
                fx=lambda q:(abs(q)**power)*(1 if q>0 else -1)
                row.append((k*w*fx(cos(a))+.039*t*t*tilt,k*w*.584*fx(sin(a))+.225*max(0,.27-t),-side*h*t))
            rows.append(row)
        return loft(root,name,rows,P.cream,2,at=(x,face_y(x,z)-.058,z),rot=(0,tilt,.195*x),flip=side<0)
    for j,x in enumerate([-1.076,-.819,-.507,-.17,.17,.507,.819,1.076]):
        _,z=edge(np.arccos(x/1.38))
        if j in (0,7):continue
        fang=j in (1,6)
        tooth('Fang' if fang else 'Upper tooth',x,z-.014,.136 if abs(x)>1 else .176,
            .641 if fang else .332+.038*cos(.74*j),1,1 if fang or abs(x)>1 else .49,.713*x)
    for s in [-1,1]:
        for j,x in enumerate([1.066,.819]):
            _,z=edge(-np.arccos(s*x/1.38))
            tooth('Lower tooth',s*x,z+.037,.129 if j else .119,.212 if j else .311,-1,.681,-s*.19)
    return root,throat

def neck(parent):
    # The gold and blue pendant is the command key for the fleet.
    ring=control('Hawser',parent,(0,0,-2.29))
    for i in range(2):
        pts=[]
        for j in range(24):
            a=tau*j/24;h=sin(a)
            pts.append((1.833*cos(a),1.746*h-.193,-.126*i+.269*h))
        stroke(ring,'Collar',pts,.132 if not i else .156,P.bronze if i else P.gold,True)
    badge=control('Compose • brass seal',ring,(0,-2.436,-.574))
    egg(badge,'Seal • backing',origin,(.854,.187,.839),P.bronze,n=24,rows=14)
    loop(badge,'Seal • coin edge',(0,-.131,0),.718,.093,P.gold,n=16)
    egg(badge,'Seal • enamel',(0,-.141,0),(.703,.102,.703),P.lagoon,n=26,rows=12)
    for j in range(3):
        z=.201-j*.192
        path=[(-.442,z+.034),(-.413,z+.086),(-.052,z+.237),(.052,z+.237),(.413,z+.086),
              (.442,z+.034),(.431,z-.054),(.042,z-.244),(-.042,z-.244),(-.431,z-.054)]
        contour=[[ (x*r,-.252-.029*j+h,z+(v-z)*r) for x,v in path] for r,h in [
            (.93,.029),(1.,.008),(1.,-.029),(.93,-.047)]]
        # This crest runs towards -Y, opposite the mantle's axial loft.
        loft(badge,'Stack • layer '+str(j+1),contour,[P.light,P.stream,P.white][j],sub=1,flip=True)
        stroke(badge,'Between layers',[(-.432,-.356,z+.011,.081),(-.334,-.357,z-.044,.924),
                 (0,-.36,z-.191,1.),(.332,-.357,z-.041,.947),(.431,-.355,z+.011,.09)],.032,P.pool,res=3)
    for i in range(8):
        a=tau*i/8+pi/8
        egg(badge,'Rivet',(.711*cos(a),-.22,.711*sin(a)),.046,P.cream,n=8,rows=4)
    for d in [-1,1]:
        loop(badge,'Clasp',(d*.376,.128,.714),.137,.061,P.gold,1.214,(.33,d*.623,-.328*d))
    return badge
