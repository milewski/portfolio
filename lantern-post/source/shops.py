from kit import *
import shapely as gp
marks=json.loads((BASE/'source/marks.json').read_text(encoding='utf-8'))
umber='542f29';oak='aa6032';ebony='432831';paint='82412a';maple='d38c4a';ivory='ffe7ab';peach='eca564';red='cd3e27';carmine='903327';tile='c75a34';ocean='245565';larch='548676';turq='49ad9f';brass='e1a440';gold='ffca57';lemon='ffeb83';black='202739';slate='41566b';ink='182337';glass='28435a';iron='354357';paper='fff4d4';orange='ef6529';light='ffae45';white='fff7de';moss='748c38'
@lru_cache(None)
def outline(name,face='trebucbd',*,lettering=False):
    if name in marks and not lettering:loops=marks[name]['loops']
    else:
        from fontTools.ttLib import TTFont
        from fontTools.pens.basePen import BasePen
        font=TTFont('C:/Windows/Fonts/'+face+'.ttf')
        gs=font.getGlyphSet();loops=[];x=0
        class Poly(BasePen):
            def _moveTo(self,a):loops.append([]);self._lineTo(a)
            def _lineTo(self,a):loops[-1].append((x+a[0],a[1]))
            def _qCurveToOne(self,b,c):
                a=self._getCurrentPoint()
                for i in range(1,7):
                    t=i/6;u=1-t;self._lineTo([u*u*a[j]+2*t*u*b[j]+t*t*c[j] for j in range(2)])
        pen=Poly(gs)
        for ch in name:
            g=gs[font.getBestCmap()[ord(ch)]];g.draw(pen);x+=g.width+55
        loops=[[((u-x/2)/x,(v-730)/x) for u,v in a] for a in loops]
    compound=gp.Polygon()
    for g in loops:
        if len(g)>=3:compound=compound.symmetric_difference(gp.Polygon(g).buffer(0))
    return gp.orient_polygons(compound)
@lru_cache(None)
def paths(name):
    t=gp.constrained_delaunay_triangles(outline(name))
    a=[];fs=[]
    for poly in t.geoms:
        c=list(poly.exterior.coords)[:3]
        if not poly.exterior.is_ccw:c=c[::-1]
        fs.append([len(a)+i for i in range(3)])
        a.extend([(x,0,z) for x,z in c])
    return a,fs
def logo(name,p,w,col=white,r=0,tag=None):
    with group(p,r,w,tag or name):
        if isinstance(col,str):
            pin(name,outline(name),col)
        else:
            v,f=paths(name)
            geom(v,f,col,INK)
def window(p,w,h,glow=True,shutters=False,bars=2,flowers=False):
    with group(p):
        box((0,0,0),(w+.19,.16,h+.19),umber,.035,mode=WOOD)
        box((0,-.087,0),(w,.049,h),pick(['ffab42','ffc364','ffa449','ffcd68']) if glow else '285066',.016,mode=EMIT if glow else PLAIN)
        for s in [-1,1]:
            box((s*(w*.5+.039),-.123,0),(.076,.078,h+.153),paint,.01,mode=WOOD)
            if shutters:
                x=s*(w*.678+.13)
                box((x,-.102,0),(.326*w,.089,h+.09),ocean,.012,mode=WOOD)
                for i in range(6):
                    box((x,-.163,(i-2.5)*h/6),(.274*w,.068,h/7.4),larch,.011,(-19,0,0),WOOD)
                for z in [-.39,.39]:box((x,-.208,h*z),(.331*w,.046,.066),iron,.007)
        if glow:
            # A dark ceramic pot, books or a hanging shade silhouetted on the sill.
            loc=(w*.26 if int(h*100)%2 else -w*.264)
            hh=-h*.5+.057
            if w>.57 and h>.76:
                for j,v in enumerate([.19,.293,.205,.172]):
                    box((loc+j*.052-.061,-.117,hh+v*.5),(.046,.028,v),tint(umber,1.16+j*.069),.006)
                profile((-loc,-.118,hh-.052),[(0,.07,.023),(.093,.111,.026),(.174,.096,.024),(.218,.064,.016)],'975333',k=10)
                for j in [-1,0,1]:
                    ball((-loc+.06*j,-.129,hh+.234),(.048,.016,.117),umber,r=(0,28*j,0),k=8)
        for i in range(bars-1):box(((i+1)*w/bars-w/2,-.137,0),(.037,.038,h),umber)
        box((0,-.135,h*.157),(w,.049,.047),umber)
        box((0,-.073,-h/2-.077),(w+.341,.339,.117),maple,.015,mode=WOOD)
        if flowers:
            box((0,-.181,-h/2+.063),(w+.067,.288,.26),oak,.026,mode=WOOD)
            for i in range(12):
                x=rng(-w*.45,w*.45);z=-h/2+rng(.22,.388)
                ball((x,-.239,z),(.146,.141,.118),pick(['499555','7da752','387945']),LEAF,k=8)
                if i%2:ball((x,-.342,z+.067),.072,pick(['fff27e','fa7043','ffb6ae']),LEAF,k=8)
def lantern(p,scale=1,style=0,gl=True):
    with group(p,0,scale):
        if style!=2:
            profile(O,[(-.27,.03),(-.244,.141),(-.172,.191),(-.068,.213),(.077,.212),(.185,.186),(.254,.127),(.262,.03)],'ff6724' if style else 'ffc457',EMIT)
            for s in [-1,1]:
                cyl((0,0,.263*s),.132,.067,ebony)
                cyl((0,0,.168*s),.194,.018,'c35528')
            if style:rod((0,0,-.293),(0,0,-.528),.036,red,end=.066)
        else:
            cyl((0,0,0),.167,.441,'ffcb6b',EMIT,k=8)
            cyl((0,0,.299),.295,.184,ocean,k=8,end=.046)
            cyl((0,0,-.236),.226,.087,iron,k=8)
            for u in [-.118,.118]:
                for v in [-.118,.118]:rod((u,v,-.235),(u,v,.236),.018,umber,k=5)
        if gl:lamp(O,1.49,'ffa241',1.55)
def standard(x,y,z,angle=0,h=2.45):
    with group((x,y,z),angle):
        cyl((0,0,.173),.189,.346,slate,k=8)
        cyl((0,0,h*.49),.084,h,iron,k=12,end=.061)
        for u in [.327,.455,h-.372,h-.213,h-.035]:
            cyl((0,0,u),.106,.054,brass if u!=.455 else umber,METAL,k=10)
        ball((0,0,h+.089),.094,brass,METAL)
        path([(0,0,h-.746),(.111,0,h-.44),(.282,0,h-.241),(.502,0,h-.21),(.625,0,h-.315)],.044,iron,smooth=3)
        beam((-.117,0,h-.155),(.69,0,h-.155),.077,.076,umber)
        lantern((.564,0,h-.65),.93,2)
def rope_lights(a,b,sag,n):
    def at(u):return tuple((1-u)*a[i]+u*b[i]-(4*sag*u*(1-u) if i==2 else 0) for i in range(3))
    path([at(i/24) for i in range(25)],.017,umber,0,5)
    for j in range(n):
        x,y,z=at((j+.5)/n)
        rod((x,y,z),(x,y,z-.096),.023,iron,k=6)
        with joint('Festival light',(x,y,z-.082),anim=['sway',rng(1.5,3.5),rand()*6,.113]):
            lantern((0,0,-.163),.587,1 if j%3==0 else 0,False)
def vapour(seed,boat=False):
    # Geometry proxy for the native and portable exports. The browser uses
    # depth-tested translucent sprites emitted at the same socket instead.
    for i in range(9):
        with joint('Vapour',anim=['wisp',i/9+seed,int(boat)]):
            ball(O,(.192,.173,.157),'ffe5c8',SMOKE,k=12)
def flue(p,h=1.6):
    with group(p):
        box((0,0,h/2),(.546,.494,h),'a04f3e',.033,mode=STONE)
        for i in range(int(h/.242)):
            side=(-1)**i
            box((.121*side,-.259,.212+i*.22),(.282,.044,.14),'d88058',.014,mode=STONE)
        box((0,0,h),(.671,.625,.194),peach,.026,mode=STONE)
        box((0,0,h+.099),(.387,.341,.03),umber)
        seed=rand()
        with joint('Chimney smoke',(0,0,h+.071),anim=['plume',seed]):
            vapour(seed)
        # Preserve the downstream variation of the roof tiles and trees.
        for _ in range(20):rand()
def roof(w,d,z,h,colors=0,detail=1):
    # Overlapping rows with curved eaves and a hand-laid barrel ridge.
    palettes=[['c54e29','d45728','e07034','ad3924','c54a24'],['20616b','347e7e','327171','459085'],['395775','384760','395870','466786'],['bf382e','e24b29','c33826','e05b2c']]
    pal=palettes[colors]
    cap=h+z
    width=w/2+.399;length=d/2+.452
    def height(t):return z+h*(1-t)-.224*sin(pi*t)+.108*t**6
    for side in [-1,1]:
        def p(t,y,dy=0):return (side*t*width,y,height(t)+.109*(y/length)**4+dy)
        steps=max(4,round(width/.389))
        for k in range(steps):
            a=k/steps;b=(k+1)/steps
            beam(p(a,0,-.067),p(b,0,-.067),.17,2*length,umber)
            for j in [-1,1]:beam(p(a,j*length,-.028),p(b,j*length,-.028),.208,.154,paint)
            amt=max(6,round(2*length/(.338 if detail else .606)))
            for l in range(amt):
                y=-length+(l+.5)*2*length/amt
                start=p(a,y,.027);end=p(b+.014,y,.031+rng(-.016,.015))
                beam(start,end,.093,2*length/amt+.014,pick(pal),ROOF,.02)
                if detail:
                    y2=y+length/amt-.02
                    rod(p(a,y2,.082),p(b+.009,y2,.09),.045,pick(pal),ROOF,k=6,end=.061)
        for j in [-1,1]:
            beam(p(0,j*(length+.104),-.039),p(.99,j*(length+.104),-.08),.102,.104,oak)
            for i in range(4):
                x=side*(.466+i*.446)
                if abs(x)<width-.109:box((x,j*(length-.126),height(abs(x)/width)-.129),(.131,.591,.187),maple,.016,mode=WOOD)
        beam((width*side,-length,z-.024),(width*side,length,z-.024),.162,.233,umber)
    path([(0,length*t/10,cap+.077+.122*(t/10)**4) for t in range(-10,11)],.114,pal[2],ROOF,k=10)
    for j in [-1,1]:
        disc((0,j*(length+.096),cap+.179),.143,.134,brass,METAL)
def awning(p,w,depth=.96,tone=red):
    with group(p):
        amt=2*int(w/.69)+1
        for side in [-1,1]:
            x=side*w*.482
            beam((x,0,-.844),(x,-depth,-.312),.049,.049,umber)
        for j in range(amt):
            a=w/amt;x=(j+.5)*a-w/2;c=tone if j%2==0 else 'ffdda3'
            box((x,-depth*.5,-.139),(a+.006,sqrt(depth**2+.31**2),.052),c,.014,(math.degrees(atan2(.31,depth)),0,0),CLOTH)
            box((x,-depth,-.349),(a,.061,.129),c,.012,mode=CLOTH)
            disc((x,-depth,-.396),a/2,.061,c,CLOTH,k=14)
def house(name,p,yaw,w,d,h,rise,wall,style=0,tag=None,detail=1):
    with group(p,yaw,tag=tag):
        with joint(name):
            portal={'The courier house':(1,.407),'The tea room':(-1,-.098)}.get(name)
            if portal:
                from shutters import masonry
                masonry(portal[0],w,d,h,wall,portal[1])
            else:box((0,0,h*.491),(w,d,h*.998),wall,.047,mode=STONE)
            for side in [-1,1]:
                y=side*d/2
                prism([(-w/2,h-.062),(w/2,h-.062),(0,h+rise-.083)],y,.16,wall)
                beam((-w/2,y,h-.059),(w/2,y,h-.059),.197,.267,umber)
                beam((0,y, h-.149),(0,y,h+rise-.11),.166,.249,oak)
                for i in [-1,1]:
                    x=i*w/2
                    box((x,y,h/2),(.181,.188,h+.079),umber,.017,mode=WOOD)
                    beam((x,y,h-.757),(x-i*.917,y,h-.039),.148,.235,paint)
                    for z in [.22,h-.253]:
                        if portal and i==portal[0] and z<1:continue
                        box((x,0,z),(.208,d+.238,.175),paint,.021,mode=WOOD)
                    if h>3.99 and not (portal and i==portal[0]):box((x,0,2.325),(.226,d+.221,.152),umber,.018,mode=WOOD)
                if h>3.99:box((0,y,2.324),(w+.289,.217,.179),umber,.022,mode=WOOD)
                for level in range(1 if h<3.99 else 2):
                    if level==0 and side<0:continue
                    z=1.312+level*2.016
                    for j in [-1,1]:
                        window((w*.251*j,y,z),w*.196,1.118,rand()>.25,detail,2,detail and side<0)
                with group((0,y,h+.491),0 if side<0 else 180):
                    disc((0,-.073,0),.403,.124,umber)
                    disc((0,-.153,0),.308,.049,'ffcb6b',EMIT)
                    hoop((0,-.189,0),.311,.039,maple)
                    for k in range(2):
                        box((0,-.193,0),(.051,.044,.611),umber,0,(0,k*90,0))
                with group((w/2*side,0,0),90*side):
                    for i in [-1,1]:
                        lit=rand()>.24
                        if portal and side==portal[0]:
                            # Keep the seeded garden and village accents identical.
                            if lit:pick(['ffab42','ffc364','ffa449','ffcd68'])
                        else:window((d*.228*i,0,1.366),min(.925,d*.191),1.239,lit,False,2)
                        if h>3.99:window((d*.228*i,0,3.317),min(.961,d*.202),1.08,rand()>.3)
            for i in range(round(w/.67)):
                u=round(w/.67)
                box(((i+.5)*w/u-w/2,-d/2-.037,.184),(w/u-.031,.24,.314),pick(['72615b','8b7462','977969']),.035,mode=STONE)
            roof(w,d,h,rise,style,detail)
            if detail:flue((w*.23,d*.24,h+rise*.299),1.716)
def placard(tag,p,yaw=0,w=1.19,col=carmine,mark=None):
    with group(p,yaw,tag=tag):
        disc(O,w*.56,.18,umber,WOOD,40)
        disc((0,-.098,0),w*.5,.075,col,PLAIN,40)
        hoop((0,-.136,0),w*.504,.035,brass,METAL,k=42)
        logo(mark or tag,(0,-.143,0),w*.725,ivory,tag=tag)
def shop(name,x,y,z,yaw,w,d,h,rise,wall,tile,brand,color):
    house(name,(x,y,z),yaw,w,d,h,rise,wall,tile)
    with group((x,y,z),yaw):
        with group((0,-d/2,0)):
            box((.289*w,-.092,1.108),(.986,.193,2.218),umber,.025,mode=WOOD)
            box((.289*w,-.211,1.054),(.806,.082,2.039),ocean,.016,mode=WOOD)
            window((.289*w,-.219,1.43),.573,.761,True)
            disc((.289*w-.271,-.289,.841),.059,.068,brass)
            for k in range(2):window(((-.328+.236*k)*w,-.094,1.197),.195*w,1.438,True,False,3)
            awning((-.166*w,-.214,2.417),.652*w,.298 if brand=='GitHub' else .805,color)
            lantern((.123*w if brand=="GitHub" else -.365*w,-.313,1.721),.764,1)
            if h>3.8:placard(brand,(0,-.278,3.418),0,1.272,color)
            else:placard(brand,(0,-.327,h+.514),0,1.094,color)
            lamp((-.158*w,-.679,1.184),3.241,'ff9934',1.82)
        point(brand,(0,-d/2,1.57))
