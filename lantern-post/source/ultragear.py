"""38GN950. The panel follows a 2300 mm radius across an 896.4 mm shell.
The screen plane has its own local origin for the curved editor UVs.
"""
from shops import *
LABEL='LG UltraGear 38GN950'
black='171928'
base='282c3c'
edge='474d5a'
hot='d73539'
radius=5.2

def arc(x):
    return sqrt(radius**2-x*x)-radius

def bezel_plane(x0,x1,z0,z1,d,c,mode=0):
    grid([[(x,arc(x)+d,z) for x in np.linspace(x0,x1,49)] for z in (z0,z1)],c,mode)
def ink_line(chars,left,z,advance,tone):
    # The .blend and .glb keep an editable typeset page on the curved screen.
    for i,ch in enumerate(chars):
        if ch==' ':continue
        v,f=paths(ch)
        if not v:continue
        x=left+i*advance
        w=advance*(.45 if ch in 'tijl1()[]{}:;' else .89)
        verts=[(x+u*w,arc(x+u*w)-.012,z+height*w) for u,_,height in v]
        geom(verts,f,tone,INK)
def desktop():
    with joint('UltraGear • saved page'):
        bezel_plane(-.973,.973,.291,.40625,-.008,'343950',INK)
        ink_line('lantern / ship.ts',-.877,.351,.042,'85e4cf')
        for i,line in enumerate(['const pier = await connect()','const queue = await build()', 'for (const job of queue) {','  await pier.load(job)','}']):
            ink_line(str(i+1),-.891,.184-i*.101,.037,'a6a6c1')
            ink_line(line,-.769,.184-i*.101,.047,['d6b4ff','89dde4','ffd59c','8bddca','fcd595'][i])
        ink_line('main      6 checks passed',-.88,-.34,.038,'93ecac')
    with joint('UltraGear • editor caret',(-.69,arc(-.69)-.014,-.217),anim=['cursor']):
        box(O,(.018,.003,.052),white,mode=EMIT)
def ultragear():
    # Set to one side of the Moonlander. This angle leaves both hands
    # visible from the canal and the curved face visible along the quay.
    with joint('UltraGear • 38GN950',(-1.066,-.195,1.638),106,tag=LABEL):
        with joint('UltraGear • V stand'):
            for s in [-1,1]:
                begin=(0,.207,-.834);end=(s*.39,-.332,-.891)
                beam(begin,end,.063,.048,black)
                beam((s*.037,.165,-.852),(s*.402,-.344,-.887),.072,.012,hot)
                box((s*.399,-.331,-.9119),(.079,.084,.026),black,.008,r=s*36)
            box((0,.192,-.78),(.134,.157,.246),black,.028)
            box((0,.189,-.433),(.116,.146,.642),base,.019)
            box((0,.269,-.441),(.048,.014,.671),hot,.005)
            box((0,.207,-.071),(.136,.112,.434),edge,.015)
            box((0,.207,-.032),(.147,.121,.369),base,.02)
            disc((0,.143,0),.139,.142,black,k=40)
            disc((0,.224,0),.106,.047,hot,k=40)
            # A slotted cord guide and the DisplayPort and power leads.
            for s in [-1,1]:
                x=s*.194
                box((x,.134,-.115),(.078,.043,.197),black,.007)
                for z in [-.058,-.111,-.165]:box((x,.161,z),(.047,.014,.025),edge,.003)
                path([(x,.176,-.116),(x,.215,-.119),(x,.254,-.198),(s*.104,.249,-.371),(s*.066,.276,-.583),
                      (s*.036,.29,-.874),(s*.075,.297,-.907)],.012,black,k=7,smooth=4)
            box((0,.28,-.603),(.194,.068,.052),black,.012)
        with joint('UltraGear • curved display',O,(-4,0,0)):
            # Narrow black frame, deeper lower chin and the rear vents.
            bezel_plane(-1.014,1.014,-.456,.434,.002,black)
            bezel_plane(-1.012,1.012,-.453,.433,.063,base)
            for z in [-.456,.434]:
                grid([[(x,arc(x)+d,z) for x in np.linspace(-1.014,1.014,49)] for d in [0,.064]],edge,METAL)
            for s in [-1,1]:
                box((s*1.013,arc(1.013)+.033,-.011),(.009,.067,.887),edge,.003)
                for j in range(23):
                    x=s*(.401+j*.024)
                    box((x,arc(x)+.065,-.38),(.01,.006,.073),black,.002,r=(0,-s*19,0))
            # Red vent ring and the rear Sphere Lighting diffuser.
            disc((0,.078,0),.379,.081,black,k=72)
            disc((0,.124,0),.321,.044,base,k=72)
            hoop((0,.112,0),.363,.012,hot,k=96)
            colours=['fa6264','ff995f','ffd568','83dfbd','62d6e1','67a9f2','8f69ef','df7bcf']
            for j in range(80):
                a=tau*j/80
                rod((.309*cos(a),.136,.309*sin(a)),(.355*cos(a+.045),.133,.355*sin(a+.045)),.008,black,k=5)
                path([(.363*cos(u),.129,.363*sin(u)) for u in np.linspace(a,a+.074,4)],.011,colours[j//10],RGB,k=6)
            with group((0,.149,.219),180):
                logo('UltraGear',O,.264,'d1d2dc',tag=LABEL)
            with group((0,-.006,-.429)):
                logo('LG',O,.065,'cecfdb',tag=LABEL)
                disc((.909,arc(.909),-.002),.005,.006,'eb6358',EMIT,k=10)
            bezel_plane(-.975,.975,-.40625,.40625,-.003,'141d35',24)
            desktop()
