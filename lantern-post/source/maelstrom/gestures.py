"""Gesture drawings. The same prop pivots drive a hold and its release."""
from .arms import *
from .cues import boxpair,single,rail,wheel,swimmer,centre,rotate_y,Poses
from .performance import head_at
def lead(t):
    left=ease(t,4.32,5.157)
    thrash=arc(t,17.26,17.641,18.681,19.89)
    return .113+.097*left+.157*thrash+.249*arc(t,19.766,20.216,20.953,21.466)
def beat(i,points,t):
    pts=points.copy()
    u=np.linspace(0,1,len(pts))
    s=-1 if not i%2 else 1.
    v=u*u*(3-2*u)
    ripple=.196*sin(t*2.174-.774*i)+.228*sin(t*3.78+.474*i)
    wt=lead(t)
    theta=t*(2.826+.166*i)+1.664*i
    pts[:,0]+=s*(wt*np.sin(6.972*u-theta)+ripple)*v
    pts[:,1]+=v*.438*np.sin(theta*.741-6.69*u)
    pts[:,2]+=v*(wt*np.cos(theta-5.627*u)+.276*sin(t*2.591+1.67*i))
    return pts

def aperture(i,t,start):
    # Two opposing hooks slip through the seam before the head pushes through.
    s=2*i-1
    clock=t-.116*i
    touch=smooth(clock,3.12,3.776)
    peel=smooth(clock,3.641,4.298)
    jerk=smooth(clock,4.371,4.853)
    x=.266+touch*.514+peel*.63+jerk*1.589
    z=1.276+.524*s+touch*.285-peel*.35+jerk*(1.776+s*.814)
    y=-1.926-3.076*touch-.624*peel
    pts=[start,(s*1.684,.359,-1.837),(s*1.486,-.072,-.776),(s*.659,-.428,z-1.281),
        (s*(x-.397),-1.868,z-.281),(s*(x-.283),y+1.877,z+.268),
        (s*(x+.041),y+.82,z+.666),(s*(x+.502),y+.247,z+.629),
        (s*(x+.751),y,z+.262),(s*(x+.686),y-.121,z-.176),
        (s*(x+.382),y-.198,z-.347),(s*(x+.169),y-.146,z-.264),(s*(x+.114),y,z-.077)]
    return path_samples(pts,BONES)

dockets={
    2:(boxpair,6.96,11.31,-1),
    3:(rail,7.79,13.605,1),
    4:(single,7.37,10.78,-1),
    5:(wheel,8.18,12.59,1)}
def cradle(i,t,start):
    track,tap,release,s=dockets[i]
    p,k,angle=centre(track,t)
    opened=clamp(1-ease(t,tap-.323,tap+.069)+ease(t,release-.11,release+.163))
    hung=1.-opened
    load=ease(t,tap+.021,tap+.91)
    x,y,z=p
    recoil=ease(t,release,release+.392)
    # Hook around the far end of an object, below its centre of mass.
    # The tip is the only part allowed over a logo.
    if i in [2,4]:
        half=.652 if i==2 else .318
        if i==2:half-=.332*ease(t,10.296,10.743)
        w=half*k+.157
        h=.28*k+.098
        if i==2:
            # The first hold starts from above, then rolls under the rim.
            mids=[(-1.966,-.137,-2.229),(-3.099,-.286,-1.819),(-4.106,-.274,-.32+.407*load),
              (-4.58,-.322,.998+.62*load),(-5.513,-.577,1.169+.971*load)]
            mids[4]=(mix(-5.513,x+1.164,load),mix(-.577,y+1.426,load),mix(1.169,z-1.354,load))
            mids[3]=(mix(-4.58,-4.207,load),-.416-.118*load,mix(.998,z-1.616,load))
            if load>.011:
                # Avoid crossing the forehead when whipping a parcel at the lens.
                mids[4]=(min(-4.163,mids[4][0]),*mids[4][1:])
        else:
            mids=[(-2.494,-1.323,-2.82),(-3.671,-1.997,-2.61+.211*load),(-4.796,-2.293,-2.18+.429*load),
                 (-5.871,-2.49,-1.281+.759*load),(x+1.47,y+1.416,z-.73)]
        off=np.array([[w+.537,.857,.641-h],[w+.257,.273,.047-h],
              [w*.603,-.062,-h-.024],[.017,-.133,-h],[-w*.831,-.23,-h+.026],
              [-w-.082-.351*opened,-.253,.013-h*.527],[-w-.121-.592*opened,-.317,.181*h-.538*opened],
              [-w+.028-.844*opened,-.343,.926*h-1.036*opened],
              [-w+.271-1.044*opened,-.318,h+.143-1.481*opened]])
        off[:,2]-=.429*opened
        off[:,1]+=opened*.367
    elif i==3:
        # Carry the cable car by its roof and draw the cable taut.
        mids=[(2.312,-.226,-2.23),(3.498,-.116,-1.581),(4.317,-.336,-.197),
              (4.97,-.399,.721),(x+1.516,y+1.486,z+.129)]
        w=.866*k+.113;h=.634*k+.186
        off=np.array([[w+.583,.747,.268],[w+.313,.322,h*.815],[w*.512,.084,h+.116],
             [.002,.041,h+.088],[-w*.697,-.129,h+.062],[-w-.067-.181*opened,-.313,h*.878+.344*opened],
             [-w-.136-.372*opened,-.399,h*.354+.581*opened],[-w+.025-.398*opened,-.419,.017+.723*opened]])
        off[:,2]+=.333*opened
    else:
        mids=[(2.379,-1.366,-2.849),(3.498,-1.613,-2.729),
            (4.876,-1.719,-2.33),(x+1.976,y+1.538,z-.047)]
        w=1.362*k+.097
        off=np.array([[w+.301,.639,-.06],[w-.018,.197,-.451*w],
            [.531*w,-.041,-.941*w],[.043,-.059,-w-.132],[-w*.627,-.186,-.866*w],
            [-w*.937-.21*opened,-.318,-.367*w-.334*opened],
            [-w-.042-.513*opened,-.373,.197*w-.673*opened],
            [-w*.848-.77*opened,-.397,.618*w-1.025*opened],[-w*.611-1.148*opened,-.323,.77*w-1.375*opened]])
        off[:,2]-=.394*opened
    tip=[p+rotate_y(v,angle)+recoil*np.array([-s*.886,0,-.213]) for v in off]
    return path_samples([start,*mids,*tip],BONES)

def whale_hold(t,start):
    pos,k,angle=centre(swimmer,t)
    u=smooth(t,13.277,14.338)
    v=ease(t,14.086,14.419)-ease(t,18.223,18.548)
    v2=ease(t,14.421,15.57)
    # Only the last third wraps the latex-blue stock. The wrist emerges
    # behind Moby, leaving room in front for the eyes and signal paddles.
    p=pos+rotate_y(np.array([-1.354,0,.532])*k,angle)
    left=np.array([[1.624,-1.681,-3.494],[2.192,-2.236,-4.213],[2.716,-3.116,-4.537],
            [2.793,-4.231,-4.469],[p[0]-.713,p[1]+1.721,p[2]-.173]])
    right=np.array([[1.314,-1.644,-3.377],[1.458,-2.431,-3.842],[1.102,-3.489,-4.098],
            [.47,-4.371,-3.624],[p[0]-.421,p[1]+1.726,p[2]-.323]])
    mids=mix(left,right,v2)
    coil=np.array([[-.343,.917,-.045],[-.236,.518,-.642],[-.136,-.013,-.837],
              [-.072,-.601,-.606],[0,-.772,-.066],[.067,-.601,.446],
              [.073,-.179,.672],[.171,.277,.596],[.271,.536,.214]])
    curl=np.array([[-.484,1.011,-.487],[-.52,.387,-1.193],[-.493,-.126,-1.561],
              [-.294,-.457,-1.794],[.132,-.854,-1.881],[.507,-.873,-1.767],
              [.847,-.608,-1.537],[1.205,-.548,-1.273],[1.478,-.381,-1.205]])
    tip=[p+rotate_y(vect*k,angle) for vect in mix(curl,coil,v)]
    return path_samples([start,*mids,*tip],BONES)

def last_arm(t,start):
    # A last little wave from the one sucker caught outside the closed page.
    x=.271*sin((t-21.4)*13.1)*arc(t,20.87,21.406,22.422,22.707)
    z=-.639+.158*sin(t*12.261)
    y=-5.274
    pts=[start,(.487,.245,-1.646),(.073,-.129,-1.242),(.037,-1.431,-1.106),
      (.073,-2.957,-.893),(.034,-4.247,z-.814),(.283,y+.267,z-1.201),(.876+x,y,z-1.314),
      (1.465+x,y-.142,z-.966),(1.683+x,y-.236,z-.314),(1.477+x,y-.31,z+.11),
      (1.064+x,y-.346,z+.212),(.832+x,y-.447,z-.067),(.996+x,y-.496,z-.264)]
    return path_samples(pts,BONES)

def prepare(t):
    op,rot,scale=head_at(t)
    matrix=np.array(rot.to_matrix())
    draw=min(1.,scale[0])
    close=smooth(t,20.246,21.611)
    return np.array(op),matrix,draw,close

reference=[path_samples(q,BONES) for q in silhouette]
def pose(i,t,state):
    op,m,d,close=state
    source=reference[i]
    weights=np.linspace(0,1,BONES)
    # The root stays embedded; an independent wave travels outwards.
    pts=beat(i,source,t)
    offset=op+source[0]@m.T*d-source[0]+np.array([0,.384,-.078])
    h=(1.-weights)**3
    pts+=offset*h[:,None]
    start=pts[0]
    if i<2 and t<5.37:pts=mix(aperture(i,t,start),pts,smooth(t,4.323+.099*i,5.137+.123*i))
    if i in dockets:
        _,tap,cast,s=dockets[i]
        r=smooth(t,tap-1.053,tap-.074)-smooth(t,cast+.127,cast+.924)
        if r>0:pts=mix(pts,cradle(i,t,start),r)
    if i==7 and 13.411<t<19.211:
        f=smooth(t,13.453,14.201)-smooth(t,18.472,19.196)
        pts=mix(pts,whale_hold(t,start),f)
    if t<5.12 and i>=2:
        q=smooth(t,4.174+(i-2)*.066,4.998+(i-2)*.062)
        pts[:,0]*=.41+.59*q
        pts[:,1]+=7.137*(1.-q)
        pts[:,2]-=(.224+.639*weights)*(1.-q)
    if t>20.214:
        fade=smooth(t,20.289+.046*i,21.368+.035*i)
        pts[:,0]*=1.-.779*fade
        pts[:,1]+=7.973*fade
        pts[:,2]-=.77*fade
        if i==6:
            hold=smooth(t,20.154,21.08)-smooth(t,22.639,23.201)
            pts=mix(pts,last_arm(t,start),hold)
            pts[:,0]+=.68*4*hold*(1.-hold)*np.sin(weights*4.14+.7)*weights
    # Clear a pocket behind the pendant where the two forward arms meet.
    mask=np.exp(-((weights/.223)**3))
    pts[:,1]+=mask*np.maximum(-1.37-pts[:,1],0.)
    spin=angles(i,pts)+.193*np.sin(2.628*t+.714*i+weights*5.477)*weights
    return pts,frames(pts,spin)
