"""Uncaught exceptions. Typing, dropped samples, recursion and a test pass."""
import foley as f
from foley import np,time,phase,noise,edge,wobble,smooth,contour

f.score(40., ('errors','street','doors','music','rescue'), 104357)
choose=f.uniform

# Door bolts, feet and the elephant's breath are written against the
# street clock. The fault close-ups get a locked clock of their own.
def when(t):
    if t<1.27:return 3.2+t
    if t<3.15:return 4.47+(t-1.27)*2.68/1.88
    if t<5.028:return t+4
    if t<11.644:return t+7.6
    return t+11.2
def note(t,*a):return f.note(when(t),*a)
def slide(bus,t,*a):return f.slide(bus,when(t),*a)
def wet(bus,t,*a):return f.wet(bus,when(t),*a)
def knock(bus,t,*a):return f.knock(bus,when(t),*a)
def air(bus,t,*a):return f.air(bus,when(t),*a)

def packet(t,hz,pan,amp,up=False):
    x=time(.128)
    # A short, failing two-voice arpeggio. The last word drops out.
    speed=hz*(1+.17*np.floor(x*32)) if up else hz/(1+.16*np.floor(x*40))
    p=phase(speed)
    wave=np.tanh(2.32*np.sin(p))+.52*np.sin(p*1.496)
    wave=np.round(wave*7)/7
    f.wet('errors',t,wave*edge(x,.004,.063),amp,pan)
def stutter(t,pan,pitch,n):
    for j in range(n):
        length=.071 if j<2 else .037
        x=time(length)
        tone=phase((pitch*(1.-.21*j/n))*(.97+.16*wobble(x,40)))
        stream=noise(x,544,4757)*.26+np.cos(tone*.502)*.39+.49*np.sin(tone)
        step=6+j*2
        sample=np.repeat(stream[::step],step)[:len(x)]
        f.wet('errors',t+j*.078,sample*edge(x,.003,.016),.193*(1-.611*j/n),pan)
    f.knock('errors',t,.236,pitch*.339,pan,.433,.44)

def crash():
    for j in range(19):
        t=.393+.048*j+choose(-.015,.021)
        f.knock('errors',t,.076,choose(347,506),.161,.073,.216)
        f.air('errors',t,.042,.024,.18,2611)
    for j in range(3):
        at=1.309+.192*j
        packet(at,998-152*j,-.31+j*.268,.099)
        f.note(at,63-j,.081,-.132,.363,'bells','errors')
    f.slide('errors',2.209,.438,[472,394,277,176,115],.131,-.166,.013,.096,.43,.176)
    stutter(3.097,.041,392,4)
    f.air('errors',3.744,1.737,.128,(-.517,.105),2392)
    stutter(5.111,-.117,339,4)
    for j in range(5):packet(5.813+.143*j,691 if j%2 else 339,.119,.047)
    stutter(7.693,.106,276,7)
    for i in range(61):
        side=(-1 if i%2 else 1)*choose(.187,.966)
        t=choose(7.883,29.113)
        packet(t,choose(246,1082),(side,-side),choose(.016,.052))
    # A low chime is freed, then returns in the opposite speaker in reverse.
    for j,p in enumerate([69,66,62,50]):
        f.note(9.065+j*.123,p,.138,-.33,.925,'bars')
        f.note(10.232+j*.103,50+(j*3),.111,.42,.725,'bells')
        f.slide('errors',10.416+j*.233,.406,[144,218,332,472,686],.046,(.32,-.323),.2,.116,.237)
    stutter(9.932,.357,385,6)
    stutter(11.426,-.232,558,4)
    stutter(12.376,.186,287,4)
    # A function calls itself, and four clocks answer in rising thirds.
    for j in range(4):
        at=19.781+j*.517
        for k in range(4):
            f.note(at+k*.098,50+j*3+k*4,.152-.023*k,(-.343,.331),.641,'bells')
        f.knock('errors',at+.129,.294,113+22*j,-.33,.711,.54)
        packet(at+.102,246*2**(j/4),-.431,.074,True)
    stutter(22.506,.013,236,4)
    stutter(25.943,-.012,267,3)
    for i in range(17):
        f.note(29.718+.124*i,58+[0,4,7,11,12,16][i%6],.081,.794-.091*i,.631,'bells')
    for j,key in enumerate([62,69,76]):
        f.note(37.706+.189*j,key,.167,-.22+j*.213,.966,'bars','errors')
    f.note(38.333,81,.111,.126,1.118,'bells','errors')
def route():
    for at in [3.855,4.112,4.376,4.883,5.134]:
        note(at,78 if at<=4.38 else 81,.133,-.295,.514,'bells','street')
        note(at+.022,66,.098,.386,.739,'bells','street')
    for at,pan in [(4.431,-.517),(4.752,.612),(5.081,.053)]:
        slide('street',at,.342,[381,686,831,723,429],.126,pan,.019,.107,.338,.021)
    for at,end,rate,scale,p1,p2 in [(4.842,7.08,.147,.65,-.35,.733),
             (5.141,7.553,.164,.58,.484,-.645),(5.344,9.528,.189,1.14,-.286,.756),
             (5.911,9.888,.202,1.36,.158,-.52),(11.382,12.989,.124,.733,-.459,.074),
             (23.354,24.907,.219,.596,.051,.29)]:
        for i,k in enumerate(np.arange(at,end,rate)):
            t=k+choose(-.018,.014)
            g=(i%2*.206+.827)*choose(.76,1.183)
            pan=p1+(p2-p1)*(t-at)/(end-at)
            knock('street',t,g*.138,choose(166,195)/scale,pan,.228*scale,.65)
            if scale>1:
                knock('street',t+.054,g*.073,276/scale,pan,.17,.66)
    air('street',5.029,.67,.116,(.59,-.269),1223)
    air('street',6.315,.49,.142,(-.47,.638),875)
    # A small loose axle and the last few wheel spokes on the stone.
    for j in range(17):
        note(10.936+j*.099,73+(j%4)*2,.039,.34,.093,'plucks','street')
    slide('street',11.19,1.337,[260,312,379,341,366,258],.043,(-.26,.147),.11,.27,.41,.061)

def locks():
    for start,slam,slideAt,openAt,side in [(5.129,10.395,10.455,21.369,-.368),
                                         (5.225,13.219,13.324,21.92,.301)]:
        for at,gain in [(start,.031),(openAt+.425,.067)]:
            slide('doors',at,.545,[213,244,476,358,302,371],gain,side,.022,.137,.53,.047)
            air('doors',at+.04,.433,gain,side,1289)
        air('doors',slam-.371,.324,.171,(-side,side),1065)
        for offset,hz,amp in [(0,83,.381),(.043,112,.278),(.127,159,.144)]:
            knock('doors',slam+offset,amp,hz,side,.967,.729)
        for t,l,r in [(slideAt,.486,-.173),(openAt,-.158,.476)]:
            u=time(.327)
            metal=noise(u,842,4124)*(.46+.183*np.sin(93*u)+.17*wobble(u,35))
            wet('doors',t,metal*edge(u,.062,.033),.103,(l,r))
            slide('doors',t,.312,[419,536,288],.022,(l,r),.034,.095,.874,.03)
            for off,hz,amp in [(0,167,.10),(.281,207,.227),(.336,133,.213),(.418,375,.14)]:
                knock('doors',t+off,amp,hz,r,.314,.667)
            note(t+.337,84,.068,r,.359,'bells','doors')
        for j in range(2):
            slide('doors',slideAt+.524+j*.32,.118,[527,800,1125],.071,j*.62-.32,.015,.064,.24)
        knock('doors',openAt+2.762,.112,131,-side,.705)
    # Glancing impact and three stars around the dizzy scout.
    knock('doors',14.747,.492,122,-.19,.831,.417)
    for i,k in enumerate([81,85,88,92,95,89,86]):
        note(14.759+i*.093,k,.149-i*.01,-.43+.12*i,.571,'bells','doors')
    slide('doors',14.787,.694,[976,393,265,321,143],.071,(-.17,.31),.014,.152,.339,.084)

def trumpet():
    air('rescue',16.419,1.926,.151,(-.376,.19),1242,.228)
    slide('rescue',16.684,1.549,[164,137,199,238,328],.094,.116,.58,.257,.52,.029)
    for j in range(3):
        t=time(2.533-j*.149)
        p=contour(t,[189,312,379,351,332,366,328,291,225,165])*(1+.014*np.sin(38*t+j*.17))
        a=phase(p*[1.,.502,1.992][j])
        reed=np.sin(a+.61*np.sin(a*2.01)+.245*np.sin(a*3.007))
        horn=.736*reed+.24*np.sin(2*a)+.21*np.sin(3*a)+.183*noise(t,163,996)
        wet('rescue',18.317+j*.026,horn*edge(t,.151,.902),[.271,.156,.103][j],(.38-j*.17,-.509))
    for j in range(4):
        air('rescue',18.317+j*.314,1.653,.151-j*.019,(.929,-.912),942+j*326,.181)
    for j in range(23):
        air('rescue',choose(19.176,21.289),choose(.314,.794),choose(.014,.044),(choose(-.24,.85),-.901),choose(724,1791))
    for j,k in enumerate([691,872,971,819]):
        slide('rescue',23.13+j*.152,.194,[k*.62,k,k*.747],.084,-.247+.191*j,.035,.073,.141)
    slide('rescue',25.181,.779,[396,488,715,579,493],.076,.096,.11,.266,.484,.038)

def tune():
    for i,k in enumerate([62,69,74,77,76,65,74,70,64,62]):
        note(.099+i*.328,k,.112 if i%2 else .138,.29*np.sin(1.7*i),.63,'plucks')
    # A lopsided little chase motif. Leave space round the two latches.
    for j,root in enumerate([38,38,43,45,38,46,45,38,43,45,38,37]):
        t=3.566+j*1.035
        if abs(t-10.53)<.52 or abs(t-13.46)<.33:continue
        for k,step in enumerate([0,7,12,15,14,7]):
            note(t+k*.1725,root+step+(0 if k==0 else 12),.122 if not k else .087,
              .323*np.sin(j*3.3+k),.495 if k else .786,'bass' if not k else ('bars' if k%3==0 else 'plucks'))
    for j,k in enumerate([50,57,64,69,72,76,79]):
        note(16.275+j*.264,k,.097,.197,.571,'plucks')
    for j,k in enumerate([50,57,62,69,76,78,81,86]):
        note(19.121+j*.228,k,.115,.563-.147*j,1.047,'bars')
    for j,k in enumerate([66,69,64,62,57,64,66,69,74]):
        note(22.584+j*.391,k,.123,-.291+.061*j,.885,'plucks')
    for j,k in enumerate([38,57,62,66,69,74,78]):
        note(26.351+.054*j,k,.156,.118*np.sin(j*3),1.997,'bass' if not j else 'bells')

if __name__=='__main__':
    crash();route();locks();trumpet();tune()
    f.mixdown('bugs','Uncaught exceptions')
