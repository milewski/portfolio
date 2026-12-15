"""Ferris in the radio shop. Arm pivots, loupe and charging shelf."""
from mascots import *
from silhouette import lock, upright

def carapace():
    # A single closed loft. The teeth merge into the crown, leaving a smooth
    # front for the eyes. It remains one silhouette at grazing angles.
    rings=[];colors=[];k=192
    for u in np.linspace(0,pi,37):
        row=[]
        depth=cos(u)
        r=sin(u)**.76
        for i in range(k):
            a=i*tau/k
            t=max(0,sin(a))
            teeth=(.5-.5*cos(30*a))**1.63 if i<k//2 else 0
            tip=.095*teeth*exp(-19.6*depth*depth)
            x=(.611*r+tip)*cos(a)
            z=(.446*r+tip)*sin(a) if t>0 else .205*r*sin(a)
            row.append((x,.361*depth,z))
            c=np.clip((z+.148)*1.446,0,1)
            colors.append([247+8*c,73+64*c,17+5*c])
        rings.append(row)
    grid(rings,colors,PLAIN,True)
    # Two glints per eye, an apricot cheek and tiny spots in the shell.
    for s in (-1,1):
        with joint('Ferris • lens',(.153*s,-.347,.068),s*13,anim=['postal','eye',s]):
            ball(O,(.092,.052,.107),'23162a',k=28)
            ball((-.024,-.048,.042),(.032,.013,.035),'fffbe5',INK,k=16)
            ball((.032,-.047,-.016),.010,'ffd098',INK,k=10)
        with group((s*.291,-.317,-.016),s*21):
            ball(O,(.066,.014,.026),'ff9d5f',INK,k=16)
        with group((s*.392,-.239,.173),s*24):
            for i,(x,y,z,r) in enumerate([(0,0,0,.021),(-.044,-.013,.024,.013),(.027,.022,.034,.012)]):
                ball((x*s,y,z),(r,.014,r*.8),'ffa83d',k=12)
    path([(-.063,-.363,-.023),(-.027,-.365,-.047),(.015,-.365,-.049),(.063,-.363,-.018)],.011,'541d27',k=10,smooth=6)

def enamel(palette,steps=12):
    # Soft painted bands follow the edit loops, including both cap fans.
    colors=np.asarray([pigment(c) for c in palette],dtype=np.uint8)
    return np.vstack([np.repeat(colors,steps,axis=0),colors[[0,-1]]])

def arm_shell(fore):
    # Two rigid, closed subdivision cages. Broad at the elbow, narrow
    # where the palm rolls over the wrist. The shared pivot sits inside
    # both caps so that there is no exposed gap at a deep bend.
    if fore:
        rows=[
            (-.074,.023,.022,0,0),(-.061,.059,.054,0,0),
            (-.025,.079,.072,0,0),(.006,.081,.076,0,0),
            (.027,.077,.071,0,0),(.041,.075,.070,0,0),
            (.048,.079,.075,0,0),(.074,.087,.083,0,0),
            (.108,.092,.087,0,0),(.168,.089,.082,0,0),
            (.233,.076,.070,0,0),(.276,.063,.059,0,0),
            (.308,.052,.049,0,0),(.326,.026,.022,0,0)]
        palette=['b72c11','bf2e11','c93810','d93b0f','ea4610','cd350c',
                 'da3310','fa5511','ff7018','ff811c','fd6212','ea4312','d93810','cf330e']
    else:
        rows=[
            (-.062,.025,.024,0,0),(-.048,.072,.068,0,0),
            (-.015,.091,.087,0,0),(.039,.094,.086,0,0),
            (.066,.091,.084,0,0),(.084,.082,.076,0,0),
            (.127,.078,.072,0,0),(.196,.087,.081,0,0),
            (.239,.081,.077,0,0),(.255,.074,.071,0,0),
            (.265,.069,.066,0,0),(.275,.06,.057,0,0),
            (.297,.027,.026,0,0)]
        palette=['be2d0d','cc340c','e3430d','f9520f','fb6014','d6420f',
                 'e84910','fb6613','f35b11','da390e','cf390e','ce360d','b7270b']
    upright(rows,enamel(palette))

def walking_leg(s,front):
    # A single bent tarsus with a curved knee, deep red instep and
    # a pointed foot. The animation pivot is at the ground contact.
    lock([(s*.018,.013,.003,.005,.006),
          (s*.022,.016,.015,.012,.016),
          (s*.052,.022,.067,.027,.033),
          (s*.081,.032,.145,.043,.045),
          (s*.094,.044,.214,.055,.057),
          (s*.086,.052,.258,.069,.067),
          (s*.049,.066,.292,.07,.068),
          (-s*.033,.068,.316,.055,.057),
          (-s*.125,.076 if front else .037,.338,.056,.054),
          (-s*.218,.077 if front else -.041,.358,.052,.054),
          (-s*.29,.087 if front else -.117,.389,.027,.029)],
         enamel(['891920','9a211c','c22a17','d84012','f14d11','ff6413',
                 'f45313','df3b11','cd3211','bc3010','9b2810'],10),
         normal=(0,1,0),n=10)

def fingers(s):
    # The left claw closes vertically on the lifting tab. The right one
    # folds horizontally around an insulated iron handle or the radio grip.
    # Each two-lobed chela has a single broad palm and hinged fingertips.
    upright([(-.111,.032,.026,0,0),(-.097,.083,.067,0,0),
             (-.056,.118,.094,0,0),(-.011,.128,.105,-.007*s,0),
             (.053,.119,.096,-.012*s,0),(.102,.084,.073,-.02*s,0),
             (.127,.036,.028,-.021*s,0)],
            enamel(['bf2c11','d5390d','ed4c0e','fc5b10','ff7516','ff8c22','ff982d']))
    with group((-.012*s,-.086,.063),(0,s*17,0)):
        ball(O,(.034,.013,.016),'ffaf48',k=16)
        ball((s*.043,.006,-.011),(.011,.009,.01),'ffc25a',k=12)
    for side in (-1,1):
        if s<0:
            # The lower tooth curls under the tab, the upper one bears
            # on the top of the brass stud. Neither touches a rotor.
            tip=.145 if side==1 else .164
            with joint('Ferris • upper jaw',(.039,0,.048*side),anim=['postal','jaw',side]):
                lock([(-.042,0,0,.032,.029),(-.026,0,.014*side,.065,.064),
                      (.016,0,.025*side,.077,.071),(.065,0,.028*side,.06,.056),
                      (.108,-.002,.017*side,.043,.039),(tip-.017,-.004,-.011*side,.028,.025),
                      (tip-.003,-.004,-.034*side,.01,.009),(tip,-.004,-.041*side,.004,.004)],
                     enamel(['dc3b0f','fa5810','ff7819','ff821c','ff7315','fa5111','ec3c12','c73012']
                            if side>0 else
                            ['c63210','db380e','f3480f','fa5a12','f44a0d','e33b11','db3410','bc2e0f']),
                     normal=(0,1,0),n=12)
        else:
            with joint('Ferris • inner jaw',(-.028,side*.036,0),anim=['postal','spanner',side]):
                lock([(.048,0,0,.027,.025),(.016,side*.007,.002,.071,.064),
                      (-.043,side*.041,.012,.078,.063),(-.085,side*.061,.016,.061,.049),
                      (-.14,side*.067,.006,.041,.036),(-.167,side*.05,-.002,.028,.023),
                      (-.186,side*.028,-.009,.011,.009),(-.191,side*.02,-.012,.004,.004)],
                     enamel(['d43d0f','fc5910','ff7616','ff801c','ff7515','fc5511','ec3a10','c72b0e']
                            if side<0 else
                            ['bf330f','e13c0f','f45212','fd5e11','f44d0f','ed3c11','cf3010','b3250e']),
                     normal=(0,0,1),n=12)

def ferris():
    # Extend the rear step for the two short paces to the flight station.
    box((-.28,.388,.402),(1.941,.91,.778),oak,.046,mode=WOOD)
    box((-.171,.397,.779),(2.277,.952,.079),maple,.019,mode=WOOD)
    with joint('Ferris • counter',(-.38,.116,.818)):
        from avionics import workshop
        workshop()
        with group(tag='Ferris'):
            with joint('Ferris • engineer',(0,0,.358),anim=['postal','head']):
                carapace()
            for s in (-1,1):
                for j in (0,1):
                    with joint('Ferris • step',(s*(.462+.117*j),.173-.226*j,0),
                               anim=['postal','step',s,j]):
                        walking_leg(s,j)
                    with joint('Ferris • forearm' if j else 'Ferris • upper arm',(.423*s,-.176,.348),
                               anim=['postal','arm',s,j]):
                        arm_shell(j)
            with joint('Ferris • assembly pincer',(-.578,-.54,.322),anim=['postal','grip']):
                fingers(-1)
            with joint('Ferris • soldering pincer',(.694,-.646,.396),anim=['postal','wrench']):
                fingers(1)

def ledger():
    # The SQLite wordmark is represented by its deep blue writing tablet
    # and a real, split-vane quill. The registry can be read from the quay.
    with joint('SQLite • dispatch ledger',(.681,.197,.828),9,tag='SQLite'):
        with group((0,-.038,.236),(-17,0,0)):
            box(O,(.428,.134,.486),'164e76',.026)
            box((.007,-.022,.009),(.401,.111,.451),paper,.021)
            box((0,-.076,0),(.429,.036,.477),'195987',.014)
            box((-.165,-.027,.001),(.076,.186,.486),'143c60',.018)
            for z in [-.163,.146]:
                box((-.167,-.028,z),(.083,.188,.024),brass,.006)
            logo('SQLite',(.032,-.098,.043),.278,'b5e7ff')
            logo('SQLite'+' ',(.029,-.098,-.139),.269,'f4f1df',tag='SQLite')
            box((.123,-.015,-.257),(.043,.027,.092),red,.003)
        with group((.152,.184,0)):
            profile(O,[(0,.091),(.019,.114),(.116,.115),(.151,.072),(.185,.072)],'123b60',k=12)
            cyl((0,0,.185),.079,.036,brass,k=16)
            cyl((0,0,.198),.049,.043,'123b60',k=16)
            with joint('SQLite • quill',(.0,0,.174),(-8,22,3),anim=['sway',4,1.3,.047]):
                path([O,(.0,0,.219),(.042,.016,.521),(.135,.088,.843,.341)],.011,'daeddb',k=6,smooth=4)
                for side in [-1,1]:
                    for j in range(11):
                        t=j/11
                        x=.117*t*t;h=.161+.663*t;v=.074*t*t
                        w=.098*(sin(t*pi)*.982+.174)
                        if j==6 and side<0:w*=.59
                        verts=[(x,v,h),(x+side*w,v+.041,h+.094),(x+side*w*.9+.011,v+.047,h+.161),(.114*(t+.096)**2,v+.008,h+.067)]
                        geom(verts,[(0,1,2),(2,3,0)],(['55bfdd','63c3e0'] if side==1 else ['2881b3','246daa'])[j%2])
