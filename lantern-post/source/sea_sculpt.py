"""Blender modelling helpers for the Compose sea creature.

Build at the origin, Z up, face toward negative Y. The standalone file retains
the subdivision cage, eyebrows, line work, rig pivots and arm shapes.
"""
import bpy
import numpy as np
import json
from math import sin,cos,pi,atan2,radians,tau,sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree

scene=bpy.context.scene
collection=scene.collection
rig=[]
def palette(name,color,printed=False):
    mat=bpy.data.materials.new(name)
    col=[q/255 for q in bytes.fromhex(color)]
    rgb=[v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in col]
    mat.diffuse_color=(*rgb,1)
    if not mat.use_nodes:mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Roughness'].default_value=.82
    shader.inputs['Specular IOR Level'].default_value=.208
    shader.inputs['Emission Color'].default_value=mat.diffuse_color
    shader.inputs['Emission Strength'].default_value=.24 if printed else .08
    mat['Pigment']=color
    mat['Line']=printed
    return mat

ice=palette('Mantle · powder blue','a3c8e1')
blue=palette('Spot · cloud shadow','709fca')
light=palette('Spot · glint','e2f6fa')
silver=palette('Arms · soft silver','b4d6eb')
under=palette('Web · turned edge','7399b9')
sucker=palette('Cup · porcelain','dfedfa')
groove=palette('Cup · deep slate','4b607e')
ink=palette('Ink · deep indigo','102039',True)
coal=palette('Mouth · background','25172b',True)
candy=palette('Tongue · berry','ea4668',True)
cherry=palette('Tongue · crease','9c2351',True)
ivory=palette('Smile · ivory','fff7df',True)
eye=palette('Eyes · bright ivory','fffdf5',True)
nib=palette('Pupils · navy','10111e',True)
glint=palette('Catchlight','ffffff',True)
crease=palette('Expression · crease','354762',True)
O=(0,0,0)
def binder(name):
    global collection
    collection=bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    return collection

def put(obj,parent,p):
    collection.objects.link(obj)
    obj.parent=parent
    obj.location=Vector(p)-(Vector(parent['At']) if parent else Vector(O))
    return obj
def pivot(name,parent,p=O,anim=None):
    o=put(bpy.data.objects.new(name,None),parent,p)
    o['At']=list(p);o.empty_display_size=.093
    o.empty_display_type='CIRCLE'
    if anim:o['Channel']=json.dumps(anim)
    rig.append(o)
    return o
def surface(parent,name,verts,faces,paint,sub=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(paint)
    mesh.update()
    mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
    obj=put(bpy.data.objects.new(name,mesh),parent,O)
    if sub:
        mod=obj.modifiers.new('Round the silhouette','SUBSURF')
        mod.levels=mod.render_levels=sub
    return obj
def ball(parent,name,p,r,paint,rot=O,n=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(8,n//2))
    ob=bpy.context.object;ob.name=name
    for layer in list(ob.users_collection):layer.objects.unlink(ob)
    put(ob,parent,p)
    ob.scale=(r,r,r) if isinstance(r,(int,float)) else r
    ob.rotation_euler=rot
    ob.data.materials.append(paint)
    ob.data.polygons.foreach_set('use_smooth',np.ones(len(ob.data.polygons),dtype=bool))
    return ob
def stroke(parent,name,pts,w,paint,res=5):
    curve=bpy.data.curves.new(name,'CURVE')
    curve.dimensions='3D';curve.resolution_u=res
    curve.bevel_depth=w;curve.bevel_resolution=2;curve.use_fill_caps=True
    sp=curve.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
    for b,p in zip(sp.bezier_points,pts):
        b.co=p[:3];b.handle_left_type='AUTO';b.handle_right_type='AUTO'
        b.radius=p[3] if len(p)>3 else 1
    ob=put(bpy.data.objects.new(name,curve),parent,O)
    curve.materials.append(paint)
    return ob

def head(parent):
    # A very narrow neck, a shallow cheek plane and a dome that trails back
    # behind the eyes. The cage remains a native editable subdivision mesh.
    rows=[
        (.704,.032,.036,.085,.025),(.771,.276,.278,.082,.016),
        (.869,.462,.424,.108,-.028),(.967,.543,.48,.135,-.045),
        (1.110,.513,.517,.184,-.054),(1.318,.461,.509,.222,-.081),
        (1.488,.524,.591,.214,-.104),(1.638,.703,.703,.152,-.071),
        (1.857,.931,.831,.049,-.012),(2.071,1.048,.925,-.048,.043),
        (2.394,1.125,.984,-.103,.108),(2.729,1.094,.973,-.142,.152),
        (3.001,.985,.887,-.164,.19),(3.258,.757,.705,-.176,.222),
        (3.423,.476,.476,-.18,.238),(3.487,.206,.213,-.176,.243),
        (3.497,.03,.03,-.172,.243)]
    n=28;verts=[];faces=[]
    for z,w,d,x,y in rows:
        for i in range(n):
            a=i*tau/n
            verts.append((x+w*cos(a),y+d*sin(a),z))
    for j in range(len(rows)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.append(tuple(reversed(range(n))))
    faces.append(tuple(range(n*(len(rows)-1),n*len(rows))))
    ob=surface(parent,'Mantle · subdivision cage',verts,faces,ice,2)
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    return BVHTree.FromObject(ob,deps)

class Enamel:
    def __init__(self,shell):
        self.shell=shell
    def front(self,x,z,off=0):
        hit=self.shell.ray_cast(Vector((x,-3,z)),Vector((0,1,0)),5)[0]
        if hit is None:raise ValueError(('Outside the sculpt',x,z))
        return (x,hit.y-off,z)
    def line(self,parent,name,points,radius,paint=ink,offset=.017):
        data=[(*self.front(p[0],p[1],offset),p[2] if len(p)>2 else 1) for p in points]
        return stroke(parent,name,data,radius,paint)
    def coin(self,parent,name,x,z,w,h,material,off=.006,angle=0,n=28,m=6,dome=0):
        pts=[];faces=[]
        a=radians(angle)
        for k in range(m+1):
            r=max(.0001,k/m)
            for j in range(n):
                t=tau*j/n
                u,v=w*r*cos(t),h*r*sin(t)
                pts.append(self.front(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),off+dome*(1-r*r)))
        for k in range(m):
            for j in range(n):
                i=k*n+j;q=k*n+(j+1)%n
                faces.append((i,i+n,q+n,q))
        faces.append(tuple(range(n)))
        return surface(parent,name,pts,faces,material)
    def fill(self,parent,name,edge,paint,off=.01,steps=38,rows=9):
        pts=[];faces=[]
        for j in range(rows+1):
            for i in range(steps+1):
                t=-.9998+1.9996*i/steps
                x,lo,hi=edge(t)
                pts.append(self.front(x,lo+(hi-lo)*j/rows,off))
        for j in range(rows):
            for i in range(steps):
                p=j*(steps+1)+i
                faces.append((p,p+1,p+2+steps,p+1+steps))
        return surface(parent,name,pts,faces,paint)

def character(raft):
    binder('01   Mantle and markings')
    face=pivot('Compose • floating mantle',raft,(.12,0,1.035),['mantle'])
    skin=Enamel(head(face))
    for n,(x,z,w,h,a) in enumerate([(.241,3.211,.151,.111,-17),
          (.522,3.042,.118,.186,36),(-.742,2.926,.045,.066,-34)]):
        skin.coin(face,'Powder blue freckle '+str(n+1),x,z,w,h,blue,.005,a)
    skin.coin(face,'Crown glint',-.472,3.297,.135,.033,light,.006,23)
    skin.coin(face,'Crown dot',-.634,3.207,.037,.029,light,.006,32)
    binder('02   Gaze and expression')
    cx=.206
    for s in [-1,1]:
        # The near-horizontal lower lid and sloping upper lid frame small
        # pupils turned towards the bridge of the nose.
        x=cx+s*.217;z=2.013
        lid=pivot('Compose • glare '+str(s),face,skin.front(x,z),['glower',s])
        def eyeShape(t,r=1):
            u=t*s
            q=sqrt(max(0,1-t*t))
            return x+t*.209*r,z+r*(-.026-.172*q+.013*u),z+r*min(.190*q,.101+.145*u+.041*q)
        skin.fill(lid,'Ink rim',lambda t:eyeShape(t,1.06),ink,.019)
        skin.fill(lid,'Eye white',lambda t:eyeShape(t,.946),eye,.036)
        px=x-s*.088;pz=2.006
        iris=pivot('Compose • pupil '+str(s),lid,skin.front(px,pz),['focus',s])
        skin.coin(iris,'Pupil',px,pz,.073,.09,nib,.056,0,n=32,dome=.013)
        skin.coin(iris,'Eye light',px-.016,pz+.037,.022,.023,glint,.076,n=18)
        skin.coin(iris,'Reflected light',px+.029,pz-.04,.009,.009,light,.071,n=14)
        brow=pivot('Compose • scowl '+str(s),face,skin.front(x,z+.176),['brow',s])
        def brows(t):
            u=(1+s*t)*.5
            a=cx+s*(.022+.392*u)
            b=2.029+.303*u-.039*sin(pi*u)
            span=.008+.062*u**.688
            return a,b-span,b+span*.847
        skin.fill(brow,'Wedge brow',brows,ink,.081,24,4)
        def line(root,name,points,r,w=ink,d=.017):
            skin.line(root,name,[(cx+s*a,z,t) for a,z,t in points],r,w,d)
        line(face,'Frown crease',[(.023,2.132,.091),(.019,2.073,.949),(.059,2.032,.65),(.087,2.04,.004)],.012,ink,.042)
        line(face,'Furrow',[(.418,2.411,.097),(.462,2.383,.96),(.486,2.335,.01)],.007)
        line(face,'Squint',[(.14,1.827,.018),(.243,1.781,.72),(.336,1.805,.117)],.011,crease)
        for j in range(3):
            line(face,'Cheek crease',[(.344,1.817-.042*j,.05),(.446,1.81-.071*j,.94),(.518-.018*j,1.815-.086*j,.06)],.008,crease)
    binder('03   Teeth, tongue and jaw')
    jaw=pivot('Compose • indignant shout',face,skin.front(cx,1.606),['roar'])
    def growl(t):
        q=sqrt(1-t*t)
        return cx+.331*t,1.411+.061*q+.024*(1-t*t),1.411+.289*q+.046*(1-t*t)
    skin.fill(jaw,'Open mouth',growl,coal,.031,51)
    # Individually rounded incisors and one small lower tooth.
    for i,(p,z,w,h,a) in enumerate([(-.228,1.638,.023,.038,24),(-.135,1.693,.052,.046,10),(-.018,1.708,.052,.044,4),(.104,1.698,.05,.041,-9),(.218,1.649,.034,.039,-28)]):
        def tooth(t):
            u=t*w;curve=(1-abs(t)**5)**.45
            ty=z+u*sin(radians(a))
            return cx+p+u,ty-h*curve,ty+h*.39*curve
        skin.fill(jaw,'Milk tooth '+str(i+1),tooth,ivory,.048,16,4)
    def tongue(t):
        q=sqrt(1-t*t)
        return cx-.075+.184*t,1.449+.018*t+.032*q,1.448+.161*q+.018*t-.029*np.exp(-((t-.041)/.231)**2)
    skin.fill(jaw,'Coral tongue',tongue,candy,.053)
    skin.line(jaw,'Tongue crease',[(cx-.114,1.532,.129),(cx-.079,1.57,.953),(cx-.054,1.596,.167)],.008,cherry,.064)
    skin.coin(jaw,'Lower tooth',cx+.23,1.487,.04,.029,ivory,.047,-26)
    for i in [-1,1]:
        skin.line(jaw,'Mouth line',[(growl(t)[0],growl(t)[1+(i==1)],1) for t in np.linspace(-1,1,21)],.013,ink,.065)
    skin.line(face,'Chin tuck',[(cx-.188,1.396,.05),(cx-.025,1.427,.91),(cx+.136,1.411,.041)],.011,crease)
    return face
