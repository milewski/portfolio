"""Check the reusable native pair and the matching rig in the village."""
import bpy as b
import bmesh
from pathlib import Path

def check(s):
    rig=s.objects['Express • Ollama']
    pieces=set(rig.children_recursive)
    def parts(name):
        return [o for o in pieces if o.get('Channel')==name]
    def at(t):s.frame_set(1+round(t*s.render.fps))
    original=s.frame_current
    greeting=s.get('Take')=='greeting'
    duration=4.8 if greeting else 48
    assert s.render.fps==60 and (s.frame_start,s.frame_end)==(1,round(60*duration))
    assert s.objects['Mona • passenger'].parent==s.objects['Ollama • saddle mail']
    assert s.objects['Qwen • pendant'].parent==s.objects['Qwen • chain']
    assert len(parts('Mona • whiskers'))==2
    assert len(parts('Hoof'))==len(parts('Ollama • knee'))==4
    cages=[o for o in pieces if o.type=='MESH' and any(m.type=='SUBSURF' for m in o.modifiers)]
    assert len(cages)>=20
    for obj in cages:
        mesh=bmesh.new()
        try:
            mesh.from_mesh(obj.data)
            assert all(e.is_manifold and e.is_contiguous for e in mesh.edges),obj.name
            assert all(len(face.verts)==4 for face in mesh.faces),obj.name
        finally:mesh.free()
    tail=next(o for o in s.objects['Mona • tail'].children if o.type=='MESH' and o.data.shape_keys)
    keys=tail.data.shape_keys.key_blocks
    assert list(keys.keys())==['Basis','Perk','Hook','Counterturn']
    eyes=parts('Mona • eye')
    assert len(eyes)==2
    at(3.812 if greeting else 1.2)
    assert max(o.scale.z for o in eyes)<.05
    at(0 if greeting else 2.62)
    assert min(o.scale.z for o in eyes)>.98
    if not greeting:assert keys['Hook'].value>.47
    at(2.63 if greeting else 23.61)
    assert min(o.scale.z for o in eyes)<.05 and max(o.scale.z for o in eyes)>.98
    assert keys['Perk'].value>.8
    assert min(o.rotation_quaternion.w for o in parts('Mona • hold'))<.91
    if s.get('Take') in ('saddle','greeting'):
        assert len(b.data.scenes)==1 and not b.data.sounds and rig.parent is None
        assert all(o in pieces or o==rig or o.type in ('CAMERA','LIGHT') for o in s.objects)
        assert s.camera.type=='CAMERA' and s.render.film_transparent
        assert s.render.resolution_x==s.render.resolution_y==(768 if greeting else 2048)
        assert len(s.timeline_markers)>=5
        assert rig.location.length<1e-6 and rig.animation_data is None
        assert all(o.animation_data is None and o.location.length<1e-6 for o in parts('Ollama • footing'))
        at(0)
        initial={o:o.matrix_world.copy() for o in pieces}
        curl=[key.value for key in keys]
        at(duration)
        assert all(abs(a-k.value)<.0001 for a,k in zip(curl,keys))
        for o,m in initial.items():
            # Breathing scales the parent non-uniformly. Compare all 16
            # elements so the check also catches a seam in scale or shear.
            assert max(abs(x) for row in m-o.matrix_world for x in row)<.0001,o.name
    if s.get('Take')=='saddle':
        png=Path(b.data.filepath).with_suffix('.png')
        with png.open('rb') as stream:
            header=stream.read(26)
            assert header[:8]==b'\x89PNG\r\n\x1a\n' and header[25]==6
            assert [int.from_bytes(header[k:k+4],'big') for k in (16,20)]==[2048,2048]
    at((original-1)/60)
    print(s.name,len(cages),'closed quad cages, saddle grips, blink, wink, tail and four hooves verified')

if __name__=='__main__':
    assert b.app.background
    assert b.context.scene.get('Take') in ('saddle','greeting')
    check(b.context.scene)
