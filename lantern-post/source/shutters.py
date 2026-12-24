"""Storm doors on the bridge-facing sides of the two original houses."""
from shops import *

def masonry(side,w,d,h,tone,shift):
    # A full-depth entrance, raised lintel and sheltered vestibule. Local -Y is
    # the towpath. Keep a continuous strip of masonry behind the front windows.
    with group((side*w/2,0,0),side*90):
        a,b=shift-1.25,shift+1.25
        start=2.564
        box((0,w/2,(h+start)/2),(d,w,h-start),tone,.039,mode=STONE)
        for lo,hi in [(-d/2,a),(b,d/2)]:
            box(((lo+hi)/2,w/2,start/2),(hi-lo,w,start+.017),tone,.019,mode=STONE)
        box((shift,(w+3.3)/2,start/2),(2.51,w-3.3,start+.024),tone,.015,mode=STONE)
        if side==1:
            from duo import street_stickers
            street_stickers()
        with group((shift,0,.017)):
            box((0,3.26,1.21),(2.492,.077,2.61),'2a2331')
            box((0,1.64,2.554),(2.518,3.218,.061),umber,mode=WOOD)
            for j in range(11):
                box((0,.138+.297*j,.017),(2.496,.291,.034),tint(oak,.945-.053*j),.006,mode=WOOD)
            for j in (-1,1):
                box((j*1.248,1.633,1.257),(.038,3.275,2.565),'483035',mode=WOOD)
                for z in [.179,1.168,2.303]:box((j*1.229,1.615,z),(.055,3.184,.118),paint,mode=WOOD)
                for y in (.661,1.943):
                    box((j*1.225,y,1.286),(.064,.108,2.57),oak,.01,mode=WOOD)
                with group((j*1.094,1.997,1.847)):
                    rod((0,0,.176),(0,0,.754),.023,brass)
                    lantern(O,.636,0,False)
            for i in range(8):
                box((0,3.203,.147+.314*i),(2.478,.043,.307),tint('503432',1-.042*i),.003,mode=WOOD)
            # Both portals have a distinct lintel crest facing the street.
            doors('West' if side==1 else 'East',side)

def sail(s,redside,bank):
    ironwork='324052'
    base='9c3930' if redside else '185369'
    face='c35336' if redside else '277884'
    edge='762f2c' if redside else '183948'
    # The leaves open inwards from broad knuckle hinges.
    with joint(bank+' • leaf '+str(s),(s*1.198,.059,0)):
        with group((-s*.596,0,0)):
            box((0,.001,1.282),(1.188,.117,2.434),base,.019,mode=WOOD)
            for i in range(6):
                box(((i-2.5)*.181,-.061,1.291),(.175,.054,2.322),tint(face,.959+.029*(i%3)),.008,mode=WOOD)
            for j in (-1,1):
                box((j*.538,-.105,1.283),(.107,.11,2.421),edge,.019,mode=WOOD)
            for z in (.17,1.344,2.39):
                box((0,-.096,z),(1.163,.106,.145),edge,.018,mode=WOOD)
                box((0,-.143,z+.048),(1.018,.024,.011),maple)
            beam((.462*s,-.103,.298),(-.42*s,-.103,.822),.093,.071,base)
            for z in (.334,2.289):
                box((.331*s,-.149,z),(.62,.052,.104),ironwork,.016,mode=METAL)
                for k in (0,1,2):disc(((.118+.197*k)*s,-.181,z),.024,.021,brass,METAL,k=12)
            # Bull's-eye windows. The inside safety shutters have eye slits.
            with group((-.075*s,-.1,1.846)):
                disc(O,.413,.106,edge,WOOD,40)
                disc((0,-.075,0),.349,.053,'ffc773',EMIT,46)
                hoop((0,-.104,0),.358,.046,brass,METAL,k=44)
                for j in range(8):
                    a=j*tau/8
                    disc((.361*cos(a),-.145,.361*sin(a)),.017,.023,ivory,k=10)
                for j in (-1,1):box((.227*j,-.122,0),(.041,.037,.498),umber,.008)
                with joint(bank+' • shade '+str(s),(0,.051,0)):
                    disc(O,.319,.015,'201d29',k=40)
                    for j in (-1,1):
                        ball((0,-.013,.244*j),(.202,.021,.062),base,k=16)
                    with joint(bank+' • lookout '+str(s),(0,-.037,-.021)):
                        for j in (-1,1):
                            ball((.089*j,0,0),(.069,.022,.083),'fff0c2',INK,k=18)
                            ball((.091*j,-.022,-.011),(.032,.017,.052),ink,k=16)
                            ball((.079*j,-.037,.011),.011,white,INK,k=8)
                            rod((.043*j,-.031,.11),(.168*j,-.029,.071),.017,oak,k=8)
            for j in (-1,1):
                box((j*.265,-.135,1.061),(.181,.126,.396),ironwork,.017)
                for k in (-1,1):disc((j*.265,-.207,1.061+.143*k),.024,.02,brass,METAL,k=10)
                # Receiver arches straddle the moving deadbolt.
                path([(j*.265,-.188,.977),(j*.265,-.296,.976),(j*.265,-.331,1.047),
                      (j*.265,-.296,1.135),(j*.265,-.189,1.139)],.037,'7d919c',METAL,k=9,smooth=4)
            if s>0:
                with joint(bank+' • deadbolt',(0,-.249,1.054)):
                    rod((-.567,0,0),(.572,0,0),.066,'dba342',METAL,18)
                    for x in (-.457,.48):rod((x,0,0),(x+.039,0,0),.084,'a76525',METAL,k=14)
                    disc((0,-.076,0),.103,.196,ironwork,METAL,k=18)
                    with joint(bank+' • padlock',(0,-.169,0)):
                        path([(-.103,0,-.249),(-.103,0,-.061),(-.068,0,.014),(0,0,.032),(.077,0,.018),
                              (.103,0,-.045),(.102,0,-.146)],.031,'c4c9c9',METAL,k=12,smooth=5)
                        with joint(bank+' • latch',(0,0,-.298),(0,9.969,0)):
                            box(O,(.393,.147,.319),brass,.044,mode=METAL)
                            box((0,-.063,0),(.341,.051,.25),gold,.023,mode=METAL)
                            disc((0,-.092,.036),.054,.013,ebony,k=20)
                            prism([(-.051,-.089),(.051,-.089),(.012,.017),(-.013,.017)],-.096,.013,ebony)
        for z in [.342,2.227]:
            cyl((s*.019,0,z),.067,.359,ironwork,METAL)
            for j in (-1,1):cyl((s*.019,0,z+.154*j),.076,.053,brass,METAL)

def doors(bank,side):
    with joint(bank+' • shelter'):
        for s in (-1,1):
            box((s*1.285,-.026,1.318),(.169,.217,2.629),umber,.029,mode=WOOD)
            box((s*1.267,-.154,1.327),(.058,.061,2.462),maple,.011,mode=WOOD)
            box((s*1.277,-.068,.191),(.223,.279,.335),slate,.024)
            sail(s,side==-1,bank)
        box((0,-.12,2.571),(2.888,.348,.196),umber,.028,mode=WOOD)
        box((0,-.226,2.611),(2.934,.207,.053),maple,.012,mode=WOOD)
        box((0,-.016,.026),(2.512,.357,.046),oak,.011,mode=WOOD)
        for i in range(8):
            x=(i-3.5)*.317
            box((x,-.171,.056),(.196,.035,.01),brass,.004)
        # A hooded semaphore changes from warm white to scarlet on lockdown.
        with group((0,-.306,2.538)):
            box(O,(.766,.23,.199),iron,.031)
            for x in (-.241,0,.241):
                disc((x,-.126,0),.078,.061,umber,k=16)
                disc((x,-.153,0),.058,.025,'ffdc84',EMIT,k=16)
            with joint(bank+' • alarm',(0,-.031,0)):
                for x in (-.241,0,.241):disc((x,0,0),.062,.029,'ff431a',EMIT,k=16)
