"""The postman's armour. Folded ivory stationery, brass seals, enamel and feathers.
The cabinets below are Blender meshes with live edge rounding. Their point-domain
paint can be changed without splitting the mesh into material slots.
"""
from math import cos,sin,pi,atan2,hypot,tau
import base64,math
from functools import lru_cache
import bpy as b
import numpy as np

@lru_cache(None)
def enamel():
    m=b.data.materials.new('Embossed mail')
    m.use_nodes=True
    n=m.node_tree.nodes;w=m.node_tree.links
    bs=n.get('Principled BSDF')
    rgb=n.new('ShaderNodeVertexColor')
    rgb.layer_name='Paint';rgb.location=(-446,156)
    w.new(rgb.outputs['Color'],bs.inputs['Base Color'])
    w.new(rgb.outputs['Color'],bs.inputs['Emission Color'])
    bs.inputs['Roughness'].default_value=.681
    bs.inputs['Emission Strength'].default_value=.36
    return m

class Plate:
    def __init__(self):
        self.v=[];self.f=[];self.ink=[]
    def cut(self,pts,col,x,y,z,h,angle=0):
        if sum(a*d-c*b for (a,b),(c,d) in zip(pts,pts[1:]+pts[:1]))<0:pts=pts[::-1]
        p=len(self.v);count=len(pts)
        for lift in [z,z+h]:
            for a,v in pts:
                self.v.append((x+a*cos(angle)-v*sin(angle),y+a*sin(angle)+v*cos(angle),lift))
                self.ink.append([*bytes.fromhex(col),255])
        self.f.extend([tuple(range(p+count-1,p-1,-1)),tuple(range(p+count,p+count*2))])
        for j in range(count):
            l=p+j;r=p+(j+1)%count
            self.f.append((l,r,r+count,l+count))
    def panel(self,c,x,y,z,w,h,d,r=.02,a=0):
        radius=min(r,w*.481,h*.481)
        ll=w/2-radius;hh=h/2-radius
        steps=9 if r>.03 else 3
        shape=[]
        for j,(l,t) in enumerate([(ll,hh),(-ll,hh),(-ll,-hh),(ll,-hh)]):
            for k in range(steps+1):
                u=(j+k/steps)*pi/2
                shape.append((l+radius*cos(u),t+radius*sin(u)))
        self.cut(shape,c,x,y,z,d,a)
    def dot(self,c,x,y,z,r,d,n=36):
        self.cut([(r*cos(tau*j/n),r*sin(tau*j/n)) for j in range(n)],c,x,y,z-d/2,d)
    def bar(self,c,x1,y1,x2,y2,z,w,d):
        self.panel(c,(x1+x2)*.5,(y1+y2)*.5,z,hypot(x2-x1,y2-y1)+w*.91,w,d,w*.48,atan2(y2-y1,x2-x1))
    def seal(self,x=0,y=0,z=0,r=1):
        for c,w,t,h in [('522038',.283,.042,.098),('e08732',.265,.074,.096),('ffdf83',.251,.117,.041),
                ('194952',.213,.146,.068),('169a72',.193,.181,.039)]:
            self.dot(c,x,y,z+t*r,w*r,h*r,52)
        for j in range(24):
            a=tau*j/24
            self.dot('ffe3a6',x+r*.229*cos(a),y+r*.229*sin(a),z+.144*r,.009*r,.011*r,8)
        pts=[(-.129,-.008),(-.092,.027),(-.038,-.027),(.09,.104),(.127,.07),(-.038,-.097)]
        self.cut([(a*r,b*r) for a,b in pts],'fff9ce',x,y,z+.202*r,.025*r)
    # Stay inside the shortest bevel clearance of each design. Letting
    # overlap clamp at the exact endpoint collapsed the rim and merged
    # tiny corners on export, where the paint is packed in 0.1 mm units.
    def blender(self,col,name,edge=.0067):
        me=b.data.meshes.new(name)
        me.from_pydata(self.v,[],self.f)
        assert not me.validate(verbose=True),name
        paint=me.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
        paint.data.foreach_set('color_srgb',(np.asarray(self.ink,dtype='f')/255.).ravel())
        me.materials.append(enamel());me.update()
        obj=b.data.objects.new(name,me);col.objects.link(obj)
        bevel=obj.modifiers.new('Rolled edges','BEVEL')
        bevel.width=edge;bevel.segments=3;bevel.harden_normals=True
        bevel.limit_method='ANGLE';bevel.angle_limit=.513;bevel.use_clamp_overlap=True
        obj.rotation_mode='QUATERNION'
        return obj

def envelope(col):
    a=Plate()
    red='d63539';blue='077d88';ivory='ffefbe'
    a.panel('57243d',0,0,-.111,2.012,1.233,.12,.122)
    a.panel('be633a',0,0,-.029,1.945,1.159,.111,.108)
    a.panel('f9c776',0,0,.062,1.923,1.126,.028,.078)
    for s in [-1,1]:
        a.cut([(s*.924,-.487),(s*.924,.453),(s*.215,.023)],ivory,0,0,.078,.043)
        for i in range(-2,3):a.panel(red if i%2==0 else blue,s*.864,i*.159,.123,.061,.11,.011,.009,-.418)
    a.cut([(-.91,-.514),(0,.131),(.91,-.514)],ivory,0,0,.094,.042)
    a.cut([(-.906,.486),(0,-.225),(.906,.486)],'904631',0,0,.129,.036)
    a.cut([(-.919,.516),(-.912,.444),(0,-.199),(.912,.444),(.919,.516)],ivory,0,0,.158,.043)
    for s in [-1,1]:
        for i in range(-5,6):a.panel(red if i%2==0 else blue,i*.148,s*.44,.206,.095,.061,.013,.009,.414)
        for i in range(4):
            u=.33+.129*i
            a.bar('e2b86f',s*u,.736*u-.132,s*(u+.057),.736*(u+.057)-.132,.202,.013,.011)
    a.seal(0,-.036,.197,1.064)
    return a.blender(col,'The express letter',.0012)

def feather(col,s):
    a=Plate()
    def cubic(A,B,C,D,n=13):
        w=((i/n,1-i/n) for i in range(n))
        return [(u**3*A[0]+3*t*u**2*B[0]+3*t**2*u*C[0]+t**3*D[0],
            u**3*A[1]+3*t*u**2*B[1]+3*t**2*u*C[1]+t**3*D[1]) for t,u in w]
    outline=(cubic((0,0),(.018,-.25),(.745,-.346),(1.033,.254))+
        cubic((1.033,.254),(.863,.17),(.371,.226),(.118,.161))+
        cubic((.118,.161),(.03,.152),(-.047,.091),(0,0),8))
    for i in range(3):
        angle=.251-.423*i
        k=1-.128*i
        for color,dy,h in [('9d4c32',-.055,.976),('ffc163',-.012,1.),('fff6cd',.036,.991)]:
            pts=[(x*k*s*h,y+dy) for x,y in outline]
            a.cut(pts,color,0,-.047*i,dy+.062*i,.052,s*angle)
        a.bar('eead4e',s*.128,-.047*i,s*(.121+.568*k)*cos(angle),-.047*i+(.121+.568*k)*sin(angle),.088+.062*i,.021,.01)
    a.dot('eba64a',0,0,.271,.129,.06)
    a.dot('ffed98',0,0,.3,.079,.025)
    return a.blender(col,'Vanes · '+('right' if s>0 else 'left'),.00225)

def plaster(col):
    a=Plate();brown='753137'
    a.panel('4b2131',0,-.057,-.069,4.23,1.196,.085,.479)
    a.panel('cf733b',0,0,-.012,4.21,1.205,.098,.488)
    a.panel('ffc571',0,0,.072,4.107,1.094,.042,.452)
    for s in [-1,1]:
        for j in range(3):
            for i in [-1,0,1]:
                x=s*(1.237+.236*j);y=i*.244
                a.dot('ffeba2',x,y-.022,.114,.071,.013,20);a.dot(brown,x,y,.126,.062,.019,20)
        for j in range(22):
            a.panel('fff0ba',.153*(j-10.5),s*.421,.114,.083,.017,.017,.007)
    a.panel(brown,0,-.006,.119,2.083,1.033,.047,.15)
    a.panel('ffdc8f',0,.016,.154,2.041,.933,.057,.138)
    a.panel('096566',0,.016,.201,1.959,.865,.057,.12)
    a.panel('137c64',0,.051,.242,1.851,.667,.031,.086)
    text=[
      [(0,0),(0,6),(2.5,6),(3.35,5.25),(3.35,3.6),(2.62,2.93),(0,2.93)],
      [(0,0),(1.246,6),(2.144,6),(3.4,0),None,(.52,2.234),(2.879,2.234)],
      [(0,6),(3.4,6),None,(1.7,6),(1.7,0)],
      [(3.35,5.103),(2.604,6),(.822,6),(0,5.137),(0,.852),(.867,0),(2.577,0),(3.35,.846)],
      [(0,0),(0,6),None,(3.4,6),(3.4,0),None,(0,3),(3.4,3)]]
    for j,pts in enumerate(text):
        def xy(q):return .342*(j-2)+(q[0]-1.7)*.062,(q[1]-3)*.078+.037
        for p,q in zip(pts,pts[1:]):
            if p and q:a.bar('fff1be',*xy(p),*xy(q),.274,.067,.032)
    a.seal(.98,-.317,.217,1.237)
    return a.blender(col,'Security patch',.00162)

def star(col):
    a=Plate()
    pts=[((1 if i%2==0 else .516)*cos(i*pi/5+pi/2),(1 if i%2==0 else .516)*sin(i*pi/5+pi/2)) for i in range(10)]
    for colr,dy,sz,z,h in [('c34828',-.061,1.07,0,.119),('ffc328',0,1.031,.101,.113),('ffeb77',.021,.814,.196,.038)]:
        a.cut([(x*sz,y*sz) for x,y in pts],colr,0,dy,z,h)
    return a.blender(col,'Constellation',.017)

def geometry(ob,dg):
    obj=ob.evaluated_get(dg)
    me=obj.to_mesh()
    me.calc_loop_triangles()
    def read(items,key,shape,dtype='f'):
        a=np.empty(len(items)*shape,dtype)
        items.foreach_get(key,a)
        return a.reshape(-1,shape)
    loops=read(me.loops,'vertex_index',1,'i4').ravel()
    # Split sharp normals at the crease, keeping a single index per corner.
    pos=read(me.vertices,'co',3)[loops]
    n=read(me.corner_normals,'vector',3)
    c=read(me.color_attributes['Paint'].data,'color_srgb',4)[loops,:3]
    faces=read(me.loop_triangles,'loops',3,'i4').ravel()
    raw=np.empty((len(loops),12),'u1')
    raw[:,:6]=np.rint(pos*10000).astype('<i2').view('u1')
    raw[:,6:9]=np.rint(n*127).astype('i1').view('u1')
    raw[:,9:]=np.rint(np.clip(c,0.,1.)*255).astype('u1')
    verts,j,remap=np.unique(raw.view('V12').ravel(),return_index=True,return_inverse=True)
    assert len(verts)<65536 and abs(pos).max()<3.27
    enc=lambda data:base64.b64encode(data.tobytes()).decode('ascii')
    packed=[enc(verts),enc(remap.ravel()[faces].astype('<u2'))]
    obj.to_mesh_clear()
    return packed
