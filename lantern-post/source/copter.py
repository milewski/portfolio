"""Kite. A printed four-duct mail quad for the lantern district.

All structural parts are editable Blender cages. The flight deck and rotors
form a second assembly. They can be set down as one piece by Ferris.
"""
from shops import *
from u1 import FILAMENT
cream='fff1c9'
shell='169d9b'
deep='105666'
carbon='19283e'
rim='7eecce'
clay='f17624'
sunset='ff8145'
brushed='a9bdc8'
board='0e4756'
signal='6fffea'
contact='f9bf5e'
centers=[(-.268,-.224),(.268,-.224),(.268,.224),(-.268,.224)]

def rolled_ring(ri,ro,lo,hi,bevel,c,slot=None):
    # Continuous spun, closed cross-section with control rings along the bevels.
    b=bevel
    circles=[(ri+b,lo),(ro-b,lo),(ro-.26*b,lo+.26*b),(ro,lo+b),
             (ro,hi-b),(ro-.26*b,hi-.26*b),(ro-b,hi),(ri+b,hi),
             (ri+.26*b,hi-.26*b),(ri,hi-b),(ri,lo+b),(ri+.26*b,lo+.26*b)]
    n=60
    angles=np.linspace(0,tau,n,endpoint=False) if slot is None else np.linspace(slot+.236,slot+tau-.236,n)
    data=[(r*cos(a),r*sin(a),z) for r,z in circles for a in angles]
    faces=[]
    for i in range(len(circles)):
        h=(i+1)%len(circles)
        for j in range(n if slot is None else n-1):
            k=(j+1)%n
            faces.append((i*n+j,i*n+k,h*n+k,h*n+j))
    # Open radial mortise for the motor leads, capped with four-sided faces.
    if slot is not None:
        for j in range(1,6):
            a,b,h,k=j,j-1,(-j)%12,(-j-1)%12
            face=(k*n,h*n,b*n,a*n)
            faces.extend([face,tuple(x+n-1 for x in reversed(face))])
    geom(data,faces,c,kind='Duct')

def accent(r,width,z,h,angle,length,c):
    # Tapered painted arc, a short dash round the outer edge of a prop guard.
    def band(v,dh,w):
        a=angle+length*v
        return [(rad*cos(a),rad*sin(a),z+dz) for rad,dz in
                [(r-w,dh),(r+w,dh),(r+w,-dh),(r-w,-dh)]]
    grid([band(v,h*(.89+.11*cos(pi*v)),width) for v in np.linspace(-.5,.5,15)],c,PLAIN,True,cap=True)

def shoe(x,y):
    # Flexible skids leave a gap under the cross-members for the fork to enter.
    for u in (-1,1):
        ox=x+u*.112;oy=y+.134*(1 if y>0 else -1)
        profile((ox,oy,0),[(0,.023),(.006,.029),(.023,.029),(.033,.021)],FILAMENT[0],k=20)
        cyl((ox,oy,.031),.024,.014,FILAMENT[0],k=20)

def chassis():
    # Each duct grows in separate print passes. The pivots sit on the bed
    # and at the start of each new pass to keep finished layers stationary.
    # The slicer changes tool after passes 0, 5 and 15 in web/u1.js.
    _,deep,shell,cream=FILAMENT
    with joint('Kite • printed guards',anim=['quad','frame'],tag='Drone'):
        with joint('Layer 01 • skids',anim=['quad','layer',0]):
            for x,y in centers:shoe(x,y)
        for j in range(4):
            h=[.031,.062,.1,.13][j]
            with joint(f'Layer {j+2:02} • spine',(0,0,h),anim=['quad','layer',1+j*5]):
                if j==0:
                    # The landing cassette. The wings cross under the rotor cups.
                    box((0,0,.011),(.167,.353,.022),deep,.011)
                    for x,y in centers:
                        beam((.022*(1 if x>0 else -1),.054*(1 if y>0 else -1),.013),(x,y,.013),.023,.036,deep,PLAIN,.007)
                        cyl((x,y,.011),.052,.022,deep,k=32)
                        for u in (-1,1):
                            beam((x,y,.013),(x+u*.14,y+.133*(1 if y>0 else -1),.013),.024,.015,deep,PLAIN,.004)
                    for s in (-1,1):
                        box((s*.138,0,.013),(.226,.029,.024),deep,.006)
                elif j==1:
                    box((0,0,.012),(.179,.323,.029),shell,.015)
                    for s in (-1,1):
                        box((.242*s,0,.013),(.102,.085,.035),shell,.013)
                        box((0,.156*s,.011),(.247,.021,.027),shell,.01)
                elif j==2:
                    for s in (-1,1):
                        box((s*.22,0,.01),(.08,.059,.017),shell,.007)
                else:
                    for s in (-1,1):
                        box((s*.257,0,.002),(.064,.051,.009),cream,.004)
            for k,(x,y) in enumerate(centers):
                with joint(f'Layer {j+2:02} • rotor {k+1}',(x,y,h),anim=['quad','layer',2+j*5+k]):
                    neck=atan2(-y,-x)
                    if j==0:rolled_ring(.179,.206,-.001,.032,.006,deep)
                    if j==1:rolled_ring(.181,.202,0,.039,.005,shell,neck)
                    if j==2:
                        rolled_ring(.181,.203,0,.031,.004,shell,neck)
                        arc0=atan2(y,x)
                        accent(.203,.002,.015,.014,arc0,1.34,tint(shell,.78))
                        for i in [-1,1]:
                            accent(.203,.002,.015,.014,arc0+i*.793,.091,tint(shell,1.13))
                    if j==3:
                        rolled_ring(.177,.209,0,.029,.007,cream,neck)
                        with group((0,0,.025)):
                            accent(.194,.012,.002,.004,atan2(y,x),1.346,tint(cream,.88))
                        for i in (-1,1):
                            a=atan2(y,x)+i*1.086
                            cyl((.193*cos(a),.193*sin(a),.029),.007,.004,cream,k=10)
            # Printed centre bridge, intentionally left open for the electronics.

def paddle(hand,colour):
    # Twisted airfoil sections with swept, rounded tips. A thin closed blade
    # is more readable on fast shutter poses than a translucent painted disk.
    section=[(.012,.027,-.008,.339),(.022,.035,-.009,.276),(.052,.048,-.003,.188),
             (.092,.057,.009,.151),(.135,.046,.023,.084),(.16,.022,.031,.061),(.166,.002,.032,.048)]
    rows=[]
    for r,w,s,p in section:
        ring=[]
        for i in range(10):
            u=tau*i/10;v=w*.5*cos(u);h=.0043*sin(u)*(min(1,w/.018))
            ring.append((r,s*hand+v,.004+v*p*hand+h))
        rows.append(ring)
    grid(rows,colour,PLAIN,True,cap=True)
    with group((.14,hand*.024,.004),(hand*3,0,12*hand)):
        box(O,(.011,.039,.009),cream,.002)

def motor(k,x,y):
    with group((x,y,0)):
        # Motor can with bright copper windings, mounting screws and nut.
        profile(O,[(.053,.036),(.055,.046),(.06,.049),(.075,.05),(.088,.039),(.094,.024)],carbon,METAL,k=28)
        for u in range(10):
            a=u*36
            with group(O,a):
                box((0,-.048,.059),(.017,.007,.021),'cc7353',.002)
        cyl((0,0,.081),.049,.008,brass,METAL,28)
        with joint(f'Kite • rotor {k+1}',(0,0,.098),anim=['quad','prop',k]):
            h=1 if k%2==0 else -1
            for j in range(3):
                with group(O,j*120):paddle(h,'ff7745' if y<0 else '329696')
            profile(O,[(-.008,.026),(.006,.036),(.019,.03),(.024,.019)],deep,k=24)
            cyl((0,0,.026),.014,.009,brass,METAL,k=6)
            cyl((0,0,.031),.005,.003,black,k=16)

def chipset():
    with group((0,.014,.139),tag='ESP32'):
        # Main board, raised ground plane, gold castellations and twin rows
        # of plated header sockets. Give the USB port a recessed mouth.
        box(O,(.217,.349,.019),board,.008)
        for s in (-1,1):
            x=s*.094
            box((x,0,.012),(.024,.331,.014),carbon,.003)
            for i in range(17):
                y=(i-8)*.019
                cyl((x,y,.019),.0068,.0051,'f0b44b',METAL,k=10)
                cyl((x,y,.0219),.0036,.002,carbon,k=10)
                box((s*.106,y,.005),(.006,.009,.011),brass,.002,mode=METAL)
            for j in range(6):
                box((s*(.064-.009*j),-.118,.012),(.003,.064,.003),'4b8a82',.001)
        box((0,.023,.017),(.153,.282,.018),carbon,.004)
        box((0,.002,.039),(.146,.147,.031),brushed,.006,mode=METAL)
        with group((0,.008,.056),(-90,0,0)):
            logo('ESP32',(0,0,0),.124,'1c3f52')
            for side in (-1,1):
                box((0,-.001,.035*side),(.111,.003,.003),slate)
        # Meander antenna at the tail, in a little unshielded keepout.
        path([(-.058,.074,.027),(-.058,.139,.027),(-.038,.139,.027),(-.038,.092,.027),(-.015,.092,.027),(-.015,.139,.027),
              (.006,.139,.027),(.006,.092,.027),(.027,.092,.027),(.027,.139,.027),(.052,.139,.027),(.052,.116,.027)],.0038,contact,METAL,k=8)
        for s in (-1,1):
            box((s*.055,-.137,.022),(.029,.031,.016),brushed,.003)
            cyl((s*.055,-.137,.032),.009,.009,black,k=14)
            for j in range(3):
                box((s*.052,-.08-j*.012,.029),(.027,.008,.008),['997657','b1c0bc',carbon][j],.002)
        box((0,-.104,.032),(.054,.026,.015),ink,.002)
        with group():
            box((0,-.149,.031),(.048,.043,.027),brushed,.005)
            box((0,-.169,.031),(.039,.009,.017),black,.004)
            box((0,-.174,.032),(.028,.004,.005),brass)
    # Pilot cam and two warm navigation lights.
    with group((0,-.239,.124)):
        box((0,.02,.006),(.172,.124,.126),deep,.036)
        disc((0,-.046,0),.072,.062,carbon,k=30)
        hoop((0,-.078,0),.055,.008,'ffc556',METAL,k=30)
        disc((0,-.079,0),.049,.016,'162740',k=32)
        ball((0,-.09,0),(.041,.02,.041),'297985',k=24)
        ball((0,-.104,0),(.026,.009,.026),'1a2f56',k=18)
        ball((-.012,-.111,.014),(.012,.005,.012),'c4fff7',EMIT,k=14)
        for s in (-1,1):
            box((s*.097,.014,-.027),(.042,.093,.046),carbon,.012)
            disc((s*.097,-.037,-.027),.017,.011,'ffdb6f',EMIT,k=12)
    with joint('Kite • link',(0,.144,.162),anim=['quad','link']):
        for j in (-1,1):box((.052*j,0,0),(.019,.026,.008),signal,.002,mode=EMIT)

def deck():
    with joint('Kite • flight deck',anim=['quad','module'],tag='Drone'):
        box((0,0,.114),(.18,.354,.029),carbon,.014)
        for j,(x,y) in enumerate(centers):
            beam((x*.193,y*.302,.077),(x,y,.078),.019,.03,carbon,PLAIN,.006)
            path([(x*.25,y*.391,.093),(x*.45,y*.462,.089),(x*.735,y*.775,.087),(x,y,.074)],.004,clay,k=8,smooth=4)
            motor(j,x,y)
        for s in (-1,1):
            with group((.096*s,0,.114)):
                # Grip lug between the two propellers.
                box((s*.058,0,.029),(.137,.039,.012),deep,.006)
                cyl((s*.114,0,.035),.016,.023,brass,k=14)
            for j in (-1,1):
                cyl((s*.075,.159*j,.122),.009,.021,brass,METAL,k=12)
        chipset()
        box((0,.191,.084),(.122,.044,.089),clay,.014)
        path([(0,.174,.093),(0,.238,.139),(.036,.216,.174),(.06,.142,.149)],.009,'eb6442',k=10,smooth=4)
        for i in [-1,1]:
            with group((i*.078,.159,.094),(-16,i*28,0)):
                cyl((0,0,.059),.007,.117,ink,k=10)
                cyl((0,0,.112),.018,.056,deep,k=18)
                ball((0,0,.142),.016,sunset,k=14)
