"""Quiet location beds. All sources and transients are synthesised."""
from bank import *

def bubble(hz,d,weight,brightness=1):
    u=line(d)
    phase0=phase(hz*(1+.23*np.exp(-61*u)+.36*u/d))
    return weight*window(u,.00061,.007)*np.exp(-4.3*u/d)*(
        .8*np.sin(phase0)+.127*brightness*np.sin(phase0*1.994)+.038*np.sin(phase0*3))

def water(length,side):
    t=line(length+.84)
    n1=breeze(t,.724);n2=breeze(t,2.621)
    deep=white(t,89,545)*(.726+.19*breeze(t,1.13))
    pebbles=white(t,531,1447)*(.517+.038*n1+.146*n2)
    spray=white(t,1631,4780)*(.146+.079*np.tanh(n2*1.11))
    x=(deep+pebbles+spray)*(.931+.174*np.tanh(.754*n1+.495*np.sin(t*1.92+side)))
    for _ in range(int(length*126)):
        base=2**rnd(7.45,11.76)
        duration=rnd(.014,.041)*(810/base)**.51
        place(x,rnd(0,t[-1]),bubble(base,duration,rnd(.38,1.117)*(650/base)**.327))
    # A wavelet laps at the posts. The wash is always followed by the
    # much sharper sound of small droplets falling back through the air.
    for start in np.arange(.007,t[-1],2.374+side*.473):
        at=start+rnd(-.258,.251)
        u=line(rnd(.77,1.71))
        wash=(white(u,213,663)*.595+white(u,636,3381)*.321+white(u,3201,6074)*.084)
        wash*=window(u,u[-1]*.577,u[-1]*.531)*(.89+.126*breeze(u,38))
        place(x,at,wash)
        for _ in range(8):
            place(x,at+u[-1]*rnd(.441,.993),bubble(rnd(310,1821),rnd(.054,.134),rnd(1.58,3.791)))
    return x

def branches():
    t=line(15.62)
    a=breeze(t,.451);b=breeze(t,1.736)
    s=.73+.584*np.tanh(.892*a+.347*b+.184*np.cos(2.31*t))
    x=white(t,72,248)*(.512+.076*s)+white(t,247,681)*.229
    x+=s*white(t,467,1063)*.238
    x+=s**2*white(t,1584,5497)*.054*(.844+.165*breeze(t,13.8))
    for _ in range(489):
        at=rnd(0,t[-1]);d=rnd(.009,.266);u=line(d);f=rnd(700,5083)
        place(x,at,(white(u,f*.79,f*1.301)+white(u,f*.97,f*1.058)*.31)*
              window(u,.18*d,.991*d),s[int(at*SR)]**2*rnd(.011,.128))
    keep('leaves',x,1.473)
    t=line(10.591)
    x=.913*white(t,81,527)+.627*white(t,487,1789)+.329*white(t,2000,7914)
    x*=1+.072*breeze(t,4.207)+.108*breeze(t,.883)
    keep('falls',x,.617)

def twilight():
    t=line(16.271)
    x=.416*white(t,137,521)+.061*white(t,1131,4209)
    x*=.76+.139*breeze(t,.62)
    for j,hz in enumerate([1823,2517,2941,3748,4561]):
        chirp=.5+.5*np.sin(phase(rnd(19,39)+.473*breeze(t,1.33)))
        phase0=phase(hz*(1+.003*breeze(t,7.77)+.016*chirp))
        s=np.maximum(.057,np.tanh(.443+.588*breeze(t,1.134+j*.377)))
        x+=(.339/(1+j*.45))*(.1+chirp**1.81)*np.sin(phase0)*s
    keep('reeds',x,1.124)
    # A small two-part pond call, pitched very differently from a bird.
    t=line(.776)
    x=np.zeros_like(t)
    for i in range(2):
        u=line(.233+.018*i)
        f=phase(curve(u,np.array([973,1078,1165,1099,976,804])*(.848-.076*i)))
        attack=1+.509*np.sin(phase(47+21*np.sin(u*11+.03)))
        place(x,.004+i*.229,window(u,.066,.164)*attack*(np.sin(f)+.448*np.sin(f*.504)+.367*np.sin(f*1.463)),.93-.241*i)
    keep('pond',x)

def birds():
    for j,notes in enumerate([
      [(0,.296,2344,3391,2960),(.344,.179,3087,2534,2119),(.533,.102,2483,2911,2107)],
      [(0,.157,2873,1718,1967),(.263,.127,3214,2433,1739),(.477,.086,2727,2383,2309)],
      [(0,.257,1349,1886,1563),(.258,.16,1467,2016,1379),(.416,.342,1384,2631,1541),(.829,.096,1637,2140,1778)],
      [(0,.465,1056,1312,1219),(.612,.312,917,1168,1001)]]):
        x=np.zeros(round((notes[-1][0]+notes[-1][1]+.503)*SR))
        for i,(at,d,lo,mid,hi) in enumerate(notes):
            t=line(d)
            a=phase(curve(t,[lo,mid*.96,mid,hi])*(1+.011*np.cos(t*121)+.004*breeze(t,37)))
            y=np.sin(a+.08*np.sin(a*.498))+.128*np.sin(2.027*a)+.071*white(t,lo*.7,hi*1.673)
            y*=window(t,.241*d,.612*d)*(.868+.121*np.sin(t*(162 if j<3 else 29)))
            place(x,at,y,rnd(.763,1))
            place(x,at+.134,y*.174)
            place(x,at+.267,y*.094)
        keep('bird'+str(j),x)
    for j in range(2):
        t=line(.376)
        x=phase(curve(t,[304,403,412,311,213])*(.89+.177*j+.074*breeze(t,39)))
        y=band(np.tanh(3.74*np.sin(x+.256*np.sin(x*.517))+.414*white(t,250,2613)),342,2437)
        keep('quack'+str(j),y*window(t,.017,.252))

def water_burst():
    for j in range(3):
        t=line([.268,.887,1.571][j])
        big=t[-1]
        x=.718*white(t,92,357)+white(t,479,1471)+.671*white(t,1463,5762)
        x*=window(t,.016*big,.914*big)*np.exp(-3.749*t/big)*(.842+.19*breeze(t,29))
        for i in range(89+28*j):
            at=rnd(.004,.51*big)
            place(x,at,bubble(2**rnd(7.5,11.39),rnd(.032,.164),rnd(.244,1.137)*np.exp(-1.172*at/big)))
        keep(['dip','splash','wake'][j],x)
    t=line(1.852)
    y=white(t,159,604)*.641+white(t,797,2713)*.404+white(t,3106,7031)*.146
    y*=window(t,.127,1.275)*(.914+.14*breeze(t,10))
    a=phase(curve(t,[141,237,334,392,369,359,299])*(1+.013*breeze(t,16)))
    y+=(np.sin(a)+.337*np.sin(2.001*a)+.109*np.sin(4.003*a))*window(t,.214,1.11)*.907
    keep('spout',y)
    for n in range(2):
        t=line(1.193+n*.187)
        y=white(t,142,771)*.623+white(t,726,2934)*.98+white(t,3016,8674)*.35
        y*=window(t,.156,1.043)*np.maximum(.013,.557+.54*np.sin(t*(42.336+17*n)))**2.753
        keep(('flutter','paper')[n],y)

def record():
    keep('canalL',water(13.279,-1),.84)
    keep('canalR',water(14.869,1),.84)
    branches();twilight();birds();water_burst()
