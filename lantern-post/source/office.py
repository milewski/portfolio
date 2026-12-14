"""Ferris in the radio shop. Arm pivots, loupe and charging shelf."""
from mascots import *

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

def fingers(s):
    # The left jaw grips the PCB by its service tab. The right jaw closes
    # over the cylindrical grip of the soldering iron.
    edge='df4316';shell='ff681a'
    ball(O,(.102,.086,.105),edge,k=26)
    ball((-.015*s,-.004,.013),(.099,.089,.102),shell,k=24)
    if s<0:
        for side in (-1,1):
            with joint('Ferris • upper jaw',(.039,0,.048*side),anim=['postal','jaw',side]):
                path([(-.027,0,0,1),(.031,0,side*.019,.92),(.082,-.003,side*.013,.67),
                      (.128,-.004,-side*.016,.406),(.143,-.004,-side*.036,.092)],.062,
                     'fc6217' if side>0 else 'ed4c13',k=16,smooth=4)
                if side==1:
                    path([(.005,-.061,.016,.29),(.037,-.055,.037),(.066,-.04,.035,.121)],.009,'ffb553',k=8,smooth=3)
    else:
        for side in (-1,1):
            with joint('Ferris • inner jaw',(-.028,side*.036,0),anim=['postal','spanner',side]):
                path([(.02,0,0,1),(-.034,side*.031,.012,.96),(-.089,side*.045,.016,.77),
                      (-.151,side*.049,.008,.531),(-.186,side*.03,-.009,.103)],.063,shell if side<0 else edge,k=16,smooth=5)
        ball((.011,-.085,.037),(.04,.011,.017),'ffac48',r=(0,-16,0),k=14)

def ferris():
    # A narrow step keeps all four feet grounded behind the tools.
    box((-.28,.168,.402),(1.941,.47,.778),oak,.046,mode=WOOD)
    box((-.28,.177,.779),(2.059,.512,.079),maple,.019,mode=WOOD)
    with joint('Ferris • counter',(-.38,.116,.818)):
        from avionics import workshop
        workshop()
        with group(tag='Ferris'):
            with joint('Ferris • engineer',(0,0,.358),anim=['postal','head']):
                carapace()
            for s in (-1,1):
                for j in (0,1):
                    x=s*(.46+.156*j);y=.164-.242*j
                    path([(.352*s,y,.357,1.05),((.591+.096*j)*s,y,.314,.96),
                          ((.647+.095*j)*s,y-.041,.241,.819),(x,y-.081,.014,.087)],.055,'e94012',k=14,smooth=5)
                # Two independent arm sections, with real elbows and wrists.
                for j in (0,1):
                    with joint('Ferris • forearm' if j else 'Ferris • upper arm',(.423*s,-.112,.342),
                               anim=['postal','arm',s,j]):
                        profile(O,[(0,.053),(.142,.061),(.52,.057),(.924,.048),(1,.045)],'e74313' if not j else 'fc6018',k=16)
                        if j:ball(O,(.061,.061,.13),'d23712',k=16)
            with joint('Ferris • assembly pincer',(-.863,-.54,.166),anim=['postal','grip']):
                fingers(-1)
            with joint('Ferris • soldering pincer',(.173,-.675,.383),anim=['postal','wrench']):
                fingers(1)

def ledger():
    # The SQLite wordmark is represented by its deep blue writing tablet
    # and a real, split-vane quill. The registry can be read from the quay.
    with joint('SQLite • dispatch ledger',(.548,.197,.828),9,tag='SQLite'):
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
