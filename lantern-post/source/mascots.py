"""Sculpted residents of Lantern Post. Coordinates are Z-up and local to each rig."""
from folk import *

def spline(points,n=4):
    """Interpolating loft between measured sections. Each row contains centre and radii."""
    a=vec(points)
    s=np.concatenate((a[:1],a,a[-1:]))
    p,q,r,t=[s[i:len(a)+i-1,None,:] for i in range(4)]
    u=np.arange(n)[None,:,None]/n
    curve=.5*((2*q)+(-p+r)*u+(2*p-5*q+4*r-t)*(u**2)+(-p+3*q-3*r+t)*(u**3))
    return np.vstack((curve.reshape(-1,a.shape[1]),a[-1]))

def toy_eye(p,w,h=None,phase=.0,pupil='16182d',yaw=0):
    h=h or w*1.26
    with joint('Blink',p,yaw,anim=['blink',phase]):
        ball(O,(w,.61*w,h),pupil,k=18)
        ball((-.243*w,-.537*w,.37*h),(.297*w,.14*w,.255*h),'fffceb',INK,k=10)
        if w>.089:ball((.395*w,-.54*w,-.273*h),.109*w,'b9e6f9',INK,k=8)

def traefik():
    # The original gopher's muffs, two bands of safety tape, visor, batons and teeth.
    teal='34bcd8';coat='fe8a14';pad='38303c';cuff='b91e28';skin='ffc784'
    for i in [-1,1]:
        ball((.223*i,-.077,.063),(.088,.147,.063),skin,r=(0,0,13*i),k=16)
    with joint('Traefik • line up',O,anim=['marshalBody'],tag='Traefik'):
        body=[(.04,.066),(.062,.195),(.114,.286),(.232,.354),(.412,.371),(.698,.364),(.802,.334),(.883,.292),(.942,.088)]
        profile(O,body,teal,k=32)
        # The two pieces of the vest zip partway up and splay at the top.
        for side in [-1,1]:
            for lo,hi,c in [(0,.135,coat),(.135,.278,'f3f3e0'),(.278,.369,coat),(.369,.512,'f3f3e0'),(.512,1,coat)]:
                rows=[]
                for t in np.linspace(lo,hi,3 if lo<.5 else 6):
                    inside=.031+.114*abs(t-.38)**2
                    r=.382+.026*sin(pi*t)
                    rows.append([(side*r*sin(a),-r*cos(a),.297+.505*t+.036*sin(a)**2+.022*cos(5*a)*(t-.79)+max(t-.5,0)*(.082-.161*cos(a))) for a in np.linspace(inside,pi,21)])
                grid(rows[::side],c,CLOTH if c==coat else 0)
            with joint('Traefik • paddle',(.317*side,-.188,.632),anim=['baton',side]):
                # Forward-set elbows keep the signalling plane outside the face
                # even at the top of a wave. Each wand, glove and cuff is one
                # rigid assembly, with its rotation centred on the shoulder.
                path([(-.031*side,.024,.007,1.03),(.066*side,-.065,-.034),
                      (.096*side,-.146,-.032,.92),(.087*side,-.235,-.009,.84),
                      (.082*side,-.293,.018,.78)],.077,teal,smooth=4,k=14)
                with group((.082*side,-.305,.025),(22,side*12,0)):
                    cyl((0,0,.005),.034,.229,'22243b',k=18)
                    cyl((0,0,-.104),.039,.023,pad,k=18)
                    cyl((0,0,.102),.045,.04,slate,k=18)
                    cyl((0,0,.127),.039,.014,brass,METAL,k=18)
                    cyl((0,0,.284),.032,.303,'d9f15e',EMIT,k=18)
                    ball((0,0,.435),(.032,.032,.026),'eeff96',EMIT,k=16)
                    path([(-.012,-.029,.158),(-.012,-.029,.41)],.004,'fffde5',INK,k=6)
                    ball((.001,.014,-.002),(.074,.068,.079),skin,k=18)
                    ball((-.039*side,-.034,.034),(.043,.031,.035),skin,k=16)
                    for j in [-1,0,1]:
                        ball((.022*side,-.034,j*.032-.009),(.044,.028,.019),skin,k=14)
        with joint('Traefik • watch the load',(0,0,.792),anim=['marshalHead']):
            profile(O,[(-.138,.295),(-.09,.36),(.02,.367),(.207,.361),(.291,.341),(.354,.304),(.409,.237),(.452,.118),(.463,.006)],teal,k=32)
            path([(-.394,0,.231),(-.352,.006,.431),(-.208,.011,.509),(0,.011,.524),(.208,.011,.509),(.352,.006,.431),(.394,0,.231)],.017,pad,k=9,smooth=5)
            # A fitted mask with temples terminating in the ear cups.
            # No wire is routed across the eyes, brow or muzzle.
            ball((0,-.242,.218),(.354,.166,.165),'84dbeb',k=32)
            for i in [-1,1]:
                path([(.268*i,-.282,.284),(.314*i,-.237,.287),
                      (.362*i,-.164,.261)],.017,'276480',smooth=4,k=10)
                with group((i*.353,-.05,.287),(0,i*17,0)):
                    for x,w,r,h,c in [(0,.12,.166,.157,cuff),(.043,.105,.15,.149,pad),(.091,.076,.126,.116,'53505a'),(.156,.023,.043,.046,'e44229')]:
                        ball((i*x,0,0),(w,r,h),c,k=18)
                with joint('Traefik • eyelids',(.145*i,-.366,.239),i*17,anim=['blink',1.361]):
                    ball(O,(.126,.078,.119),'fffdf1',k=22)
                    ball((.011,-.072,.001),(.045,.027,.051),'16182d',k=18)
                    ball((.001,-.098,.02),(.014,.005,.014),'fffceb',INK,k=10)
                    path([(-.097,-.047,.065,.14),(-.042,-.068,.095),(.021,-.055,.106,.17)],.006,'d8f4f8',smooth=3)
                box((i*.029,-.397,.025),(.054,.058,.096),'fffde8',.012)
                ball((i*.044,-.412,.092),(.069,.042,.042),skin,r=(0,i*27,0),k=16)
            with joint('Traefik • gasp',(0,-.351,-.023),anim=['gaspPilot']):
                ball(O,(.114,.052,.136),'482135',k=24)
                ball((0,-.02,-.076),(.079,.049,.042),'e56a70',k=18)
            ball((0,-.444,.132),(.064,.041,.042),'151321',k=16)
            ball((-.017,-.482,.149),(.021,.004,.008),'948793')

def blade(rows,hue,edge):
    """A flattened, cambered blade following a spatial spine, for flukes and fins."""
    a=spline(rows,5)
    p=a[:,:3]
    t=unit(np.gradient(p,axis=0))
    u=unit(np.cross(vec(edge),t))
    v=np.cross(t,u)
    s=np.linspace(0,tau,18,endpoint=False)[:,None]
    grid(p[:,None,:]+u[:,None,:]*a[:,3,None,None]*np.cos(s)+v[:,None,:]*a[:,4,None,None]*np.sin(s),hue,0,True,cap=True)



def slonik():
    # A dimensional blue and porcelain-white Slonik on the cable car.
    blue='3e76a4';deep='23527d';cool='87b1cd';china='fffce8'
    with joint('Slonik • car badge',(0,-.564,-.941),tag='PostgreSQL'):
        for s in [-1,1]:
            with group((s*.36,.009,.091),(0,-9*s,0)):
                profile(O,[(-.431,.014,.01,.077*s),(-.316,.148,.106,.061*s),(-.201,.219,.139,.033*s),(.049,.295,.177,.038*s),(.187,.28,.161),(.272,.222,.131),(.313,.139,.102),(.32,.01,.001)],blue,k=24)
                path([(.019*s,-.087,-.362),(.17*s,-.086,-.233),(.309*s,-.074,.069),(.258*s,-.069,.205),(.159*s,-.084,.292),(.03*s,-.114,.31),(-.146*s,-.111,.294)],.014,china,k=8,smooth=4)
        ball((0,-.116,.055),(.368,.246,.362),blue,k=28)
        for s in [-1,1]:
            path([(.136*s,-.323,-.169),(.294*s,-.263,-.054),(.355*s,-.173,.134),(.318*s,-.167,.228),(.212*s,-.194,.338),(.088*s,-.161,.395),(0,-.126,.41)],.013,china,smooth=3)
            ball((.174*s,-.33,.049),(.059,.031,.049),china,r=33*s,k=16)
            ball((.163*s,-.361,.043),(.032,.023,.032),deep,k=14)
            ball((.157*s,-.38,.056),.011,white,INK,k=8)
        path([(0,-.224,.091,1.376),(-.011,-.299,-.109,1.13),(-.049,-.328,-.28),(.022,-.396,-.501,.901),(.122,-.394,-.553,.836),(.181,-.398,-.453,.582)],.116,blue,smooth=6,k=16)
        path([(-.116,-.346,-.047),(-.15,-.368,-.187),(-.127,-.402,-.368),(-.024,-.438,-.581),(.115,-.433,-.642),(.204,-.437,-.558),(.211,-.431,-.452)],.012,china,smooth=4)
        path([(.109,-.343,-.092),(.073,-.394,-.297),(.102,-.442,-.451),(.153,-.436,-.433)],.011,china,smooth=4)
        for j in range(3):
            path([(-.082,-.422-j*.011,-.142-.055*j),(-.016,-.438-j*.009,-.162-.053*j),(.042,-.418-j*.008,-.142-.055*j)],.008,cool,smooth=3)
        for s in [-1,1]:
            path([(.136*s,-.327,-.119),(.182*s,-.36,-.183),(.269*s,-.341,-.203,.689),(.327*s,-.299,-.161,.023)],.038,china,k=10,smooth=4)
