"""The paper mite. All measurements use a ten-unit-high proscenium with +Z up.
Build the beetle independently of the village so calm frames never draw it.
"""
import kit
from shops import *
kit.OUT=BASE/'studies'/'mite'
kit.OUT.mkdir(exist_ok=True)
kit.nodes[0]['name']='The paper mite'
# Surface IDs for the real-time velvet, lacquer, ivory, enamel and eye shaders.
VELVET,CHITIN,IVORY,FIRE,STEEL,CERAMIC,CATCH,FLAT,IRIS,GLASS=range(10)
aubergine='24162f';obsidian='130f24';navy='15132b';plum='382548';violet='64416e'
purple='523160';berry='9d325e';flame='f35335';hot='ff9048';coal='171224'
bone='ffdf9c';pearl='fff4d0';rust='9a2a30';copper='c87736';leaf='15997b'
skin='452952';shell='50385e';tip='f4ac60';wine='661f41'
def between(a,b,x):return np.array(pigment(a))*(1-x)+np.array(pigment(b))*x
def graded_ball(p,s,low,hi,mode=VELVET,r=0,k=36):
    v,f=sphere(k)
    t=np.clip(.56+.535*v[:,2:3]-.08*v[:,1:2],0,1)
    geom(v,f,between(low,hi,t),mode,v,p,r,s)
def loft(rows,c,mode=CHITIN,k=48):
    # x, y, z, horizontal and vertical radii, in a plane normal to Z.
    grid([[(x+w*cos(i*tau/k),y+d*sin(i*tau/k),z) for i in range(k)] for x,y,z,w,d in rows],c,mode,True)
def ring(p,r,w,tone,mode=STEEL,ratio=1,turn=0):
    with group(p,turn):
        path([(r*cos(a),0,ratio*r*sin(a)) for a in np.linspace(0,tau,57)],w,tone,mode,12)
def claw(pts,size,tone=bone,mode=IVORY,k=20):
    path(pts,size,tone,mode,k,6)

def body():
    # Tapered, dark belly plates. A red strip breaks through at every joint.
    graded_ball((0,.32,3.01),(1.74,1.03,2.14),obsidian,plum,k=50)
    for i in range(4):
        z=1.425+.481*i
        w=.826+.251*i
        graded_ball((0,-.066,z),(w,.75+.101*i,.56),'251735','673762',CHITIN,k=40)
        path([(w*t,-.088-(.75+.101*i)*sqrt(1-t*t),z-.218+.202*t*t,.32+(.68*(1-abs(t)))) for t in np.linspace(-.955,.955,24)],.045,berry,CHITIN,9)
    for s in [-1,1]:
        # Elytra with a rose-coloured stripe, pins and bright chips along the rim.
        with group((1.411*s,.19,3.409),(0,s*16,0)):
            graded_ball(O,(.706,.884,1.813),wine,'b8415c',CHITIN,k=40)
            path([(.46*s,-.51,1.06,.05),(.54*s,-.6,.5,.91),(.556*s,-.57,.18,1),(.51*s,-.507,-.675,.83),(.29*s,-.451,-1.37,.01)],.078,'ee5a51',CHITIN,10,7)
            for j in range(3):
                ball((.143*s,-.899+.03*j,.249-.265*j),(.059,.036,.082),hot,FIRE,k=12)
        for i in range(3):
            claw([((1.1+.15*i)*s,.16,4.411-.31*i,1),
                  ((1.89+.09*i)*s,.011,4.645-.25*i,.77),
                  ((2.42+.127*i)*s,-.055,5.01-.245*i,.012)],.438-i*.054,['7c3155','562457','47234a'][i],VELVET)
        # Fat scarf, two woven seams and the braided brass lanyard.
        ball((s*.89,-.643,3.927),(.968,.546,.422),'b62d3d',CHITIN,r=(0,s*9,0),k=32)
        path([(s*.63,-.984,4.02),(s*1.03,-1.113,3.835),(s*1.375,-.982,3.72),(s*1.639,-.72,3.69)],.057,flame,CHITIN,10,5)
        for j in range(5):
            u=j/4
            ring((s*(1.398-.513*u),-.893-.494*u,3.85-.648*u),.158,.056,'edac47',STEEL,.69,(0,-s*43,0 if j%2==0 else 57*s))
    with joint('Incident tag',(0,-1.364,3.241),-2):
        def plate(w,h,y,d,color,b,mode=STEEL):
            # Extruded octagon with clipped corners for the enamel ID tag.
            shape=[(-w+b,-h),(w-b,-h),(w,-h+b),(w,h-b),(w-b,h),(-w+b,h),(-w,h-b),(-w,-h+b)]
            with group((0,0,-.374)):prism(shape,y,d,color,mode)
        plate(1.274,.623,-.035,.202,'582643',.211,CHITIN)
        plate(1.252,.599,-.154,.073,'efa558',.188)
        plate(1.168,.528,-.209,.055,'881b32',.169,CERAMIC)
        plate(1.128,.487,-.242,.034,'ce3942',.141,CERAMIC)
        for s in [-1,1]:
            disc((1.026*s,-.274,-.371),.074,.054,'622136',CHITIN,k=20)
            ball((1.026*s,-.321,-.371),(.044,.024,.044),bone,STEEL,k=14)
            disc((.798*s,-.105,.187),.129,.099,'ae6547',STEEL)
        # Letter faces follow the same rounded heavy type as the shop signs.
        v,f=paths('CVE')
        for y,c in [(-.279,'7e2136'),(-.294,'fff5cc')]:
            with group((0,y,-.431 if y>-.28 else -.38),0,(1.598,1,1.925)):
                geom(v,f,c,FLAT)

def horn(s):
    # Swept, fluted beetle mandibles with a horn sheath at each joint.
    with joint('Horn '+str(s),(1.475*s,.14,1.156)):
        graded_ball(O,(.58,.522,.461),wine,berry,CHITIN,k=32)
        shell=[(0,0,0,1),(.593*s,-.035,.35,.818),(.947*s,-.063,1.02,.574),(1.029*s,-.101,1.568,.39),(.914*s,-.186,2.045,.226),(.665*s,-.285,2.411,.004)]
        claw(shell,.491,'31203d',CHITIN,k=34)
        claw([(.013*s,-.053,.02,1),(.397*s,-.059,.232,.936),(.685*s,-.096,.466,.726)],.531,'6c365c',CHITIN,k=28)
        claw([(.641*s,-.109,.468,.932),(.866*s,-.136,.787,.796),(.968*s,-.146,1.123,.65)],.424,'995267',CHITIN,k=28)
        claw([(.971*s,-.154,1.097,1),(1.039*s,-.147,1.535,.778),(.986*s,-.195,1.922,.491),(.826*s,-.251,2.218,.252),(.659*s,-.288,2.413,.006)],.284,'f9be83',IVORY,k=32)
        for i,(x,z,r) in enumerate([(.34,.21,.515),(.647,.45,.401),(.94,1.059,.294),(1.014,1.439,.242)]):
            with group((s*x,-.121,z),(0,s*(54-17*i),0)):
                cyl(O,r,.076,'572638' if i in (0,2) else 'f7af50',STEEL,k=36,end=r*.957)
        claw([(.365*s,-.569,.35,.02),(.611*s,-.512,.57,.83),(.814*s,-.461,.869,.02)],.031,pearl,IVORY)
    with joint('Feeler '+str(s),(.656*s,-.383,1.621)):
        path([(0,0,0),(-.127*s,0,.631),(.013*s,-.015,1.089),(.368*s,-.055,1.457),(.733*s,-.109,1.427)],.084,'301932',CHITIN,16,6)
        with group((.77*s,-.114,1.408),(0,s*31,0)):
            ball(O,(.215,.221,.245),'621e42',CHITIN,k=28)
            graded_ball((0,-.104,.077),(.191,.205,.221),'f34b31','ffd168',FIRE,k=28)
            ball((-.068,-.285,.131),(.036,.021,.061),pearl,CATCH,k=14)

def eye(s):
    with joint('Eye '+str(s),(.929*s,-1.356,.145),(8,-s*14,16*s)):
        # A raised rim and luminous bicolour iris surrounded by a dark socket.
        ball((0,.087,.014),(.893,.282,.789),obsidian,VELVET,k=48)
        ball((0,-.047,-.016),(.812,.261,.69),'a82a41',CHITIN,k=48)
        graded_ball((0,-.113,-.018),(.758,.339,.608),'ff7a2c','ffe975',IRIS,k=56)
        with joint('Gaze '+str(s),(-s*.129,-.398,-.039)):
            ball((0,.021,-.006),(.359,.112,.437),'f47320',CERAMIC,k=36)
            ball(O,(.292,.148,.388),'31122b',GLASS,k=40)
            ball((-.015,-.067,.024),(.232,.103,.325),'150d22',GLASS,k=36)
            ball((-.091,-.159,.164),(.082,.036,.109),'fffbed',CATCH,k=20)
            ball((.103,-.154,-.123),(.041,.029,.04),'ffbd50',CATCH,k=18)
        ball((-.434,-.365,-.21),(.11,.043,.041),'ffeb92',CATCH,r=(0,-24,0),k=18)
        path([(-.62*s,-.124,-.334,.08),(-.35*s,-.169,-.583,.62),(.177*s,-.195,-.676,.946),(.564*s,-.122,-.526,.563),(.883*s,-.022,-.115,.04)],.072,berry,CHITIN,12,6)
    with joint('Brow '+str(s),(.868*s,-1.532,.568)):
        path([(-.817*s,-.112,-.344,.15),(-.457*s,-.234,-.221,.886),(.182*s,-.234,.044,1),(.705*s,-.016,.294,.881),(1.12*s,.375,.424,.03)],.279,'2b1939',CHITIN,24,6)
        path([(-.68*s,-.277,-.207,.016),(-.39*s,-.395,-.049,.683),(.185*s,-.365,.214,1),(.697*s,-.098,.448,.734),(1.174*s,.371,.516,.006)],.145,'a53956',CHITIN,20,6)
        path([(-.132*s,-.442,.148,.01),(.322*s,-.435,.316,.931),(.736*s,-.213,.491,.01)],.031,flame,IVORY,12,7)

def gripe():
    # The soft palate stretches between the movable mandible and the upper lip.
    with joint('Palate',(0,0,-.941)):
        graded_ball(O,(2.037,1.351,.876),'4c123b','140c23',k=62)
    for j in range(-5,6):
        x=j*.321
        if abs(j)==5:continue
        y=-1.548*sqrt(1-(x/2.172)**2)
        z=-.505+.516*(x/2.14)**2
        h=[.332,.278,.361,.296,.649][abs(j)]
        claw([(x,y,z+.059,1),(x*.99,y-.044,z-.139,.872),(x*.961,y-.042,z-h*.746,.44),(x*.922,y-.007,z-h,.038)],.148 if abs(j)<4 else .185,pearl,IVORY)
    with joint('Jaw',(0,.1,-.172)):
        # A U-shaped jaw rising to either cheek. The fang tips stay on the lip.
        rows=[(-1.842,.023,.015,0),(-1.781,.658,.571,.048),(-1.68,1.07,.865,.137),(-1.553,1.396,1.198,.296),
              (-1.379,1.663,1.412,.471),(-1.25,1.891,1.519,.639),(-1.184,1.941,1.579,.691),
              (-1.111,1.919,1.547,.755),(-1.08,1.752,1.448,.749),(-1.15,1.591,1.099,.75)]
        width=72
        lines=[[(w*cos(a),d*sin(a)-.095,z+arc*cos(a)**2) for a in np.linspace(0,tau,width,endpoint=False)] for z,w,d,arc in rows]
        grid(lines[:7],'542749',VELVET,True)
        grid(lines[6:],'a43455',CHITIN,True)
        graded_ball((-.067,-1.298,-.964),(.841,.357,.297),'8e244b','f75d72',CERAMIC,k=40)
        path([(-.048,-1.571,-.749),(-.009,-1.637,-.828),(.011,-1.676,-.973)],.021,'be3c57',PLAIN,10,4)
        path([(1.878*cos(a),1.577*sin(a)-.095,-1.154+.714*cos(a)**2) for a in np.linspace(pi,tau,45)],.082,'a9345c',CHITIN,14)
        for j in range(-5,6):
            x=.323*j+.021
            yy=-.126-1.572*sqrt(1-(x/1.927)**2)
            z=-1.145+.725*(x/1.926)**2
            h=[.116,.161,.19,.204,.27,.299][abs(j)]
            if not j:continue
            claw([(x,yy,z-.053,1),(x,yy-.016,z+.004,.955),(x*.952,yy+.012,z+h,.018)],.135,'ffdfb6',IVORY,k=16)
        for s in [-1,1]:
            claw([(.258*s,-1.389,-1.53,.026),(.475*s,-1.43,-1.455,.872),(.783*s,-1.332,-1.338,.016)],.037,'a64463',CHITIN,k=10)

def head():
    # The cranium is an asymmetric dome with an upswept smiling lower edge.
    with joint('Crown',(0,-.16,6.082)):
        width=80
        profile_rows=[(-.563,2.084,1.41),(-.572,2.182,1.485),(-.515,2.224,1.536),(-.343,2.299,1.555),
              (-.069,2.318,1.574),(.16,2.296,1.544),(.506,2.222,1.451),(.837,2.089,1.331),(1.113,1.888,1.164),
              (1.339,1.664,1.003),(1.567,1.337,.819),(1.747,.97,.625),(1.862,.538,.337),(1.926,.05,.02),(1.926,.001,.001)]
        rows=[[(w*cos(a),d*sin(a),z+.515*cos(a)**2*max(0,.64-z*.63)) for a in np.linspace(0,tau,width,endpoint=False)] for z,w,d in profile_rows]
        grid(rows,'42264c',CHITIN,True)
        path([(2.176*cos(a),1.528*sin(a),-.555+.539*cos(a)**2) for a in np.linspace(pi,tau,49)],.076,'611837',VELVET,14)
        gripe()
        for s in [-1,1]:
            horn(s)
            eye(s)
            # Side shell and a fringe of coarse tufts.
            ball((1.975*s,-.494,-.46),(.536,.636,.714),'371b42',VELVET,k=32)
            for i,(x,y,z,h) in enumerate([(2.714,-.281,.55,.527),(2.819,-.744,.11,.583),(2.636,-.922,-.525,.471),
                                         (2.618,-.801,-1.162,.503),(2.251,-.683,-1.6,.394),(1.711,-.552,-1.878,.251)]):
                dz=.056-i*.176
                claw([((1.816-.051*i)*s,-.448,-.174+dz,1),((1.994-.046*i)*s,-.598,-.137+dz,.863),
                      ((x*.886)*s,y-.209,z*.717-.011,.516),(x*s,y,z,.021)],h,
                    ['644072','57325a','713866','592c54','4b294c','351e41'][i],VELVET,k=20)
            # Warm marks resolve as a halftone pattern on the cheeks.
            for j,(x,y,z,siz) in enumerate([(1.852,-1.136,-.313,.116),(2.066,-.937,-.216,.09),(1.996,-1.032,-.474,.063)]):
                ball((s*x,y,z),(siz,.087,siz*.73),'ff7351',FIRE,r=(0,-s*25,0),k=16)
            claw([(1.781*s,-.743,-1.209,.53),(1.947*s,-.913,-.835,.788),(1.933*s,-1.205,-.45,.495),(1.754*s,-1.467,-.219,.006)],.29,'f1a062',IVORY,k=26)
            # Frontal shell plates meet in a saddle above the eyes.
            path([(.062*s,-1.596,.263,.178),(.305*s,-1.474,.751,.928),(.696*s,-1.191,1.185,1),
                  (1.184*s,-.804,1.467,.571),(1.496*s,-.608,1.552,.002)],.109,'7a3964',CHITIN,12,6)
            path([(.37*s,-1.407,.905,.058),(.59*s,-1.223,1.232,.807),(1.04*s,-.754,1.578,.034)],.053,'9a5572',CHITIN,12,6)
        with group((0,-1.333,1.169),(-33,0,0)):
            for size,col,y in [(1.09,'28162f',0),(.976,'f9a23f',-.063),(.814,'812640',-.124)]:
                with group((0,y,0),0,size):
                    prism([(-.505,-.309),(.505,-.309),(.569,-.221),(.077,.538),(-.077,.538),(-.569,-.221)],0,.124,col,STEEL if size>.9 else CERAMIC)
            box((0,-.213,.108),(.107,.094,.31),'ffdc67',.031,mode=FIRE)
            disc((0,-.216,-.125),.064,.106,'ffdc67',FIRE)

def arm(side,small):
    s=side
    name=('Lower' if small else 'Grip')+' '+str(s)
    size=.632 if small else 1
    x=2.362 if small else 2.813
    z=2.627 if small else 4.966
    y=-1.967 if small else -2.243
    # A single stretchy local Z span connects the shoulder to a moving grip.
    with joint(name+' arm',(s*(1.18 if small else 1.464),.053,3.012 if small else 4.189)):
        w=size*.47
        profile(O,[(-.11,.041),(-.032,w*.871),(.0,w),(.38,w*.855),(.43,w*.729),(.851,w*.869),(.933,w*.681),(1.,.001)],'38213f',VELVET,k=32)
        for at in [.302,.52,.633]:
            cyl((0,0,at),w*(.965 if at<.32 else .872),.066,'77406a',CHITIN,k=26,end=w*.891)
    with joint(name,(x*s,y,z)):
        with group(scale=size):
            graded_ball((0,.061,0),(.611,.566,.976),'392043','7c375d',CHITIN,k=38)
            for i in [-1,0,1]:
                with joint(name+' finger '+str(i),(.122*s,-.241,.569*i),(9*i,-s*6*i,0)):
                    length=.87-.113*abs(i)
                    graded_ball((.296*s,.07,.021),(.496,.398,.337),'4a274c','91507a',CHITIN,k=30)
                    ball((.476*s,-.063,.006),(.291,.336,.292),'5d3055',CHITIN,k=34)
                    # Segmented bent knuckle and a curved hook. The sharp tip presses into the paper.
                    claw([(.497*s,-.122,.022,1),(.681*s,-.239,.032,.959),(length*s,-.202,.025,.732),((length+.164)*s,-.013,.014,.472),((length+.206)*s,.316,-.034,.019)],.225,pearl,IVORY,k=24)
                    path([(.133*s,-.218,.107,.01),(.261*s,-.293,.163,.867),(.386*s,-.28,.211,.028)],.034,'d26a85',CHITIN,9,5)
                    ball((.297*s,-.331,-.059),(.061,.036,.032),flame,FIRE,k=14)
            with joint(name+' thumb',(-.27*s,-.074,-.534)):
                claw([(0,0,.354,1),(-.188*s,-.119,.096,.879),(-.154*s,-.218,-.253,.723),(.136*s,-.222,-.423,.686)],.34,'673257',CHITIN)
                claw([(-.063*s,-.247,-.362,1),(.164*s,-.295,-.44,.814),(.385*s,-.258,-.429,.473),(.554*s,-.013,-.309,.023)],.191,tip,IVORY)

def build():
    with joint('Carapace'):
        body()
        head()
    for side in [-1,1]:
        arm(side,False)
        arm(side,True)
    output()

if __name__=='__main__':
    build()
    # The regular crevice sampler packs this scene using the same stream as the village.
    import sun
