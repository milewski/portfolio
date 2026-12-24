"""Moby Dock. The flukes grow out of the same cross sections as the back.
Every target has the same topology and matches the body at the last two rows.
"""
from mascots import *

sea='219de6'
deep='1269bc'
milk='d5f5fa'
night='112c51'
K=64
# x, centre, half beam, half depth, height of the pale bib, exponent
def fair_sections(steps):
    # Natural cubic through the beam and draught stations. Their spacings
    # are independent from the tightly clustered stations at the smile.
    keys=np.array([
        (-1.396,.540,.588,.530,.952),(-1.177,.46,.737,.686,.922),
        (-.859,.401,.865,.768,.898),(-.34,.37,.999,.804,.887),
        (.147,.38,1.078,.835,.912),(.514,.405,1.115,.827,.952),
        (.775,.471,1.115,.867,.97),(.993,.561,1.095,.925,.957),
        (1.226,.651,1.035,.948,.966),(1.436,.713,.937,.935,.977),
        (1.682,.745,.782,.866,.986),(1.956,.729,.551,.739,.994),
        (2.107,.691,.381,.610,1),(2.217,.618,.208,.391,1),
        (2.256,.576,.103,.213,1),(2.269,.562,.001,.001,1)
    ])
    times=np.r_[0,np.cumsum(np.linalg.norm(np.diff(keys,axis=0),axis=1))]
    h=np.diff(times)
    M=np.eye(len(keys));rhs=np.zeros_like(keys)
    for j in range(1,len(keys)-1):
        a,b=h[j-1:j+1]
        M[j,j-1:j+2]=[a,2*(a+b),b]
        rhs[j]=6*((keys[j+1]-keys[j])/b-(keys[j]-keys[j-1])/a)
    z=np.linalg.solve(M,rhs)
    run=np.linspace(0,times[-1],steps)
    run=np.sort(np.r_[run,np.interp([1.312,1.347,1.368,1.394,1.406,1.419,1.432,1.446,1.461,1.476,1.497],keys[:,0],times)])
    j=np.minimum(np.searchsorted(times[1:],run),len(h)-1)
    b=((run-times[j])/h[j])[:,None];a=1-b
    points=a*keys[j]+b*keys[j+1]+(h[j]**2/6)[:,None]*((a**3-a)*z[j]+(b**3-b)*z[j+1])
    marks=spline([(-1.396,.013),(-1.177,-.172),(-.859,-.223),(-.34,-.223),(.147,-.173),
        (.514,-.139),(.775,-.066),(.998,.058),(1.192,.215),(1.326,.458),(1.391,.644),
        (1.438,.698),(1.497,.657),(1.711,.539),(1.947,.488),(2.082,.493),
        (2.204,.528),(2.256,.558),(2.269,.562)],13)
    return np.insert(points,4,np.interp(points[:,0],marks[:,0],marks[:,1]),axis=1)
HULL=fair_sections(121)
MOUTH=int(np.argmax(HULL[:,4]))

def power(x,p):return np.sign(x)*abs(x)**p

def skin_point(x,z,side,pad=.0):
    h,r,v,_,ex=[np.interp(x,HULL[:,0],HULL[:,q]) for q in range(1,6)]
    y=r*max(.0,1-abs((z-h)/v)**(2/ex))**(ex/2)
    return vec((x,side*(y+pad),z))

def skin_rows(alarmed=False):
    a=[]
    for x,h,r,v,edge,ex in HULL:
        if alarmed and 1.15<x<2.22:
            edge=min(edge,np.interp(x,[1.15,1.334,1.65,1.961,2.22],[.23,.265,.316,.401,.549]))
        dep=np.arcsin(power(np.clip((edge-h)/v,-.999,.999),1/ex))
        q=np.r_[np.linspace(dep,pi-dep,43)[:-1],np.linspace(pi-dep,tau+dep,23)[:-1]]
        a.append(np.stack([np.full(K,x),r*power(np.cos(q),ex),h+v*power(np.sin(q),ex)],1))
    return vec(a)

def tail_rows(form='rest'):
    # At the dock the tail rises. At speed it unrolls backwards, dips, then
    # presents the underside as it recovers. Section twists are in degrees.
    # Tail stock centres, radii, raised angle and twist about the vertebrae.
    states={
      'rest':([(-1.673,.626,.414,.384,21,4),(-1.904,.763,.287,.243,38,13),
               (-2.071,.956,.222,.158,64,36),(-2.148,1.144,.204,.122,85,56)],84,65,-.032),
      'lift':([(-1.658,.668,.409,.381,29,5),(-1.851,.873,.294,.241,56,17),
               (-2.024,1.104,.218,.156,74,37),(-2.104,1.283,.211,.119,89,56)],89,66,-.025),
      'reach':([(-1.699,.579,.417,.378,10,3),(-1.951,.622,.29,.245,11,11),
                (-2.197,.683,.215,.151,18,23),(-2.384,.744,.186,.118,21,31)],17,33,-.024),
      'kick':([(-1.691,.491,.419,.385,-7,2),(-1.951,.399,.293,.242,-20,5),
               (-2.172,.276,.218,.155,-32,7),(-2.33,.166,.189,.116,-31,9)],-23,12,.0),
      'curl':([(-1.689,.519,.404,.381,-2,4),(-1.953,.542,.288,.247,15,15),
               (-2.167,.673,.198,.157,42,28),(-2.259,.844,.191,.113,61,41)],59,43,.025)
    }
    neck,a,b,skew=states[form]
    # The first ring is shared with the thorax. Match its angular distribution.
    x,h,r,v,edge,ex=HULL[0]
    cut=np.arcsin(power((edge-h)/v,1/ex))
    first=np.r_[np.linspace(cut,pi-cut,43)[:-1],np.linspace(pi-cut,tau+cut,23)[:-1]]
    # The high point on the upper surface stays at index 21 throughout.
    final=np.linspace(pi*.5-21*tau/K,pi*2.5-21*tau/K,K,endpoint=False)
    stock=spline([(x,h,r,v,0,0),(-1.478,.569,.537,.482,8,0),(-1.544,.583,.493,.443,10,1),*neck],4)
    rows=[]
    for j,(px,pz,w,d,pitch,twist) in enumerate(stock):
        t=min(1,j/13);q=(1-t)*first+t*final
        e=ex+(1-ex)*t;u=power(np.cos(q),e);v=power(np.sin(q),e)
        t,beta=radians(pitch),radians(twist)
        lat=vec((-sin(t)*sin(beta),cos(beta),-cos(t)*sin(beta)))
        high=vec((sin(t)*cos(beta),sin(beta),cos(t)*cos(beta)))
        rows.append(vec((px,0,pz))+(w*u)[:,None]*lat+(d*v)[:,None]*high)
    base=vec((px,0,pz)); u,v=np.cos(final),np.sin(final)
    # Last ring narrows to a softly rolled edge. Two scalloped lobes and one
    # centre notch, with no separate shells cutting into one another.
    shapes=[(0,.193,.118,0,0,0),(.088,.262,.132,.016,.005,.018),
            (.18,.425,.143,.063,.023,.034),(.277,.656,.135,.125,.041,.062),
            (.324,.829,.126,.239,.048,.074),(.364,.917,.097,.328,.059,.077),
            (.396,.95,.065,.438,.071,.084),(.419,.95,.001,.495,.081,.093)]
    for j,(run,w,d,scoop,bow,lip) in enumerate(spline(shapes,4)[1:]):
        s=min(1,(j+1)/18)
        t=radians(pitch+(a-pitch)*s);beta=radians(twist+(b-twist)*s)
        lat=vec((-sin(t)*sin(beta),cos(beta),-cos(t)*sin(beta)))
        high=vec((sin(t)*cos(beta),sin(beta),cos(t)*cos(beta)))
        tangent=vec((-cos(t),0,sin(t)))
        tip=run+scoop*(1-(1-abs(u)**.83)**1.55)-lip*abs(u)**12+skew*u*s
        curl=bow*(1-2.2*u*u)+d*v*(.82+.52*abs(u))
        rows.append(base+tip[:,None]*tangent+(w*u)[:,None]*lat+curl[:,None]*high)
    return vec(rows[::-1])

def body_normals(points):
    # Evaluate longitudinal derivatives at a fixed angle. The two sides of
    # the mouth seam slide through several polar samples in one short span.
    x,h,r,v,edge,ex=(q[:,None] for q in HULL.T)
    dh,dr,dv,de=(np.gradient(q[:,0],x[:,0])[:,None] for q in [h,r,v,ex])
    u=points[:,:,1]/r;w=(points[:,:,2]-h)/v
    tangent=np.stack([np.ones_like(u),dr*u+r*u*de*np.log(abs(u)+1e-12)/ex,
                      dh+dv*w+v*w*de*np.log(abs(w)+1e-12)/ex],axis=2)
    around=np.roll(points,-1,axis=1)-np.roll(points,1,axis=1)
    return unit(np.cross(around,tangent))

def normals(a):
    return unit(np.cross(np.roll(a,-1,axis=1)-np.roll(a,1,axis=1),np.gradient(a,axis=0)))

def skin():
    body=skin_rows()
    def loft(state):
        tail=tail_rows(state)
        v=np.concatenate([tail[:-1],body[:2]])
        n=normals(v)[:-1]
        return np.stack([v[:-1],n]).astype('<f4')
    base=loft('rest')
    with joint('Moby • flukes',anim=['stroke']) as idx:
        targets=['lift','reach','kick','curl']
        nodes[idx]['targets']=targets
        grid(base[0],sea,close=True,n=base[1].reshape(-1,3))
        delta=np.stack([loft(s)-base for s in targets])
        assert np.isfinite(delta).all() and np.max(abs(delta[:,:,-1]))<.00003
        (OUT/'control').mkdir(exist_ok=True)
        np.save(OUT/'control'/'tail.npy',delta)
    # A shared tangent between the chin and blue half. The mouth sits precisely
    # on the colour line so it also reads as one smile when viewed head-on.
    # Move the blue/white boundary with the mouth. This avoids leaving a
    # white wedge over either corner when the resting smile drops.
    with joint('Moby • lower lip',anim=['gaspWhale']) as lip:
        nodes[lip].update(targets=['Startled'],morphFile='chin.npy')
        def enamel(rows):
            pieces[lip].clear()
            n=body_normals(rows);n[0]=base[1,-1]
            for lo,hi,c in [(0,42,sea),(42,64,milk)]:
                index=np.arange(lo,hi+1)%K
                grid(rows[:,index],c,n=n[:,index].reshape(-1,3))
            return np.stack([np.vstack([entry[k] for entry in pieces[lip]]) for k in (0,1)])
        alarmed=enamel(skin_rows(True))
        rest=enamel(body)
        np.save(OUT/'control'/'chin.npy',(alarmed-rest)[None])
    start=MOUTH
    front=body[start:,0].copy();front[:,1]+=.007
    front[-1,0]+=.006;front[-1,1]=0
    pts=np.vstack((front[:-1]*[1,-1,1],front[::-1]))
    with joint('Moby • smile',anim=['smileWhale']):
        path([(*p,.733+.45*abs(2*i/(len(pts)-1)-1)) for i,p in enumerate(pts)],.019,night,k=12)
        for s in [-1,1]:
            x,h,_,_,edge,_=HULL[MOUTH]
            ball(skin_point(x,edge,s,.007),.025,night,k=12)
    with joint('Moby • alarm',anim=['concern']):
        for s in [-1,1]:
            path([(*skin_point(1.074+.418*t,1.213+.196*t+.046*sin(pi*t),s,.024),
                .155+.936*sin(pi*t)**.726) for t in np.linspace(.01,.99,21)],.032,night,k=12)
    for s in [-1,1]:
        # Contour lines on the throat turn beneath the surface.
        for j in range(3):
            x=1.717+j*.16
            path([(*skin_point(x-.22*t,.446-.496*t,s,.004),.13+.81*sin(t*pi)) for t in np.linspace(0,1,17)],.009,'85c5dd',k=8)

def surprise():
    # Drape a second mouth shape over the existing arc. Every row closes
    # on the centreline of the snout at its own height, including the tongue.
    with joint('Moby • gasp',anim=['gaspWhale']) as idx:
        nodes[idx].update(targets=['Startled'],morphFile='gasp.npy')
        def line(t,v,amount):
            x0=2.269+(1.334-2.269)*t*t
            z=np.interp(x0,HULL[:,0],HULL[:,4])
            taper=max(0,1-abs(t)**4)**.657
            # A tall, round centre and two drawn-down corners distinguish
            # the alarmed expression from the resting smile in profile.
            raised=.651+.092*cos(t*pi)-.229*abs(t)**6
            z+=(raised-z+v*(.306+.144*t*t)*taper-.071)*amount
            u=HULL[:,1]+HULL[:,3]-z
            d=z-HULL[:,1]+HULL[:,3]
            cap=np.minimum(u,d)
            j=np.where(cap>0)[0][-1]
            nose=HULL[-1,0]
            if j+1<len(cap):nose=HULL[j,0]+(HULL[j+1,0]-HULL[j,0])*cap[j]/(cap[j]-cap[j+1])
            x=nose+(1.334-nose)*t*t
            p=skin_point(x,z,-1 if t<0 else 1,0)
            if abs(t)<.0001:p[1]=0
            return p+vec([1-abs(t),t,0])*(.043 if amount>.08 else -.012)
        def pose(amount):
            pieces[idx].clear()
            def band(a,b,c):
                grid([[line(t,v,amount) for t in np.linspace(-1,1,65)] for v in np.linspace(a,b,5)],c)
            for lo,hi,col in [(-1,-.857,night),(-.857,-.473,'ef696f'),(-.473,-.329,'ce3e5c'),
                     (-.329,.339,'642140'),(.339,.846,'381831'),(.846,1,night)]:
                band(lo,hi,col)
            return np.stack([np.vstack([entry[k] for entry in pieces[idx]]) for k in (0,1)])
        opened=pose(1)
        closed=pose(.055)
        np.save(OUT/'control'/'gasp.npy',(opened-closed)[None])

def face():
    for s in [-1,1]:
        # Each pupil sits on a pivot through the centre of the white, so a
        # quick look toward the crane travels over a sphere, not a flat card.
        with joint('Moby • eyelid',skin_point(1.287,1.032,s,-.042),25 if s<0 else 155,anim=['whaleBlink']):
            with group(O,(-18,0,0)):
                ball(O,(.24,.112,.258),night,k=34)
                ball((0,-.012,.002),(.225,.112,.24),'fffdf5',k=36)
                with joint('Moby • gaze',(0,-.006,0),anim=['watch',s]):
                    ball((0,-.112,0),(.129,.045,.145),'103057',k=30)
                    ball((.003,-.124,.007),(.119,.044,.135),'0c1936',k=26)
                    ball((-.034,-.157,.076),(.043,.014,.044),'fffef5',INK,k=16)
                    ball((.057,-.154,-.048),(.017,.008,.016),'91d7f8',INK,k=12)
        with joint('Moby • happy blink',anim=['whaleLid',s]):
            path([(*skin_point(1.093+.374*t,1.012+.078*sin(pi*t),s,.008),.347+.653*sin(t*pi)) for t in np.linspace(0,1,18)],.024,night,k=10)
        # Fine painted hatching on the cheeks. Follow the actual skin.
        for j in range(3):
            x=1.064+j*.067
            path([(*skin_point(x+.043*t,.686+.069*t+.012*(j%2),s,.006),.42+.58*sin(t*pi)) for t in np.linspace(0,1,8)],.012,'ee9a96',k=9)
        for i,(x,z,r) in enumerate([(-1.159,.643,.048),(-1.003,.741,.031),(-.972,.596,.026),(-.814,.671,.057),(-.685,.591,.026),(-.711,.796,.021)]):
            ball(skin_point(x,z,s,-.003),(r,.021,.86*r),'6ec8ef',r=(-16 if s<0 else 16,0,-23 if s<0 else 23),k=14)
        with joint('Moby • flipper',(.381,s*.974,.495),anim=['swimFin',s]):
            blade([(.151,-s*.069,.039,.049,.024),(.044,.039*s,.008,.15,.095),
                   (-.117,.147*s,-.061,.188,.119),(-.359,.254*s,-.126,.192,.111),
                   (-.607,.321*s,-.16,.145,.077),(-.802,.342*s,-.15,.081,.048),
                   (-.871,.348*s,-.123,.031,.022),(-.891,.348*s,-.109,.003,.003)],'147dc9',(0,s,0))
    # The blowhole is set into the crown, clear of the load.
    with group((1.389,0,1.638),(0,.4,0)):
        ball(O,(.103,.072,.021),'175ca7',k=22)
        ball((.006,0,.009),(.067,.039,.019),night,k=16)
    # The pale core connects the first drops to the blowhole for a brief
    # exhale. It tapers off before the arcs break up and fall away.
    with joint('Moby • exhale',(1.389,0,1.653),anim=['exhale']):
        for i in [-1,0,1]:
            lead=.168+i*.235
            path([(.0,.0,.0,.622),(.036,.013*i,.316,.74),(.086,.052*i,.621,1),
                  (lead*.636,.113*i,.814,.9),(lead,.154*i,.963-.088*abs(i),.681),
                  (lead*1.39,.194*i,1.022-.143*abs(i),.285)],.047,'91dcee' if i else 'ecfaff',k=10,smooth=5)
    for i in range(18):
        with joint('Moby • spray',(1.392,0,1.662),anim=['blow',i]):
            ball(O,(.037,.037,.054),'b7edfc',FOAM,k=12)
            ball((-.004,-.021,.016),(.016,.016,.024),white,FOAM,k=8)

def load():
    # Nothing permanently rides on the deck except the harbour pilot. The
    # saddle follows the animal's back and has six corner-lock sockets.
    with joint('Moby • freight saddle'):
        box((-.316,0,1.241),(2.433,.917,.282),'185688',.082)
        box((-.316,0,1.404),(2.452,.951,.092),'135881',.03)
        for s in [-1,1]:
            box((-.317,s*.462,1.372),(2.456,.046,.077),'398abd',.012)
            for j in range(3):
                x=-.526+j*.574
                box((x,s*.43,1.433),(.501,.068,.031),ink,.005)
                for k in [-1,1]:
                    box((x+k*.251,s*.456,1.417),(.047,.055,.055),'edb351',.006,mode=METAL)
            for i in range(3):
                box((-1.423+i*.182,s*.477,1.321),(.124,.026,.078),brass,.006,mode=METAL)
        # The raised signal box is fixed to the saddle, clear of the flukes.
        box((-1.218,0,1.563),(.616,.819,.236),'175684',.025)
        for j in [-1,1]:
            box((-1.218,.411*j,1.588),(.588,.034,.118),'113755',.009)
            for k in [-1,1]:
                box((-1.218+k*.252,.435*j,1.535),(.044,.019,.201),'69c8df',.008)
        box((-1.219,0,1.682),(.641,.875,.053),'3587bd',.013)
        box((-1.218,-.465,1.544),(.431,.072,.27),'123d6f',.023)
        logo('Docker',(-1.218,-.504,1.544),.348,'d4f4fc')
    with group((-1.228,.107,1.709),-6,.755,'Traefik'):
        traefik()

def wake():
    # The bow water and the diverging wake are children of a level, unpitched
    # water frame. They grow with speed and fade out as the animal docks.
    for s in [-1,1]:
        with joint('Moby • bow wave',(1.971,0,.011),anim=['wash',s,0]):
            for j in range(2):
                path([(x,s*(y+j*d),z,width) for x,y,z,d,width in [
                    (.098,.133,.014,.071,.06),(-.132,.471,.027,.096,.82),(-.398,.708,.021,.122,1),
                    (-.763,.875,.014,.155,.842),(-1.095,1.016,.003,.151,.031)]],.026-.009*j,'b3f4fc',WAKE,k=6,smooth=5)
        for j in range(4):
            with joint('Moby • swell',(-.451,.73*s,.012),anim=['wash',s,1+j]):
                path([(x,s*y,z,width) for x,y,z,width in [
                    (.151,.082,.002,.01),(-.236,.151,.018,.79),(-.609,.157,.021,.919),
                    (-1.037,.155,.015,.757),(-1.784,.249,.008,.016)]],.031,'bce8ed',WAKE,k=6,smooth=5)
        for j in range(4):
            with joint('Moby • surf',(-1.387,.66*s,.014),anim=['bubble',s,j]):
                for x,y,r in [(0,0,.054),(.107,.056,.026),(-.129,-.017,.028)]:
                    ball((x,s*y,0),(r*1.52,r,.035),'d5f6fc',WAKE,k=10)
    for i in range(3):
        with joint('Moby • ripple',(0,0,.012),anim=['lapping',i]):
            for k,(begin,end) in enumerate([(-.617,.427),(1.557,1.874),(2.68,3.65),(4.392,4.996),(5.159,5.388)]):
                a=begin+.107*sin(i*2.1+k);b=end+.151*cos(i*2.6+k)
                path([(cos(u),sin(u),.003*sin(11*u),.068+.932*sin(pi*(u-a)/(b-a))) for u in np.linspace(a,b,17)],.009,'bcedf0',WAKE,k=6)

def moby():
    with joint('Moby Dock',(-6.718,-7.691,0),anim=['tug'],tag='Docker'):
        with joint('Moby • breath',anim=['whale']):
            skin()
            face()
            surprise()
            load()
        wake()
