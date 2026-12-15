"""FrankenPHP's soft parts. The feet and ear rims keep their subdivision
cages and named shape keys all the way into the editable Blender file.
X points out along the shoulders, forward is -Y and Z is up, in metres.
"""
from silhouette import *

skin_tone='b1d13e'
sole_tone='82942e'
ivory='fff0c1'
iris='41294c'
ink='231734'
rim='e1ed82'

def shade(strip, index, rgb, mix):
    a=strip[index,:3].astype(float)
    strip[index,:3]=np.rint(a+(np.array(pigment(rgb))-a)*mix).clip(0,255)

def weights(ob,node,poses):
    """Keys go on the closed cage, before Catmull-Clark smoothing."""
    base=ob.shape_key_add(name='Basis',from_mix=False)
    assert len(ob.modifiers)==1 and ob.modifiers[0].type=='SUBSURF'
    abc=np.empty((len(base.data),3),'f')
    base.data.foreach_get('co',abc.ravel())
    p=abc+np.asarray(ob.location)
    node['targets']=[]
    for label,movement in poses(p):
        assert movement.shape==p.shape
        key=ob.shape_key_add(name=label,from_mix=False)
        key.data.foreach_set('co',(abc+movement).astype('f').ravel())
        key.value=0.
        node['targets'].append(label)

def leg_shapes(ob,node):
    s,end=node['limb']
    name=('left' if s<0 else 'right')+('-front' if end<0 else '-hind')
    node['morphFile']='march-'+name+'.npy'
    def poses(p):
        # Nail bed and sole are rigid. The shoulder is held in the ribcage
        # even as the foot rises, rolls, or plants on the angled decking.
        x,y,z=p.T
        t=np.clip((z+.434)/.66,0,1)
        shear=t*t*(3-2*t)
        muscle=np.sin(pi*t)**2
        for i,(span,plus,minus) in enumerate([
            (.52,'Step left','Step right'),(.61,'Reach','Push off'),(.52,'Extend','Take weight')]):
            for sign,label in ((1,plus),(-1,minus)):
                q=np.zeros_like(p)
                q[:,i]=span*sign*(shear if i!=2 else np.interp(t,[0,.125,.834,1],[0,.112,.883,1]))
                if i==2:
                    # Widen the pad on compression, narrow it on extension.
                    q[:,0]-=sign*muscle*(x+.007*s)*.246
                    q[:,1]-=sign*muscle*(y-.021)*.199
                else:
                    # Keep the exposed side convex on a long stride.
                    q[:,i]+=muscle*p[:,i]*.175
                yield label,q
        q=np.zeros_like(p)
        # A leading wrist and a trailing hock have different profiles.
        q[:,1]=muscle*(.071 if end<0 else -.075)
        q[:,0]=s*muscle*.032
        yield 'Fold wrist' if end<0 else 'Bend hock',q
    weights(ob,node,poses)

def leg(s,end):
    front=end<0
    with joint('FrankenPHP • instep',anim=['march','grade',s,end]):
        with joint('FrankenPHP • step',(.217*s,-.242 if front else .472,.53),anim=['march','step',s,end]):
            with joint('FrankenPHP • foreleg' if front else 'FrankenPHP • hind leg',
                       anim=['march','limb',s,end]) as k:
                nodes[k]['limb']=[s,end]
                h=.049 if front else .086
                rows=[(-.530,.072,.075,.014,-.019),(-.529,.129,.137,.014,-.018),
                      (-.521,.153,.163,.014,-.019),(-.502,.166,.176,.014,-.021),
                      (-.454,.165,.168,.011,-.02),(-.408,.155,.151,.009,-.012),
                      (-.371,.141,.135,.008,.001),(-.326,.14,.133,.007,.017),
                      (-.271,.136,.143,.002,.51*h),(-.209,.13,.14,-.001,.92*h),
                      (-.15,.136,.136,-.002,h),(-.106,.143,.152,-.002,.89*h),
                      (-.041,.157,.169,-.004,.5*h),(.037,.177,.174,-.012,.006),
                      (.128,.192,.192,-.023,-.009),(.216,.182,.172,-.038,-.016),
                      (.281,.151,.144,-.065,-.032),(.334,.09,.084,-.094,-.054),
                      (.356,.035,.043,-.112,-.061)]
                upright([(z,w,h,s*x,y) for z,w,h,x,y in rows],skin_tone,12,.921,PERIWINKLE)
                col=pieces[k][0][2]
                for i,q in enumerate([1,1,.78,.36,.18,.02,.122,.019,.0,.04,.142,.0]):
                    shade(col,slice(i*12,(i+1)*12),sole_tone,q)
                shade(col,-2,sole_tone,1)
            # Three shell-coloured nails and a darker round pad under the
            # weight-bearing edge. They share the sole's rigid transform.
            with group((s*.014,-.02,0),s*4):
                for j in (-1,0,1):
                    r=.95 if j else 1.06
                    with group(O,j*34):
                        with group((0,-(.152 if j else .162),-.492),0,r):
                            upright([(-.031,.028,.008,0,.002),(-.025,.043,.016,0,0),
                                    (0,.046,.019,0,-.002),(.022,.04,.017,0,0),
                                    (.041,.029,.011,0,.003),(.048,.012,.007,0,.006)],
                                    ivory,8,.814,BLUSH)
                ball((0,-.003,-.527),(.117,.123,.004),sole_tone,BLUSH,k=16)


def shell(s):
    """One turned ear. Uneven contours form a high swept tip, soft
    earlobe and an inset concha. The entire rim can bend past the root.
    """
    silhouette=[
        (.386,.049),(.426,.152),(.449,.27),(.443,.361),
        (.405,.405),(.345,.424),(.285,.434),(.213,.419),
        (.147,.38),(.079,.319),(.032,.234),(.008,.142),
        (-.016,.024),(-.035,-.071),(-.024,-.161),(.008,-.248),
        (.048,-.316),(.112,-.359),(.192,-.361),(.249,-.335),
        (.301,-.297),(.324,-.209),(.336,-.116),(.356,-.046)]
    rings=[]
    # From the back to the lip then curl inward underneath it. The
    # final loops turn forwards again to form the little ledge at the root.
    sections=[(.11,.093,'8aab36'),(.51,.085,'98b632'),(.795,.056,'abcd38'),
              (.933,.027,'b8d946'),(1,-.016,'c2dc51'),(.997,-.046,'ccdf5f'),
              (.947,-.074,'d5e86b'),(.879,-.083,'c4da54'),(.819,-.074,'acc338'),
              (.761,-.046,'8ea62a'),(.642,-.022,'93ad2e'),(.569,-.016,'a6bd36'),
              (.402,-.029,'bacc4b'),(.226,-.046,'c4d555'),(.09,-.055,'bace4b')]
    for radius,depth,_ in sections:
        layer=[]
        for x0,z0 in (silhouette if s==1 else silhouette[::-1]):
            x=.175+radius*(x0-.175)
            z=.027+radius*(z0-.027)
            # A thick rolled edge at the top, slimmer towards the lobe.
            y=depth*(.845+z*.78)+.094*z+.061*sin(13*x-1.16)*(.75+z)-.058*x
            y-=.025*exp(-((z-.218)**2+(x-.211)**2)/.011)*max(0,1-abs(radius-.58)/.28)
            layer.append((s*x,y,z))
        rings.append(layer)
    with joint('FrankenPHP • ear',(.304*s,-.008,.008),(0,4*s,27*s),anim=['march','ear',s]) as k:
        nodes[k]['pinna']=s
        quilt(rings,skin_tone,PERIWINKLE)
        col=pieces[k][0][2]
        n=len(silhouette)
        for j,(_,_,tone) in enumerate(sections):
            shade(col,slice(j*n,(j+1)*n),tone,1)
        for j,w in enumerate((.14,.45,.67,.89,.94,.75,.37,.01)):
            # The highlight follows the rolled upper edge, even in a flap.
            shade(col,6*n+(j+2 if s==1 else n-j-3),'fbf7ad',w)
            shade(col,10*n+(j+2 if s==1 else n-j-3),'748c23',w)
            shade(col,13*n+(j if s==1 else n-j-1),'d9df69',w)

def ear_shapes(ob,node):
    s=node['pinna']
    node['morphFile']='march-ear-'+('left' if s<0 else 'right')+'.npy'
    def poses(p):
        x,y,z=p.T
        falloff=np.clip((x*s-.023)/.405,0,1)
        for label,angle,twist in [('Catch the breeze',-.79,-.34),('Sweep back',.72,.36)]:
            a=angle*falloff*(.712+.48*z)
            curl=twist*falloff**2
            xx=s*x-.023
            A=xx*np.cos(a)-y*np.sin(a)
            B=xx*np.sin(a)+y*np.cos(a)
            d=np.stack([s*(A+.023),B*np.cos(curl)-z*np.sin(curl),
                        B*np.sin(curl)+z*np.cos(curl)],axis=1)
            yield label,d-p
        q=np.zeros_like(p)
        lobe=np.clip((.12-z)/.48,0,1)**1.4
        q[:,0]=s*lobe*(.037-.155*falloff)
        q[:,1]=lobe*.139
        q[:,2]=lobe*(.064-.052*falloff)
        yield 'Curl the lobe',q
    weights(ob,node,poses)

def gaze(s,cheek):
    # A small, rounded orbital ridge under each eyebrow. The white,
    # chocolate iris, honey crescent and highlights blink together.
    center=cheek(s*.201,-.034,.004)
    with joint('FrankenPHP • blink',center,s*26.4,anim=['march','blink',s]):
        ball((0,0,.003),(.095,.021,.093),'473047',VELVET,k=32)
        ball((0,-.006,-.002),(.089,.022,.084),'fff9ec',GLAZE,k=32)
        with joint('FrankenPHP • gaze',(-s*.011,-.026,-.005),anim=['march','gaze',s]):
            ball(O,(.061,.014,.067),'39203d',INK,k=32)
            ball((0,-.004,-.005),(.056,.014,.059),'ba673b',INK,k=28)
            ball((0,-.01,.004),(.052,.013,.055),'21182d',INK,k=28)
            path([(-.029,-.016,-.044,.17),(-.016,-.016,-.051),
                  (.004,-.014,-.054),(.018,-.014,-.049,.29)],.0045,'ffcb6c',INK,k=7,smooth=3)
            ball((-.019,-.024,.028),(.018,.006,.019),'ffffff',INK,k=18)
            ball((.027,-.021,-.022),(.007,.004,.008),'fffef6',INK,k=12)
    with joint('FrankenPHP • wink',center,s*26.4,anim=['march','crease',s]):
        path([(x*s,y,z,w) for x,y,z,w in [(-.076,-.027,-.002,.12),(-.048,-.037,.013,.92),
            (-.011,-.044,.019,1),(.034,-.043,.012,.91),(.068,-.029,-.004,.71),
            (.083,-.021,-.013,.12)]],.0105,ink,k=9,smooth=4)
    with joint('FrankenPHP • brow',cheek(s*.207,.056,.011),s*26,anim=['march','brow',s]):
        lock([(x*s,y,z,w,d) for x,y,z,w,d in [(-.077,-.009,-.007,.006,.005),
              (-.05,-.014,.007,.014,.009),(-.007,-.013,.013,.013,.008),
              (.043,-.008,.007,.01,.007),(.076,-.004,-.014,.002,.003)]],
              '492845',(0,0,1),finish=VELVET)
    # Two little islands of colour high on the cheek, off the smile line.
    for x,z,r in [(.304,-.09,.016),(.332,-.105,.009),(.318,-.119,.006)]:
        with group(cheek(s*x,z,.002),s*27):
            ball(O,(r,.004,r*.695),'e3ac50',BLUSH,k=12)
