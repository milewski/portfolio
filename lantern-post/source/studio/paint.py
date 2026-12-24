"""Blender surfacing and presentation lighting shared by the four stages."""
import bpy as b
from math import radians
from mathutils import Vector
from functools import lru_cache

NAMES=('Porcelain','Timber','Leaves','Lantern glass','Rooftile','Brass','Pavers','Cloth',
       'Water','Whitewater','Waterfall','Enamel','Steam','Fog','Firefly','Wake','Clouds',
       'Contact','Keycap','Alloy','Backlight','Carbon','Signal','Monospace','Bad reference','Bit rot','Safe',
       'Scan lines','Fleece','Velvet','Blush','Brocade','Balloon silk','Nova glaze','Periwinkle')
MITE=('Velvet','Chitin','Ivory','Amber','Steel','Ceramic','Glint','Ink','Iris','Crystalline')

def linear(hex):
    return tuple((u/255/12.92 if u<=10 else ((u/255+.055)/1.055)**2.4) for u in bytes.fromhex(hex))

@lru_cache(None)
def surface(kind,mode,hue=None):
    mite=kind=='mite'
    st=MITE if mite else NAMES
    name=st[mode] if mode<len(st) else ('Keycap' if mode<128 else 'Legend')
    m=b.data.materials.new(name+(' · '+hue if hue else ' · Paint'))
    m.use_nodes=True
    nt=m.node_tree
    bs=nt.nodes.get('Principled BSDF')
    if hue:
        color=(*linear(hue),1.)
        bs.inputs['Base Color'].default_value=color
        m.diffuse_color=color
    else:
        c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Paint';c.location=(-411,104)
        nt.links.new(c.outputs['Color'],bs.inputs['Base Color'])
    em=({3:1.42,6:.75,7:.18} if mite else {3:2.42,9:.285,10:.31,11:.262,12:.355,14:3.61,15:.276,20:.75}).get(mode,.093)
    if hue:bs.inputs['Emission Color'].default_value=color
    else:nt.links.new(c.outputs['Color'],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=em
    bs.inputs['Roughness'].default_value=.85
    if name in ('Fleece','Velvet','Brocade'):
        bs.inputs['Sheen Weight'].default_value=.143 if name=='Velvet' else .092
        bs.inputs['Sheen Roughness'].default_value=.737
    if name in ('Balloon silk','Nova glaze'):
        bs.inputs['Roughness'].default_value=.347 if mode==32 else .27
        bs.inputs['Coat Weight'].default_value=.18
        bs.inputs['Coat Roughness'].default_value=.24
    if name=='Periwinkle':
        bs.inputs['Sheen Weight'].default_value=.148
        bs.inputs['Sheen Roughness'].default_value=.72
    if name in ('Steel','Brass','Alloy'):
        bs.inputs['Roughness'].default_value=.45
        bs.inputs['Metallic'].default_value=.303
    elif name=='Steam':bs.inputs['Alpha'].default_value=.302
    elif name in ('Glint','Iris','Crystalline'):bs.inputs['Roughness'].default_value=.323
    elif name=='Water':
        # Thin surface. The bed is visible in the native scene as well.
        bs.inputs['Alpha'].default_value=.29
        bs.inputs['Roughness'].default_value=.207
        bs.inputs['Metallic'].default_value=.26
        noise=nt.nodes.new('ShaderNodeTexNoise');noise.location=(-711,-154)
        noise.inputs['Scale'].default_value=2.84;noise.inputs['Detail'].default_value=3
        tex=nt.nodes.new('ShaderNodeTexCoord');tex.location=(-941,-154)
        nt.links.new(tex.outputs['Object'],noise.inputs[0])
        bump=nt.nodes.new('ShaderNodeBump');bump.location=(-299,-137)
        bump.inputs['Strength'].default_value=.307;bump.inputs['Distance'].default_value=.076
        nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

def setup(kind,title,stem):
    s=b.context.scene
    s.name=title
    s.render.fps=60
    s.render.resolution_percentage=100
    s.render.resolution_x,s.render.resolution_y=(2164,727) if kind=='town' else (1920,1080)
    s.render.image_settings.file_format='PNG';s.render.filepath='//'+stem+'-native.png'
    s.view_settings.view_transform='AgX'
    s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True
    s.cycles.max_bounces=4
    if kind!='town':
        s.render.film_transparent=True
        if kind=='mite':s.render.resolution_x=s.render.resolution_y=2100
    try:
        cp=b.context.preferences.addons['cycles'].preferences;cp.compute_device_type='OPTIX';cp.get_devices()
        for dev in cp.devices:dev.use=(dev.type=='OPTIX')
        if any(dev.use for dev in cp.devices):s.cycles.device='GPU'
    except Exception as err:print('CPU renderer',err)
    s.world=b.data.worlds.new('Apricot sky');s.world.use_nodes=True
    bg=s.world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value=(.411,.526,.71,1);bg.inputs[1].default_value=.543
    s.unit_settings.system='METRIC'
    s.tool_settings.use_keyframe_insert_auto=False
    s.render.fps_base=1.
    return s

def setup_camera(s,c,kind,layout):
    def lamp(label,p,t,energy,rgb,rad):
        d=b.data.lights.new(label,t);o=b.data.objects.new(label,d);c.objects.link(o)
        o.location=p;d.energy=energy;d.color=rgb
        if t=='SUN':d.angle=rad;o.rotation_euler=Vector((-p[0],-p[1],-p[2])).to_track_quat('-Z','Y').to_euler()
        else:d.shadow_soft_size=rad
    lamp('Afternoon • key',(-7,-8,12),'SUN',2.44,(1,.739,.488),.23)
    lamp('Blue sky • fill',(5,0,2),'SUN',.91,(.474,.702,1),.379)
    lamp('Edge light',(-4,11,7),'SUN',1.213,(1,.585,.347),.33)
    for x,y,z,r,col,power in layout['lights']:
        if r>.278:lamp('Lantern',(x,y,z),'POINT',16*r*r*power,linear(col),r*.191)
    d=b.data.cameras.new('Viewfinder')
    o=b.data.objects.new('Viewfinder',d);c.objects.link(o);s.camera=o
    if kind=='town':
        pos,aim=(.12,-31.1,11.36),(0,-1.6,3.37)
        d.lens=27.;d.sensor_fit='HORIZONTAL'
    else:
        pos,aim,scale={'mite':((0,-32,4),(0,0,4),14.01),
            'swarm':((0,-18,2.5),(0,0,1.4),14.56),'rush':((0,-18,3.21),(0,0,1.58),18.1)}[kind]
        d.type='ORTHO';d.ortho_scale=scale
    o.location=pos;o.rotation_euler=(Vector(aim)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    d.clip_start=.023;d.clip_end=300
    s.display.shading.light='STUDIO'
    s.display.shading.color_type='VERTEX'
    for screen in b.data.screens:
        for a in screen.areas:
            if a.type=='VIEW_3D':
                space=a.spaces.active
                space.overlay.show_overlays=False;space.shading.color_type='VERTEX'
                space.shading.show_specular_highlight=False;space.shading.show_cavity=True
                space.shading.cavity_type='WORLD'
                space.region_3d.view_perspective='CAMERA';space.region_3d.view_camera_zoom=9.
                space.region_3d.view_location=aim;space.region_3d.view_distance=23
