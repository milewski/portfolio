"""ZSA Moonlander Mark I and the workstation at the parcel desk.

Dimensions here are measured in key pitches from ZSA's print-at-home drawing.
The bottom edge of the model is the seat side. The model faces the typist.
"""
from mascots import *

PITCH=58.24
NAME='ZSA Moonlander'
shell='c9cfd9';rim='99aabd';cap='d4dbe4';legend='344159';switch='819ec5'
lightmap=['7ddfeb','72d7ef','82b8f6','aa9df2','d997dc','f7b093','f4c471']

def molding(points,z,h,tone,side,bevel=.04):
    """A raised outline, rolled at the rim. Accept an asymmetric palm or thumb lobe."""
    poly=gp.Polygon(points)
    if bevel:poly=poly.buffer(-bevel,quad_segs=4).buffer(bevel,quad_segs=4)
    poly=gp.orient_polygons(poly)
    pts=vec(poly.exterior.coords[:-1])
    grid([[(x,y,z+q) for x,y in pts] for q in (0,h)],side,PBT,True,cap=True)
    if side!=tone:
        pts=vec(poly.buffer(-.012).exterior.coords[:-1])
        geom([(x,y,z+h+.002) for x,y in pts],[tuple(range(len(pts)))],tone,PBT,flat=True)

def key(w,letter='',tint0=cap):
    # A switch, tapered skirt, rounded shoulders, and a slightly dished key surface.
    box((0,0,.477),(.61,.621,.212),switch,.051)
    ring=[]
    for k in range(4):
        for j in range(4):
            a=(k+j/3)*pi/2
            ring.append((cos(a),sin(a),1 if k in (0,3) else -1,1 if k<2 else -1))
    surfaces=[]
    for z,dx,dy,b in [(.516,.002,.459,.046),(.562,.0,.462,.06),(.794,.066,.375,.076),(.842,.101,.349,.079),(.864,.129,.328,.081),(.842,.278,.122,.046),(.838,w/2-.025,.024,.011)]:
        surfaces.append([(sgx*(w*.5-dx-b)+a*b,sgy*(dy-b)+c*b,z) for a,c,sgx,sgy in ring])
    grid(surfaces,tint0,PBT,True,cap=True)
    if letter=='_':box((0,.079,.859),(.441,.054,.013),legend,.005)
    elif letter:
        size=.165 if letter in 'I1.,/' else .251
        logo(letter,(0,.048,.866),size,legend,(-90,0,0),tag=NAME)

def half(s):
    def xy(a,b):return s*(a+13)/PITCH,(397-b)/PITCH
    def plaque(pts,z,h,tone,side,b=.077):
        molding([xy(*p) for p in pts],z,h,tone,side,b)
    chassis=[(105,106),(111,87),(123,76),(149,70),(519,70),(543,77),(555,91),(559,116),(559,443),(549,452),(295,452),(105,295)]
    plaque(chassis,.054,.316,shell,rim,.158)
    plaque(chassis,.355,.051,cap,shell,.163)
    # The Wing has an asymmetric inside edge and a pronounced palm flare.
    wing=[(273,452),(559,452),(555,532),(553,589),(541,689),(523,757),(501,789),(467,811),(431,821),(399,820),(367,810),(343,792),(323,765),(315,749),(306,657),(296,601),(278,526),(273,493)]
    plaque(wing,.012,.119,'e5e5e5','aeb5c0',.137)
    plaque(wing,.132,.053,'c7ced6','cad3da',.093)
    rod((*xy(343,448),.19),(*xy(486,448),.19),.077,rim,k=12)
    for x in [344,486]:cyl((*xy(x,448),.204),.071,.063,iron,k=12)
    # Tenting leg, the three small indicators, retaining slots and hinge pins.
    for a in [120,543]:
        box((*xy(a,121),.41),(.381,.184,.032),rim,.031)
        box((*xy(a,121),.434),(.245,.068,.023),slate,.016)
    box((*xy(391,99),.41),(.875,.198,.031),rim,.038)
    for i in range(3):
        cyl((*xy(372+18*i,99),.441),.048,.031,[turq,'3fbbe0','f2aa6f'][i],EMIT,k=10)
    rod((*xy(104,119),.226),(*xy(78,119),.236),.193,'aab5bf',METAL,k=14)
    rod((*xy(80,118),.251),(*xy(80,251),.104),.118,shell,k=12,end=.083)
    ball((*xy(80,255),.112),(.143,.146,.098),rim,k=12)
    for x,y in [(115,304),(251,423)]:
        box((*xy(x,y),.185),(.433,.436,.346),rim,.071,r=-39*s)
        rod((*xy(x-12,y-10),.167),(*xy(x+12,y+10),.167),.096,slate,k=12)
    # The actual stagger repeats down columns. Inner keys taper away in rows 4 and 5.
    letters=(['_67890_','_YUIOP_','_HJKL__','_NM,./_','_______'] if s>0 else
             ['_54321_','_TREWQ_','_GFDSA_','_BVCXZ_','_______'])
    active=[(1,2),(2,3),(2,1),(3,4)]
    locations=[None for _ in active]
    count=0
    for col in range(7):
        for row in range([3,4,5,5,5,5,5][col]):
            x,y=xy(157+col*58.25,[165.5,161,151.5,147,151.5,161,165.5][col]+58.27*row)
            box((x,y,.42),(.941,.944,.063),lightmap[col],.028,mode=EMIT)
            c=letters[row][col]
            if (row,col) in active:
                i=active.index((row,col))
                locations[i]=xyz((x,y,.855))
                with joint('Moonlander • '+c,(x,y,0),anim=['keystroke',s,i]):
                    key(.912,c)
            else:
                with group((x,y,0)):key(.912,c)
            count+=1
    thumb=[(87,321),(242,453),(238,489),(143,574),(111,577),(47,521),(47,494),(65,369)]
    plaque(thumb,.043,.321,shell,rim,.191)
    # The red Launch key is a four-sided wedge and a round contact pad.
    launch=[(80,375),(139,352),(165,378),(94,459),(66,438)]
    plaque(launch,.391,.245,'df4342','a42a33',.084)
    plaque(launch,.63,.106,'f35753','d74343',.095)
    cyl((*xy(108,396),.752),.381,.086,'ef5147',k=24)
    for i in range(3):
        with group((*xy(185-37.55*i,425+44.45*i),0),-40*s):
            box((0,0,.421),(1.437,.939,.069),'92c5fa',.036,mode=EMIT)
            key(1.423,'_')
    assert count+4==36 and None not in locations
    return locations

def moonlander():
    # Workbench local frame. Each half faces the sloth, its outer corner turned out.
    with joint('ZSA Moonlander',( .371,-.261,.739),180,tag=NAME):
        box(O,(1.619,1.054,.033),'253447',.016,mode=CLOTH)
        for i in [-1,1]:
            box((i*.786,0,.018),(.004,.972,.004),'986d52')
            box((0,i*.499,.018),(1.562,.004,.004),'986d52')
        with group((0,.061,.021),scale=.0732):
            home=[]
            for s in [-1,1]:
                with group(O,-5.75*s):
                    home.append(half(s))
            # A braided USB lead from the left half drops through a small
            # cable grommet, clear of the TRRS loop between the halves.
            cyl((-11.492,5.126,-.624),.398,.084,'8a775f',METAL,k=22)
            cyl((-11.492,5.126,-.581),.301,.061,ink,k=22)
            box((-8.217,4.983,.219),(.367,.528,.227),shell,.056,r=5.75,mode=PBT)
            for j in range(4):
                rod((-8.235-j*.015,5.197+j*.078,.216),(-8.25-j*.015,5.266+j*.078,.215-j*.003),.109,rim,k=12)
            path([(-8.275,5.471,.2),(-8.434,5.714,.172),(-8.934,5.911,.12),
                  (-9.873,6.001,.044),(-10.776,5.771,.038),(-11.274,5.51,-.037),
                  (-11.498,5.239,-.251),(-11.492,5.13,-.647)],.068,'dce1ea',PBT,k=10,smooth=5)
            # TRRS cable emerges from the top of each case and folds into a slack loop.
            for s in [-1,1]:
                rod((s*3.503,5.342,.187),(s*3.456,5.851,.197),.116,slate,k=12)
            path([(-3.47,5.784,.198),(-2.84,6.009,.145),(-1.25,5.587,.108),(.35,5.228,.101),(1.135,4.671,.089),(.437,4.093,.082),(-.733,4.125,.086),(-1.123,4.638,.103),(-.58,5.152,.278),(1.581,5.838,.128),(2.706,6.053,.123),(3.456,5.824,.201)],.056,'ccd3d7',PBT,smooth=5,k=10)
    # Transform the recorded key positions from the keyboard into desk space.
    # Move only the striking fingers, leaving the remaining caps in the chassis mesh.
    with group((.371,-.261,.739),180):
        keys=[[xyz(k) for k in route] for route in home]
    for s,route in zip((-1,1),keys):
        shoulder=(.401-.337*s,.758+.047*s,1.396)
        with joint('Unsloth • typing sleeve',shoulder,anim=['reach',s,route],tag='Unsloth'):
            rod((0,0,-.041),(0,0,1),.139,'12a78c',CLOTH,k=16,end=.1)
            ball((0,0,.183),(.14,.14,.253),'12a78c',CLOTH,k=14)
            cyl((0,0,.875),.121,.127,'157867',k=16)
        with joint('Unsloth • fingertips',anim=['pawKeys',s,route],tag='Unsloth'):
            ball((.003,.037,.088),(.103,.117,.086),'27232d',k=16)
            for j in range(3):
                path([((j-1)*.042,.014,.086),((j-1)*.042,-.038,.053),((j-1)*.037,-.041,.016,.131)],.019,'f8d7ac',k=8,smooth=4)
