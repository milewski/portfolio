from fleet import *
from forge import gramophone
from angler import android,electronics
from office import ferris,ledger
from copter import chassis,deck
from keyboard import moonlander
from ultragear import ultragear
from valley import spring
def tub(p,r=.424,c=oak,lid=True):
    with group(p,0,r):
        profile(O,[(0,.84),(.124,.888),(.598,.991),(1.282,1.009),(1.882,.888),(2,.842)],c,WOOD,16)
        for z,w in [(.155,.929),(.554,1),(1.472,1),(1.872,.918)]:cyl((0,0,z),w,.111,iron,METAL,16)
        cyl((0,0,1.967 if lid else 1.751),.861,.059,maple if lid else ink,k=16)
        if lid:
            for k in [-1,0,1]:box((0,.321*k,1.999),(1.531,.026,.019),umber)
def stool(x,y,z,d=.56):
    for i in [-1,1]:
        for j in [-1,1]:
            beam((x+.237*i,y+.227*j,z),(x+.182*i,y+.168*j,z+d),.11,.101,umber)
    cyl((x,y,z+d-.063),.431,.142,maple,WOOD)
def pot(p,r=.34,green=True):
    with group(p,0,r):
        profile(O,[(0,.643),(.287,.86),(.871,1.01),(1.25,.967),(1.468,.77),(1.49,.94),(1.681,.944),(1.701,.799)],pick(['93452d','bb5431','276b77']),STONE)
        cyl((0,0,1.613),.846,.041,umber)
        if green:
            for j in range(11):
                a=j*tau/11
                with group((.278*cos(a),.278*sin(a),1.541),j*360/11):
                    h=rng(1.219,2.476)
                    path([(0,0,0,.52),(.374,0,h*.63,1),(.63,0,h*.771,.81),(1.012,0,h,.023)],.189,pick(spring),LEAF,smooth=3)
                    if j%3==0:ball((.988,0,h),.246,pick([gold,orange,red,ivory]),k=10)
def bench(p,width,d=.839,h=.848):
    with group(p):
        for i in [-1,1]:
            for j in [-1,1]:
                box((i*(width*.5-.153),j*d*.373,h/2),(.127,.131,h),umber,.029,mode=WOOD)
        box((0,0,h-.076),(width,d,.152),maple,.034,mode=WOOD)
        box((0,0,h-.245),(width-.255,d-.102,.26),oak,.024,mode=WOOD)
        for i in [-1,1]:
            box((i*.198*width,-d*.474,h-.263),(.347*width,.041,.173),paint,.016)
            disc((i*.198*width,-d*.51,h-.243),.037,.071,brass,k=10)
def fish(p,k=1):
    with group(p,0,k):
        profile(O,[(-.498,.033,.029),(-.29,.154,.114),(.017,.182,.144),(.271,.134,.119),(.347,.036,.061)],orange,k=14)
        ball((0,-.077,.104),(.183,.092,.191),ivory,k=12)
        for s in [-1,1]:
            ball((.107*s,-.117,.212),.044,black,k=10)
            ball((.166*s,-.021,-.099),(.057,.084,.177),gold,r=(0,-39*s,0),k=10)
            ball((s*.081,0,-.524),(.073,.064,.163),red,r=(0,-37*s,0),k=10)
def fishery():
    with joint('Canal angler',(7.359,-5.359,.542),-14):
        stool(0,0,0,.466)
        android()
        tub((.939,.127,.005),.337,oak,False)
        for i in range(3):
            hoop((.989,.127,.656+.044*i),.244-.038*i,.028,'e8b26b',turn=(90,0,0),k=24)
        ball((.927,.049,.812),.079,'f1eee2',k=16)
        ball((.926,.049,.86),(.074,.074,.053),red,k=16)
        rod((.927,.049,.753),(.924,.049,.994),.013,umber)
        with joint('Bamboo rod',(-.391,-.482,.99),anim=['pole']):
            path([(.182,.126,-.079,.98),(-.517,-.221,.336,.87),(-1.269,-.477,.561,.61),(-2.058,-.706,.566,.41)],.043,oak,WOOD,8,5)
            for k in range(3):ball((-k*.452,-k*.179,k*.236),.064,brass,METAL)
            disc((-.316,-.187,.107),.139,.109,iron)
            disc((-.316,-.254,.107),.091,.038,gold)
            with joint('Reel',(-2.058,-.706,.566),anim=['line']):
                rod(O,(0,0,-1),.009,'fff3ca',k=5)
                ball((0,0,-.985),(.068,.071,.039),red,k=10)
            with joint('The catch',(-2.058,-.706,.566),anim=['fish']):fish((0,0,-.318),.85)
        for j in range(3):
            with joint('Ripple',(0,-1.277,-.51),anim=['rings',j]):
                hoop(O,1,.018,'9bffed',FOAM,(90,0,0),k=30)
        for j in range(7):
            with joint('Splash',(0,-1.201,-.506),anim=['splash',j]):
                ball(O,(.041,.055,.107),'ccfffb',FOAM,k=10)
    electronics()
    point('Angler',(7.207,-5.933,1.763))
def printer(p):
    # Four side spindles staggered vertically, each parallel to the X axis.
    with group(p,-9,.859,'Snapmaker U1'):
        shade='d9dbd7';scaff='30323e'
        box((0,0,.096),(1.739,1.79,.176),scaff,.034)
        box((0,.817,.984),(1.766,.14,1.916),shade,.046)
        for side in [-1,1]:
            box((side*.827,.005,1.006),(.122,1.77,1.937),shade,.038)
            box((side*.733,-.857,.969),(.118,.14,1.798),scaff,.013)
            for j in range(2):
                a=.342 if j else -.351;z=.548+.851*j
                c=['de4433','395c69'] [j] if side<0 else ['d79f28','32958e'][j]
                rod((.889*side,a,z),(1.244*side,a,z),.101,scaff,METAL,k=16)
                rod((.932*side,a,z),(1.19*side,a,z),.299,c,k=26)
                for u in [.923,1.198]:
                    rod((u*side,a,z),((u+.024)*side,a,z),.376,'d8ac78',WOOD,k=30)
                rod((1.223*side,a,z),(1.311*side,a,z),.113,ink,k=18)
                rod((1.311*side,a,z),(1.339*side,a,z),.073,white,k=18)
                with joint('Filament spool',(1.226*side,a,z),anim=['spool',j+(2 if side>0 else 0),side]):
                    for k in range(6):
                        dy=.254*cos(k*tau/6);dz=.254*sin(k*tau/6)
                        rod((0,dy,dz),(.009*side,dy,dz),.064,tint(c,.48),k=10)
                    rod((0,-.114,0),(.017*side,-.189,0),.029,paper,k=9)
                path([(side*1.047,a,z+.224),(side*.987,.642,z+.373),(side*.97,.849,1.852)],.016,c,smooth=5)
        for dz in [.21,1.881]:box((0,-.864,dz),(1.763,.167,.248),shade,.029)
        logo('snapmaker',(-.301,-.959,1.881),.588,ink,tag='Snapmaker U1')
        box((.521,-.958,1.884),(.377,.038,.17),ink,.019)
        for j in range(4):
            box((.406+j*.068,-.979,1.88),(.036,.011,.096),[red,white,brass,larch][j],mode=EMIT)
            x=(j-1.5)*.347
            box((x,.651,1.654),(.302,.114,.284),iron,.025)
            box((x,.584,1.608),(.223,.028,.085),[red,white,brass,larch][j],.01)
            path([(x,.65,1.782),(x,.61,2.329),(.74*x,.394,2.587),(.423*x,-.053,2.612),(.297*x,-.173,2.234),(.302*x,-.138,1.845)],.022,ink,smooth=4)
        # Pairs of guide rods constrain the build plate. The carriage moves
        # in XY only. Each new band is deposited at a fixed nozzle height.
        for s in [-1,1]:
            for y in [.625,-.624]:
                cyl((s*.725,y,.958),.028,1.656,'a0b7c1',METAL,12)
            box((s*.682,0,1.62),(.061,1.461,.094),iron,.015)
            cyl((s*.631,.648,.918),.041,1.5,iron,k=12)
        with joint('Build plate',(0,0,.702),anim=['bed']):
            box((0,0,-.081),(1.395,1.397,.106),slate,.018)
            box((0,-.094,-.023),(1.349,1.295,.036),brass,.009)
            for side in [-1,1]:
                box((.652*side,-.594,-.171),(.115,.117,.171),black,.021)
                box((.652*side,.592,-.171),(.139,.211,.212),iron,.011)
            box((.008,-.738,-.115),(.365,.041,.211),ocean,.022)
            logo('Blender',(.008,-.763,-.12),.184,'ffae4e')
        with joint('Carriage',(0,.064,1.553),anim=['gantry']):
            for dz in [0,.097]:
                rod((-.693,0,dz),(.693,0,dz),.031,'b0b9c1',METAL,k=12)
            for s in [-1,1]:
                box((.652*s,0,.038),(.122,.132,.224),ink,.017)
        with joint('Tool head',(0,-.132,1.217),anim=['tool']):
            box((0,-.038,.234),(.273,.169,.347),'424753',.036)
            disc((0,-.139,.249),.107,.051,ink,k=14)
            cyl((0,0,.05),.018,.097,brass,METAL,k=16,end=.037)
            box((0,-.179,.374),(.194,.023,.039),'66d6e2',mode=EMIT)
        logo('U1',(-.601,-.963,.219),.193,ink,tag='Snapmaker U1')
def tinker():
    with joint('Print shed',(10.936,-3.241,1.051),0):
        bench(O,2.492,1.71,.512)
        printer((0,0,.516))
        tub((-1.354,-.666,0),.208)
        for i,c in enumerate([red,larch,orange]):
            cyl((-1.354,-.666,.481+.123*i),.139,.104,c,k=20)
            cyl((-1.354,-.666,.541+.123*i),.163,.023,umber,k=20)
    from avionics import receiving_house
    chassis();deck();receiving_house()
    point('Print shed',(10.71,-3.557,2.219))
def seller():
    # Books, ceramic jars, lit chimney counter and a hand-operated press.
    with joint('Parcel desk',(-7.508,-3.542,1.064),9):
        from avionics import cabinet
        cabinet()
        ferris();ledger()
        placard('pnpm',(-1.012,-1.204,.441),0,.444,'b65c22')

    with joint('Machine room',(-10.553,-4.007,1.067),6):
        bench((-.127,-.289,0),3.004,1.167,.713)
        from typist import drafting_stool
        seat=(.401,.758,.679)
        yaw,scale=-8,1.164
        critter('sloth',seat,yaw,scale,'12a78c','','type','Unsloth',ocean)
        # The boots, footboard and rolled edge share a single seat datum.
        with group(seat,yaw,scale):
            with joint('Drafting stool'):
                drafting_stool(seat[2]/scale)
        ultragear()
        with group((-1.36,-.622,.785),10,.54):
            box(O,(.913,.612,.259),ink,.035)
            # The T3 terminal rests on a small disk drive with an eject button.
            box((0,-.292,0),(.842,.089,.219),slate,.016)
            box((-.084,-.341,.027),(.552,.021,.045),ink,.009)
            box((.313,-.342,-.017),(.094,.044,.063),maple,.01)
            disc((-.36,-.345,-.056),.014,.024,'7af6cb',EMIT,k=10)
        with group((-1.36,-.622,.855),10,.448,'T3 Code'):
            box((0,0,.464),(.936,.592,.847),'ead5a0',.068)
            box((0,-.299,.495),(.781,.087,.533),ink,.032)
            logo('T3',(0,-.348,.538),.44,paper,tag='T3 Code')
            for i in range(6):box((-.291+i*.111,-.352,.321),(.057,.012,.029),pick([gold,turq,red]),mode=EMIT)
            for i in range(6):box((-.287+.116*i,0,.901),(.06,.38,.038),slate)
        moonlander()
        with group((.383,-.88,.596),scale=.865,tag='ZSA Moonlander'):
            box(O,(.882,.077,.299),ocean,.03)
            logo('ZSA',(0,-.045,.058),.214,'bce5ef',tag='ZSA Moonlander')
            logo('Moonlander',(0,-.045,-.058),.726,paper,tag='ZSA Moonlander')
        with joint('Machine room • marigolds'):
            pot((-1.994,.125,0),.184)
    point('Post office',(-9.127,-3.784,2.378))
def bazaar():
    with joint('Farm stand',(8.013,-3.036,1.077),-7):
        bench((0,0,0),2.794,.898,.741)
        with group((0,.032,.822),0,.958):gramophone()
        for j,col in enumerate([red,'eb9129','95b849']):
            x=(j-1)*.829
            if j==1:
                for _ in range(27):rand()
                continue
            x*=1.364
            box((x,0,.809),(.465,.618,.131),paint,.023)
            for s in [-1,1]:box((x,.321*s,.892),(.463,.058,.188),oak,.022)
            for k in range(9):
                v=x+(k%3-1)*.135;u=(k//3-1)*.199;h=.994+rng(-.036,.047)
                ball((v,u,h),rng(.11,.141),tint(col,rng(.94,1.09)),k=10)
                ball((v+.027,u,h+.106),(.079,.043,.046),moss,k=8)
        placard('Raspberry Pi',(0,-.486,.463),0,.637,'9d2544')
        tub((1.767,.042,.007),.31)
        pot((-1.658,.249,0),.364)
    with joint('Letter reader',(12.923,-3.695,1.049),-15):
        stool(0,0,0,.533)
        critter('owl',(0,0,.553),-16,1.193,'9a3d22','goggles','read')
        for k in range(4):
            box((-.692,.012,.117+k*.173),(.712,.548,.164),[ocean,red,maple,larch][k],.033,7*k)
            box((-.692,.011,.127+k*.173),(.724,.559,.104),ivory,.021,7*k)
        pot((.082,.821,.0),.221)
    crate_stack(-4.346,-1.52,1.063,[('','38623e'),('','d76324'),('Three.js',ocean)],-42,.468)
    crate_stack(6.461,-.739,1.076,[('','1c4b69'),('Svelte','ba4623'),('WebAssembly','584688')],-18,.669)
    crate_stack(-4.958,-5.53,.546,[('NixOS','467598'),('Ansible',ocean),('Caddy','247889')],9,.626)
    for p in [(-11.9,-2.863,1.056),(-7.279,-2.442,1.062),(-4.176,-.591,1.069),(12.047,-1.733,1.065),(9.51,-2.267,1.065)]:
        pot(p,rng(.209,.347))
def markets():
    fishery();tinker();seller();bazaar()
