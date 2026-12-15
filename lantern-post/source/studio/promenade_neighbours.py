"""Original locals on the outside footpaths. Each has its own occupation
and distinctive silhouette, with feet planted in arc length along the path.
"""
from promenade_traffic import act,blink,circuit,stride,alternate
from promenade_marks import *
from promenade_quay import Y,Z,sides,teal,deep
from silhouette import upright,lock


def glaze_eye(p,hue='201a2a',size=1):
    with group(p,0,size):
        ball(O,(.029,.014,.046),hue,INK,k=16)
        ball((-.007,-.013,.016),(.008,.005,.01),paper,INK,k=10)


def leg(t,s):
    # Match stance speed to distance along the two straightaways.
    _,_,_,d,_=circuit(t,False)
    length=(4*11.39+tau*1.035)/88
    u=(d/length+(s+1)*.25)%1
    if u<.5:return math.asin(length*(u-.25)/.238),0
    v=2*(u-.5)
    y=length*(.25+.5*v-v*v*(3-2*v))
    return math.asin(y/.238),.094*sin(pi*v)**2


def walking_feet(name,tint,shoe,offset):
    for s in sides:
        with joint(name+' · shin '+str(s),(.082*s,0,0)) as shin:
            def swing(t,s=s):
                a,h=leg(t+offset,s)
                return dict(xyz=(0,0,.238*cos(a)+.066+h),euler=(a,0,0))
            act(shin,swing)
            cyl((0,0,-.104),.044,.212,tint,CLOTH,k=12,end=.064)
            for j in (0,1):
                cyl((0,0,-.149-.031*j),.055,.019,shoe if j else ivory,CLOTH,k=12)
            with joint(name+' · sole '+str(s),(0,0,-.238)) as foot:
                def heel(t,s=s):
                    a,h=leg(t+offset,s)
                    return dict(euler=(-a+.169*h/.094,0,0))
                act(foot,heel)
                box((0,-.026,-.046),(.139,.202,.035),ink,.013)
                ball((0,-.039,-.009),(.075,.111,.054),shoe,k=13)
                cyl((0,0,.018),.068,.066,shoe,k=14)
                cyl((0,0,.055),.073,.021,shoe,k=14)
                box((0,-.094,.026),(.077,.029,.019),paper,.006,r=(15,0,0))


def gait(t):
    _,_,_,d,_=circuit(t,False)
    return d/(4*11.39+tau*1.035)*88*tau


class Traveller:
    def body(self):pass
    def face(self):pass
    def cargo(self,s):pass

    def sleeve(self,s):
        with joint(self.name+' · mitten '+str(s),(.154*s,0,.047)) as arm:
            def loose(t):
                u=t+self.offset
                arc=.32*sin(gait(u))*s
                if s==self.carry:arc=-.902+.13*sin(tau*u/3)
                return dict(euler=(arc,-s*.316,.044*sin(tau*u/3)))
            act(arm,loose)
            path([(0,0,0),(s*.017,-.017,-.054),(s*.015,-.02,-.126),
                  (0,-.034,-.161)],.046,self.coat,CLOTH,9,4)
            cyl((0,-.031,-.158),.052,.033,self.lining,CLOTH,k=12)
            ball((0,-.04,-.208),(.052,.05,.061),self.gloves,k=12)
            ball((-s*.032,-.071,-.199),.023,self.gloves,k=10)
            self.cargo(s)

    def build(self):
        alternate(self.name,self.offset,False)
        with joint(self.name,(0,Y,Z),anim=['Neighbour'],tag=self.name) as root:
            act(root,lambda t:stride(t,self.offset,False))
            walking_feet(self.name,self.legs,self.shoe,self.offset)
            with joint(self.name+' · coat',(0,0,.421)) as torso:
                def bounce(t):
                    u=t+self.offset
                    a=gait(u)
                    return dict(xyz=(.011*cos(a),0,.028*cos(a*2)+.012),
                                euler=(.039*sin(tau*u/2),.047*cos(a),.068*sin(a)))
                act(torso,bounce)
                self.body()
                for s in sides:self.sleeve(s)
                with joint(self.name+' · head',(0,0,.304)) as head:
                    def turn(t):
                        u=t+self.offset;beat=tau*u/12
                        return dict(euler=(.043*cos(gait(u)*2+.37)+.121*cos(beat*3),
                                           .098*cos(beat*5),.43*sin(beat*2)+.132*cos(beat*7)))
                    act(head,turn)
                    self.face()

    def eyes(self,depth,w,h,dark=ink):
        with joint(self.name+' · eyelids',(0,depth,h)) as eyes:
            act(eyes,lambda t:blink(t,self.offset))
            for s in sides:glaze_eye((w*s,0,0),dark)


class Kettle(Traveller):
    name='Captain Kettle'
    offset=6.764
    legs='374657';shoe='be6237';gloves='9d5834';carry=-1
    coat='1b7974';lining='e8b879'

    def body(self):
        # A little ceramic tea caddy with a peacock-blue apron.
        upright([(-.197,.102,.094,0,0),(-.17,.161,.129,0,0),
                 (-.054,.18,.151,0,0),(.053,.168,.134,0,0),
                 (.121,.126,.101,0,0),(.149,.101,.086,0,0)],self.coat,10,.79)
        box((0,-.128,-.032),(.192,.044,.193),'bddcc4',.019,mode=CLOTH)
        for s in sides:
            path([(.075*s,-.14,.008),(.079*s,-.107,.092),(.077*s,0,.126),
                  (.076*s,.118,.066)],.01,self.lining,CLOTH,7,3)
            ball((.037*s,-.151,-.034),(.03,.008,.05),teal,r=(0,34*s,0),k=10)
        cyl((0,0,.136),.135,.07,'ce5336',CLOTH,k=20)
        with joint('Tea towel',(0,.127,.147)) as towel:
            act(towel,lambda t:dict(euler=(.227*sin(tau*t*2),.24,.15*sin(tau*t))))
            for s in sides:
                box((.045*s,.061,-.049),(.083,.031,.188),'ce5336',.012,(45,-17*s,0),CLOTH)
                box((.062*s,.124,-.098),(.088,.011,.019),ivory,.005,(45,-17*s,0),CLOTH)

    def face(self):
        profile(O,[(-.149,.099),(-.136,.157),(-.098,.202),(-.04,.219),
                   (.03,.215),(.09,.19),(.14,.155),(.145,.128)],'0f646a',GLAZE,24)
        for h,r,col in [(-.135,.166,brass),(.113,.182,self.lining),(.134,.161,ink)]:
            cyl((0,0,h),r,.018,col,METAL,k=28)
        # The curved copper spout and loop handle live in the same rig.
        lock([(-.134,0,-.069,.064),(-.193,0,-.065,.062),(-.239,0,-.038,.051),
              (-.257,0,.04,.031),(-.289,0,.072,.03),(-.307,0,.074,.033)],
             'c57538',normal=(0,1,0),finish=METAL)
        cyl((-.302,0,.078),.038,.018,brass,METAL,k=14,r=(0,-48,0))
        cyl((-.31,0,.085),.026,.005,deep,k=14,r=(0,-48,0))
        path([(.141,0,.068),(.232,0,.102),(.279,0,.073),(.282,0,-.018),
              (.247,0,-.087),(.157,0,-.08)],.02,brass,METAL,8,4)
        ball((0,-.176,-.01),(.179,.062,.119),'ffe1ac',k=18)
        self.eyes(-.232,.072,.003)
        for s in sides:
            hoop((.073*s,-.243,-.001),.059,.007,'a04c2c',METAL,k=18)
            ball((s*.102,-.219,-.063),(.024,.011,.011),'ee9372',k=9)
            path([(0,-.252,-.06),(.032*s,-.25,-.047),(.066*s,-.246,-.067),
                  (.107*s,-.23,-.059,.16)],.016,'592c23',VELVET,7,4)
        rod((-.02,-.247,0),(.02,-.247,0),.007,'a04c2c',METAL,7)
        with joint('Copper kettle lid',(0,0,.138)) as lid:
            def boil(t):
                f=max(0,sin(tau*t/3))**9
                return dict(xyz=(0,0,.035*f),euler=(0,.139*f*sin(tau*t*4),0))
            act(lid,boil)
            profile(O,[(-.003,.158),(.014,.174),(.038,.147),(.067,.084),(.075,.037)],
                    self.coat,GLAZE,24)
            cyl((0,0,.014),.176,.011,brass,METAL,k=24)
            ball((0,0,.099),(.046,.046,.033),brass,METAL,k=12)

    def cargo(self,s):
        if s!=self.carry:return
        with group((0,-.086,-.217),(55,0,0)):
            cyl(O,.091,.021,brass,METAL,18)
            cyl((0,0,.059),.046,.087,'ffe2af',k=16,end=.062)
            cyl((0,0,.103),.055,.004,umber,k=16)
            hoop((.059,0,.065),.033,.008,'ffe2af',k=16)


class Pomelo(Traveller):
    name='Pomelo Scout'
    offset=21.48
    legs='1e414c';shoe='17666c';gloves='ffb44c';carry=1
    coat='357a73';lining='ffd887'

    def body(self):
        upright([(-.184,.154,.11,0,0),(-.137,.195,.137,0,.01),
                 (.012,.177,.154,0,0),(.115,.141,.133,0,0),
                 (.152,.084,.088,0,0)],self.coat,10,.66,CLOTH)
        for s in sides:
            box((.098*s,-.122,-.08),(.11,.038,.107),'3a9881',.014,(0,0,14*s),CLOTH)
            ball((.108*s,-.142,-.064),.014,brass,METAL,k=8)
        path([(.114,.015,.116),(.064,-.141,.045),(-.081,-.134,-.066),(-.163,-.066,-.126)],
             .024,self.lining,CLOTH,7,4)
        # Back basket of oranges and tucked pruning shears.
        box((0,.144,.021),(.276,.143,.251),'986133',.021,mode=WOOD)
        for i in range(4):box((0,.151,-.081+i*.071),(.291,.153,.027),maple,.005,mode=WOOD)
        for i in (-1,0,1):
            p=(.093*i,.162,.169+.031*(i==0))
            ball(p,.055,orange if i else gold,k=11)
            with group(p):
                ball((.023,0,.053),(.041,.016,.011),moss,r=(0,-33,0),k=9)
        cyl((0,0,.115),.154,.073,'f2b929',CLOTH,18)

    def face(self):
        upright([(-.182,.079,.079,0,0),(-.146,.177,.164,0,0),(-.069,.217,.205,0,0),
                 (.035,.224,.211,0,0),(.132,.186,.174,0,0),(.183,.123,.116,0,0),
                 (.186,.039,.046,0,0)],'f77f21',12,.86,FLEECE)
        ball((0,-.151,-.047),(.186,.071,.114),'ffda87',k=18)
        self.eyes(-.217,.069,-.027,'371e29')
        for s in sides:
            for j in range(3):
                ball((s*(.089+.017*j),-.212+.009*j,-.086+.013*(j%2)),.007,'d97138',k=8)
            # Small fruit-sticker headphones.
            with group((.208*s,.004,-.015),90*s):
                disc(O,.084,.052,'2a4651',METAL,k=16)
                disc((0,-.032,0),.066,.031,'f1dcac',k=16)
                disc((0,-.051,0),.037,.019,red,k=16)
        path([(-.036,-.225,-.092,.6),(-.008,-.222,-.107),(.024,-.222,-.099,.6)],
             .007,'632428',INK,7,3)
        rod((0,0,.162),(.027,.021,.269),.021,umber,WOOD,9,end=.014)
        with joint('Citrus sprig',(0,0,.211)) as leaf:
            act(leaf,lambda t:dict(euler=(.084*sin(tau*t*2),.193*sin(tau*t*2.5),.13)))
            lock([(0,0,.017,.023,.014),(-.057,.002,.071,.069,.024),
                  (-.128,.003,.077,.071,.021),(-.189,.004,.039,.044,.014),
                  (-.229,0,.012,.006,.005)],'68a62e',normal=(0,1,0),finish=CLOTH)
            path([(0,-.005,.039),(-.103,-.027,.077),(-.2,-.013,.031,.32)],.006,
                 'b1d455',CLOTH,6,3)
            ball((.072,.006,.056),(.079,.036,.022),'8fc249',r=(0,-27,0),k=12)

    def cargo(self,s):
        if s!=self.carry:return
        with group((0,-.074,-.199),(59,0,0)):
            rod((0,0,-.099),(0,0,.196),.009,brass,METAL,8)
            with joint('Solar pinwheel',(0,-.024,.198)) as wheel:
                act(wheel,lambda t:dict(euler=(0,tau*t*1.25+.18*sin(tau*t),0)))
                for j in range(5):
                    with group(O,(0,72*j,0)):
                        prism([(0,.006),(-.061,.038),(-.028,.102),(.024,.069)],0,.014,
                              [gold,red,turq,ivory,orange][j],CLOTH)
                disc((0,-.011,0),.022,.016,brass,METAL,k=12)


class Nimbus(Traveller):
    name='Nimbus Gardener'
    offset=31.516
    legs='392645';shoe='eb8845';gloves='664275';carry=1
    coat='8953a1';lining='f4c869'

    def body(self):
        # A coat that flares like a small flower, with a scalloped yoke.
        profile(O,[(-.174,.168,.166),(-.168,.196,.159),(-.151,.189,.161),
                   (-.072,.17,.139),(.074,.152,.128),(.146,.101,.09)],self.coat,CLOTH,k=20)
        profile(O,[(-.165,.194,.162),(-.143,.194,.165)],self.lining,CLOTH,k=20)
        for i in range(3):ball((0,-.149+i*.008,.037-i*.053),.016,brass,METAL,k=8)
        for i in range(10):
            t=tau*i/10
            ball((.128*sin(t),.11*cos(t),.081),(.069,.046,.058),'96cccd',r=-36*i,k=11)
        # Canvas seed pack bearing a raised five-point flower.
        box((0,.145,.013),(.226,.141,.203),'943f57',.019,mode=CLOTH)
        with group((0,.221,.031),180):
            for j in range(5):
                with group(O,(0,j*72,0)):
                    ball((0,-.005,.033),(.017,.007,.032),ivory,k=8)
            disc((0,-.01,0),.02,.015,orange,k=10)
        for j in (-1,1):
            path([(.071*j,.173,.063),(.081*j,.187,.169),(.112*j,.207,.208)],
                 .011,'427358',WOOD,6,3)
            for turn in (-1,1):
                ball((.12*j+.028*turn,.213,.221),(.022,.026,.052),'69a861',
                     r=(0,turn*41,0),k=10)

    def face(self):
        ball(O,(.197,.191,.181),'534568',VELVET,k=18)
        ball((0,-.063,-.026),(.166,.147,.139),'2c3454',k=18)
        self.eyes(-.195,.071,-.031,'ffda74')
        for s in sides:ball((s*.114,-.162,-.082),(.024,.013,.012),'f48085',BLUSH,k=10)
        path([(-.028,-.201,-.087),(0,-.203,-.099),(.028,-.201,-.087)],
             .007,'f9c1a0',INK,k=6,smooth=4)
        # A puff of weather, with tiny brass drops on articulated threads.
        ball((0,.01,.173),(.234,.196,.104),'cae4e8',k=18)
        for j in range(7):
            t=j*tau/7
            ball((.162*sin(t),.137*cos(t),.124+.014*cos(3*t)),
                 (.101,.092,.078+.016*sin(2*t)),'d6edeb',k=15)
        ball((-.093,.008,.215),(.11,.119,.091),'f2f5df',k=16)
        ball((.059,.026,.22),(.132,.124,.119),'e2f1e2',k=16)
        for s in sides:
            with joint('Drizzle '+str(s),(.221*s,-.012,.127)) as drop:
                act(drop,lambda t,s=s:dict(euler=(.32*sin(tau*t*2+s),-.18*s,.095)))
                cyl((0,0,-.08),.004,.141,brass,METAL,6)
                profile((0,0,-.167),[(-.041,.016),(-.028,.031),(-.008,.032),(.044,.006)],
                        self.lining,METAL,k=12)

    def cargo(self,s):
        if s!=self.carry:return
        # A tiny rosette in a terracotta pot. Centre it on the gardener's palm.
        with group((0,-.089,-.194),(54,0,0)):
            cyl(O,.049,.112,'c05a42',k=14,end=.071)
            cyl((0,0,.049),.078,.026,'f48d58',k=14)
            cyl((0,0,.065),.066,.013,umber,k=14)
            for j in range(6):
                with group(O,j*60):
                    ball((.034,0,.105),(.052,.025,.024),'69985b',r=(0,-38,0),k=10)
            ball((0,0,.127),(.027,.027,.05),'de6286',k=11)


class Spindle(Traveller):
    name='Clockwork Spindle'
    offset=43.117
    legs='4d394b';shoe='964b3c';gloves='562a29';carry=-1
    coat='bc3740';lining='efac5f'

    def body(self):
        upright([(-.187,.126,.116,0,0),(-.157,.171,.149,0,0),
                 (.066,.147,.132,0,0),(.106,.172,.143,0,0),(.141,.134,.131,0,0)],
                self.coat,10,.65,METAL)
        for i in range(3):
            for s in sides:
                ball((.063*s,-.135,.053-i*.075),.013,brass,METAL,k=8)
            box((0,-.135-i*.004,.053-i*.075),(.119,.012,.012),self.lining,.003)
        cyl((0,0,.104),.168,.028,brass,METAL,16)
        disc((0,.157,0),.061,.081,ink,METAL,k=14)
        with joint('Wind-up key',(0,.244,-.018)) as key:
            act(key,lambda t:dict(euler=(0,tau*t/2-.21*sin(tau*t),0)))
            disc(O,.027,.111,brass,METAL,k=12)
            for s in sides:hoop((.055*s,.057,0),.054,.012,gold,METAL,k=16)

    def face(self):
        # A marching music box with a mahogany head and a pair of gold keys.
        upright([(-.174,.118,.121,0,0),(-.141,.193,.151,0,0),
                 (-.117,.201,.164,0,0),(.078,.204,.161,0,0),
                 (.126,.167,.136,0,0)],'9c4834',12,.37,WOOD)
        box((0,-.162,-.051),(.321,.043,.189),'ffd998',.018,mode=WOOD)
        self.eyes(-.187,.079,-.043)
        ball((0,-.191,-.07),(.028,.029,.024),'ca4636',k=10)
        for s in sides:
            ball((s*.115,-.188,-.099),(.021,.011,.016),'ed855c',k=9)
            with group((s*.198,0,-.042),s*90):
                disc(O,.083,.041,brass,METAL,18)
                disc((0,-.023,0),.069,.011,'443041',k=16)
                for j in (-1,0,1):
                    box((.026*j,-.03,0),(.011,.012,.047 if j else .081),self.lining,.003)
        profile((0,0,.044),[(0,.228,.214),(.032,.223,.211),(.062,.192,.181),
                            (.199,.202,.19),(.221,.184,.171)],'263353',CLOTH,k=20)
        for h,r in ((.096,.195),(.228,.203)):cyl((0,0,h),r,.017,brass,METAL,k=20)
        disc((0,-.185,.173),.053,.021,brass,METAL,16)
        disc((0,-.201,.173),.036,.014,self.coat,GLAZE,16)
        with joint('Brass metronome',(.131,.006,.239)) as hat:
            act(hat,lambda t:dict(euler=(.169*sin(tau*t*2),.2+.17*sin(tau*t),0)))
            rod((0,0,0),(0,0,.156),.009,brass,METAL,k=8)
            ball((0,0,.147),(.052,.049,.086),self.coat,VELVET,k=14)
            cyl((0,0,.078),.032,.035,brass,METAL,12)

    def cargo(self,s):
        if s==self.carry:
            with group((0,-.053,-.211),(52,0,0)):
                rod((0,0,-.27),(0,0,.234),.013,brass,METAL,10)
                ball((0,0,.225),.043,brass,METAL,k=12)
                cyl((0,0,-.259),.027,.041,ink,WOOD,10)


def neighbours():
    for spec in (Kettle,Pomelo,Nimbus,Spindle):spec().build()
