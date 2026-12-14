"""Timed drawings for paper, droplets, stars and the three flying boxes."""
from .workroom import *
from . import keys,torrent,props,cues,performance,palette as P
import random

rng=random.Random(9151)
unitrand=rng.random
sample=rng.uniform
choice=rng.choice
models={}

def stamp(name,mat,kind):
    if kind=='chip':
        ob=mesh(None,name,[(-1.,0.,-.553),(-.86,.087,.527),(-.024,-.224,.751),
            (-.079,-.207,-.483),(1.,.12,.286),(.796,.146,-.631)],[(0,3,2,1),(3,5,4,2)],mat,smooth=False)
    elif kind=='star':
        pts=[]
        for j in range(10):
            a=pi/2+tau*j/10;r=.529 if j%2 else 1.
            pts.append([r*cos(a),r*sin(a)])
        rows=[[(x*k,y,z*k) for x,z in pts] for k,y in [( .88,.092),(.99,.043),(.99,-.043),(.88,-.092)]]
        ob=loft(None,name,rows,mat,sub=0,flip=False)
    elif kind=='tick':
        rows=[]
        for h,k in [(-1.,.121),(-.67,.492),(.417,1.),(.876,.926),(1.,.271)]:
            rows.append([(k*cos(tau*j/8),k*sin(tau*j/8),h) for j in range(8)])
        ob=loft(None,name,rows,mat,1)
    elif kind=='speed':
        rows=[]
        for h,k in [(-1.,.01),(-.71,.266),(0.,.686),(.75,1.),(1.,.037)]:
            rows.append([(k*cos(tau*j/7),k*sin(tau*j/7),h) for j in range(7)])
        ob=loft(None,name,rows,mat,0)
    else:
        rows=[]
        for h,k in [(-1.,.08),(-.807,.424),(-.331,.856),(.277,1.),(.767,.71),(1.,.144)]:
            rows.append([(k*cos(tau*j/10),k*sin(tau*j/10),h) for j in range(10)])
        ob=loft(None,name,rows,mat,0)
    return ob

def fx(name,mat,kind,t0,t1,motion,steps=13):
    key=mat.name,kind
    if key in models:obj=attach(b.data.objects.new(name,models[key]))
    else:
        obj=stamp(name,mat,kind)
        models[key]=obj.data
    obj['Effect']=kind
    obj['In']=t0;obj['Out']=t1
    bag=keys.action(obj,obj.name+' • arc','Depth and silhouette')
    at=np.linspace(t0,t1,steps)
    values=np.array([[*p,*r,*np.maximum(.0001,np.array(scale))] for p,r,scale in
        [motion(float(t),float(u)) for t,u in zip(at,np.linspace(0,1,steps))]],'f')
    # Preserve authored multiple revolutions for paper chips.
    if kind!='chip' and kind!='star':values[:,3:6]=np.unwrap(values[:,3:6],axis=0)
    keys.points(bag,'location',at,values[:,:3],force=True)
    keys.points(bag,'rotation_euler',at,values[:,3:6],force=True)
    keys.points(bag,'scale',at,values[:,6:],force=True)
    return obj

def spindle(direction):
    x,y,z=direction
    return -atan2(y,sqrt(z*z+x*x)),atan2(x,z),0.

def fragments():
    sheet=paint('36 • Torn fibres','f6e1b6','paper')
    back=paint('37 • Paper shadows','d0a78e','paper')
    for moment,total in [(2.178,14),(3.788,17),(4.793,66),(5.39,31),(19.783,16),(21.32,28),(22.613,13)]:
        for j in range(total):
            start=moment+sample(-.185,.346);length=sample(.754,1.894)
            side=1 if j%2 else -1
            x=side*({2.178:.062,3.788:.737,4.793:1.773,5.39:2.73,19.783:.877,21.32:1.71,22.613:.04}[moment])
            z=sample(-4.94,5.51) if total>22 else sample(-.17,1.572)
            if moment==19.783:z+=2.016
            if moment==22.613:z-=2.
            span=sample(1.811,9.663)*(1. if total>22 else .317)
            depth=sample(-6.22,-1.007)
            high=sample(.684,4.87)
            spin=sample(3.141,12.367)*side
            width=sample(.049,.171)*(1. if total>22 else .734)
            def toss(t,u):
                i=ease(u,0,1.)
                k=width*(1.+.34*u)*arc(u,0,.113,.637,1.)
                return (x+side*span*(1.-(1.-u)**2),-3.651+depth*u,z+u*high*1.86-9.174*u*u),(
                       u*spin+.733,sin(4.13*t+spin)*2.173,u*spin*.456+.616),(k*1.53,k,k)
            fx('Newsprint',choice([sheet,back,P.cream,P.cream]),'chip',start,start+length,toss,12)

def launch():
    for i,(release,source,side,at,peak,roll,spin) in cues.shots.items():
        for j in range(6):
            delay=.022+.056*(j%3)
            gap=sample(.11,.391)*(-1 if j<3 else 1)
            w=.053 if j%3==0 else .032 if j%3==1 else .017
            def wake(t,u):
                a,k,_=cues.cargo(i,t-delay)
                b,_,_=cues.cargo(i,t-delay-.161)
                a,b=map(np.array,(a,b))
                a[1]+=.143+k*.16;a[2]+=gap*k
                b[1]+=.148+k*.16;b[2]+=gap*k
                v=a-b;d=np.linalg.norm(v)*.5
                w0=w*arc(u,0,.142,.749,1)
                return (a+b)*.5,spindle(v),(w0,w0,max(.00001,d))
            fx('Wind trail',P.foam if j%3!=1 else P.stream,'speed',release+.067,at+.375,wake,43)
        for j in range(13):
            a=sample(0,tau)
            span=sample(1.233,3.47)
            sz=sample(.037,.089)
            def snap(t,u):
                x,y,z=cues.cargo(i,release)[0]
                k=sz*arc(u,0,.133,.51,1.)
                return (x+span*cos(a)*u,y-.173,z+u*span*sin(a)-u*u*.434),(0.,-a+pi/2,0.),(k,k,k*3.713)
            fx('Cast-off',choice([P.gold,P.white]),'tick',release-.043,release+.339,snap)

def hurt():
    # A struck bell is followed by a crooked halo of five stars.
    for i in range(5):
        def dizzy(t,u):
            q=5.827*(t-19.843)+i*tau/5
            home=performance.head_at(t)[0]
            p=[home.x+2.876*cos(q),-3.68+.967*sin(q),home.z+3.516+.621*sin(q-.476)]
            k=arc(u,0,.144,.831,1.)*(.372-.094*sin(q))
            return p,(.033*cos(q),i*1.39-2.363*q,0),(k,k,k)
        fx('Seeing stars',P.star if i%2 else P.lemon,'star',19.802,21.179,dizzy,36)
    for i in range(29):
        a=tau*i/29
        span=sample(1.729,4.749)
        size=sample(.043,.104)
        def impact(t,u):
            k=size*arc(u,0,.133,.616,1.)
            return (1.148+span*cos(a)*u,-6.677-u*1.37,2.684+u*span*sin(a)),(0.,-a+pi/2,0.),(k,k,k*5.136)
        fx('Bonk',choice([P.star,P.lemon,P.foam]),'tick',19.768,19.768+sample(.304,.697),impact)

def blast():
    # Accents race through the main column. The spray peels off the iris
    # and follows independent ballistic paths toward the camera.
    for j in range(43):
        start=sample(16.819,18.141)
        travel=sample(.249,.496)
        drift=sample(-.376,.387)
        size=sample(.021,.094)
        def streak(t,u):
            v=u*min(1.,ease(t,16.832,17.332)+.1)
            p,q=torrent.jet(t,np.array([v,v+.018]))
            p[0]+=drift;p[1]-=.191
            a=arc(u,0,.157,.81,1)*size
            return p,spindle(q-p),(a,a,a*3.381)
        fx('Jet',choice([P.foam,P.stream,P.white]),'drop',start,start+travel,streak,17)
    for j in range(155):
        start=17.219+unitrand()**1.624*1.097
        p=torrent.impact(start)
        a=sample(-.817,3.927)
        r=sample(1.076,4.631)
        lift=sample(1.7,5.4)
        duration=sample(.362,.97)
        size=sample(.034,.179)
        depth=sample(.617,3.267)
        def drop(t,u):
            v=np.array([r*cos(a),-depth,r*sin(a)+lift])
            q=p+u*v
            q[2]-=7.84*u*u
            v[2]-=15.68*u
            k=size*arc(u,0,.142,.622,1.)
            return q,spindle(v),(k,.849*k,k*(1.477+.916*(1.-u)))
        fx('Burst',choice([P.foam,P.stream,P.stream,P.deep]),'drop',start,start+duration,drop)
    # A tear rolls out of the struck eye and swings free.
    for j in range(11):
        start=17.559+.107*j;dx=sample(-.497,.478)
        def roll(t,u):
            p=torrent.impact(t);p[0]+=dx+.157*sin(2.729*t+4.*u)
            p[1]-=.339+.672*u;p[2]-=.373+5.98*u*u
            k=.147*arc(u,0,.167,.71,1.)
            return p,(0,.097*sin(5*t),0),(k,.843*k,k*1.7)
        fx('Drip',choice([P.foam,P.stream]),'drop',start,start+.937,roll,27)

def frantic():
    for j in range(57):
        start=sample(12.594,16.514)
        spot=choice([(-1.265,0,2.574),(1.297,-.906,1.241)])
        side=1 if unitrand()>.5 else -1
        size=sample(.031,.081)
        def worry(t,u):
            p,r,k=props.transform(t,'Moby')
            pt=np.array(p)+np.array(Euler(r).to_matrix()@Vector(spot))*k
            pt[0]+=side*(.317+.74*u);pt[1]-=.39;pt[2]+=.236+.372*u-.691*u*u
            span=size*arc(u,0,.157,.656,1)
            return pt,(0.,.49+side*(1.063+.476*u),0.),(span,span,span*1.966)
        fx('Bead of sweat',choice([P.foam,P.stream]),'drop',start,start+.381,worry,13)
    for j in range(5):
        a=-.834+j*.417
        def alert(t,u):
            p,r,k=props.transform(t,'Moby')
            pt=np.array(p)+np.array(Euler(r).to_matrix()@Vector((-1.228,0.,3.15)))*k
            pt[0]+=(.38+.576*u)*sin(a);pt[1]-=.21;pt[2]+=(.314+.476*u)*cos(a)
            s=.077*arc(u,0,.264,.731,1.)
            return pt,(0.,a,.0),(s,s,s*3.069)
        fx('Signal',P.star,'tick',16.058,16.611,alert)
    for j in range(99):
        start=sample(12.549,14.331) if j<46 else sample(18.645,19.938)
        p,r,k=props.transform(start,'Moby')
        z=sample(.24,1.331)
        side=1 if j%2 else -1.
        speed=sample(.338,1.41);size=sample(.034,.111)
        def wake(t,u):
            v=size*arc(u,.0,.132,.713,1.)
            xy=(p[0]-1.406-u*speed,p[1]+.78*side,p[2]+.143+u*3.976*z*(1.-u)-.717*u)
            return xy,(0.,-.814-u*2.34,0.),(v,v,2.617*v)
        fx('Wake',choice([P.foam,P.stream,P.white]),'drop',start,start+sample(.389,.659),wake)

def build():
    with drawing('07   Torn paper • flying chips'):fragments()
    with drawing('08   Splashes and spray'):torrent.build();blast();frantic()
    with drawing('09   Trails and stars'):launch();hurt()
