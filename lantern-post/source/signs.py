"""Hanging signs for the money changers and the tea-room arcade."""
from shops import *

def finial(x,z,depth=.187):
    for d in [-1,1]:
        disc((x*d,-depth,z),.023,.018,brass,METAL,12)

def roof_sign(p,angle,offset,style):
    name=['Bitcoin','Solana','Vue.js','PyTorch'][style]
    with group(p,angle):
        # Two fasteners, a forged hook and a shallow diagonal brace into the beam.
        with group((offset,-.045,4.163),tag=name):
            box(O,(.151,.134,.388),umber,.022,mode=WOOD)
            for z in [-.144,.144]:disc((0,-.069,z),.027,.025,gold,METAL)
            rod((0,0,0),(0,-.928,0),.036,iron,METAL,k=12)
            path([(0,-.046,-.151),(0,-.329,-.084),(0,-.491,0)],.024,brass,METAL,smooth=5)
            ball((0,-.928,0),.069,brass,METAL)
        with joint(name+' • arcade sign',(offset,-.833,4.156),anim=['sway',3.52+style*.425,.857*style,.048],tag=name):
            rod((-.322,0,0),(.322,0,0),.03,iron,METAL,k=12)
            for s in (-1,1):
                hoop((.224*s,0,-.095),.048,.015,brass,METAL,ratio=2.5,k=18)
                ball((.322*s,0,0),.043,gold,METAL,k=12)
            with group((0,0,-.552)):
                if style==0:
                    disc(O,.438,.135,'d88b26',METAL,72)
                    for j in range(54):
                        with group(O,(0,j*360/54,0)):
                            box((0,0,.439),(.024,.126,.014),'ffe790',.006,mode=METAL)
                    hoop((0,-.067,0),.396,.036,'ffd576',METAL,k=60)
                    disc((0,-.077,0),.374,.024,'fffbe4',INK,64)
                    logo('Bitcoin',(0,-.092,0),.724,'fa8d11')
                elif style==1:
                    box(O,(.854,.143,.81),brass,.066,mode=METAL)
                    box((0,-.04,0),(.795,.143,.749),'182136',.053)
                    for z in (-.305,.305):finial(.329,z,.116)
                    v,f=paths('Solana')
                    t=np.clip(.5-vec(v)[:,2]-.197*vec(v)[:,0],0,1)
                    hue=np.stack([np.interp(t,[0,.48,1],rgb) for rgb in [(11,42,158),(255,181,74),(177,226,253)]],axis=1)
                    logo('Solana',(0,-.121,0),.676,hue)
                elif style==2:
                    box(O,(.764,.097,.801),'245451',.044,mode=WOOD)
                    box((0,-.051,0),(.707,.033,.747),'2c3d50',.016)
                    for z in (-.343,.343):box((0,-.068,z),(.701,.035,.033),brass,.009)
                    logo('Vue.js',(0,-.079,0),.581,'64e4a7')
                else:
                    disc(O,.446,.135,'a3532c',WOOD,56)
                    hoop((0,-.063,0),.413,.027,'ffc874',METAL,k=50)
                    disc((0,-.066,0),.398,.058,'24364e',CLOTH,56)
                    logo('PyTorch',(0,-.099,0),.654,'ff6039')
                    for k in (-1,1):
                        for j in (0,1):
                            hoop((.271*k,-.107,-.173+.311*j),.021,.006,brass,METAL,k=14)
                    finial(.362,.002,.099)

def shop_signs():
    with group((-9.836,-.153,1.041),11):
        for j in range(2):roof_sign((0,-1.9285,0),0,(2*j-1)*2.412,j)
    with group((9.822,.685,1.048),-17):
        for j in range(2):roof_sign((0,-1.957,0),0,(2*j-1)*2.121,2+j)
