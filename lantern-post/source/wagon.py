"""RabbitMQ's express tug. A sprung drive, mast and two telescoping forks."""
from shops import *
rubber='292837'
marine='17505c'
peel='ef621a'
honey='ffae32'
nickel='a3bec4'

def wheel(s,y):
    with group((s*.334,y,0),90*s):
        profile(O,[(-.082,.155),(-.078,.188),(-.063,.211),(-.04,.224),(.038,.224),(.071,.209),(.077,.183),(.079,.15)],
                rubber,PLAIN,32,(90,0,0))
        for j in range(20):
            with group(O,(0,18*j,0)):
                box((0,0,.218),(.032,.104,.022),'3b3941',.005,r=24)
        disc((0,-.072,0),.155,.033,marine,k=32)
        hoop((0,-.093,0),.143,.014,'fcb148',METAL,k=28)
        for j in range(5):
            with group(O,(0,j*72,0)):
                box((0,-.095,.087),(.043,.038,.104),peel,.008)
                disc((0,-.121,.111),.012,.016,ivory,METAL,k=10)
        disc((0,-.105,0),.066,.041,brass,METAL,k=22)
        disc((0,-.129,0),.035,.017,'593c3d',METAL,k=6)

def lift():
    # The left and right mast races are clear of the 0.86 m wide frame.
    # The brass rails draw out in thirds with the fork carriage.
    for s in (-1,1):
        x=s*.339
        box((x,.216,.657),(.066,.109,.399),marine,.018,mode=METAL)
        cyl((x,.159,.636),.027,.249,'ae9b7c',METAL,k=14)
        with joint('RabbitMQ • lift plunger',(x,.159,.702),anim=['fork','plunger']):
            cyl((0,0,.334),.018,.711,nickel,METAL,16)
            box((0,0,.689),(.055,.071,.041),honey,.009)
        for j in range(3):
            with joint('RabbitMQ • slide '+str(j+1),(s*.143,0,.723),anim=['fork','slide',j]):
                box((0,.087,0),(.074,.981,.013),[marine,'ba742c',nickel][j],.006,mode=METAL)
                for a in (-1,1):
                    box((0,a*.374,.007),(.048,.053,.003),rubber,.002)
        with joint('RabbitMQ • tapered tine',(s*.143,0,.715),anim=['fork','rail']):
            # A shallow slot between the landing shoes and the first cross-rib.
            box(O,(.057,1.023,.018),nickel,.004,mode=METAL)
            for a in (-1,1):
                box((0,.241*a,.01),(.052,.121,.003),'2b343e',.001)
            box((0,-.509,-.001),(.056,.019,.013),honey,.002)
            box((0,.507,.022),(.064,.028,.058),marine,.006)
    with joint('RabbitMQ • fork carriage',(0,.189,.727),anim=['fork','back']):
        box(O,(.742,.128,.126),'33515a',.019,mode=METAL)
        for s in (-1,1):
            box((.321*s,-.059,.033),(.098,.028,.088),honey,.012)
        for j in range(5):box(((j-2)*.092,-.068,0),(.044,.013,.091),honey,.003,(0,-26,0))

def wagon(cast):
    for j in (-1,1):
        with joint('RabbitMQ • axle',(0,j*.394-.029,.228),anim=['wheels']):
            rod((-.347,0,0),(.347,0,0),.041,iron,METAL,k=14)
            for side in (-1,1):wheel(side,0)
    with joint('RabbitMQ • mail hopper',(0,0,.23),anim=['suspension']):
        # Riveted plate chassis with a split front bumper and tail light.
        box((0,0,.119),(.568,1.197,.135),marine,.049)
        box((0,-.012,.236),(.838,1.353,.144),peel,.042)
        box((0,-.01,.298),(.864,1.364,.054),honey,.016)
        for s in (-1,1):
            box((0,s*.666,.159),(.788,.109,.109),rubber,.028)
            for x in (-.279,.279):
                disc((x,s*.691,.269),.061,.043,'56362e',k=20)
                disc((x,s*.714,.269),.048,.019,'fff4a3' if s<0 else red,EMIT,k=20)
            for j in range(6):
                box((s*.423,-.249+.088*j,.215),(.016,.036,.091),'613c38',.002,(-25,0,0))
            for a in (-1,1):
                cyl((s*.384,a*.64,.356),.024,.106,iron,k=12)
                cyl((s*.384,a*.64,.426),.047,.065,honey,EMIT,k=12)
        # The enameled rabbit is the genuine recessed badge in relief. The
        # turret stays legible while the cart follows the twisting lane.
        box((0,.438,.477),(.749,.427,.348),peel,.067)
        box((0,.452,.612),(.68,.381,.167),carmine,.053)
        for s in (-1,1):
            with group((0,.438,.483),s*90):
                disc((0,-.374,0),.118,.05,ivory,k=24)
                disc((0,-.401,0),.089,.017,marine,k=24)
                for j in range(3):
                    box((0,-.413,(j-1)*.041),(.097,.015,.021),honey,.004)
            for j in range(2):disc((s*.237,.647,.512-j*.086),.029,.024,ivory,k=12)
        cyl((0,.43,.699),.176,.081,brass,METAL,28)
        cyl((0,.492,.877),.108,.34,rubber,METAL,28)
        with joint('RabbitMQ • direction board',(0,.492,1.438),-90,anim=['mailDirection']):
            with group(scale=.864):
                cast('RabbitMQ',.289,'ff7104','bb3b10')
                box((.198,0,-.2),(.223,.267,.22),white,.033)
            box((0,0,-.416),(.672,.307,.061),'bc4218',.013)
            for s in (-1,1):
                for j in range(2):disc((s*.259,.158*(j*2-1),-.417),.017,.016,brass,k=12)
        rod((-.343,.628,.422),(-.343,.628,1.341),.014,brass)
        ball((-.343,.628,1.36),.039,honey)
        with joint('RabbitMQ • semaphore',(-.345,.628,1.106),anim=['queueFlag']):
            box((0,.128,.112),(.018,.272,.145),red,.011)
            box((0,.139,.111),(.023,.237,.035),paper,.006)
    lift()
