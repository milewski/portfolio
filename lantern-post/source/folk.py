"""The postal guild. Each coat, mask, ear profile, hand tool and satchel is a mesh."""
from shops import *
fur={
'fox':('da662a','fff1c4','48242a'),'cat':('e79939','ffedb2','85402b'),
'rabbit':('fff0ce','fff7e4','e28263'),'puffin':('203449','fff2ce','ef5926'),
'otter':('945334','f9cf90','492f30'),'panda':('c45029','ffebba','4f252c'),
'frog':('80ab40','ffe7a5','375a2a'),'badger':('978475','fff1d3','332830'),
'mouse':('99918b','ffdfb9','ce846b'),'sloth':('6e4c3a','f4ca85','482332'),
'owl':('915031','ffdda4','50342e')}
def parcel(p,w,name,c=oak,yaw=0,tied=True):
    with group(p,yaw,w,name):
        box((0,0,.436),(1,.91,.849),c,.042,mode=WOOD)
        for i in [-1,1]:
            for j in [-1,1]:
                box((i*.442,j*.39,.438),(.138,.163,.881),maple,.016,mode=WOOD)
            for z in [.072,.804]:box((0,i*.417,z),(.924,.117,.103),'eabc79',.014,mode=WOOD)
            if tied:box((.314*i,0,.853),(.067,.894,.034),brass,.007)
        # One address label. The other panels carry joinery and handling marks.
        for angle in (0,90,180,-90):
            with group(O,angle):
                v=-.507 if angle%180 else -.464
                if angle==0 and name:
                    box((0,v,.431),(.601,.035,.596),tint(c,.849),.014)
                    logo(name,(0,v-.022,.431),.488,white,tag=name)
                elif angle==180 or not angle:
                    beam((-.342,v,.147),(.342,v,.731),.075,.045,'dda469')
                    beam((.342,v,.147),(-.342,v,.731),.075,.045,'dda469')
                    for i in (-1,1):disc((.299*i,v-.034,.69),.019,.017,umber,k=8)
                else:
                    for i in (-1,1):
                        box((i*.267,v,.432),(.029,.033,.752),tint(c,.64))
                        box((i*.083,v-.019,.444),(.043,.028,.211),ivory)
                        prism([(i*.083-.074,.513),(i*.083+.074,.513),(i*.083,.617)],v-.019,.027,ivory)
                    box((0,v-.018,.289),(.336,.028,.032),ivory)
def post(p,w=.55,angle=0):
    with group(p,angle,w,''):
        box(O,(1,.114,.68),'ffefc9',.027)
        for i in [-1,1]:
            rod((i*.467,-.061,.318),(0,-.072,-.046),.021,oak,k=6)
            rod((i*.473,-.061,-.299),(i*.106,-.072,.014),.015,peach,k=6)
        disc((0,-.083,-.024),.13,.048,red,k=16)
        hoop((0,-.112,-.024),.088,.013,'fb9466',k=16)
        for i in [-1,1]:rod((0,-.114,-.047),(.057*i,-.114,.007),.013,ivory,k=6)
def hats(kind,col):
    if kind=='post':
        ball((0,0,.421),(.396,.352,.162),col,k=20)
        cyl((0,-.016,.366),.339,.117,umber,k=22)
        ball((0,-.301,.34),(.34,.219,.049),ink,k=16)
        disc((0,-.369,.437),.087,.034,brass,METAL)
        box((0,-.388,.438),(.071,.013,.042),ivory)
        for i in [-1,1]:disc((i*.306,-.166,.373),.039,.032,gold)
    if kind=='straw':
        profile((0,.039,.293),[(0,.762,.665),(.051,.749,.649),(.179,.361,.349),(.268,.319,.281),(.326,.132),(.33,.001)],'edb854',WOOD,32)
        for k in range(4):
            hoop((0,.039,.344+.021*k),.723-k*.066,.015,'b17c35',turn=(90,0,0),ratio=.88,k=32)
        cyl((0,.039,.497),.357,.089,red,k=24,end=.341)
        for i in [-1,1]:path([(i*.467,.029,.328),(i*.45,-.099,-.081),(i*.146,-.272,-.414),(0,-.274,-.441)],.012,oak,k=6,smooth=3)
    if kind=='wool':
        profile(O,[(.287,.456,.356),(.399,.399,.345),(.584,.296,.228),(.667,.108,.12),(.678,.012)],col,CLOTH,22)
        hoop((0,0,.309),.421,.071,col,CLOTH,turn=(90,0,0),ratio=.778)
        ball((0,0,.709),.116,ivory,k=14)
    if kind=='goggles':
        for s in [-1,1]:
            disc((.187*s,-.318,.302),.177,.138,umber,METAL)
            disc((.187*s,-.401,.302),.148,.051,brass,METAL)
            disc((.187*s,-.436,.302),.123,.04,ocean)
            ball((.187*s-.031,-.464,.345),(.053,.009,.026),white)
def face(kind,phase,hat='',cap=slate):
    if kind=='sloth':return sloth_face(phase)
    c,cream,dark=fur[kind]
    if kind in ['fox','panda','badger']:
        profile(O,[(-.403,.051,.089),(-.347,.304,.27),(-.194,.537,.381),(-.058,.577,.423),(.15,.502,.394),(.281,.422,.322),(.378,.248,.199),(.405,.03,.026)],c,k=26)
        for s in [-1,1]:
            for j in range(3):
                rod((s*.372,-.097,.013-.111*j),(s*(.653-j*.033),-.072,-.06-.146*j),.136,c,k=10,end=.009)
            ball((.278*s,-.291,-.19),(.267,.134,.136),cream,r=(9,-17*s,0),k=16)
        if kind=='badger':
            for s in [-1,1]:ball((s*.242,-.329,.027),(.164,.107,.291),dark,r=(0,-16*s,0),k=16)
    else:
        ball(O,(.481,.407,.447),c,k=24)
    for s in [-1,1]:
        if kind in ['fox','cat','panda']:
            with group((s*.284,.02,.217),(0,17*s,-8*s)):
                profile(O,[(-.101,.192,.135),(.104,.199,.153),(.259,.133,.098),(.421,.022,.023)],c,k=14)
                prism([(-.119,.094),(.125,.094),(.023,.352)],-.109,.038,'ffb37c')
                if kind=='fox':cyl((0,0,.366),.068,.109,dark,k=12,end=.017)
        if kind=='rabbit':
            with group((s*.201,0,.286),(0,s*16,-11*s)):
                ball((0,0,.341),(.15,.119,.489),c,k=18)
                ball((0,-.069,.371),(.096,.062,.384),'ee9981',k=14)
        if kind in ['mouse','otter','badger']:
            f=.221 if kind=='mouse' else .148
            ball((s*.369,0,.297),f,c,k=14);ball((s*.378,-.063,.312),.754*f,'ed9784',k=14)
        if kind in ['puffin','sloth','owl']:
            ball((s*.168,-.285,-.051),(.245,.167,.329),cream,k=18)
            if kind=='sloth':ball((s*.255,-.411,.034),(.19,.046,.097),dark,r=(0,24*s,0),k=16)
        if kind=='frog':ball((s*.268,-.11,.261),(.203,.213,.201),c,k=16)
        if kind=='panda':
            ball((s*.24,-.318,-.013),(.155,.135,.139),dark,k=14)
            ball((s*.236,-.361,.148),(.086,.038,.038),cream,k=12)
        t=.025 if kind!='frog' else .278
        depth=-.393 if kind not in ['puffin','owl','panda','sloth','badger'] else -.451
        if kind=='frog':depth=-.302
        size=.086 if kind not in ['puffin','owl'] else .102
        with joint('Blink',(s*(.207 if kind!='frog' else .272),depth,t),anim=['blink',phase]):
            ball(O,(size*.794,.043,size),ink,k=14)
            ball((-.019,-.04,.036),(.022,.011,.025),white,INK,k=8)
        if kind not in ['panda','badger','puffin','owl']:
            ball((s*.311,-.326,-.111),(.069,.033,.041),'f08f6e',r=(0,0,25*s),k=10)
        if kind in ['cat','otter','mouse','fox']:
            for j in range(2):rod((s*.238,-.419,-.14-.04*j),(s*(.583-.05*j),-.411,-.114-.116*j),.009,umber,k=5,end=.003)
    if kind in ['puffin','owl']:
        profile((0,-.441,-.083),[(-.101,.042),(-.026,.166,.188),(.061,.152,.153),(.132,.029)],orange,k=16)
        path([(-.15,-.483,-.091),(0,-.629,-.116),(.15,-.483,-.091)],.012,umber,smooth=3)
    elif kind=='frog':
        ball((0,-.211,-.169),(.372,.243,.205),cream,k=16)
        path([(-.233,-.396,-.083),(0,-.458,-.128),(.233,-.396,-.083)],.017,umber,smooth=4)
    else:
        for s in [-1,1]:ball((s*.069,-.388,-.136),(.124,.119,.105),cream,k=14)
        ball((0,-.49,-.081),(.089,.06,.058),ink,k=14)
        path([(-.074,-.481,-.162),(0,-.493,-.192),(.072,-.481,-.159)],.011,umber,smooth=4)
    hats(hat,cap)
def embroidery(job):
    # The jackets belong to the locals. Only the stitched patch should light up
    # when a mouse passes over a mark on the cloth.
    stamp={'read':'Figma','fish':'Tailwind CSS'}.get(job)
    if not stamp:
        for j in range(3):ball((0,-.306+.029*j,.186+.127*j),.03,brass,METAL,k=8)
        return
    with group((0,-.284,.323),(-13,0,0),tag=stamp):
        disc(O,.169,.054,'cd994a',CLOTH,k=30)
        disc((0,-.026,0),.154,.021,'133748' if job=='fish' else '282536',CLOTH,k=30)
        for j in range(19):
            a=tau*j/19
            ball((.158*sin(a),-.032,.158*cos(a)),(.0065,.005,.005),'ffe1a9',k=6)
        if stamp=='Figma':
            # Two lobes in the first two rows and the rounded green foot.
            for x,z,c in [(-1,1,'f14f1e'),(1,1,'ff816e'),(-1,0,'a268fc'),(1,0,'1bcbfc'),(-1,-1,'2ed59a')]:
                disc((.041*x,-.044,.082*z),.041,.011,c,INK,k=18)
                if x<0 or z==1:
                    box((.0205*x,-.044,.082*z+(.0205 if z<0 else 0)),(.041,.011,.041 if z<0 else .082),c,mode=INK)
        else:
            logo(stamp,(0,-.044,0),.26 if job=='fish' else .233,'50dafe' if job=='fish' else 'ff983a')
def critter(kind,p,yaw,scale,coat,hat='',job='walk',tag='',cap=slate,phase=None):
    if phase==None:phase=rand()*tau
    c,cream,dark=fur[kind]
    walking=job=='walk' or job=='mail'
    seated=job in ['fish','row','read','type','pilot']
    with group(p,yaw,scale,tag or None):
        for s in [-1,1]:
            if job=='type':
                ball((s*.171,-.077,.097),(.118,.186,.112),coat,k=14)
                rod((s*.171,-.217,.101),(s*.171,-.235,-.216),.089,ink,k=12)
                ball((s*.171,-.269,-.214),(.119,.139,.093),umber,k=12)
            elif seated:
                ball((s*.168,-.102,.192),(.149,.248,.138),coat,k=12)
                ball((s*.171,-.272,.144),(.119,.134,.119),umber,k=12)
            else:
                with joint('Boot',(.168*s,0,.403),anim=['foot',phase,s] if walking else None):
                    rod(O,(0,0,-.266),.116,dark,k=12)
                    ball((0,-.064,-.276),(.142,.192,.125),umber,k=14)
                    ball((0,-.064,-.334),(.143,.194,.062),ink,k=12)
        lift=.146 if seated else .298
        with joint('Jacket',(0,0,lift),anim=['body',phase,job]):
            if kind in ['fox','panda','cat','mouse','otter','badger']:
                with joint('Tail',(0,.24,.141),anim=['tail',phase]):
                    if kind in ['cat','mouse']:
                        path([(0,0,.06),(.299,.261,.152),(.446,.34,.431),(.379,.43,.767),(.487,.468,.814,.36)],.066 if kind=='cat' else .026,c,smooth=4)
                    else:
                        path([(0,0,.046,.542),(-.046,.367,.041),(.123,.631,.187,1.12),(.139,.761,.437,.72),(.29,.749,.571,.019)],.196,c,smooth=4)
                        ball((.174,.75,.483),(.127,.132,.143),cream,k=14)
                        if kind=='panda':
                            for j in range(3):ball((.069*j-.043,.387+j*.116,.067+.071*j),(.216,.069,.211),dark,r=(24,0,0),k=14)
            profile(O,[(.012,.204,.194),(.047,.358,.282),(.184,.374,.319),(.429,.311,.26),(.642,.253,.215),(.677,.068)],coat,CLOTH,k=18)
            hoop((0,0,.091),.358,.026,tint(coat,.66),turn=(90,0,0),ratio=.821)
            embroidery(job)
            hoop((0,0,.591),.323,.064,red if coat!=red else gold,CLOTH,(90,0,0),.849)
            if walking:
                path([(-.311,0,.609),(-.204,-.239,.509),(.064,-.31,.316),(.283,-.184,.175),(.378,-.019,.091)],.039,umber)
                box((.337,.04,.159),(.168,.414,.331),oak,.036,r=(0,9,3),mode=WOOD)
                box((.431,.04,.239),(.043,.429,.133),maple,.014)
            for s in [-1,1]:
                if job=='type':continue  # hand targets are actual Moonlander switches
                with joint('Paw',(.291*s,0,.473),anim=['arm',phase,s,job]):
                    rod(O,(.146*s,-.07,-.189),.115,coat,k=12)
                    ball((s*.139,-.069,-.187),.114,coat,k=12)
                    rod((s*.147,-.091,-.178),(.137*s,-.253,-.342),.096,coat,k=12)
                    ball((.126*s,-.293,-.366),(.112,.116,.122),c,k=14)
                    if s==1 and job=='mail':post((.12,-.367,-.316),.558,-14)
                    if job=='signal' and s==1:
                        rod((.121,-.303,-.488),(.121,-.303,-1.096),.023,maple)
                        prism([(.13,-1.076),(.48,-.961),(.135,-.782)],-.293,.021,red)
                    if s==1 and job=='wave':lantern((.154,-.331,-.712),.711,1,False)
                    if job=='pound' and s==1:
                        rod((.126,-.176,-.46),(.144,-.746,-.267),.044,oak,WOOD)
                        box((.149,-.729,-.264),(.222,.162,.326),iron,.044)
                        box((.149,-.729,-.412),(.183,.162,.079),brass,.016)
                    if job=='read' and s==1:
                        with joint('Arrival',(-.299,-.467,-.369),(54,0,0),anim=['accept']):
                            post(O,.716)
            with joint(kind.title()+' / head',(.0,-.067,.903),anim=['head',phase,job]):
                face(kind,phase,hat,cap)
def crate_stack(x,y,z,brands,yaw=-12,size=.736):
    with group((x,y,z),yaw,size):
        layout=[(-.535,0,0),(.541,0,0),(0,.022,.877),(-.516,.939,0),(.538,.941,0)]
        for j,(k,c) in enumerate(brands):parcel(layout[j],1,k,c,rng(-6,6))

def sloth_face(phase):
    # The white mask, asymmetrical fringe and mint field of the Unsloth mark.
    base='201e29';milk='fff7db';mint='14bda1'
    ball(O,(.493,.396,.465),base,k=28)
    ball((0,-.209,.014),(.391,.235,.299),milk,k=28)
    for j in range(12):
        a=tau*j/12
        d=.121+.073*(j%3==2)
        path([(.334*cos(a),.117+.278*sin(a),.017),(.398*cos(a),.047+.308*sin(a),-.148),(.409*cos(a),.011+.318*sin(a),-.275),(.327*cos(a-.104),.021+.239*sin(a),-.22-d,.119)],.102,base,k=10,smooth=3)
    for s in [-1,1]:
        path([(.443*s,-.163,.01),(.316*s,-.342,.001),(.174*s,-.411,.026)],.091,base,k=14,smooth=4)
        ball((.184*s,-.388,.024),(.113,.114,.104),base,k=20)
        with joint('Unsloth • blink',(s*.183,-.497,.037),anim=['blink',phase]):
            ball(O,(.047,.017,.048),milk,k=14)
            ball((-.013,-.013,-.019),(.027,.014,.027),base,k=10)
        path([(.004,-.448,-.113),(.032*s,-.439,-.15),(.082*s,-.432,-.149),(.107*s,-.419,-.123)],.015,base,smooth=4)
    ball((0,-.446,-.021),(.047,.036,.039),base,k=14)
    path([(0,-.453,-.097),(0,-.451,-.119)],.019,base,k=9)
    for k in range(3):
        a=.083*k-.077
        path([(.054,-.12,.394),(a,-.252,.287),(a-.022,-.34,.246),(a-.069+k*.019,-.397,.199-.034*(k%2),.231)],.061,base,k=12,smooth=4)
    path([(-.174,-.021,.36),(-.024,-.095,.438),(.126,-.114,.501),(.194,-.086,.491,.141)],.071,base,smooth=4,k=10)
    hoop((0,0,-.342),.338,.057,mint,CLOTH,turn=(90,0,0),ratio=.91,k=26)
