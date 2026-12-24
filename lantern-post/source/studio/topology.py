"""Read-only audit of Blender art, including live modifiers and animation.

  blender -b --factory-startup --python-exit-code 1 -P source/studio/topology.py
  ... -- --report studies/topology.json --sources
  ... -- --report studies/close-up.json digital-realm.blend

Every top-level publication is inspected by default. --sources includes the
archived inputs. --intermediates also includes unofficial working takes.
--strict fails on geometry defects, invalid keys and unclassified openings.
Use --report to locate each failure. Fast single-frame turns are called out
for playback review. This is a numerical audit, not a judgement on acting.

The unit is a mesh datablock or a modifier instance. Unmodified instanced
copies share one sample, and counts across publications include repeated
editions. Shape keys are checked individually. Evaluated geometry uses the
saved frame. The data is never saved and Blender file scripts stay disabled.
"""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import sys

import bpy as b
import numpy as np

HOME = Path(__file__).resolve().parents[2]
ART = {'MESH', 'CURVE', 'SURFACE', 'FONT'}
EDIT = 'cages'
FINAL = 'evaluated'


def array(collection, prop, width=1, dtype='i4'):
    values = np.empty(len(collection) * width, dtype)
    if values.size:
        collection.foreach_get(prop, values)
    return values.reshape(-1, width) if width != 1 else values


def components(n, left, right):
    """Dense union-find. One paint batch can hold hundreds of separate shells."""
    labels = np.arange(n, dtype='i4')
    while True:
        distinct = left != right
        if not distinct.any():
            return labels
        left, right = left[distinct], right[distinct]
        np.minimum.at(labels, np.maximum(left, right), np.minimum(left, right))
        while True:
            shorter = labels[labels]
            if np.array_equal(labels, shorter):
                break
            labels = shorter
        left, right = labels[left], labels[right]


def inspect_mesh(mesh):
    n, e, f = len(mesh.vertices), len(mesh.edges), len(mesh.polygons)
    totals = Counter(vertices=n, edges=e, faces=f)
    issues = Counter()
    points = array(mesh.vertices, 'co', 3, 'f').astype('f8')
    if not np.isfinite(points).all():
        issues['invalid_coordinates'] = int(np.count_nonzero(~np.isfinite(points)))
        return totals, issues
    if not f:
        issues['no_faces'] = 1
        return totals, issues
    vi = array(mesh.loops, 'vertex_index')
    ei = array(mesh.loops, 'edge_index')
    starts = array(mesh.polygons, 'loop_start')
    end = np.append(starts[1:], len(vi)) - 1
    sizes = end - starts + 1
    if (e == 0 or vi.min() < 0 or vi.max() >= n or ei.min() < 0 or ei.max() >= e
            or starts[0] != 0 or sizes.min() < 3):
        issues['invalid_indices'] = 1
        return totals, issues
    totals['triangles'] = int((sizes == 3).sum())
    totals['quads'] = int((sizes == 4).sum())
    totals['ngons'] = int((sizes > 4).sum())
    nxt = np.roll(vi, -1)
    nxt[end] = vi[starts]
    edges = array(mesh.edges, 'vertices', 2)
    a, z = edges.T
    if edges.min() < 0 or edges.max() >= n:
        issues['invalid_indices'] = 1
        return totals, issues
    # Topology uses indices, not a coordinate threshold. Shared positions may
    # be different leaves, cap rings, decal layers or articulated parts.
    degree = np.bincount(ei, minlength=e)
    boundary = degree == 1
    crowded = degree > 2
    reversed_edges = (degree == 2) & (np.bincount(ei[vi < nxt], minlength=e) != 1)
    issues['boundary_edges'] = int(boundary.sum())
    issues['crowded_edges'] = int(crowded.sum())
    issues['winding_edges'] = int(reversed_edges.sum())
    issues['loose_edges'] = int((degree == 0).sum())
    issues['unused_points'] = int((np.bincount(vi, minlength=n) == 0).sum())
    issues['collapsed_edges'] = int((points[a] == points[z]).all(axis=1).sum())
    # A 3-D polygon area test also works for capped tubes oriented off-axis.
    area = np.add.reduceat(np.cross(points[vi], points[nxt]), starts)
    collapsed = np.einsum('ij,ij->i', area, area) <= 1.e-30
    issues['collapsed_faces'] = int(collapsed.sum())

    # A point can pinch two fans together even when all incident edges
    # have exactly two faces. Join only corners across a real radial edge.
    if not reversed_edges.any() and not crowded.any():
        loops = np.arange(len(vi), dtype='i4')
        reverse = np.zeros(e, 'i4')
        np.bitwise_xor.at(reverse, ei, loops)
        step = loops + 1
        step[end] = starts
        shared = degree[ei] == 2
        opposite = reverse[ei[shared]] ^ loops[shared]
        fans = components(len(vi), loops[shared], step[opposite])
        starts_fan = vi[fans == loops]
        issues['pinched_vertices'] = int((np.bincount(starts_fan) > 1).sum())

    # Check Blender's render tessellation separately. An otherwise valid
    # n-gon can produce slivers during tessellation or while beveling.
    tri = array(mesh.loop_triangles, 'vertices', 3)
    p, q, r = points[tri].transpose((1, 0, 2))
    cross = np.cross(q - p, r - p)
    issues['collapsed_triangles'] = int((np.einsum('ij,ij->i', cross, cross) <= 1.e-30).sum())
    if mesh.has_custom_normals:
        normals = array(mesh.corner_normals, 'vector', 3, 'f')
        issues['invalid_normals'] = int((~np.isfinite(normals).all(axis=1)).sum())
        issues['zero_normals'] = int((np.einsum('ij,ij->i', normals, normals) < 1.e-10).sum())

    roots = components(n, a, z)
    face_root = roots[vi[starts]]
    used = np.bincount(face_root, minlength=n) > 0
    totals['shells'] = int(used.sum())
    unsealed = np.zeros(n, bool)
    unsealed[roots[a[degree != 2]]] = True
    inconsistent = np.zeros(n, bool)
    inconsistent[roots[a[reversed_edges]]] = True
    inconsistent[face_root[collapsed]] = True
    closed = used & ~unsealed & ~inconsistent
    totals['closed_shells'] = int(closed.sum())
    totals['open_shells'] = int((used & unsealed).sum())
    if closed.any():
        # Subtract a shell-local reference to retain precision on small
        # accessories. Fan triangulation handles concave caps and bent quads.
        origins = points[vi[starts]]
        offsets = origins - points[face_root]
        if sizes.max() > 3:
            corner = np.repeat(origins, sizes, axis=0)
            area = np.add.reduceat(np.cross(points[vi] - corner, points[nxt] - corner), starts)
        volume = np.bincount(face_root, np.einsum('ij,ij->i', offsets, area), minlength=n)
        issues['inward_shells'] = int((closed & (volume < 0)).sum())
        issues['flat_shells'] = int((closed & (volume == 0)).sum())
    return totals, +issues


def classify(obj):
    """Report open surfaces by the way they are actually used in the town.

    No category bypasses the edge, fan, face, normal or animation tests.
    An unknown open object gets an explicit review entry.
    """
    if obj.type == 'CURVE':
        line = obj.data
        if line.dimensions == '2D':
            return 'raised artwork' if line.extrude or line.bevel_depth else 'printed artwork'
        if all(s.use_cyclic_u for s in line.splines):
            return 'closed tube'
        return 'capped stroke' if line.use_fill_caps else 'uncapped stroke'
    if obj.type != 'MESH':
        return obj.type.lower()
    materials = {material.name.split(' · ')[0] for material in obj.data.materials if material}
    name = obj.name
    if name == 'Vault of heaven' and any(m.get('Circuit') == 6 for m in obj.data.materials if m):
        return 'inward sky'
    if name in {'Watch • miniature', 'Projection surface'}:
        return 'optical insert'
    if 'Legend' in materials and ' · Key ' in name:
        return 'key legends'
    if any(token in name for token in (' · Applique · ', ' · Logo · ', ' · Logo cast · ')):
        return 'applique'
    if name.startswith(('Blue spot ', 'Glow • ', 'Small glint', 'Window glint')):
        return 'skin markings'
    if name.startswith(('Mouth • inner bowl', 'Gripe · Surface', 'Head · Surface')):
        return 'open mouth lining'
    if name.startswith(('Moby • flukes · Skin', 'Moby • lower lip · Skin', 'Moby • gasp · Skin')):
        return 'articulated color seam'
    if name.startswith(('Steam · ', 'Firefly', 'Lantern bloom', 'Flight path', 'Punctuation')):
        return 'optical effect'
    if name.startswith(('East page', 'West page', 'Flying corner', 'Left bank', 'Right bank', 'Newsprint')):
        return 'paper effect'
    if name.startswith(('Shoal · Sandbar', 'Mountains · ', 'Headwater · ', 'Highwater · ')):
        return 'terrain'
    if 'Leaves' in materials and (' · Inlay' in name or ' · Surface' in name):
        return 'foliage'
    if 'Water' in materials:
        return 'water plane'
    if ' · Inlay' in name:
        return 'inlay'
    if ' · Surface' in name:
        if ' · Horn · ' in name:
            return 'flared brass panels'
        if ' · Axial · ' in name:
            return 'fan vanes'
        if ' · Facing · ' in name or ' · Traefik · ' in name:
            return 'garment panels'
        if any(token in name for token in (' · Glasses · ', ' · Bezel plane · ', ' · Ultragear · ')):
            return 'display and glazing'
        if name.startswith('Hull · '):
            return 'planking'
    return 'mesh'


SHEETS = {
    'printed artwork', 'optical insert', 'key legends', 'applique', 'skin markings',
    'open mouth lining', 'articulated color seam', 'optical effect', 'paper effect',
    'terrain', 'foliage', 'water plane', 'inlay', 'flared brass panels', 'fan vanes',
    'garment panels', 'display and glazing', 'planking',
}


def assessment(kind, issues):
    problems = set(issues)
    if kind == 'inward sky':
        problems.discard('inward_shells')
    if kind in SHEETS:
        problems.discard('boundary_edges')
    if not problems:
        return 'design'
    if problems == {'boundary_edges'} and 'stroke' not in kind and 'tube' not in kind:
        return 'review'
    return 'fault'


def camera_cuts():
    """Locate live camera cuts independently of the character motion."""
    cam = b.context.scene.camera
    if not cam or not cam.animation_data or not cam.animation_data.action:
        return set()
    cuts = set()
    for layer in cam.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    if fc.data_path != 'location':
                        continue
                    points = array(fc.keyframe_points, 'co', 2, 'f')
                    # A metre along one axis within a single frame identifies a
                    # cut in this miniature. Keep it in the report for review.
                    jump = (np.diff(points[:, 0]) <= 1.) & (np.abs(np.diff(points[:, 1])) >= 1.)
                    cuts.update(map(float, points[:-1, 0][jump]))
    return cuts


def rotation_test(action, owner, curves, path, sums, issues, turns, cuts):
    """Compare keyed rotation channels on shared time samples.

    Sparse component curves are read using Blender's own interpolation.
    Camera cuts, particle respawns and hidden loops are reported separately.
    """
    channels = {fc.array_index: fc for fc in curves if fc.data_path == path}
    if len(channels) == 4:
        sums['complete_rotations'] += 1
    elif owner:
        sums['sparse_rotations'] += 1
    else:
        sums['unbound_rotations'] += 1
        return
    raw = [array(curve.keyframe_points, 'co', 2, 'f') for curve in channels.values()]
    t = raw[0][:, 0]
    if not all(np.array_equal(row[:, 0], t) for row in raw):
        t = np.unique(np.concatenate([row[:, 0] for row in raw]))
        rows = {i: np.fromiter(map(fc.evaluate, t), 'f', len(t)) for i, fc in channels.items()}
    else:
        rows = {i: row[:, 1] for i, row in zip(channels, raw)}
    if len(channels) < 4:
        try:
            rest = owner.path_resolve(path)
        except ValueError:
            issues.append(dict(action=action.name, path=path, reason='unresolved rotation binding'))
            return
        for i in set(range(4)) - rows.keys():
            rows[i] = np.full(len(t), rest[i], 'f')
    q = np.column_stack([rows[i] for i in range(4)])
    norm = np.linalg.norm(q, axis=1)
    if (norm < 1.e-5).any() or not np.isfinite(norm).all():
        issues.append(dict(action=action.name, path=path, reason='zero or invalid quaternion'))
        return
    unit = q / norm[:, None]
    dots = np.einsum('ij,ij->i', unit[1:], unit[:-1])
    if (dots < -1.e-4).any():
        count = int((dots < -1.e-4).sum())
        issues.append(dict(action=action.name, path=path, reason='antipodal rotation keys', count=count))
    fast = np.flatnonzero((np.abs(dots) < 2**-.5) & (np.diff(t) <= 1.))
    if not len(fast):
        return
    scale = [fc for fc in curves if fc.data_path == path.replace('rotation_quaternion', 'scale')]
    for i in fast:
        sizes = [abs(fc.evaluate(frame)) for fc in scale for frame in t[i:i+2]]
        if not sizes and owner:
            sizes = [abs(v) for v in owner.scale]
        if owner and owner.type == 'CAMERA':
            category = 'camera'
        elif sizes and min(sizes) <= .005:
            category = 'near_zero_scale'
        elif float(t[i]) in cuts:
            category = 'camera_cut'
        else:
            category = 'within_shot'
        sums['turns_' + category] += 1
        if category != 'near_zero_scale':
            turns.append(dict(action=action.name, path=path, frame=float(t[i]), category=category,
                              degrees=round(float(np.degrees(2 * np.arccos(abs(dots[i])))), 1)))


def animation():
    sums = Counter(actions=len(b.data.actions))
    issues = []
    turns = []
    cuts = camera_cuts()
    owners = {o.animation_data.action: o for o in b.data.objects
              if o.animation_data and o.animation_data.action}
    for action in b.data.actions:
        for layer in action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    rotations = set()
                    for curve in bag.fcurves:
                        sums['channels'] += 1
                        keys = curve.keyframe_points
                        sums['keys'] += len(keys)
                        if not keys:
                            continue
                        for k, count in enumerate(np.bincount(array(keys, 'interpolation'))):
                            if count:
                                mode = ('constant', 'linear', 'bezier')[k] if k < 3 else 'other'
                                sums[mode] += int(count)
                        xy = array(keys, 'co', 2, 'f')
                        if not np.isfinite(xy).all() or np.any(np.diff(xy[:, 0]) <= 0):
                            issues.append(dict(action=action.name, path=curve.data_path,
                                               index=curve.array_index, reason='invalid key'))
                        if not all(np.isfinite(array(keys, side, 2, 'f')).all()
                                   for side in ('handle_left', 'handle_right')):
                            issues.append(dict(action=action.name, path=curve.data_path,
                                               index=curve.array_index, reason='invalid handle'))
                        if curve.data_path.endswith('rotation_quaternion'):
                            rotations.add(curve.data_path)
                    for path in sorted(rotations):
                        rotation_test(action, owners.get(action), bag.fcurves, path, sums, issues, turns, cuts)
    return dict(counts=sums, issues=issues, cut_frames=sorted(cuts), fast_turns=turns)


def skinning(obj, totals, findings):
    """Inspect the actual Blender vertex groups used by each armature."""
    for mod in obj.modifiers:
        if mod.type != 'ARMATURE':
            continue
        armature = mod.object
        if not armature or armature.type != 'ARMATURE':
            findings.append(dict(object=obj.name, role='rig', phase=EDIT, issues={'missing_armature': 1}))
            continue
        bones = armature.data.bones
        bound = {group.index for group in obj.vertex_groups
                 if (bone := bones.get(group.name)) and bone.use_deform}
        totals['bound_meshes'] += 1
        totals['skin_vertices'] += len(obj.data.vertices)
        issues = Counter()
        for v in obj.data.vertices:
            weights = [g.weight for g in v.groups if g.group in bound and g.weight != 0.]
            totals['max_influences'] = max(totals['max_influences'], len(weights))
            if not weights:
                issues['unweighted_vertices'] += 1
            elif not (min(weights) >= 0 and abs(sum(weights) - 1.) <= 1.e-4):
                issues['invalid_weights'] += 1
        if issues:
            findings.append(dict(object=obj.name, role='rig', phase=EDIT, issues=issues))


def inspect_file(path):
    b.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    objects = list(b.data.objects)
    sums = {EDIT: Counter(), FINAL: Counter()}
    findings = []
    shapes = Counter()
    rig = Counter(bones=sum(len(a.bones) for a in b.data.armatures))
    sampled = set()
    cages = set()
    # Encounter files carry the harbour and the paper theatre in separate
    # scenes. A graph for the stage alone leaves the harbour's curves at
    # their pre-modifier state, including unfilled logo splines. Evaluate
    # each object in its own view layer, giving the displayed scene priority.
    deps = b.context.evaluated_depsgraph_get()
    graphs = {}
    for scene in b.data.scenes:
        if scene == b.context.scene:
            continue
        with b.context.temp_override(scene=scene, view_layer=scene.view_layers[0]):
            graph = b.context.evaluated_depsgraph_get()
            graphs.update((o,graph) for o in scene.objects)
    graphs.update((o,deps) for o in b.context.scene.objects)

    def inspect(obj, phase, mesh):
        kind = classify(obj)
        totals, issues = inspect_mesh(mesh)
        sums[phase].update(totals)
        sums[phase]['samples'] += 1
        if issues:
            findings.append(dict(object=obj.name, role=kind, phase=phase,
                                 materials=[m.name for m in obj.data.materials if m],
                                 faces=totals['faces'], issues=issues))
        return totals, issues

    for obj in objects:
        if not np.isfinite(np.asarray(obj.matrix_world)).all():
            findings.append(dict(object=obj.name, role=obj.type, phase=FINAL, issues={'invalid_transform': 1}))
        if obj.type not in ART:
            continue
        typ = obj.type
        data = obj.data
        if typ == 'MESH':
            skinning(obj, rig, findings)
            if data not in cages:
                totals, issues = inspect(obj, EDIT, data)
                cages.add(data)
                if data.shape_keys:
                    shapes['objects'] += 1
                    edges = array(data.edges, 'vertices', 2)
                    for key in data.shape_keys.key_blocks:
                        shapes['keys'] += 1
                        coords = array(key.data, 'co', 3, 'f')
                        if len(coords) != len(data.vertices) or not np.isfinite(coords).all():
                            findings.append(dict(object=obj.name, role=classify(obj), phase=EDIT,
                                                 shape=key.name, issues={'invalid_shape': 1}))
                        elif (coords[edges[:, 0]] == coords[edges[:, 1]]).all(axis=1).any():
                            findings.append(dict(object=obj.name, role=classify(obj), phase=EDIT,
                                                 shape=key.name, issues={'collapsed_shape_edge': 1}))
                if not data.shape_keys and not obj.modifiers:
                    sums[FINAL].update(totals)
                    sums[FINAL]['samples'] += 1
                    if issues:
                        findings[-1]['phase'] = 'both'
                    sampled.add(data)
                    continue
        if not obj.modifiers and data in sampled:
            continue
        if not obj.modifiers:
            sampled.add(data)
        body = obj.evaluated_get(graphs.get(obj, deps))
        mesh = body.to_mesh()
        try:
            inspect(obj, FINAL, mesh)
        finally:
            body.to_mesh_clear()
    return dict(file=path.relative_to(HOME).as_posix(), frame=b.context.scene.frame_current,
                objects=Counter(o.type for o in objects), modifiers=Counter(m.type for o in objects for m in o.modifiers),
                **sums, shapes=shapes, rig=rig, animation=animation(), findings=findings)


def documents(options):
    if options.files:
        return [Path(name).resolve() for name in options.files]
    masters = set(HOME.glob('*.blend'))
    if options.sources or options.intermediates:
        # Use the same publication list as the media/path audit, including
        # a missing file in the report rather than silently skipping it.
        sys.path.insert(0, str(HOME / 'source'))
        from studio.paths import publications
        masters.update(publications())
    if options.intermediates:
        for name in ('studio', 'theatre'):
            masters.update((HOME / 'studies' / name).glob('*.blend'))
    return sorted(masters)


def main():
    if not b.app.background:
        raise RuntimeError('Run in an isolated Blender background session')
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--report', type=Path)
    args.add_argument('--sources', action='store_true', help='Also audit the published native source takes')
    args.add_argument('--intermediates', action='store_true', help='Include temporary staging takes')
    args.add_argument('--strict', action='store_true', help='Fail on defects and unclassified open objects')
    args.add_argument('--details', action='store_true', help='Retain individual sheet and sky records in JSON')
    args.add_argument('files', nargs='*')
    options = args.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
    files = documents(options)
    if not files or any(p.suffix != '.blend' or not p.resolve().is_relative_to(HOME) for p in files):
        raise ValueError('Expected Blender documents in the project directory')
    summary = Counter()
    report = dict(blender=b.app.version_string, summary=summary, files=[])
    for path in files:
        summary['files'] += 1
        if not path.is_file():
            report['files'].append(dict(file=path.relative_to(HOME).as_posix(), error='missing'))
            summary['faults'] += 1
            continue
        row = inspect_file(path)
        report['files'].append(row)
        summary['objects'] += sum(row['objects'].values())
        summary['faces'] += row[FINAL]['faces']
        summary['keys'] += row['animation']['counts']['keys']
        summary['channels'] += row['animation']['counts']['channels']
        summary['actions'] += row['animation']['counts']['actions']
        summary['shape_keys'] += row['shapes']['keys']
        summary['bones'] += row['rig']['bones']
        summary['skin_vertices'] += row['rig']['skin_vertices']
        summary['closed_shells'] += row[FINAL]['closed_shells']
        summary['open_shells'] += row[FINAL]['open_shells']
        summary['fast_turns_within_shots'] += row['animation']['counts']['turns_within_shot']
        summary['reblocks_at_camera_cuts'] += row['animation']['counts']['turns_camera_cut']
        faults = len(row['animation']['issues'])
        review = 0
        designed = defaultdict(Counter)
        for item in row['findings']:
            status = assessment(item['role'], item['issues'])
            item['status'] = status
            if status == 'design':
                role = designed[item['role']]
                role['samples'] += 1
                role.update(item['issues'])
            elif status == 'fault':
                faults += 1
            else:
                review += 1
        summary['faults'] += faults
        summary['review'] += review
        row['open_surfaces_and_sky'] = designed
        if not options.details:
            row['findings'] = [item for item in row['findings'] if item['status'] != 'design']
        print(f"{row['file']}   {row[FINAL]['faces']:,} faces   {row['animation']['counts']['keys']:,} keys"
              f"   {faults} faults   {review} review   {row['animation']['counts']['turns_within_shot']} fast turns within shots", flush=True)
    print('Totals across editions', dict(summary), flush=True)
    if options.report:
        if options.report.suffix != '.json':
            raise ValueError('Use a .json path for the report')
        options.report.parent.mkdir(exist_ok=True, parents=True)
        options.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    if options.strict and (summary['faults'] or summary['review']):
        raise ValueError('Found mesh or keyframe issues. Inspect the audit report.')


if __name__ == '__main__':
    main()
