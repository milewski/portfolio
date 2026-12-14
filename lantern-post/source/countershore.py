"""The countershore. Looking back out over the canal reveals the signal keeper."""
from ecology import *
from valley import autumn,dusk,dock

def highwater():
    # Land continues under the evergreen line. There is a level shelf at the
    # landing and two shallow, eroded steps above it.
    sections=[]
    for k in range(72):
        x=(k-36)*.734
        y=15.13+1.05*sin(x*.586)+.49*cos(x*1.43)
        sections.append([(x,y-1.065,-.636),(x,y,.431),(x,y+.421,.694),
                         (x,20.51,.68),(x,22.143,.91+.336*cos(x*.74)),(x,28.441,1.986+.745*sin(x*.68))])
    grid(sections,'5d733a',LEAF)
    for j in range(69):
        x=-24.63+j*.728;y=15.13+1.05*sin(x*.586)+.49*cos(x*1.43)
        rock((x,y,.141),(rng(.632,1.018),.756,rng(.548,.987)),pick(['596151','5e6357','57695f','454a41']))
        if abs(x)>6.48:
            shrub((x,y+.516,.89),rng(.862,1.891),pick([dusk,spring,willow]),.413)
        if j%2:
            if abs(x)<5.6:y+=3.856
            grass((x,y,.538 if abs(x)<5.6 else .664),rng(.284,.66),j%3!=1)
        if j%3==1:
            pine((x,20.96+rng(.12,1.271),.565),rng(3.68,6.221),True)
    for i in range(42):
        x=rng(-11,11);y=rng(17.51,20.86)
        if abs(x)<5.71 and y<19.6:continue
        shrub((x,y,.777),rng(.488,1.358),pick([spring,willow,dusk]),.421)
    for side in [-1,1]:
        tree((side*6.261,17.4,.672),4.603,autumn if side==1 else willow,.693)
        for i in range(7):
            x=side*(5.82+rng(.02,1.116));y=14.61+rng(-.846,1.422)
            shrub((x,y,.495),rng(.526,1.306),pick([spring,willow]),.746)
            grass((x,y,1.002),.72,True)

def beacon(x,y):
    with group((x,y,.695),-14,tag='Prometheus'):
        cyl((0,0,.171),1.299,.305,slate,STONE,k=24,end=1.174)
        for j in range(5):
            w=1.136-j*.092
            cyl((0,0,.594+.618*j),w,.627,ivory if j%2==0 else red,STONE,k=32,end=w-.093)
            cyl((0,0,.896+.618*j),w-.063,.046,peach if j%2==0 else paint,k=32)
        for a in [0,90,180,-90]:
            with group(O,a):
                box((0,-.838,2.676),(.397,.118,.487),umber,.067)
                box((0,-.916,2.696),(.273,.054,.346),gold,.045,mode=EMIT)
                box((0,-.949,2.7),(.301,.046,.043),umber)
        box((0,-1.077,.892),(.712,.15,1.29),umber,.035)
        box((0,-1.164,.893),(.614,.083,1.188),ocean,.032)
        for j in range(6):box((.095*j-.232,-1.205,.926),(.073,.016,1.091),larch,.006)
        disc((.197,-1.242,.929),.064,.081,brass)
        placard('Prometheus',(0,-.983,1.943),0,.872,'993728')
        cyl((0,0,3.481),1.124,.209,paint,WOOD,k=24)
        for j in range(12):
            a=j*tau/12
            cyl((.981*cos(a),.981*sin(a),3.843),.033,.598,iron,k=8)
        for z in [3.727,4.123]:hoop((0,0,z),.981,.032,iron,turn=(90,0,0),k=24)
        cyl((0,0,3.933),.568,.832,'ffc361',EMIT,k=30)
        with joint('Rotating optic',(0,0,3.973),anim=['spin',2,7,0]):
            for j in range(9):
                with group(O,(j-4)*22.5):
                    box((0,.584,0),(.247,.081,.752),ocean,.021)
                    box((0,-.586,0),(.041,.071,.751),umber,.006)
            disc((0,-.626,0),.273,.142,brass,METAL)
            disc((0,-.717,0),.221,.054,lemon,EMIT,k=24)
        cyl((0,0,4.411),.8,.113,umber,WOOD,18)
        cyl((0,0,4.693),.822,.511,'3a6364',ROOF,18,end=.108)
        cyl((0,0,5.045),.027,.344,brass)
        ball((0,0,5.257),.086,gold,k=14)
        lamp((0,-.613,3.996),2.15,'ffd267',1.414)

def signalpost():
    with joint('Signal station',(0,-4.87,0),180):
        highwater()
        # Leave the centre of the landing clear for baskets and the weather desk.
        for i in range(12):
            x=rng(-3.743,2.734)
            shrub((x,19.69,.902),rng(.839,1.383),pick([willow,spring,dusk]),.621)
        for j in range(5):
            pine((.171+1.141*j,20.515+j*.341,.73),rng(4.2,8.21),True)
        dock(0,15.88,10.27,3.656,.796)
        beacon(3.059,17.554)
        house('Signal hut',(-2.746,18.091,.681),11,3.724,2.744,2.672,1.202,'e39951',2)
        with group((-2.746,18.091,.681),11):
            window((-.667,-1.406,1.403),1.331,1.21,True,True,3,True)
            box((.845,-1.439,1.072),(.968,.177,2.033),umber,.029)
            box((.845,-1.549,1.06),(.788,.132,1.939),ocean,.018)
            window((.848,-1.554,1.487),.409,.736,True,False,2)
            disc((.588,-1.63,1.141),.054,.098,brass)
            awning((-.67,-1.461,2.253),2.056,.676,'346160')
            placard('Grafana',(-.677,-1.699,2.866),6,.913,'954227')
            lantern((1.512,-1.631,2.11),.735,1,False)
        with group((-.518,15.894,.799),17):
            bench(O,2.432,.844,.738)
            critter('badger',(.19,.504,0),-3,1.26,'264c6b','goggles','signal','',gold,1.7)
            lamp((0,-.279,1.893),3.11,'ffb541',1.79)
            # Oscilloscope traces, three luminous dials and a dispatch log.
            with group((-.728,-.062,.837),-8,tag='Grafana'):
                box((0,0,.28),(.836,.464,.726),ocean,.072)
                box((0,-.212,.321),(.692,.071,.431),ink,.043)
                path([(j*.029-.302,-.252,.324+.059*sin(.761*j)+.142*exp(-(j-13)**2*.8)) for j in range(21)],.013,'a3eda9',EMIT,k=5)
                with joint('Signal trace',(0,-.274,.32),anim=['trace']):
                    disc(O,.031,.023,'fffeb4',EMIT,k=10)
                for k in range(3):
                    disc((k*.196-.198,-.223,.04),.041,.092,[orange,gold,brass][k],METAL,k=10)
            post((.376,-.186,.793),.513,(90,0,-17))
            tub((1.421,.017,0),.327)
            placard('Traefik',(-.013,-.491,.451),0,.636,'347394')
        crate_stack(-3.532,15.083,.806,[('NGINX','347045'),('Symfony','51413b'),('ESP-IDF','863533')],11,.789)
        parcel((4.222,15.194,.796),.842,'Inertia','483b77',-26)
        tub((3.268,15.344,.796),.419)
        pot((2.312,14.868,.801),.328)
        for j in [-1,1]:
            standard(j*4.797,15.63,.791,90+j*53,2.546)
            for k in range(4):
                hoop((j*4.733,14.64,.812+.052*k),.268-.012*k,.032,peach,turn=(90,0,5),k=14)
        rope_lights((-4.78,15.613,3.281),(-1.062,16.168,3.317),.287,5)
        rope_lights((-1.062,16.168,3.317),(2.118,17.125,3.542),.287,4)
        point('Signal station',(0,16.31,2.008))
