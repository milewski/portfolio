"""Build the Compose character in a clean background Blender session."""
import bpy as b
import sys,math,json
from mathutils import Vector
from pathlib import Path
assert b.app.background
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'source'))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
from sea_sculpt import binder,pivot,character,rig,scene

binder('00   Character')
root=pivot('Docker Compose • the Kraken',None,anim=['ink'])
face=character(root)
study='head' in sys.argv
if not study:
    from sea_arms import build
    build(root,base)
    import sea_export
    sea_export.pack(base,rig)
    if 'pack-only' in sys.argv:sys.exit(0)
scene.name='The Compose Kraken'
stage=b.data.collections.new('10   Portrait lights')
scene.collection.children.link(stage)
def camera():
    cam=b.data.cameras.new('Model sheet')
    obj=b.data.objects.new('Turntable',cam)
    stage.objects.link(obj)
    obj.location=(3.43,-18,4.213)
    obj.rotation_euler=(Vector((.0,0,2.126 if study else 1.774))-obj.location).to_track_quat('-Z','Y').to_euler()
    cam.type='ORTHO';cam.ortho_scale=3.924 if study else 6.58
    scene.camera=obj
def area(name,p,rgb,power,size):
    light=b.data.lights.new(name,'AREA')
    obj=b.data.objects.new(name,light)
    obj.location=p;stage.objects.link(obj)
    obj.rotation_euler=(Vector((0,0,1.9))-obj.location).to_track_quat('-Z','Y').to_euler()
    light.color=rgb;light.energy=power;light.shape='DISK';light.size=size
camera()
area('Apricot',(-3,-5,7),(1,.867,.724),513,4.87)
area('Lake bounce',(5,-1,3),(.49,.758,1),318,4.1)
area('Rim',(-4,4,6),(.75,.896,1),724,3.68)
world=scene.world=b.data.worlds.new('Waterlight')
world.color=(.192,.292,.443)
scene.view_settings.view_transform='AgX'
scene.render.engine='CYCLES';scene.cycles.samples=18;scene.cycles.use_denoising=True
scene.cycles.max_bounces=3
try:
    cp=b.context.preferences.addons['cycles'].preferences;cp.compute_device_type='OPTIX';cp.get_devices()
    for dev in cp.devices:dev.use=(dev.type=='OPTIX')
    if any(dev.use for dev in cp.devices):scene.cycles.device='GPU'
except Exception as err:print(err)
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.resolution_x=1800;scene.render.resolution_y=1450 if study else 1260
scene.render.resolution_percentage=100
for screen in b.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.overlay.show_overlays=False;space.shading.color_type='MATERIAL'
            space.region_3d.view_perspective='CAMERA';space.region_3d.view_camera_zoom=7
b.ops.object.select_all(action='DESELECT')
if not study:
    scene.render.filepath='//compose-kraken.png'
    b.ops.wm.save_as_mainfile(filepath=str(base/'compose-kraken.blend'),compress=True)
    b.ops.export_scene.gltf(filepath=str(base/'compose-kraken.glb'),export_format='GLB',
        export_extras=False,export_animations=False,export_morph=True,export_yup=True,
        export_cameras=False,export_lights=False,use_visible=True,export_apply=False)
if 'proof' in sys.argv or study:
    version=sys.argv[-1]
    scene.render.resolution_percentage=65 if study else 79
    scene.render.filepath=str(base/'studies'/('compose-'+version+'.png'))
    b.ops.render.render(write_still=True)
if 'final' in sys.argv:
    scene.render.resolution_percentage=160
    scene.render.filepath=str(base/'compose-kraken.png')
    scene.cycles.samples=48
    b.ops.render.render(write_still=True)
