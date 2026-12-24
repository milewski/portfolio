"""Check the saved character, timeline, packed audio and render camera."""
import bpy
import math

scene = bpy.context.scene
assert scene.name == 'The Paper Mite'
assert scene.frame_end == 1344 and scene.render.fps == 60
assert scene.camera.data.type == 'ORTHO'
assert len(scene.timeline_markers) == 14
assert len(bpy.data.actions) == 40
track = next(s for s in scene.sequence_editor.strips if s.type == 'SOUND')
assert track.sound.packed_file and track.sound.packed_file.size == 4300844
duration = track.right_handle - track.left_handle
assert track.left_handle == 1 and abs(duration - 1344) <= 1
parts = [obj for obj in scene.objects if obj.animation_data]
assert len(parts) == 40
for frame in [1, 135, 214, 243, 387, 409, 480, 759, 875, 977, 1037, 1344]:
    scene.frame_set(frame)
    for obj in parts:
        assert all(math.isfinite(v) for row in obj.matrix_world for v in row)
    if frame == 409:
        assert bpy.data.objects['Grip -1'].matrix_world.translation.x < -2.7
        assert bpy.data.objects['Grip 1'].matrix_world.translation.x > 2.7
    if frame >= 1037:
        assert bpy.data.objects['Crown'].matrix_world.translation.z < 0
print('Verified', len(parts), 'animated parts, camera, timeline, markers and', duration, 'frames of packed audio')
