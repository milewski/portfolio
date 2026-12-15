"""Inspect the independent portrait after saving and reopening it in Blender."""
from pathlib import Path
import bpy as b
import bmesh
from mathutils import Vector

def check(s):
    assert s.get('Take')=='tailwind'
    assert s.render.fps==60 and (s.frame_start,s.frame_end)==(1,288)
    assert len(b.data.scenes)==1 and not b.data.libraries and not b.data.sounds
    assert s.camera.data.type=='ORTHO' and s.render.film_transparent
    assert len(s.collection.children)==2 and len(s.timeline_markers)==5
    assert (s.render.resolution_x,s.render.resolution_y)==(1800,2400)
    with Path(b.data.filepath).with_suffix('.png').open('rb') as f:
        hdr=f.read(26)
        assert hdr[:8]==b'\x89PNG\r\n\x1a\n' and hdr[25]==6
        assert [int.from_bytes(hdr[i:i+4],'big') for i in (16,20)]==[1800,2400]
    obj=s.objects
    roots=[obj['Express • elePHPant'],obj['Festival • balloon fan']]
    assert all(o.parent is None for o in roots)
    pieces=set(roots).union(*(o.children_recursive for o in roots))
    assert all(o in pieces or o.type in {'LIGHT','CAMERA'} for o in s.objects)
    assert not any('Composer' in o.name for o in pieces)
    cages=[o for o in pieces if any(m.type=='SUBSURF' for m in o.modifiers)]
    assert len(cages)>=16
    for o in cages:
        m=bmesh.new()
        try:
            m.from_mesh(o.data)
            assert all(e.is_manifold and e.is_contiguous for e in m.edges),o.name
            assert all(len(f.verts)==4 and f.calc_area()>1e-11 for f in m.faces),o.name
        finally:m.free()
    eyes=[o for o in pieces if o.get('Channel')=='PHP • eyelid']
    assert len(eyes)==2
    fragments=[o for o in pieces if o.name.startswith('Nova • shard ')]
    assert len(fragments)==20
    for part in fragments:
        surface,=[o for o in part.children if o.type=='MESH' and 'Shell' in o.name]
        m=bmesh.new()
        try:
            m.from_mesh(surface.data)
            assert all(e.is_manifold and e.is_contiguous for e in m.edges),surface.name
            assert all(f.calc_area()>1e-10 for f in m.faces) and m.calc_volume(signed=True)>0,surface.name
        finally:m.free()
    s.frame_set(1)
    start={o:o.matrix_world.copy() for o in pieces}
    assert min(o.scale.z for o in eyes)>.94
    marks=['Laravel','Laravel Horizon','Filament','Laravel Telescope','Laravel Pulse']
    worst=0.
    def p(o):return o.matrix_world.translation
    for f in range(1,290):
        s.frame_set(f)
        if f==s.timeline_markers['Blink'].frame:assert max(o.scale.z for o in eyes)<.01
        grip=obj['PHP • grip'].matrix_world@Vector((0,-.021,.096))
        worst=max(worst,(grip-p(obj['Balloon • keeper'])).length)
        for j,mark in enumerate(marks,1):
            top=obj['Balloon • line '+str(j)].matrix_world@Vector((0,0,1))
            worst=max(worst,(top-p(obj['Balloon • '+mark])).length)
    assert worst<.00042,worst
    for o,m in start.items():
        assert max(abs(v) for row in m-o.matrix_world for v in row)<.00012,o.name
    s.frame_set(1)
    print(s.name,len(cages),'closed quad cages, loop, five cords, grip and blink verified',
          'worst attachment error',round(worst*1000,4),'mm')

if __name__=='__main__':
    assert b.app.background
    check(b.context.scene)
