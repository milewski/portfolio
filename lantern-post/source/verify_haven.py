"""Validate the native Digital Haven file and the two crossing marks."""
from math import isfinite
import bpy
import bmesh


def check(s):
    assert s.name=='Digital Haven' and (s.frame_start,s.frame_end)==(1,1440)
    assert s.render.fps/s.render.fps_base==30 and not bpy.data.libraries
    assert len([obj for obj in s.objects if obj.type=='CAMERA'])>=3
    by_mark={obj['Harbor']:obj for obj in s.objects if 'Harbor' in obj}
    lock=by_mark['Locksmith']
    assert lock['Canal east']>16 and lock['Canal west']<-16
    assert 4<lock['Half width']*2<4.3
    glass=by_mark['Aperture'].children[0]
    assert glass.hide_render
    assert all(abs(v.co.y)<1e-6 for v in glass.data.vertices)
    assert all(by_mark[key].animation_data for key in ['Amber','Beryl','Kernel','Receipt 0','Receipt 1'])
    assert sum(len(by_mark[key]['Schedule']) for key in ['Amber','Beryl'])==5
    receivers=[obj for obj in by_mark.values() if 'Socket' in obj]
    assert sorted(obj['Socket'] for obj in receivers)==list(range(6))
    assert len({o['Language'] for o in receivers})==6
    for box in receivers:
        solids=[o for o in box.children if o.type=='MESH']
        ink=[o for o in box.children if o.type=='CURVE']
        assert solids and ink and all(o.data.color_attributes.get('Paint') for o in solids),box.name
        assert all(m.get('Circuit')==13 for o in solids+ink for m in o.data.materials),box.name
        assert all(o.library is None and o.data.library is None for o in solids+ink),box.name
        first,last=box['Collect'],box['Accept']
        assert 38<first<39.5 and 41<last<43
        s.frame_set(1+round(first*30))
        assert box.location.y>.65 and box.scale.x>.999
        s.frame_set(1+round(last*30))
        assert box.location.y>13 and box.scale.x<.002
    s.frame_set(1)
    states={o:o.matrix_world.copy() for o in by_mark.values() if o.animation_data}
    s.frame_set(1441)
    for obj,m in states.items():
        assert all(abs(a-b)<.0002 and isfinite(a) for x,y in zip(m,obj.matrix_world) for a,b in zip(x,y)),obj.name
    s.frame_set(1)
    solids=0
    mesh=bmesh.new()
    try:
        for obj in s.objects:
            # Only the transparent aperture has an open perimeter. The native
            # cargo panels now undergo the same check as the city solids.
            if obj.type!='MESH' or obj==glass:continue
            mesh.clear()
            mesh.from_mesh(obj.data)
            assert mesh.faces and all(edge.is_manifold and edge.is_contiguous for edge in mesh.edges),obj.name
            assert all(face.calc_area()>1e-10 for face in mesh.faces),obj.name
            solids+=1
    finally:
        mesh.free()
    print('Haven',solids,'closed solids,',len(states),'cyclic mechanisms,',len(receivers),'receiving sockets')

check(bpy.context.scene)
