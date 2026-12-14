from outskirts import *
def clocktower():
    with joint('Bell & packet exchange',(-8.111,7.842,1.057),12):
        box((0,0,3.23),(3.458,3.145,6.46),'d88e53',.107,mode=STONE)
        for s in [-1,1]:
            for t in [-1,1]:
                box((1.664*s,t*1.534,3.261),(.239,.212,6.507),umber,.028,mode=WOOD)
            for z in [3.471,6.463]:
                box((0,0,z),(3.761,3.463,.286),paint,.043,mode=WOOD)
                box((0,0,z+.147),(3.86,3.61,.091),maple,.024,mode=WOOD)
        for side in range(4):
            with group(O,side*90):
                y=-1.623 if side%2==0 else -1.744
                with group((0,y,4.907),tag='GitHub Actions'):
                    disc(O,1.249,.278,umber,WOOD,48)
                    disc((0,-.18,0),1.15,.176,'20475a',PLAIN,48)
                    hoop((0,-.26,0),1.126,.067,brass,METAL,k=48)
                    disc((0,-.298,0),.982,.054,'ffcd7d',EMIT,48)
                    for k in range(12):
                        with group(O,(0,k*30,0)):
                            box((0,-.331,.861),(.081 if k%3==0 else .041,.033,.158),umber,.005)
                    if not side:logo('GitHub Actions',(0,-.337,-.499),.461,carmine)
                    for j in [0,1]:
                        with joint('Clock hand',(0,-.362-.043*j,0),anim=['spin',1,1 if j else 12,2.159 if j else -.39]):
                            box((0,0,.286 if j else .145),(.071 if j else .103,.046,.963 if j else .682),black,.019)
                    disc((0,-.464,0),.105,.137,brass,METAL)
                if side==0 or side==2:
                    for i in [-1,1]:window((i*.822,y,1.53),.852,1.939,True,True,3)
                else:
                    for z in [1,2.44]:window((0,y,z),1.442,.794,True)
        for i in range(9):
            r=3.051-.226*i;z=6.636+.192*i
            cyl((0,0,z),r,.257,pick(['286668','398579','33827c','236262']),ROOF,4,45,r-.245)
        for j in range(4):
            x=1 if j==0 or j==3 else -1;y=1 if j<2 else -1
            beam((x*2.136,y*2.136,6.554),(x*.641,y*.641,8.326),.099,.086,brass,METAL)
        cyl((0,0,8.358),1.224,.193,umber,WOOD,k=8,r=22.5)
        for i in [-1,1]:
            for j in [-1,1]:
                cyl((.561*i,.561*j,8.92),.079,1.139,oak,WOOD)
        with joint('Bell', (0,0,9.333),anim=['bell']):
            profile(O,[(-.707,.492),(-.644,.484),(-.555,.359),(-.179,.309),(-.044,.187),(0,.034)],brass,METAL,24)
            ball((0,0,-.752),.113,ebony)
        cyl((0,0,9.847),1.327,.899,'277071',ROOF,8,22.5,.112)
        cyl((0,0,10.428),.038,1.462,brass)
        ball((0,0,10.293),.166,brass,METAL)
        box((.392,0,10.934),(.751,.039,.401),red,.031,mode=CLOTH)
        box((.369,-.023,10.934),(.4,.012,.24),ivory,.008)
        for i in (-1,1):rod((.369+i*.194,-.036,11.045),(.369,-.036,10.911),.015,oak,k=6)
    lamp((-8.034,5.809,6.12),2.691,'ffb342',1.52)
    point('Clock tower',(-8.106,6.55,6.194))
def mill():
    with group((8.281,8.692,1.031),-7):
        with joint('Copper sail mill'):
            cyl((0,0,2.541),1.776,5.13,'efd3a4',STONE,24,end=1.187)
            for z,w in [(1.321,1.741),(2.871,1.503),(3.897,1.418),(5.021,1.383)]:
                cyl((0,0,z),w,.139,paint,WOOD,24)
            for j in range(10):
                with group(O,j*36):
                    beam((0,-1.76,.082),(0,-1.199,5.001),.087,.117,paint)
                    if j%2:window((0,-1.418,3.444),.492,.758,True)
            for i in range(8):
                r=1.988-.211*i
                cyl((0,0,5.188+.196*i),r,.242,pick(['623b45','9f3c29','c35229']),ROOF,16,0,r-.244)
            cyl((0,0,6.841),.071,.862,brass)
            ball((0,0,7.211),.15,brass,METAL)
            disc((0,-1.388,4.629),.187,1.171,umber)
            with joint('Windmill sails',(0,-1.992,4.636),anim=['spin',1,-2,1.107],tag='Rust'):
                for i in range(4):
                    with group(O,(0,i*90,0)):
                        box((0,0,1.674),(.13,.137,3.427),umber,.018,mode=WOOD)
                        box((.756,.001,2.178),(.058,.05,2.288),oak,.009,mode=WOOD)
                        for j in range(10):
                            box((.383,.043,1.022+j*.255),(.784,.062,.047),oak,.01,mode=WOOD)
                        for j in range(9):
                            box((.393,.006,1.154+j*.252),(.694,.032,.22),ivory if j not in [1,7] else red,.014,(0,0,-4),CLOTH)
                disc((0,-.116,0),.521,.316,umber,WOOD,28)
                disc((0,-.283,0),.452,.069,'983920',PLAIN,32)
                # A pinwheel escutcheon. The Rust stamp rides its own crate.
                for i in range(8):
                    with group(O,(0,45*i,0)):
                        prism([(-.086,.16),(.036,.33),(.138,.299),(.066,.142)],-.32,.016,brass if i%2 else ivory)
                disc((0,-.354,0),.154,.094,brass,METAL,24)
                disc((0,-.402,0),.081,.028,iron,METAL,8)
        point('Windmill',(0,-2,4.635))
def wheel():
    with group((4.866,-3.543,1.327),-46):
        with joint('Sluice'):
            for i in [-1,1]:
                rod((0,i*.603,-1.401),(0,i*.603,.101),.133,umber,WOOD)
                beam((0,i*.603,.021),(1.014,i*.603,-1.323),.147,.139,paint)
                disc((0,.62*i,0),.226,.162,brass,METAL)
            with joint('Mill race',anim=['spin',1,3,.2],tag='KiCad'):
                for sign in [-1,1]:
                    hoop((0,.397*sign,0),1.211,.132,umber,WOOD,k=36)
                    hoop((0,.474*sign,0),1.211,.054,oak,WOOD,k=36)
                    hoop((0,.416*sign,0),.861,.06,maple,WOOD,k=36)
                for j in range(16):
                    with group(O,(0,22.5*j,0)):
                        box((0,0,1.265),(.274,1.011,.102),oak,.017,mode=WOOD)
                        if not j%2:box((0,0,.614),(.137,.113,1.232),paint,.02,mode=WOOD)
                        disc((0,-.525,1.223),.057,.066,brass,METAL,k=8)
                disc(O,.143,1.722,umber,WOOD)
            for i in range(28):
                a=rng(-.61,.606)
                ball((a,rng(-.67,.583),-1.286),(.178,.151,rng(.056,.159)),'e1f5df',FOAM,k=8)
            logo('KiCad',(0,-.878,0),.277,ivory)
def township():
    clocktower()
    mill()
    # Steps of plaster shopfronts along the two banks.
    shop('The courier house',-9.836,-.153,1.041,11,5.764,3.857,4.307,1.816,'edac61',0,'GitHub','224b55')
    shop('The tea room',9.822,.685,1.048,-17,5.243,3.914,4.28,1.826,'f4cd86',1,'Livewire','ba3565')
    for i,details in enumerate([(-13.416,9.916,-8,4.522,4.431,5.86,1.983,2),(-10.811,12.119,28,4.1,3.623,5.615,2.155,0),(12.232,9.693,-12,4.092,4.775,4.719,1.963,3),(16.642,5.724,-24,4.067,3.646,4.181,1.633,2),(-17.443,-2.941,11,3.832,3.261,3.528,2.069,0),(18.075,-3.612,-11,4.123,3.728,3.851,2.041,3),(-5.875,12.618,6,3.853,3.301,5.562,2.543,1)]):
        x,y,a,w,d,h,r,k=details
        house('Hillside cottage',(x,y,1.32),a,w,d,h,r,pick(['f5cc89','db8460','d7ae81','e69051']),k,detail=0)
    for j in [-1,1]:
        for i in range(5):
            x=j*(16.636+rng(-.19,.698));y=-3.292+i*1.339
            shrub((x,y,1.042),rng(.523,1.026),pick([spring,willow,dusk]))
    wheel()
    dock(-8.618,-5.534,8.623,1.639)
    state=random.getstate()
    dock(7.515,-4.829,2.978,2.013)
    random.setstate(state)
    for x,y in [(-11.229,-4.971),(-6.275,-4.99)]:
        for i in range(4):
            box((x,y+i*.191,.553+i*.125),(1.44,.284,.213),maple,.021,mode=WOOD)
    for x,y,angle in [(-12.133,-4.124,29),(-4.428,-2.791,-12),(5.924,-2.93,42),(12.312,-2.855,-75),(-4.881,6.382,180),(4.951,6.49,0)]:
        standard(x,y,1.04,angle,(4.61 if x>0 else 3.525) if y<0 else 2.452)
    rope_lights((-12.06,-4.11,4.51),(-4.428,-2.791,4.432),.295,8)
    rope_lights((5.924,-2.93,5.541),(12.312,-2.855,5.59),.136,6)
    bridge()
    from lanes import lanes
    lanes()
def landscape():
    with joint('Painted ridges'):mountains()
    with joint('River walls'):banks()
    with joint('Whitewater'):cascade()
    with joint('Autumn garden'):foreground()
    township()
    extend()
