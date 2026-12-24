"""Keychron K8-J3. 87 ANSI keys, in standard key units."""
import kit
from keyboard import key,molding
from shops import *
KEYS='Keychron K8-J3'
PITCH=.0976
coal='272a32';slatekey='464b51';letters='e4edf3'
def layout():
    # Zero is the left edge of Escape. The lower row is at y=0.
    yield 0,5.47,1,'esc','e35526'
    for j in range(12):yield 2+j+.5*(j//4),5.47,1,'F'+str(j+1),slatekey if 4<=j<8 else coal
    for j,name in enumerate(['shot','mic','light']):yield 15.32+j,5.47,1,name,'e35526' if j==2 else slatekey
    rows=[
        ['~']+list('1234567890-=')+['back'],
        ['tab']+list('QWERTYUIOP[]')+['\\'],
        ['caps']+list("ASDFGHJKL;'")+['enter'],
        ['shift']+list('ZXCVBNM,./')+['rshift'],
        ['control','option','command','space','cmd','option','fn','control']]
    sizes={'back':2,'tab':1.5,'\\':1.5,'caps':1.75,'enter':2.25,'shift':2.25,'rshift':2.75,'space':6.25}
    for j,row in enumerate(rows):
        x=0
        for name in row:
            w=sizes.get(name,1.25 if j==4 else 1)
            light=(w>1 or name=='~') and name!='space'
            yield x,4-j,w,name,slatekey if light else coal
            x+=w
        assert abs(x-15)<1e-6
    for j,name in enumerate(['ins','home','pgup','del','end','pgdn']):
        yield 15.32+j%3,4-j//3,1,name,slatekey
    for x,y,n in [(1,1,'up'),(0,0,'left'),(1,0,'down'),(2,0,'right')]:
        yield 15.32+x,y,1,n,coal

def mark(name,w,index):
    # These raised pad-printed legends fit the dish rather than a screen texture.
    z=.869
    def line(x,y,u,v,r=.014):
        rod((x,y,z),(u,v,z),r,letters,INK,k=6)
    def typeout(word,size,dy=.069):
        # Keep every glyph editable. The surface ID follows its key
        # through Blender writeback and through the pressed state.
        with group((0,dy,z),(-90,0,0),size):
            pin('K8 · '+word,outline(word),letters,128+index)
    if name=='space':line(-.335,.138,.335,.138,.011)
    elif name in ('left','right','down','up','back','enter'):
        with group(O,{'right':0,'left':180,'down':-90,'up':90,'enter':180,'back':180}[name]):
            dx=.263 if w>1 else .101
            paths=[[(dx-.104,.096),(dx,0),(dx-.104,-.096)],
                   [(-dx,-.132),(-dx,0),(dx,0)] if name=='enter' else [(-dx,0),(dx,0)]]
            arrow=gp.MultiLineString(paths).buffer(.016,quad_segs=3)
            with group((0,0,z),(-90,0,0)):
                pin('K8 · '+name,arrow,letters,128+index)
    elif name in ('shot','light','mic'):
        if name=='mic':
            path([(-.132,.046,z),(-.112,-.087,z),(0,-.124,z),(.112,-.087,z),(.132,.046,z)],.016,letters,INK,smooth=3)
            box((0,.044,z),(.106,.212,.02),letters,.01,mode=INK)
            line(0,-.122,0,-.209)
        elif name=='shot':
            shot=gp.box(-.22,-.098,.22,.18).difference(gp.box(-.185,-.069,.185,.148))
            symbol=shot.union(gp.Point(.085,.051).buffer(.049,quad_segs=4))
            with group((0,0,z),(-90,0,0)):
                pin('K8 · capture',symbol,letters,128+index)
        else:
            hoop((0,.052,z),.088,.013,letters,INK,turn=(90,0,0),k=14)
            for i in range(8):
                a=i*tau/8
                line(.141*cos(a),.052+.141*sin(a),.187*cos(a),.052+.187*sin(a))
            if name=='light':
                line(-.061,-.189,.061,-.189)
    elif name.startswith('F') and len(name)>1:
        typeout(name,.245 if len(name)==2 else .314,-.098)
        idx=int(name[1:])
        with group((0,.169,0),scale=.68):
            if idx in (1,2,5,6):
                hoop((0,0,z/.68),.083,.013/.68,letters,INK,(90,0,0),k=12)
            elif idx in (3,4):
                box((0,0,z/.68),(.23,.15,.027),letters,.012,mode=INK)
            else:
                path([(-.099,.117,z/.68),(.086,0,z/.68),(-.099,-.117,z/.68)],.016/.68,letters,INK)
    elif len(name)==1:
        upper=dict(zip('1234567890-=\\[];\',./', '!@#$%^&*()_+|{}:"<>?'))
        if name in upper:
            with group((-.112,0,0)):typeout(name,.131,.083)
            with group((.112,0,0)):typeout(upper[name],.137,.083)
        else:typeout(name,.094 if name=='I' else .204,.071)
        if name in ('F','J'):box((0,-.19,z),(.264,.039,.027),'8c9498',.008)
    else:
        label={'rshift':'shift'}.get(name,name)
        typeout(label,min(.68*w,.127*len(label)),.039)

def k8():
    with joint('Keychron • 87 switches',tag=KEYS) as root:
        with group(scale=PITCH):
            pitch=float(np.linalg.norm(kit.basis[:,0]))
            # Continuous aluminium rails, a recessed switch plate and side sliders.
            rect=[(-9.51,-3.519),(9.51,-3.519),(9.51,3.519),(-9.51,3.519)]
            molding(rect,.02,.454,'242933','242933',.2)
            for s in (-1,1):
                box((s*9.346,0,.32),(.315,6.744,.621),'303239',.054,mode=ALLOY)
                box((0,s*3.377,.281),(18.64,.269,.563),'252932',.069,mode=ALLOY)
                for j in (-1,1):
                    box((8.431*s,2.921*j,.0),(1.083,.39,.127),ink,.041)
            with group((-9.507,1.918,.294),-90):
                box(O,(2.242,.095,.318),'0d121c',.032)
                for x in (-.756,.016):
                    box((x,-.051,0),(.566,.086,.214),'383e45',.026)
                    box((x+.064,-.114,0),(.28,.073,.168),slatekey,.014)
                box((.757,-.063,0),(.472,.041,.164),iron,.019)
                box((.757,-.081,0),(.413,.019,.119),ink,.016)
            switches=[]
            for i,(x,y,w,name,c) in enumerate(layout()):
                x+=w/2-9.16;y-=2.709
                with group((x,y,.156)):
                    glow=['9e4438','8b4c73','58659e','316e95','28807d','719451','9f8031'][int((x+9.5)*.363)%7]
                    box((0,0,.4),(w-.046,.962,.074),glow,.022,mode=RGB)
                    start=len(kit.pieces[root])
                    key(w-.068,'',c)
                    mark(name,w,i)
                    # Encode cap identity in unused surface numbers. A single
                    # draw handles all 87 switches and all of their legends.
                    for _,_,attr,_ in kit.pieces[root][start:]:
                        if attr[0,3]==PBT:attr[:,3]=40+i
                        elif attr[0,3]==INK:attr[:,3]=128+i
                    switches.append([name,x*pitch,y*pitch,w*pitch])
            assert len(switches)==87
            kit.nodes[root]['switches']=switches
            for i in range(3):
                x=6.631+i
                discpos=(x,-.485,.521)
                cyl(discpos,.045,.062,'6fefe2' if i==1 else '38424e',EMIT if i==1 else PBT,k=10)
                box((x,-.293,.485),(.048,.138,.032),coal)
