"""Print Composer and FrankenPHP from their editable village performance.

Open lantern-post.blend in a disposable background Blender process. An
optional --trial confines exports and camera proofs to studies/march-sound.
"""
from pathlib import Path
import json
import subprocess
import sys

import bpy as b
from mathutils import Vector
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import portable
import saddle_print
from duo_print import view
from motion import action, channels, curves, take, CACHE, HOME
from reel import evaluate
from saddle_print import accelerator, native_file, render, spotlight

ROOT = 'FrankenPHP • parade'
RIDER = 'Composer • travelling seat'
LABEL = 'Composer and FrankenPHP'
STEM = 'composer-frankenphp'
FPS, FRAMES, STRIDES = 60, 240, 5
# Catch the upbeat just before the horn reaches the far lens.
PORTRAIT = 6.75
ANGLE = (44, 3)


def timing(root, foot, frames):
    """Match five steps by distance while the road speed changes."""
    route = evaluate(root, None, frames)[0][:, :3].astype('d')
    arc = np.r_[0, np.linalg.norm(np.diff(route, axis=0), axis=1).cumsum()]
    # Find the upswing of one foot in the reference walk. This measures
    # the actual stride of the saved animation, including artist edits.
    leg = evaluate(foot, None, frames)[0]
    lift = leg[:, 2] - .53 * (1 - 2 * (leg[:, 3]**2 + leg[:, 4]**2))
    start = np.flatnonzero((lift[:-1] < .064) & (lift[1:] >= .064))
    start = start[np.abs(start / FPS - PORTRAIT) < 3.6]
    marks = start + (.064 - lift[start]) / (lift[start + 1] - lift[start])
    samples = np.arange(frames)
    assert len(marks) >= STRIDES, 'Too few complete strides around the trunk salute'
    stride = np.median(np.diff(np.interp(marks, samples, arc)))
    assert .8 < stride < 1.7, stride

    # Dissolve over a complete stride on the far side of the salute.
    # The two source intervals have the same support foot at each instant.
    at = np.interp(PORTRAIT * FPS, samples, arc)
    phase = ((np.arange(FRAMES + 1) + 144) % FRAMES) * STRIDES / FRAMES
    def sample(p):
        return np.interp(at + (p - 3) * stride, arc, samples)
    first = sample(phase)
    second = sample(STRIDES + np.minimum(1, phase))
    u = np.minimum(1, phase)[:, None]
    fade = u**3 * (10 - 15*u + 6*u*u)
    print('Five strides of', round(stride, 4), 'm, source seconds',
          round(first.min()/FPS, 3), 'to', round(second.max()/FPS, 3), flush=True)
    return first, second, fade


def loop(values, first, second, fade):
    def sample(indices):
        low = np.floor(indices).astype(int)
        return values[low] + (indices - low)[:, None] * (values[low + 1] - values[low])
    a, c = sample(first), sample(second)
    # Equivalent quaternions can have opposite signs in the original take.
    c[(a[:, 3:7] * c[:, 3:7]).sum(axis=1) < 0, 3:7] *= -1
    result = c + fade * (a - c)
    result[:, 3:7] /= np.linalg.norm(result[:, 3:7], axis=1)[:, None]
    assert np.max(np.abs(result[0] - result[-1])) < 1e-6
    result[-1] = result[0]
    return result


def pose(src, pieces):
    layout = json.loads(b.data.texts[src['Layout']].as_string())['nodes']
    old = src.frame_end + 1
    root = src.objects[ROOT]
    feet = [o for o in pieces if o.get('Channel') == 'FrankenPHP • step']
    assert len(feet) == 4 and src.render.fps == FPS
    clock = timing(root, feet[0], old)
    keys = {o.parent: o.data.shape_keys for o in pieces if o.type == 'MESH' and o.data.shape_keys}
    assert keys, 'Missing trunk shape keys'
    for ob in pieces:
        if 'Part' not in ob:
            continue
        role = layout[ob['Part']].get('anim') or []
        skin = keys.get(ob)
        v = loop(evaluate(ob, skin, old)[0], *clock)
        if ob == root or role[:2] == ['march', 'grade']:
            # The grade pivot follows the arch. Its child still has the
            # original roll from heel to toe on a level studio floor.
            v[:, :7] = (0, 0, 0, 0, 0, 0, 1)
        ob.animation_data_clear()
        channels(ob, v[0])
        active = np.flatnonzero(np.ptp(v[:, :10], axis=0) > .000001)
        action(ob, v, active, LABEL, eps=.000021)
        if skin:
            skin.animation_data_clear()
            paths = [(k.path_from_id('value'), 0) for k in list(skin.key_blocks)[1:]]
            curves(take(skin, 'March · Trunk', 'KEY'), paths, v[:, 10:], .000022)


def stage(src):
    carrier = src.objects[ROOT]
    pieces = [carrier, *carrier.children_recursive]
    assert src.objects[RIDER] in pieces
    pose(src, pieces)
    s = b.data.scenes.new(LABEL)
    s['Edition'] = 'town'
    s['Take'] = 'march'
    s['Studio notes'] = ('Five strides in place. Move FrankenPHP • parade to place both characters. '
                         'Render frames 1 to 240. Frame 241 closes the loop.')
    s.render.fps = FPS
    s.frame_start, s.frame_end = 1, FRAMES
    s.use_preview_range = False
    collection = b.data.collections.new('The travelling orchestra')
    s.collection.children.link(collection)
    for ob in pieces:
        collection.objects.link(ob)
    carrier.parent = None
    carrier.matrix_parent_inverse.identity()
    b.context.window.scene = s
    for frame, label in [(1, 'Salute'), (49, 'Second stride'), (97, 'Third stride'),
                         (145, 'Fourth stride'), (193, 'Fifth stride')]:
        s.timeline_markers.new(label, frame=frame)
    s.world = b.data.worlds.new('Daylight')
    s.world.color = (.449, .487, .547)
    spotlight(s, 'Silk key', (-1.23, -3.6, 4.73), 286, 3.24, (1., .945, .874))
    spotlight(s, 'Window fill', (3.57, -.93, 2.64), 143, 3.37, (.821, .902, 1.))
    spotlight(s, 'Rim', (-1.86, 2.42, 3.88), 289, 2.34, (.963, .974, 1.))
    spotlight(s, 'Warm bounce', (1.16, -1.74, -1.44), 41, 2.93, (1., .848, .688))
    lens = b.data.cameras.new('Square portrait')
    lens.type = 'ORTHO'
    lens.sensor_fit = 'HORIZONTAL'
    s.camera = b.data.objects.new('The march', lens)
    s.collection.objects.link(s.camera)
    s.render.engine = 'CYCLES'
    s.render.resolution_percentage = 100
    s.render.film_transparent = True
    s.render.use_persistent_data = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.image_settings.color_depth = '8'
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.view_settings.look = 'None'
    s.view_settings.exposure = -.28
    s.cycles.use_denoising = True
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .016
    return s, pieces


def frame_pair(s, pieces, angle):
    # One fixed composition for the entire take. Include the baton tip
    # and the deformed trunk, avoiding the empty corners of bounding boxes.
    view(s, 2160, *angle, 3, (0, 0, 1.1))
    rotation = s.camera.matrix_world.to_quaternion()
    plane = np.asarray(rotation.to_matrix()).T[:2]
    low, high = np.full(2, np.inf), np.full(2, -np.inf)
    shapes = [o for o in pieces if o.type in {'MESH', 'CURVE', 'FONT'} and not o.hide_render]
    static = {}
    for frame in range(1, FRAMES + 1, 3):
        s.frame_set(frame)
        graph = b.context.evaluated_depsgraph_get()
        for o in shapes:
            eval_ob = o.evaluated_get(graph)
            points = static.get(o)
            if points is None:
                mesh = eval_ob.to_mesh()
                points = np.empty((len(mesh.vertices), 3), 'f')
                mesh.vertices.foreach_get('co', points.ravel())
                eval_ob.to_mesh_clear()
                if not o.data.shape_keys:
                    static[o] = points
            if not len(points):
                continue
            transform = plane @ np.asarray(eval_ob.matrix_world)[:3]
            xy = points @ transform[:, :3].T + transform[:, 3]
            low = np.minimum(low, xy.min(axis=0))
            high = np.maximum(high, xy.max(axis=0))
    centre = rotation @ Vector((*((low + high) * .5), 0))
    field = float(max(high - low) * 1.112)
    s.frame_set(1)
    view(s, 2160, *angle, field, centre)
    return centre, field


def encode(folder, out):
    for stem, scale, quality in [(STEM+'-loop', 'format=bgra', 92),
                                (STEM, "scale=320:320:flags=lanczos,format=yuva420p,lut=a='if(lte(val,1),0,val)'", 85)]:
        temp = folder / ('building-' + stem + '.webp')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', str(folder/'march-%03d.png'),
                        '-frames:v', str(FRAMES//2), '-vf', scale, '-c:v', 'libwebp_anim', '-compression_level', '5',
                        '-quality', str(quality), '-loop', '0', str(temp)], check=True)
        temp.replace(out/(stem + '.webp'))


def main(args):
    assert b.app.background and b.context.scene.name == 'Lantern Post'
    trial = '--trial' in args
    out = CACHE/'march-sound' if trial else HOME
    if trial:
        out.mkdir(parents=True, exist_ok=True)
        saddle_print.HOME = portable.HOME = out
    s, pieces = stage(b.context.scene)
    centre, field = frame_pair(s, pieces, ANGLE)
    s.cycles.samples = 96
    portable.export(s)
    s.frame_set(1)
    s.render.filepath = '//' + STEM + '.png'
    s = native_file(s, LABEL, STEM, centre)
    accelerator(s)
    if trial:
        s.cycles.samples = 12
    render(s, out/(STEM + '.png'))
    if trial and '--loop' not in args:
        view(s, 540, *ANGLE, field, centre)
        for i in [17, 42, 85, 113, 157, 196, 221, 239]:
            s.frame_set(i + 1)
            render(s, out/f'pose-{i:03}.png')
        return
    folder = (out if trial else CACHE/'march-proofs')/'flight'
    folder.mkdir(parents=True, exist_ok=True)
    view(s, 720, *ANGLE, field, centre)
    s.cycles.samples = 12 if trial else 48
    for frame in range(0, FRAMES, 2):
        s.frame_set(frame + 1)
        s.render.filepath = str(folder/f'march-{frame//2:03}.png')
        b.ops.render.render(write_still=True, scene=s.name)
    encode(folder, out)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
