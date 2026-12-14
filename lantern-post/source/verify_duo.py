"""Reopen duolingo.blend in background Blender and inspect the editable owl."""
import bpy
import bmesh


def check(scene):
    assert scene.get('Take') == 'duo' and len(bpy.data.scenes) == 1
    assert not bpy.data.libraries and not bpy.data.sounds
    assert (scene.frame_start, scene.frame_end) == (1, 240)
    render = scene.render
    assert render.fps / render.fps_base == 60 and render.film_transparent
    assert scene.camera.data.type == 'ORTHO'
    assert render.resolution_x == render.resolution_y == 2160

    root = scene.objects['Duo • language courier']
    parts = {root, *root.children_recursive}
    assert root.parent is None
    assert all(o in parts or o.type in {'CAMERA', 'LIGHT'} for o in scene.objects)
    controls = [o for o in parts if o.type == 'EMPTY']
    assert len(controls) == 21 and all(o.animation_data and o.animation_data.action for o in controls)
    for o in parts:
        assert o.type in {'MESH', 'CURVE', 'EMPTY'}, o.name
        assert o.name.startswith(('Duo • ', 'Duolingo · ')), o.name
        assert not any(word in o.name.lower() for word in ('card', 'sticker', 'glyph', 'stamp')), o.name

    # The applique is an open surface. Inspect the subdivision control
    # meshes before evaluation, where all the editable loops must be quads.
    cages = [o for o in parts if any(m.type == 'SUBSURF' for m in o.modifiers)]
    assert len(cages) >= 12
    for o in cages:
        mesh = bmesh.new()
        try:
            mesh.from_mesh(o.data)
            assert mesh.faces and all(len(f.verts) == 4 and f.calc_area() > 1e-11 for f in mesh.faces), o.name
            assert all(e.is_manifold and e.is_contiguous for e in mesh.edges), o.name
        finally:
            mesh.free()

    def pair(kind):
        return [scene.objects[f'Duo • {kind} {side}'] for side in (-1, 1)]

    wings = pair('wing')
    bends = []
    for wing in wings:
        cage, = wing.children
        assert cage in cages
        keys = cage.data.shape_keys
        assert keys.animation_data.action and keys.use_relative
        assert list(keys.key_blocks.keys()) == ['Basis', 'Catch the air', 'Feather the return']
        basis, *poses = keys.key_blocks
        for key in poses:
            assert max((p.co - q.co).length for p, q in zip(key.data, basis.data)) > .05, wing.name
            bends.append(key)

    scene.frame_set(1)
    start = {o: o.matrix_world.copy() for o in parts}
    neutral = [o.rotation_quaternion.copy() for o in wings]
    sweep = [0., 0.]
    lids, squint = pair('eyelid'), pair('squint')
    assert min(o.scale.z for o in lids) > .95 and max(o.scale.z for o in squint) < .05
    weights, blink = [], False
    for frame in range(1, 242):
        scene.frame_set(frame)
        weights.append([key.value for key in bends])
        if max(o.scale.z for o in lids) < .05 and min(o.scale.z for o in squint) > .95:
            blink = True
        for i, wing in enumerate(wings):
            sweep[i] = max(sweep[i], neutral[i].rotation_difference(wing.rotation_quaternion).angle)
    assert blink and min(sweep) > .65, (blink, sweep)
    assert all(max(w) - min(w) > .8 for w in zip(*weights))
    # 241 closes the loop but must never become a duplicate display frame.
    assert max(abs(a - b) for a, b in zip(weights[0], weights[-1])) < 1e-5
    for o, pose in start.items():
        assert max(abs(x) for row in pose - o.matrix_world for x in row) < .0001, o.name
    scene.frame_set(1)
    print('Duo verified:', len(cages), 'closed quad cages, four feather poses, blink and 240-frame loop')


if __name__ == '__main__':
    assert bpy.app.background
    check(bpy.context.scene)
