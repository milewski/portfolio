"""Articulation of the west terrace keeper. All timing in Blender seconds.

The player blends the exported actions and chooses a path across the deck.
The armature carries all performance, including the shoe and wrist rolls.
"""
from math import sin, cos, atan2, acos, sqrt, exp, pi, tau
from mathutils import Vector, Quaternion, Euler
from mini_me import SIDE

FPS=60
# One metre = one Blender unit. These distances cover a complete left and
# right pair of steps and are exported with the corresponding take.
TAKES=[('Seat',480,0.),('Stand',81,0.),('Breathe',240,0.),
       ('Walk',48,.684),('Run',33,1.026),('Hello',138,0.),('Sit',81,0.)]
BRIDGE=18
Z=.355
LEG=.1425
ANKLE=Z-LEG*2
REGISTRY=[
    ('Hips',None,(0,0,Z),(0,0,.399)),
    ('Chest','Hips',(0,0,.399),(0,0,.614)),
    ('Neck','Chest',(0,-.008,.616),(0,-.001,.912))]
for side,tag in SIDE.items():
    REGISTRY.extend([
        ('Thigh'+tag,'Hips',(.075*side,0,Z),(.075*side,0,Z-LEG)),
        ('Shin'+tag,'Thigh'+tag,(.075*side,0,Z-LEG),(.075*side,0,ANKLE)),
        ('Shoe'+tag,'Shin'+tag,(.075*side,0,ANKLE),(.075*side,-.102,.034)),
        ('Upper'+tag,'Chest',(.156*side,0,.555),(.158*side,0,.435)),
        ('Forearm'+tag,'Upper'+tag,(.158*side,0,.435),(.158*side,0,.33)),
        ('Palm'+tag,'Forearm'+tag,(.158*side,0,.33),(.158*side,0,.256)),
        ('Eyes'+tag,'Neck',(.078*side,-.157,.774),(.078*side,-.191,.774)),
        ('Smile'+tag,'Neck',(.078*side,-.157,.774),(.078*side,-.19,.774)),
        ('Brow'+tag,'Neck',(.08*side,-.155,.84),(.08*side,-.185,.84))])


def ease(t,lo=0,hi=1):
    s=max(0,min(1,(t-lo)/(hi-lo)))
    return s*s*(3-2*s)


def gate(t,a,b,c,d):
    return ease(t,a,b)-ease(t,c,d)


def mix(a,b,k):
    return (1-k)*a+k*b


def stretch(gain):
    return (1.,1.,max(.006,gain))


def foot(time,run=False):
    # Straight through the support phase. The heel rolls up, trails the
    # knee through recovery, then meets the ground with a small toe lift.
    d,plant,reach=(1.026,.267,.102) if run else (.684,.466,.067)
    y=(time-plant/2)*d
    u=max(0,(time-plant)/(1-plant))
    y-=d*ease(u)
    y+=(-.035 if not run else -.062)*sin(tau*u)*sin(pi*u)
    h=reach*(sin(pi*u)**2)*(1+.372*cos(pi*u))
    roll=sin(tau*u)*sin(pi*u)*(.718 if run else .42)
    h+=max(0,.101*sin(roll),-.042*sin(roll))*(.87 if run else .65)
    return y,h,roll


def pose(name,u):
    # All bones are placed by the animator in a common neutral basis.
    # The pose converter below transforms into each bone's own axes.
    data={}
    def move(bone,x=0,y=0,z=0,*,p=(0,0,0),sc=(1,1,1)):
        data[bone]=Vector(p),Euler((x,y,z),'XYZ').to_quaternion(),Vector(sc)
    at=tau*u
    sitting=name=='Seat'
    travel=name in ('Walk','Run')
    run=name=='Run'
    wave=name=='Hello'
    moving=name in ('Stand','Sit')
    k=1. if travel else 0.
    # Neutral hand, head and shoe positions match on both transitions.
    w=u if name=='Stand' else 1-u if name=='Sit' else 0 if sitting else 1
    settling=1-ease(w,.19,.824)
    adjust=gate(w,0,.293,.34,.897) if moving else 0.
    sit=1-ease(w,.039,.753)
    bend=gate(w,.06,.311,.425,.83)
    hello=gate(u,.016,.223,.751,.98) if wave else 0.
    idle=sin(at) if name=='Breathe' else 0
    rest=sin(2*at) if sitting else 0
    traffic=sin(at)**3 if sitting else 0
    look=gate(u,.26,.33,.462,.579)-gate(u,.703,.783,.886,.983) if sitting else 0
    # Local +Y points towards the bench. Keep the shoes outside its lip.
    y=.381*sit-.048*adjust
    z=.343-.0447*settling-.009*bend+.002*rest+.003*idle
    if moving:z+=.0036*gate(w,.006,.069,.219,.375)
    push=sin(at*2)
    if travel:
        support=.267 if run else .466
        beat=cos(2*at-tau*support)
        z=(.3112-.021*beat) if run else (.319+.021*beat)
    step=cos(at-.51) if travel else 0
    counter=sin(at-.25)*k
    move('Hips',p=(.005*traffic+.008*counter,.0+y,z-Z))
    lean=.036+.244*adjust+.028*settling+.013*rest-.017*idle
    move('Chest',lean+(.204 if run else .057)*k+.033*k*push-.061*hello,
         .037*traffic+.046*step-.077*hello+.011*idle,.132*counter+.095*look-.135*hello)
    tilt=-.035-.035*adjust-.125*settling-.022*rest+.065*traffic+.017*idle
    move('Neck',tilt+.058*bend-.121*k*run+.037*k*push+.092*hello*sin(2*at),
         -.048*traffic+.109*hello-.014*idle-.046*step,
         .54*look-.144*counter+.159*hello+.205*idle+.055*rest)
    blink=0
    if sitting:
        for a in [.14,.274,.511,.695,.742,.937]:
            blink+=gate(u,a,a+.011,a+.013,a+.024)
    elif moving:blink=gate(w,.104,.163,.18,.258)
    elif wave:blink=gate(u,.219,.257,.281,.326)
    elif name=='Breathe':blink=gate(u,.356,.378,.389,.416)+gate(u,.847,.865,.88,.905)
    for s,suffix in SIDE.items():
        move('Eyes'+suffix,sc=stretch(1-blink),p=(.003*look,.023*blink,0))
        move('Smile'+suffix,sc=(.007+.993*ease(blink,.43,.83),)*3)
        move('Brow'+suffix,y=.073*s*hello,p=(0,0,.005*hello-.006*blink+.002*look))
        phase=(u+(.5 if s>0 else 0))%1
        if travel:
            dy,h,roll=foot(phase,run)
        else:
            swing=(.5-.5*cos(3*at+s*pi*.5))*sin(at)**2 if sitting else 0.
            # Swing both feet in turn and plant them before rising.
            tuck=gate(w,.047,.211,.332,.825)
            shoe=.221*settling+.012*tuck-.04*swing
            dy=shoe-y
            h=.0913*settling+.015*swing+.009*tuck
            roll=-.112*settling-.166*swing
        up=z-ANKLE-h
        d=sqrt(dy*dy+up*up)
        flex=acos(max(-1,min(1,d/(2*LEG))))
        angle=atan2(dy,up)
        move('Thigh'+suffix,angle-flex)
        move('Shin'+suffix,2*flex)
        move('Shoe'+suffix,roll-angle-flex,0,s*.043*(1-k))
        # The forearms counter-swing. During the greeting one elbow leads
        # and the relaxed palm catches up a few frames later.
        raising=hello if s<0 else 0
        arm=cos(phase*tau+.12)*k
        swing=(.762 if run else .583)*arm
        extension=-.053-.086*settling+.097*adjust
        move('Upper'+suffix,mix(.176+swing+.29*run-.28*adjust-.23*settling,-.524,raising),
             -s*(.129+.112*settling+.06*adjust+.083*k+1.39*raising),
             -.045*s*step-.21*raising)
        elbow=-.317+extension-.18*adjust-.396*settling-.766*run-.104*abs(step)
        move('Forearm'+suffix,mix(elbow,-.662,raising),
             -s*(.015+.06*idle+raising*(1.096+.236*sin(3*at+.12))),
             -.15*s*settling-.237*raising)
        move('Palm'+suffix,.092-.101*run+.166*raising,
             s*(.09+.049*rest)-.215*raising*sin(3*at-.794),-.092*counter+.218*raising)
    return data


def tracks():
    """Each marker begins a named take. The intervening frames are
    deliberate ease-ins so scrubbing the Blender master is continuous."""
    result=[]
    for name,count,distance in TAKES:
        start=result[-1][2]+BRIDGE if result else 1
        result.append((name,start,start+count,distance))
    return result


def playback():
    last=None
    for name,a,b,_ in tracks():
        start=pose(name,0.)
        if last:
            for frame in range(1,BRIDGE):
                f=ease(frame/BRIDGE)
                values={}
                for joint,(p,q,s) in last.items():
                    m,r,w=start[joint]
                    values[joint]=p.lerp(m,f),q.slerp(r,f),s.lerp(w,f)
                yield values
        for j in range(b-a+1):
            last=pose(name,j/(b-a))
            yield last
