"""The Paper Mite, an original short stereo score. All time cues are in seconds.

The print shop is the orchestra. Bands of noise and little sprung resonators
make paper, horn scrapes, feet, wing beats, and the postal stamp. The monster
has a pitched, irregular double reed and a moving set of formants. No samples,
speech, recordings, network access or external synthesizer required.
"""
from pathlib import Path
import sys
# Let subprocess and scipy load Python's signal module, not the canal signal rig.
sys.path[:] = [p for p in sys.path if Path(p).resolve() != Path(__file__).resolve().parent]
import subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
import pyloudnorm as pyln

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
END = 22.4
TAU = np.pi * 2
rng = np.random.default_rng(861356)
uniform = rng.uniform
n = round(SR * END)
buses = {k: np.zeros((n, 2)) for k in ('paper', 'monster', 'stampede', 'music', 'rescue')}


def time(s):
    return np.arange(round(SR * s)) / SR


def smooth(x, a, b):
    f = np.clip((x - a) / (b - a), 0, 1)
    return f*f*(3 - 2*f)


def edge(t, attack, release):
    return smooth(t, 0, attack) * smooth(t, t[-1], t[-1] - release)


def contour(t, points):
    return np.interp(t / t[-1], np.linspace(0, 1, len(points)), points)


def phase(freq):
    return np.cumsum(freq) * (TAU / SR)


def unit(x):
    return x / max(.00001, np.sqrt(np.mean(x*x)))


def filt(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def noise(t, lo, hi):
    return unit(filt(rng.normal(size=len(t)), lo, hi))


def wobble(t, hz):
    m = max(3, int(np.ceil(t[-1] * hz)))
    return contour(t, rng.normal(size=m))


def wet(bus, at, sound, amp=1, pan=0):
    start = round(SR * at)
    if start >= n:
        return
    if isinstance(pan, tuple):
        pan = np.linspace(pan[0], pan[1], len(sound))
    a = (np.clip(pan, -1., 1.) + 1) * (np.pi / 4)
    pair = np.column_stack([sound * np.cos(a), sound * np.sin(a)])
    count = min(n - start, len(sound))
    buses[bus][start:start+count] += pair[:count] * amp


def slide(bus, at, length, pitches, level, pan=0, attack=.014, fall=.082, colour=.21, shake=0):
    t = time(length)
    pitch = contour(t, pitches) * (1 + shake * np.sin(t * 54))
    v = phase(pitch)
    y = np.sin(v + colour*.24*np.sin(3.003*v)) + colour*np.sin(2.007*v) + colour*.22*np.sin(v*4)
    y *= edge(t, attack, fall)
    wet(bus, at, y, level, pan)


def knock(bus, at, amp, f=100, pan=0, scale=1, grain=.27):
    t = time(.6*scale)
    t1 = t/scale
    a = phase((f*(.69 + .81*np.exp(-22*t1) + 1.384*np.exp(-172*t1))))
    first = (np.sin(a) + .38*np.sin(1.992*a) + .166*np.sin(3.747*a)) * np.exp(-t1*10.3)
    wood = (noise(t, 310, 2080) + .49*noise(t, 1497, 7961)) * np.exp(-t1*77) * grain
    body = noise(t, 91, 328) * np.exp(-t1*21) * .197
    wet(bus, at, (first + wood + body) * edge(t, .0014, .06), amp, pan)


def air(bus, at, length, level, pan, center, breath=.3):
    t = time(length)
    u = smooth(t, 0, length)
    # Pressure wave with shifting partials.
    a = noise(t, center*.16, center*.7)
    b = noise(t, center*.85, center*1.75)
    c = noise(t, center*1.6, center*4.47)
    s = .53*u*a + .46*(1-u)*b + breath*4*u*(1-u)*c
    wet(bus, at, s*edge(t, length*.63, length*.47)*(1+.119*wobble(t, 26)), level, pan)


def note(at, key, amp, pan=0, ring=.6, timbre='bars', bus='music'):
    freq = 440 * 2**((key - 69)/12)
    t = time(ring)
    tones = {
        'bars': [(1, 1, 4), (2.02,.195,7), (3.984,.318,10), (6.118,.116,17), (9.088,.071,34)],
        'bells': [(1,1,3.7),(1.005,.323,4),(2.018,.289,8),(2.73,.121,12),(4.092,.12,17),(5.29,.067,19)],
        'bass': [(1,.92,6),(2.002,.43,5.4),(3.004,.275,7.26),(4.015,.118,7),(5.022,.117,12),(6.012,.053,16)],
        'plucks': [(j,1/j**.92,4.4+j*.57) for j in range(1,14)]
    }
    y = np.zeros_like(t)
    phi = phase(freq*(1 + .032*np.exp(-122*t) + .0009*np.sin(34*t)))
    for ratio, gain, decay in tones[timbre]:
        if freq*ratio < 13021:
            y += gain * np.cos(ratio*phi + uniform(-.43,.43)) * np.exp(-decay*t/ring)
    y += .091*noise(t, 821, 5189)*np.exp(-164*t)
    wet(bus, at, y*edge(t, .003, min(ring*.2,.11)), amp, pan)


def rip(at, length, level, pan, direction, thick=1):
    # Each broken fibre excites three short resonances in the two sheets.
    # Randomize the rate on two time scales for the slow catch between pulls.
    t = time(length)
    k = t/length
    pressure = (.376 + .491*np.sin(k*np.pi)**.76 + .149*np.cos(k*14.11)) * edge(t,.018,.035)
    tension = np.maximum(.033, 1+.386*wobble(t,24)+.28*wobble(t,103))
    v = phase(thick*(103 + 64*k + 42*direction*(k-.5) + 31*wobble(t,47)))
    clicks = np.maximum(0, np.cos(v))**4
    a = noise(t, 520, 1313)
    b = noise(t, 1438, 3513)
    c = noise(t, 3310, 10215)
    strain = (.15*a+.108*b+.102*c) * (1.06 + clicks*.96) * pressure * tension
    wet('paper', at, strain, level, pan)
    i = 0
    while i < length-.007:
        w = uniform(.57,1.26)
        p = pan[0] + (pan[1]-pan[0])*(i/length)
        if uniform() < .083:
            w *= 1.84
        tt = time(uniform(.011,.049))
        weight = uniform(.67,1.321)
        short = np.exp(-tt*uniform(112,324))*edge(tt,.00039,.004)
        hz = uniform(361,1093)*weight
        tone = .482*np.sin(TAU*hz*tt)+.23*np.sin(TAU*1.877*hz*tt)
        s = short*(.296*noise(tt, 218, 6200)+.427*noise(tt, 1052, 3361)+tone)
        wet('paper', at+i, s, level*w*(.412+.616*pressure[int(i*SR)]), p+uniform(-.21,.21))
        i += uniform(.0026,.0111)/(thick*(.7+.53*i/length))
    for s in (-1, 1):
        air('paper', at+length*.522, length*.78, level*.34, (s*.09, s*.68), 628,.26)

def voice(at, length, pitches, level, pan=0, anger=1):
    t=time(length)
    pitch=contour(t,pitches)*(1 + .036*wobble(t,35)+.023*wobble(t,214) + .025*np.sin(56*t))
    # Phase-locked subharmonics and a disagreeing second reed.
    a=phase(pitch)
    b=phase(.493*pitch*(1+.061*wobble(t,38)))
    rasp=contour(t,[.31,.73,1,.786,.595,.48,.13])*anger
    grain=noise(t, 61, 2961)
    reed=np.tanh(2.66*np.sin(a+rasp*(.59*np.sin(b)+.082*grain+.267*np.sin(a*1.993))))
    second=np.tanh(3.278*np.sin(b+.22*np.cos(a)+.116*rasp*grain))
    breath=unit(filt(grain, 512, 2911))
    base=reed+.55*second+.351*rasp*grain+.086*breath
    mid=(unit(filt(base, 249, 394))*.33+unit(filt(base, 414,586))*.379)
    high=(unit(filt(base,747,1038))*.213+unit(filt(base, 1278,1651))*.136)
    vowel=contour(t,[0,.096,.551,.929,.611,.571,.394,.161,0])
    song=.42*np.sin(b)+.681*reed+.403*np.sin(a)+mid*(1.1-.45*vowel)+high*(.39+vowel)*anger
    song+=.144*breath*rasp
    song*=.89+.103*np.sin(phase(23.117+13.536*wobble(t,18))*2)+.143*wobble(t,18)
    song=np.tanh(song*.836)*edge(t,.133,min(.334,length*.27))
    song*=contour(t,[.28,.699,.962,1,.879,.811,.686,.547,.281])
    wet('monster',at,song,level,pan)


def paper_drama():
    # A high clock chime, a soft pressure build and a scratch at the window.
    note(.046,78,.187,-.412,1.759,'bells')
    note(.423,74,.131,-.283,1.711,'bells')
    note(1.079,70,.121,.241,1.483,'bars')
    note(1.184,58,.091,.359,1.393,'plucks')
    air('paper',.274,1.98,.047,(-.649,.51),983)
    t=time(5.991)
    rumble=noise(t,38,162)
    wet('monster',.391,rumble*edge(t,2.218,1.054)*(.77+.32*wobble(t,7)),.039)
    for at,length,amp,pan,d in [
        (1.864,.291,.148,(0,.161),1),(2.608,.521,.236,(.145,-.266),-1),
        (3.582,.321,.217,(-.043,-.362),1),(4.152,.316,.233,(.071,.331),-1),
        (4.946,.687,.406,(-.231,.39),1),(5.843,.639,.469,(.359,-.366),-1),
        (9.333,.185,.112,(-.262,-.536),-1),(10.599,.174,.131,(.267,.544),1),
        (16.092,.235,.158,(-.101,-.629),-1),(16.54,.292,.173,(.157,.597),1)]:
        rip(at,length,amp,pan,d,uniform(.879,1.096))
    for at,amp,f,p in [(2.052,.201,166,.054),(2.889,.236,128,-.096),
                 (3.85,.42,107,-.338),(4.392,.39,115,.344),(5.59,.596,96,-.19),
                 (5.92,.251,117,.266),(6.402,.788,82,.131),
                 (9.474,.326,129,-.385),(10.734,.377,114,.403),(11.938,.419,82,-.071)]:
        knock('paper',at,amp,f,p,1.136,.566)
    slide('paper',2.16,.371,[307,345,382,337,319],.046,.17,.053,.122,.43,.05)
    slide('paper',4.433,.681,[192,185,191,314,392,424],.074,(-.288,.238),.105,.114,.51,.063)
    voice(2.643,.921,[59,67,71,89,83,69,49],.247,-.073,.72)
    voice(4.566,1.182,[57,64,75,82,86,71,82,95,98],.222,(.113,-.068),.741)
    air('monster',5.66,.87,.277,(.47,-.41),462,.781)
    # Two outbursts separated by wary sniffs and the taps of individual claws.
    voice(6.29,2.252,[63,73,104,117,112,99,82,86,71,65,57,48],.553,(-.073,.11))
    voice(6.521,1.894,[99,130,144,132,129,104,97,71],.152,(.27,-.35),1.122)
    for at,p in [(9.144,-.359),(10.362,.408)]:
        air('monster',at,.288,.169,p,812,.374)
        air('monster',at+.131,.362,.161,(p,p*.37),461,.501)
        voice(at+.116,.546,[73,98,133,124,91,72],.241,p,.842)
    for anchor in [8.575,11.053]:
        for v in range(3):
            knock('monster',anchor+.128*v,.121+.019*v,419-33*v,(-1 if anchor<10 else 1)*.389,.307,.625)
    air('monster',11.166,.651,.157,(.336,-.229),392,.641)
    voice(11.49,1.662,[72,92,123,110,95,81,89,97,63,56],.487,(.145,-.121),1.113)
    voice(13.588,.856,[67,83,77,79,111,151,161],.227,(-.071,-.243),.663)


def run():
    # Eighteen tiny mail carriers. Each uneven pair of steps is slightly
    # different, with the second foot lighter than the first.
    sizes = [1.054,.928,1.118,.827,1.162,1.039,.862,1.147,.914]
    for sign,queue in [(-1,[5.864,6.597,7.221,8.881,9.603,10.744,12.201,13.172,14.109]),
                       (1,[6.109,6.937,8.161,9.128,10.461,11.189,12.142,13.531,14.412])]:
        for i,at in enumerate(queue):
            speed=7.632*(16/9)*.386*(1+.048*np.cos(6.723*i+sign*.689))
            pace=speed/max(1.859*sizes[i],speed/3.603)
            half=.5/pace
            f=(336 if i%3 else 237)/sizes[i]
            start=half*(1-((i*2.412+sign)/np.pi)%1)
            for j,u in enumerate(np.arange(start,2.76,half)):
                energy=smooth(u,.287,.786)*smooth(u,2.827,1.674)
                amp=(.067 if j%2 else .093)*uniform(.82,1.172)*energy
                p=sign*(.122+.78*u/2.79)
                knock('stampede',at+u,amp,f*uniform(.921,1.068),p,.242,.811)
    for at,sign in [(3.369,-1),(3.632,1),(6.27,1),(6.482,-1),(16.991,1),(17.183,-1)]:
        for j in range(9):
            amp=(.071 if j%2 else .093)*np.sin(np.pi*j/9)
            knock('stampede',at+.177*j,amp,uniform(162,232),sign*(.16+.049*j),.37,.671)
    for at,pan,pitch in [(3.248,-.29,364),(3.67,.5,599),(4.679,.713,412),(5.013,-.542,497),
                  (6.649,-.431,576),(6.849,.537,531),(7.83,-.669,417),(8.721,.6,311),
                  (9.69,-.559,487),(10.93,.637,441),(12.068,-.5,481),(12.426,.66,609),
                  (13.038,-.74,421),(16.926,.4,471)]:
        slide('stampede',at,.201,np.array([1,1.34,1.48,1.361,1.29])*pitch,.058,pan,.019,.061,.38,.021)
        slide('stampede',at+.216,.113,[pitch*1.23,pitch*1.39,pitch*.951],.041,pan+.138,.014,.057,.41)
    # The water breaks around the diving whale.
    for at in (6.928,8.294,12.218,13.134):
        air('stampede',at,.737,.107,(-.6,-.786),1591,.369)
        for j in range(9):
            f=uniform(516,1261)
            slide('stampede',at+.088+j*.052,.092,[f*.649,f,f*1.436],.019,uniform(-.94,-.414),.002,.071,.073)


def chase():
    # A quick pizzicato ostinato. Two half-bar gaps leave room for each rip.
    for i,(at,root) in enumerate([(2.211,38),(3.357,38),(4.502,34),(5.648,33),(6.793,38),
           (7.939,38),(9.084,43),(10.23,41),(11.375,34),(12.521,33),(13.666,38)]):
        stressed= i in (4,5,8)
        amp=.052 if stressed else .087
        for j,degree in enumerate([0,12,7,12,0,15,12,7]):
            if (i in (2,3,10) and j>=4) or (not i and j in (1,2,3,5)):continue
            x=at+j*.14318
            if j%4==0:
                note(x,root+degree,amp*1.712,-.102,.443,'bass')
                note(x+.02,root+degree+12,amp*.511,.218,.243,'plucks')
            else:
                note(x,root+degree+12,amp*(.91 if j%2 else .74),.242*np.cos(i+j),.193,'plucks')
        if i in [1,4,5,6,7,8]:
            for j,d in enumerate([19,17,15,19]):
                note(at+.291*j,root+d+12,amp*.834,-.296,.361,'bars')


def rescue():
    for j in range(5):
        # The wings leave a soft flutter travelling from left to centre.
        pan=-.714+.141*j
        air('rescue',12.874+.311*j,.211,.108,pan,1071,.631)
        air('rescue',13.011+.311*j,.112,.074,pan,1711,.36)
    for j,key in enumerate([62,69,74,76,81,83,86,90]):
        note(12.915+j*.186,key,.094+(j%3==0)*.044,-.71+.088*j,.699,'bells','rescue')
    slide('rescue',13.861,.715,[721,1049,1221,1391,1284,944,489],.039,(-.473,-.03),.236,.096,.065)
    air('rescue',14.09,.47,.236,(-.399,0),962,.231)
    # Letter hits the shield, then a little metallic wobble.
    knock('rescue',14.548,.772,132,.043,1.12,.811)
    knock('rescue',14.569,.486,518,-.116,.394,.731)
    for j,key in enumerate([76,81,88]):
        note(14.576+.011*j,key,[.226,.169,.081][j],.11,j*.116+.994,'bells','rescue')
    t=time(1.056)
    a=phase(242+104*np.sin(t*63.2+.36)*np.exp(-3.42*t)+115*np.exp(-6.3*t))
    y=np.sin(a)+.32*np.sin(a*2.038)+.128*np.sin(a*3.617)
    wet('rescue',14.631,y*np.exp(-t*4.262)*edge(t,.012,.161),.181,(-.136,.24))
    for j,key in enumerate([90,86,88,93,88,86,93]):
        note(14.893+j*.142,key,.06,.628*np.sin(.8*j),.519,'bars','rescue')
    voice(15.161,.816,[129,119,141,106,93,83,78],.174,(.173,-.096),.65)
    for at,p in ((15.817,-.396),(16.259,.579),(16.683,-.303)):
        knock('rescue',at,.234,161,p,.712,.246)
    slide('rescue',16.024,1.204,[618,687,633,494,353,213,143,85,57],.128,(.151,-.133),.086,.222,.257,.03)
    air('rescue',16.261,.975,.167,(.187,-.331),439,.49)
    knock('rescue',17.103,.297,83,0,1.249,.254)
    for side in [-1,1]:
        air('rescue',17.046,1.117,.134,(side*.783,0),847,.614)
    # Golden stitches. Accelerating the last few clicks gives the seam snap.
    for j in range(26):
        k=j/25
        x=17.625+1.021*(1-(1-k)**1.344)
        knock('rescue',x,.088,451+423*k,(-1)**j*(1-k)*.523,.183,.823)
        if j%3==0:
            note(x,62+round(24*k),.054,(-1)**j*.143,.153,'bars','rescue')
    air('rescue',18.321,.306,.19,(-.191,.153),439,.27)
    knock('rescue',18.635,.607,147,.012,.949,.789)
    knock('rescue',18.659,.359,304,0,.427,.441)
    t=time(.119)
    wet('rescue',18.672,noise(t, 1168, 6598)*np.exp(-44*t)*edge(t,.003,.037),.104,.091)
    for at,key,pan in [(18.681,62,-.344),(18.776,69,.245),(18.879,74,.401),
                       (19.087,78,-.13),(19.314,81,.292),(19.477,86,-.187),
                       (19.936,81,.141),(20.21,78,.274),(20.413,81,-.172),(20.592,86,.091)]:
        note(at,key,.169 if key<86 else .104,pan,1.349 if at<20 else 1.693,'bells','rescue')
    for at,key in [(18.647,38),(19.088,45),(19.479,50),(19.94,45),(20.381,38)]:
        note(at,key,.211,-.11,.971,'bass','rescue')
    air('rescue',19.692,.393,.092,(.11,.637),1922,.357)
    for k in [50,57,62,66,69]:
        note(20.52+(k-50)*.005,k,.088,(k-58)/39,1.612,'plucks','rescue')

def score(seconds, tracks, seed):
    global END, n, buses, rng, uniform
    END = seconds
    n = round(SR*END)
    rng = np.random.default_rng(seed)
    uniform = rng.uniform
    buses = {k: np.zeros((n, 2)) for k in tracks}


def mixdown(stem='cve',title='The Paper Mite'):
    meter=pyln.Meter(SR)
    mix=np.zeros((n,2))
    for name,a in buses.items():
        print('%-10s %5.1f LUFS, peak %5.3f' % (name, meter.integrated_loudness(a), np.max(abs(a))))
        mix+=a
    t=time(1.318)
    room=np.zeros_like(mix)
    for ch in (0,1):
        # Asymmetric wooden walls above the canal.
        ir=noise(t,154,5047)*np.exp(-6.81*t)*edge(t,.047,.219)
        ir*=.146/np.linalg.norm(ir)
        for gap,gain in [(.027,.109),(.042,.092),(.079,.061),(.127,.03)]:
            ir[round((gap+uniform(-.003,.003))*SR)]+=gain
        source=mix[:,ch]*.53+mix[:,1-ch]*.47
        room[:,ch]=signal.fftconvolve(source,ir)[:n]
    mix+=room
    for ch in (0,1):
        mix[:,ch]=filt(mix[:,ch],35,16993,3)
    # Keep transients. A stereo-linked, look-ahead peak limiter with a soft
    # knee takes the tops off only the strongest bursts.
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    mix*=10**((-17.9-meter.integrated_loudness(mix))/20)
    peak=maximum_filter1d(np.max(np.abs(mix),axis=1),size=round(SR*.038))
    top=uniform_filter1d(np.maximum(.782,peak),size=round(SR*.022))
    mix*=np.minimum(1,.782/top)[:,None]
    mix*=edge(time(END),.017,.464)[:,None]
    print('master %5.1f LUFS, peak %5.3f' % (meter.integrated_loudness(mix), np.max(abs(mix))))
    assert mix.shape==(n,2) and np.all(np.isfinite(mix)) and np.max(np.abs(mix))<.91
    master=ROOT/'studies'/f'{stem}-score.wav'
    dither=rng.uniform(-.5,.5,mix.shape)+rng.uniform(-.5,.5,mix.shape)
    wavfile.write(master,SR,np.rint(mix*32767+dither).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(master),'-codec:a','libmp3lame','-b:a','192k',
                    '-metadata',f'title={title}','-metadata','album=Lantern Post',
                    str(ROOT/f'lantern-post-{stem}.mp3')],check=True)


if __name__=='__main__':
    paper_drama()
    chase()
    run()
    rescue()
    mixdown()
