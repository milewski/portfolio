"""Blender entry point, always run with a factory startup in background mode."""
import bpy
import sys
from pathlib import Path
assert bpy.app.background
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sys.path.insert(0,str(Path(__file__).parent))
from maelstrom.workroom import *
from maelstrom import mantle,features
scene.name='Compose • The great pull request'
stage_lights()
with drawing('00   Pivot'):
    giant=control('01   Compose Kraken')
    skull=control('Head',giant)
with drawing('01   Mantle'):
    shell=mantle.skull(skull)
    deco=mantle.Contours(skull,shell)
    deco.decorate()
    fins=mantle.fins(skull)
with drawing('02   Eyes and brows'):
    eyes=[features.eye(skull,deco,s) for s in [-1,1]]
with drawing('03   Fangs and expression'):
    grin,tongue=features.mouth(skull)
    badge=features.neck(skull)
with drawing('90   Cameras'):
    portrait=film_camera('Expression study',(0,-36,.61),(0,0,.61),10.37)
if 'head' in ARGS:
    proof(ARGS[-1],[0],980,876)
if 'turn' in ARGS:
    for j,(a,c) in enumerate([(-6,0),(10,24),(4,-16),(0,62)]):
        skull.rotation_euler=(radians(a),0,radians(c))
        proof(ARGS[-1]+str(j),[0],876,768)
if 'head' not in ARGS and 'turn' not in ARGS:
    from maelstrom import arms
    with drawing('04   Tentacles'):
        rig,rest=arms.model(giant)
    portrait.location=(0,-36,-.16)
    portrait.data.ortho_scale=19.94
    if 'spread' in ARGS:
        proof(ARGS[-1],[0],1584,946)

    else:
        from maelstrom import performance,keys
        actor=lambda t:performance.perform(t,skull,eyes,grin,tongue,fins,badge)
        if 'check' in ARGS:keys.bones(rig,True)
        if 'gesture' in ARGS:
            for n,t in enumerate(map(float,ARGS[-2].split(','))):
                actor(t)
                keys.pose(rig,t)
                proof(ARGS[-1]+str(n)+'-',[t],854,480,samples=6)


        if 'actor' in ARGS:
            keys.acting(actor,[skull,*[ob for row in eyes for ob in row],grin,tongue,*fins,badge])
            keys.bones(rig)
            for t,label in performance.markers:scene.timeline_markers.new(label,frame=frame(t))
            scene.frame_set(frame(5.45));portrait.data.ortho_scale=21.33333
            b.ops.wm.save_as_mainfile(filepath=str(CACHE/'actor.blend'),compress=True)
            if 'web' in ARGS:
                b.ops.export_scene.gltf(filepath=str(CACHE/'actor.glb'),export_format='GLB',
                  export_frame_step=2,export_animation_mode='SCENE',export_anim_scene_split_object=False,
                  export_optimize_animation_keep_anim_armature=False,export_anim_slide_to_zero=True,
                  export_yup=False,export_apply=True,export_extras=True)

                from studio.glpack import finish
                finish(CACHE/'actor.glb')
