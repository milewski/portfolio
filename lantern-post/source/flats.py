"""Native paper and object motion. Build independently of the expensive arm bake."""
import bpy,sys
from pathlib import Path
assert bpy.app.background
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sys.path.insert(0,str(Path(__file__).parent))
from maelstrom.workroom import *
from maelstrom import leaves,props
scene.name='Tear and launch'
scene.frame_end=frame(END)
with drawing('05   The printed world'):
    leaves.build()
with drawing('06   Stolen property'):
    sockets=props.build()
with drawing('10   Resident accents'):
    from maelstrom import crew
    crew.characters()
if 'bare' not in ARGS:
    from maelstrom import breakers
    breakers.build()
with drawing('90   Cameras'):
    camera=film_camera('Quayside',(0,-41,0),origin,12*16/9)
scene.frame_set(frame(9.18))
b.ops.wm.save_as_mainfile(filepath=str(CACHE/'sheets.blend'),compress=True)
b.ops.export_scene.gltf(filepath=str(CACHE/'sheets.glb'),export_format='GLB',
  export_frame_step=2,export_animation_mode='SCENE',export_anim_scene_split_object=False,
  export_optimize_animation_keep_anim_armature=False,export_anim_slide_to_zero=True,
  export_yup=False,export_apply=False,export_extras=True)
