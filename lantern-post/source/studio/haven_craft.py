"""Solid modelling tools for the locks and the floating exchange.

Z is up. The town is in negative Y. Every unit is in the same metres as the
canal. Keep the gates, glass, sky, shell and moving parts in separate groups.
"""
import bpy as b
from math import sin, cos, pi, tau, radians, atan2
from mathutils import Vector, Quaternion

METAL, WICK, WINDOW, TRACE, FALL, CLOUD, SUN, STAR, TIDE, VOID, FLUX, ORBIT, PIXEL, GLAZE = range(1,15)
DURATION = 48
FPS = 30
STEPS = DURATION*FPS
_ID = (0.,0.,0.)
COLLECTIONS = {}
SWATCHES = {}


def colour(code):
    def decode(x):
        t=x/255.
        return t/12.92 if t<=.04045 else ((t+.055)/1.055)**2.4
    return (*map(decode,bytes.fromhex(code)),1.)


def paint(swatch):
    if swatch in SWATCHES:return SWATCHES[swatch]
    code,kind,power=(swatch,0,0) if isinstance(swatch,str) else swatch
    m=b.data.materials.new(f'Haven • {code} • {kind}')
    if b.app.version<(5,0,0):m.use_nodes=True
    m.diffuse_color=colour(code)
    m.roughness=.33 if kind==METAL else .6
    m.metallic=.52 if kind==METAL else .045
    m['Circuit']=kind
    m['Luminance']=power
    node=m.node_tree.nodes.get('Principled BSDF')
    for name,value in [('Base Color',m.diffuse_color),('Roughness',m.roughness),
                       ('Metallic',m.metallic),('Emission Color',m.diffuse_color),
                       ('Emission Strength',power*1.54)]:
        node.inputs[name].default_value=value
    if kind==TIDE:
        node.inputs['Metallic'].default_value=.61
        node.inputs['Roughness'].default_value=.085
    SWATCHES[swatch]=m
    return m


def group(parent,name,layer,p=_ID):
    folder=COLLECTIONS.get(layer)
    if not folder:
        folder=COLLECTIONS[layer]=b.data.collections.new('Haven | '+layer)
        b.context.scene.collection.children.link(folder)
    obj=b.data.objects.new('Haven • '+name,None)
    folder.objects.link(obj)
    obj.parent=parent
    obj.location=p
    obj.rotation_mode='QUATERNION'
    obj.empty_display_type='PLAIN_AXES'
    obj.empty_display_size=.177
    obj['Harbor']=name
    obj['Layer']=layer
    return obj


def attach(name,parent,data,p,rot=_ID):
    ob=b.data.objects.new(name,data)
    parent.users_collection[0].objects.link(ob)
    ob.location=p
    ob.parent=parent
    ob.rotation_euler=rot
    return ob


def solid(name,parent,p,verts,faces,swatch,edge=0,soft=False):
    m=b.data.meshes.new('Haven | '+name)
    m.from_pydata(verts,[],faces)
    m.materials.append(paint(swatch));m.update()
    if soft:
        for f in m.polygons:f.use_smooth=True
    item=attach(name,parent,m,p)
    if edge:
        mod=item.modifiers.new('Soft cast edges','BEVEL')
        mod.width=edge
        mod.segments=2
        mod.use_clamp_overlap=True
        mod.harden_normals=True
        mod.angle_limit=radians(28)
        item.modifiers.new('Panel normals','WEIGHTED_NORMAL')
    return item


def connect(n,levels,cap=True,loop=False):
    f=[]
    if cap:f.extend((tuple(reversed(range(n))),tuple(range((levels-1)*n,levels*n))))
    for k in range(levels-1+int(loop)):
        start=k*n
        end=(k+1)%levels*n
        f.extend((start+i,start+(i+1)%n,end+(i+1)%n,end+i) for i in range(n))
    return f


def cut(name,parent,p,shape,depth,swatch,edge=0,front=False):
    # A custom cross section in XY. Rotate it to XZ for a door, sign or fin.
    if sum(x*b0-y*a for (x,y),(a,b0) in zip(shape,shape[1:]+shape[:1]))<0:shape=shape[::-1]
    v=[(x,y,z) for z in (-depth/2,depth/2) for x,y in shape]
    ob=solid(name,parent,p,v,connect(len(shape),2),swatch,edge)
    if front:ob.rotation_euler.x=pi/2
    return ob


def slab(name,parent,p,size,swatch,edge=0,yaw=0):
    x,y,z=size
    ob=cut(name,parent,p,[(-x/2,-y/2),(x/2,-y/2),(x/2,y/2),(-x/2,y/2)],z,swatch,edge)
    ob.rotation_euler.z=yaw
    return ob


def turn(name,parent,p,section,swatch,n=32,angle=0,soft=False,loop=False):
    v=[(r*cos(j*tau/n+angle),r*sin(j*tau/n+angle),z) for r,z in section for j in range(n)]
    ob=solid(name,parent,p,v,connect(n,len(section),not loop,loop),swatch,0,soft)
    if not loop:
        ob.data.polygons[0].use_smooth=False
        ob.data.polygons[1].use_smooth=False
    return ob


def cylinder(name,parent,p,r,h,c,n=16,vertical=False):
    ob=turn(name,parent,p,[(r,-h/2),(r,h/2)],c,n,soft=n>14)
    if vertical:ob.rotation_euler.x=pi/2
    return ob


def ring(name,parent,p,r,t,c,n=64,sides=6):
    return turn(name,parent,p,[(r+t*cos(j*tau/sides),t*sin(j*tau/sides)) for j in range(sides)],c,n,soft=True,loop=True)


def wire(name,parent,path,r,c,loop=False,quality=0):
    wire=b.data.curves.new('Haven | '+name,'CURVE')
    wire.dimensions='3D'
    wire.bevel_depth=r
    wire.bevel_resolution=quality
    wire.resolution_u=1
    wire.use_fill_caps=not loop
    line=wire.splines.new('POLY')
    line.points.add(len(path)-1)
    for v,p in zip(line.points,path):v.co=(*p,1.)
    line.use_cyclic_u=loop
    wire.materials.append(paint(c))
    item=attach(name,parent,wire,_ID)
    # A filled POLY bevel has duplicate seam points at either end. Keep
    # the path editable and make the evaluated tube a single closed shell.
    if not loop:item.modifiers.new('Seal end rings','WELD').merge_threshold=.00001
    return item


def line(name,parent,a,c,r,col,count=8):
    a,c=Vector(a),Vector(c)
    ob=cylinder(name,parent,(a+c)*.5,r,(c-a).length,col,count)
    ob.rotation_euler=(c-a).to_track_quat('Z','Y').to_euler()
    return ob


def motion(obj,keys,mode='BEZIER'):
    """Insert local poses. Store a guard pose at frame 1441 for playback."""
    q=Quaternion()
    for t,p,rot,scale in keys:
        frame=1+round(t*FPS)
        if p is not None:
            obj.location=p
            obj.keyframe_insert(data_path='location',frame=frame)
        if rot is not None:
            if rot.dot(q)<0:rot.negate()
            obj.rotation_quaternion=rot
            q=rot
            obj.keyframe_insert(data_path='rotation_quaternion',frame=frame)
        if scale is not None:
            obj.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale
            obj.keyframe_insert(data_path='scale',frame=frame)
    action=obj.animation_data.action
    action.name=obj.name+' | passage'
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    for point in fc.keyframe_points:
                        point.interpolation=mode
                        if mode=='BEZIER':
                            point.handle_left_type=point.handle_right_type='AUTO_CLAMPED'


def revolutions(root,axis,loops,initial=0):
    n=abs(loops)*8
    motion(root,[(i*DURATION/n,None,Quaternion(axis,initial+tau*i*loops/n),None)
                 for i in range(n+1)],'LINEAR')
