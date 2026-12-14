from crossing import *
from boats import go_rower
from moby import moby
from dispatch import crate,press
def hull(length,w,h,paint):
    # Keel and gunwales taper independently. The forward edge curves up at the bow.
    L=length*.5
    shape=[(-1,.512,.121),(-.891,.892,.041),(-.639,1,.002),(0,1,0),(.533,.998,.053),(.793,.803,.142),(.962,.293,.244),(1,.023,.269)]
    for side in [-1,1]:
        rows=[]
        for z,r in [(-.211,.367),(0,.826),(.176,.934),(h*.82,1),(h,1.012)]:
            rows.append([(L*x,side*w*b*r,z+up) for x,b,up in shape])
        if side>0:rows.reverse()
        grid(rows,paint,WOOD)
        path([(x*L,side*w*b,h+up) for x,b,up in shape],.071,oak,WOOD,smooth=3)
        path([(x*L,side*w*b*.964,h*.581+up) for x,b,up in shape],.053,ivory,smooth=3)
    grid([[(L*x,side*w*b,h+up-.012) for x,b,up in shape] for side in [-1,1]],maple,WOOD)
    for i in range(12):
        x=-.929+i*.152
        v=np.interp(x,[a[0] for a in shape],[a[2] for a in shape])
        r=np.interp(x,[a[0] for a in shape],[a[1] for a in shape])
        box((x*L,0,h+v+.004),(.035,1.837*w*r,.021),paint,mode=WOOD)
    box((-L,0,h/2),(.071,w*1.09,h+.226),paint,.03)
def wake(r):
    for s in [-1,1]:
        for k in range(3):
            path([(r*.46,r*.196*s,.034,.162),(.042,r*.281*s,.041),(-r*.39,(.351*r+k*.119)*s,.04),(-r*.837,(.462*r+.221*k)*s,.044,.067)],.029,'c1fff1',WAKE,5,4)
def tug():
    moby()
def skiff():
    with joint('Packet canoe',(0,0,0),anim=['skiff']):
        hull(2.991,.566,.286,'9b492a')
        go_rower()
        rand()  # keep the previous crew's phase draw in the deterministic set
        parcel((.671,0,.369),.577,'Python','2a5782',5)
        rod((-1.274,0,.373),(-1.274,0,.731),.038,oak)
        lantern((-1.274,0,.701),.486,2,False)
        wake(2.231)
def crane():
    # Conveyor to slewing jib to boat. Pallet and magnet share the same track.
    with joint('Terraform quay',(-6.42,-5.491,.542),tag='Terraform'):
        cyl((0,0,.136),.574,.262,iron,METAL,24)
        cyl((0,0,.262),.469,.161,brass,METAL)
        with joint('Gantry turret',(0,0,0),anim=['slew']):
            box((0,0,.673),(.72,.663,.794),'654e93',.064)
            for angle in [0,90,-90,180]:
                with group((0,0,.668),angle):
                    if angle==0:logo('Terraform',(0,-.369,0),.55,'fff3ce')
                    else:
                        for n in range(4):box((0,-.341,.14-n*.092),(.411,.026,.04),ink,.009)
            for y in [-.239,.239]:
                beam((.253,y,.966),(.0,y,3.203),.154,.118,umber)
                beam((-.265,y,.933),(.0,y,3.162),.117,.122,maple)
                beam((-.024,y,.968),(-.765,y,3.342),.111,.131,paint)
                for z in [2.877,3.313]:
                    beam((.467,y,z),(-2.223,y,z+.586),.106,.112,oak)
                for j in range(7):
                    a=.452-.378*j;b=a-.373
                    h=2.866+j*.085
                    beam((a,y,h+.439*(j%2)),(b,y,h+.081+.439*((j+1)%2)),.073,.067,brass,METAL)
            with joint('Travelling sheave',(-2.2,0,3.687),anim=['trolley']):
                for y in [-.239,.239]:
                    disc((0,y,0),.211,.157,iron)
                    disc((0,y*1.318,0),.087,.024,brass)
                    box((.102,y,0),(.399,.11,.147),paint,.021,r=(0,12,0))
            box((.431,0,3.009),(.443,.769,.533),slate,.042)
            box((.019,0,3.143),(.538,.721,.217),red,.032)
            disc((0,-.101,1.237),.229,.432,iron)
            with joint('Winch',(0,-.363,1.236),anim=['winch']):
                for i in range(5):
                    a=tau*i/5
                    rod(O,(.25*cos(a),0,.25*sin(a)),.039,brass)
                hoop(O,.242,.042,brass)
            with joint('Cable',(-2.2,0,3.753),anim=['cable']):
                for x in [-.108,.108]:rod((x,0,0),(x,0,-1),.019,ink,k=6)
            with joint('Clamp',(-2.2,0,0),anim=['clamp']):
                cyl((0,0,.074),.234,.148,brass,METAL,12)
                cyl((0,0,.016),.246,.049,carmine)
                disc((0,-.148,.17),.117,.092,iron)
        for x in [-4.479,-3.71,-2.226]:
            for y in [-.459,.459]:box((x,y,.29),(.129,.119,.605),umber,.018)
        for y in [-.482,.482]:box((-3.784,y,.543),(3.778,.12,.186),slate,.023)
        for j in range(13):disc((-4.528+.218*j,0,.584),.096,.873,iron if j%2 else brass,k=12)
        press()
    for i in range(6):crate(i)
    point('The crane',(-7.467,-5.666,1.912))
def cableway():
    for s in [-1,1]:
        with group((s*5.311,5.63,1.064)):
            for k in [-1,1]:
                beam((.377*k,0,0),(.073*k,0,6.716),.199,.237,umber)
            for h in [1.181,2.65,4.212,5.31,6.401]:box((0,0,h),(.735,.664,.17),oak,.021)
            box((0,0,6.961),(.196,2.213,.19),iron,.018)
            lantern((0,-.834,7.341),.945,2,False)
    for side in [-1,1]:
        y=5.63+side*.766
        path([(x,y,7.933-.916*(1-(x/5.31)**2)) for x in np.linspace(-5.31,5.31,32)],.036,ink,k=6)
        name='PostgreSQL' if side==1 else 'Redis'
        with joint('Mountain lift '+name,(0,y,0),anim=['tram',side],tag=name):
            col=red if side<0 else '25668c'
            for i in [-1,1]:
                disc((i*.215,0,.024),.137,.152,iron,k=16)
                disc((i*.215,-.083,.024),.061,.049,brass,k=10)
                beam((i*.194,0,-.03),(i*.302,0,-.512),.052,.098,umber)
            box((0,0,-.521),(1.702,1.011,.145),col,.056)
            box((0,0,-1.399),(1.56,.891,.528),col,.078)
            box((0,0,-1.661),(1.626,.91,.112),umber,.039)
            for i in [-1,1]:
                for j in [-1,1]:rod((.669*i,.382*j,-1.451),(.677*i,.388*j,-.491),.05,brass)
            if side==1:
                slonik()
                box((0,.451,-1.038),(1.309,.044,.987),col,.032)
                logo('PostgreSQL',(0,.479,-1.034),.776,white,180)
            else:
                for i in [-1,1]:window((.336*i,-.416,-.862),.481,.384,True,False,1)
                disc((0,-.561,-1.326),.354,.281,umber,k=32)
                disc((0,-.711,-1.335),.437,.094,brass,METAL,k=36)
                disc((0,-.762,-1.335),.404,.025,col,k=36)
                logo(name,(0,-.782,-1.335),.586,white)
            for j in [-1,1]:
                disc((j*.584,-.479,-1.418),.069,.114,brass,METAL,k=14)
                disc((j*.584,-.542,-1.418),.043,.026,'ffd69b',EMIT,k=14)
            box((0,0,-1.058),(1.167,.66,.596),'ffac43',.027,mode=EMIT)
def traffic():
    tug();skiff();crane();cableway()
    with joint('Express • Ollama',anim=['courier',0],tag='Ollama'):ollama()
    with joint('Express • RabbitMQ',anim=['courier',1],tag='RabbitMQ'):rabbitmq()
    with joint('Express • elePHPant',anim=['courier',2],tag='PHP'):elephpant()
    from bunting import orchestra
    orchestra()
    from parade import procession
    procession()
    # Each courier used to draw a random accent. Leave the remaining set untouched.
    for _ in range(3):rand()
