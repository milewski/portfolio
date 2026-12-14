"""The little organ on the north rail. Dry pipes, silk, brass and rope.
The score and the ten pallet valves both read web/nocturne.js. Record
individual notes here so that scrubbing cannot leave a long recording
playing over a new camera angle.
"""
from bank import line,curve,white,phase,keep,window,tau,np,rnd,breeze,place,ramp

def flue(name,note,length,colour):
    # A wooden stopped pipe. The initial chiff settles to an odd-harmonic
    # wind tone. A faint second rank beats against the main one.
    t=line(length)
    f=440*2**((note-69)/12)
    breath=1+.001*breeze(t,18)+.0024*np.sin(tau*5.27*t)
    p=phase(f*breath*(1-.026*np.exp(-97*t)+.0025*np.exp(-27*t)))
    air=white(t,773,3363)
    hiss=white(t,2.36*f,4.1*f)
    chiff=(.21*hiss+.11*air)*np.exp(-57*t)
    flutter=.986+.036*breeze(t,14)
    pipe=.847*np.sin(p)+.176*np.sin(p*1.003+.273)
    pipe+=.109*np.sin(2*p-.053)+.18*colour*np.sin(3*p+.31)+.048*np.sin(5*p+.073)*np.exp(-8*t)
    body=pipe*flutter+.011*air+.018*hiss
    key=.15*np.sin(phase(f*(.417+.089*np.exp(-98*t))))*np.exp(-51*t)
    env=window(t,.038,.139)*(.811+.167*np.exp(-13*t))
    x=body*env+(chiff+key)*window(t,.003,.034)
    place(x,length-.124,white(line(.118),418,1163)*window(line(.118),.009,.099),.019)
    keep(name,x)

def record():
    flue('bourdon',57,.689,.853)
    flue('flute',74,.531,.687)
    flue('piccolo',81,.311,.653)
    # Soft winding key, a three-note sound from the swivel escapement.
    t=line(.692)
    ratchet=phase(9+16*np.sin(t*tau*.699)**2)
    tremolo=(.5+.5*np.cos(ratchet))**7
    ticks=tremolo*(.52*white(t,546,2493)+.261*np.sin(phase(598+18*breeze(t,21))))
    key=white(t,135,366)*.088
    keep('escapement',(ticks+key)*window(t,.087,.213))
    t=line(.521)
    x=np.zeros_like(t)
    for i,(f,l) in enumerate([(1458,.57),(2261,.39),(3208,.301),(4413,.123),(922,.069)]):
        x+=l*np.sin(f*tau*t)*np.exp(-(10+6*i)*t)
    x+=.304*white(t,756,4482)*np.exp(-163*t)
    y=x.copy()
    place(x,.055,y,.403)
    keep('shackle',x*window(t,.002,.04))
    # Gusts in the canopy, separate from the drone and the forest loops.
    t=line(1.115)
    slip=curve(t,[0,.065,.308,.771,.617,.298,.819,1,.561,.114,.085,.013,0])
    w=white(t,153,441)*.212+white(t,451,1108)*.173+white(t,1134,4814)*.123
    keep('taffeta',w*slip*(1+.356*breeze(t,19))*window(t,.029,.081))
    t=line(.373)
    pull=phase(curve(t,[183,248,344,446,401,358,293,274,238]))
    keep('hemp',(.41*np.sin(pull)+.19*np.sin(2.001*pull)+.384*white(t,412,2285))*
         curve(t,[0,.09,1,.319,.571,.114,.096,0])*(.887+.186*breeze(t,43)))
