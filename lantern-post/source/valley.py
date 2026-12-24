from shops import *
def scatter(p,scale,colors,number,size,mode=LEAF,tilt=.8):
    # Clusters of individually folded leaflets following the outer canopy.
    u=np.random.default_rng(random.randint(1,10000000))
    v=unit(u.normal(size=(number,3)))
    loc=vec(p)+v*vec(scale)*u.uniform(.49,1.,(number,1))**.5
    a=u.uniform(0,tau,number);h=u.uniform(.41,1.46,(number,1))*size
    dx=np.stack((np.cos(a),np.sin(a),u.uniform(-.26,.81,number)*tilt),1)*h
    dy=np.stack((-np.sin(a),np.cos(a),u.uniform(-.52,.44,number)),1)*h*.56
    # Each leaflet folds along a pale rib. Use broad curved shoulders on
    # the foreground foliage, with an asymmetric point at the stem.
    dx*=.911;dy*=.814
    leaf=np.stack((loc-dx,loc-dx*.48-dy*.86,loc+dx*.215-dy,loc+dx*.689-dy*.552,
                   loc+dx,loc+dx*.495+dy*.719,loc+dy,loc-dx*.605+dy*.631,
                   loc+vec((0,0,.187))*h),1)
    ix=np.array([(j,j+1,(j+2)%8,8) for j in range(0,8,2)])[None,:,:]+np.arange(number)[:,None,None]*9
    col=vec([pigment(c) for c in colors])[u.integers(0,len(colors),number)]
    col=np.minimum(col*(.941+.119*v[:,2,None]),255).astype('u1')
    n=unit(v*.72+vec((0,0,.52)))
    gain=np.array([.89,.938,.986,1.034,1.117,.992,.915,.91,1.083])
    colours=np.clip(gain[None,:,None]*col[:,None,:],0,255).astype('u1')
    geom(leaf.reshape(-1,3),ix.reshape(-1,4),colours.reshape(-1,3),mode,n.repeat(9,0))
spring=['476d43','598638','80a941','97ba42','628b39','a9be4b']
dusk=['234742','2d6252','406f4e','599343','498254']
autumn=['ca4b20','de6621','f47a30','eb9429','ffb342']
pink=['cd495c','ed8085','ffad9b','fc947b','ffba99']
willow=['798d35','94b43b','9da531','abc43b','d1bd4a']
def shrub(p,s,colors=spring,detail=1):
    x,y,z=p
    ball((x,y,z+.167*s),(.869*s,.809*s,.694*s),colors[1],LEAF,k=14)
    scatter((x,y,z+.191*s),(s,.942*s,.78*s),colors,round((63+25*s)*detail),.239*s)
def tree(p,h,pal=spring,detail=1):
    with group(p,rng(-19,19),h):
        bend=rng(-.116,.116)
        path([(0,0,0,1.31),(.026,.008,.179,.931),(bend,0,.468,.676),(.003,0,.726,.312),(.092,.039,.813,.035)],.059,'66402b',WOOD,9,3)
        for i in range(6):
            a=tau*i/6
            rod((0,0,.091),(.105*cos(a),.112*sin(a),-.008),.042,umber,WOOD,7,.015)
        for j in range(8):
            a=j*2.415;b=rng(.129,.268) if j<6 else .057
            px,py=b*cos(a),b*sin(a)
            z=.542+.049*j+rng(-.031,.044)
            path([(bend*.72,0,.241+j*.047,1.12),(px*.55,py*.713,z-.178,.68),(px,py,z,.124)],.027,umber,WOOD,7,2)
            r=rng(.164,.235)
            ball((px,py,z),(r*.924,r*.964,r*.696),pal[(j//3)%len(pal)],LEAF,k=16)
            scatter((px,py,z),(r*1.101,r,r*.792),pal,int(133*detail),r*.226)
def pine(p,h,far=False):
    with group(p,rng(0,359),h):
        col=pick(['254f47','245452','2a5947','33674c','234846','35685c'])
        rod(O,(0,0,.834),.046,'693e2d',WOOD,7,.009)
        # Swept, irregular evergreen boughs. Tips curve back toward the trunk.
        state=random.getstate()
        for j in range(8):
            t=j/8;z=.134+.827*t;w=(1.-.885*t)*.188
            ring=[];inner=[];middle=[];top=[]
            count=14 if far else 22
            for k in range(count):
                a=tau*k/count+.64*j
                u=w*(.868+.29*(-1)**k+rng(-.123,.174))
                v=z+rng(-.049,.05)+(.049 if k%2 else 0)
                x=u*cos(a);y=u*sin(a)
                ring.append((x,y,v));inner.append((x*.133,y*.133,z+.009))
                middle.append((x*.571,y*.571,z+.084+.22*(v-z)))
                top.append((x*.035+.013*sin(t*7),y*.035,z+.199-.039*t))
            grid([inner,ring,middle,top],tint(col,.732+.606*t),LEAF,True)
        random.setstate(state)
        for _ in range((5 if not far else 3)*24):rand()
        if not far:
            for _ in range(5):random.randint(1,10000000)
def grass(p,h,flowers=False):
    with group(p,rng(0,360),h):
        for j in range(6):
            a=j*2.41;x=cos(a);y=sin(a)
            verts=[(x*.089-y*.119,y*.089+x*.119,0),(x*.089+y*.119,y*.089-x*.119,0),(x*.321,y*.321,.532),(x*rng(.434,.913),y*.701,rng(.649,1.166))]
            geom(verts,[(0,1,2),(1,3,2)],pick(spring),LEAF)
        if flowers:
            rod(O,(.107,.125,1.11),.031,'518135',LEAF,5)
            ball((.107,.125,1.084),.206,pick(['ffcc42','ffae24','fffed3','ff937a']),LEAF,k=6)
def rock(p,s,c):
    v,f=sphere(8)
    v=v.copy()
    v*=np.random.default_rng(random.randint(0,999999)).uniform(.876,1.158,v.shape)
    v[:,2]=np.clip(v[:,2],-.79,.712)
    geom(v,f,c,STONE,p=p,r=rng(0,180),s=s)
def quay(side):
    # Quays with a curved downstream end, paving rows and masonry beneath them.
    xys=[(2.943,12),(2.914,7),(3.317,4.489),(3.544,1.04),(3.891,-1.257),(4.337,-2.732),(5.656,-3.482),(8.863,-3.98),(12.743,-4.141),(14.617,-5.285),(17.61,-4.861),(23,-4.958)]
    if side==1:xys=[(x+.546*sin(.678*y),y+.141) for x,y in xys]
    else:xys=[(x,y-.823 if y<0 else y) for x,y in xys]
    xys=[(side*x,y) for x,y in xys]
    z=1.018
    boundary=xys+[(24*side,12)]
    shape=gp.Polygon(boundary)
    for p in gp.constrained_delaunay_triangles(shape).geoms:
        coords=list(p.exterior.coords)[:3]
        if not p.exterior.is_ccw:coords=coords[::-1]
        geom([(x,y,z) for x,y in coords],[(0,1,2)],'c0996d',STONE)
    for k,((x,y),(a,b)) in enumerate(zip(xys,xys[1:])):
        L=math.hypot(a-x,b-y)
        angle=math.degrees(atan2(b-y,a-x))+(180 if side<0 else 0)
        with group(((x+a)*.5,(y+b)*.5,0),angle):
            box(O,(L+.236,.377,1.956),'61504a',.01,mode=STONE)
            n=max(1,round(L/.768))
            for j in range(n):
                xx=(j-(n-1)/2)*L/n
                for layer in range(4):
                    z=-.031+.303*layer
                    color=pick(['79716b','716559','726864','98816b','988670','786459']) if layer<3 else pick(['c79c71','deba84','e3bb8a','c3a075'])
                    box((xx,-.118,z),(L/n-.016,rng(.338,.474) if layer<3 else .536,.291 if layer<3 else .31),color,.031,mode=STONE)
                if k>=1 and rand()<.246:
                    for l in range(5):
                        ball((xx+rng(-.186,.186),-.347,.85-rng(.087,.49)),(.094,.129,.263),pick(spring),LEAF,k=6)
    for j in range(26):
        y=-4.484+j*.484
        for i in range(20):
            x=side*(3.21+.728*i+.349*(j%2))
            if not shape.contains(gp.Point(x,y)) or gp.Point(x,y).distance(shape.exterior)<.341:continue
            if rand()<.09:continue
            c=pick(['caab84','cd9f75','e6bf8e','deb584','d7ae83','cda67d','d8bb96'])
            box((x,y,1.018+rng(-.012,.012)),(.68,.438,.037),c,.015,rng(-3,3),STONE)
def banks():
    for side in [-1,1]:
        quay(side)
        for j in range(62):
            x=side*rng(3.9,23);y=rng(8.714,21.9)
            ca=3.4+.27*(y-9)+.109*abs(x)+1.447*cos(x*.59+y*.36)
            z=ca+rng(-1.226,.261)
            rock((x,y,.314),(rng(1.451,2.869),rng(1.9,3.123),z),pick(['52625d','3e524e','767462','515a50']))
            if abs(x)>5 or y>11:pine((x,y,z*.696),rng(2.9,6.7),True)
    for j in range(21):
        x=rng(-5.37,5.37);y=rng(11.93,15.49)
        pine((x,y,2.847),rng(1.941,4.991),True)
    for j in range(22):
        x=-3.8+j*.37
        rock((x,11.637,-.92),(.963,1.38,6.91),'47645c')
        if abs(x-1.1)>2.185:rock((x,10.73,.041),(.79,1.634,5.214),pick(['46655a','566a56']))
    for x,y,z,w in [(-16.52,-.78,1.18,6.88),(-15.981,5.07,1.16,5.48),(16.933,-.312,1.098,6.211),(14.84,7.462,1.049,6.411),(-4.82,8.338,1.5,4.36),(5.068,9.17,1.542,4.314)]:
        tree((x,y,z),w,pick([spring,willow,autumn,pink]))
    for j in range(40):
        x=pick([-1,1])*rng(16.658,22.7);y=rng(-5,10.16)
        pine((x,max(.531,y) if abs(x)>15.3 else y,.68),rng(3,7.6),j%3!=0)
def mountains():
    # Concentric ridges keep the valley continuous as the camera moves around it.
    for j in range(4):
        a=[];b=[];c=[];d=[]
        for k in range(280):
            u=tau*k/280
            h=5.2+3.74*j+2.7*sin(u*5+2.11*j)+1.7*sin(22*u+53*j)+4*cos(u*8-j*2.78)+sin(47*u+4.81*j)+rng(-.387,.483)
            r=28+17*j+3*sin(11*u+1.6*j)
            x,y=sin(u),cos(u)
            r+=(31-6*j)*abs(x)**2.41
            if j==0:r+=14.1*min(1.,max(0.,(-y-.517)/.244))
            a.append((x*r*.714,y*r*.714,-3));b.append((x*r*.882,y*r*.889,h*.67))
            c.append((x*r,y*r,h));d.append((x*r*1.089,y*r*1.089,h-.69))
        grid([a,b,c,d],['466860','456771','567181','76798c'][j],VISTA,True)
    for j in range(96):
        t=j*tau/96
        r=(31.422 if cos(t)<-.731 else 22)+22*abs(sin(t))**3.68
        pine((r*sin(t),r*cos(t),-.3),rng(4,9.736),True)
    # Keep the rest of the valley's seed sequence fixed when the hamlet changes.
    cottages=[(rng(-34,34),rng(19.5,33),rng(.1,2.73),rng(-18,18),
        pick(['9e7256','bd7a55','dcb074']),pick(['733e36','43495b','a9482a'])) for _ in range(61)]
    seed=random.getstate()
    random.seed(20318)
    headwater(cottages)
    random.setstate(seed)

def headwater(cottages):
    # A continuous section beneath the horizon line. From the drone's
    # onboard lens there must be a bank all the way to the mill spring.
    def shelf(x,y):
        return 1.348+.116*(y-12)+.088*min(22,abs(x))+1.032*sin(.228*x+.253*y)+.477*cos(.803*x-.284*y)
    def ground(x,y):
        return max(0,min(1,(y-11.42)/3.168))*(shelf(x,y)+1.417)-1.417
    # Smooth quads, with the first contour submerged under the waterfall.
    grid([[(x,y,ground(x,y)) for x in np.arange(-42,42.01,.7)] for y in np.arange(11.33,43,.713)],'51674d',STONE)
    # The reservoir behind the fall sits high enough to feed its lip.
    river=[]
    for j in range(23):
        y=10.42+.415*j
        centre=1.04+.363*sin(j*.364)
        width=2.238+.317*cos(j*.689)
        half=width*max(.34,1.-.31*max(0,j-19))
        water=4.141+.00755*j
        river.append([(centre+(i/4-1)*half,y,water+.019*cos(.91*i+.596*j)) for i in range(9)])
        for side in (-1,1):
            x=centre+side*(half+.579)
            rock((x,y,.814),(1.419,1.193,5.376+.307*sin(j*1.18)),pick(['485e4f','526155','74775c']))
            if j>8 and j%4==0:pine((x,y,3.36),rng(2.695,4.739),True)
    grid(river,'498f87',PLAIN)
    for i in range(10):
        x=-.617+.331*i
        rock((x,19.782,.412),(1.,1.223,5.871+1.11*cos(.565*i)),pick(['586858','495d46']))
    sites=[]
    for x,y,k,yaw,wall,roof in sorted(cottages,key=lambda site:site[1]):
        if any((x-u)**2+(y-v)**2<14.21 for u,v in sites):continue
        if -4<x<6 and y<22:continue
        sites.append((x,y))
        z=ground(x,y)
        with group((x,y,z),yaw,.75+.106*k):
            box((0,0,-.374),(2.721,2.674,2.149),'685849',mode=STONE)
            box((0,0,1.439),(2.468,2.434,2.11),wall,.025,mode=STONE)
            box((0,0,.683),(2.587,2.511,.177),'62413a',mode=WOOD)
            prism([(-1.25,2.48),(0,3.963),(1.25,2.48)],0,2.492,wall,STONE)
            for a in (-1,1):
                box((a*.736,0,3.107),(2.364,3.064,.199),roof,.03,(0,a*47,0),ROOF)
                for u in (-1,1):
                    with group((.646*u,1.241*a,1.651),0 if a<0 else 180):
                        box(O,(.607,.067,.826),'583630',mode=WOOD)
                        box((0,-.051,0),(.449,.053,.629),'ffb451',mode=EMIT)
                        box((0,-.081,0),(.052,.022,.66),'664034',mode=WOOD)
                for i in (-1,1):
                    box((a*1.178,i*1.178,1.483),(.17,.17,1.963),'70503e',mode=WOOD)
                box((1.246*a,0,1.743),(.08,.683,.711),'ffce8a',mode=EMIT)
            box((.671,.619,3.645),(.357,.434,1.37),'8a5945',mode=STONE)
            box((.671,.619,4.357),(.5,.546,.16),'583f3b',mode=STONE)
            box((0,-1.259,2.821),(.498,.147,.541),'643534',mode=WOOD)
            box((0,-1.344,2.821),(.322,.051,.386),'ffca64',mode=EMIT)
    for i in range(92):
        x=rng(-30,30);y=rng(16.63,33.73)
        if -3<x<4 and y<20.93:continue
        if any((x-u)**2+(y-v)**2<4.26 for u,v in sites):continue
        pine((x,y,ground(x,y)-.23),rng(2.376,6.594),True)
def cascade():
    # The mill stream. Alternating ribbons have independent, animated glints.
    for j in range(29):
        x=-1.04+j*.145
        y=9.624+.134*cos(5*x)+rng(-.066,.066)
        z=4.179+rng(-.136,.185)+.094*sin(x*3.025)
        path([(x,y+1.144,z),(x,y+.189,z-.064),(x,y-.417,z-.322),(x,y-.711,z-.826),(x,y-.995,1.44),(x+.134,y-1.411,.001)],.136,pick(['75d4ce','bcf3de','e3ffeb','509f9d','a8e5d9']),FALL,7,3)
    for j in range(69):
        x=rng(-1.705,3.29);y=8+rng(-.721,.733);s=rng(.208,.639)
        ball((x,y,.152),(s,s*.966,s*1.137),pick(['e3f5d8','c7ebd7','94d9cf']),FOAM,k=8)
    for side in [-1,1]:
        for j in range(19):
            x=side*rng(2.68,3.5);y=rng(4.381,10.181)
            rock((x,y,-.091),(rng(.401,1.32),rng(.275,.986),rng(.461,1.343)),'506359')
            if j%2==0:grass((x,y,.563),.54)
def bridge():
    def top(x):return 1.089+1.489*max(0,cos(pi*x/10.78))**1.13
    with joint('Vermilion bridge',(0,1.39,0)):
        # Bonded stone abutments and voussoirs facing the arriving mailboats.
        beam((-5.36,0,1.001),(-3.24,0,1.471),.311,2.936,umber)
        beam((5.36,0,1.001),(3.24,0,1.471),.311,2.936,umber)
        n=40
        for j in range(n):
            x=-5.41+j*10.82/n;b=x+10.82/n
            beam((x,0,top(x)-.077),(b,0,top(b)-.077),.193,3.198,pick([oak,maple,'c88046']),WOOD)
        for s in [-1,1]:
            y=s*1.53
            for i in range(24):
                a=pi*i/24;b=pi*(i+1)/24
                c=pick(['976957','c29060','b5866c','b47855'])
                beam((4.12*cos(a),y,2.201*sin(a)),(4.12*cos(b),y,2.201*sin(b)),.437,.308,c,STONE,.035)
                beam((4.03*cos(a),0,2.014*sin(a)),(4.03*cos(b),0,2.014*sin(b)),.163,2.973,ebony,WOOD)
            with joint('Lantern rails north' if s>0 else 'Lantern rails south'):
                for i in range(13):
                    x=(i-6)*.774
                    box((x,y,top(x)+.382),(.114,.134,.911),carmine,.015,mode=WOOD)
                    cyl((x,y,top(x)+.878),.102,.097,brass,METAL,k=10)
                    if i in [1,11]:
                        lantern((x,y+.092*s,top(x)+1.16),.91,2)
                    if i in [2,3,9,10]:
                        z=1.056
                        box((x,y,z+(top(x)-z)*.5),(.111,.154,max(.266,top(x)-z)),red,.015,mode=WOOD)
                for z,w,col in [(.17,.051,red),(.605,.059,carmine),(.755,.089,red)]:
                    path([(x,y,top(x)+z) for x in np.linspace(-4.683,4.683,23)],w,col,WOOD,8)
                if s<0:
                    for j in range(4):
                        a=-4.02+2.024*j;b=a+2.024
                        rope_lights((a,-1.718,top(a)-.06),(b,-1.718,top(b)-.06),.34,3)
    point('Lantern bridge',(0,1.39,2.6))
def dock(x,y,w,d,h=.537,angle=0):
    with group((x,y,0),angle):
        for i in range(round(w/.32)):
            n=round(w/.32);u=(i+.5)*w/n-w/2
            box((u,0,h-.084),(w/n-.018,d+rng(-.04,.048),.164),pick([oak,'ad6e42','c38348','b66936','e29959']),.023,rng(-.64,.64),WOOD)
        for i in [-1,1]:
            y0=i*(d*.5-.167)
            box((0,y0,h-.227),(w+.117,.221,.189),umber,.023,mode=WOOD)
            N=round(w/2.25)
            for j in range(N+1):
                xx=(w-.24)*(j/N-.5)
                cyl((xx,y0,h-.389),.123,1.404,umber,WOOD,10)
                cyl((xx,y0,h+.319),.121,.044,maple,WOOD,10)
                for u in range(3):cyl((xx,y0,h+.156+u*.047),.137,.038,peach,WOOD,10)
def foreground():
    # Small garden islets in the foreground and mossy, reed-lined water margins.
    for side in [-1,1]:
        for i in range(31):
            x=side*rng(7,19);y=-10.71-rng(.25,6.33)+.298*(abs(x)-7)
            y=min(y,-11.891 if abs(x)>11.84 else -11.697)
            rock((x,y,-.345),(rng(.608,1.84),rng(.7,2.175),rng(.615,1.708)),pick(['42484b','4d554e','414542']))
            shrub((x,y,.236),rng(.441,1.387),pick([spring,dusk,willow]),.67)
            for j in range(3):grass((x+rand(),y+rand(),.284),rng(.303,1.056),j!=1)
        for i in range(8):
            x,y=side*rng(1.2,9.1),rng(-16.2,-11.6)
            rock((x,y,-.36),(1.411,1.23,.992),'3b4f4e')
            shrub((x,y,.287),rng(.45,.919),dusk,.66)
        # Leave a sightline to each arch from the high tracking camera.
        tree((side*15.059,-13.194,.291),5.198,autumn if side<0 else spring,.89)
        # A small stone light at the end of each islet points into the lock.
        # Keep the garden random stream independent of the activity in town.
        prior=random.getstate()
        with group((side*12.153,-11.982,.0),side*7):
            rock((0,0,-.133),(1.266,1.029,.784),'4c6054')
            for i in [-1,1]:
                shrub((.811*i,-.021,.479),.834,autumn if side<0 else willow,.54)
                scatter((i*.801,-.044,.537),(.594,.587,.327),autumn if side<0 else spring,64,.152)
                for j in range(3):grass((i*(.469+.27*j),.477,.252),.583,j==1)
            for z,w,h in [(.479,.414,.216),(.647,.338,.147),(.886,.211,.419),(1.11,.364,.126)]:
                cyl((0,0,z),w,h,'627269',STONE,k=8,end=.966*w)
            with group((0,0,1.509)):
                lantern(O,1.32,2,False)
                lamp(O,1.14,'ffb54b',.868)
        random.setstate(prior)
        for j in range(21):
            # Leave the new west landing and lift free of foliage. Draw
            # the same number of samples so the distant islands stay put.
            x=side*(rng(15.933,18.321) if side>0 else rng(16.94,19.62));y=rng(-5.335,-3.97)
            rock((x,y,-.052),(1.176,.991,1.122),'526758')
            shrub((x,y,.711),rng(.482,.933),dusk,.722)
    for i in range(135):
        x=rng(-14.4,14.4);y=rng(-11.821,-6.39)
        if abs(x)<5 and y>-10:continue
        r=rng(.083,.343)
        if -9.58<y<-6.431:y-=3.153
        if -10.115<y<-9.45:y-=.685
        # Floating pads have a cleft and a pale, branching central vein.
        with group((x,y,.039),i*173.47,r):
            border=[(cos(a),sin(a),.017+.027*cos(a*3+i)) for a in np.linspace(.186,6.115,17)]
            geom([(0,0,0),*border],[(0,j,j+1) for j in range(1,17)],pick(['79aa58','5f914c','8da836','43795a']),LEAF)
            if r>.24:
                for a in [1.217,3.16,4.81]:
                    geom([(-.02,0,.046),(.047,-.041,.055),(.826*cos(a),.826*sin(a),.049)],[(0,1,2)],'bdca69',LEAF,[(0,0,1)]*3)
        if i%7==0:
            for j in range(6):
                a=tau*j/6
                ball((x+.076*cos(a),y+.076*sin(a),.101),(.071,.114,.112),'ffb5a0',LEAF,r=60*j,k=8)
            ball((x,y,.145),.077,'ffb22b',LEAF,k=8)
