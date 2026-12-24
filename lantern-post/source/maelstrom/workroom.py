"""Components used at authoring time in Blender 5.2.

Axes in the paper theatre are X across the page, Z up and Y away from the reader.
One illustrated page measures 12 units from top to bottom on a landscape screen.
"""
import bpy
import sys
import json
from pathlib import Path
from math import pi,tau,cos,sin,sqrt,atan2,radians,degrees,exp,floor
from mathutils import Vector,Matrix,Quaternion,Euler
import numpy as np
from functools import lru_cache
from contextlib import contextmanager

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'studies'/'theatre'
CACHE.mkdir(exist_ok=True)
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
FPS=60
END=24.8
def frame(t):
    return round(t*FPS)+1

def info(*args):print(*args,flush=True)
def clamp(t):return min(1.,max(0.,t))
def mix(a,b,u):return a+(b-a)*u
def ease(t,a,b):
    t=clamp((t-a)/(b-a));return t*t*(3.-2.*t)
def smooth(t,a,b):
    t=clamp((t-a)/(b-a));return t*t*t*(10.+t*(-15.+6.*t))
def arc(t,a,b,c,d):return ease(t,a,b)-ease(t,c,d)
def bump(t,m,w):return exp(-((t-m)/w)**2)
def ring(t,a,hz,decay):
    k=max(0.,t-a)
    return sin(k*tau*hz)*exp(-k*decay)
def unit(a):
    return a/np.maximum(1.e-14,np.linalg.norm(a,axis=-1,keepdims=True))

b=bpy
scene=b.context.scene
scene.frame_start=1;scene.frame_end=frame(END)-1;scene.render.fps=FPS
scene.render.resolution_x=1920;scene.render.resolution_y=1080;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True;scene.cycles.max_bounces=4
try:
    prefs=b.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='OPTIX';prefs.get_devices()
    for dev in prefs.devices:dev.use=dev.type=='OPTIX'
    if any(d.use for d in prefs.devices):scene.cycles.device='GPU'
except Exception as e:print(e)
origin=(0,0,0)
groups={}
active=[]
def collection(label):
    if label not in groups:
        bank=b.data.collections.new(label)
        scene.collection.children.link(bank)
        groups[label]=bank
    return groups[label]
@contextmanager
def drawing(label):
    active.append(collection(label))
    try:yield
    finally:active.pop()

def attach(ob,parent=None,at=origin,rot=origin):
    (active[-1] if active else scene.collection).objects.link(ob)
    ob.parent=parent
    ob.location=at;ob.rotation_euler=rot
    return ob
def control(label,parent=None,at=origin,rot=origin):
    c=attach(b.data.objects.new(label,None),parent,at,rot)
    c.empty_display_type='ARROWS';c.empty_display_size=.143
    return c
def linear(v):
    return ((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
def rgb(h):
    return tuple(linear(i/255.) for i in bytes.fromhex(h))
def paint(name,pigment,kind='matte',shine=.66,glow=.04):
    m=b.data.materials.new(name)
    m.use_nodes=True
    m['tone']=pigment
    m['finish']=kind
    m.diffuse_color=(*rgb(pigment),1)
    shader=m.node_tree.nodes.get('Principled BSDF').inputs
    shader['Base Color'].default_value=m.diffuse_color
    shader['Roughness'].default_value=shine
    shader['Emission Color'].default_value=m.diffuse_color
    shader['Emission Strength'].default_value=glow
    shader['Specular IOR Level'].default_value=.31
    if kind=='gold':shader['Metallic'].default_value=.372
    if kind=='ink':shader['Specular IOR Level'].default_value=.066
    return m

def mesh(parent,name,verts,faces,materials,ids=None,sub=0,at=origin,rot=origin,smooth=True):
    data=b.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    if isinstance(materials,b.types.Material):materials=[materials]
    for m in materials:data.materials.append(m)
    if ids is not None:data.polygons.foreach_set('material_index',np.asarray(ids,'i4'))
    if smooth:data.polygons.foreach_set('use_smooth',np.ones(len(data.polygons),bool))
    obj=attach(b.data.objects.new(name,data),parent,at,rot)
    if sub:
        modifier=obj.modifiers.new('Silhouette • Catmull-Clark','SUBSURF')
        modifier.levels=modifier.render_levels=sub
    return obj

def webbing(n,m,close=False,flip=False):
    result=[]
    for j in range(m-1):
        for i in range(n if close else n-1):
            a=j*n+i;c=j*n+(i+1)%n
            face=(a,c,c+n,a+n)
            result.append(face[::-1] if flip else face)
    return result

def loft(parent,name,rows,mat,sub=2,at=origin,rot=origin,flip=False):
    m=len(rows);n=len(rows[0])
    assert all(len(row)==n for row in rows)
    faces=webbing(n,m,True,flip)
    cap0=tuple(range(n))[::-1];cap1=tuple(range((m-1)*n,m*n))
    faces.extend([cap0[::-1] if flip else cap0,cap1[::-1] if flip else cap1])
    return mesh(parent,name,[p for row in rows for p in row],faces,mat,sub=sub,at=at,rot=rot)

def egg(parent,name,at,sizes,mat,rot=origin,n=12,rows=8,power=1,sub=1):
    if isinstance(sizes,(int,float)):sizes=[sizes]*3
    x,y,z=sizes
    def f(a):return (abs(a)**power)*(1 if a>=0 else -1)
    result=[]
    for j in range(rows+1):
        t=(j/rows-.5)*(pi-.25)
        result.append([(x*f(cos(t))*f(cos(a*tau/n)),y*f(cos(t))*f(sin(a*tau/n)),z*f(sin(t))) for a in range(n)])
    return loft(parent,name,result,mat,sub,at,rot)

def stroke(parent,name,path,width,material,closed=False,at=origin,rot=origin,bevel=2,res=5):
    data=b.data.curves.new(name,'CURVE')
    data.dimensions='3D';data.resolution_u=res;data.bevel_resolution=bevel
    data.twist_mode='MINIMUM'
    data.use_fill_caps=not closed;data.bevel_depth=width
    sp=data.splines.new('BEZIER');sp.bezier_points.add(len(path)-1)
    sp.use_cyclic_u=closed
    for v,q in zip(sp.bezier_points,path):
        v.co=q[:3];v.radius=q[3] if len(q)>3 else 1
        v.handle_left_type=v.handle_right_type='AUTO'
    obj=attach(b.data.objects.new(name,data),parent,at,rot)
    data.materials.append(material)
    if not closed:obj.modifiers.new('Seal end rings','WELD').merge_threshold=.00001
    return obj

def loop(parent,label,p,radius,w,mat,aspect=1.,rot=origin,n=12):
    return stroke(parent,label,[(radius*cos(tau*i/n),0,radius*aspect*sin(tau*i/n)) for i in range(n)],
                  w,mat,True,at=p,rot=rot,res=4)

def film_camera(name,pos,focus,span):
    cam=b.data.cameras.new(name);cam.type='ORTHO';cam.ortho_scale=span
    ob=attach(b.data.objects.new(name,cam),None,pos)
    ob.rotation_euler=(Vector(focus)-ob.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=ob
    return ob

def stage_lights():
    scene.world=b.data.worlds.new('Light reflected from the river')
    scene.world.color=(.108,.156,.32)
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    def soft(label,color,pos,watts,size):
        data=b.data.lights.new(label,'AREA')
        data.energy=watts;data.color=color;data.shape='DISK';data.size=size
        ob=attach(b.data.objects.new(label,data),None,pos)
        ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
    with drawing('99   Lighting'):
        soft('High window',(1,.904,.806),(-6,-8,9),1950,7)
        soft('Water fill',(.297,.736,1),(6,-6,-1.8),1020,6)
        soft('Golden rim',(1,.531,.237),(5,3,6),2884,5)
        soft('Blue pencil',(.368,.733,1),(-5,4,1),1872,4.8)
        soft('Paper bounce',(1,.464,.262),(-1,-8,-4),453,5)

def proof(label,frames,width=1320,height=752,transparent=True,samples=11):
    scene.render.resolution_x=width;scene.render.resolution_y=height
    scene.render.film_transparent=transparent
    scene.cycles.samples=samples
    for j,t in enumerate(frames):
        scene.frame_set(frame(t))
        scene.render.filepath=str(CACHE.parent/(label+str(j)+'.png'))
        bpy.ops.render.render(write_still=True)
