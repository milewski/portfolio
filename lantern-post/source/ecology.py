from market import *
from boats import wayfinder
from valley import shrub,tree,pine,rock,grass,willow,autumn
def ducks():
    # Nested leaders and trailing ducklings, paddling across the inside bend.
    for i in range(4):
        with joint('Mallard' if i==0 else 'Duckling',anim=['duck',i]):
            scale=1.14 if i==0 else .691
            tan='f5edd3' if i==0 else 'ffcd52';green='286c5a' if i==0 else 'ffdb67'
            with group(O,0,scale):
                ball((0,0,.137),(.368,.221,.226),tan,k=16)
                for s in [-1,1]:
                    ball((-.059,.17*s,.174),(.222,.069,.121),'976045' if i==0 else 'f9a12f',r=(0,18,0))
                rod((-.223,0,.171),(-.39,0,.347),.117,tan,k=8,end=.018)

                with joint('Look for crumbs',(.211,0,.299),anim=['peck',i]):
                    ball((.067,0,.12),.164,green,k=14)
                    ball((.203,0,.083),(.133,.096,.046),'f98d27')
                    for s in [-1,1]:ball((.118,.143*s,.133),.028,ink,k=8)
                for s in [-1,1]:
                    path([(.196,.19*s,.028,.13),(-.063,.282*s,.033),(-.409,.301*s,.03),(-.683,.399*s,.027,.162)],.019,'adf2df',WAKE,smooth=3)
def language_courier():
    from duo import messenger
    messenger()
    # Preserve the nine draws that seeded the old flock. Without this
    # offset the petal animation and the opposite bank would be reshuffled.
    for _ in range(9):rand()

def wings():
    for j,(x,y,z) in enumerate([(-4.186,.692,2.42),(6.971,-2.899,3.041),(-11.281,-5.711,2.66),(-2.43,-5.51,.871),(4.315,-6.447,.751),(12.471,-4.401,2.899),(-3.251,4.367,4.402)]):
        with joint('Peacock butterfly',(x,y,z),anim=['flutter',j]):
            ball(O,(.039,.134,.043),ink,k=8)
            for s in [-1,1]:
                with joint('Wing',(0,0,0),anim=['butterfly',j,s]):
                    for k in [-1,1]:
                        ball((s*.124,k*.079,0),(.138,.081,.029),ink,r=18*s*k,k=10)
                        ball((s*.114,k*.077,.012),(.116,.069,.028),['ffb41b','5ae7e6','f69439'][j%3],r=18*s*k,k=10)
def koi():
    for i in range(4):
        with joint('Leaping koi',anim=['koi',i]):
            with group(O,(0,90,0),.723):fish(O)
        for j in range(7):
            with joint('Spindrift',anim=['spray',i,j]):
                ball(O,(.043,.054,.126),'cff7e1',FOAM,k=8)
def rim():
    # A deep ravine with smaller ledges behind the crown of the falls.
    for s in [-1,1]:
        for j in range(21):
            x=s*(2.496+rng(-.219,.762))+.577
            y=9.057+rng(-1.196,1.39)
            z=rng(1.138,4.336)
            rock((x,y,z),(.682,.691,.811),pick(['536673','557072','636444','7c785a']))
            if j%3!=0:shrub((x,y-.305,z+.29),rng(.377,.735),pick([spring,willow]),.427)
        for k in range(13):
            x=s*rng(3.179,3.614);y=rng(2.39,6.773)
            grass((x,y if abs(y-4.881)>1.118 else 6.887+.067*k,1.048),rng(.211,.466),k%2)
        for j in range(14):
            x=s*rng(4.17,13.807);y=-4.13+.17*(13-abs(x))
            if abs(x)<5.4:y+=.741
            # The former sorting-room threshold is now the lift path.
            # Keep its flowers along the outside wall of the arch.
            if x< -12.11:x,y=-15.38,y+.11
            if rand()<.62:
                for k in range(3):grass((x+rng(-.14,.14),y+rng(-.253,.31),.643 if x>9.07 or -7<x<-4.7 else 1.051),rng(.156,.403),k==0)
    for j in range(7):
        x=-3.71+j*1.318
        rock((x,11.579,3.826),(1.587,.929,.61),pick(['566456','475a56']))
        shrub((x,11.41,4.132),rng(.531,.974),spring,.761)
def details():
    from signs import shop_signs
    shop_signs()
    wayfinder((-3.723,6.235,3.318),13,'Node.js','2c6c3e')
    wayfinder((3.762,6.437,3.222),-21,'Linux',slate)
    # A code rack under the tea room window, with ticking indicator lights.
    with group((12.629,-2.184,1.046),-14,tag='ComfyUI'):
        box((0,0,.891),(1.114,.632,1.702),umber,.071)
        box((0,-.326,1.119),(.994,.068,.947),ink,.034)
        logo('ComfyUI',(0,-.366,1.432),.791,paper)
        for j in range(3):
            x=(j-1)*.299;z=.911+.163*(j%2)
            box((x,-.361,z),(.213,.064,.281),[red,ocean,moss][j],.027)
            disc((x,-.412,z),.042,.022,lemon,EMIT,k=10)
            if j!=2:path([(x,-.419,z),(x+.126,-.476,z),(x+.129,-.449,1.144),(x+.282,-.424,1.176)],.012,brass,smooth=3)
        box((0,-.33,.319),(.951,.049,.329),paint)
        for j in range(3):disc((-.32+.295*j,-.373,.343),.067,.091,brass)
    # Weather-vane spinning on the second roof.
    with joint('Rooftop aerial',(10.017,.987,7.024),tag='Arduino'):
        cyl(O,.041,2.301,brass)
        with joint('Weather vane',(0,0,.898),anim=['vane']):
            rod((-.647,0,0),(.723,0,0),.044,brass,METAL)
            prism([(-.863,-.129),(-.482,0),(-.872,.217)],0,.048,carmine)
            prism([(.508,-.177),(.821,0),(.512,.171)],0,.048,brass)
            disc((0,0,.066),.267,.071,ocean)
            logo('Arduino',(0,-.043,.062),.437,paper)
        ball((0,0,1.25),.072,brass,METAL)
    # Coils, wharf bollards, wax pots and drying maps.
    for x,y in [(-4.912,-5.109),(-9.923,-5.907),(6.231,-5.322),(7.861,-4.058)]:
        for i in range(3):hoop((x,y,.614+i*.062),.29-i*.043,.031,peach,turn=(90,0,9),ratio=.717,k=20)
        path([(x+.234,y,.614),(x+.347,y-.059,.59),(x+.352,y+.312,.574),(x+.556,y+.34,.574)],.029,maple,smooth=3)
def petaltree():
    # A flowering bank softens the transition from the waterfall to the hillside.
    for i in range(21):
        x=rng(-3.1,3.091);y=rng(-4.663,-.02)
        v=pick([.051,.078,.111])
        with joint('Petal current',(x,y,.037),anim=['petal',i]):
            ball(O,(v,v*.62,.012),pick(['ffd093','ffc07a','ffeeaa']),LEAF,r=27*i,k=6)
    # Torn leaves and blossom drift out of the canopies before the current
    # catches them. The gust rate varies separately for each tree.
    for i in range(32):
        k=i%4
        x,y,z,col=[(-13.16,.193,6.381,'ffb6a5'),(12.962,1.01,6.337,'f6c546'),(-12.89,-9.163,4.227,'ff9a42'),(12.344,-8.899,4.714,'ffba44')][k]
        with joint('Autumn gust',(x+rng(-.394,.446),y+rng(-.651,.621),z+rng(-.189,.224)),anim=['drift',rand(),i%5+5,1 if x<0 else -1,z-(1.35 if k<2 else .542)]):
            geom([(-.117,0,0),(-.056,-.064,.026),(.031,-.052,.022),(.101,0,-.011),(.042,.058,.007),(-.055,.064,.029),(0,0,.062)],[(j,(j+1)%6,6) for j in range(6)],col,LEAF)
def mailplane():
    with joint('Folded dispatch',anim=['airmail'],tag='GitHub Actions'):
        for side in [-1,1]:
            geom([(.728,0,0),(-.449,side*.546,.052),(-.244,side*.063,0),(-.409,0,-.264)],[(0,1,2),(0,2,3)],'fff3c7',INK)
            rod((-.438,side*.546,.052),(-.237,side*.065,0),.021,red,k=6)
            rod((-.28,side*.496,.045),(-.135,side*.075,0),.017,'376894',k=5)
        rod((-.249,0,.021),(.727,0,0),.017,'dfaa5b',k=6)
def life():
    rim();details();mailplane()
    ducks();language_courier();wings();koi();petaltree()
