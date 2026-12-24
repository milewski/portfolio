"""Articulated couriers and their neighbours on the Lantern Line."""
from promenade_marks import *
from silhouette import upright, lock, quilt
from promenade_quay import plan, Y, Z, sides, deep, postblue, teal
actions={}


def act(uid,pose):
    actions[uid]=pose


def ease(x):
    q=max(0,min(1,x))
    return q*q*(3-2*q)


def hoist(t,side):
    # Blender preview of the timed order. The viewer scrubs this same
    # travel on demand when Moby or a piloted drone reaches the channel.
    start,raised,release,end=plan['liftWindows'][int(side>0)]
    return 3.90*ease((t-start)/(raised-start))*ease((end-t)/(end-release))


# Each courier slows into the return bend and eases back onto the straight.
# Both wheels are driven by integrated distance, including at the loop seam.
def circuit(t,rider=True,yielding=False):
    half,turn,end,r=(12,1.98,11.39,.404) if rider else (24,3.16,11.39,1.035)
    straight=half-turn;length=2*end;curve=pi*r
    leg=math.floor(t/half);age=t-leg*half
    sign=1 if leg%2==0 else -1
    if age<straight:
        # Match first derivative where the tangent meets the semicircle.
        u=age/straight;speed=curve/turn
        dist=speed*age+(length-speed*straight)*ease(u)
        x=-end+dist;y=-r;az=pi/2
        # Give the express letters the centre lane. Keep the original
        # longitudinal speed, curving back into both normal market turns
        # before reaching the tea stall or the charging booth.
        if yielding:
            outer=.758 if rider else 1.462
            gate=ease((10.034-abs(x))/1.833)
            # The relief lanes narrow at the three bridgeheads to
            # skirt the lamp standards without losing wheel contact.
            if sign>0:gate*=.244+.756*ease((abs(x)-1.185)/1.36)
            y-=(outer-r)*gate
    else:
        u=(age-straight)/turn;a=pi*u
        dist=length+curve*u
        x=end+r*sin(a);y=-r*cos(a);az=pi/2+a
    bend=ease((age-straight+.36)/.67)*ease((half+.36-age)/.67)
    if age<.36:bend=ease((.36-age)/.67)
    return x*sign,y*sign,az+pi*leg,dist+(length+curve)*leg,bend


def stride(t,offset,riding):
    x,y,yaw,_,_=circuit(t+offset,riding)
    return dict(xyz=(x,y,.004),euler=(0,0,yaw))


def alternate(name,offset,riding):
    # Separate guide empties keep the emergency lanes editable without
    # duplicating the cast. The player blends their positions on the alarm.
    def passing(t):
        x,y,_,_,_=circuit(t+offset,riding,True)
        return dict(xyz=(x,y,.004))
    with joint(name+' · outside lane',(0,Y,Z),anim=['Passing line']) as uid:
        act(uid,passing)


def exit_marker(distance):
    # One metre of travel per second of guide time. Both the little letters
    # and the parcels round the bend onto the sloped approaches to the lifts.
    d=min(distance,14.75)
    radius=1.13;entry=plan['lane']-radius
    arc=max(0,min(pi/2,(d-entry)/radius))
    x=min(entry,d)+radius*sin(arc)
    y=radius*(1-cos(arc))+max(0,d-entry-radius*pi/2)
    north=plan['waterfront']+plan['halfWidth']
    dz=max(0,y-plan['halfWidth'])*(plan['crest']-Z)/(north-plan['foot'])
    return dict(xyz=(x,y,dz),euler=(0,0,arc))


def blink(t,phase):
    u=(t+phase)%4
    v=(t+phase+1.45)%12
    return dict(scale=(1,1,max(.058,1-min(1,max(
        ease((.108-abs(u-1.51))/.084),ease((.103-abs(v-3.15))/.087))))))


def brand(label,p,turn,width):
    with group(p,turn,width):
        if label=='Meituan':
            sign('美团外卖',(0,0,-.047),.924,'332431')
            for s in sides:
                ball((.059*s,0,.127),(.038,.008,.082),'302239',r=(0,s*28,0),k=12)
        else:
            sign('饿了么',(.123,0,-.011),.621,white)
            # Curved white delivery wing on the blue cold bag.
            with group((-.347,0,-.014)):
                path([(.113,0,.002),(.055,0,.088),(-.051,0,.093),(-.11,0,.014),
                      (-.077,0,-.074),(.023,0,-.102),(.108,0,-.052)],.028,white,INK,8,4)
                path([(.107,0,.006),(-.027,0,-.023)],.023,white,INK)


class Scooter:
    def __init__(self,blue):
        self.blue=blue
        self.label='Ele.me' if blue else 'Meituan'
        self.tint='229ee4' if blue else 'ffc11f'
        self.accent='0a699e' if blue else 'cd6917'
        self.lining='c8f6ff' if blue else 'fff0a7'
        self.face='f5bd82' if blue else 'b56c42'
        self.hair='351f29' if blue else '251c23'
        self.boot='202936' if blue else '44272a'
        self.offset=4.316 if blue else 16.316
        # Round a whole trip to a whole number of wheel turns.
        self.tyre=(11.39*4+.404*tau)/(43*tau)

    def local(self,t):
        return t+self.offset

    def chassis(self):
        # Monocoque step-through, a tucked footboard and a flared front apron.
        upright([(.181,.077,.219,0,.247),(.212,.162,.261,0,.259),
                 (.349,.202,.281,0,.251),(.446,.201,.257,0,.237),
                 (.489,.168,.256,0,.218),(.498,.153,.217,0,.216)],self.tint,12,.64)
        box((0,-.089,.21),(.317,.495,.085),self.accent,.039,mode=METAL)
        box((0,-.112,.25),(.299,.438,.032),'222739',.012)
        for s in sides:
            box((s*.149,-.112,.221),(.018,.414,.029),'b1c4bc',.007,mode=METAL)
            with group((s*.182,.285,.361),90*s):
                ball(O,(.208,.046,.086),self.accent,k=16)
                for i in range(3):box((.123-i*.022,-.029,.014),(.014,.027,.064),deep,.003,(0,-19,0))
                path([(-.124,-.047,-.017),(-.029,-.051,-.001),(.047,-.049,.014)],.011,
                     'bde7e8' if self.blue else 'ffe082',METAL,7,3)
        upright([(.181,.108,.052,0,-.241),(.206,.141,.059,0,-.259),
                 (.311,.177,.076,0,-.313),(.461,.186,.09,0,-.361),
                 (.557,.187,.079,0,-.398),(.649,.165,.064,0,-.393),
                 (.688,.118,.047,0,-.373),(.699,.067,.023,0,-.367)],self.tint,12,.65)
        for s in sides:
            path([(.127*s,-.296,.218),(.164*s,-.369,.328),(.171*s,-.423,.48),
                  (.166*s,-.443,.582),(.134*s,-.431,.643)],.011,self.lining,METAL,8,4)
            ball((s*.123,-.464,.547),(.025,.02,.047),orange,k=12)
            ball((s*.123,-.475,.553),(.019,.014,.029),'ffbe32',EMIT,k=10)
        for j in range(3):
            box((0,-.478+.011*j,.532-.034*j),(.144-.022*j,.021,.014),self.accent,.005,(-12,0,0))
        disc((0,-.475,.606),.037,.012,'eff8e3',METAL,k=20)
        disc((0,-.484,.606),.027,.008,self.accent,k=16)
        # Two-up saddle and backrest.
        upright([(.475,.097,.173,0,.132),(.49,.182,.228,0,.118),
                 (.538,.185,.238,0,.117),(.566,.139,.214,0,.119),
                 (.574,.102,.167,0,.114)],'42282e',12,.57,VELVET)
        for s in sides:
            path([(.149*s,-.06,.507),(.178*s,.077,.505),(.166*s,.266,.51),
                  (.104*s,.32,.516)],.011,'c48258',CLOTH,6,3)
            rod((.127*s,.254,.421),(.173*s,.614,.534),.021,iron,METAL,10)
            rod((.131*s,.526,.353),(.173*s,.613,.534),.013,iron,METAL,10)
        box((0,.478,.517),(.44,.414,.054),'273848',.018,mode=METAL)
        box((0,.554,.375),(.238,.077,.102),ebony,.019,mode=METAL)
        box((0,.589,.384),(.172,.034,.054),'f55032',.012,mode=EMIT)
        box((0,.567,.292),(.19,.031,.089),ivory,.009,(-9,0,0),mode=METAL)
        sign('24' if self.blue else '08',(0,.586,.291),.088,'212638',180)
        self.bag()

    def bag(self):
        # Soft-sided insulated cube, folded waxed canvas, lid, zipper and buckles.
        box((0,.49,.749),(.462,.401,.413),self.tint,.032,mode=CLOTH)
        box((0,.49,.935),(.483,.421,.072),self.accent,.017,mode=CLOTH)
        box((0,.49,.963),(.48,.416,.038),self.tint,.014,mode=CLOTH)
        for side in sides:
            with group((.23*side,.491,.744),90*side):
                brand(self.label,(0,-.006,.009),0,.348)
                for z in (.124,-.126):
                    box((0,-.003,z),(.398,.009,.022),self.lining,.002,mode=METAL)
                for u in (-.185,.185):
                    box((u,-.002,0),(.023,.012,.329),self.accent,.004,mode=CLOTH)
            box((.169*side,.486,.985),(.028,.396,.014),self.accent,.005,mode=CLOTH)
            box((.169*side,.698,.86),(.03,.014,.133),deep,.005,mode=CLOTH)
            box((.169*side,.711,.837),(.043,.014,.042),iron,.004,mode=METAL)
            box((.169*side,.72,.837),(.02,.004,.013),paper,.001)
        brand(self.label,(0,.696,.744),180,.341)
        for z in (.606,.884):
            box((0,.693,z),(.433,.012,.021),self.lining,.004,mode=METAL)
        path([(-.081,.493,.985),(-.063,.493,1.019),(.065,.493,1.019),(.081,.493,.985)],
             .013,ink,CLOTH,8,2)

    def wheel(self,i):
        label=self.label+(' · front hub' if i<0 else ' · rear hub')
        with joint(label,(0,0,self.tyre)) as hub:
            def roll(t):
                d=circuit(self.local(t))[3]
                return dict(euler=(d/self.tyre,0,0))
            act(hub,roll)
            with group(O,90):
                r=self.tyre
                hoop(O,r-.041,.041,'1e202e',k=28)
                hoop(O,r-.078,.019,'b0c4c7',METAL,k=24)
                for j in range(6):
                    with group(O,(0,j*60,0)):
                        beam((0,0,.008),(.018,0,r-.069),.025,.036,postblue,METAL,.005)
                disc(O,.043,.09,iron,METAL,16)
                for s in sides:
                    disc((0,.044*s,0),.028,.017,brass,METAL,k=10)
                    disc((0,.055*s,0),.014,.009,slate,METAL,k=8)
                    # Reflective diamond tells the viewer the wheel turns.
                    box((0,.024*s,.104),(.029,.013,.017),'ffd784',.003,mode=METAL)

    def fork(self):
        with joint(self.label+' · steering',(0,-.39,0)) as fork:
            act(fork,lambda t:dict(euler=(0,0,.175*circuit(self.local(t))[4]+.024*sin(tau*t/3))))
            self.wheel(-1)
            for s in sides:
                rod((s*.063,0,self.tyre),(.064*s,.062,.436),.019,ink,METAL,k=10)
                rod((s*.063,0,self.tyre),(.064*s,.022,.291),.024,'abc0c3',METAL,k=10)
            # Turned metal mudguard crowns the front wheel.
            with group((0,-.046,.363)):
                ball(O,(.083,.192,.04),self.tint,k=18)
                path([(-.047,-.133,.011),(0,-.18,-.001),(.047,-.133,.011)],.009,ivory,METAL,7,4)
            cyl((0,.018,.683),.039,.219,iron,METAL,k=16)
            path([(-.242,.116,.754),(-.142,.043,.754),(0,.003,.736),(.142,.043,.754),
                  (.242,.116,.754)],.019,'8da9af',METAL,9,3)
            for s in sides:
                rod((.168*s,.106,.756),(.296*s,.106,.756),.024,ink,CLOTH,10)
                rod((.288*s,.106,.756),(.304*s,.106,.756),.025,brass,METAL,10)
                path([(.156*s,.055,.762),(.184*s,.063,.829),(.257*s,.031,.86)],.009,iron,METAL,7,3)
                ball((s*.265,.035,.867),(.048,.027,.039),self.accent,k=12)
                ball((s*.265,.051,.87),(.04,.016,.03),'cbe3e2',METAL,k=10)
            ball((0,.011,.757),(.153,.083,.094),self.tint,k=18)
            disc((0,-.046,.763),.097,.074,iron,METAL,24)
            disc((0,-.084,.763),.089,.026,'f3cd89',METAL,24)
            ball((0,-.101,.763),(.076,.029,.076),'fff2bd',EMIT,k=16)
            box((0,.092,.771),(.087,.021,.044),deep,.006,(-23,0,0))
            box((0,.103,.777),(.071,.006,.026),'58dfd7',.005,(-23,0,0),EMIT)

    def uniform(self):
        # Folded trousers wrap around the saddle and drop to the footboard.
        for s in sides:
            lock([(.091*s,.157,.578,.056),(.112*s,.116,.602,.085),
                  (.141*s,-.047,.538,.083),(.149*s,-.149,.519,.081),
                  (.127*s,-.113,.436,.062),(.132*s,-.078,.36,.058),
                  (.128*s,-.086,.327,.056)],'283349',finish=CLOTH)
            cyl((s*.128,-.083,.362),.055,.028,'49536b',CLOTH,k=12)
            with group((.122*s,-.117,.265),9*s):
                box((0,0,.007),(.118,.184,.037),self.lining,.015)
                ball((0,-.009,.045),(.061,.097,.051),self.boot,VELVET,k=14)
                for dy in (-.043,-.013):rod((-.039,dy,.084),(.039,dy,.084),.006,paper,CLOTH,7)
        upright([(.524,.119,.091,0,.092),(.54,.189,.133,0,.095),
                 (.621,.196,.15,0,.081),(.737,.181,.148,0,.071),
                 (.846,.192,.154,0,.038),(.92,.171,.134,0,.041),
                 (.954,.084,.069,0,.037)],self.tint,12,.85,CLOTH)
        for h,r,d,v,c in [(.603,.200,.157,.079,self.accent),(.629,.201,.159,.078,self.lining),
                            (.664,.199,.157,.077,self.lining),(.891,.187,.153,.042,self.accent)]:
            profile(O,[(h-.008,r,d,0,v),(h+.008,r,d,0,v)],c,CLOTH,k=20)
        path([(0,-.062,.56),(0,-.073,.689),(0,-.092,.747),(0,-.107,.842),(0,-.084,.919)],
             .009,self.accent,CLOTH,7,3)
        box((.078,-.093,.821),(.072,.033,.043),self.lining,.006,11,CLOTH)
        box((.08,-.112,.821),(.041,.006,.014),self.accent,.002,11,CLOTH)
        profile((0,.018,.927),[(-.036,.127,.116),(.003,.157,.135),(.034,.141,.131),
                              (.067,.119,.115)],self.accent,CLOTH,20)
        for s in sides:
            lock([(.099*s,.04,.824,.061),(.145*s,.038,.842,.089),
                  (.194*s,.009,.812,.081),(.218*s,-.041,.775,.064),
                  (.21*s,-.083,.758,.057)],self.tint,normal=(0,0,1),finish=CLOTH)
            with joint(self.label+' · '+('wave' if s>0 else 'throttle'),(.208*s,-.069,.765)) as elbow:
                if s>0:
                    def greet(t):
                        u=self.local(t)%12
                        wave=ease((u-4.18)/.57)*ease((5.84-u)/.46)
                        return dict(euler=(-1.71*wave,.34*wave*sin(tau*u*2.45),.23*wave))
                    act(elbow,greet)
                path([(0,.012,.005),(.007*s,-.052,-.007),(.016*s,-.143,-.006),(.025*s,-.192,.002,.845)],
                     .057,self.tint,CLOTH,10,4)
                for d,c in ((-.121,self.lining),(-.159,self.accent)):
                    disc((.016*s,d,-.003),.061,.023,c,CLOTH,14)
                ball((.023*s,-.213,.002),(.052,.047,.041),self.boot,k=12)
                ball((-.007*s,-.233,.024),(.024,.026,.02),self.boot,k=10)

    def face_details(self):
        # The two couriers have individual faces and helmet silhouettes.
        upright([(-.201,.069,.073,0,-.014),(-.185,.157,.139,0,-.021),
                 (-.131,.219,.187,0,-.015),(-.053,.236,.212,0,-.005),
                 (.049,.229,.215,0,.009),(.131,.198,.193,0,.012),
                 (.19,.126,.122,0,.008),(.21,.075,.072,0,0)],self.face,16,.78)
        for s in sides:
            # Eyes sit on the rounded cheeks. Tilt the whole patch toward
            # each temple rather than positioning a floating frontal card.
            with group((.086*s,-.2,-.039),12*s):
                ball((.045*s,.008,-.064),(.039,.012,.018),
                     'e78567' if self.blue else 'ae533e',BLUSH,k=12)
                path([(-.04*s,-.002,.052,.27),(0,-.005,.064),(.039*s,.004,.058,.25)],
                     .011,self.hair,CLOTH,7,4)
                with joint(self.label+' · eye '+str(s)) as eye:
                    act(eye,lambda t:blink(t,self.offset))
                    ball(O,(.029,.018,.039),'241e29',k=16)
                    ball((-.008,-.017,.012),.009,paper,INK,k=9)
                if not self.blue:
                    hoop((0,-.016,-.002),.056,.006,'361e2a',METAL,ratio=.929,k=18)
                    rod((.057*s,-.011,-.001),(.131*s,.049,.023),.006,'351c25',METAL,k=7)
        ball((0,-.216,-.073),(.022,.018,.016),
             'e69a69' if self.blue else 'aa593c',BLUSH,k=12)
        if self.blue:
            ball((0,-.193,-.124),(.045,.012,.027),'5c1d28',INK,r=(-28,0,0),k=12)
            ball((0,-.199,-.137),(.025,.007,.012),'f77c68',INK,r=(-28,0,0),k=9)
            box((0,-.205,-.113),(.059,.009,.014),paper,.004,(-28,0,0),INK)
        else:
            path([(-.04,-.215,-.048),(0,-.227,-.044),(.04,-.215,-.048)],.006,ink,METAL,6,3)
            path([(-.047,-.203,-.101,.62),(-.024,-.204,-.121),(.01,-.204,-.125),
                  (.039,-.203,-.115,.62)],.007,'632429',INK,8,5)
        # Raked locks and a stitched chin strap.
        for s in sides:
            ball((.206*s,-.081,-.029),(.04,.07,.115),self.hair,VELVET,r=(-11,6*s,0),k=14)
            ball((.218*s,-.037,-.07),(.039,.032,.043),self.face,k=12)
            path([(.226*s,-.034,-.054),(.204*s,-.048,-.133),(.169*s,-.05,-.179),
                  (.094*s,-.048,-.2)],.013,ink,CLOTH,8,4)
        for j in range(4):
            a=(j-1.5)*.079
            ball((a,-.149,.053-.011*cos(j*2.3)),(.074,.045,.047),self.hair,
                 VELVET,(0,27 if self.blue else -21,13*(j-1.5)),k=12)

    def helmet(self):
        upright([(.046,.219,.217,0,.009),(.065,.258,.244,0,.014),
                 (.152,.253,.242,0,.016),(.231,.211,.201,0,.019),
                 (.28,.116,.122,0,.021),(.291,.052,.057,0,.024)],self.tint,16,.86)
        ball((0,.138,.011),(.225,.113,.171),self.accent,k=18)
        # Curved peak, striped seam and vent trim.
        ball((0,-.164,.097),(.231,.152,.027),self.accent,r=(8,0,0),k=20)
        ball((0,-.165,.107),(.229,.157,.023),self.tint,r=(8,0,0),k=20)
        for s in sides:
            ball((s*.235,.015,.004),(.037,.115,.108),self.tint,k=16)
            with group((s*.263,-.005,-.009),90*s):
                disc(O,.065,.018,self.accent,METAL,k=20)
                disc((0,-.012,0),.053,.011,self.lining,k=18)
                disc((0,-.019,0),.021,.011,self.accent,k=14)
                if self.blue:
                    # Swept wing motif on both sides of the helmet.
                    for j in range(3):
                        ball((.046*s+j*.014*s,-.003,.027+j*.027),(.074,.009,.012),white,
                             r=(0,-s*(14+j*6),0),k=11)
            path([(.057*s,-.213,.152),(.061*s,-.155,.233),(.061*s,-.058,.276),
                  (.062*s,.072,.282),(.062*s,.181,.239),(.059*s,.228,.159)],.013,
                  self.lining,CLOTH,8,4)
        with group((0,-.221,.168),(18,0,0)):
            disc(O,.056,.013,self.accent,k=22)
            sign('e' if self.blue else 'M',(0,-.01,0),.075,white)
        if not self.blue:
            for s in sides:
                with joint('Meituan · rabbit ear '+str(s),(.101*s,.038,.252)) as ear:
                    act(ear,lambda t,s=s:dict(euler=(-.24+.121*sin(tau*t*2+s*.41),.21*s,.03)))
                    upright([(-.017,.026,.022,0,0),(.058,.041,.031,.006*s,.01),
                             (.141,.046,.03,.024*s,.041),(.182,.031,.02,.036*s,.054),
                             (.193,.016,.014,.041*s,.056)],self.tint,8,.84,CLOTH)
                    ball((.021*s,.004,.111),(.024,.012,.068),'783923',
                         CLOTH,r=(-22,11*s,0),k=11)

    def build(self):
        alternate(self.label,self.offset,True)
        with joint(self.label,(0,Y,Z),anim=['Scooter'],tag=self.label) as actor:
            act(actor,lambda t:stride(t,self.offset,True))
            with group((0,.39,0)):self.wheel(1)
            self.fork()
            with joint(self.label+' · suspension') as suspension:
                def tilt(t):
                    u=self.local(t)
                    sway=.071*circuit(u)[4]
                    return dict(xyz=(0,0,.006*sin(u*pi*5)+.003*cos(u*tau*4)),
                                euler=(.014*cos(u*pi*2),-sway+.012*sin(u*pi*1.5),0))
                act(suspension,tilt)
                self.chassis()
                self.uniform()
                with joint(self.label+' · pilot',(0,-.016,1.128)) as helmet:
                    def glance(t):
                        u=self.local(t);v=u%12
                        meet=ease((v-3.881)/.93)*ease((6.137-v)/.85)
                        look=.163*sin(tau*u/6)+.148*sin(tau*u/8)+.63*meet
                        return dict(euler=(-.036+.06*sin(tau*u*1.25)-.101*meet,
                                           -.038*cos(tau*u/3),look))
                    act(helmet,glance)
                    self.face_details()
                    self.helmet()


def traffic():
    with joint('Express escape route',anim=['Express route']) as uid:act(uid,exit_marker)
    Scooter(True).build()
    Scooter(False).build()
    from promenade_neighbours import neighbours
    neighbours()
