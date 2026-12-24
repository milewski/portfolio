"""The Raspberry Pi music stall. The horn also clears the bug cloud."""
from silhouette import *

teak='803e2a'
nickel='ffdd85'
blue_green='12655b'
bass='143743'

def horn():
    # A single throat that widens to the scalloped rim. The petals share
    # their edges. Both sides are finished when seen down the bell.
    with joint('Gramophone • swivel',(.381,.244,.705),-27,anim=['maker','swivel']):
        ball(O,.117,'a3592c',METAL,k=24)
        for z in [-.093,.079]:
            cyl((0,0,z),.109,.052,nickel,METAL,k=20)
        path([(0,0,0),(.013,.005,.217),(.004,-.076,.334),
              (0,-.161,.397)],.079,brass,METAL,k=13,smooth=5)
        with joint('Gramophone • horn',(0,-.148,.391),(-25,0,0),anim=['maker','horn']):
            # Station along the axis and flared radius.
            stops=[(0,.071),(.044,.074),(.114,.083),(.226,.103),(.333,.135),
                   (.445,.188),(.542,.258),(.639,.356),(.707,.48),(.752,.6),(.77,.667)]
            def point(t,d,r):
                flute=cos(t*10)
                return ((r+.042*r*flute)*sin(t),-d-.062*flute*r*r,(r+.042*r*flute)*cos(t))
            for i in range(10):
                angles=np.linspace(i*tau/10,(i+1)*tau/10,11)
                for outside,col in [(1,('c27732','a5562b')[i%2]),(-1,('f7b542','fbd265')[i%2])]:
                    grid([[point(q,d,r+.009*outside) for q in angles[::outside]] for d,r in stops],col,METAL)
                path([point(angles[0],d,r+.012) for d,r in stops],.009,nickel,METAL,k=7)
                path([point(angles[0],d,r-.01) for d,r in stops],.007,'ffe5a3',METAL,k=7)
            path([point(a,.77,.667) for a in np.linspace(0,tau,121)],.023,nickel,METAL,k=10)
            for y,r,c in [(.109,.102,teak),(.127,.102,brass),(.136,.074,bass)]:
                disc((0,-y,0),r,.021,c,METAL,k=28)
            with joint('Gramophone • mouth',(0,-.775,0)):
                # The air emitter is inside this rolled brass rim.
                hoop((0,.556,0),.104,.008,brass,METAL,k=32)

def gramophone():
    with joint('Market • gramophone',tag='Raspberry Pi'):
        box((0,0,.019),(1.725,1.007,.13),teak,.047,mode=WOOD)
        for h,w,d,z,col in [(.086,1.797,1.023,.053,brass),(.249,1.688,.951,.291,bass),
                  (.394,1.716,.971,.055,nickel),(.434,1.797,1.024,.074,teak),(.471,1.73,.978,.028,'283948')]:
            box((0,0,h),(w,d,z),col,min(.024,z/3),mode=METAL if col==nickel else BROCADE)
        for s in [-1,1]:
            for n in [-1,1]:
                cyl((s*.788,n*.44,.242),.066,.283,brass,METAL,k=12,r=15)
                for z in [.131,.346]:cyl((s*.788,n*.44,z),.079,.04,nickel,METAL,k=16)
        for j in range(15):
            x=-.671+j*.061
            h=.051+.096*abs(cos(j*.425))
            box((x,-.473,.241),(.034,.048,h),nickel,.014,mode=METAL)
        for x in [.406,.624]:
            disc((x,-.49,.242),.086,.049,honey,METAL,k=21)
            disc((x,-.519,.242),.06,.039,teak,k=24)
            rod((x,-.549,.239),(x+.029,-.549,.275),.008,cream,k=7)
        with joint('Gramophone • platter',(-.226,0,.49),anim=['maker','platter']):
            for h,r,z,col in [(0,.437,.042,nickel),(.023,.423,.018,'251c35'),(.036,.137,.016,'bc3552')]:
                cyl((0,0,h),r,z,col,k=64)
            for r in [.168,.31,.344,.377,.395]:
                hoop((0,0,.032),r,.003,'534569',turn=(90,0,0),k=40)
            hoop((0,0,.044),.109,.004,sugar,turn=(90,0,0),k=28)
            cyl((0,0,.07),.027,.073,brass,METAL,k=16)
            for i in [-1,1]:ball((.069*i,0,.045),(.019,.036,.006),sugar,k=10)
        cyl((.381,.244,.55),.132,.169,brass,METAL,k=24)
        cyl((.381,.244,.51),.171,.061,blue_green,GLAZE,k=23)
        with joint('Gramophone • needle',(.422,-.189,.552),anim=['maker','arm']):
            cyl(O,.055,.141,nickel,METAL,k=20)
            path([(0,0,.049),(-.048,-.012,.086),(-.195,-.033,.083),
                  (-.308,-.038,.053),(-.378,.013,.026)],.018,brass,METAL,k=9,smooth=3)
            box((-.377,.019,.033),(.089,.071,.051),red,.015,-21)
            rod((-.391,.019,.021),(-.403,.035,-.029),.007,steel,k=7)
        horn()

honey='dda546'
cream='fff4db'
sugar='f6d082'
steel='a6a8bd'
