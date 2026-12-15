"""The signal keeper's hunter case.

Build in a background Blender process. All modelling is in the local frame
of the desk. The dial lies flat in XY. The hinge is on the twelve o'clock
edge. The photograph is on the underside of the rotating lid.

    blender -b --factory-startup --python-exit-code 1 -P source/studio/watch.py
    blender -b signal-watch.blend --python-exit-code 1 -P source/studio/watch.py -- export

Pass -- --image path/to/portrait.png on the first command to replace the print.
Without a path, read the lossless image packed in the previous edition.
"""
from math import pi, sin, cos, radians, sqrt
from pathlib import Path
import sys
import bpy as b
from mathutils import Vector, Matrix, Quaternion

HERE = Path(__file__).resolve().parent
HOME = HERE.parents[1]
sys.path.insert(0, str(HERE))
FILE = HOME/'signal-watch.blend'
SET = 'Station • pocket watch'
PRINT = 'Watch • enamel photograph'
# Coordinates in the Signal station parent, then the counter's local frame.
TABLE = Matrix.Translation((-.518, 15.894, .799)) @ Matrix.Rotation(radians(17), 4, 'Z')
REST = (.937, -.205, .7386)
TWIST = radians(-22)
MM = .181
HINGE = (0, .972, .344)
OPEN, HOLD, RELEASE, END = 24, 96, 396, 468
SECS = 8
SUN = 'ffc45c'
RIM = 'ffdf91'
GILT = 'da8b35'
BRASS = 'ad5f26'
DARK = '6c351f'
BROWN = '421f21'
IVORY = 'ffebbf'
MILK = 'fffae5'
INK = '122742'
SEA = '174460'
TEAL = '197271'
TIDE = '62ced0'
AZURE = '3893ab'
RUBY = 'bc3438'
SCARLET = 'ff6246'
MOSS = '155965'
NIGHT = '0d2037'

def colour(code):
    def linear(channel):
        x = channel / 255.
        return x/12.92 if x < .04045 else ((x+.055)/1.055)**2.4
    return tuple(linear(a) for a in bytes.fromhex(code))+(1.,)


def finish(c):
    if c in metals:
        return metals[c]
    m = b.data.materials.new('Watch • '+c)
    if b.app.version<(5,0,0):m.use_nodes=True
    m.diffuse_color = colour(c)
    m.metallic = .65 if c in (RIM, SUN, GILT, BRASS, DARK) else .035
    m.roughness = .347 if m.metallic > .1 else .476
    node = m.node_tree.nodes.get('Principled BSDF')
    for label, value in [('Base Color', m.diffuse_color), ('Metallic',m.metallic), ('Roughness',m.roughness)]:
        node.inputs[label].default_value = value
    metals[c] = m
    return m


def node(name, data, parent, p, rot=(0,0,0)):
    item = b.data.objects.new(name, data)
    parts.objects.link(item)
    item.parent = parent
    item.location = p
    item.rotation_euler = rot
    return item


def control(name, parent, p=(0,0,0)):
    ob = node('Watch • '+name, None, parent, p)
    ob.empty_display_type='PLAIN_AXES'
    ob.empty_display_size=.086
    ob['Watch movement'] = name
    ob.rotation_mode='QUATERNION'
    return ob


def shape(name, parent, p, verts, faces, c, bevel=0, smooth=False):
    m = b.data.meshes.new('Watch | '+name)
    m.from_pydata(verts, [], faces)
    m.update()
    if smooth:
        for f in m.polygons:
            f.use_smooth = True
    m.materials.append(finish(c))
    item = node(name, m, parent, p)
    if bevel:
        mod = item.modifiers.new('Round the chased edge','BEVEL')
        mod.width, mod.segments, mod.limit_method = bevel, 2, 'ANGLE'
        mod.harden_normals=True
        mod.use_clamp_overlap=True
        mod.angle_limit = radians(28)
        item.modifiers.new('Keep the enamel flat','WEIGHTED_NORMAL')
    return item


def turned(name, parent, p, section, c, count=88, hollow=False):
    """Revolve a hand drawn lathe section, in order from the bottom lip."""
    points=[]
    faces=[]
    for r,z in section:
        for j in range(count):
            a = j*2*pi/count
            points.append((r*cos(a),r*sin(a),z))
    n = len(section)
    for k in range(n if hollow else n-1):
        for i in range(count):
            j=(i+1)%count
            t=(k+1)%n
            faces.append((k*count+i,k*count+j,t*count+j,t*count+i))
    if not hollow:
        faces.extend([tuple(reversed(range(count))),tuple(range((n-1)*count,n*count))])
    ob = shape(name,parent,p,points,faces,c,0,True)
    if not hollow:
        ob.data.polygons[-1].use_smooth=False
        ob.data.polygons[-2].use_smooth=False
    return ob


def ring(name,parent,p,r,t,c,n=92,k=8):
    profile=[(r+t*cos(i*2*pi/k), t*sin(i*2*pi/k)) for i in range(k)]
    return turned(name,parent,p,profile,c,n,True)


def coin(name,par,p,r,h,c,n=64):
    f=min(.67*h,.29*r)
    return turned(name,par,p,[(r-f*.95,-h),(r-.2*f,-h+.14*f),
        (r,-h+f),(r,h-.82*f),(r-.18*f,h-.24*f),(r-f,h)],c,n)


def stamp(name,par,xy,z,pattern,c,h=.005,bevel=0.,angle=0):
    """Hand cut inlay with an editable front, back and perpendicular walls."""
    pairs=list(zip(pattern,pattern[1:]+pattern[:1]))
    if sum(x*v-y*u for (x,y),(u,v) in pairs)<0:
        pattern=pattern[::-1]
    n=len(pattern)
    v=[(x,y,dz) for dz in (-h,h) for x,y in pattern]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        f.append((i,j,j+n,i+n))
    ob=shape(name,par,(*xy,z),v,f,c,bevel)
    ob.rotation_euler.z=angle
    return ob


def bar(name,par,xyz,w,d,h,c,bevel=0,angle=0):
    P=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
    return stamp(name,par,xyz[:2],xyz[2],P,c,h/2,bevel,angle)


def star(name,par,p,r,c,h=.004,points=4):
    def point(i):
        d=r*(.361 if i%2 else 1.)
        return (d*cos(pi*i/points),d*sin(pi*i/points))
    return stamp(name,par,p[:2],p[2],[point(i) for i in range(points*2)],c,h)


def filigree(name,par,coords,w,c,loop=False,sides=6):
    wire = b.data.curves.new(name, 'CURVE')
    wire.dimensions = '3D'
    wire.bevel_depth = w
    wire.bevel_resolution = max(0,(sides-4)//2)
    wire.resolution_u = 1
    wire.use_fill_caps = not loop
    sp = wire.splines.new('POLY')
    sp.points.add(len(coords)-1)
    for a,p in zip(sp.points,coords):
        a.co=(*p,1.)
    sp.use_cyclic_u = loop
    wire.materials.append(finish(c))
    ob=node(name,wire,par,(0,0,0))
    if not loop:ob.modifiers.new('Seal end rings','WELD').merge_threshold=.00001
    return ob


def setspin(ob,axis,keys):
    last=Quaternion()
    for frame,degree in keys:
        q=Quaternion((1,0,0) if axis=='X' else (0,0,1),radians(degree))
        if last.dot(q)<0:q.negate()
        last=q
        ob.rotation_quaternion=q
        ob.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=ob.name)
    action=ob.animation_data.action
    action.name=ob.name+' | gesture'
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for pt in curve.keyframe_points:
                        pt.interpolation='BEZIER'
                        pt.handle_left_type=pt.handle_right_type='AUTO_CLAMPED'


def seascape(lid):
    # Cloisonné of the signal station. Art stays on the OUTSIDE of the cover.
    turned('Spun copper lid',lid,(0,0,0),[
        (.762,-.021),(.837,-.025),(.874,-.047),(.952,-.047),(.98,-.035),
        (.988,.007),(.972,.061),(.902,.113),(.818,.13),(.797,.127)],GILT,112)
    ring('Dark chased seam',lid,(0,0,.005),.984,.009,BROWN,112)
    ring('Gilded rolled lip',lid,(0,0,.074),.954,.018,SUN,112)
    ring('Ivory gold piping',lid,(0,0,.126),.838,.021,RIM,112)
    ring('Thin bronze piping',lid,(0,0,.132),.804,.013,BRASS,112)
    coin('Midnight enamel',lid,(0,0,.126),.81,.009,INK,112)
    coin('Blue sky',lid,(0,0,.136),.736,.005,SEA,112)
    ring('Inner line',lid,(0,0,.146),.735,.008,GILT,112)
    for i in range(60):
        a=i*pi/30
        if i%5:
            bar('Compass minute',lid,(.771*sin(a),.771*cos(a),.14),.009,.025,.007,SUN,0,-a)
        else:
            star('Watch rose',lid,(.773*sin(a),.773*cos(a),.145),.035,RIM)
    for i in range(44):
        a=2*pi*i/44
        bar('Petal',lid,(.903*sin(a),.903*cos(a),.111),.029,.052,.014,BRASS,.004,-a)
    # Taper the gold tracery where the light reaches the sides of the sky.
    for s in (-1,1):
        stamp('Beam',lid,(0,0),.145,[(.105*s,.243),(.631*s,.319),
              (.697*s,.061),(.116*s,.174)],GILT,.003)
        stamp('Beam highlight',lid,(0,0),.15,[(.107*s,.248),(.638*s,.298),
              (.661*s,.194),(.111*s,.196)],RIM,.003)
        for x,y,r in [(.22,.498,.033),(.384,.407,.02),(.501,-.086,.022),(.312,-.022,.03)]:
            star('Pilot light',lid,(x*s,y,.151),r,IVORY)
    star('North star',lid,(0,.557,.153),.092,SUN)
    # Lighthouse differs from the scene's tower only in the compact foot.
    stamp('Beacon outline',lid,(0,0),.154,[(-.227,-.341),(.227,-.341),(.126,.168),(-.126,.168)],BROWN,.009,.005)
    stamp('Ivory tower',lid,(0,0),.164,[(-.211,-.321),(.211,-.321),(.105,.167),(-.105,.167)],IVORY,.006)
    for k in range(2):
        z=-.246+.213*k
        stamp('Signal red stripe',lid,(0,0),.174,[(-.139+z*.214,z),(.139-z*.214,z),
              (.113-z*.214,z+.105),(-.113+z*.214,z+.105)],SCARLET,.005)
    stamp('Facet of the tower',lid,(0,0),.178,[(.119,-.295),(.202,-.295),
          (.113,.135),(.065,.135)],BRASS,.003)
    bar('Door',lid,(0,-.246,.178),.09,.143,.014,NIGHT,.005)
    coin('Fanlight',lid,(0,-.175,.177),.045,.007,NIGHT,28)
    bar('Lens',lid,(0,.221,.16),.222,.155,.02,MILK,.008)
    for x in (-.105,.105):
        bar('Window bars',lid,(x,.222,.171),.025,.172,.017,GILT,.005)
    bar('Lantern gallery',lid,(0,.132,.184),.371,.043,.017,SUN,.006)
    stamp('Lantern cap',lid,(0,0),.179,[(-.195,.295),(.195,.295),(.035,.413),
          (-.036,.413)],RUBY,.01,.005)
    bar('Canopy moulding',lid,(0,.296,.186),.36,.03,.018,SUN,.003)
    coin('Light',lid,(0,.221,.181),.054,.01,SUN,32)
    # Overlapping ribbons of water keep a narrow reveal between the colours.
    for j,(y,w,col) in enumerate([(-.292,.616,AZURE),(-.406,.528,TEAL),(-.522,.407,TIDE)]):
        vals=[]
        for i in range(33):
            x=w*(i/16-1.)
            vals.append((x,y+.042*sin(x*12-j*1.35)*cos(x*1.8)))
        bottom=[(x,max(-sqrt(.71**2-x*x),yy-.116)) for x,yy in reversed(vals)]
        stamp('Sea enamel',lid,(0,0),.189+.011*j,vals+bottom,col,.004)
        filigree('Gold breaker',lid,[(x,v,.194+.011*j) for x,v in vals],.009,RIM)
    star('Reflection',lid,(.04,-.627,.216),.025,IVORY)


def portrait(lid,image):
    """An opaque print under a raised rim. Only the inside has UVs."""
    coin('Inside vellum',lid,(0,0,-.019),.878,.008,MOSS,112)
    ring('Rope seat',lid,(0,0,-.04),.921,.016,BRASS,112)
    ring('Rolled inside edge',lid,(0,0,-.038),.953,.014,RIM,112)
    ring('Inside gilt lip',lid,(0,0,-.041),.854,.014,SUN,112)
    ring('Picture frame',lid,(0,0,-.042),.788,.025,RIM,112)
    ring('Picture fillet',lid,(0,0,-.038),.758,.011,BRASS,112)
    for i in range(48):
        a=i*pi/24
        if i%6:
            coin('Lens pin',lid,(.824*cos(a),.824*sin(a),-.033),.009,.005,SUN,8)
        else:
            star('Knot',lid,(.824*cos(a),.824*sin(a),-.035),.033,SUN)
    radius=.764
    circle=[(radius*cos(i*pi/64),-radius*sin(i*pi/64),0) for i in range(128)]
    faces=[(0,i+1,1+(i+1)%128) for i in range(128)]
    ob=shape('Watch • miniature',lid,(0,0,-.034),[(0,0,0)]+circle,faces,IVORY)
    mat=b.data.materials.new(PRINT)
    if b.app.version<(5,0,0):mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    ink=mat.node_tree.nodes.new('ShaderNodeTexImage')
    ink.image=image
    ink.location=(-550,310)
    mat.node_tree.links.new(ink.outputs['Color'],shader.inputs['Base Color'])
    mat.node_tree.links.new(ink.outputs['Color'],shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=.21
    shader.inputs['Roughness'].default_value=.62
    ob.data.materials[0]=mat
    uvs=ob.data.uv_layers.new(name='Watch print')
    for lp in ob.data.loops:
        co=ob.data.vertices[lp.vertex_index].co
        uvs.data[lp.index].uv=(.5+co.x*.499/radius,.5-co.y*.499/radius)
    ob['Watch image']=True


def lid_and_catch(root,image):
    pivot=control('Lid',root,HINGE)
    lid=node('Lid • ground',None,pivot,(0,-HINGE[1],0))
    lid.empty_display_size=.05
    seascape(lid)
    portrait(lid,image)
    setspin(pivot,'X',[(1,0),(OPEN+5,0),(35,-2.8),(42,-16),(59,-87),
        (72,-117.5),(85,-112.2),(HOLD,-113.5),(RELEASE,-113.5),(406,-115.),
        (421,-93),(441,-17),(453,-4.2),(460,0),(END,0),(481,0)])
    for i in range(5):
        parent=pivot if i%2 else root
        x=(i-2)*.118
        center=(x,0,0) if i%2 else (x,HINGE[1],HINGE[2])
        boss=coin('Brass hinge',parent,center,.061,.056,GILT if i%2 else SUN,24)
        boss.rotation_euler.y=pi/2
    shaft=coin('Blackened axle',root,HINGE,.024,.315,BROWN,20)
    shaft.rotation_euler.y=pi/2
    for s in [-1,1]:
        end=coin('Axle head',root,(s*.306,.972,.344),.041,.014,RIM,20)
        end.rotation_euler.y=pi/2
    # Release pawl and spring in the six o'clock position.
    toe=control('Spring',root,(0,-.973,.213))
    bar('Latch seat',root,(0,-.966,.154),.237,.119,.118,BRASS,.026)
    bar('Spring clip',toe,(0,-.049,.054),.128,.052,.168,SUN,.017)
    bar('Clasp',toe,(0,-.068,.118),.167,.107,.085,GILT,.022)
    bar('Cabochon',toe,(0,-.085,.153),.101,.074,.049,RUBY,.019)
    setspin(toe,'X',[(1,0),(OPEN,0),(31,29),(41,22),(54,0),
        (436,0),(449,27),(458,17),(END,0),(481,0)])


def clockface(root):
    turned('Base • bevel',root,(0,0,0),[
        (.635,0),(.805,0),(.864,.013),(.933,.048),(.977,.094),(.996,.144),
        (.998,.24),(.986,.268),(.963,.286),(.908,.289),(.866,.278),
        (.817,.241),(.809,.193)],BRASS,112)
    ring('Gold foot',root,(0,0,.054),.937,.018,SUN,112)
    ring('Base seam',root,(0,0,.125),.994,.017,SUN,112)
    ring('Bow seam',root,(0,0,.236),.995,.017,RIM,112)
    ring('Clasp seam',root,(0,0,.26),.97,.019,DARK,112)
    ring('Outer bezel',root,(0,0,.278),.942,.015,SUN,112)
    ring('Bezel reveal',root,(0,0,.226),.825,.018,RIM,112)
    for i in range(100):
        a=i*pi/50
        bar('Coin edge',root,(.998*cos(a),.998*sin(a),.184),.014,.026,.073,GILT,0,a)
    coin('Ivory chapter',root,(0,0,.196),.808,.007,IVORY,112)
    coin('Sunken dial',root,(0,0,.203),.564,.004,MILK,96)
    ring('Chapter line',root,(0,0,.208),.556,.006,GILT)
    ring('Rule',root,(0,0,.206),.683,.004,BRASS)
    ring('Fine line',root,(0,0,.206),.776,.005,BRASS)
    for i in range(60):
        a=i*pi/30
        major=i%5==0
        bar('Enamel tick',root,(.728*sin(a),.728*cos(a),.209),
            .027 if major else .01,.086 if major else .041,.007,INK,0,-a)
        if major:
            col=RUBY if i==0 else SEA
            stamp('Applied hour marker',root,(.619*sin(a),.619*cos(a)),.214,
                  [(-.043,.044),(.043,.044),(.031,-.012),(0,-.066),(-.031,-.012)],col,.008,.004,-a)
            coin('Index pin',root,(.634*sin(a),.634*cos(a),.223),.009,.004,SUN,10)
    # The dial carries a tiny folded letter under XII.
    bar('Letter backing',root,(0,.327,.218),.201,.131,.011,RUBY,.005)
    bar('Letter',root,(0,.33,.225),.176,.101,.007,IVORY)
    filigree('Stamp fold',root,[(-.089,.374,.23),(0,.308,.23),(.089,.374,.23)],.009,RUBY)
    coin('Wax',root,(0,.309,.23),.027,.009,SCARLET,16)
    # Small seconds register, with a separate running pinion.
    hub=(0,-.322,.217)
    coin('Stopwatch inlay',root,hub,.204,.011,SEA)
    ring('Register bead',root,hub,.202,.014,GILT,52)
    for j in range(24):
        angle=j*pi/12
        bar('Small seconds',root,(.173*sin(angle),hub[1]+.173*cos(angle),.231),
            .011,.047 if j%6==0 else .019,.006,RIM,0,-angle)
    hand=control('Escape wheel',root,(0,hub[1],.24))
    bar('Escape hand',hand,(0,.045,0),.014,.198,.006,SCARLET)
    coin('Escape pin',hand,(0,0,.004),.026,.006,SUN,16)
    ticks=[(1,0)]
    # A short overshoot and settle for each beat of the mechanism.
    for j in range(30):
        t=HOLD+10*j
        ticks.extend([(t,-j*12),(t+3,-j*12-13.7),(t+7,-j*12-12)])
    setspin(hand,'Z',ticks+[(RELEASE,-360),(481,-360)])
    for z,l,angle,w in [(.257,.396,radians(56),.05),(.275,.536,radians(-56),.035)]:
        x,y=-sin(angle),cos(angle)
        stamp('Sword hand',root,(0,0),z,[(0,l),(-w,l*.7),(-w*.34,.087),
            (-w*.42,-.081),(0,-.14),(w*.42,-.081),(w*.34,.086),(w,l*.7)],INK,.008,.003,angle)
        bar('Hand edge',root,(x*l*.594,y*l*.594,z+.011),.009,l*.465,.004,GILT,0,angle)
    coin('Centre jewel',root,(0,0,.281),.068,.012,GILT,36)
    coin('Centre ruby',root,(0,0,.298),.038,.008,RUBY,28)
    for i in [1,5,7,11]:
        a=pi*i/6
        coin('Bezel screw',root,(.894*sin(a),.894*cos(a),.289),.027,.006,DARK,20)
        bar('Screw head',root,(.894*sin(a),.894*cos(a),.296),.039,.01,.006,RIM,0,a)


def fob(root):
    for x,r,h,c in [(1.024,.052,.062,BRASS),(1.089,.083,.052,GILT),
                    (1.111,.087,.024,SUN),(1.145,.05,.018,DARK)]:
        piece=coin('Winding stem',root,(x,0,.183),r,h,c,28)
        piece.rotation_euler.y=pi/2
    bow=ring('Stirrup',root,(1.109,0,.162),.154,.029,SUN,32)
    bow.scale.x=.888
    # Lay the chain down in the plane of the bench. Its free end goes
    # over the rounded edge by the drawer and suspends a small clock key.
    # Use the table's frame so that changing the watch angle does not
    # change the edge at which the chain drops.
    def bench(x,y,z):
        dx,dy=x-REST[0],y-REST[1]
        return Vector(((dx*cos(TWIST)+dy*sin(TWIST))/MM,
                       (dy*cos(TWIST)-dx*sin(TWIST))/MM,z/MM))
    path=[bench(1.117,-.307,.029),bench(1.133,-.326,.016),
          bench(1.135,-.345,.011),bench(1.123,-.363,.009),
          bench(1.095,-.379,.009),bench(1.05,-.391,.009),
          bench(1.03,-.409,.008),bench(1.021,-.427,-.002),
          bench(1.017,-.439,-.022),bench(1.016,-.448,-.054),
          bench(1.016,-.455,-.107),bench(1.016,-.461,-.168)]
    distances=[0]
    for p,q in zip(path,path[1:]):
        distances.append(distances[-1]+(q-p).length)
    def sample(d):
        for j,end in enumerate(distances[1:]):
            if d<end:
                a=distances[j]
                return path[j].lerp(path[j+1],max(0,(d-a)/(end-a)))
        return path[-1]
    for i in range(18):
        t=i*distances[-1]/17
        center=sample(t)
        forward=(sample(t+.047)-sample(t-.047)).normalized()
        s=forward.cross(Vector((0,0,1)) if i<10 else Vector((0,-1,0))).normalized()
        other=forward.cross(s)
        spin=radians(55 if i%2 else -22)
        side=s*cos(spin)+other*sin(spin)
        if 2<=i<=8:center.z=max(center.z,.020+.044*abs(sin(spin)))
        pts=[center+forward*(.085*cos(j*pi/8))+side*(.046*sin(j*pi/8)) for j in range(16)]
        filigree('Oval cable link',root,pts,.016,SUN if i%2 else GILT,True)
    key=node('Cabinet key',None,root,bench(1.016,-.461,-.198),(pi/2,0,-TWIST))
    key.empty_display_size=.05
    ring('Key • head',key,(0,0,0),.163,.038,RIM,32)
    star('Key • compass',key,(0,0,0),.145,SUN,.035)
    coin('Key • garnet',key,(0,0,.031),.048,.023,RUBY,20)
    bar('Key • shaft',key,(0,-.363,0),.067,.415,.063,GILT,.013)
    bar('Key • collar',key,(0,-.253,0),.106,.052,.082,SUN,.011)
    for d in (-.535,-.448):
        bar('Key • bit',key,(.061,d,0),.143,.057,.067,SUN,.012)


def letter(root):
    """A printed address leaf on the existing dispatch in countershore.py.

    Card coordinates are in metres on the envelope's front. This is kept
    separate from the case so the paper never triggers the latch.
    """
    position=Vector((.376,-.186,.793+.057*.513+.0012))
    parent=control('Correspondence',root,(placement().inverted() @ TABLE @ position)/MM)
    parent.rotation_quaternion=Quaternion((0,0,1),radians(-17)-TWIST)
    parent.scale=(1/MM,)*3
    paper='f4d9ab'
    iron='33445a'
    bar('Dispatch • linen paper',parent,(0,0,.0017),.481,.316,.0034,paper,.0015)
    # Two-colour air mail borders. The corners stay clear of the cancellation.
    for side in (-1,1):
        for j in range(23):
            bar('Selvedge',parent,((j-11)*.0201,.144*side,.0039),.013,.007,.0007,
                RUBY if j%2 else SEA,0,radians(27))
    stamp_p=node('Dispatch • penny post',None,parent,(.168,.064,.004),(0,0,radians(-4)))
    stamp_p.empty_display_size=.008
    # Die-cut stamp with a scalloped edge and a view of the red canal bridge.
    edge=[]
    for corner,axis,n in [((-.05,-.06),(1,0),10),((.05,-.06),(0,1),12),
                          ((.05,.06),(-1,0),10),((-.05,.06),(0,-1),12)]:
        for i in range(n):
            for along,inset in [(0,0),(.002,0),(.003,.0025),(.005,.0034),(.007,.0025),(.008,0)]:
                u=i*.01+along
                edge.append((corner[0]+axis[0]*u-axis[1]*inset,
                             corner[1]+axis[1]*u+axis[0]*inset))
    stamp('Perforations',stamp_p,(0,0),.0011,edge,'fffbdd',.0011)
    bar('Plate',stamp_p,(0,0,.0025),.084,.104,.0006,SEA)
    bar('Evening sky',stamp_p,(0,.008,.0031),.076,.079,.0006,'f6bd68')
    coin('Setting sun',stamp_p,(.009,.021,.0037),.015,.0003,MILK,32)
    for side in (-1,1):
        stamp('Bank',stamp_p,(0,0),.0042,[(side*x,z) for x,z in [
            (.038,.03),(.024,.013),(.018,.016),(.002,-.004),(.038,-.022)]],TEAL,.0002)
    bar('Canal',stamp_p,(0,-.022,.0046),.076,.021,.0004,TIDE)
    for level,width in [(-.026,.031),(-.022,.021),(-.018,.024)]:
        bar('Glitter',stamp_p,(.008,level,.005),width,.0014,.0004,IVORY)
    for y,w in [(-.014,.004),(-.004,.0015)]:
        filigree('Arch',stamp_p,[(x,y+.016*(1-(x/.038)**2),.006)
            for x in (j*.0038 for j in range(-10,11))],w,RUBY)
    for j in range(-3,4):
        x=j*.011
        bar('Post',stamp_p,(x,-.008+.016*(1-(x/.038)**2),.006),.003,.013,.002,RUBY)
    star('North',stamp_p,(0,-.042,.004),.0077,SUN,.001)
    for side in (-1,1):bar('Rule',stamp_p,(side*.024,-.042,.004),.023,.002,.001,IVORY)
    # The round date stamp crosses the perforations and the left edge
    # of the print. Its wavy lines echo the watch's breakers.
    for r,t in [(.044,.0022),(.035,.001)]:
        ring('Postmark',parent,(.099,.053,.013),r,t,iron,52)
    filigree('Monogram',parent,[(x,y,.013) for x,y in [
        (.078,.037),(.086,.07),(.099,.045),(.118,.07),(.113,.037)]],.0033,iron)
    for j in range(3):
        filigree('Cancellation',parent,[(.054-k*.004,.039+j*.013+.0045*sin(.368*k),.006)
            for k in range(28)],.0017,iron)
    for i,lines in enumerate([[(-.14,-.11),(-.099,.047),(.058,.092)],
                               [(-.14,-.056),(-.045,.001),(.014,.066),(.078,.105)]]):
        for a,c in lines:
            filigree('Ink',parent,[(a+(c-a)*k/24,-.038-i*.033+.0017*sin(k*1.771+i)
                     +.0013*cos(k*.758),.006) for k in range(25)],.0026,iron)
    # Render the isolated watch by itself in the native softbox setup.
    for ob in parent.children_recursive:ob.hide_render=True


def unpack_reference(args):
    import struct
    if '--image' in args:
        raw=Path(args[args.index('--image')+1]).read_bytes()
    elif FILE.exists():
        with b.data.libraries.load(str(FILE),link=False) as (src,dst):
            if PRINT not in src.images:
                raise RuntimeError('Supply a PNG with --image to replace the missing print')
            dst.images=[PRINT]
        raw=dst.images[0].packed_file.data
    else:
        raise RuntimeError('Keep signal-watch.blend with the source, or supply --image square.png')
    if not raw.startswith(b'\x89PNG\r\n\x1a\n'):
        raise RuntimeError('Expected a PNG for the watch print')
    w,h=struct.unpack_from('>2I',raw,16)
    if w!=h or w<128:raise ValueError('Use a square PNG of at least 128 pixels')
    return raw


def image_data(raw):
    # Load once from a neutral temporary path and store losslessly in the
    # project. Drop the input path entirely, including packed-file metadata.
    from tempfile import TemporaryDirectory
    with TemporaryDirectory(dir=HOME/'studies',prefix='watch-') as folder:
        location=Path(folder)/'miniature.png'
        location.write_bytes(raw)
        picture=b.data.images.load(str(location),check_existing=False)
        picture.name=PRINT
        assert picture.size[0]==picture.size[1]
        picture.filepath_raw='//miniature.png'
        picture.pack(data=raw,data_len=len(raw))
        for item in picture.packed_files:item.filepath='//miniature.png'
        assert picture.packed_file.data==raw
        return picture


def lightbox(scene):
    rig=b.data.collections.new('Studio • light tent')
    scene.collection.children.link(rig)
    center=Vector((.037,.047,-.004))
    def spot(name,data,p):
        ob=b.data.objects.new(name,data)
        rig.objects.link(ob)
        ob.location=p
        ob.rotation_euler=(center-ob.location).to_track_quat('-Z','Y').to_euler()
        return ob
    for name,point,tone,energy,width in [
        ('Window',(-.561,-.744,1.142),(1,.844,.651),17,.78),
        ('Cool fill',(.743,-.521,.588),(.72,.851,1),8,.72),
        ('Rim',(.028,.847,.953),(1,.784,.497),21,.648)]:
        data=b.data.lights.new(name,'AREA')
        data.size=width
        data.energy=energy
        data.color=tone
        spot('Watch | '+name,data,point)
    data=b.data.cameras.new('Open case')
    data.lens=35
    data.clip_start=.006
    scene.camera=spot('Watch | Print',data,(.285,-.912,.68))
    scene.world=b.data.worlds.new('Soft box')
    scene.world.color=(.39,.436,.52)
    scene.render.engine='CYCLES'
    scene.cycles.samples=48
    scene.cycles.use_denoising=True
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=1440
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.filepath='//studies/watch-proofs/watch.png'
    scene.view_settings.view_transform='Khronos PBR Neutral'
    for area in b.context.screen.areas if b.context.screen else []:
        if area.type=='VIEW_3D':
            viewport=area.spaces.active
            viewport.overlay.show_overlays=False
            viewport.shading.color_type='TEXTURE'
            viewport.clip_start=.001
            viewport.region_3d.view_perspective='CAMERA'


def placement():
    """Placement in Signal station, written into the interchange extras."""
    at=TABLE @ Matrix.Translation(REST) @ Matrix.Rotation(TWIST,4,'Z')
    return at


def remove_previous(keep):
    """Refresh only the local copy made by bind. Never purge other assets."""
    members=list(keep.objects)
    if (not keep.get('Installed timepiece') or keep.children or
        any(len(ob.users_collection)!=1 for ob in members)):
        raise ValueError('Keep the installed watch separate from other scene objects')
    if any(child not in members for ob in members for child in ob.children):
        raise ValueError('Move any other children out of the watch before refreshing')
    shapes={ob.data for ob in members if ob.data}
    materials={mat for shape in shapes for mat in shape.materials}
    images={node.image for m in materials if m.node_tree for node in m.node_tree.nodes
            if node.type=='TEX_IMAGE' and node.image}
    actions={strip.action for ob in members if ob.animation_data
             for track in ob.animation_data.nla_tracks for strip in track.strips}
    b.data.batch_remove(ids=[keep,*members])
    for pool in [shapes,materials,images,actions]:
        unused=[block for block in pool if block and not block.users]
        if unused:b.data.batch_remove(ids=unused)


def bind(s):
    """Append an editable instance under the station without spoiling the secret.

    In the main film the case stays closed. Keep the gestures on muted NLA
    tracks here. In the standalone file the same actions are active.
    """
    if SET in b.data.collections:
        remove_previous(b.data.collections[SET])
    with b.data.libraries.load(str(FILE),link=False) as (src,dst):
        dst.collections=[SET]
    keep=dst.collections[0]
    keep['Installed timepiece']=True
    s.collection.children.link(keep)
    root=next(o for o in keep.all_objects if o.get('Watch movement')=='Case')
    # Blender can rebase paths on append, even for a packed image.
    photo=next(o for o in keep.all_objects if o.get('Watch image'))
    image=next(n.image for n in photo.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
    image.filepath_raw='//miniature.png'
    for item in image.packed_files:item.filepath='//miniature.png'
    root.parent=s.objects['Signal station']
    root.location=root['Signal station']
    root.rotation_quaternion=Quaternion((0,0,1),root['Local yaw'])
    frame=s.frame_current
    s.frame_set(1)
    # Visibility invalidates the RNA iterator. Take the list before editing it.
    for ob in list(keep.all_objects):
        ob.hide_render=False
        a=ob.animation_data
        if a and a.action:
            pose=ob.rotation_quaternion.copy()
            action=a.action
            a.action=None
            track=a.nla_tracks.new()
            track.name='Inspect • '+ob.name
            track.strips.new(action.name,1,action)
            track.mute=True
            ob.rotation_quaternion=pose
    s.frame_set(frame)
    return root


def save_as(path):
    b.context.preferences.filepaths.save_version=0
    b.ops.wm.save_as_mainfile(filepath=str(path),compress=True,relative_remap=False)


def main(args):
    global parts, metals
    import watch_export
    if 'export' in args:
        watch_export.standalone(b.context.scene)
        return
    if 'install' in args:
        s=b.context.scene
        assert s.name=='Lantern Post' and s.get('Edition')=='town'
        bind(s)
        save_as(HOME/'lantern-post.blend')
        return
    raw=unpack_reference(args)
    b.ops.wm.read_factory_settings(use_empty=True)
    s=b.context.scene
    s.name='Beacon Hill • The keeper’s watch'
    s.render.fps=60
    s.frame_start=1
    s.frame_end=SECS*60
    parts=b.data.collections.new(SET)
    s.collection.children.link(parts)
    metals={}
    root=control('Case',None)
    root.scale=(MM,)*3
    root['Signal station']=list(placement().translation)
    root['Local yaw']=placement().to_euler().z
    root['Open frame']=HOLD
    root['Close frame']=RELEASE
    root['Hold seconds']=(RELEASE-HOLD)/60
    clockface(root)
    fob(root)
    letter(root)
    lid_and_catch(root,image_data(raw))
    lightbox(s)
    for k,frame in [('Lift catch',OPEN),('Portrait',HOLD),('Wind down',RELEASE),('Rest',END)]:
        s.timeline_markers.new(k,frame=frame)
    s.frame_set(HOLD)
    save_as(FILE)
    watch_export.standalone(s)


if __name__=='__main__':
    assert b.app.background
    main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
