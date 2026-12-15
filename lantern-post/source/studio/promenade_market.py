"""A dumpling steamer and a travelling tea bar at the two turnarounds."""
from promenade_marks import *
from promenade_quay import Y,Z,sides,deep,postblue,copper,cedar,teal
from promenade_traffic import act,ease
from silhouette import lock,upright


def tile_eave(colour,trim):
    # Stepped copper capping, seven folded cloth gores, weighted scallops.
    for j in range(9):
        u=(j-4)*.295
        c=colour if j%2==0 else trim
        for side in sides:
            with group((u,.338*side,2.075),(-16*side,0,0)):
                box(O,(.298,.813,.054),c,.009,mode=CLOTH)
        for side in sides:
            with group((u,side*.715,1.939),0 if side<0 else 180):
                box(O,(.293,.045,.161),c,.008,mode=CLOTH)
                disc((0,0,-.059),.143,.044,c,CLOTH,18)
                ball((0,-.024,-.155),(.014,.009,.014),brass,METAL,k=9)
    rod((-1.419,0,2.193),(1.419,0,2.193),.04,copper,METAL,12)
    for s in sides:
        ball((1.433*s,0,2.193),.057,brass,METAL,k=12)
        beam((1.299*s,-.718,1.985),(1.299*s,0,2.193),.081,.066,umber,WOOD)
        beam((1.299*s,.718,1.985),(1.299*s,0,2.193),.081,.066,umber,WOOD)
        rod((s*1.263,-.68,1.939),(s*1.263,.68,1.939),.026,copper,METAL,k=10)


def carpentry(colour,trim,hue):
    for side in sides:
        for j in sides:
            x=side*1.086;y=.422*j
            box((x,y,1.017),(.095,.095,2.025),umber,.013,mode=WOOD)
            box((x,y,.072),(.138,.138,.137),deep,.014,mode=METAL)
            box((x,y,.126),(.143,.143,.024),brass,.005,mode=METAL)
            box((x,y,1.718),(.112,.112,.105),colour,.004,mode=WOOD)
            beam((x,y,1.614),(x-side*.343,y,1.963),.068,.071,copper,WOOD)
        beam((side*1.09,-.584,1.963),(side*1.09,.569,1.963),.044,.089,umber,WOOD)
    for y in (-.425,.425):
        box((0,y,1.953),(2.503,.104,.114),umber,.012,mode=WOOD)
        box((0,y,.391),(2.086,.086,.643),deep,.009,mode=WOOD)
        for j in range(12):
            x=(j-5.5)*.171
            box((x,y*1.118,.39),(.159,.047,.591),hue if j%3 else tint(hue,1.086),.009,mode=WOOD)
        box((0,y*1.16,.111),(2.134,.063,.062),umber,.009,mode=WOOD)
        box((0,y*1.16,.681),(2.174,.071,.038),brass,.008,mode=METAL)
    for s in sides:
        box((s*1.078,0,.399),(.104,.851,.591),hue,.009,mode=WOOD)
        with group((s*1.141,0,.407),90*s):
            for j in range(6):
                box(((j-2.5)*.12,0,0),(.106,.041,.546),hue if j%2 else tint(hue,1.11),.009,mode=WOOD)
            disc(O,.243,.063,deep,k=22)
            hoop((0,-.037,0),.191,.013,brass,METAL,k=22)
            # Enamel chopsticks holding a tiny bowl.
            prism([(-.123,.022),(.123,.022),(.071,-.065),(-.071,-.065)],-.041,.014,trim)
            for d in (-1,1):rod((-.051,-.058,.035),(.114,-.058,.098+.016*d),.007,trim,k=6)
    box((0,0,.721),(2.422,1.154,.126),'73432e',.021,mode=WOOD)
    for j in range(5):
        box((0,(j-2)*.235,.801),(2.47,.237,.053),pick(cedar),.008,mode=WOOD)
    # Back shelf with a partly rolled bamboo blind.
    box((0,.431,1.387),(2.137,.053,.976),hue,.012,mode=WOOD)
    for j in range(12):
        box(((j-5.5)*.162,.394,1.408),(.137,.045,.921),tint(hue,.839),.009,mode=WOOD)
    for h in (1.144,1.428):
        box((0,.299,h),(2.168,.219,.041),maple,.008,mode=WOOD)
        for s in sides:box((s*.788,.32,h-.043),(.068,.171,.07),umber,.005,mode=WOOD)
    for j in range(8):
        rod((-.944,.184,1.852-j*.03),(.949,.184,1.852-j*.03),.014,'d48c4d',WOOD,8)
    for s in sides:box((s*.633,.159,1.748),(.022,.021,.289),carmine,.003,mode=CLOTH)
    tile_eave(colour,trim)


def lanterns(key,colour):
    for side in sides:
        with joint(key+' · lucky lamp '+str(side),(.916*side,-.499,1.91)) as uid:
            act(uid,lambda t,s=side:dict(euler=(.074*sin(tau*t/3+s),.14*sin(tau*t/4+s),.056)))
            cyl((0,0,-.119),.012,.23,brass,METAL,8)
            profile((0,0,-.356),[(-.169,.076),(-.141,.116),(-.06,.133),
                                  (.058,.133),(.139,.108),(.167,.081)],colour,EMIT,k=16)
            for dz in (-.173,.174):
                cyl((0,0,-.356+dz),.09,.032,deep,WOOD,12)
                cyl((0,0,-.356+dz*.73),.119,.009,'cc632f',WOOD,16)
            cyl((0,0,-.579),.019,.101,red,CLOTH,k=10,end=.008)
    # A painted baffle facing the outer island, useful when exploring in reverse.
    with group((0,.489,1.383),180):
        box(O,(1.559,.094,.491),umber,.024,mode=WOOD)
        box((0,-.044,0),(1.464,.042,.415),'f4bb72',.017,mode=WOOD)
        label='饺子铺' if key=='West' else '山茶屋'
        sign(label,(0,-.069,.019),.935,'703126')
        for s in sides:disc((.616*s,-.081,0),.073,.024,carmine,k=15)


def bottles(tea):
    for j in range(8):
        x=(j-3.5)*.243
        h=[.18,.231,.205,.22][j%4]
        col=([teal,'cb753b','328976','497c85'] if tea else [red,'935129','548064','a04927'])[j%4]
        with group((x,.285,1.166)):
            profile(O,[(0,.052),(.023,.069),(.113,.069),(h-.038,.041),
                       (h-.029,.032),(h,.036)],col,GLAZE,k=12)
            cyl((0,0,h),.043,.039,maple,WOOD,12)
            disc((0,-.068,.081),.035,.009,paper,k=12)
            disc((0,-.077,.081),.014,.007,umber,k=10)
        if j in (0,1,5,7):
            with group((x,.273,1.451)):
                cyl(O,.083,.042,paper,k=14,end=.064)
                cyl((0,0,.033),.087,.029,'99cacc',k=14,end=.071)


def dumpling(p,yaw=0):
    with group(p,yaw):
        ball(O,(.067,.043,.039),'f6dfae',k=12)
        for i in (-1,0,1):
            ball((.026*i,0,.027),(.014,.021,.019),paper,r=(0,18*i,3),k=9)


def steamer():
    # Multi-tier bamboo steamer with its own rising lid, and one paper tray.
    with group((-.369,-.185,.842)):
        cyl((0,0,.057),.279,.104,ink,METAL,k=24)
        cyl((0,0,.097),.266,.057,'f68c42',EMIT,k=24)
        for j in range(2):
            cyl((0,0,.181+.129*j),.275,.124,'dc964e',WOOD,k=28)
            for z in (.128,.218):
                cyl((0,0,z+j*.129),.281,.021,'b1662e',WOOD,k=28)
            for i in range(9):
                with group(O,40*i):
                    box((0,-.277,.18+j*.129),(.031,.017,.107),ivory,.005,mode=WOOD)
        cyl((0,0,.378),.245,.019,'9f7641',WOOD,k=24)
        for j in range(6):
            with group(O,j*60):dumpling((0,.169,.411),-3)
        dumpling((0,0,.414),15)
        with joint('Bamboo steamer lid',(0,.248,.393)) as lid:
            def reveal(t):
                u=t%8
                return dict(euler=(-1.116*ease((u-1.4)/.923)*ease((6.9-u)/.927),0,0))
            act(lid,reveal)
            cyl((0,-.248,.031),.281,.077,'e8a45d',WOOD,k=28)
            for i in range(11):
                x=(i-5)*.044
                box((x,-.248,.075),(.037,2*sqrt(.237**2-x*x),.018),maple,.004,mode=WOOD)
            path([(-.072,-.248,.073),(-.061,-.248,.119),(.063,-.248,.119),(.072,-.248,.073)],
                 .019,umber,WOOD,k=8,smooth=3)
            for z in (0,.063):cyl((0,-.248,z),.284,.023,'b26d32',WOOD,k=28)
    box((.246,-.262,.858),(.477,.327,.048),umber,.015,mode=WOOD)
    box((.246,-.262,.887),(.427,.297,.023),ivory,.007)
    for i in range(3):
        for row in sides:dumpling((.246+.122*(i-1),-.26+row*.064,.916),row*11)
    for k in (-1,1):
        rod((.078,-.467+.031*k,.849),(.477,-.467+.031*k,.849),.009,'602f23',WOOD,k=8)


def tea_cart():
    with group((-.524,-.114,.831)):
        cyl((0,0,.031),.227,.063,iron,METAL,18)
        cyl((0,0,.061),.211,.015,'ffc260',EMIT,24)
        profile(O,[(.068,.109),(.081,.141),(.173,.162),(.249,.143),(.31,.099)],teal,GLAZE,k=20)
        for h in (.305,.081):
            cyl((0,0,h),.106,.017,brass,METAL,k=18)
        profile(O,[(.311,.118),(.336,.077),(.344,.033)],teal,GLAZE,k=18)
        ball((0,0,.36),.025,brass,METAL,k=9)
        path([(-.136,0,.203),(-.221,0,.204),(-.231,0,.276),(-.142,0,.287)],
             .018,brass,METAL,8,3)
        path([(.122,0,.157),(.204,0,.184),(.246,0,.267,.68),(.304,0,.289,.57)],
             .043,teal,GLAZE,k=10,smooth=4)
    with group((.176,-.246,.845)):
        box(O,(.598,.452,.044),'663925',.017,mode=WOOD)
        for j in (-1,1):
            for i in (-1,1):
                with group((j*.14,i*.101,.028)):
                    cyl(O,.091,.017,'c97c42',WOOD,18)
                    cyl((0,0,.067),.052,.112,paper,k=16,end=.077)
                    cyl((0,0,.09),.071,.013,teal,k=16)
                    cyl((0,0,.123),.068,.004,'865534',GLAZE,k=16)
                    ball((.014,0,.129),(.034,.014,.006),'9cad4d',k=8)
    for k in (-1,0,1):
        with joint('Tea tassel '+str(k),(.35*k,-.314,1.927)) as tassel:
            act(tassel,lambda t,k=k:dict(euler=(.115*sin(tau*t/3+k),.172*sin(tau*t/3+.45*k),0)))
            cyl((0,0,-.173),.006,.335,copper,METAL,7)
            with group((0,0,-.336)):
                disc(O,.087,.018,red if k==0 else gold,k=8)
                disc((0,-.012,0),.065,.012,paper,k=8)
                sign(['茶','山','香'][k+1],(0,-.02,0),.09,'853717')


def market():
    for side,key,colour,hue in [(-1,'West','bc4338','965034'),(1,'East','288687','2b686d')]:
        tea=side==1
        lamp((13.58*side,Y-.377,Z+1.426),1.91,'ffb460',1.115)
        with joint(key+' kitchen',(13.965*side,Y-.377,Z),-90*side):
            carpentry(colour,'ffe4aa',hue)
            lanterns(key,'ffae49' if tea else 'ff7a37')
            bottles(tea)
            if tea:tea_cart()
            else:steamer()
            # Golden till, menu tablet and brush jar on the counter.
            with group((.806,-.169,.843)):
                box(O,(.287,.317,.064),ink,.021,mode=METAL)
                box((0,.028,.116),(.261,.208,.194),hue,.018)
                box((0,-.061,.163),(.24,.092,.14),deep,.009,(-27,0,0))
                box((0,-.113,.169),(.203,.011,.093),'17494e',.003,(-27,0,0))
                sign('08' if tea else '12',(0,-.122,.174),.116,'b6ffe4',(-27,0,0))
                for i in range(4):
                    box((-.084+i*.053,-.139,.052),(.039,.038,.017),
                         [gold,ivory,turq,red][i],.004,mode=METAL)
        # Keep the end pier just under the counter. No unsupported planks.
        with joint(key+' undercroft'):
            for y in (-15.26,-17.54):
                box((side*14.28,y,.447),(.412,.349,2.219),deep,.024,mode=WOOD)
                for z in (.17,1.28):
                    box((side*14.28,y,z),(.457,.406,.071),copper,.012,mode=METAL)
