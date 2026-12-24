"""The Lantern Line. Twin canal lifts and the evening food market."""
from pathlib import Path
from promenade_marks import *
import json

layout_path=Path(__file__).resolve().parents[2]/'web'/'promenade-paths.js'
plan=json.loads(layout_path.read_text(encoding='utf8').split('promenadePlan =',1)[1].split(';',1)[0])
Y=plan['waterfront'];Z=plan['elevation'];W=plan['halfWidth']
N=Y+W;S=Y-W;L=plan['extent'];M=plan['market']
postblue='214858';deep='153841';teal='217575';copper='da8156'
cedar=['bc7145','c5804d','c97e48','bd7548','d68955','c57848']
sides=(-1,1)


def decking():
    # Offset the cut lines in the two travel lanes. Dowel holes remain
    # flush. Leave a short strip each side for the pedestrians.
    n=58;pitch=L*2/n
    for i in range(n):
        x=-L+pitch*(i+.5)
        top=.003*sin(i*3.763)
        box((x,Y,Z-.078+top),(pitch-.009,2*W-.018,.155),pick(cedar),.015,mode=WOOD)
        for s in sides:
            for d in sides:
                cyl((x+pitch*.354*d,Y+(W-.155)*s,Z+.002+top),.013,.008,umber,WOOD,8)
        if i%3==1:
            box((x,Y,Z+.003),(.158,.026,.012),'eca364',.004,mode=METAL)
    for side in sides:
        y=Y+side*.737
        box((0,y,Z+.003),(2*L-.12,.027,.011),'eaab72',.003,mode=WOOD)
        for x in (-8.61,-4.47,-.33,3.81,7.95):
            with group((x+.39*side,Y-.366*side,Z+.006),90*side):
                for j in (0,.155):
                    for s in sides:
                        beam((.113*s,j,0),(0,-.079+j,0),.009,.04,'ffc880',METAL,0)
    # Petals inlaid in the pedestrian exit to the lighthouse.
    with group((0,Y-1.073,Z+.003)):
        cyl(O,.242,.012,umber,WOOD,24)
        cyl((0,0,.006),.223,.009,'16636a',METAL,24)
        for i in range(6):
            with group(O,60*i):
                ball((0,.116,.012),(.031,.071,.006),gold,METAL,k=8)
        cyl((0,0,.013),.047,.014,ivory,k=12)


def piling(x,y,top,r=.126):
    height=top+.935
    cyl((x,y,top-.5*height),r,height,umber,WOOD,k=12,end=r*.89)
    for z in (.088,top-.24,top-.268):
        cyl((x,y,z),r*1.075,.047,'935333' if z<.1 else '955e42',WOOD,12)
    cyl((x,y,top-.027),r*1.29,.127,postblue,METAL,12)


def joists():
    # Long shallow scallops, cast-iron gussets and brass keystones.
    span=2.50
    for side in sides:
        y=Y+side*(W-.084)
        for h,w,m,c in ((-.207,.137,.146,deep),(-.302,.071,.177,postblue),(-.172,.036,.188,brass)):
            box((0,y,Z+h),(L*2-.022,m,w),c,.008,mode=METAL)
        for i in range(-5,6):
            x=i*span
            piling(x,y,Z-.276)
            for sign_ in sides:
                beam((x,y,Z-1.023),(x+sign_*.711,y,Z-.292),.122,.136,'744434')
            box((x,y,Z-.441),(.328,.309,.287),postblue,.023,mode=METAL)
            disc((x,y+.164*side,Z-.435),.082,.041,brass,METAL,k=10)
        for i in range(-5,5):
            x=i*span
            section=[]
            for j in range(11):
                f=j*.1
                section.append((x+f*span,y,Z-.756+.387*sin(f*pi)**.68))
            path(section,.073,'256367',METAL,8,2)
            for j in (1,2,8,9):
                a,b,h=section[j]
                box((a,b,(h+Z-.243)/2),(.044,.083,Z-.243-h),brass,.005,mode=METAL)
    for sign_ in sides:
        for x in (10.3,12.4,14.36):
            beam((sign_*x,Y+W-.203,Z-.331),(sign_*x,plan['terrace']+.179,Z-.331),.148,.244,deep)
            for y in (Y+.833,plan['terrace']+.181):
                piling(x*sign_,y,Z-.378,.163)


def lantern_post(x,y,h=.524,beacon=False):
    cyl((x,y,Z+h*.438),.063,h*1.025,umber,WOOD,k=12)
    cyl((x,y,Z+.051),.086,.122,postblue,METAL,k=12)
    cyl((x,y,Z+h-.049),.076,.083,postblue,METAL,k=12)
    cyl((x,y,Z+h+.003),.081,.044,brass,METAL,k=12)
    if not beacon:return
    with group((x,y,Z+h)):
        profile(O,[(.021,.082),(.051,.113),(.073,.125),(.101,.108)],deep,METAL,k=8)
        cyl((0,0,.196),.104,.202,'ffcb78',EMIT,k=12)
        for a in (45,135,225,315):
            with group(O,a):
                cyl((0,.099,.191),.011,.215,postblue,METAL,6)
        profile(O,[(.293,.154),(.314,.148),(.349,.078),(.392,.038)],postblue,METAL,k=8)
        ball((0,0,.396),.033,brass,METAL,k=10)
        lamp((0,0,.184),1.51,'ffad4a',.625)


def cord(xa,xb,y,count,back=True):
    # Taut lower safety cable on the camera edge, traditional deep catenary
    # on the far side. Leave the three gates free of posts.
    h=.574 if back else .218
    for i in range(count+1):
        x=xa+(xb-xa)*i/count
        lantern_post(x,y,h,back and (i%4==2 or count==1))
        if i:
            dx=(xb-xa)/count
            path([(x-dx*(1-j/8),y,Z+h-.075-(.158 if back else .041)*sin(pi*j/8)) for j in range(9)],
                 .021 if back else .014,'ffd091' if back else copper,k=7)


def gate_rail(label,xa,xb,y,count,sign):
    """A nested drawer carries the guard cables when the express opens."""
    from promenade_traffic import act,ease
    with joint(label,anim=['Safety rail']) as uid:
        def travel(t):
            k=ease((t-31.2)/1.6)*ease((41.6-t)/1.6)
            return dict(xyz=(0,sign*.568*k,0))
        act(uid,travel)
        # Tuck the sliding ledge just below the cedar walking surface.
        # Both pull-out edges leave the lift approaches and pier clear.
        n=count*4;dx=(xb-xa)/n
        for j in range(n):
            x=xa+dx*(j+.5)
            box((x,y-sign*.321,Z-.052),(abs(dx)-.009,.672,.084),oak if j%3 else maple,.008,mode=WOOD)
            box((x,y-sign*.071,Z-.01),(abs(dx)-.068,.031,.009),brass,.003,mode=METAL)
        box(((xa+xb)*.5,y,Z-.081),(abs(xb-xa)+.072,.051,.137),postblue,.008,mode=METAL)
        for j in range(count+1):
            x=xa+dx*j*4
            box((x,y-sign*.254,Z-.11),(.091,.617,.078),brass,.006,mode=METAL)
        cord(xa,xb,y,count,sign>0)


def evening_quay():
    with joint('01    Apricot cedar crossing'):
        decking()
        joists()
        gap=plan['lane']-plan['halfPassage']-.086
        gate_rail('Far cable',-gap,gap,N-.067,8,1)
        for s in sides:
            gate_rail('Near cable '+str(s),1.056*s,(M-.082)*s,S+.047,4,-1)
            cord((2*plan['lane']-gap)*s,(L-.171)*s,N-.092,1)
            # The near edge widens here so customers can queue away from
            # the main promenade while the couriers turn around.
            d=S-plan['terrace'];length=L-M
            for j in range(15):
                box((s*(M+(j+.5)*length/15),S-.5*d,Z-.078),
                     (length/15-.012,d-.015,.154),pick(cedar),.014,mode=WOOD)
            for z,h,c in ((-.205,.153,deep),(-.161,.041,brass)):
                box((s*.5*(M+L),plan['terrace']+.068,Z+z),(length,.144,h),c,.006,mode=METAL)
            cord(s*(M+.117),s*(L-.105),plan['terrace']+.065,3,False)


def slat(a,b,span,c,width=.108):
    # Closed, inclined hexahedron. Equal Y slices keep the skew crossing's
    # two transition seams exactly perpendicular to the quay.
    v=[]
    for dz in (-width,0):
        v+=[(p[0]+s*span,p[1],p[2]+dz) for p,s in [(a,-1),(b,-1),(b,1),(a,1)]]
    f=[(0,3,2,1),(4,5,6,7)]
    f.extend((i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4))
    geom(v,f,c,WOOD,flat=True)


def approach(a,b,span,moving=False):
    d=np.linalg.norm(vec(a)-vec(b));count=round(d/.242)
    def at(t,shift=0,dz=0):
        p=vec(a)+(vec(b)-vec(a))*t
        return p+vec((shift,0,dz))
    for i in range(count):
        slat(at((i+.019)/count),at((i+.981)/count),span,pick(cedar))
        if i%2==0:
            for s in sides:cyl(at((i+.5)/count,(span-.137)*s,.002),.018,.01,brass,METAL,k=9)
    n=max(2,round(d/1.31))
    for s in sides:
        x=s*(span-.06)
        for h,w,c in [(-.131,.118,postblue),(-.091,.033,brass),(.034,.084,teal)]:
            beam(at(0,x,h),at(1,x,h),w,.105,c,METAL,.006)
        for j in range(n+1):
            t=.033+.934*j/n
            cyl(at(t,x,.201),.038,.418,postblue,METAL,k=10)
            cyl(at(t,x,.409),.047,.047,brass,METAL,k=10)
        for h,w,c in [(.208,.013,'f4b270'),(.407,.027,teal)]:
            rod(at(.025,x,h),at(.975,x,h),w,c,METAL,k=10)
        if moving:
            # Cyan guidance strips on the soffit, navigable by the toy boat.
            for t in (.23,.5,.77):
                beam(at(t-.059,x,-.197),at(t+.059,x,-.197),.024,.084,'67e6da',EMIT,.004)
    if moving:
        for t in (.017,.983):
            for j in range(-5,6):
                box(at(t,j*.113,.005),(.072,.056,.012),gold if j%2 else deep,.003,-15,METAL)


def lock(side):
    from promenade_traffic import act,hoist
    key='west' if side<0 else 'east'
    x,y,h=plan[key];cross=plan['lane']*side;foot=plan['foot']
    a=(x,y,h);b=(cross,foot,plan['crest']);span=plan['halfPassage']
    with joint('02    '+key.title()+' lift abutments'):
        approach(b,(cross,N,Z),span)
        for s in sides:
            for p in (a,b):
                u,v,w=p[0]+s*(span+.112),p[1],p[2]
                # Cast iron pump, bolted flange, gear shroud and stripe.
                # Set the west cylinders on cantilevered shoes. The returning
                # whale's port flipper sweeps the former pile at the waterline.
                if side<0 and p is a:
                    piling(u,v+.235,w-.347,.143)
                    box((u,v+.118,w-.363),(.344,.568,.101),deep,.013,mode=METAL)
                    beam((u,v+.235,w-.63),(u,v-.054,w-.403),.078,.094,brass,METAL)
                else:
                    piling(u,v,w-.27,.143)
                cyl((u,v,w-.157),.174,.283,deep,METAL,k=16)
                for dz,rad,col in [(-.322,.182,brass),(-.084,.182,copper),(-.026,.172,teal)]:
                    cyl((u,v,w+dz),rad,.038,col,METAL,k=16)
                for i in range(8):
                    t=tau*i/8
                    cyl((u+.134*cos(t),v+.134*sin(t),w+.002),.014,.034,brass,METAL,k=6)
            piling(cross+s*(span-.066),N+.177,Z-.174,.118)
    with joint(key.title()+' lock lift',anim=['Lock lift']) as uid:
        act(uid,lambda t:dict(xyz=(0,0,hoist(t,side))))
        approach(a,b,span,True)
        for s in sides:
            for p in (a,b):
                u,v,w=p[0]+s*(span+.112),p[1],p[2]
                cyl((u,v,w-1.996),.081,4.15,'b5c9c3',METAL,16)
                cyl((u,v,w+.098),.119,.107,postblue,METAL,12)
                box((u-s*.093,v,w+.103),(.275,.147,.099),teal,.017,mode=METAL)
                cyl((u,v,w+.193),.092,.103,'ffb95c',EMIT,12)
                profile((u,v,w+.244),[(0,.108),(.037,.082),(.075,.025)],deep,METAL,k=12)


def access():
    with joint('03    Beacon footway'):
        end,h,span=plan['beacon']
        approach((0,S,Z),(0,end,h),span)
        for s in sides:
            piling(s*(span-.076),S-.06,Z-.198)
            piling(s*(span-.076),end+.066,h-.221)
    with joint('04    Airmail landing'):
        x,y,h=plan['west']
        width=3.44;cx=-14.31;edge=-4.685
        for j in range(15):
            box((cx+width*((j+.5)/15-.5),(edge+y)/2,h-.071),
                (width/15-.01,edge-y,.14),pick(cedar),.012,mode=WOOD)
        for v in (edge-.119,y+.136):
            box((cx,v,h-.217),(width,.217,.154),umber,.012,mode=WOOD)
            for q in (-1.531,0,1.531):piling(cx+q,v,h-.245)
        for x0 in (-15.911,-12.705):
            for v in (edge-.121,y+.155):
                if x0>-13 and v>-5:continue  # occupied by the new tower stand
                cyl((x0,v,h+.109),.068,.247,postblue,METAL,12)
                cyl((x0,v,h+.231),.074,.047,brass,METAL,12)
        for i in range(4):
            box((-15.389,y+.39+i*.26,h+.005),(.593,.048,.019),brass,.003,mode=METAL)
    for side in sides:lock(side)


def build():
    evening_quay()
    access()
    from promenade_market import market
    market()
