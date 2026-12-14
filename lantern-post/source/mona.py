"""Mona on horseback. Model space faces -Y, z up. The five arms are
two short reaching palms, two over the stirrups and one long free curl.
The cups of the free arm travel with its Blender shape keys.
"""
from silhouette import *

COAT='272533'
WHISKER='181524'
LIP='8b3132'
PEARL='fffdf6'
SKIN='ffd0ac'
MINT='6ee9e6'
RING='3197ac'
ROSE='f58d9f'

def mask():
    # A broad head with a lowered peach oval. Both surfaces have a
    # deliberate near-flat at the front so the expression reads in profile.
    def ring(y,x,h,z,e,dip=0):
        layer=[]
        for a in np.arange(20)*tau/20:
            u=corner(cos(a),e)
            v=corner(sin(a),e)
            layer.append((x*u,y,z+h*v-dip*max(v,0.)**4*exp(-6.*u*u)))
        return layer
    quilt([ring(*r) for r in [
        (.374,.056,.049,.027,.88),(.352,.208,.169,.026,.91),
        (.278,.359,.281,.019,.90),(.138,.447,.344,.008,.85),
        (-.019,.465,.356,.005,.81),(-.165,.45,.345,-.001,.82),
        (-.257,.404,.308,-.011,.82),(-.309,.352,.268,-.028,.81),
        (-.334,.289,.206,-.039,.78),(-.348,.188,.129,-.049,.86),
        (-.35,.028,.022,-.053,1)]],COAT,finish=VELVET)
    quilt([ring(*r) for r in [
        (-.251,.229,.142,-.063,.77),(-.275,.324,.208,-.06,.80,.013),
        (-.311,.341,.222,-.06,.765,.025),(-.342,.327,.217,-.06,.771,.028),
        (-.36,.29,.191,-.06,.78,.019),(-.371,.224,.152,-.059,.83,.008),
        (-.38,.127,.101,-.062,.88),(-.382,.03,.024,-.062,1)]],SKIN,BLUSH)
    for s in (-1,1):
        with joint('Mona • ear',(.249*s,.003,.193),anim=['ride','kitten',s]):
            upright([(-.037,.148,.138,.0,0),(.014,.157,.138,.0,0),
                     (.096,.138,.109,.027*s,-.012),(.192,.076,.078,.065*s,-.026),
                     (.245,.026,.031,.089*s,-.039),(.251,.009,.012,.091*s,-.041)],COAT,finish=VELVET)
            # The inside of either ear is recessed against a dark raised lip.
            upright([(.051,.063,.014,.011*s,-.123),(.071,.101,.024,.023*s,-.116),
                     (.123,.072,.022,.045*s,-.112),(.179,.039,.016,.066*s,-.104),
                     (.204,.006,.005,.074*s,-.096)],'100f19')
        # A separate hinge per cheek lets the whiskers brush forward as
        # she turns. The free pair sweeps out beyond the silhouette.
        with joint('Mona • whiskers',(.314*s,-.284,-.084),anim=['ride','whiskers',s]):
            for j in (0,1):
                path([(0,0,-.039*j,.91),(.059*s,-.074,.007-.05*j),
                      (.155*s,-.141,.011-.061*j),
                      (.251*s,-.163,.004-.064*j,.819),
                      ((.349-.016*j)*s,-.162,-.014-.065*j,.18)],
                     .0077,WHISKER,k=7,smooth=5)
        with joint('Mona • eye',(.173*s,-.369,-.057),12*s,anim=['ride','eye',s]):
            ball(O,(.066,.014,.103),PEARL,INK,k=28)
            with joint('Mona • gaze',(0,-.012,0),anim=['ride','gaze',s]):
                ball(O,(.0465,.009,.074),'a3483e',INK,k=24)
                ball((-.016,-.009,.033),(.009,.0027,.011),'fff2dc',INK,k=12)
        with joint('Mona • lash',(.173*s,-.381,-.057),12*s,anim=['ride','lash',s]):
            path([(-.061,.008,-.008,.3),(-.035,.002,.006),
                  (0,0,.012),(.035,-.001,.006),(.061,.003,-.008,.3)],.009,LIP,k=9,smooth=4)
    ball((0,-.383,-.11),(.019,.01,.018),'a73c35',INK,k=18)
    spiral_mouth((0,-.379,-.155),.038,.021,LIP,.0067)

def cup(p,r,tangent,face,*,simple=False):
    # Local y points down the arm, z is the sucker's axis.
    z=unit(vec(face))
    x=unit(np.cross(vec(tangent),z))
    M=np.stack((x,np.cross(z,x),z),axis=1)
    with group(p,M):
        ball(O,(r*.96,r,r*.513),RING if not simple else MINT,k=10)
        if not simple:
            ball((0,0,r*.21),(r*.94,r*.97,r*.411),MINT,INK,k=11)
            ball((0,0,r*.529),(r*.50,r*.48,r*.144),'4cbfc9',k=8)

def free_arm():
    # Shaped from base to tip. Radius softens through the upstroke. The
    # intermediate columns are two different curls and a small counterturn.
    rows=vec([
         (.011,.036,.008,.072,   0,0,0,0),
         (.012,.114,-.016,.084,  0,0,0,0),
         (.022,.249,-.034,.077,  .006,.006,.014,.006),
         (.062,.377,-.012,.068, -.005,.031,.019,-.017),
         (.101,.449,.056,.06,   -.032,.051,.048,-.027),
         (.121,.472,.19,.055,  -.046,.068,.065,-.051),
         (.112,.49,.317,.051,   -.043,.078,.073,-.069),
         (.091,.55,.414,.045,   -.023,.096,.041,-.067),
         (.065,.63,.427,.041,    .006,.145,.018,-.074),
         (.052,.688,.363,.037,    .05,.17,.018,-.041),
         (.052,.715,.292,.032,    .094,.181,.041,.009),
         (.065,.765,.271,.026,   .111,.176,.032,.059),
         (.074,.817,.306,.021,   .128,.176,-.036,.077),
         (.089,.836,.375,.012,   .139,.171,-.087,.026),
         (.096,.84,.408,.002,    .146,.165,-.09,-.011)])
    with joint('Mona • tail',(0,.078,.108),anim=['ride','tendril']) as idx:
        nodes[idx].update(targets=['Perk','Hook','Counterturn'],morphFile='mona.npy')
        def sculpt(which):
            pieces[idx].clear()
            control=rows[:,:4].copy()
            if which in (1,2):control[:,1:3]+=rows[:,2*which+2:2*which+4]
            if which==3:control[:,0]-=np.maximum(0,rows[:,1]-.13)*.419
            loft=spline(control,n=4)
            track=loft[:,:3];r=loft[:,3]
            tangent=unit(np.gradient(track,axis=0))
            inner=unit(np.cross(tangent,vec((1,0,0))))
            side=unit(np.cross(inner,tangent))
            a=np.arange(14)*tau/14
            band=track[:,None]+r[:,None,None]*(side[:,None]*np.cos(a)[None,:,None]+inner[:,None]*np.sin(a)[None,:,None])
            grid(band,COAT,VELVET,close=True,cap=True,n=unit(band-track[:,None]).reshape(-1,3))
            for s in (-1,1):
                for i in (11,13,15,17,19,21,23,25,27,29,31,33,35,37,39):
                    face=unit(inner[i]*.639+s*.769*side[i])
                    cup(track[i]+face*r[i]*.954,min(.0204,.415*r[i]),tangent[i],face)
            return np.stack([np.vstack([part[k] for part in pieces[idx]]) for k in (0,1)])
        keys=[sculpt(i) for i in (1,2,3)]
        basis=sculpt(0)
        np.save(OUT/'control'/'mona.npy',np.stack(keys)-basis)

def seated(s):
    # The thigh lies over the ridge, lifts clear of the blanket and hooks
    # under the front edge. A graduated line of turquoise suckers follows it.
    lock([(.07*s,.05,.128,.078),(.156*s,.039,.122,.083),
          (.225*s,-.055,.117,.091),(.334*s,-.134,.079,.077),
          (.417*s,-.142,.036,.064),(.443*s,-.148,-.059,.059),
          (.45*s,-.157,-.128,.053),(.458*s,-.167,-.182,.049),
          (.456*s,-.207,-.203,.043),(.442*s,-.26,-.171,.031),
          (.424*s,-.272,-.141,.014),(.419*s,-.276,-.135,.004)],
          COAT,(0,1,0),n=12,finish=VELVET)
    for x,y,z,w in [(.316,-.193,.115,.019),(.364,-.19,.089,.020),
                    (.408,-.186,.056,.021),(.447,-.19,.01,.021),
                    (.468,-.199,-.04,.021),(.477,-.206,-.09,.019),(.48,-.205,-.138,.016)]:
        cup((x*s,y,z),w,(.1*s,0,-1),(.645*s,-.75,.1))

def reach(s):
    with joint('Mona • hold',(.139*s,-.051,.245),anim=['ride','palm',s]):
        lock([(.0,.037,.026,.059),(.052*s,.014,.024,.071),
              (.106*s,-.061,-.039,.069),(.123*s,-.15,-.066,.059),
              (.138*s,-.257,-.064,.055),(.131*s,-.337,-.033,.054),
              (.091*s,-.389,-.008,.043),(.058*s,-.398,.006,.026),
              (.051*s,-.402,.01,.008)],COAT,n=10,finish=VELVET)
        for i in range(4):
            cup((.15*s,-.156-.038*i,-.111+.005*i*i),.012,(0,-1,.03),(.64*s,0,-.77),simple=True)

def rider():
    with joint('Mona • passenger',(0,.199,.357),anim=['rider',.4],tag='GitHub'):
        upright([(-.038,.125,.111,0,.023),(-.003,.184,.179,0,.016),
                 (.108,.213,.192,0,.024),(.235,.184,.153,0,-.009),
                 (.328,.173,.15,0,-.047),(.422,.158,.113,0,-.073)],COAT,16,finish=VELVET)
        # Folded coral neckerchief tucked under the chin.
        upright([(.27,.171,.145,0,-.039),(.292,.206,.179,0,-.044),
                 (.336,.209,.186,0,-.049),(.363,.178,.162,0,-.043)],ROSE,16,finish=CLOTH)
        lock([(0,-.204,.328,.039,.018),(-.014,-.229,.287,.131,.025),
              (-.018,-.233,.235,.094,.027),(-.048,-.238,.153,.012,.01)],ROSE,finish=CLOTH)
        for s in (-1,1):
            seated(s)
            reach(s)
        free_arm()
        with joint('Mona • lookout',(0,-.011,.592),anim=['lookAcross',0,.938,.3]):
            with group(scale=1.038):mask()
