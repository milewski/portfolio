"""Run with blender -b promenade.blend --python-exit-code 1 -P source/studio/promenade_check.py."""
from collections import Counter
import math
import bpy as b
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

s=b.context.scene
assert s['Edition']=='promenade' and not b.data.libraries
assert s.render.fps==30 and s.frame_end==1440
counts=Counter()
for o in s.objects:
    if o.type=='CURVE':
        counts['curves']+=1
    if o.type!='MESH':continue
    bm=bmesh.new()
    try:
        bm.from_mesh(o.data)
        assert all(math.isfinite(c) for p in bm.verts for c in p.co),o.name
        assert all(p.link_faces and p.is_manifold for p in bm.verts),o.name
        assert all(e.is_manifold and e.is_contiguous for e in bm.edges),o.name
        assert all(f.calc_area()>1e-12 for f in bm.faces),o.name
        assert not bmesh.ops.find_doubles(bm,verts=bm.verts[:],dist=1.e-6)['targetmap'],o.name
        assert bm.calc_volume(signed=True)>0,o.name
        counts['meshes']+=1
        counts['faces']+=len(bm.faces)
        counts['quads']+=sum(len(f.verts)==4 for f in bm.faces)
        if any(m.type=='SUBSURF' for m in o.modifiers):
            assert all(len(f.verts)==4 for f in bm.faces),o.name
            counts['editable cages']+=1
    finally:
        bm.free()
assert counts['editable cages']>8
actors=[o for o in s.objects if o.get('Role') in {'Scooter','Neighbour'}]
assert len(actors)==6 and all(o.animation_data for o in actors)
s.frame_set(1)
begin={o:o.matrix_world.copy() for o in s.objects if o.animation_data}
s.frame_set(1441)
for actor,m in begin.items():
    # The escape guide follows a one-way arc, outside the daily cycle.
    if actor.get('Role')=='Express route':continue
    delta=max(abs(a-b) for r,q in zip(m,actor.matrix_world) for a,b in zip(r,q))
    assert delta<.0005,(actor.name,delta)
# Each market camera has a timeline bookmark on the nearest native frame.
# The two seated riders and all four neighbours must be wholly in shot.
poses={84:('Ele.me','Meituan'),85:('Ele.me',),86:('Meituan',),
       87:('Captain Kettle',),88:('Pomelo Scout',),89:('Nimbus Gardener',),
       90:('Clockwork Spindle',),91:('Captain Kettle',),92:()}
lenses={int(o['Picture'].split('-')[0]):o for o in s.objects if 'Picture' in o}
assert lenses.keys()==poses.keys()
for index,cast in poses.items():
    camera=lenses[index]
    frame=camera['Frame']
    assert s.timeline_markers[camera.name].frame==frame
    assert abs(frame-1-camera['Preview seconds']*s.render.fps)<=.5001
    s.frame_set(frame)
    for name in cast:
        person=s.objects[name]
        for z in (.07,1.16 if person['Role']=='Scooter' else .9):
            pt=world_to_camera_view(s,camera,person.matrix_world@Vector((0,0,z)))
            assert .05<pt.x<.95 and .04<pt.y<.96 and pt.z>0,(camera.name,name,pt)
assert s.objects['East lock lift'].location.z>3.85
counts['album lenses']=len(lenses)
s.frame_set(1)
print('Lantern Line · closed and consistently wound',dict(counts),len(begin),'actions')
