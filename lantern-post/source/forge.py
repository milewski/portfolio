"""The maker's stall. Large sculpted elephant sign based on the supplied dab.svg."""
from mascots import *

@contextmanager
def pivot(name,p,side=0):
    # Put a hinge at the sculpted root and preserve the original pose at rest.
    with joint('FrankenPHP • '+name,p,anim=['maker',name,side]):
        with group(tuple(-x for x in p)):yield

def frankenphp():
    green='b3cd38';lime='cfdc77';violet='38276b';steel='c3b2d3';shade='858d2c';iv='fffdf2'
    with joint('FrankenPHP • dab',tag='FrankenPHP'):
        # Hand-formed tummy, stepped feet, pointed tail and tuft.
        profile(O,[(.294,.024,.031),(.323,.215,.229),(.385,.371,.294),(.542,.439,.348),(.746,.431,.338),(.979,.341,.294),(1.238,.293,.235),(1.395,.286,.225),(1.436,.006,.007)],green,k=32)
        ball((-.117,-.211,.679),(.289,.158,.329),lime,k=26)
        path([(-.296,.027,.509,1.114),(-.525,.027,.463),(-.523,-.039,.296,.92),(-.426,-.026,.153,.821)],.179,green,smooth=5,k=18)
        path([(.283,0,.6,1.225),(.498,-.011,.379,1.04),(.626,-.061,.166,.749)],.209,green,smooth=5,k=18)
        for s in [-1,1]:
            x=-.5 if s<0 else .707
            ball((x,-.094,.101),(.229,.233,.097),green,r=(0,0,s*29),k=22)
            ball((x,-.094,.041),(.213,.214,.038),'829237',r=(0,0,s*29),k=18)
        with pivot('tail',(.353,.175,.607)):
            path([(.348,.179,.602),(.612,.237,.593),(.718,.249,.681),(.771,.235,.81,.579)],.053,green,k=10,smooth=5)
            blade([(.734,.217,.706,.01,.01),(.79,.231,.83,.074,.043),(.873,.191,.878,.093,.046),(.966,.146,.981,.005,.004)],violet,(0,1,0))
        # The right arm is extended along the diagonal of the pose.
        with pivot('wave',(.193,.057,1.122)):
            path([(.076,.071,1.109,.903),(.614,.086,1.293),(.854,.036,1.422,.976),(.988,-.087,1.538,.826)],.188,green,k=20,smooth=5)
            ball((.973,-.082,1.535),(.211,.168,.157),green,r=(0,-41,-6),k=20)
        with joint('FrankenPHP • head',(-.139,-.021,1.673),(3,-17,-5),anim=['maker','head']):
            # Butterfly ears flare upward. The pair have independent depth and a rolled lip.
            for s in [-1,1]:
                with pivot('ear',(.39*s,.054,.039),s):
                    a=[(-.574,.042,.041,.479*s,.165),(-.52,.202,.108,.554*s,.129),(-.394,.293,.14,.599*s,.08),(-.229,.296,.151,.619*s,.041),(.031,.293,.138,.632*s,.042),(.249,.282,.133,.646*s,.019),(.411,.241,.123,.683*s,.027),(.512,.182,.093,.729*s,.011),(.559,.053,.041,.764*s,.002),(.558,.005,.006,.761*s,.0)]
                    profile(O,spline(a,3),green,k=26)
                    path([(.532*s,-.076,.337,.23),(.648*s,-.104,.457),(.805*s,-.079,.484,.84),(.893*s,-.06,.388,.119)],.025,'e5e98d',k=9,smooth=4)
                    path([(.465*s,-.04,-.384,.1),(.659*s,-.067,-.409),(.791*s,-.077,-.242,.066)],.041,shade,k=10,smooth=4)
                with group((.551*s,-.174,.035),(0,90*s,0)):
                    cyl(O,.073,.203,steel,k=12)
                    cyl((0,0,.052),.061,.188,'9288b9',k=12)
                    cyl((0,0,.137),.146,.124,steel,k=8,r=22.5)
                    cyl((0,0,.144),.132,.131,steel,k=8,r=22.5)
                    cyl((0,0,.213),.082,.021,'8871ad',k=8,r=22.5)
            # Squarish head with a curved cheek taper and a black-purple hair cap.
            head=[(-.564,.067,.091),(-.501,.29,.234),(-.364,.408,.342),(-.137,.508,.406),(.063,.514,.418),(.206,.496,.41),(.308,.434,.35),(.372,.326,.261),(.383,.041,.054)]
            profile(O,spline(head,3),green,k=40)
            hair=[(.245,.481,.398),(.307,.452,.367),(.359,.399,.32),(.389,.373,.289),(.397,.277,.226),(.398,.001,.002)]
            profile(O,hair,violet,k=40)
            for j in range(10):
                a=(j-5)*.276;b=a+.276
                u=(.48*sin(a),-.403*cos(a),.261)
                v=(.48*sin(b),-.403*cos(b),.261)
                w=(.516*sin(a+.066),-.435*cos(a+.066),.124-.038*(j%2))
                p=[u,w,v,tuple(.987*t for t in u),tuple(.964*t for t in w),tuple(.987*t for t in v)]
                geom(p,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],violet)
            path([(.522*sin(a),-.421*cos(a),.016) for a in np.linspace(-1.5,1.5,29)],.015,violet,k=8)
            for i in range(-3,4):
                a=.317*i
                with group((.519*sin(a),-.429*cos(a),.016),math.degrees(a)):
                    rod((0,0,-.048),(0,0,.048),.017,violet,k=8)
                    for z in [-.048,.048]:ball((0,0,z),.017,violet,k=8)
            # Pixel shades. Each step lies on the curved face, including the white
            # checkerboard reflections, rather than a separate billboard.
            for s in [-1,1]:
                with group((s*.199,-.407,-.155),s*17):
                    for k in range(4):
                        box((s*.006*(3-k),0,.065-.045*k),(.408-.079*k,.067,.049),violet,.002)
                    for x,z in [(-.054,.054),(.041,.054),(.084,.009)]:
                        box((x*s,-.036,z),(.039,.014,.038),'ffffff',.001,mode=INK)
                    path([(.159*s,0,.064),(.231*s,.055,.063),(.334*s,.196,.078)],.026,violet,k=7,smooth=3)
            box((0,-.445,-.091),(.183,.048,.066),violet,.007)
            for s in [-1,1]:
                path([(.306*s,-.187,-.293,1.18),(.344*s,-.338,-.452,.984),(.385*s,-.379,-.674,.594),(.466*s,-.419,-.776,.023)],.096,iv,k=16,smooth=5)
            # A long upswept trunk, cleft near the tip, three violet wrinkle lines.
            with pivot('trunk',(0,-.332,-.227)):
                trunk=[(-1.121,.018,.029,.279,-.821),(-1.079,.094,.078,.273,-.827),(-.991,.129,.134,.216,-.806),(-.802,.165,.173,.118,-.759),(-.614,.189,.186,.037,-.683),(-.437,.209,.187,0,-.526),(-.29,.218,.172,0,-.401),(-.151,.143,.129,0,-.298)]
                profile(O,spline(trunk,4),green,k=28)
                for j,(x,y,z,w) in enumerate([(.021,-.784,-.477,.148),(.049,-.855,-.578,.124),(.088,-.916,-.68,.094)]):
                    path([(x+w*cos(a),y+.037*(cos(a)**2)+.034*sin(a),z+.059*sin(a),.113+.887*sin(a)) for a in np.linspace(.018,pi-.018,13)],.014,violet,k=8)
                for s in [-1,1]:ball((.27+.054*s,-.919,-1.029),(.024,.013,.019),shade,k=10)
        # Far arm bends across the face and just touches the top corner of the glasses.
        with pivot('elbow',(-.213,.019,1.094)):
            path([(-.137,.023,1.089),(-.456,-.074,.978),(-.617,-.29,1.067),(-.562,-.474,1.292),(-.403,-.583,1.401)],.183,green,k=18,smooth=5)
            ball((-.427,-.571,1.401),(.241,.178,.149),green,r=(1,-38,6),k=24)
            for x,y,z,r in [(-.468,-.741,1.381,.057),(-.413,-.744,1.472,.035),(-.374,-.738,1.418,.024),(-.356,-.714,1.483,.023)]:
                ball((x,y,z),(r,.016,r*.874),'dfeb88',k=12)
