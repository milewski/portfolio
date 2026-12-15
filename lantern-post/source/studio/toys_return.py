"""Editable airlift, thermal streamers and water-impact actions."""
from toys_studio import *
from toys_cast import mechanism


def airlift():
    sled=pivot(None,'Sled',(2.03,0,0),'10 • Special delivery')
    slab('Cargo pallet',sled,(0,0,.01),(.616,.911,.02),NIGHT,.005)
    slab('PEI mat',sled,(0,0,.02),(.607,.903,.005),'b96b3e',.001)
    for s in (-1,1):
        slab('Socket rail',sled,(s*.289,0,.024),(.022,.86,.012),alloy(GOLD),.003)
        for d in (-1,1):
            slab('Magnetic dock',sled,(s*.289,d*.368,.031),(.045,.058,.028),SMOKE,.004)
            slab('Contact',sled,(s*.289,d*.368,.045),(.029,.038,.003),glow(AQUA))
    sling=pivot(None,'Sling',(2.03,0,0),'10 • Special delivery')
    cylinder('Winch',sling,(0,0,.901),.095,.067,alloy(SMOKE),16)
    cylinder('Belt drive',sling,(0,0,.875),.098,.022,GOLD,16)
    for s in (-1,1):
        for d in (-1,1):
            x,y=s*.289,d*.368
            wire('Woven sling',sling,[(x,y,.063),(x*.84,y*.81,.531),(x*.36,y*.37,.882),(x*.17,y*.16,.903)],.0052,'f2cea0',quality=1)
            cylinder('Clasp',sling,(x,y,.068),.016,.053,GOLD,10)
            cylinder('Shoe',sling,(x,y,.051),.018,.012,INK,10)
    # Pose guides are offsets from the bench and berth endpoints. Keeping
    # the arc separate lets the same crane fly to all three destinations.
    curve=mechanism(sling,'Skyway',ORIGIN,'airlift')
    rate=[(0,0,0,0,0),(.15,.002,-.045,.39,-2),
          (.41,.069,-.798,1.64,2.3),(.73,.256,-1.691,2.912,.82),
          (1.08,.599,-1.535,3.63,-1.4),(1.41,.857,-.983,2.93,-3),
          (1.67,.978,-.251,1.618,1.1),(1.91,.999,-.011,.176,0),(2,1,0,0,0)]
    motion(curve,[(t,(u,y,z),Quaternion(Y,radians(r)),None) for t,u,y,z,r in rate])


def thermal():
    stream=pivot(None,'Plasma',(0,3,1.48),'11 • Re-entry')
    # Travelling down the nose (+Z). The core and all long wisps point
    # aft. The centre stays open to show the mission markings in the fire.
    for j in range(17):
        a=tau*j/17
        ray=mechanism(stream,'Ember%02d'%j,ORIGIN,'burn')
        w=.011+.005*sin(1.3*j)
        pts=[]
        for i,(r,z,width) in enumerate([(.055,.316,.15),(.113,.21,.94),(.129,.109,1.),
                (.149,-.058,1.24),(.162,-.246,.82),(.186,-.369,.55),(.22,-.487-.326*(.5+.5*cos(j*3.8)),.023)]):
            theta=a+.102*sin(i+j)+i*.054
            for k in range(7):
                f=-k*tau/7
                x=r+w*width*cos(f)
                y=w*width*1.7*sin(f)
                pts.append((x*cos(theta)-y*sin(theta),x*sin(theta)+y*cos(theta),z))
        solid('Silk flame',ray,ORIGIN,pts,connect(7,7),glow(('ff6436','ffad3c','ffdc59','ff7937')[j%4],.87),soft=True)
        motion(ray,[(i/12,None,Quaternion(Z,.059*sin(i*pi/3+j)),
                 (1+.047*sin(i*pi/3+j),)*2+(1+.18*cos(i*pi/3+j),)) for i in range(25)])
    for j in range(3):
        p=mechanism(stream,'BurnTail'+str(j),ORIGIN,'burn')
        v=.95-j*.212
        turn('Plasma core',p,ORIGIN,[(.001,-.83-j*.224),(.054*v,-.462),
               (.101*v,-.223),(.122*v,-.041),(.095*v,.084)],glow(('ff7d24','ffd254','fff8b2')[j],.88),24,soft=True)
        motion(p,[(i/12,None,None,(1,1,1+.109*cos(i*pi*.5+j))) for i in range(25)])


def splash():
    # Each section is a curved, closed sheet with a scalloped top lip.
    # Three rings break at staggered instants. Droplets carry the same
    # lateral momentum as the wave where they separate from its crest.
    root=pivot(None,'Splash',(0,7,-.8),'12 • Splashdown')
    rng=np.random.default_rng(22391)
    for q in range(3):
        wave=mechanism(root,'Crown'+str(q),ORIGIN,'break')
        n=132
        verts=[]
        for k,(r,h) in enumerate([(.48,-.08),(.46,.08),(.524,.47),(.738,.892),
                                    (.964,1.01),(1,1.),(.91,.891),(.771,.693),(.707,.23),(.691,-.083)]):
            for j in range(n):
                a=j*tau/n
                high=.968+.223*cos(11*a+1.3*q)+.114*sin(6*a-q)+.09*cos(a*19+q)
                rad=r*(1+.04*cos(4*a+q)+.047*sin(7*a+1.93*q))
                angle=a+.092*h
                verts.append((rad*cos(angle),rad*sin(angle),h*high))
        faces=[(i*n+j,(i+1)%10*n+j,(i+1)%10*n+(j+1)%n,i*n+(j+1)%n)
               for i in range(10) for j in range(n)]
        obj=solid('Breaking wave',wave,ORIGIN,verts,faces,('118fb8','2db9cc','80e4e0')[q],soft=True)
        obj.data.materials.append(paint(glow('d8fff4',.23)))
        obj.data.materials.append(paint('54d6de'))
        for f in obj.data.polygons:
            f.material_index=1 if f.index//n in (3,4,5) else 2 if f.index//n in (2,6) else 0
        row=[(0,.015,.015),(.069,.516,.91),(.22,1.026,1.84),
             (.42,1.522,2.17),(.693,2.217,1.89),(1.02,2.978,.67),
             (1.191,3.289,.05),(1.46,3.647,.011)]
        keys=[(0,None,None,(.001,)*3)] if q else []
        for t,r,h in row:
            s=r*(1.31-.295*q)
            keys.append((t+.138*q,None,None,(s,s,h*(.79+.51*q))))
        motion(wave,keys)
    for j in range(32):
        fan=mechanism(root,'Spindles%02d'%j,ORIGIN,'break')
        a=j*2.39996
        z=float(rng.uniform(.65,3.91))
        end=float(rng.uniform(.79,1.524))
        reach=float(rng.uniform(1.41,5.73))
        delay=float(.171*(j%4)/3+.138)
        for k in range(5):
            w=float(rng.uniform(.034,.136))*(1-.121*k)
            ob=oval('Aqua pearl',fan,(float(rng.uniform(-.23,.23)),float(rng.uniform(-.22,.22)),-.178*k),
                    (w,w,w*1.73),('d8fff5','86f0e7','8cdfe8','43cbd3','fffdf1')[k],10,6)
            ob.rotation_euler.y=.24+.056*k
        keys=[(0,None,None,(.001,)*3)]
        for t in [0,.108,.27,.5,.746,.892,1]:
            r=.39+reach*t
            f=max(.003,sin(pi*t)**.47)
            keys.append((delay+end*t,(r*cos(a),r*sin(a),4*z*t*(1-t)),
                       Quaternion(Z,a)@Quaternion(Y,2.67*t), (f,f,f)))
        motion(fan,keys)
    for k in range(4):
        ringed=mechanism(root,'Surge'+str(k),ORIGIN,'wash')
        for j in range(3):
            ring('Wash',ringed,(0,0,.003+.007*j),1.+j*.023,.012-.002*j,
                 ('a1ffff','b3eced','e4f8f1')[j],96,6)
        keys=[]
        for i in range(19):
            v=min(1,max(0,(i/9-k*.167)/1.381))
            r=.43+v*(4.179+k*.514)
            keys.append((i/9,(0,0,.086*sin(v*pi)-.044),None,(r,r,.02+1.712*sin(v*pi))))
        motion(ringed,keys)
