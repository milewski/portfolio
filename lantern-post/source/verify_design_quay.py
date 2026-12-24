"""Read-only inspection of the saved Blender geometry and hover assignments.

blender -b studies/studio/town.model.blend --python-exit-code 1 -P source/verify_design_quay.py
"""
import json
from math import cos, radians, sin

import bpy
from mathutils import Vector


def check(scene):
    layout = json.loads(bpy.data.texts[scene['Layout']].as_string())
    labels = layout['techs']
    desk = scene.objects['Design quay']
    parts = desk.children_recursive
    origin = desk.matrix_world.translation
    deps = bpy.context.evaluated_depsgraph_get()
    # Aim through the same points as the tour camera. Local coordinates
    # describe the face of each physical tool or the crest of each mouse.
    targets = {
        'Figma': (-1.139, .314, 1.825),
        'Adobe Photoshop': (-1.083, .04, 1.226),
        'Adobe After Effects': (1.075, .27, 1.236),
        'Adobe Illustrator': (.664, -.072, .995),
        'Adobe InDesign': (.953, -.445, .993),
        'iMac Retina 5K (27-inch, Intel)': (0, .24, 1.49),
        'Logitech MX Master 2S': (-1.23, -.47, 1.062),
        'Logitech MX Master 3': (-.83, -.47, 1.069),
        'Logitech MX Master 4': (.518, -.386, .965),
    }
    yaw, tilt = radians(-99), radians(24)
    eye = Vector(layout['points']['Design quay']) + 3.25 * Vector(
        (sin(yaw)*cos(tilt), -cos(yaw)*cos(tilt), sin(tilt)))
    for label, pos in targets.items():
        assert labels.count(label) == 1, label
        direction = desk.matrix_world @ Vector(pos) - eye
        hit, _, _, face, obj, _ = scene.ray_cast(deps, eye, direction, distance=4.5)
        assert hit and obj in parts, (label, obj)
        if obj.type == 'MESH':
            mesh = obj.data
            index = mesh.polygons[face].vertices[0]
            code = mesh.attributes['Technology ID'].data[index].value
        else:
            code = obj['Technology ID']
        assert labels[code] == label, (label, obj.name, labels[code])
    # All four feet end on the stone and the old letter-reader patch is
    # absent. A proof isolated from the town can run the camera tests too.
    foot = min((obj.matrix_world @ Vector(corner)).z
               for obj in parts if obj.type == 'MESH' for corner in obj.bound_box)
    assert abs(foot-origin.z) < .001, (foot, origin.z)
    if 'East lock' in scene.objects:
        for x in (-1.21, 1.21):
            for y in (-.661, .661):
                top = desk.matrix_world @ Vector((x, y, .086))
                hit, p, _, _, obj, _ = scene.ray_cast(deps, top, (0, 0, -1), distance=.1)
                assert hit and obj not in parts and abs(p.z-foot) < .001, (obj, p.z)
        assert 'Letter reader' in labels
    reels = [o for o in parts if o.name.startswith('Projector • reel ')]
    assert len(reels) == 2
    for obj in reels:
        assert layout['nodes'][obj['Part']]['anim'][:3] == ['spin', 1, 9]
    print('Design quay verified', len(targets), 'visible hover targets, two reel drives and flush feet')


check(bpy.context.scene)
