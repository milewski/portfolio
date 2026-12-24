"""Release the isolated, fully rigged Compose character and transparent portrait."""
import sys,bpy as b,math
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import HOME,CACHE,score
from glpack import finish

s=b.context.scene
assert b.app.background and s.name.startswith('Compose')
b.context.preferences.filepaths.save_version=0
s.name='The Great Pull Request'
s.camera.name='Full figure';s.camera.data.ortho_scale=22.238
s.render.resolution_x=3840;s.render.resolution_y=2160
s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
s.render.resolution_percentage=100;s.cycles.samples=48;s.cycles.use_denoising=True
s.render.filepath='//compose-kraken.png'
for name,scale,eye,at in [('Eye and firing line',9.7,(0.,-31.,1.4),(0,0,1.4)),
    ('Tentacles · side elevation',21.7,(17.,-32.,4.),(0.,0.,-.17))]:
    child=s.camera.copy();child.data=s.camera.data.copy();child.name=name
    s.camera.users_collection[0].objects.link(child);child.data.ortho_scale=scale
    child.location=eye;child.rotation_euler=(Vector(at)-child.location).to_track_quat('-Z','Y').to_euler()
score(s,'kraken')
s['Notes']='The camera faces +Y. Scrub the marked poses to edit the expression or the eight arm chains. Full performance in lantern-post-kraken.blend.'
s.frame_set(1+round(5.45*60))
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active;v.overlay.show_overlays=False
        v.shading.color_type='MATERIAL';v.shading.type='SOLID'
        v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=8
b.ops.wm.save_as_mainfile(filepath=str(HOME/'compose-kraken.blend'),compress=True)
if 'glb' in sys.argv:
    path=HOME/'compose-kraken.glb'
    b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_frame_step=1,
        export_animation_mode='SCENE',export_anim_scene_split_object=False,export_anim_slide_to_zero=True,
        export_optimize_animation_keep_anim_armature=False,export_cameras=True,
        export_yup=True,export_apply=True,export_extras=True)
    finish(path)
if 'render' in sys.argv:
    s.frame_set(1+round(5.45*60));b.ops.render.render(write_still=True)
