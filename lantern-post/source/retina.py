"""27-inch Intel Retina 5K workstation and a hand-drawn view of the canal.

Dimensions inside imac() are millimetres. Each layer of the screen is a
painted Blender mesh or editable curve. No image or browser overlay is needed.
"""
from shops import (
    ALLOY, INK, RGB, O, box, cos, cyl, disc, geom, gp, grid, group, joint,
    path, pi, pigment, pin, prism, rod, sin,
)

MAC = 'iMac Retina 5K (27-inch, Intel)'
SILVER = 'd4d9df'
BEZEL = '111622'
WHITE = 'fff8dc'


def casing(depths, colour, finish):
    # Cross-sections of the rolled edge, then the convex aluminium back.
    rows=[]
    for y,w,h,r in depths:
        ring=[]
        for side,(u,v) in enumerate([(1,1),(1,-1),(-1,-1),(-1,1)]):
            for step in range(7):
                a = pi/2 * (1-side-step/6)
                ring.append((u*(w*.5-r)+r*cos(a),y,v*(h*.5-r)+r*sin(a)))
        rows.append(ring)
    grid(rows,colour,finish,close=True,cap=True)


def orchard():
    # A bitten fruit and the separate leaf, cut into the aluminium chin.
    def outline(name,segments):
        pts=[]
        for a,b,c,d in segments:
            for i in range(6):
                t=i/6
                u=1-t
                pts.append([u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j] for j in (0,1)])
        pin(name,gp.orient_polygons(gp.Polygon(pts)),BEZEL)
    outline('Apple',[
        ((0,8),(-8,12),(-15,7),(-15,-2)),
        ((-15,-2),(-15,-8),(-9,-18),(-5,-17)),
        ((-5,-17),(1,-14),(2,-16),(5,-17)),
        ((5,-17),(9,-18),(13,-11),(15,-7)),
        ((15,-7),(10,-5),(8,1),(13,6)),
        ((13,6),(11,9),(6,11),(0,8)),
    ])
    outline('Apple leaf',[
        ((0,10),(-.1,14),(3,18),(8,18.7)),
        ((8,18.7),(8,14),(4,10),(0,10)),
    ])


def postcard():
    """The red bridge at sunset, echoed on the camera proof and the open book."""
    # The big work surface is a soft painted gradient. The edges behind the
    # menu bar and dock go right out to the 16:9 active area.
    bands=[(-168,'116489'),(-86,'32b4cc'),(-61,'fff3aa'),(42,'ff9657'),
           (105,'ef5d63'),(168,'83549a')]
    geom([(x,0,z) for z,c in bands for x in (-298,298)],
         [(j,j+1,j+3,j+2) for j in range(0,10,2)],
         [pigment(c) for z,c in bands for _ in range(2)],RGB,flat=True)
    disc((55,-.9,38),80,1,'ffdc73',RGB,56)
    disc((55,-1.7,38),67,1,'fff5a1',RGB,52)
    for x,z,w in [(-201,104,92),(-122,86,52),(135,115,98),(98,42,78),(-5,119,23)]:
        box((x,-2.6,z),(w,1.2,3.8),'ffc89e',mode=RGB)
    far=[(-298,-70),(-298,52),(-239,21),(-198,57),(-171,35),(-115,77),
         (-63,19),(-27,37),(64,-16),(121,21),(147,1),(226,70),(298,13),(298,-70)]
    prism(far,-3.6,1,'9a4a72',RGB)
    prism([(-142,56),(-115,77),(-91,50),(-115,62),(-121,56),(-124,62)],-4.4,.5,WHITE,RGB)
    near=[(-298,-70),(-298,79),(-238,33),(-184,-8),(-152,12),(-49,-46),
          (89,-47),(172,12),(216,-5),(298,77),(298,-70)]
    prism(near,-5.2,.9,'39316a',RGB)
    for i in range(8):
        box((51+7*cos(i*2),-5.2,-76-10*i),(51-3*i,1.3,3.5),'ffdb8a',mode=RGB)
    for side in (-1,1):
        prism([(298*side,-119),(138*side,-76),(205*side,-50),(298*side,4)],-6.2,1,'102b4f',RGB)
        for j in range(7):
            x=side*(155+21*j)
            z=-66+j*6
            h=(54,63,93,67,116,129,124)[j]
            prism([(x-19,z),(x+19,z),(x,z+h)],-7.3,.8,'123956',RGB)
    def bridge(x):
        return -18-44*(x/162)**2
    for h,w,c in [(0,9,'8f2834'),(5,5,'ff513b'),(26,3,'ff9449')]:
        path([(x,-9,bridge(x)+h) for x in range(-162,163,27)],w,c,RGB,k=5,smooth=2)
    for x in range(-150,151,25):
        rod((x,-9,bridge(x)),(x,-9,bridge(x)+27),2.1,'f85c37',RGB,6)
        if x%50==0:
            rod((x,-9,bridge(x)+26),(x,-9,bridge(x)+42),1.8,'a02a43',RGB,6)
            disc((x,-9,bridge(x)+43),5.2,2,WHITE,RGB,12)
    for x in (-118,-78,78,118):
        rod((x,-9,-80),(x,-9,bridge(x)),5,'842a43',RGB,6)
    # Cream folded dispatch and its shadow.
    prism([(-147,55),(-78,82),(-98,39),(-116,53),(-129,43),(-126,54)],-10,1,WHITE,RGB)
    prism([(-126,54),(-85,77),(-116,53),(-129,43)],-10.9,.6,'d76e4d',RGB)
    for i in range(5):
        x=-156-14*i
        z=45-i*4
        rod((x,-10,z),(x-7,-10,z-2),1.9,WHITE,RGB,6)
    # Translucent-looking shelf and menu silhouettes keep the print legible.
    box((0,-12,161),(596,1,14),'573862',mode=INK)
    for i,w in enumerate([11,24,18,19,21,24,14]):
        box((-283+i*30,-13,161),(w,1,4),WHITE,mode=INK)
    for j in range(4):
        disc((282-13*j,-13,161),3.2,1,WHITE,INK,10)
    box((0,-12,-146),(309,1,34),'284565',mode=INK)
    for j,c in enumerate(('58d3fb','f3b363','67e0ab','fa6b73','f4efde','70acf6',
                          'ffdb61','ff8066','b68bfa','ff586b','75ceb3','fff1e8')):
        x=(j-5.5)*25
        disc((x,-13,-146),9,1,c,RGB,12)
        if j%3:
            box((x,-14,-146),(10,1,4),WHITE,mode=RGB)
        else:
            disc((x,-14,-146),4.5,1,'394372',RGB,10)


def imac():
    with joint('Atelier • 27-inch Intel iMac',(0,.249,0),tag=MAC):
        with group(O,scale=.00216):
            # The folded foot, hinge and cable guide.
            box((0,25,4),(183,201,8),SILVER,3,mode=ALLOY)
            grid([[(x*w,y+v,z) for x,v in [(-1,-6),(1,-6),(1,6),(-1,6)]]
                  for z,y,w in [(4,118,91),(13,122,90),(26,119,89),
                                (111,96,76),(198,81,65),(245,79,63)]],
                 'bcc5cf',ALLOY,close=True,cap=True)
            rod((-61,80,239),(61,80,239),15,SILVER,ALLOY,24)
            disc((0,90,171),24,20,'7d8595',ALLOY,32)
            path([(0,67,172),(0,106,172),(0,152,151),(6,180,33),
                  (25,184,6),(96,193,4),(147,204,4),(161,226,-20),
                  (142,244,-118),(122,229,-170)],4.2,'f3eee5',smooth=4)
            with group((0,0,294),(-6,0,0)):
                casing([(0,648,441,18),(2,650,444,19),(8,650,444,19),
                        (16,632,426,23),(36,544,348,41),(59,365,242,72),
                        (73,186,131,43),(74,164,113,39)],SILVER,ALLOY)
                with group((0,-1.1,28)):
                    casing([(-1,646,385,16),(1.8,647,386,16)],BEZEL,INK)
                    disc((0,-2.1,180),3,1.8,'34425c',ALLOY,16)
                    disc((0,-3.1,180),1.4,.4,'65879b',INK,12)
                    with group((0,-2.8,0)):
                        postcard()
                with group((0,-1,-193),scale=1.08):
                    orchard()
                # Vents across the high crown, rear USB-A / Thunderbolt bank.
                for j in range(15):
                    box(((j-7)*7,26,185),(3,16,8),'667582',mode=ALLOY)
                for j in range(6):
                    box((122+21*j,31,-158),(15 if j<4 else 10,15,6),BEZEL,1.3,mode=ALLOY)


def keyboard():
    with joint('Atelier • low profile keyboard',(-.054,-.357,.016),tag=MAC):
        box(O,(.706,.281,.032),SILVER,.012,mode=ALLOY)
        for j in range(6):
            widths=[1]*15
            if j==0: widths=[1.25,1,1,1.25,5.5,1.25,1.25,1.25,1.25]
            if j==1: widths=[2]+[1]*11+[2]
            if j==2: widths=[1.75]+[1]*11+[2.25]
            if j==3: widths=[1.5]+[1]*12+[1.5]
            if j==4: widths=[1]*13+[2]
            x=-7.5
            for width in widths:
                # Four edge cuts preserve the light line between ivory keys.
                box(((x+.5*width)*.046,-.112+j*.045,.021),
                    (width*.046-.004,.041,.014),'fffcf2',.0025)
                x+=width
