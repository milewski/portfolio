"""Check the saved watch in Blender, both by itself and stowed on the desk."""
import bpy
import bmesh
import math
from pathlib import Path
from mathutils import Vector, Quaternion

HOME = Path(__file__).resolve().parents[1]


def check(scene, installed=False):
    assert not bpy.data.libraries
    case = scene.objects['Watch • Case']
    photo = scene.objects['Watch • miniature']
    lid = scene.objects['Watch • Lid']
    hand = scene.objects['Watch • Escape wheel']
    catch = scene.objects['Watch • Spring']
    assert lid.parent == case and hand.parent == case and catch.parent == case
    assert photo in lid.children_recursive and photo.get('Watch image')
    assert all(abs(x - case.scale.x) < 1e-6 for x in case.scale)
    assert scene.render.fps / scene.render.fps_base == 60
    assert case['Open frame'] < case['Close frame']
    surface = photo.data
    print_nodes = [node.image for node in surface.materials[0].node_tree.nodes if node.type == 'TEX_IMAGE']
    assert len(print_nodes) == 1
    image = print_nodes[0]
    assert image.size[0] == image.size[1] >= 128
    assert image.filepath == '//miniature.png'
    assert image.packed_file and all(p.filepath == '//miniature.png' for p in image.packed_files)
    payload = image.packed_file.data
    assert payload in (HOME / 'signal-watch.glb').read_bytes()
    # The image must have its top near the far edge of the lid and its
    # right side on the viewer's right. A square UV crop preserves aspect.
    uv = surface.uv_layers.active.data
    for loop in surface.loops:
        p = surface.vertices[loop.vertex_index].co
        u, v = uv[loop.index].uv
        assert abs((u-.5)*.764 - .499*p.x) < .00001
        assert abs((v-.5)*.764 + .499*p.y) < .00001
    if installed:
        assert case.parent == scene.objects['Signal station']
        assert (case.location - Vector(case['Signal station'])).length < .00001
        assert abs(case.rotation_quaternion.to_euler().z - case['Local yaw']) < .00001
        assert payload in (HOME / 'lantern-post.glb').read_bytes()
        for ctrl in (lid, hand, catch):
            tracks = ctrl.animation_data.nla_tracks
            assert len(tracks) == 1 and tracks[0].mute and tracks[0].strips[0].action
            assert not ctrl.animation_data.action
        for frame in [1, 96, 202, 396, 1880, 2880]:
            scene.frame_set(frame)
            assert lid.rotation_quaternion.angle < 1e-6, 'The main loop should keep the watch closed'
        return

    assert not case.parent and (scene.frame_start, scene.frame_end) == (1, 480)
    assert scene.camera and scene.render.film_transparent
    all_parts = {case, *case.children_recursive}
    assert all(o in all_parts or o.type in ('LIGHT', 'CAMERA') for o in scene.objects)
    assert all(o.animation_data.action for o in (lid, hand, catch))
    members = [o for o in all_parts if o.type == 'MESH']
    for ob in members:
        bm = bmesh.new()
        try:
            bm.from_mesh(ob.data)
            assert not any(e.is_wire for e in bm.edges), ob.name
            if ob != photo:
                assert all(e.is_manifold and e.is_contiguous for e in bm.edges), ob.name
            assert all(f.calc_area() > 1e-12 for f in bm.faces), ob.name
        finally:
            bm.free()
    # The picture is on the inner face only. Test cover occlusion from
    # directly above when shut and the dedicated camera angle when open.
    def seen(frame, direction):
        scene.frame_set(frame)
        center = photo.matrix_world.translation
        eye = center + direction.normalized() * .55
        hit = scene.ray_cast(bpy.context.evaluated_depsgraph_get(), eye, center - eye)
        assert hit[0], frame
        return hit[4]
    assert seen(1, Vector((0,0,1))) != photo
    assert seen(480, Vector((0,0,1))) != photo
    for f in [case['Open frame'], 229, case['Close frame']]:
        assert seen(f, Vector((.15,-.86,.5))) == photo
        assert abs(math.degrees(lid.rotation_quaternion.angle)-113.5) < .01
    last = {}
    for frame in range(1, 482):
        scene.frame_set(frame)
        for ob in [lid, hand, catch]:
            # Blender interpolates the four F-curves separately and
            # normalizes when building the transform, as does the exporter.
            raw = ob.rotation_quaternion
            assert .85 < raw.magnitude < 1.15, (ob.name, frame, raw.magnitude)
            q = raw.normalized()
            assert abs(q.dot(ob.matrix_basis.to_quaternion())) > .99999
            if frame > 1:
                assert abs(q.dot(last[ob])) > .993, (ob.name,frame)
            last[ob] = q
    assert all(abs(q.dot(Quaternion())) > .99999 for q in last.values())
    print(len(all_parts), 'editable watch components, packed print and all 480 frames checked.')


if __name__ == '__main__':
    assert bpy.app.background
    check(bpy.context.scene)
