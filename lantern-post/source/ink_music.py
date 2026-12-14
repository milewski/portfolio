"""The Great Pull Request. A 24.8 second acoustic score for the Blender time line."""
import foley as f
from foley import np,time,phase,wet,noise,edge,smooth,wobble,note,slide,knock,air,contour,rip,voice
f.score(24.8,('sea','monster','music','alarms','paper','props'),851644)
choose=f.uniform

def plop(at, pitch, amp, pan, sustain=.105):
    # A bubble pinches off, then rings at a rising frequency as it collapses.
    t=time(sustain)
    v=phase(pitch*(1-.31*np.exp(-t*61)+.85*smooth(t,.014,sustain)))
    drop=(np.sin(v)+.114*np.sin(v*2.21)+.064*noise(t,1481,7993))*np.exp(-3.89*t/sustain)
    wet('sea',at,drop*edge(t,.003,.013),amp,pan)

def wash(at, length, volume, pan, density):
    t=time(length)
    a=smooth(t,0,length)
    crest=noise(t,310,1670)*.42+noise(t,100,634)*.49+noise(t,1877,5231)*.06
    spray=noise(t,947,3981)*.34+noise(t,4274,10281)*.119+noise(t,239,1092)*.11
    y=(crest*(1-a)+spray*a)*(1+.216*wobble(t,23))*(1+.142*np.sin(t*21.34))
    wet('sea',at,y*edge(t,min(.28,.29*length),length*.716),volume,pan)
    for _ in range(density):
        u=choose(.12,.92)
        az=np.interp(u,[0,1],pan) if isinstance(pan,tuple) else pan
        plop(at+u*length,choose(440,2390),volume*choose(.04,.28),az+choose(-.28,.28),choose(.069,.151))

def growl(at, length, amp, pan, final=False):
    # A vibrating throat into two sliding resonances. The last call wilts
    # in pitch and articulation when the swimmer vanishes into the lock.
    t=time(length)
    hz=contour(t,[98,146,168,129,97,86,70] if final else [62,94,156,177,146,151,117,66])
    v=phase(hz*(1+.039*np.sin(66*t)+.019*wobble(t,28)))
    y=np.sin(v+1.56*np.sin(v*.498)+.19*np.sin(v*4.01))
    y+=.49*np.sin(2.013*v)+.249*np.sin(v*.496)
    y+=noise(t,85,419)*.363+.107*noise(t,419,1913)
    y*=.84+.122*wobble(t,28)+.106*np.sin(t*96)
    bright=f.filt(y,486,1026)*.54+f.filt(y,1404,2238)*.278
    y+=bright*edge(t,length*.37,length*.476)
    wet('monster',at,np.tanh(y)*edge(t,.132,.327),amp,pan)

def drum(at,mass=.35,p=0):
    knock('music',at,mass,71,p,1.336,.061)
    knock('music',at+.013,mass*.57,114,p+.068,.937,.163)

def horn(at,sec,midi,level,pan,octave=1):
    t=time(sec)
    freq=440*2**((midi-69)/12)
    pitch=freq*(.93+.07*smooth(t,0,.063)+.006*np.sin(31.7*t))
    v=phase(pitch)
    a=np.sin(v+.362*np.sin(3.002*v))
    ensemble=.31*np.sin(1.0037*v+.366)+.451*np.sin(2.0027*v)+.22*np.sin(2.997*v)
    y=f.filt((a+ensemble+octave*.394*np.sin(.501*v))*(1+.049*wobble(t,21)),47,1326)
    wet('music',at,y*edge(t,.073,min(.183,sec*.47)),level,pan)

def spring(at,pitch,sec,p,amp):
    t=time(sec)
    v=phase(pitch*(1.+.61*np.sin(37*t)*np.exp(-4.2*t)+.24*wobble(t,12)*np.exp(-6.*t)))
    y=np.sin(v+.476*np.sin(v*3))+.36*np.cos(v*1.987)
    wet('props',at,y*edge(t,.011,sec*.39)*np.exp(-3.48*t),amp,p)

def opening():
    # A foreboding pulse, then a solitary eye turns left and right.
    for s in [-1,1]:
        wash(.003,5.14,.037,.5*s,11)
        t=time(4.847)
        v=phase(39.831+1.487*np.cos(1.68*t+s)+2.61*wobble(t,4))
        y=(.63*np.sin(v)+.182*np.sin(v*2.017)+.65*noise(t,53,218))*edge(t,1.144,.746)
        wet('monster',.031,y,.133,.59*s)
    for t in [.746,1.366,3.027]:
        knock('monster',t,.421,74,-.12,1.364,.044)
        knock('monster',t+.176,.237,86,.03,1.06,.092)
    rip(1.721,.235,.24,(-.08,.08),1,1.94)
    rip(2.079,.316,.404,(-.226,.391),1,1.16)
    air('monster',1.863,.513,.257,(-.58,.124),401,.451)
    slide('monster',2.217,.593,[89,156,151,116,97],.241,-.063,.097,.157,.413,.01)
    for t,d in [(2.437,-.39),(2.982,.37)]:
        plop(t,423,.141,d)
        slide('props',t,.077,[436,727,558],.08,(0,d),.012,.024,.144)
    for t,d in [(3.478,-.21),(3.621,.239)]:
        plop(t,197,.361,d,.229)
        knock('props',t+.022,.342,187,d,.819)
    rip(3.798,.392,.413,(-.33,.43),-1,.7)
    growl(3.551,.89,.216,-.126)
    rip(4.344,.548,.627,(.416,-.729),1,1.149)
    for s in [-1,1]:
        air('sea',4.423,.765,.321,(0,.89*s),399)
        wash(4.624,1.451,.149,(0,.724*s),39)
    knock('monster',4.913,.614,56,-.083,2.629)
    voice(4.81,1.479,[67,83,124,113,103,89,61],.38,(-.067,.133),1.066)
    growl(4.93,1.283,.267,(.179,-.288))
    for t in [5.29,5.587]:
        slide('alarms',t,.241,[546,838,829,779],.196,-.639,.018,.081,.156,.026)

def theft():
    for i,at in enumerate([6.963,7.368,7.792,8.18]):
        p=[-.716,-.853,.391,.559][i]
        plop(at,178+i*31,.326,p,.247)
        knock('props',at+.027,.308,138+i*27,p,.761,.74)
        air('props',at+.033,.561,.191,(p,p*.73),555)
        slide('props',at+.117,.361,[97+i*26,237,169,119],.149,p,.018,.162,.452,.078)
    spring(7.914,246,.824,.424,.164)
    for i in range(7):
        knock('props',8.294+.074*i,.196-i*.014,217+19*i,.621,.56,.821)
    growl(8.622,1.152,.283,-.14)
    for j,(at,land,p,q) in enumerate([(10.29,11.237,-.535,.756),(10.78,11.778,-.719,-.463),(11.31,12.288,-.547,.081)]):
        air('props',at-.346,.691,.257,(p*.42,p),651)
        plop(at,298-j*66,.369,p,.183)
        air('props',at+.141,1.091,.326,(p,q),997,.48)
        slide('props',at+.112,1.14,[227,332,379,494,447,154,57],.131,(p,q),.109,.211,.079,.022)
        for n in range(4):
            knock('props',at+n*.093,.146-n*.016,327-n*38,p,.422,.49)
        amp=[.19,.273,.453][j]
        knock('props',land,amp,79,q,1.39,.59)
    # A box hits the paper and the escaping wheel bounces twice.
    rip(12.263,.174,.283,(-.107,.411),1,1.976)
    for i,at in enumerate([12.613,13.107,13.62,14.14]):
        knock('props',at,.326-i*.031,84+i*2,.62-i*.39,1.413,.479)
        wash(at,.539,.144,.62-i*.39,12)
    for i in range(16):
        knock('props',12.711+.084*i,.081+(.046 if i%3==0 else 0.),206+.83*i,.691-i*.083,.333,.86)
    spring(13.585,318,.99,(.66,-.328),.201)
    slide('alarms',12.679,.784,[286,516,587,721,532,332,281],.259,(-.714,.167),.037,.193,.162,.049)

def escape():
    wash(12.658,2.347,.214,(-.718,.547),53)
    knock('props',14.364,.461,82,.482,1.36)
    spring(14.448,137,.797,.473,.203)
    voice(14.584,1.982,[75,106,117,87,97,133,143],.286,(-.17,.134),.816)
    for t,p in [(14.879,.383),(15.132,.241)]:
        slide('alarms',t,.216,[583,744,533,326],.142,p,.014,.053,.312,.028)
    air('monster',15.327,.796,.191,.218,931)
    # Two short whistle signals and the sharp intake before the blast.
    for t,key in [(16.128,893),(16.321,1233)]:
        slide('alarms',t,.15,[key*.633,key,key*1.01,key*.971],.173,.13,.014,.043,.07,.007)
    slide('sea',16.417,.424,[227,196,166,107,64],.163,.418,.047,.049,.229,.016)
    knock('sea',16.859,.446,88,.412,1.189,.481)
    for s in [-1,1]:
        air('sea',16.679,.671,.26,(.419,.072*s),1164,.437)
        wash(16.816,1.733,.249,(.31+.039*s,.11*s),52)
        wash(17.246,1.38,.212,(.107*s,.647*s),38)
    slide('sea',16.813,.699,[293,568,721,884,696,667],.117,(.453,-.172),.013,.218,.154,.021)
    knock('monster',17.282,.343,116,-.172,.788)
    voice(17.314,1.126,[156,266,351,236,263,141,127,83],.216,(-.147,-.094),.799)
    for i in range(13):
        plop(17.253+.093*i,choose(124,491),.156,choose(-.274,.367),.128)
    spring(18.404,221,.551,.337,.156)
    wash(18.657,1.391,.226,(.43,.976),36)
    slide('alarms',18.731,.924,[245,526,699,646,423,331],.19,(.477,.977),.039,.196,.163,.017)
    air('props',19.006,1.139,.286,(.854,-.146),1024)
    # A bright brass impact and a softly detuned chord around the stunned head.
    knock('props',19.783,.587,89,.117,1.71,.79)
    spring(19.79,269,1.16,.047,.191)
    for i,k in enumerate([82,89,94,99,90,87,83,88]):
        note(19.789+i*.089,k,.135-i*.007,.317*np.sin(i*2.37),.715,'bells','props')
    growl(20.128,1.586,.247,-.143,True)
    for t,v in [(20.64,.37),(21.147,.291),(21.586,.247)]:
        rip(t,.302,v,(-.133,.381),-1,1.159)
    knock('paper',21.611,.425,92,.05,1.043,.233)
    for j in range(4):
        plop(21.787+j*.166,398-32*j,.168,.092,.103)
    spring(22.578,269,.781,.083,.193)
    plop(22.762,193,.369,.111,.191)
    knock('paper',22.871,.374,109,-.097,1.103,.635)
    wash(22.841,1.772,.097,.017,12)

def score():
    for at,k in [(.429,34),(1.047,34),(2.403,41),(3.477,43),(4.217,45)]:
        note(at,k,.177,-.05,.79,'bass')
        note(at+.033,k+19,.086,.161,1.03,'plucks')
    for j in range(3):
        horn(4.728+j*.057,1.448,[38,45,53][j],.134,.161*(j-1))
    # Lopsided sixes accelerate into a short, unaccompanied whistle.
    for j,(at,k,w) in enumerate([(5.223,38,1.363),(6.586,36,1.19),(7.776,35,1.21),(8.986,33,1.304),
                   (10.29,38,1.021),(11.311,41,.981),(12.292,44,.839),(13.131,45,.83),(13.961,33,.756)]):
        dt=w/6
        for i,p in enumerate([0,12,19,7,15,19]):
            note(at+i*dt,k+p,.142 if i%3 else .184,.189*np.sin(i*.87),.448,'bass' if i%3==0 else 'plucks')
        for i,p in enumerate([[24,31,27,23,26,27],[24,19,23,26,27,32]][j%2]):
            if i%2 or j>2:note(at+dt*i+.021,k+p,.088,-.32+i*.113,.322)
        drum(at,.249,-.097)
        if j>=2:drum(at+dt*3,.151,.09)
    for j in [0,1,2]:
        horn(14.327+j*.023,1.647,[33,39,52][j],.127,.141*(j-1))
    for t in [15.019,15.462,15.741]:drum(t,.18)
    # Answer the descending theme with a major-key flourish.
    for j,k in enumerate([38,43,45,38]):
        at=16.864+j*.636
        horn(at,.526,k,.153,.23*(-1)**j)
        for i,d in enumerate([12,19,28,24]):note(at+i*.159,k+d,.097,-.197+.107*i,.476)
    for j,k in enumerate([38,45,42,45,50,54,57,62]):
        note(22.707+j*.152,k,.15,-.319+.087*j,.913,'bass' if j<3 else 'plucks')
    for j,k in enumerate([50,57,62,66,74]):note(23.927+j*.055,k,.127,.129*(j-2),.708,'bells')

if __name__=='__main__':
    opening()
    theft()
    escape()
    score()
    f.mixdown('kraken','The Great Pull Request')
