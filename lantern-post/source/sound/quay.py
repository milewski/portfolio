"""Small-scale water, contact and passing noises for the two canals.

Prints dry mono sources for the spatial mixer. Timings and positions come
from the saved Blender performance. The acoustic perspective is added live.
"""
from bank import *
from river import bubble


def scatter(x,t,n,at,span,hz,level,tail=1.):
    # A larger droplet entrains a bigger, lower-pitched resonant bubble.
    for k in range(n):
        r=rnd(0,1)**1.37
        pitch=hz*2**rnd(-1.45,1.77)
        length=np.clip(rnd(.022,.093)*(890/pitch)**.46,.013,.204)*tail
        place(x,at+r*span,bubble(pitch,length,rnd(.42,1.43),rnd(.43,1.36)),
              level*(.97-.69*r)*(.73+.27*690/pitch))


def surge(t,air=.41):
    return (white(t,89,319)*.762+white(t,349,1211)*.977+white(t,1218,3768)*.479+
            white(t,4338,9987)*air*.273)*(.842+.121*breeze(t,46)+.056*breeze(t,134))


def eddy():
    # Distinct sounds for sheltered water, the splash pool at the foot of
    # the falls and lapping around the piles where the buildings meet water.
    t=line(9.92)
    x=(white(t,110,413)*.41+white(t,381,1712)*.27)*(.77+.174*breeze(t,.6))
    for i in range(35):
        at=rnd(0,t[-1])
        u=line(rnd(.176,.813))
        place(x,at,surge(u)*window(u,u[-1]*.668,u[-1]*.683),rnd(.071,.37))
        scatter(x,t,rng.integers(16,35),at,u[-1],rnd(360,1132),rnd(.34,.898))
    keep('brook',x,1.13)

    t=line(9.73)
    x=surge(t,.92)*(.648+.137*breeze(t,1.061)+.086*breeze(t,4.422))
    for j in range(62):
        at=rnd(0,t[-1])
        u=line(rnd(.062,.351))
        place(x,at,white(u,1796,7411)*window(u,u[-1]*.21,u[-1]*.793),rnd(.048,.373))
        scatter(x,t,16,at,u[-1],rnd(344,1436),.869)
    keep('spray',x,.84)

    for side in range(2):
        t=line(11.241+side*1.731)
        x=white(t,97,726)*(.137+.031*breeze(t,.72))
        for j in range(9+side):
            at=.162+j*1.256+rnd(-.242,.39)
            u=line(rnd(.523,1.315))
            front=surge(u,.717)*window(u,u[-1]*.382,u[-1]*.719)
            place(x,at,front,rnd(.23,.76))
            scatter(x,t,rng.integers(31,76),at+.116,u[-1]*.76,rnd(316,870),1.04)
            # Reflected wave recoiling under the horizontal planks.
            u=line(rnd(.28,.79))
            phase0=phase(rnd(74,133)*(1+.051*breeze(u,9)+.161*u))
            y=white(u,116,334)+.411*np.sin(phase0+.471*np.cos(phase0*.491))
            place(x,at+.344,y*window(u,u[-1]*.62,u[-1]*.892),rnd(.092,.314))
        keep('dockwash'+str(side),x,1.121)

    t=line(4.672)
    x=.34*white(t,108,541)+.238*white(t,776,2457)
    x*=.762+.17*breeze(t,3.11)
    for i in range(31):
        scatter(x,t,rng.integers(6,22),rnd(0,t[-1]),.232,rnd(550,1227),.621,.87)
    keep('paddling',x,.623)


def splash():
    for k in range(4):
        # A jet at takeoff, a lighter tail flick, then a pocket of air
        # collapsing on entry. Delayed drops land around the initial splash.
        body=.95+.094*k
        t=line(.531+.032*k)
        y=surge(t,.8)*window(t,.055,.36)*np.exp(-6.821*t)
        scatter(y,t,42,.011,.257,811/body,.952)
        u=line(.187)
        y[:len(u)]+=.72*white(u,119,617)*window(u,.021,.14)*np.exp(-9*u)
        place(y,.025,bubble(280/body,.113,1.251))
        keep('leap'+str(k),y)

        t=line(.739+.049*k)
        y=surge(t,1.38)*window(t,.005,.523)*np.exp(-6.446*t)
        u=line(.337)
        y[:len(u)]+=.517*white(u,63,247)*window(u,.018,.304)
        place(y,.009,bubble(143/body,.191,1.87,.41))
        place(y,.047,bubble(284/body,.137,1.04))
        scatter(y,t,91,.004,.334,734/body,1.232)
        scatter(y,t,33,.217,.477,1348,.828)
        keep('plunge'+str(k),y)

        t=line(.331+.061*k)
        y=surge(t,.63)*window(t,.012,.245)*np.exp(-13.141*t)
        scatter(y,t,21,.004,.236,1172,1.236)
        keep('flick'+str(k),y)

        t=line(.651+.091*k)
        y=np.zeros_like(t)
        for j in range(9):
            at=rnd(.03,.594)
            place(y,at,bubble(rnd(396,1911),rnd(.042,.137),rnd(.68,1.1)))
            u=line(.057)
            place(y,at,window(u,.002,.046)*white(u,2545,8569),.053)
        keep('drops'+str(k),y)
    for i in range(2):
        t=line(.662+.075*i)
        f=phase(curve(t,[107.3,165,184,211,142])*(1+.073*breeze(t,7)))
        pull=surge(t)*(.661+.27*np.sin(f))+.226*np.sin(f)
        pull*=window(t,.035,t[-1]*.917)
        scatter(pull,t,51,.018,.488,688,.877)
        keep('scull'+str(i),pull)


def knock(u,base,size):
    # Impulse excitation of a sole on a resonant board. The bottom modes
    # carry the weight. The toe contact has shorter high-frequency modes.
    y=np.zeros_like(u)
    for mul,gain,decay in [(1,.91,18),(1.365,.47,21),(2.676,.64,31),(4.75,.37,53),(7.23,.26,95)]:
        hz=base*mul*rnd(.941,1.067)
        p=phase(hz*(1+.072*np.exp(-180*u)))
        y+=np.sin(p+rnd(-.24,.24))*gain*np.exp(-u*decay/size)
    return y*window(u,.00143,.033)


def feet():
    # Different sets for a light hoof and a broad padded foot. The clip
    # contains a single foot. Animation contacts select the pair and ground.
    for animal in ('llama','php'):
        light=animal=='llama'
        for surface in ('Board','Stone'):
            plank=surface=='Board'
            for i in range(4):
                t=line(.315+(.076 if not light else 0)+(.068 if plank else 0))
                base=rnd(184,229) if light else rnd(79,109)
                x=knock(t,base,.71 if light else .96)*(.646 if plank else .298)
                touch=white(t,420,1621)+.604*white(t,2126,7481)
                x+=touch*window(t,.002,.114)*np.exp(-t*(92 if light else 46))*(.841 if light else .479)
                # A leading edge, weight transfer and short scuff.
                u=line(.173)
                hit=white(u,102,344) if not light else white(u,367,888)
                place(x,rnd(.005,.012),hit*window(u,.009,.148)*np.exp(-u*26),.87 if not light else .539)
                if plank:
                    place(x,.008,knock(t,rnd(103,147),1.61),.612 if not light else .416)
                    place(x,.03,white(u,62,144)*window(u,.012,.129),.148)
                    place(x,rnd(.039,.064),knock(t,base*2.176,.496),.316)
                else:
                    scrape=white(u,731,4855)*(.763+.193*breeze(u,106))
                    place(x,rnd(.007,.018),scrape*window(u,.042,.114)*np.exp(-u*11),.39)
                    for j in range(19):
                        a=rnd(0,.134)
                        place(x,a,white(u,rnd(737,2087),rnd(3145,8573))*window(u,.002,.109)*np.exp(-u*238),
                              rnd(.042,.211)*np.exp(-a*6.4))
                keep(animal+surface+str(i),x)
    for i in range(3):
        t=line(.192)
        x=knock(t,rnd(188,373),.461)
        place(x,.017,knock(t,rnd(124,224),.691),.576)
        x+=.516*white(t,1142,6713)*window(t,.003,.144)*np.exp(-56*t)
        keep('joint'+str(i),x)
        t=line(.582+.129*i)
        f=phase(curve(t,[153,241,227,266,211])*(1+.056*breeze(t,19))*(.967+.173*i))
        mass=.51*np.sin(f)+.31*np.sin(2.093*f)+.15*np.sin(4.02*f)
        x=(mass+.44*white(t,306,2261))*(.42+.53*np.sin(f*.089)**4)*window(t,.142,t[-1]*.779)
        place(x,.078,knock(t,131,1.433),.497)
        keep('creak'+str(i),x)


def shoal():
    # A bubble caught in a dial sounds a little different to air escaping
    # a bottle. Leave the transient dry for the live water bus.
    for i,pitch in enumerate((626,814,466,989)):
        t=line(.274)
        x=.023*white(t,346,1810)*window(t,.004,.168)*np.exp(-25*t)
        place(x,.005,bubble(pitch,.079,1.,.571))
        place(x,.034+.005*i,bubble(pitch*1.438,.054,.429,.42))
        if not i%2:
            place(x,.113,bubble(pitch*1.74,.038,.177,.36))
        keep('pearl'+str(i),x)


def record():
    eddy();splash();feet();shoal()
