"""Check the released Composer and FrankenPHP take in background Blender."""
import bpy
import bmesh


def check(scene):
    assert scene.get('Take') == 'march' and len(bpy.data.scenes) == 1
    assert not bpy.data.libraries and not bpy.data.sounds
    assert (scene.frame_start, scene.frame_end) == (1, 240)
    assert scene.camera.data.type == 'ORTHO'
    render = scene.render
    assert render.fps / render.fps_base == 60
    assert render.film_transparent and render.image_settings.color_mode == 'RGBA'
    assert render.resolution_x == render.resolution_y == 2160

    root = scene.objects['FrankenPHP • parade']
    cast = {root, *root.children_recursive}
    assert root.parent is None
    assert all(o in cast or o.type in {'CAMERA', 'LIGHT'} for o in scene.objects)
    controls = [o for o in cast if 'Part' in o]
    assert all(o['Channel'].startswith(('FrankenPHP • ', 'Composer • ')) for o in controls)
    seat = scene.objects['Composer • travelling seat']
    saddle = scene.objects['FrankenPHP • saddle']
    arms = [o for o in controls if o['Channel'] == 'Composer • cue']
    feet = [o for o in controls if o['Channel'] == 'FrankenPHP • step']
    assert len(feet) == 4 and len(arms) == 2
    assert all(o in seat.children_recursive for o in arms)
    assert all(o.animation_data and o.animation_data.action for o in [*feet, *arms, seat])

    # The nose and head form one subdivided cage, including the hollow lip.
    hook = scene.objects['FrankenPHP • trunk']
    cage, = [o for o in hook.children if o.type == 'MESH' and o.data.shape_keys]
    assert any(m.type == 'SUBSURF' for m in cage.modifiers)
    shape = cage.data.shape_keys
    assert shape.use_relative and shape.animation_data.action
    assert list(shape.key_blocks.keys()) == [
        'Basis', 'Play the high note', 'Find the bass', 'Curl to starboard', 'Curl to port',
        'Tuck the tip', 'Reach for the baton']
    mesh = bmesh.new()
    try:
        mesh.from_mesh(cage.data)
        assert all(e.is_manifold and e.is_contiguous for e in mesh.edges)
        assert all(f.calc_area() > 1e-11 for f in mesh.faces)
        assert sum(len(f.verts) == 4 for f in mesh.faces) > .9 * len(mesh.faces)
    finally:
        mesh.free()

    scene.frame_set(1)
    start = {o: o.matrix_world.copy() for o in controls}
    neutral = [arm.rotation_quaternion.copy() for arm in arms]
    sweeps = [0., 0.]
    pads = [[] for o in feet]
    horn = []
    for frame in range(1, 242):
        scene.frame_set(frame)
        assert root.matrix_world.translation.length < 1e-5
        assert (seat.matrix_world.translation - saddle.matrix_world.translation).length < .16
        horn.append([k.value for k in list(shape.key_blocks)[1:]])
        for i, o in enumerate(arms):
            sweeps[i] = max(sweeps[i], neutral[i].rotation_difference(o.rotation_quaternion).angle)
        for heights, foot in zip(pads, feet):
            q = foot.rotation_quaternion
            heights.append(foot.location.z - .53 * (1 - 2 * (q.x*q.x + q.y*q.y)))
    assert min(sweeps) > .24, sweeps
    for heights in pads:
        assert sum(a < .064 <= b for a, b in zip(heights, heights[1:])) == 5
        assert min(heights) < .012 and max(heights) > .11
    assert horn[0][0] > .72 and all(max(w) - min(w) > .12 for w in zip(*horn))
    assert max(abs(x - y) for x, y in zip(horn[0], horn[-1])) < .00001
    for o, pose in start.items():
        assert max(abs(x) for row in pose - o.matrix_world for x in row) < .0001, o.name
    scene.frame_set(1)
    print('March verified, five strides, two conducting arms, six trunk poses and a closed 240-frame loop')


if __name__ == '__main__':
    assert bpy.app.background
    check(bpy.context.scene)
