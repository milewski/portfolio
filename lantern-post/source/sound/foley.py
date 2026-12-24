"""Diegetic animation cues. One physical gesture per take, dry at the mic."""
from bank import *

def clack(pitch,weight=1,damping=1,grain=.5):
    t=line(.37*damping)
    onset=phase(pitch*(1+.517*np.exp(-132*t)+.572*np.exp(-317*t)))
    base=sum(a*np.sin(onset*f+.169*i)*np.exp(-r*t/damping) for i,(f,a,r) in enumerate(
      [(1,.727,23),(1.823,.68,45),(3.203,.534,76),(4.971,.328,106),(9.227,.187,121)]))
    scuff=white(t,531,3192)*np.exp(-94*t/damping)+white(t,1783,11416)*np.exp(-232*t/damping)
    return weight*window(t,.00051,.021)*(base+scuff*grain)

def wood():
    for j in range(3):
        t=line(.288)
        x=np.zeros_like(t)
        place(x,.002,clack(221+24*j,.823,.511,.51))
        place(x,.083+.013*j,clack(351+25*j,.523,.437,.438))
        x+=white(t,1036,4373)*window(t,.007,.141)*.057*np.exp(-8*t)
        keep('hoof'+str(j),x)
        x=.55*white(t,211,777)*window(t,.007,.088)*np.exp(-25*t)
        x+=white(t,1456,6241)*.836*window(t,.027,.151)*np.exp(-27*t)
        place(x,.014,clack(137+12*j,1,.542,.599))
        for i in range(21):
            place(x,rnd(.004,.154),clack(rnd(297,576),.091,.173,.833))
        keep('step'+str(j),x)
    # Two-stage impacts for the pallets and the hoist release catch.
    for name,pitch,rate,tilt in [('wood',131,1.361,.272),('tray',217,.723,.631),('lock',416,.513,.611),
                                  ('board',532,.496,.419),('switch',617,.314,.371),('stop',196,.519,.573)]:
        t=line(.697*rate);x=np.zeros_like(t)
        place(x,.003,clack(pitch,1,rate,tilt))
        place(x,.016+.018*rate,clack(pitch*.794,.493,rate,tilt+.054))
        place(x,.084*rate,clack(pitch*1.113,.213,rate*.811,.35))
        if name in ('lock','board','switch'):
            x+=.313*np.sin(t*tau*pitch*4.13)*np.exp(-t*33.81)
        if name=='wood':
            for i in range(8):place(x,rnd(.023,.124),clack(rnd(134,728),.15,.67,.86))
        keep(name,x)
    for j in range(5):
        t=line(.236);x=np.zeros_like(t)
        place(x,.001,clack(371+j*31,1,.303,.382))
        place(x,.01,clack(114+19*j,.234,.466,.337))
        place(x,.073+rnd(-.011,.018),clack(477+37*j,.439,.232,.491))
        x+=np.sin(tau*(1279+119*j)*t)*np.exp(-t*61)*.144
        keep('key'+str(j),x)
    for i in range(2):
        t=line(.274+.094*i)
        y=white(t,1181,8234)*(.763+.216*breeze(t,114))
        y+=white(t,7860,13192)*.412
        y*=window(t,.004,.234+.073*i)*np.exp(-6.143*t)
        place(y,0,clack(710+171*i,.437,.223,.732))
        for k in range(9):
            place(y,rnd(.001,.121),clack(rnd(1822,2872),.093,.057,1.162))
        keep('flux'+str(i),y)

def bell():
    for i,(name,n,d) in enumerate([('tower',62,4.28),('time',69,3.417),('handbell',83,1.363),('glass',88,1.967),
                                   ('coin',93,.608),('knock',74,1.389)]):
        t=line(d);f=440*2**((n-69)/12)
        group=[(.501,.234,4.01),(1,.96,4.33),(1.003,.39,4.7),(1.194,.19,9.9),(1.506,.263,6.65),
            (1.977,.398,9.8),(2.417,.181,15.78),(2.937,.258,12.32),(4.061,.165,23),(6.047,.117,18.6)]
        ph=phase(f*(1+.00493*np.exp(-37*t)))
        x=sum(a*np.sin(ph*r)*np.exp(-q*t/d) for r,a,q in group)
        x*=window(t,.004,.091)
        place(x,.001,clack(f*1.041,.316,.341,.391))
        keep(name,x)
    for name,notes in [
            ('arm',[69,76,81]),('sync',[81,86]),('home',[81,76,69]),
            ('test',[76,81,85,88]),('fix',[86,90,93]),('tick',[89])]:
        x=np.zeros_like(line(.433+len(notes)*.107))
        for j,n in enumerate(notes):
            t=line(.301 if name!='tick' else .092);v=t*440*2**((n-69)/12)*tau
            sig=(np.sin(v)+.173*np.sin(2.002*v)+.109*np.sin(3*v))
            u=window(t,.006,.077)*(.924*np.exp(-10.47*t)+.062)
            place(x,.104*j,sig*u)
            if name!='tick':place(x,.084+.104*j,sig*u,.101)
        keep(name,x)

def loops():
    # Wheel axle, wire, pulleys, steam and stone. Their individual gain,
    # playback rate, direction and occlusion are driven in the web mixer.
    for i,(label,f) in enumerate([('lift',213),('stepper',378),('belt',86),('drive',139),
                                  ('pulley',242),('cooling',114)]):
        t=line(3.116+.365*i)
        a=phase(f*(1+.002*breeze(t,16)+.0124*np.sin(t*2.241+i)+.008*breeze(t,1.263)))
        b=phase(f*(1.011+.012*np.cos(t*4.771)+.021*breeze(t,2)))
        hi=(.617*np.sin(a)+.41*np.sin(a*2.012)+.118*np.sin(b*5.042)+.134*np.sin(3.97*b+.45*np.cos(.211*a)))
        lo=(.716*np.sin(a*.5)+.317*np.sin(b*.5)+.213*np.sin(3.02*a*.5))
        gear=np.maximum(0,np.sin((2.527+.234*i)*tau*t))**18
        x=white(t,193,1941)*.34+white(t,58,427)*.429+white(t,1687,6533)*.099
        x+=hi*[.673,.78,.459,.302,.47,.161][i]+lo*[.376,.23,.387,.35,.54,.419][i]
        x*=.836+.082*breeze(t,12)+gear*[.228,.199,.339,.37,.337,.024][i]
        if i in (2,3,4):
            for at in np.arange(0,t[-1],.168-.031*(i-2)):
                place(x,at,clack(rnd(141,497),rnd(.076,.527),.279,.751))
        keep(label,x,.367)
    for i,(label,n) in enumerate([('cart',24),('wheel',4),('mill',6),('cable',12)]):
        t=line(4.702+i*.519)
        rate=rnd(1.15,2.385)
        x=.431*white(t,87,271)+.163*white(t,384,1783)
        x*=.644+.167*np.cos(t*rate*tau)+.14*breeze(t,13)
        for at in np.arange(0,t[-1],1/n):
            j=rnd(.823,1.13)
            place(x,at+rnd(0,.28/n),clack(rnd(94,321),.24+.43*np.sin(rate*at)**2,j*.537,.581))
            if i==1:
                place(x,at+.057,takes['dip'][0],1.174)
        for at in np.arange(0,t[-1],.791+.173*i):
            u=line(rnd(.061,.427));a=phase(rnd(171,582)*(1+.074*breeze(u,19)))
            y=.661*np.sin(a)+.417*np.sin(3.01*a)+.293*white(u,342,2371)
            place(x,at,y*window(u,u[-1]*.39,u[-1]*.619),rnd(.091,.31))
        keep(label,x,.601)
    t=line(.851)
    a=phase(curve(t,[392,691,719,613,239])*(1+.043*breeze(t,26)))
    y=.725*np.sin(a)+.37*np.sin(a*2.011)+.29*white(t,166,1876)
    y*=window(t,.076,.244)*(.851+.146*np.sin(a*.077))
    place(y,.722,clack(267,.697,.277,.671))
    keep('servo',y)

def motors():
    # Take A and B model opposite pairs of independently commutated rotors.
    # The slow beating, blade pass and motor whistle are separate from the
    # turbulent downwash. The live flight controller can pitch each pair.
    for j,label in enumerate(['rotorL','rotorR']):
        t=line(4.673+.556*j)
        x=np.zeros_like(t)
        hiss=white(t,289,2729)*.147+white(t,2667,7327)*.053
        for i in range(2):
            rpm=(73.1+1.051*j+.62*i)*(1+.0017*breeze(t,35)+.007*breeze(t,4.61)+.006*np.cos(t*8.23+j+1.7*i))
            a=phase(rpm)+.43*i
            chopper=(1+.19*np.sin(3*a)+.097*np.cos(6*a+.18))
            whine=(np.sin(a*6+.147*np.sin(a))+.61*np.sin(a*12.005))*.093
            tone=np.sin(a*.999)*.24+.408*np.sin(a*3)+.143*np.sin(a*2)+.081*np.sin(a*9-.431)
            x+=(tone+whine+.529*hiss*chopper)*(.723+.081*breeze(t,29.71))
        x+=.369*white(t,82,391)+.148*white(t,429,1538)
        keep(label,x,.731)
    t=line(6.019)
    x=white(t,63,599)+.231*white(t,416,2436)+.091*white(t,2441,4917)
    keep('wind',x*(.863+.089*breeze(t,16)+.115*breeze(t,3)),.589)

def record():
    wood();bell();loops();motors()

def character():
    for j,(label,notes,sec) in enumerate([
        ('trunk',[197,278,351,397,376,313,238,201],.689),
        ('brass',[314,371,528,567,529,504,427,341],.491),
        ('bleat',[251,323,337,318,293,275],.438),
        ('signal',[235,278,281,280,276,275,244],1.81),
        ('peep',[484,651,729,712,614],.211)]):
        t=line(sec)
        pitch=curve(t,notes)*(1+.021*np.sin(47*t)+(.002 if label=='signal' else .017)*breeze(t,60))
        f=phase(pitch)
        nasal=.16 if j==1 else .061
        x=np.tanh(1.66*np.sin(f+nasal*np.sin(f*.496)+.024*white(t,212,2437)))
        y=.41*np.sin(f*1.993)+.226*np.sin(f*3.188)+.188*np.sin(f*3.975)
        body=.21*white(t,311,1498)+.066*white(t,1244,5382)
        if j==3:
            x=.814*np.sin(f)+.581*np.sin(f*1.498)+.272*np.sin(f*.51)+.126*body
        else:
            x=.894*x+y+body
        x*=window(t,.166*sec,.371*sec)*(.846+.139*np.sin(t*(21+8*j)))
        keep(label,x)
