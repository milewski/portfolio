"""Saddle mail. Blender control cages and jewellery for the Ollama express."""
from silhouette import *
from mona import rider
from shapely import affinity

WOOL='fffaf0'
FELT='f6ede3'
CHALK='fffdf6'
DARK='252232'
TIPS='38303c'
PIPING='af4920'
THREAD='e57720'
HONEY='ffbc27'
YELLOW='ffdb4f'
GILT='ffd54b'
BRONZE='964315'

def fleece():
    # A single continuous pelt from haunch to poll. Each hand-cut station
    # gives the endpoints of the dorsal and ventral lines and half the girth.
    rows=[
      (.683,.073,.681,.021,.051),(.674,.165,.678,-.102,.157),
      (.602,.257,.587,-.231,.263),(.466,.323,.446,-.306,.344),
      (.252,.349,.266,-.333,.38),(.036,.341,.018,-.334,.383),
      (-.116,.322,-.237,-.339,.38),(-.191,.34,-.473,-.319,.369),
      (-.237,.411,-.641,-.249,.351),(-.261,.477,-.747,-.121,.334),
      (-.28,.527,-.795,.074,.315),(-.306,.592,-.818,.29,.281),
      (-.347,.664,-.826,.496,.256),(-.386,.749,-.817,.66,.236),
      (-.408,.831,-.796,.796,.202),(-.446,.879,-.746,.877,.138)]
    quilt([[(w*cos(a),.5*(y+v+(y-v)*sin(a)),.5*(z+h+(z-h)*sin(a)))
            for a in np.arange(16)*tau/16] for y,z,v,h,w in rows],WOOL,finish=FLEECE)
    # A few swept locks break the grazing silhouette. Their roots sit
    # inside the pelt instead of building the whole neck from puffs.
    for s in (-1,1):
        for y,z,x,l in [(-.466,.601,.197,.101),(-.384,.465,.218,.112),
                         (-.614,.278,.238,.108),(-.538,.064,.258,.12),
                         (-.531,-.11,.219,.106),(.462,.096,.263,.113)]:
            lock([(x*s,y,z,.044,.04),((x+.03)*s,y,z-.036,.093,.057),
                  ((x+.066)*s,y+.016,z-l,.06,.035),
                  ((x+.084)*s,y+.041,z-l-.063,.005,.007)],WOOL,(0,1,0),finish=FLEECE)
    with joint('Ollama • pompom',(0,.585,.131),(17,0,0),anim=['ride','tuft']):
        lock([(0,0,0,.096,.085),(0,.105,.013,.153,.141),
              (0,.219,.053,.146,.131),(0,.26,.098,.091,.098),
              (0,.261,.18,.016,.028)],WOOL,n=12,finish=FLEECE)
        for j in (-1,0,1):
            x=.079*j
            lock([(x,.105,.029,.053),(x*1.33,.203,.073,.064),
                  (x*1.32,.234,.144,.041),(x*1.21,.207,.201-.032*abs(j),.004)],CHALK,finish=FLEECE)

def boots():
    # Retain the exact toe pivots used by the contact microphones.
    for s in (-1,1):
        for j in (-1,1):
            with joint('Ollama • footing',anim=['ride','grade',s*j,j]):
                with joint('Hoof',(.201*s,j*.371,.519),anim=['trot',0,s*j,j]):
                    # The wool flexes about the hock. Keep the sole on its own
                    # channel so the acoustic contact follows the actual hoof.
                    with joint('Ollama • knee',(0,0,-.396),anim=['ride','knee',s*j,j]):
                        upright([(-.023,.066,.064,0,-.004),(.032,.083,.084,0,.006),
                                 (.125,.109,.104,0,.039*j),(.243,.139,.143,0,.018*j),
                                 (.338,.162,.167,0,.007),(.434,.167,.163,0,.007),
                                 (.526,.139,.133,0,0),(.579,.06,.066,0,0)],WOOL,finish=FLEECE)
                    upright([(-.503,.075,.099,0,-.027),(-.476,.084,.112,0,-.027),
                             (-.403,.093,.092,0,0),(-.354,.073,.076,0,.008)],TIPS)
                    for k in (-1,1):
                        upright([(-.518,.031,.074,k*.038,-.055),(-.512,.048,.112,k*.043,-.064),
                                 (-.479,.051,.11,k*.043,-.066),(-.445,.044,.083,k*.039,-.051),
                                 (-.437,.022,.047,k*.03,-.043)],DARK,10,.803)

def forelock():
    # Part the fringe off-centre and comb the outer locks over the temples.
    lock([(0,.109,.176,.118,.062),(0,.034,.245,.224,.106),
          (0,-.128,.249,.275,.107),(-.043,-.229,.211,.226,.083),
          (-.087,-.269,.146,.137,.052),(-.146,-.274,.107,.037,.018)],CHALK,n=12,finish=FLEECE)
    for i,(x,y,z,dx,dz,w) in enumerate([
         (-.128,-.097,.262,-.168,-.128,.111),(-.071,-.132,.271,-.176,-.196,.121),
         (.022,-.159,.264,-.146,-.211,.122),(.127,-.153,.253,-.158,-.174,.091),
         (.18,-.122,.221,.089,-.16,.095)]):
        lock([(x+.036,y+.065,z-.057,.042,.046),
              (x,y,z,w,.082),(x+dx*.263,y-.087,z+dz*.231,w,.09),
              (x+dx*.681,y-.144,z+dz*.772,w*.628,.052),
              (x+dx,y-.184+.063*abs(i-2),z+dz,.003,.006)],CHALK,n=10,finish=FLEECE)
    for i,(x,y,z,x2) in enumerate([(.019,-.032,.304,-.022),(-.071,-.077,.283,-.16),
                                   (.085,.063,.279,.046)]):
        lock([(x,y+.032,z-.077,.043),(x,y,z,.059),
              (x,y-.029,z+.047,.045),(x2,y-.08,z+.094-.008*i,.005)],CHALK,n=8,finish=FLEECE)

def alpaca():
    # A continuous nose bridge, cheeks and chin. The last rings turn down
    # under the nose so the tiny split lip makes a smile from both sides.
    rows=[(.294,.023,.078,.053),(.283,.042,.174,.16),(.203,.042,.275,.254),
          (.081,.028,.318,.301),(-.048,.008,.32,.295),(-.168,-.001,.287,.252),
          (-.226,-.025,.231,.213),(-.269,-.046,.179,.154),
          (-.336,-.064,.157,.124),(-.403,-.077,.147,.111),
          (-.446,-.075,.113,.093),(-.464,-.069,.057,.067),(-.463,-.072,.017,.024)]
    quilt([[(w*cos(a),y,z+h*sin(a)) for a in np.arange(16)*tau/16] for y,z,w,h in rows],WOOL,finish=FLEECE)
    for s in (-1,1):
        with joint('Ollama • ear',(.16*s,.027,.183),(-6,12*s,6*s),anim=['sniff',s]):
            upright([(-.018,.034,.029,0,0),(.064,.075,.061,0,.005),
                     (.161,.087,.069,-.005*s,.019),(.275,.075,.052,-.012*s,.009),
                     (.363,.039,.032,-.014*s,-.018),(.409,.009,.011,-.018*s,-.048)],CHALK,finish=FLEECE)
            upright([(.053,.007,.009,0,-.048),(.098,.04,.022,0,-.044),
                     (.186,.054,.023,-.004*s,-.039),(.263,.039,.018,-.012*s,-.042),
                     (.329,.011,.013,-.014*s,-.052),(.354,.003,.005,-.014*s,-.054)],'8f797d')
        with group((s*.231,-.219,-.011),43*s):
            with joint('Ollama • watch',anim=['ride','llama',s]):
                ball(O,(.054,.023,.048),DARK,k=25)
                ball((-.014*s,-.019,.016),(.014,.006,.014),'fffefa',INK,k=12)
                path([(.004*s,-.016,.032),(.042*s,-.002,.03),(.085*s,.009,.048,.08)],.008,DARK,smooth=5)
            with joint('Ollama • brow',(0,0,.068),anim=['ride','arch',s]):
                path([(-.061*s,.003,-.002,.23),(-.032*s,-.007,.014),
                     (-.005*s,-.007,.016),(.046*s,-.001,.005),(.091*s,.012,.009,.16)],.0115,TIPS,smooth=4,k=8)
        lock([(.176*s,.109,.089,.082),(.229*s,.121,.038,.084),
              (.257*s,.163,-.019,.07),(.276*s,.228,-.043,.007)],WOOL,(0,1,0),finish=FLEECE)
    upright([(-.058,.011,.015,0,-.469),(-.024,.063,.028,0,-.465),
             (.001,.066,.026,0,-.454),(.014,.021,.016,0,-.444)],'45343b',12,.72)
    path([(0,-.48,-.036,.934),(0,-.471,-.064),(0,-.467,-.084)],.0085,DARK,k=9,smooth=3)
    for s in (-1,1):
        path([(0,-.468,-.083),(.042*s,-.459,-.105),
              (.098*s,-.436,-.108),(.133*s,-.411,-.088),
              (.146*s,-.396,-.071,.381)],.0086,DARK,smooth=5,k=9)
    forelock()

def locket():
    # The dark backing is a single soldered plate, even across the tiny
    # gaps between the four gilded letters. Both outlines are editable.
    for s in (-1,1):
        hoop((.119*s,0,-.021),.022,.0087,GILT,METAL,ratio=1.42,k=18)
        rod((.119*s,.002,-.042),(.119*s,.002,-.089),.012,'e7a034',METAL,k=10)
    word=outline('Qwen','ariblk',lettering=True)
    x,y,u,v=word.bounds
    word=affinity.translate(word,-(x+u)*.5,-(y+v)*.5)
    with group((0,-.007,-.118),0,.498):
        pin('Qwen • casting',word.buffer(.031,quad_segs=3,join_style='round'),BRONZE,METAL)
        with group((0,-.036,.006)):
            pin('Qwen • bevel',word.buffer(.013,quad_segs=2),'e89a1f',METAL)
        with group((0,-.049,.011)):
            pin('Qwen • letters',word,'fff17b',INK)

def chain():
    with joint('Qwen • chain',(0,-.499,.378),anim=['ride','links'],tag='Qwen'):
        # Alternate the plane of the interlocking oval links, and cant the
        # pair holding the pendant forward to let it swing independently.
        count=32
        for j in range(count):
            a=tau*j/count
            pos=(.346*sin(a),-.347*cos(a),-.111*cos(a))
            axis=unit(vec([.346*cos(a),.347*sin(a),.111*sin(a)]))
            side=unit(np.cross(vec([0,0,1]),axis))
            basis=np.stack((axis,side,np.cross(axis,side)),axis=1)@rot((29 if j%2 else -52,0,0))
            hoop(pos,.049,.0115,GILT if j%2 else 'f1af24',METAL,basis,ratio=.548,k=16)
        with joint('Qwen • pendant',(0,-.358,-.107),anim=['ride','drop']):
            locket()

def stitch(s,x,z,scale=1.):
    # Small single-colour, woven smile repeats. Only the centre patch
    # contains the full six-colour Hugging Face emblem.
    with group((x,-.0387,z),0,scale):
        for k in (-1,1):
            path([(.027*k,0,.008),(.022*k,0,.016),(.017*k,0,.009)],.0039,THREAD,INK,k=5,smooth=3)
            path([(.031*k,0,-.024),(.042*k,0,-.014),(.052*k,0,-.019,.22)],.0038,THREAD,INK,k=5,smooth=3)
        path([(-.016,0,-.004),(0,0,-.016),(.016,0,-.004)],.0041,THREAD,INK,k=5,smooth=3)
        path([(.046*cos(a),0,.046*sin(a)) for a in np.arange(9)*tau/8],.0028,THREAD,INK,k=5,smooth=3)

def embroidery(s):
    # Speaker's right is visible as the express comes back along the upper
    # towpath. On the other side, retain the little white llama maker's mark.
    with group((.083*s,-.041,-.032),tag='Hugging Face' if s>0 else 'Ollama'):
        if s>0:
            with group(O,0,.279):
                for i in range(6):
                    layer='Hugging Face '+str(i)
                    with group((0,-.003*i,0)):
                        pin(layer,outline(layer),marks[layer]['hex'])
        else:
            hoop(O,.104,.008,PIPING,CLOTH,k=36)
            disc(O,.101,.01,THREAD,CLOTH,k=36)
            logo('Ollama',(0,-.007,0),.181,'ffefad')
    for x,z,r in [(-.192,-.093,1.039),(-.128,.023,.987),(-.199,.126,.982),
                  (.022,.122,.735),(.203,.104,1),(.237,-.039,.76),(-.062,-.122,.6)]:
        stitch(s,x*s,z,r)

def border(a,b,h,c,w):
    t=np.arange(24)*tau/24
    row=[(a*corner(cos(u),.437),h,b*corner(sin(u),.437)) for u in t]
    path(row+row[:1],w,c,CLOTH,k=7,smooth=3)

def pommel():
    # The handle emerges from the forward ridge of the saddle. Its two
    # wrapped grips are long enough to slide a paw along between footfalls.
    for s in (-1,1):
        path([(.229*s,-.097,.251,1.69),(.239*s,-.124,.336,1.17),
              (.281*s,-.176,.441),(.294*s,-.203,.531),
              (.269*s,-.235,.572),(.191*s,-.242,.57),(.14*s,-.234,.555),
              (.127*s,-.194,.483),(.142*s,-.134,.315,1.35)],.022,'9f501b',CLOTH,k=11,smooth=5)
        rod((.143*s,-.239,.567),(.291*s,-.239,.567),.024,GILT,METAL,k=14)
        rod((.169*s,-.239,.567),(.269*s,-.239,.567),.026,'793529',CLOTH,k=14)
        for k in range(6):
            x=.174+.018*k
            rod((x*s,-.239,.567),((x+.005)*s,-.239,.567),.027,'b4652e',CLOTH,k=12)
        ball((.295*s,-.238,.567),(.026,.03,.03),HONEY,METAL,k=12)
        ball((.314*s,-.238,.567),(.014,.019,.019),GILT,METAL,k=10)

def blanket():
    # A fitted pad bends over the withers into the two quilted corners.
    with group((0,.117,.114)):
        quilt([[(x*cos(a),y,z+h*corner(sin(a),.85)) for a in np.arange(16)*tau/16]
             for y,x,z,h in [(.396,.14,.088,.067),(.341,.331,.086,.119),
                (.265,.402,.077,.166),(.067,.408,.081,.177),(-.161,.41,.077,.176),
                (-.318,.416,.089,.157),(-.377,.316,.101,.119),(-.392,.124,.136,.041)]],HONEY,BROCADE)
        for s in (-1,1):
            with group((.388*s,.001,0),90*s,tag='Hugging Face' if s>0 else 'Ollama'):
                # The appliqué sits on the flat central field between the welts.
                quilt([[(u*corner(cos(a),.436),y,v*corner(sin(a),.436))
                        for a in np.arange(24)*tau/24] for y,u,v in [
                        (.054,.268,.171),(.052,.317,.223),(.038,.337,.242),
                        (.001,.339,.249),(-.029,.334,.243),(-.038,.31,.225),
                        (-.038,.268,.187),(-.038,.187,.12)]],YELLOW,BROCADE)
                border(.331,.244,-.011,PIPING,.018)
                border(.32,.235,-.024,HONEY,.024)
                border(.291,.211,-.04,'be5520',.009)
                border(.277,.198,-.039,'ffe775',.005)
                embroidery(s)
                with joint('Saddle • brass keeper',(.039*s,.002,-.234),anim=['ride','buckle',s]):
                    box((0,.0,-.072),(.067,.037,.164),'995022',.014,mode=CLOTH)
                    box((0,-.02,-.068),(.047,.01,.147),'de8121',.004,mode=CLOTH)
                    hoop((0,-.009,-.152),.049,.012,'89411d',METAL,ratio=1.34,k=20)
                    hoop((0,-.016,-.151),.047,.01,GILT,METAL,ratio=1.31,k=20)
                    rod((-.036,-.031,-.118),(.036,-.031,-.118),.009,'fff3a3',METAL,k=12)
                    disc((0,-.025,-.055),.011,.014,GILT,METAL,k=10)

def ollama():
    boots()
    with joint('Ollama • saddle mail',(0,0,.681),anim=['saddle',0],tag='Ollama'):
        fleece()
        blanket()
        pommel()
        chain()
        with joint('Ollama • head',(0,-.588,.873),anim=['lookAcross',0,.484,.83]):
            alpaca()
        rider()
