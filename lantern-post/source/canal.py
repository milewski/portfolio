"""The lost parcel on the mill shoal. Coordinates are Blender metres, Z up.
The loose objects have separate editable pivots. Their faces look towards
local -Y so negative X rotation tips a label up towards the surface.
"""
from shops import *
from studio import stock

CENTRE=(1.80,-5.99)
sand='ba9c64'
kelp='226852'
verdigris='377669'

def words(text,p,width,col,face='trebucbd'):
    # A printed title is typeset even if the same spelling is a logo key.
    # In particular the square JS mark belongs to the intermodal crate.
    with group(p,0,width):
        pin(text,outline(text,face,lettering=True),col)

def screw(x,y,z,r=.018):
    disc((x,y,z),r,r*.34,'493d34',METAL,k=12)
    box((x,y-r*.207,z),(r*1.29,r*.154,r*.235),peach,r*.047,(0,27,0),METAL)

def terminal():
    # The curved case, neck and handle are separate from the faceplate.
    with joint('jQuery • tube set',(1.62,-5.36,-.94),(-36,-5,-11),tag='jQuery'):
        casing='d99d5d';cream='ffe5af';shade='88514a';rim='463644'
        box((0,.016,0),(1.567,.791,1.146),casing,.151)
        box((0,.345,.034),(1.284,.464,.911),shade,.148)
        box((0,.484,.036),(.871,.35,.643),umber,.118)
        box((0,-.296,0),(1.61,.266,1.188),shade,.116)
        box((0,-.355,0),(1.592,.221,1.162),cream,.097)
        for i in range(9):
            box((-.451+i*.11,.151,.573),(.036,.204,.014),umber,.006)
        for i in (-1,1):
            box((i*.465,.012,-.597),(.223,.526,.106),umber,.026)
            box((i*.359,.014,.611),(.087,.122,.143),brass,.023,mode=METAL)
        box((0,.014,.694),(.807,.119,.085),shade,.034)
        box((-.142,-.445,.049),(1.201,.118,.928),rim,.058)
        box((-.142,-.484,.049),(1.134,.104,.854),'736853',.049)
        box((-.142,-.514,.049),(1.078,.112,.805),'142537',.054)
        box((-.142,-.533,.049),(1.004,.096,.724),'124d6d',.047,mode=EMIT)
        for j in range(11):
            box((-.142,-.582,.05+(j-5)*.058),(.954,.0019,.004),'236582',mode=EMIT)
        # Bright, sharp enamel above the phosphor. A chip and a short
        # star crack stay clear of the three crescents.
        logo('jQuery',(-.147,-.588,.137),.429,'c5fff6')
        words('jQuery',(-.137,-.589,-.169),.543,'edffe1')
        for pts in [[(-.598,.38),(-.54,.284),(-.565,.25),(-.518,.188)],
                    [(-.54,.284),(-.482,.303),(-.417,.267)]]:
            path([(x,-.588,z,1-i*.235) for i,(x,z) in enumerate(pts)],.007,'7cb6ba',INK,5)
        # Two channel selectors with indexed rims and a cloth grille.
        box((.603,-.469,.049),(.242,.049,.92),shade,.024)
        for h,angle in [(.326,36),(.077,-29)]:
            disc((.603,-.505,h),.103,.065,rim,METAL,24)
            disc((.603,-.541,h),.081,.052,peach,METAL,24)
            with group((.603,-.576,h),(0,angle,0)):
                box(O,(.031,.026,.143),cream,.01)
                box((0,-.016,.034),(.013,.011,.038),umber,.003)
        for j in range(7):
            h=-.089-.043*j
            box((.603,-.494,h),(.168,.012,.023),ink,.005)
        for x in [-.665,-.582,-.499]:
            disc((x,-.475,-.479),.023,.024,'84ffad' if x<-.6 else oak,EMIT if x<-.6 else METAL,12)
        for j in range(8):box((-.098+.05*j,-.468,-.476),(.024,.013,.038),shade,.003)
        for x in [-.738,.731]:
            for z in [-.495,.495]:screw(x,-.464,z)
        # Pitted corners and tufts of algae.
        for a,b,s in [(-.653,-.352,.044),(-.558,-.397,.031),(.352,.473,.029),(.496,-.451,.048)]:
            for j in range(3):
                ball((a+j*s*.72,-.476,b+s*sin(j*2.1)),(s*.73,s*.37,s*.72),['588b50','7caa57','436945'][j],k=8)
    # A gently coiled lead snakes out of the broken shipping case.
    path([(1.096,-5.26,-1.217),(.67,-5.04,-1.281),(.318,-5.094,-1.279),
          (.119,-5.31,-1.31),(.253,-5.513,-1.313),(.446,-5.397,-1.311),
          (.294,-5.164,-1.265),(-.281,-5.27,-1.296),(-.496,-5.57,-1.326),
          (-.442,-5.886,-1.331),(-.282,-6.33,-1.361),(-.124,-6.66,-1.334),
          (.628,-6.964,-1.343),(1.219,-6.832,-1.326),(1.469,-6.546,-1.31),
          (1.385,-6.316,-1.292),(1.539,-6.128,-1.284),(1.692,-6.287,-1.216)],.024,'403645',PLAIN,9,6)
    with joint('Ball mouse',(1.656,-6.469,-1.252),(0,-7,-17)):
        ball(O,(.141,.217,.092),shade,k=18)
        ball((0,0,.031),(.143,.214,.092),cream,k=18)
        for i in [-1,1]:box((i*.062,.091,.097),(.105,.132,.038),casing,.017,(-11,0,0))
        box((0,-.036,.117),(.049,.021,.011),oak,.004)

def handbook():
    with joint('JavaScript • field manual',(.281,-6.139,-1.119),(-74,3,14),tag='JavaScript manual'):
        # Linen covers, a page block in gatherings, folded corner, red ribbon.
        for side in [-1,1]:
            box((0,side*.106,0),(.937,.042,1.177),'ffc52d' if side<0 else 'be6426',.019)
        for j in range(7):
            box((.016,.027*(j-3),.003),(.852,.026,1.116),'fde1a2' if j%2 else 'e7bf81',.008)
        box((-.434,0,0),(.093,.265,1.183),'bd5627',.043)
        for z in [-.511,-.427,.426,.511]:box((-.433,0,z),(.096,.271,.027),gold,.013)
        box((-.355,-.131,0),(.017,.008,1.121),'e98e1f',.003)
        box((.052,-.131,.437),(.73,.008,.014),umber)
        words('JavaScript',(.051,-.141,.285),.734,'292133')
        box((.05,-.131,.134),(.731,.008,.012),umber)
        words('FIRST EDITION',(.043,-.139,.494),.412,'592a24')
        # The frontispiece is a pair of curly brackets around a coffee cup.
        for i in [-1,1]:
            words('{' if i<0 else '}',(.044+i*.235,-.14,-.168),.173,'552330')
        box((.045,-.144,-.206),(.205,.022,.128),carmine,.011)
        disc((.045,-.143,-.26),.03,.012,carmine)
        hoop((.154,-.143,-.199),.044,.015,carmine,ratio=1.17,k=16)
        box((.043,-.146,-.296),(.292,.017,.019),ink,.007)
        for u in [-.006,.06]:
            path([(u,-.143,-.117),(u+.019,-.143,-.071),(u-.009,-.143,-.032),(u+.008,-.143,.023)],.01,'fff3be',INK,7,4)
        box((.033,-.135,-.468),(.715,.009,.059),umber,.004)
        for j in range(6):
            box((-.195+.087*j,-.141,-.468),(.06 if j%3 else .029,.005,.013),lemon)
        prism([(.459,.582),(.46,.413),(.292,.583)],-.136,.01,'fff2b5')
        box((.244,-.014,-.615),(.081,.012,.266),red,.005,(0,7,0),CLOTH)
        box((.391,0,.031),(.203,.018,.071),'ff7f5c',.004,(0,-7,0))
        box((.391,.052,-.188),(.229,.018,.068),'2c927e',.004,(0,9,0))
        # Thread and scuffs along the binding.
        for z in [-.349,-.271,-.193,-.115,-.037,.041,.119,.197,.275,.353]:
            box((-.435,-.135,z),(.013,.005,.041),'ffb560',.002)
        path([(.451,-.129,-.408),(.431,-.129,-.394),(.437,-.129,-.364)],.006,'b36431',INK,5)
        path([(.449,-.13,-.404),(.423,-.13,-.425)],.005,'f9db7c',INK,5)
        prism([(-.355,-.391),(-.243,-.568),(-.355,-.536)],-.13,.003,'f5ab31')

def floppy():
    with joint('CorelDRAW • 3½ inch disk',(3.086,-6.092,-1.134),(-66,-4,-21),tag='CorelDRAW'):
        green='32815d'
        # Chamfered media with write-protect windows and a brushed shutter.
        prism([(-.547,-.563),(.547,-.563),(.547,.467),(.452,.564),(-.547,.564)],0,.088,green)
        box((-.019,-.045,.33),(.729,.021,.452),'14423d',.01)
        box((.052,-.062,.345),(.574,.039,.421),'bac4b5',.013,mode=METAL)
        box((.203,-.085,.344),(.131,.012,.309),'3f5556',.006)
        box((.211,-.092,.35),(.098,.008,.268),ink,.003)
        for i in range(4):
            box((-.168+.025*i,-.085,.352),(.009,.008,.196),'87979b',.003)
        words('HD',(-.446,-.053,.434),.126,'eaf5ae')
        for s in [-1,1]:
            box((s*.462,-.055,-.452),(.086,.021,.099),ink,.008)
            if s<0:box((s*.462,-.07,-.471),(.074,.012,.053),'baaea1',.004)
            for j in range(5):
                box((s*.463,-.053,-.257+.056*j),(.081,.012,.018),'236148',.005)
        box((0,-.059,-.224),(.805,.05,.627),'165847',.019)
        box((0,-.087,-.234),(.757,.02,.603),'feecd1',.009)
        logo('CorelDRAW',(0,-.101,-.108),.312,'238248')
        words('CorelDRAW',(0,-.101,-.341),.629,'192339')
        for i,c in enumerate(['e64947','f38829','fac336','55b653','08acba','426eb7','8851a2']):
            box((-.303+.101*i,-.102,-.47),(.102,.011,.049),c,.002)
        for x in [-.48,.481]:screw(x,-.05,.134)
        # Stamped alignment arrow, the latch and the shutter return spring.
        prism([(.411,.316),(.489,.316),(.45,.391)],-.05,.011,'81c779')
        box((.452,-.049,.297),(.023,.011,.056),'81c779',.004)
        box((.375,-.056,.45),(.019,.014,.106),ink,.004)
        for i in range(9):
            box((-.118+.021*i,-.085,.182),(.012 if i%2 else .005,.007,.039),'697578',.002)
        for x,z in [(-.399,.021),(-.419,.034),(.445,-.368),(.462,-.377)]:
            disc((x,-.052,z),.016,.013,'427e4a',INK,10)


def bed(x,y):
    # A broad sandbar under the fallen parcel. Deeper channels run around it.
    pocket=exp(-(((x-1.6)/5.47)**4+((y+5.75)/3.31)**4))
    bend=exp(-(((x-.55)/9.11)**2+((y+4.7)/7.1)**2))
    ripples=.08*sin(x*1.67+sin(y*1.8))+.06*sin(y*3.3+.361*x)+.037*cos(7.41*x+3.9*y)
    return -3.89+1.435*bend+1.061*pocket+ripples*(1.-pocket*.61)

def shoal():
    xs=[-48,-33,-26,-21,-17,-14,-12,-10,-9,-8,*np.arange(-7.5,10.6,.235),11.5,13,16,20,26,33,48]
    ys=[-39,-32,-26,-21,-17,-14,-13,*np.arange(-12.5,3.5,.233),4,5,7,9,13,17,23,30,44]
    v=[];cols=[]
    for y in ys:
        for x in xs:
            x1=x+rng(-.052,.052);y1=y+rng(-.052,.052)
            z=bed(x1,y1)+rng(-.019,.019)
            v.append((x1,y1,z))
            strength=min(1,max(0,(3.66+z)*.44))
            shade=.8+.08*cos(x*.912+y*.727)+.047*sin(x*3.8+2.89*y)+.094*rand()
            cols.append((vec([32,91,93])+vec([169,94,39])*strength)*shade)
    geom(v,stock.strips(len(ys),len(xs),False),cols,STONE,kind='Sandbar')

def cobble(x,y,w,h,c,angle=0,z=None):
    # Squash and skew the quad cage to get broad river-worn faces.
    v,f=sphere(9 if w<.27 else 14)
    a=v.copy()
    a[:,0]+=.123*v[:,1]*v[:,2]+.051*v[:,2]
    a[:,1]+=.097*v[:,0]**2
    a[:,2]=np.sign(v[:,2])*np.abs(v[:,2])**.831
    a[:,2]+=.071*v[:,0]+.095*v[:,1]
    geom(a,f,c,STONE,p=(x,y,bed(x,y) if z is None else z),s=(w,w*rng(.62,.93),h),r=angle,kind='Stone')

def eelgrass(x,y,w,phase,swings=True):
    # Each tuft is rooted at the bed. The blade spines are quad strips
    # curled towards the lock. Movable stands have a keyed Blender pivot.
    with joint('Ribbon weed',(x,y,bed(x,y)-.018),rng(-32,32),
               anim=['pondweed',phase,rng(.075,.16)] if swings else None):
        for j in range(6):
            angle=2.4*j
            length=w*rng(.56,1.19);width=w*rng(.056,.107)
            r=w*rng(.14,.39);a=cos(angle);b=sin(angle)
            rows=[]
            for k in range(8):
                t=k/7
                f=(.187+(sin(t*pi)**.712))*(1-.78*t**2)
                xx=a*r*(.09+t**1.56)+.214*length*t**2+.052*length*sin(6*t+angle)*t
                yy=b*r*(.09+t**1.46)+.056*length*sin(4*t+angle)*t
                z=length*(t-.108*t**3)
                rows.append([(xx-b*width*f,yy+a*width*f,z),(xx+a*width*f*.39,yy+b*width*f*.39,z+.017*f),
                             (xx+b*width*f,yy-a*width*f,z)])
            grid(rows,pick(['49995f','205f59','267865','70aa57','aebe52','358e6f']),LEAF)

def half_crate():
    # Timber from the broken mail case still cradles the old terminal.
    with joint('Split packing crate',(1.656,-5.391,-1.395),-9):
        for i in range(6):
            box((0,-.605+.236*i,.035),(1.948,.219,.119),pick([oak,paint,maple]),.014,(rng(-2,2),0,rng(-2,2)),WOOD)
        for x in [-.907,.907]:
            for y in [-.591,.591]:
                if y<0:continue
                box((x,y,.41),(.131,.133,.85),umber,.014,mode=WOOD)
                box((x,y,.745),(.151,.156,.109),verdigris,.011,mode=METAL)
            for i in range(3):
                length=[1.1,.933,.57][i]
                box((x,.626-length*.5,.203+.194*i),(.095,length,.17),maple if i==1 else oak,.011,mode=WOOD)
                cyl((x,.586,.204+.195*i),.025,.121,brass,METAL,10,(0,90,0))
        for j in range(4):
            box((0,.606,.178+j*.176),(1.919,.098,.159),oak,.013,mode=WOOD)
        for j in [0,1]:
            beam((-1+j*.133,.662,.132),(.742+j*.101,.662,.749),.094,.114,paint)
        # Fragment of a rope handle, and wooden splinters.
        path([(.945,.475,.556),(1.161,.477,.277),(1.341,.174,.127),(1.506,.011,.077),
              (1.83,.091,.06),(1.992,.386,.043)],.044,'e7b765',WOOD,8,5)
        for j in range(3):
            box((-.732-.133*j,.884+.136*j,.189),(.91,.106,.084),maple,.009,(0,-11,-31+j*16),WOOD)

def curios():
    # Brass lock and two mislaid keys, a minuscule wrench, an ink bottle.
    with joint('Keys to the old post',(-.677,-6.327,bed(-.677,-6.327)+.036),21):
        hoop(O,.118,.021,brass,METAL,turn=(90,0,0))
        for ang in [0,-42]:
            with group(O,ang):
                hoop((-.012,-.159,.013),.066,.017,gold,METAL,turn=(90,0,0))
                box((0,-.329,.028),(.037,.231,.035),brass,.007,mode=METAL)
                for j in range(2):
                    box((.032,-.429+.053*j,.034),(.084,.028,.039),gold,.005,mode=METAL)
    with joint('Rusty padlock',(3.84,-6.46,-1.346),(-63,8,35)):
        hoop((0,0,.11),.095,.026,'b8af84',METAL,ratio=1.29,k=18)
        box(O,(.282,.116,.231),brass,.03,mode=METAL)
        disc((0,-.062,.031),.035,.015,umber)
        prism([(-.012,.022),(.012,.022),(.028,-.061),(-.028,-.061)],-.071,.011,umber)
    with joint('Old green bottle',(3.963,-5.59,-1.302),(68,-13,42)):
        profile(O,[(-.24,.113),(-.204,.133),(.06,.133),(.121,.096),(.144,.065),
                   (.237,.059),(.243,.076),(.284,.075)],'378c6e',METAL,16)
        cyl((0,0,.29),.044,.083,maple,WOOD,14)
        box((0,-.123,-.076),(.144,.019,.158),ivory,.009)
        disc((0,-.143,-.071),.044,.01,carmine,INK)
        path([(-.077,-.099,.008),(-.077,-.099,.053),(-.049,-.073,.122)],.009,'a4f5de',INK,6,3)
    with joint('Spare spanner',(2.134,-6.812,bed(2.134,-6.812)+.077),-54):
        box(O,(.076,.452,.032),'bfcbc4',.014,mode=METAL)
        box((0,-.005,.017),(.023,.272,.005),slate,.002)
        hoop((0,-.231,0),.058,.021,'c1d5ca',METAL,turn=(90,0,0))
        path([(-.067,.322,0),(-.076,.252,0),(0,.197,0),(.076,.252,0),(.067,.322,0)],.031,'bccbc7',METAL,9,3)
    # Scattered copper washers, damaged enamel tiles, loose screws.
    for x,y in [(-.054,-6.527),(.091,-6.766),(1.372,-6.831),(1.142,-7.046),(2.163,-6.572),
                (3.611,-5.36),(3.781,-5.421),(.908,-6.277),(-.146,-5.389)]:
        z=bed(x,y)+.052
        hoop((x,y,z),rng(.044,.084),.014,brass,METAL,turn=(rng(73,104),rng(-16,16),0),k=14)
    for i in range(3):
        x=-1.155+i*.167;y=-5.891-i*.146
        box((x,y,bed(x,y)+.04),(.15,.23,.053),[slate,turq,peach][i],.015,(7,13,-25+i*22),STONE)

def gravel():
    # Leave the parcel's faces and mouse lead legible, even at low angles.
    large=[(-.19,-4.621,.54),(.706,-4.762,.49),(2.974,-4.851,.55),(3.54,-5.101,.38),
           (-.95,-5.352,.368),(4.198,-6.18,.294),(2.623,-6.901,.216),
           (-.736,-5.773,.183),(-.752,-7.219,.312),(3.061,-5.512,.174),
           (.204,-5.921,.312),(3.169,-5.895,.376)]
    hues=['656b62','65817d','526665','7b7971','867669','8c907d','576864','808775']
    for x,y,w in large:
        cobble(x,y,w,w*.724,pick(hues),rng(0,180))
    def clear(x,y):
        return ((x-1.553)/2.477)**2+((y+5.964)/1.124)**2<1.13
    for i in range(96):
        x=rng(-10,10);y=rng(-11,2.34)
        if clear(x,y):continue
        w=rng(.093,.488)
        cobble(x,y,w,w*rng(.42,.89),pick(hues),rng(0,179))
        for j in range(3):
            r=w*rng(.17,.4)
            cobble(x+w*rng(-1.5,1.5),y+w*rng(-1.2,1.2),r,r*.49,pick(hues),rng(0,179))
    # Fine chips form a crescent rather than an evenly spaced pebble field.
    for i in range(235):
        a=rng(-pi,pi);r=rng(.94,1.67)
        x=1.7+cos(a)*r*2.111;y=-5.967+sin(a)*r*1.226
        if clear(x,y):continue
        w=.019+.094*rand()**2
        cobble(x,y,w,w*rng(.51,.938),pick(hues+[ivory,'c3a073','b69c79']),rng(0,179))
    stands=[(-.53,-5.192,.839),(.37,-4.819,.597),(2.4,-4.744,.911),(3.197,-4.884,.683),
            (3.681,-5.209,.809),(4.14,-6.283,.642),(-.662,-6.652,.483),(1.162,-6.974,.284),
            (2.693,-6.98,.413),(3.953,-6.699,.461),(-1.601,-5.931,.757),(-1.527,-6.213,.466)]
    for j,(x,y,w) in enumerate(stands):eelgrass(x,y,w,j*.936)
    for i in range(23):
        x=rng(-7,7);y=rng(-10,1.22)
        if not clear(x,y):eelgrass(x,y,rng(.33,1.09),0,False)


def shoal_fish(i):
    # Ocher fins, a silver lateral stripe and a hinged, forked tail.
    col=['d45e31','4cacc1','ff9945','519bad','f6b341','cc6841'][i]
    with joint('Minnow %02d'%(i+1),(0,0,-.4),anim=['minnow',i]):
        with group(O,0,[.98,.79,.69,.926,.82,.71][i]):
            with group(O,(0,90,0)):
                profile(O,[(-.193,.018,.012),(-.143,.043,.032),(-.083,.073,.052),(.036,.093,.063),
                           (.112,.074,.054),(.176,.04,.032),(.189,.014,.018)],col,k=14)
            for s in [-1,1]:
                path([(-.142,.023*s,.024,.27),(-.058,.05*s,.043),(.046,.05*s,.048),(.124,.032*s,.052,.21)],
                     .011,'faffca',INK,6,3)
                ball((.121,.045*s,.035),(.024,.017,.024),ink,k=9)
                ball((.132,.055*s,.045),.008,paper,INK,k=7)
                ball((-.016,.066*s,-.007),(.062,.021,.034),gold,r=(0,19,-31*s),k=8)
            ball((-.021,0,.081),(.064,.012,.023),orange,r=(0,11,0),k=10)
            with joint('Minnow • tail',(-.177,0,0),anim=['rudder',i]):
                for side in [-1,1]:
                    ball((-.059,0,.035*side),(.085,.014,.024),gold,r=(0,31*side,0),k=8)

def lost_cargo():
    state=random.getstate()
    random.seed(1987)
    with joint('Beneath the canal'):
        with joint('Mill sandbar'):shoal()
        with joint('Shallows • pebbles and plants'):gravel()
        half_crate()
        terminal()
        handbook()
        floppy()
        curios()
        for i in range(6):shoal_fish(i)
        for j,(x,y,z) in enumerate([(1.033,-5.63,-.61),(2.37,-5.265,-.466),(3.61,-5.682,-1.086),(-.558,-5.651,-1.17)]):
            for i in range(4):
                with joint('Air pearl',(x,y,z),anim=['pearl',j,i]):
                    ball(O,.024+.008*((i+2*j)%3),'bbf3d2',FOAM,k=10)
    random.setstate(state)
