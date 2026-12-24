"""The mail has legs. Shared geometry for panicked letters and parcels."""
import kit
from shops import *
kit.OUT=BASE/'studies'/'rush'
kit.OUT.mkdir(exist_ok=True)
kit.nodes[0]['name']='Express lane'
def walkway():
    with joint('Towpath'):
        # A cedar footway on the near bank is revealed by the wider event camera.
        for n in range(-42,43):
            x=n*.618
            top=rng(-.009,.009)
            box((x,0,-.101+top),(.609,2.03+rng(-.03,.03),.186),pick([maple,'bb7544','c3804e','cc8a51','ca854c','bb7544']),.026,mode=WOOD)
            for s in [-1,1]:
                for j in [-1,1]:cyl((x+j*.212,.899*s,top),.019,.016,ebony,k=7)
            if abs(n)<40 and n%5==2:
                cyl((x,.949,-.831),.115,2.903,'794329',WOOD,12)
                cyl((x,.949,.534),.128,.136,iron,METAL,12)
                cyl((x,.949,.641),.126,.055,brass,METAL,12)
                if n<37:
                    path([(x+3.09*t,.919,.472-.186*sin(pi*t)) for t in np.linspace(0,1,13)],.028,'ffd492',k=8)
                if n%15==7:
                    cyl((x,.949,.694),.162,.049,iron,k=16)
                    cyl((x,.949,.832),.13,.247,'ffd467',EMIT,k=16)
                    cyl((x,.949,.987),.197,.108,ocean,METAL,16,end=.054)
                    ball((x,.949,1.066),.046,brass,METAL)
        for s in [-1,1]:
            box((0,.962*s,-.281),(52.6,.127,.218),ebony,.018,mode=WOOD)
            box((0,.982*s,-.206),(52.6,.137,.049),brass,.011,mode=METAL)
            for n in range(-10,11):
                cyl((n*2.47,.638*s,-1.241),.183,2.117,umber,WOOD,12)
                beam((n*2.47,.638*s,-1.426),(n*2.47+1.599,.638*s,-.326),.15,.18,oak)
        # Thin enamel chevrons over the stringer catch a reflected lantern.
        for n in range(-42,43):
            x=n*.618
            beam((x-.109,-1.044,-.41),(x+.089,-1.044,-.247),.017,.212,'963944' if n%2 else '245364',CLOTH,.006)

def expression(d,kind):
    # Small independent eyes, worried brows and a mouth open in mid-gasp.
    with joint('Face',(0,-d,.091)):
        for s in [-1,1]:
            with joint('Eye '+str(s),(.228*s,-.027,.002)):
                ball(O,(.125,.057,.169),ink,k=20)
                ball((0,-.041,0),(.11,.044,.151),'fff6d7',INK,k=22)
                with joint('Pupil '+str(s),(.024*s,-.078,.011)):
                    ball(O,(.071,.038,.098),'1b1730',INK,k=20)
                    ball((-.022,-.031,.04),.026,white,INK,k=14)
            with joint('Brow '+str(s),(.223*s,-.051,.209)):
                path([(-s*.108,0,.049,.516),(-s*.046,-.003,.043),(s*.032,-.003,.026),(s*.153,0,-.044,.26)],.029,'4d2430',INK,9,4)
            ball((s*.382,-.033,-.109),(.082,.019,.033),'eb6b4d',k=16)
        with joint('Gasp',(0,-.052,-.19)):
            ball(O,(.091,.024,.095),'482036',INK,k=22)
            ball((0,-.024,-.048),(.051,.013,.028),'f77962',INK,k=14)
        if kind==2:
            for s in [-1,1]:hoop((s*.224,-.092,0),.179,.019,brass,METAL,k=32)
            path([(-.041,-.104,.011),(0,-.114,.043),(.041,-.104,.011)],.016,brass,METAL)

def letter(kind):
    tint0=['fff2cc','e8ad60','ade0dd','f5c065'][kind]
    trim=['cf3e32','1e705e','2173a1','af3531'][kind]
    with joint('Torso',(0,0,.814)):
        if kind in [0,2]:
            d=.188
            box(O,(1.307,d*2,.788),tint0,.074)
            # Letter's reverse, flap and circular wax impression.
            prism([(-.619,.341),(.619,.341),(0,-.087)],.196,.032,paper)
            for s in [-1,1]:
                beam((0,.194,-.06),(.605*s,.194,-.323),.032,.021,'cc885f')
                for i in range(4):
                    box((s*.586,-.184,.237-i*.153),(.063,.027,.071),red if i%2 else '277c9b',.008,r=(0,-27,0))
            disc((0,.238,-.077),.111,.061,'d73b32',k=22)
            box((.484,-.193,.248),(.129,.022,.132),trim,.012)
            disc((.484,-.214,.248),.037,.014,ivory,k=14)
            with joint('Cap',(-.204,0,.388),(-6,1,9)):
                profile(O,[(0,.218),(.072,.29),(.159,.233),(.188,.112),(.192,.001)],trim,mode=CLOTH,k=26)
                ball((0,-.197,.028),(.253,.216,.042),ocean,k=22)
                disc((0,-.273,.115),.058,.024,gold,METAL,k=14)
        else:
            d=.434
            box(O,(1.034,.867,.922),tint0,.053,mode=CLOTH)
            for s in [-1,1]:
                box((.443*s,0,0),(.066,.876,.938),'bd713e',.013)
                # A stamp on the side, visible as the courier turns around.
                with group((s*.521,0,.042),90*s):
                    box(O,(.532,.023,.493),'25335d' if kind==1 else 'f4c52c',.008)
                    # Two shipping arrows, including when these actors repeat in a crowd.
                    for u in (-.089,.089):
                        col=ivory if kind==1 else umber
                        box((u,-.021,-.037),(.054,.021,.213),col)
                        prism([(u-.071,.048),(u+.071,.048),(u,.161)],-.021,.018,col)
            with joint('Cap',(.006,-.031,.458)):
                box(O,(1.03,.132,.039),'e89749',.011)
                for s in [-1,1]:
                    path([(0,0,.021),(.091*s,.104,.166),(.239*s,.089,.134),(.269*s,.017,.041),(.097*s,0,.01)],.026,trim,k=10,smooth=3)
                ball(O,.067,trim,k=14)
        expression(d,kind)
        for s in [-1,1]:
            with joint('Sleeve '+str(s),(.477*s,0,-.047)):
                path([(0,0,0),(.179*s,-.061,-.151),(.299*s,-.156,-.254),(.326*s,-.229,-.3)],.063,'472435',k=12,smooth=4)
                ball((.32*s,-.217,-.294),(.094,.079,.074),trim,k=16)
                ball((.356*s,-.247,-.36),(.104,.108,.12),paper,k=18)
                ball((.332*s,-.336,-.3),.062,paper,k=12)
    for s in [-1,1]:
        with joint('Hip '+str(s),(.224*s,0,.464)):
            path([(0,0,.024),(0,.022,-.132),(0,.049,-.243),(0,0,-.361)],.077,'2c2037',k=10,smooth=5)
            with joint('Shoe '+str(s),(0,0,-.365)):
                ball((0,-.048,.013),(.148,.216,.119),trim,r=(9,0,0),k=18)
                ball((0,-.052,-.054),(.151,.223,.051),'351d28',k=16)
                box((0,-.131,.103),(.197,.06,.02),paper,.008)
    for s in [-1,1]:
        with joint('Splash '+str(s),(.203*s,-.371,1.224)):
            path([(0,0,0,.012),(0,0,.105,.932),(0,0,.158,1),(0,0,.209,.286)],.054,'60d8ec',INK,12,4)
            ball((0,-.044,.155),.021,white,INK,k=10)

if __name__=='__main__':
    walkway()
    for k in range(4):
        with joint('Runner '+str(k),(-6+k*4,-4.,0)):letter(k)
    output()
    import sun
