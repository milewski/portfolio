"""Canal-side repair crew. A fishing Android and a PlatformIO diagnostics kit."""
from mascots import *

def android():
    green='92ce42';bright='a5d949';shadow='478144';navy='1c465b'
    with joint('Android service',tag='Android'):
        # Sit on the low stool with articulated, dangling legs above the boards.
        for s in (-1,1):
            x=.193*s
            rod((x,-.086,.587),(x,-.439,.58),.119,green,k=20)
            with joint('Android • boot',(x,-.427,.571),anim=['dangle',s]):
                ball(O,.121,green,k=20)
                cyl((0,0,-.145),.117,.241,green,k=22)
                ball((0,0,-.251),(.117,.118,.124),green,k=20)
                ball((0,-.043,-.269),(.14,.171,.123),navy,r=(11,0,0),k=22)
                ball((0,-.037,-.342),(.143,.17,.059),'e5a743',k=24)
                cyl((0,0,-.181),.128,.048,brass,k=22)
        # A faded canvas fishing vest, fasteners and a single stitched patch.
        profile(O,[(.466,.266),(.491,.346),(.576,.402),(.99,.403),(1.141,.399),
                   (1.186,.357),(1.19,.12)],green,k=42)
        profile(O,[(.54,.394),(.579,.415),(.656,.423),(.921,.426),(1.043,.42),(1.087,.397)],navy,CLOTH,k=40)
        for s in (-1,1):
            path([(.258*s,-.318,.999),(.297*s,-.281,1.077),(.302*s,-.23,1.168),
                  (.285*s,-.111,1.185),(.281*s,.143,1.176),(.296*s,.292,1.015)],.051,oak,CLOTH,k=10,smooth=4)
            box((.291*s,-.319,1.047),(.098,.047,.103),'f5bb57',.014,r=(5,0,s*29),mode=METAL)
            with group((.312*s,-.292,.721),s*47):
                box(O,(.149,.043,.185),'47788a',.026,mode=CLOTH)
                box((0,-.024,.05),(.15,.022,.074),'59a7ae',.008)
                disc((0,-.04,.048),.018,.009,brass,k=12)
        with group((0,-.42,.829),tag='Tailwind CSS'):
            disc(O,.196,.056,brass,METAL,40)
            disc((0,-.025,0),.178,.029,'17314b',CLOTH,40)
            logo('Tailwind CSS',(0,-.044,0),.284,'59dcff')
        cyl((0,0,1.197),.311,.112,ink,k=36)
        # The clean domed head, twin antennae and oval lenses keep the Bot silhouette.
        with joint('Android / head',(0,-.018,1.243),anim=['android']):
            rings=[(-.017,.479),(-.009,.505),(.001,.515)]
            rings+=[(.45*sin(a),.517*cos(a)) for a in np.linspace(.061,pi/2-.001,19)]
            profile(O,rings,green,k=48)
            cyl((0,0,-.021),.456,.018,shadow,k=40)
            for s in (-1,1):
                with joint('Android • antenna',(.27*s,.014,.321),anim=['aerial',s]):
                    tip=(.162*s,0,.276)
                    rod(O,tip,.0235,bright,k=14)
                    ball(tip,.024,bright,k=12)
                with joint('LED',(.201*s,-.442,.158),(-16,0,23*s),anim=['blink',4.725]):
                    ball(O,(.045,.029,.059),ink,k=22)
                    ball((-.011,-.025,.021),(.011,.006,.013),'eaf7f3',INK,k=10)
        # The left glove stays exactly on the physical pivot of the rod.
        path([(-.379,0,1.063),(-.496,-.09,.965),(-.527,-.197,.851),(-.497,-.333,.895),(-.391,-.482,.99)],.117,green,smooth=5,k=18)
        ball((-.391,-.482,.99),(.141,.128,.134),navy,k=22)
        ball((-.324,-.55,1.036),(.075,.068,.052),'33677d',k=16)
        with joint('Android • free hand',(.394,-.028,1.027),anim=['cheer']):
            ball((.056,0,-.032),.12,green,k=20)
            path([(.061,0,-.024),(.142,-.046,-.149),(.162,-.181,-.251),(.117,-.345,-.296)],.113,green,smooth=4,k=18)
            ball((.117,-.349,-.289),.133,navy,k=20)
            ball((.061,-.39,-.216),(.076,.068,.057),'33677d',k=16)

def electronics():
    with group((9.379,-5.756,1.046),-7,.519,tag='PlatformIO'):
        with joint('PlatformIO • field kit'):
            # The open hinged lid props up the board. Wires go to the meter in the tray.
            box((0,0,.203),(1.042,.686,.382),'23626d',.054,mode=METAL)
            box((0,-.009,.376),(1.074,.696,.088),'599892',.024)
            box((0,-.008,.422),(.96,.581,.025),umber,.01)
            for s in (-1,1):
                box((s*.331,-.357,.335),(.122,.049,.144),brass,.017,mode=METAL)
                disc((s*.331,-.387,.312),.021,.017,iron,METAL)
                rod((s*.45,.31,.449),(s*.281,.31,.449),.053,brass,METAL)
            box((0,-.353,.189),(.615,.048,.218),ink,.016)
            logo('PlatformIO',(0,-.38,.191),.213,'ff992a')
            for s in (-1,1):
                for z in [.153,.196,.239]:box((s*.211,-.378,z),(.092,.01,.012),brass,.004)
            with group((0,.297,.447),(-18,0,0)):
                box((0,0,.441),(1.047,.119,.912),'255266',.058)
                box((0,-.036,.461),(.924,.093,.793),'446575',.024)
                with group((0,-.111,.463),(0,90,0)):
                    box(O,(.605,.071,.97),'17333c',.034)
                    # Antenna trace, WROOM shield, oscillator and twin pin headers.
                    for i in range(5):
                        x=i*.073-.144
                        box((x,-.038,.389),(.019,.008,.112),brass)
                        if i!=4:box((x+.031,-.038,.389+.048*(1 if i%2 else -1)),(.073,.008,.015),brass)
                    box((0,-.068,.131),(.391,.064,.378),'a6b2b5',.023,mode=METAL)
                    for j in range(4):box((-.047,-.104,.205-.038*j),(.216-.023*(j%2),.012,.013),'637685')
                    for s in (-1,1):
                        box((s*.254,-.034,-.04),(.056,.046,.804),black,.007)
                        for k in range(14):disc((s*.255,-.077,-.423+.059*k),.018,.074,brass,METAL,k=8)
                        disc((s*.171,-.06,-.374),.048,.051,'c1b194',METAL,k=10)
                        disc((s*.171,-.09,-.374),.026,.023,ink,k=10)
                    box((0,-.072,-.221),(.16,.08,.161),black,.013)
                    box((0,-.071,-.431),(.19,.128,.148),'96a6b2',.013,mode=METAL)
                    disc((.153,-.075,-.178),.025,.025,'8efa93',EMIT)
            for j,c in enumerate([red,gold,turq]):
                x=.192+j*.061
                path([(x,.201,.671),(x+.118,.091,.697),(x+.112,-.077,.526),(x,-.167,.471),(-.031,-.134,.471)],.019,c,k=9,smooth=5)
            box((-.245,-.082,.496),(.332,.327,.133),'db8940',.027)
            box((-.245,-.038,.561),(.243,.119,.022),'ccedd4',.009,mode=EMIT)
            for j in range(3):cyl((-.325+j*.086,-.17,.564),.031,.029,iron,k=12)
            point('Field kit',(0,-.169,.524))
