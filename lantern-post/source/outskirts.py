"""Low relief at the edge of the valley, plus two navigable lock mouths."""
from valley import *

def bore(side):
    # Local -Y points into town. The whole animal is hidden below the locks
    # before the route wraps, even from a camera on the opposite bank.
    rocks=['82716a','695b59','706766','615856','574947','766659']
    trim=['a6967d','c59668','b98d63','8f7761','d8ac74']
    with group((16.62*side,-7.979,0),-90*side):
        for s in [-1,1]:
            box((s*2.985,4.77,1.994),(1.571,9.834,4.796),'534945',.091,mode=STONE)
            for k in range(7):
                z=.411*k+.082
                box((s*2.956,-.228,z),(1.439,.44,.394),pick(rocks),.019,mode=STONE)
                box((s*2.331,-.416,z),(.429,.321,.402),pick(trim),.023,mode=STONE)
            for j in range(3):
                box((s*2.319,j*3.27+.334,1.223),(.378,.274,3.323),pick(rocks),.026,mode=STONE)
        # An elliptical stone vault, with a pale keystone at the crown.
        for k in range(17):
            a,b=pi*k/17,pi*(k+1)/17
            u,z=2.143*cos(a),2.772+1.497*sin(a)
            w,h=2.143*cos(b),2.772+1.497*sin(b)
            prism([(u,z),(u,4.698),(w,4.698),(w,h)],4.794,10.276,pick(rocks),STONE)
            a+=.0045;b-=.0045
            r=2.648+.126*(k==8)
            prism([(2.084*cos(a),2.76+1.444*sin(a)),(r*cos(a),2.76+(r-.617)*sin(a)),(r*cos(b),2.76+(r-.617)*sin(b)),(2.084*cos(b),2.76+1.444*sin(b))],-.481,.359,pick(trim),STONE)
        for s in [-1,1]:
            for k in range(8):
                for j in range(4):
                    x=3.689*s
                    box((x,.426+k*1.23,.451+j*1.121),(.303,1.194,1.094),pick(rocks),.047,mode=STONE)
        box((0,9.38,1.33),(5.518,.165,6.36),'1e3236')
        box((0,4.562,4.859),(7.868,10.46,.269),'8c7155',.041,mode=STONE)
        for x in [-3.51,-2.201,-.735,.735,2.201,3.51]:
            cyl((x,-.472,5.428),.097,.931,carmine,WOOD)
            cyl((x,-.472,5.941),.124,.167,brass,METAL)
        for z in [5.322,5.684]:beam((-3.829,-.477,z),(3.829,-.477,z),.091,.135,red)
        for s in [-1,1]:
            lantern((2.994*s,-.937,3.21),1.252,1,False)
            beam((2.976*s,-.228,3.881),(2.976*s,-1.059,3.881),.122,.129,umber)
        for x in [-3.488,3.488]:
            for j in range(6):
                cyl((x,.824+j*1.662,5.433),.089,.862,carmine,WOOD)
                cyl((x,.824+j*1.662,5.907),.108,.127,brass,METAL)
            for z in [5.31,5.74]:beam((x,-.467,z),(x,9.583,z),.099,.11,red)

def outcrop(side):
    with joint('West lock' if side<0 else 'East lock'):
        with group((-.534 if side<0 else 0,0,0)):
            bore(side)
        for j in range(28):
            x=rng(16.2,31.46)
            y=rng(-14.721,-12.194)
            rock((x*side,y,-.39),(rng(1.481,2.657),rng(1.119,2.116),rng(2.676,5.677)),pick(['55464a','48464a','4f5250','55594e']))
            if j%2==0:
                shrub((x*side,y,1.709),rng(1.15,2.072),pick([dusk,willow,spring,autumn]),.25)
        for k,x in enumerate([18.27,22.451,27.73,31.57]):
            tree((x*side,-12.255+rand()*.374,1.442),rng(4.017,6.085),[pink if side<0 else autumn,spring,autumn,dusk][k],.292)
        for k in range(16):
            x=side*rng(23.28,38.73);y=rng(-10.63,4.96)
            if y< -2.85:x+=side*5.38
            rock((x,y,-1.234),(3.878,3.783,7.842),pick(['48535a','58615b','566156','4b5454']))
            pine((x,y,3.19),rng(2.461,7.116),True)
        # Lantern house on the lock, with the arch open underneath.
        with group((side*21.944,-7.802,5.006),-14*side):
            house('Lock keeper',O,0,4.043,3.116,2.856,1.56,pick(['e9ae78','ceb06c','e59264']),1 if side<0 else 2,detail=0)
            for s in [-1,1]:window((s*.986,-1.581,1.49),.862,1.403,True,True,2)
            flue((1.26,.442,3.567),1.97)
        for j in range(9):
            a=side*(17.441+1.07*j);b=-7.979+side*.23
            if j not in [3,4,5,6,7]:
                for s in [-1,1]:shrub((a,b+s*2.376,5.033),.626+rand()*.292,pick([dusk,willow,spring]),.24)
        # The roads above the water extend toward the wooded ridge.
        for i in range(4):
            x=(18.745+3.284*i)*side
            y=-.538+3.263*(i%2)
            h=1.171+.77*i
            rock((x,y,h*.41),(3.67,3.799,h*.94),'686355')
            house('Hearth by the lock',(x,y,h),-side*rng(3,38),3.733,3.491,3.483+rand(),1.763,pick(['e5ba76','e39662','df7961']),pick([0,2,3]),detail=0)
        for k in range(7):
            x=side*(18.466+2.853*k)
            y=-4.585+rand()*2.631
            tree((x,y,.733+min(k,4)*.719),rng(4.3,6.45),pick([spring,autumn,pink,willow]),.153)
        for k in range(58):
            x=side*rng(18,48);y=rng(3.387,21.78);h=.33+.164*(abs(x)-17)+.231*y
            rock((x,y,h*.322),(rng(2.529,4.131),rng(2.871,4.443),h+.8),pick(['54675a','515c59','495655','53655b']))
            if k%3!=1:pine((x,y,h*.879),rng(3.822,8.375),True)
        for k in range(15):
            x=side*(27.598+rand()*11.342);y=-4.6-rand()*12
            pine((x,y,2.561),rng(5.3,9.1),True)
        # The ridge behind the side channels is continuous at low camera angles.
        for k in range(9):
            x=side*(36.97+1.88*k)
            rock((x,-6.132,-1.334),(4.777,9.864,7.846),'4b6156')

        # Moss clumps and short heather along the lip of the foreground escarpment.
        for j in range(36):
            x=side*rng(15.317,24.63);y=rng(-17.45,-12.631);z=rng(.91,2.25)
            shrub((x,y,z),rng(.757,1.726),pick([dusk,spring,dusk,willow]),.21)
            if j%3==0:
                for k in range(4):grass((x+rand(),y+rand(),z+.618),rng(.356,.894),k%2==0)

def extend():
    state=random.getstate();random.seed(53719)
    for side in [-1,1]:outcrop(side)
    random.setstate(state)
