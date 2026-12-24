"""A little radio bench and a landing locker by the west end of the lane."""
from shops import *
case='184959'
trim='21b5a4'
cream='fff1c9'
mint='6ef9da'
silk='81d9bd'
steel='9eafb7'
wire='cf773e'
def base():
    # Shelf and anti-static work surface, with a gridded cutting area,
    # gauge ticks and a sunken shuttle for the next flight assembly.
    with joint('Ferris • lift tray',(0,-.773,0),anim=['postal','table']):
        box(O,(1.211,.988,.035),case,.015)
        box((0,0,.016),(1.181,.946,.018),'168483',.009)
        for j in range(11):
            p=(j-5)*.089
            box((p,0,.025),(.002,.881,.002),'459e90')
            box((0,p,.025),(1.121,.002,.002),'459e90')
        for s in [-1,1]:
            for j in range(16):
                v=.028 if j%4==0 else .015
                box(((j-7.5)*.061,.445*s,.026),(.004,v,.002),silk)
            for j in (-1,1):
                cyl((.571*s,.454*j,.025),.016,.005,brass,METAL,k=12)
                box((.571*s,.454*j,.028),(.019,.004,.002),ink)
            box((.542*s,0,.031),(.021,.901,.017),deepGreen,.006)
        for j in range(4):
            s=-1 if j<2 else 1
            with group((s*.479,.398*(1-2*(j%2)),.025),90*j):
                for v in range(2):
                    box((-.022*v,-.022*(1-v),.001),(.005+.041*v,.046-.041*v,.002),'e1f1b5')
    # The insulated stand opens to the left. Ferris can set the iron
    # down sideways and release it without reaching round the controls.
    with group((.793,-.71,.009)):
        box((.022,0,0),(.315,.515,.07),case,.015)
        box((.017,-.194,.111),(.288,.129,.188),case,.02)
        box((.017,-.26,.14),(.228,.016,.08),'12273a',.007)
        for j in range(5):
            box((-.067+.043*j,-.271,.116+.005*j),(.021,.009,.023+.01*j),
                [mint,mint,mint,gold,'f77138'][j],mode=EMIT)
        for s in (-1,1):
            x=.017+.083*s
            disc((x,-.271,.06),.029,.047,steel,METAL,k=16)
            disc((x,-.295,.06),.02,.004,case,k=16)
            box((x-.004,-.298,.07),(.004,.004,.016),cream,.001,r=(0,-19,0))
        for i in range(4):
            box((.038*i-.038,-.194,.205),(.016,.074,.006),ink,.002)
        box((.024,.117,.035),(.181,.167,.026),deepGreen,.013)
        box((.094,.121,.096),(.037,.059,.119),trim,.008)
        with group((0,.113,.057),(-4.813,2.349,-3.209)):
            for z in (.056,.122):
                rod((.043,0,z),(.091,0,z),.011,brass,METAL,k=12)
                path([(.046*cos(a),.046*sin(a),z) for a in np.linspace(-1.682,1.682,18)],
                     .011,brass,METAL,k=10)
            for s in (-1,1):
                rod((-.006,s*.046,.057),(-.006,s*.046,.122),.009,steel,METAL,k=10)
    with group((-.842,-.52,.032)):
        cyl(O,.123,.048,case,k=28)
        for j in range(7):hoop((0,0,.033+j*.014),.093,.01,steel,METAL,turn=(90,0,0),k=28)
        cyl((0,0,.131),.114,.019,case,k=32)
        cyl((0,0,.14),.063,.017,brass,k=24)
        cyl((0,0,.154),.033,.013,ink,k=24)
        path([(.062,.04,.142),(.158,.031,.158),(.191,-.032,.104),(.176,-.116,.098)],.005,steel,METAL,k=7,smooth=4)
    with group((-.862,-1.056,.039)):
        box(O,(.283,.383,.092),umber,.013,mode=WOOD)
        box((0,0,.041),(.247,.359,.021),case,.007)
        for j in range(3):
            y=.109*(j-1)
            box((0,y,.062),(.227,.013,.027),trim,.004)
            for s in [-1,1]:
                x=.057*s
                cyl((x,y+.034,.079),.026,.049,brass if j==0 else steel,METAL,k=6)
                cyl((x,y+.034,.106),.013,.007,ink,k=10)
deepGreen='11756e'

def iron_tip():
    # Origin is the contact point, not the centre of the handle.
    profile(O,[(0,.003),(.036,.013),(.128,.018),(.183,.028),(.22,.031)],steel,METAL,24)
    cyl((0,0,.119),.019,.046,'977761',METAL,18)
    cyl((0,0,.221),.052,.025,brass,METAL,26)
    profile(O,[(.226,.056),(.251,.046),(.381,.046),(.452,.04),(.468,.029)],case,k=24)
    for j in range(5):cyl((0,0,.259+.023*j),.048,.008,trim,k=20)
    cyl((0,0,.412),.044,.026,'ef7d2b',k=24)
    box((0,-.041,.418),(.016,.01,.017),mint,.003,mode=EMIT)
    profile(O,[(.458,.034),(.482,.033),(.495,.017)],ink,k=20)

def radio():
    with joint('Ferris • transmitter',anim=['postal','remote'],tag='Drone'):
        box(O,(.509,.249,.166),case,.067)
        box((0,-.031,.026),(.49,.242,.136),cream,.051)
        box((0,-.073,.021),(.249,.17,.141),deepGreen,.029)
        # A miniature map display and dual sticks. The grips are kept
        # clear of the moving stick axes and of both crab wrists.
        with group((0,-.145,.041),(19,0,0)):
            box(O,(.201,.034,.088),'16283e',.009)
            for x in range(4):
                box((x*.022-.073,-.018,-.018+x*.005),(.014,.005,.016+.011*x),mint,.002,mode=EMIT)
            disc((.062,-.017,.005),.017,.013,'ffbd32',EMIT,k=12)
        for s in (-1,1):
            with group((s*.226,-.046,-.03),(16,s*25,0)):
                box(O,(.104,.223,.153),deepGreen,.047)
                for j in range(3):
                    box((s*.044,-.096+j*.048,-.023),(.019,.025,.086),trim,.009)
            with group((s*.154,-.029,.096)):
                cyl(O,.059,.029,ink,k=22)
                hoop((0,0,.011),.05,.007,brass,turn=(90,0,0),k=20)
                with joint('Ferris • stick',(0,0,.015),anim=['postal','stick',s]):
                    cyl((0,0,.037),.011,.072,steel,METAL,k=12)
                    cyl((0,0,.069),.027,.025,'e97028',k=20)
        for s in (-1,1):
            with group((s*.091,.067,.091),(-13,s*21,0)):
                cyl((0,0,.053),.014,.122,ink,k=12)
                cyl((0,0,.111),.026,.015,gold,k=14)

def lens():
    # A folding brass loupe. Two open rims keep the face and board readable.
    with joint('Ferris • inspector',anim=['postal','lens'],tag='Ferris'):
        for u in [-1,1]:
            hoop((0,u*.017,0),.159,.014,brass,METAL,k=42)
        hoop((0,0,0),.169,.01,umber,METAL,k=44)
        path([(-.115,-.023,.021,.39),(-.093,-.023,.078),(-.049,-.023,.107,.48)],.011,'b3ffeb',EMIT,k=8,smooth=6)
        with group((-.142,0,.05),(0,0,0)):
            rod(O,(-.067,0,.013),.029,brass,k=18)
            rod((-.059,0,.012),(-.198,0,.021),.027,case,k=22)
            rod((-.174,0,.02),(-.204,0,.021),.031,brass,k=18)
    for i in range(2):
        with joint('Ferris • loupe support',anim=['postal','support',i]):
            cyl((0,0,.5),.014,1,steel,METAL,k=12)
            cyl((0,0,.572),.023,.407,case,k=14)
    for i in range(3):
        with joint('Ferris • loupe hinge',anim=['postal','hinge',i]):
            disc(O,.042,.048,brass,METAL,k=18)
            disc((0,-.026,0),.019,.013,ink,k=6)

def radio_lift():
    # Two side links carry the transmitter over the installed drone. The
    # pivot through the floating shoe stays level as the arms swing up.
    radius=math.hypot(.671,.066)
    for s in (-1,1):
        with group((s*.668,-.763,.122)):
            box((s*.017,0,-.076),(.086,.139,.132),case,.014)
            cyl(O,.069,.081,case,k=24,r=(0,90,0))
            cyl((s*.042,0,0),.043,.008,brass,METAL,k=20,r=(0,90,0))
            cyl((s*.048,0,0),.024,.009,ink,k=6,r=(0,90,0))
        with joint('Ferris • radio boom',(s*.598,-.763,.122),anim=['postal','boom'],tag='Drone'):
            box((0,-radius*.5,0),(.04,radius,.051),case,.011)
            box((0,-radius*.508,.026),(.018,.475,.005),trim,.002)
            for i in range(3):
                box((0,-.085-.023*i,.025),(.018,.011,.005),mint,.002,mode=EMIT)
            for y in [0,-radius]:
                cyl((0,y,0),.038,.047,deepGreen,k=22,r=(0,90,0))
                cyl((-s*.025,y,0),.023,.009,brass,METAL,k=18,r=(0,90,0))
                cyl((0,y,0),.017,.054 if y==0 else .073,steel,METAL,k=16,r=(0,90,0))
    with joint('Ferris • radio cradle',(0,-1.434,.056),anim=['postal','tray'],tag='Drone'):
        box((0,0,0),(1.132,.041,.032),case,.009)
        box((0,0,.007),(.333,.181,.03),case,.012)
        for s in (-1,1):
            box((s*.105,0,.02),(.047,.161,.01),trim,.004)
            cyl((s*.557,0,0),.026,.027,brass,METAL,k=16,r=(0,90,0))
            cyl((s*.401,0,0),.026,.019,trim,k=16,r=(0,90,0))

def workshop():
    base();radio();lens();radio_lift()
    with joint('Ferris • iron',anim=['postal','iron'],tag='Ferris'):
        iron_tip()
        with joint('Ferris • hot tip',anim=['postal','ember']):
            ball((0,0,.009),.019,'ffe388',EMIT,k=16)
        for j in range(7):
            with joint('Ferris • solder spark',anim=['postal','spark',j]):
                ball(O,(.006,.006,.034),'ffcd46' if j%2 else 'fff3bf',EMIT,k=10)
    for i in range(3):
        with joint('Ferris • flux wisp',anim=['postal','fume',i]):
            path([(0,0,0,.062),(.039,0,.082,.547),(-.017,0,.166,.72),(.052,.014,.29,.46),(.037,0,.349,.01)],.014,'d6e5d3',k=8,smooth=5)
    # The holster is slotted at the sides for the radio cradle.
    with group((0,-1.442,0)):
        box((0,.112,-.082),(.763,.362,.052),case,.014)
        for s in (-1,1):
            box((s*.362,.15,-.072),(.047,.341,.09),oak,.017,mode=WOOD)
            box((s*.303,-.041,-.057),(.149,.041,.071),trim,.009)
        box((0,-.07,-.063),(.647,.032,.104),deepGreen,.014)
        for s in (-1,1):disc((s*.252,-.088,-.048),.021,.013,brass,METAL,k=14)
        for i in range(3):
            with group((0,-.094,-.078+.03*i)):
                for s in [-1,1]:rod(O,(s*(.027+.019*i),0,-.015),.008,cream,k=7)

def gmail_badge():
    # Separate enamel inlays for the five visible regions of the Gmail M.
    # The shallow ivory backplate leaves negative space between the folds.
    with group(tag='Gmail'):
        box((0,-.071,0),(.515,.063,.428),white,.028)
        with group((0,-.106,0),scale=.021):
            def enamel(shape,colour):
                # Leave a fine ivory seam between inlays. Shared corner
                # positions otherwise make the separate shells unweldable.
                u,v=np.mean(shape,axis=0)
                prism([(x-11+(u-x)*.008,8-y+(y-v)*.008) for x,y in shape],0,.38,colour,INK)
            enamel([(0,3),(4,6),(4,16),(1.5,16),(.75,15.8),(.2,15.25),(0,14.5)],'4285f4')
            enamel([(18,6),(22,3),(22,14.5),(21.8,15.25),(21.25,15.8),(20.5,16),(18,16)],'34a853')
            enamel([(4,1),(11,6.25),(18,1),(18,6),(11,11.25),(4,6)],'ea4335')
            top=[(0,3),(0,2.4),(.13,1.57),(.6,.86),(1.32,.36),(2.18,.22),(3,.36),(4,1),(4,6)]
            enamel(top,'c5221f')
            enamel([(22-x,y) for x,y in top],'fbbc04')

def receiving_house():
    # The landing cage is a real open shaft. The curved hatch tops are
    # hinged outwards before the lift and its lighted centre target rise.
    with joint('Kite • airmail depot',(-14.209,-3.534,1.051),7):
        for s in (-1,1):
            for a in (-1,1):
                box((.934*s,a*.842,1.411),(.164,.153,2.765),umber,.023,mode=WOOD)
                box((s*.934,a*.842,.274),(.224,.216,.498),slate,.045,mode=STONE)
            box((s*.909,0,1.353),(.113,1.669,2.622),'e5a160',.029,mode=STONE)
            for j in range(6):
                box((s*.982,0,1.797+j*.118),(.037,1.612,.087),paint,.008,mode=WOOD)
            # A barrel-vaulted foot passage runs underneath the landing
            # plate. Flared cutwaters and inset pigeonholes leave a clear
            # 1.46 m opening to the west lift, even under a moving drone.
            with group((0,.861*s,0),90*(s+1)):
                crown=[(.763*cos(a),1.208+.421*sin(a)) for a in np.linspace(0,pi,23)]
                prism([(-.945,2.609),(.945,2.609),(.945,1.208),*crown,(-.945,1.208)],
                      0,.143,'e5a160',STONE)
                for j in (-1,1):
                    box((.844*j,0,.607),(.158,.154,1.221),'db8449',.016,mode=STONE)
                    box((.812*j,-.099,.63),(.142,.109,1.18),case,.017,mode=WOOD)
                    for z in (.159,1.203):
                        box((.826*j,-.117,z),(.219,.167,.205),slate,.019,mode=STONE)
                        box((.826*j,-.117,z+.099),(.213,.168,.034),brass,.004,mode=METAL)
                    box((.79*j,-.017,1.622),(.024,.241,.059),umber,.004)
                    disc((j*.799,-.116,1.639),.117,.126,case,METAL)
                    disc((j*.799,-.192,1.639),.082,.058,'ffde89',EMIT)
                for j in range(15):
                    segment=[]
                    for u,v in ((j+.028,.744),(j+.972,.744),(j+.972,.853),(j+.028,.853)):
                        angle=u*pi/15
                        segment.append((v*cos(angle),1.208+(v-.341)*sin(angle)))
                    prism(segment,-.11,.136,'c18146' if j==7 else case if j%2 else '216778',WOOD)
                    if j%2:
                        angle=(j+.5)*pi/15
                        disc((.797*cos(angle),-.192,1.208+.462*sin(angle)),.024,.028,
                             'ffec90',EMIT,k=10)
                for z in (1.765,2.553):
                    box((0,-.081,z),(1.899,.041,.064),paint,.011,mode=WOOD)
                # Winged post insignia.
                with group((0,-.121,2.158),scale=.874):
                    disc(O,.417,.067,deepGreen,k=36)
                    hoop((0,-.036,0),.362,.026,brass,METAL,k=32)
                    gmail_badge()
                    for j in (-1,1):
                        for k in range(3):
                            box((j*(.662-k*.038),0,.113-.102*k),(.39-.088*k,.058,.057),brass,.022)
            # The sorting slots have depth and little folded envelopes.
            with group((s*.828,0,.69),-s*90):
                box(O,(1.419,.041,1.097),umber,.017,mode=WOOD)
                for i in range(5):
                    for j in range(5):
                        with group((.266*(i-2),-.038,.201*(j-2))):
                            box(O,(.251,.077,.191),case if (i+j)%2 else deepGreen,.008,mode=WOOD)
                            box((0,-.041,.024),(.177,.019,.033),ink,.005)
                            box((0,-.043,-.046),(.078,.012,.037),brass,.004,mode=METAL)
                            if (i*2+j+s)%7==0:
                                box((0,-.069,.027),(.139,.049,.049),paper,.004,(21,0,0))
        for x in (-.716,.716):
            for j in range(7):
                box((x,.361*j-1.081,.001),(.043,.328,.011),brass,.005,mode=METAL)
        for j in range(8):
            for i in range(4):
                box((.353*(i-1.5),.265*(j-3.5),-.013),(.341,.256,.032),
                    'bb9063' if j%3 else 'd8b986',.005,mode=STONE)
        for y in (-.459,.459):
            cyl((0,y,1.691),.205,.046,iron,METAL,k=20)
            cyl((0,y,1.647),.155,.064,'ffd993',EMIT,k=20)
            lamp((0,y,1.336),1.462,'ffd083',.926)
        for s in (-1,1):
            for r in (-1,1):
                cyl((s*.875,r*.789,2.783),.068,.287,ink,k=12)
                profile((s*.875,r*.789,2.921),[(0,.08),(.121,.08),(.161,.063),(.183,.017)],'ffd45a',EMIT,k=16)
            with joint('Hangar • shutters',(s*.667,0,2.759),anim=['quad','hatch',s]):
                for i in range(5):
                    x=s*(-.067-.131*i)
                    box((x,0,-.053),(.139,1.425,.097),case,.011,mode=WOOD)
                    box((x,0,0),(.122,1.399,.023),['15706d','287975'][i%2],.008)
                box((s*-.633,0,.025),(.027,1.437,.055),brass,.007)
            box((s*.878,0,2.716),(.437,1.941,.202),case,.016,mode=WOOD)
            box((0,s*.857,2.716),(1.367,.283,.202),case,.016,mode=WOOD)
        box((0,0,1.771),(1.814,1.752,.117),paint,.03)
        for i in (-1,1):
            for j in (-1,1):cyl((i*.581,j*.581,2.177),.037,.966,steel,METAL,k=12)
        with joint('Hangar • landing plate',(0,0,1.963),anim=['quad','pad']):
            box((0,0,-.088),(1.292,1.318,.167),slate,.064)
            box((0,0,-.037),(1.259,1.285,.072),case,.047)
            hoop((0,0,.002),.525,.025,'ffbd56',turn=(90,0,0),k=46)
            for x in (-1,1):
                box((x*.147,0,.003),(.088,.56,.011),cream,.006)
                for y in (-1,1):cyl((x*.55,y*.548,0),.044,.022,mint,EMIT,k=14)
            box((0,0,.003),(.283,.089,.011),cream)
        # Weather pennant with a hinged tip, outboard of the approach path.
        with group((-.943,.801,2.912)):
            cyl((0,0,.491),.024,.986,brass,METAL,k=16)
            ball((0,0,.981),.064,honeyColour,METAL,k=16)
            with joint('Airfield • sock',(0,0,.744),anim=['sway',3,.4,.148]):
                rod(O,(-.202,0,.049),.017,steel)
                for k in range(5):
                    u=-.217-.138*k
                    rod((u,0,.039-.017*k),(u-.139,0,.022-.017*k),.154-.015*k,cream if k%2 else red,CLOTH,k=22,end=.139-.015*k)
    point('Airmail depot',(-14.209,-3.534,3.671))
honeyColour='ffc256'

def cabinet():
    # The bench is hollow. A pair of roller shutters conceals the magazine
    # below the work mat while an empty carriage cycles to the next kit.
    for side in (-1,1):
        for j in (-1,1):
            box((-.41+side*.877,-.645+j*.446,.399),(.141,.143,.795),umber,.019,mode=WOOD)
        box((-.41+side*.879,-.652,.418),(.154,.971,.099),paint,.018,mode=WOOD)
        width=.445 if side<0 else .379
        box((-.38+side*(.623+width*.5),-.647,.727),(width,1.172,.158),maple,.022,mode=WOOD)
        box((-.38+side*.797,-.637,.491),(.333,1.035,.41),oak,.013,mode=WOOD)
        box((-.38+side*.802,-1.176,.529),(.316,.09,.182),case,.016)
        disc((-.38+side*.791,-1.241,.522),.029,.062,brass,METAL,k=12)
        box((-.38+side*.626,-.639,.482),(.026,1.143,.591),ebony,.008,mode=WOOD)
        box((-.38,-.657+.536*side,.485),(1.251,.056,.614),paint,.012,mode=WOOD)
        with joint('Ferris • magazine shutter',(-.38+.32*side,-.657,.801),anim=['postal','leaf',side]):
            for i in range(8):
                box(((i-3.5)*.079,0,0),(.077,.998,.024),[case,deepGreen][i%2],.005)
                for s in [-1,1]:cyl(((i-3.5)*.079,s*.439,.013),.018,.009,brass,METAL,k=10)
    box((-.38,-.657,.174),(1.269,1.136,.088),ebony,.017,mode=WOOD)
    box((-.38,-1.207,.389),(1.277,.061,.24),case,.013)
    box((-.38,-.076,.736),(1.261,.167,.155),maple,.018,mode=WOOD)
    for s in [-1,1]:
        rod((-.38+s*.451,-.897,.172),(-.38+s*.451,-.897,.303),.027,brass,METAL,k=14)
        for i in range(4):
            box((-.38+s*(.235+.061*i),-1.249,.377),(.028,.015,.119),brass,.005,(0,22,0))
