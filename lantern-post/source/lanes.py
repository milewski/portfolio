"""Two shopping streets and the short crossing under the cableway.

Walkable surfaces are defined in metres. Bridge centres, profiles and the
couriers' tracks in web/lanes.js share this layout. The brass pearl trail
shows the way to the printworks from both approaches.
"""
from valley import *

def falls_walk():
    # A shallow green copper arch. Pins and railing posts are sunk into
    # the kerbs. The two entrances are flared so large loads can turn.
    half=3.665
    def height(x):return 1.066+.622*max(0,cos(x*pi/(2*half)))**1.47
    with joint('Spray walk',(0,4.881,0)):
        for s in (-1,1):
            with group((s*3.23,0,0),0 if s==1 else 180):
                for j in range(4):
                    box((-.053+.035*j,0,.111+j*.255),(.882+.072*j,1.956,.241),'95836f',.034,mode=STONE)
                    for side in (-1,1):
                        box((-.108+.061*j,side*.988,.111+j*.255),(.824+.069*j,.214,.233),pick(['cdb791','bea381','b29879']),.032,mode=STONE)
                for u in range(3):
                    cap=-.114+u*.33
                    box((cap,0,height(3.23+cap)-.083),(.341,1.996,.136),'eac794',.019,mode=STONE)
        n=29
        for j in range(n):
            x=(j/n-.5)*half*2;b=((j+1)/n-.5)*half*2;z=height(x);h=height(b)
            beam((x,0,z-.067),(b,0,h-.067),.128,1.912,pick(['ba7242','d39056','bb8051','c88755']),WOOD,.013)
            for s in (-1,1):
                y=s*.852
                beam((x,y,z-.197),(b,y,h-.197),.179,.216,'16575b',WOOD,.01)
                beam((x,y,z-.134),(b,y,h-.134),.052,.268,'ecb556',METAL,.012)
                if abs(x)<2.684:
                    beam((x,y,z-.314-.07*x*x),(b,y,h-.314-.07*b*b),.24,.269,'225d60',WOOD,.012)
                    if j%2==0:box((x,y,z-.246-.038*x*x),(.113,.141,.151+.07*x*x),'237778',.009)
                if j%3==1:cyl(((x+b)/2,y*.579,(z+h)/2+.004),.027,.009,'f1be63',METAL,k=12)
        for s in (-1,1):
            y=s*.883
            for j in range(-5,6):
                x=j*.559;z=height(x)
                box((x,y,z+.287),(.103,.104,.647),'154552',.015,mode=WOOD)
                box((x,y,z+.616),(.131,.131,.054),brass,.012,mode=METAL)
                if abs(j)==5:
                    box((x,y,z+.751),(.156,.156,.213),'ffd887',.029,mode=EMIT)
                    for a in (-1,1):
                        for u in (-1,1):cyl((x+a*.081,y+u*.081,z+.751),.012,.22,'22474e',k=8)
                    cyl((x,y,z+.902),.205,.101,'1c5258',WOOD,4,45,.073)
                    ball((x,y,z+.98),.049,brass,METAL,k=12)
            for z,r,c in [(.141,.028,'267d72'),(.472,.018,brass),(.557,.047,'2a8178')]:
                path([(x,y,height(x)+z) for x in np.linspace(-2.833,2.833,21)],r,c,WOOD,10,2)
            with group((0,y+s*.038,height(0)-.269),0 if s<0 else 180):
                disc(O,.226,.169,'134451',k=24)
                hoop((0,-.094,0),.167,.024,brass,METAL,k=24)
                for i in range(5):
                    with group((0,-.121,0),(0,72*i,0)):
                        ball((0,0,.081),(.04,.018,.074),'ffcd75',METAL,k=12)
                disc((0,-.143,0),.041,.031,red,k=14)
    point('Spray walk',(0,4.881,2.126))

def loading_deck():
    # The workshop and its new east entrance share a flush loading wharf.
    # Keep the lower landing on the left for the angler.
    with joint('Millwrights’ wharf'):
        for i in range(25):
            x=9.022+(i+.5)*.253
            y=-4.614-.271*(1-math.cos(i*pi/24))
            b=-6.216-.11*sin(pi*i/24)
            box((x,(b-3.281)/2,.952),(.244,-3.281-b,.183),pick([oak,'ae7047','c4804c','c48653','c88756']),.016,mode=WOOD)
            for u in [-.076,.076]:cyl((x+u,b+.144,1.045),.014,.009,'714230',METAL,9)
        for y in [-6.107,-4.649,-3.762]:
            box((12.174,y,.738),(6.348,.215,.261),umber,.024,mode=WOOD)
            for j in range(5):
                x=9.161+1.492*j
                cyl((x,y,.191),.117,.977,umber,WOOD,k=12)
                cyl((x,y,.505),.142,.069,brass,METAL,k=12)
        for x in [9.119,11.937,13.228,15.22]:
            with group((x,-6.153,.928)):
                cyl(O,.103,.674,umber,WOOD)
                cyl((0,0,.331),.114,.038,maple,WOOD)
                for k in (-1,0,1):hoop((0,0,.206+.039*k),.111,.025,peach,turn=(90,0,0),k=12)
        for i in range(4):
            box((8.57+.13*i,-4.531,.527+i*.135),(.229,1.236,.162),maple,.017,mode=WOOD)
        for s in [-1,1]:
            beam((8.397,-4.538+.584*s,.432),(9.11,-4.538+.584*s,.969),.123,.097,umber,WOOD)

def pearl(x,y,yaw):
    # Compass inlays and small lozenges instead of a painted road stripe.
    with group((x,y,1.057),yaw):
        cyl(O,.422,.022,'82614e',STONE,32)
        cyl((0,0,.013),.389,.012,'be875c',STONE,32)
        cyl((0,0,.02),.34,.011,'996747',STONE,32)
        for i in range(8):
            with group(O,i*45):
                u=.303 if i%2==0 else .218
                geom([(-.071,.067,.032),(.071,.067,.032),(0,u,.032)],[(0,1,2)],'f5cd7a',METAL)
        cyl((0,0,.034),.093,.011,'205f62',METAL,k=20)
        ball((0,0,.043),(.061,.061,.019),'fff0c1',k=12)

def pathside():
    with joint('Bridgehead paving'):
        for s in (-1,1):
            pearl(s*5.996,1.397,s*8)
            pearl(s*6.417,3.931,s*11)
            for j in range(11):
                x=7.233+j*.526;y=4.052+.049*sin(j*.553)
                for k in (-1,1):
                    with group((x*s,y+k*.668,1.056)):
                        box(O,(.482,.105,.031),pick(['b98b5e','b78660','d19f71']),.013,mode=STONE)
                        if not j%3:box((0,0,.017),(.068,.068,.007),'f1c98b',.002,45,METAL)
        for k in (-1,1):
            for j in range(13):
                box((14.209+k*.753,-2.411+j*.416,1.052),(.119,.386,.026),'b68256',.012,mode=STONE)
        for x,y,yaw in [(4.33,3.841,-9),(-4.33,3.841,7),(13.992,3.74,17)]:
            with group((x,y,1.068),yaw):
                for j in [-1,0,1]:box((.178*j,0,.007),(.101,.102,.021),'e9c391',.014,45,METAL)
    point('Clockmaker’s lane',(-7.852,3.849,1.89))

def lanes():
    state=random.getstate()
    random.seed(17036)
    falls_walk()
    pathside()
    loading_deck()
    random.setstate(state)
