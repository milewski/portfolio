"""The bridge post. Saddle mail, a queue on wheels and the Composer express."""
from mascots import *

def logo_cast(name,depth,color,side):
    # Preserve both negative spaces and the original winding of the vector outlines.
    v,f=paths(name)
    for i in [-1,1]:
        geom([(x,i*depth/2,z) for x,_,z in v],np.asarray(f)[:,::-i],color,0)
    for loop in marks[name]['loops']:
        pts=[p for i,p in enumerate(loop) if i==0 or p!=loop[i-1]]
        if pts[0]==pts[-1]:pts.pop()
        for j,(x,z) in enumerate(pts):
            u,h=pts[(j+1)%len(pts)]
            geom([(x,-depth/2,z),(u,-depth/2,h),(u,depth/2,h),(x,depth/2,z)],[(0,1,2),(2,3,0)],side)

def rabbitmq():
    from wagon import wagon
    wagon(logo_cast)

from saddle import ollama

def elephpant():
    from elephant import elephant
    elephant(conductor)

def conductor():
    tux='212235';rim='383853';skin='ffba83';chest='723720';hair='653023';lock='9d572e'
    with joint('Composer • allegro',O,anim=['rider',2.94],tag='Composer'):
        for i in [-1,1]:
            path([(.048*i,0,.062),(.253*i,-.089,.078),(.389*i,-.139,-.036),(.414*i,-.177,-.206)],.077,tux,smooth=4,k=12)
            ball((.419*i,-.199,-.239),(.069,.123,.055),'302330',k=12)
            blade([(.079*i,.11,.321,.035,.023),(.113*i,.19,.161,.106,.041),(.144*i,.307,.047,.103,.046),(.116*i,.513,-.024,.009,.011)],tux,(0,0,1))
        profile(O,[(.031,.093,.085),(.081,.172,.142),(.221,.147,.129),(.402,.222,.161),(.446,.201,.15),(.497,.097,.071)],tux,k=22)
        prism([(-.122,.462),(0,.101),(.122,.462)],-.151,.031,white)
        for i in [-1,1]:
            prism([(.197*i,.349),(.086*i,.473),(.036*i,.18)],-.184,.035,rim)
            ball((.077*i,-.19,.419),(.076,.045,.058),red,r=(0,-12*i,0),k=14)
        ball((0,-.213,.42),.036,'8c2124')
        for z in [.22,.291,.36]:ball((0,-.178,z),.013,ink,k=8)
        with joint('Composer • count in',(0,-.017,.703),anim=['jumbo','maestro']):
            ball(O,(.263,.229,.261),skin,k=26)
            ball((.0,.081,.074),(.278,.241,.276),hair,k=22)
            ball((.001,-.246,-.044),(.041,.042,.043),skin,k=14)
            for i in [-1,1]:
                ball((.238*i,-.013,-.025),(.068,.062,.074),skin)
                ball((.167*i,-.184,-.071),(.046,.021,.023),'f08b68',r=34*i)
                with group((i*.117,-.204,-.007),25*i):
                    path([(-.064,-.012,.008,.398),(-.025,-.023,-.017),(.019,-.023,-.017),(.062,-.014,.006,.411)],.012,'402229',smooth=3)
                    path([(-.064*i,.003,.044),(.013*i,-.022,.077),(.068*i,.004,.092,.16)],.017,hair,smooth=3)
                for k in range(4):
                    a=.141*k
                    path([(.161*i,-.013,.189-a*.413),(.271*i,-.064,.213-a*.476),(.346*i,-.051,.259-a*.569,.745),(.397*i,-.004,.307-a*.604,.041)],.081-.007*k,hair if (i+k)%2 else lock,smooth=4,k=10)
            path([(-.053,-.208,-.125),(0,-.219,-.118),(.053,-.208,-.125,.281)],.008,'8b3722',smooth=3)
            for j in range(4):
                u=.032*j
                path([(.13-u,.005,.144),(.112-u*.46,-.129,.287-u),(-.059-u,-.182,.256-u*.827),(-.225-u,-.112,.182-u*.587,.706),(-.337,-.107,.19-u*.337,.039)],.079,hair if j%2==0 else lock,smooth=4,k=10)
        for s in [-1,1]:
            with joint('Composer • cue',(.171*s,0,.389),anim=['jumbo','conduct',s]):
                path([(0,0,0),(.107*s,-.082,-.043),(.177*s,-.192,.034)],.06,tux,k=10,smooth=3)
                rod((.153*s,-.157,.011),(.191*s,-.221,.06),.066,white,k=10)
                ball((.209*s,-.242,.082),(.055,.063,.069),skin,k=14)
                if s<0:
                    rod((-.205,-.192,.041),(-.254,-.356,.161),.019,oak,k=8)
                    rod((-.254,-.356,.161),(-.416,-.655,.472),.014,ivory,k=8,end=.006)
                else:
                    for u in range(3):rod((.201,-.281,.059+u*.024),(.239,-.353,.067+u*.035),.016,skin,k=7)
