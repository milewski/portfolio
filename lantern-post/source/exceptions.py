"""Uncaught exceptions. Three different error sculptures and loose tokens.
Everything faces -Y. A type slug is its own editable closed curve in Blender.
"""
import kit
from shops import *
kit.OUT=BASE/'studies'/'swarm'
kit.OUT.mkdir(exist_ok=True)
kit.nodes[0]['name']='Exception library'
CARBON,SIGNAL,TYPE,ECHO,STATIC,SAFE=range(21,27)
dark='211b35';edge='382950';pool='271d42';haze='72639b'
pale='fff0bf';white='fff9e0';crash='ff4258';hot='ff7758';bit='51e7e7'
berry='a76aff';glow='e98bff';lemon='ffdb60';mint='52efb5';orange='f3922c'

def mono(msg,pos,width,fill=white,mode=TYPE):
    area=outline(msg,'consolab')
    x,z,r,h=area.bounds
    k=width/(r-x)
    with group(pos,scale=k):
        with group((-(x+r)*.5,0,-(z+h)*.5)):
            pin(msg,area,fill,mode)

def skin(x,y,z,w,d,h,c,r=.022,mode=CARBON):
    box((x,y,z),(w,d,h),c,r,mode=mode)

def shell(points,y,d,c,mode=CARBON):
    prism(points,y,d,c,mode)

def pixel(x,y,z,r,col,mode=SIGNAL,w=1):
    skin(x,y,z,r*w,.069,r,col,.007,mode)

def label(word,w,z,main,alt):
    with group((0,-.026,z)):
        skin(.056,.025,-.057,w+.119,.172,.529,edge,.071)
        skin(.014,.046,-.009,w+.087,.184,.552,main,.061,SIGNAL)
        skin(0,-.068,0,w+.038,.097,.503,dark,.054)
        skin(-w*.5+.097,-.118,0,.064,.051,.341,main,.016,SIGNAL)
        mono(word,(.045,-.128,.009),w-.375,alt)
        for sign in (-1,1):
            skin(sign*(w*.5-.075),-.095,.201,.076,.071,.019,main,.002,TYPE)
        skin(.401,-.071,-.25,w*.284,.067,.048,alt,.013,STATIC)

def pointer():
    # Broken arrowhead, secondary cyan ghost and a printed split seam.
    points=[(-.541,.937),(-.409,-.479),(-.112,-.222),(.131,-.703),
        (.454,-.542),(.203,-.076),(.586,-.065),(.496,.026),(.591,.073),(.186,.39),(.271,.42)]
    for x,y,z,depth,scale,tone,finish in [
        (.091,.147,-.075,.192,1.087,bit,ECHO),(.063,.066,-.033,.213,1.093,dark,CARBON),
        (0,-.025,.006,.193,1.065,crash,SIGNAL),(0,-.103,.015,.171,.948,dark,CARBON),
        (0,-.171,.021,.103,.821,white,TYPE)]:
        with group((x,y,z),scale=scale):shell(points,0,depth,tone,finish)
    # An expression punched right out of the arrow. Both eyes point to the null address.
    with group((-.096,-.238,.154),(0,-11,0)):
        for s in [-1,1]:
            with group((s*.129,0,.051),(0,-s*20,0)):
                skin(0,0,0,.143,.053,.066,dark,.008)
                skin(-.021*s,.004,-.052,.083,.069,.092,crash,.008,SIGNAL)
        skin(-.027,-.008,-.091,.136,.034,.047,dark,.007)
        skin(.045,-.009,-.067,.056,.036,.048,dark,.006)
    for x,z,w,col in ((-.459,.371,.382,crash),(.26,.251,.543,bit),(.263,-.061,.239,crash),
                     (-.586,-.245,.327,bit),(-.147,.514,.326,white),(.33,-.457,.115,crash)):
        skin(x,-.268,z,w,.016,.041,col,.003,STATIC)
    for x,z,r,c in [(-.687,.166,.094,crash),(.591,.391,.124,bit),(-.716,-.302,.059,pale),
                    (.597,-.306,.081,crash),(.011,.809,.074,crash),(.177,.917,.048,bit)]:
        pixel(x,-.037,z,r,c)

def stale():
    # Half a memory package is still connected. The last pins trail away
    # as individual words. A skull bitmap replaces the heap address.
    with group(O,(0,-8,0)):
        for side in (-1,1):
            for n in range(6):
                x=(n-2.5)*.211
                if n==5 and side<0:continue
                skin(x,.008,side*.664,.107,.117,.274,'924cb5',.022)
                skin(x,-.031,side*.716,.091,.076,.131,glow,.017,SIGNAL)
        skin(.099,.161,-.082,1.457,.251,1.26,bit,.066,ECHO)
        skin(.047,.079,-.028,1.521,.239,1.347,edge,.069)
        skin(0,0,0,1.501,.217,1.284,berry,.063,SIGNAL)
        skin(0,-.125,0,1.384,.112,1.147,pool,.052)
        skin(0,-.198,.013,1.17,.055,.971,'452459',.026)
        # Lit die window, embossed silver traces and a missing pin.
        for s in (-1,1):
            for j in [-1,1]:
                disc((.617*s,-.19,.455*j),.039,.046,pale,SIGNAL,12)
            for j in range(3):
                path([(.628*s,-.238,.251-.181*j),(.518*s,-.238,.251-.181*j),
                      (.433*s,-.238,.166-.181*j)],.011,bit if j==1 else berry,SIGNAL,k=6)
                disc((.433*s,-.239,.166-.181*j),.026,.021,glow,SIGNAL,10)
        art=['  #####  ',' ####### ','#########','##  #  ##','##  #  ##',' ########','  ## ##  ','  # # #  ']
        for j,row in enumerate(art):
            for i,q in enumerate(row):
                if q=='#':pixel((i-4)*.078,-.261,.37-j*.078,.077,pale if j<5 else glow,TYPE)
        mono('0xDEAD',(0,-.255,-.392),.65,bit)
        for x,z,w in [( .527,.205,.721),(-.424,-.171,.426),(.612,-.378,.502)]:
            skin(x,-.303,z,w,.026,.041,glow,.007,STATIC)
        for x,z,r in [(.889,.238,.119),(.938,.442,.078),(-.87,-.274,.143),(-.932,-.123,.074)]:
            pixel(x,-.049,z,r,glow)

def overflow():
    for i in range(3):
        with group(([-.122,.077,-.058][i],.104-i*.078,-.487+.514*i),(8,[-6,6,-7][i],[-12,11,-7][i])):
            hue=['bd4326','f28524','ffbd35'][i]
            skin(.059,.041,-.046,1.616,.898,.473,dark,.052)
            skin(0,0,.013,1.591,.853,.471,hue,.064,SIGNAL)
            skin(0,-.401,.021,1.484,.139,.394,pool,.041)
            mono('f( )',(-.167,-.485,.009),.661,lemon if i<2 else pale)
            for j in range(3):
                skin(.343+.106*j,-.481,-.019,.047,.044,.111+.075*j,hot if j==2 else lemon,.013,TYPE)
            for side in (-1,1):
                for j in range(2):
                    skin(side*.797,-.195+.211*j,.02,.037,.107,.209,pale,.008,SIGNAL)
            if i==2:
                skin(.0,-.041,.256,1.276,.566,.061,'773626',.018)
                for j in range(3):skin(.02,-.14+.149*j,.295,.766-.087*j,.068,.046,lemon,.008,TYPE)
    for i in range(2):
        with group((.72-i*.058,-.078,.788+i*.147)):
            for s in (-1,1):
                box((s*.101,.0,-.031),(.251,.096,.077),crash,.018,(0,s*31,0),SIGNAL)

def token(msg,col):
    w=max(.89,len(msg)*.335+.183)
    skin(.041,.078,-.046,w+.119,.2,.732,edge,.065)
    skin(0,0,0,w+.063,.18,.686,col,.051,SIGNAL)
    skin(0,-.088,0,w-.032,.086,.565,dark,.04)
    mono(msg,(0,-.153,.024),w-.183,col)
    pixel(.482*w,-.108,-.274,.097,col)
    pixel(-.493*w,-.065,.174,.061,col,STATIC,2.7)

def recovery():
    with joint('Hotfix'):
        # Test-passed token. The bent corner trails a short brace of code.
        skin(0,.023,-.013,.963,.222,.881,'1a5358',.091)
        skin(0,-.029,0,.913,.176,.841,mint,.079,SAFE)
        skin(0,-.117,0,.812,.087,.739,'18595e',.036)
        path([(-.267,-.187,-.016),(-.077,-.187,-.198),(.282,-.187,.205)],.084,pale,TYPE,10)
    with joint('Parse star'):
        border=[]
        for j in range(8):
            a=j*pi*.25
            r=1. if j%2==0 else .356
            border.append((r*cos(a),r*sin(a)))
        shell(border,0,.136,lemon,SIGNAL)
    with joint('Clean run'):
        for i,s in enumerate([-1,1]):
            path([(.43*s,-.069,.551),(.841*s,-.069,.003),(.43*s,-.069,-.551)],
                 .092,mint if i else pale,SAFE,10)
        path([(.215,-.041,.827),(-.25,-.041,-.802)],.086,bit,SAFE,10)

def echoes():
    with joint('Return frame'):
        # A recurrence of the tower's clock face with its return arrow.
        skin(0,.086,0,2.751,.767,2.733,'583240',.104)
        skin(0,-.184,0,2.663,.344,2.559,'935138',.063)
        for s in [-1,1]:
            skin(0,-.271,s*1.32,2.86,.391,.171,'eb9a44',.048,SIGNAL)
            skin(1.307*s,-.293,0,.134,.24,2.584,'613442',.032)
        disc((0,-.327,0),1.264,.287,dark,CARBON,44)
        disc((0,-.473,0),1.164,.117,'ffc664',TYPE,48)
        hoop((0,-.496,0),1.139,.076,'ef7a25',SIGNAL,k=48)
        for i in range(12):
            with group(O,(0,i*30,0)):
                skin(0,-.546,.925,.067 if i%3 else .113,.064,.193,'552842',.019)
        mono('f()',(.0,-.583,0),1.146,dark)
        skin(-.771,-.634,.308,.91,.054,.068,crash,.008,STATIC)
        skin(.682,-.626,-.412,.706,.064,.092,bit,.009,STATIC)
    with joint('Deallocated wheel'):
        for y in [-.414,.414]:
            hoop((0,y,0),1.212,.095,bit,ECHO,k=36)
            hoop((0,y,0),.859,.037,glow,ECHO,k=36)
        for j in range(16):
            with group(O,(0,22.5*j,0)):
                skin(0,0,1.27,.221,1.01,.092,bit if j%2 else glow,.015,ECHO)
                if not j%2:skin(0,0,.61,.094,.091,1.226,glow,.013,ECHO)
        disc((0,-.538,0),.139,.25,glow,ECHO,16)
def build():
    echoes()
    for name,model,title,w,z,col,ink in [
        ('Null',pointer,'NULL POINTER',2.726,-1.003,crash,'fff4dc'),
        ('Freed',stale,'USE AFTER FREE',2.996,-1.126,berry,'fce5ff'),
        ('Stack',overflow,'STACK OVERFLOW',2.996,-1.229,orange,'ffedaf')]:
        with joint(name):
            model()
        with joint(name+' · error'):
            label(title,w,z,col,ink)
    for i,(message,tint) in enumerate([('NaN',glow),('[-1]',hot),('0/0',lemon),('ERR',crash),('?!',bit)]):
        with joint('Token '+str(i)):token(message,tint)
    with joint('Lost bit'):
        skin(0,0,0,1,.5,1,bit,.039,STATIC)
    with joint('Dropped bit'):
        skin(0,0,0,1,.5,1,crash,.039,STATIC)
    recovery()
