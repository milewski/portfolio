"""Small-shop modelling tools and GLB publishing.

The editable originals are print-shop.blend and orbit.blend. A collection
contains the hand-off points for one machine. Keep the outlines, material
slots, weighted normals and animation curves editable in those files.
"""
from pathlib import Path
from math import pi, tau, sin, cos, radians, atan2, sqrt, exp
from mathutils import Quaternion, Vector, Euler, Matrix
import bpy as b
import bmesh
import sys
import numpy as np

from haven_craft import (paint, colour, group, solid, attach, connect, cut, slab, turn,
                         cylinder, ring, wire, line, motion, SWATCHES, COLLECTIONS)
from haven_export import panel, write_mesh
from portable import Portable
from reel import evaluate

HOME = Path(__file__).resolve().parents[2]
PROOFS = HOME/'studies'/'toys-proofs'
ORIGIN = (0, 0, 0)
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
INK = '142238'
NIGHT = '243952'
SMOKE = '455476'
RUBBER = '212233'
ENAMEL = 'fff0c9'
BONE = 'f0d79a'
AQUA = '57dfd6'
BLUE = '21769c'
FLAME = 'e64e37'
GOLD = 'ffb32f'
CORAL = 'fd7850'
DARK_RED = '982e3c'
JADE = '1d8383'
WHITE = 'fffbe7'
PORT = 'ff7151'
STARBOARD = '62f7ac'


def alloy(h):
    return h, 19, 0


def glow(h, weight=.45):
    return h, 3, weight


def begin(title, seconds):
    b.ops.wm.read_factory_settings(use_empty=True)
    SWATCHES.clear()
    COLLECTIONS.clear()
    scene = b.context.scene
    scene.name = title
    scene.unit_settings.system = 'METRIC'
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = round(30 * seconds)
    scene.world = b.data.worlds.new('Indigo studio')
    scene.world.color = (.07, .09, .125)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 860
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.view_transform = 'Standard'
    b.context.preferences.filepaths.save_version = 0
    return scene


def pivot(host, name, p=ORIGIN, layer=None):
    obj = group(host, name, layer or host['Layer'], p)
    obj.name = name
    obj.empty_display_size = .055
    return obj


def swivel(obj, axis, period=2., revolutions=1):
    keys = []
    for i in range(8 * abs(revolutions) + 1):
        part = i / (8 * abs(revolutions))
        keys.append((part * period, None, Quaternion(axis, tau * revolutions * part), None))
    motion(obj, keys, 'LINEAR')


def angle(obj, axis, values):
    motion(obj, [(t, None, Quaternion(axis, radians(a)), None) for t, a in values])


def soften(obj, level=1):
    sub = obj.modifiers.new('Silhouette • cage', 'SUBSURF')
    sub.levels = sub.render_levels = level
    for f in obj.data.polygons:
        f.use_smooth = True
    return obj


def twist(obj, axis, angle):
    obj.rotation_euler = Quaternion(axis, angle).to_euler()
    return obj


def oval(name, host, p, size, color, n=16, sides=10):
    """Ellipsoidal housing with a pair of tiny flat inset end caps."""
    a, d, h = size
    verts = []
    for k in range(sides+1):
        alpha = ((k / sides) - .5) * (pi - .09)
        verts.extend((a*cos(alpha)*cos(j*tau/n), d*cos(alpha)*sin(j*tau/n),
                      h*sin(alpha)) for j in range(n))
    return solid(name, host, p, verts, connect(n, sides + 1), color, soft=True)


def loft(name, host, outline, sections, swatch, radius=0, sub=0):
    """Shape successive waterlines in XY. Each ring retains the same topology."""
    if sum(x*j - y*i for (x,y),(i,j) in zip(outline, outline[1:] + outline[:1])) < 0:
        outline = outline[::-1]
    vertices = [(x*w, y*d + offset, z) for z,w,d,offset in sections for x,y in outline]
    obj = solid(name, host, ORIGIN, vertices,
                connect(len(outline), len(sections)), swatch, radius)
    if sub:
        soften(obj, sub)
    return obj


def side(name, host, x, shape, depth, swatch, radius=0):
    """YZ silhouette extruded along X."""
    obj = cut(name, host, (x, 0, 0), shape, depth, swatch, radius)
    return twist(obj, (1, 1, 1), 2*pi/3)


def cross(name, host, y, shape, depth, swatch, radius=0):
    return cut(name, host, (0, y, 0), shape, depth, swatch, radius, front=True)


def star(name, host, p, r, c, depth=.003):
    silhouette = []
    for i in range(10):
        a, length = pi/2 + i*pi/5, r*(.47 if i%2 else 1)
        silhouette.append((length*cos(a), length*sin(a)))
    return cut(name, host, p, silhouette, depth, c)


def note(title, text):
    b.data.texts.new(title).write(text)


def camera(scene, eye, aim, span, name='Contact sheet'):
    lens = b.data.cameras.new(name)
    cam = b.data.objects.new(name, lens)
    scene.collection.objects.link(cam)
    cam.location = eye
    cam.rotation_euler = (Vector(aim) - Vector(eye)).to_track_quat('-Z','Y').to_euler()
    lens.type = 'ORTHO'
    lens.ortho_scale = span
    scene.camera = cam
    return cam


def light(scene, pos, aim, size, strength, rgb=(1, 1, 1)):
    lamp = b.data.lights.new('Softbox', 'AREA')
    lamp.energy = strength
    lamp.shape = 'DISK'
    lamp.color = rgb
    lamp.size = size
    obj = b.data.objects.new('Softbox', lamp)
    scene.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


def studio(scene, distance=1.):
    for pos, size, watts, rgb in [
        ((-2, -4, 5), 3.8, 470, (1, .87, .72)),
        ((3, 2, 3), 2.7, 390, (.74, .86, 1)),
        ((2.5, -2.8, 2), 2.4, 132, (.88, .95, 1.)),
    ]:
        light(scene, Vector(pos)*distance, ORIGIN, size*distance, watts*distance**2, rgb)
    for area in b.context.screen.areas:
        if area.type == 'VIEW_3D':
            sp = area.spaces.active
            sp.overlay.show_overlays = False
            sp.shading.color_type = 'MATERIAL'
            sp.shading.light = 'STUDIO'
            sp.shading.show_cavity = True
            sp.region_3d.view_distance = distance * 2.68
            sp.region_3d.view_rotation = Euler((1.07, 0, .52), 'XYZ').to_quaternion()


def write_proof(scene, filename):
    scene.render.filepath = str(PROOFS/(filename + '.png'))
    scene.cycles.samples = 5
    b.ops.render.render(write_still=True)


def names():
    for book in (b.data.collections, b.data.materials, b.data.meshes, b.data.curves):
        for obj in book:
            if obj.name.startswith('Haven '):
                obj.name = 'Printworks ' + obj.name[6:]


def save(scene, title):
    scene.frame_set(1)
    names()
    b.context.view_layer.update()
    b.ops.wm.save_as_mainfile(filepath=str(HOME/(title + '.blend')), compress=True)


def audit(scene):
    """Catch collapsed profiles, non-manifold shells and reversed faces."""
    faults = []
    counts = {'quads': 0, 'faces': 0, 'solids': 0, 'sweeps': 0}
    deps = b.context.evaluated_depsgraph_get()
    for ob in scene.objects:
        if ob.type not in {'MESH','CURVE'} or not ob.parent:
            continue
        sweep = ob.type == 'CURVE'
        variants = (True,) if sweep else (False, True) if ob.modifiers else (False,)
        for evaluated in variants:
            bm = bmesh.new()
            if sweep:
                counts['sweeps'] += 1
                result = ob.evaluated_get(deps)
                bm.from_mesh(result.to_mesh())
                result.to_mesh_clear()
            else:
                bm.from_mesh(ob.evaluated_get(deps).data if evaluated else ob.data)
            if not evaluated:
                counts['solids'] += 1
                counts['faces'] += len(bm.faces)
                counts['quads'] += sum(len(f.verts)==4 for f in bm.faces)
            reasons = []
            if any(not e.is_manifold for e in bm.edges):
                reasons.append('open')
            if any(not e.is_contiguous for e in bm.edges):
                reasons.append('winding')
            if any(f.calc_area() < 1.e-13 for f in bm.faces):
                reasons.append('zero area')
            if not all(np.isfinite(v.co).all() for v in bm.verts):
                reasons.append('non-finite coordinate')
            if any(not v.link_faces for v in bm.verts):
                reasons.append('loose')
            if bm.calc_volume(signed=True) <= 0:
                reasons.append('negative volume')
            if reasons:
                faults.append((ob.name, 'evaluated' if evaluated else 'source', reasons))
            bm.free()
    print('Topology', counts, 'faults', len(faults), faults[:24])
    if faults:
        raise ValueError('Check the topology warnings before publishing')


def publish(scene, filename):
    """Publish edited Blender curves and modifier output, independent of the model scripts."""
    scene.frame_set(1)
    deps = b.context.evaluated_depsgraph_get()
    pack = Portable(scene, scene.name)
    doc = pack.doc
    doc['materials'] = [dict(name='Printworks', pbrMetallicRoughness=dict(
        metallicFactor=.06, roughnessFactor=.56))]
    def part(obj, parent):
        index = len(doc['nodes'])
        key = obj['Harbor']
        node = dict(name=obj.name, extras=dict(part=key, atelier=obj['Layer']))
        for prop in ('path', 'span', 'motor', 'signal', 'region'):
            if prop in obj:
                node['extras'][prop] = obj[prop]
        doc['nodes'].append(node)
        doc['nodes'][parent].setdefault('children', []).append(index)
        state, _ = evaluate(obj, None, pack.frames)
        for path, values in (('translation', state[:,:3]), ('rotation', state[:,3:7]), ('scale', state[:,7:10])):
            node[path] = values[0].tolist()
            pack.channel(index, path, values)
        batch = ([], [], [], [], [])
        for child in obj.children:
            panel(child, obj, deps, batch)
        if filename=='orbit' and obj['Layer'].split()[0] in ('00','01','02','03','04','05','06'):
            from toys_shade import occlude
            occlude(batch)
        mesh = write_mesh(pack, key, batch, 0)
        if mesh is not None:
            node['mesh'] = mesh
        for child in obj.children:
            if 'Harbor' in child:
                part(child, index)
    for obj in scene.objects:
        if obj.parent is None and 'Harbor' in obj:
            part(obj, 0)
    print(filename, len(scene.objects), 'objects', len(doc['meshes']), 'batches',
          sum(x['count']//3 for x in doc['accessors']
              if x['type']=='SCALAR' and x['componentType']!=5126), 'triangles')
    pack.save(HOME/(filename+'.glb'),scene.name)
