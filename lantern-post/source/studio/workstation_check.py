"""Check a saved Lantern Post master or town.model.blend in background Blender.

blender -b lantern-post.blend --python-exit-code 1 -P source/studio/workstation_check.py
"""
import math
from collections import Counter
import bpy
import bmesh
from mathutils import Matrix, Vector
from pathlib import Path
import json
from mathutils.bvhtree import BVHTree

scene=bpy.context.scene
assert bpy.app.background
objects=scene.objects
tower=objects['West bank • test bench']
assert objects['Crosshair • corner glass'].parent==tower
assert objects['Keychron • 87 switches'].parent==tower
parts=[*tower.children_recursive,*objects['Clock signal • cable loom'].children_recursive,
       *objects['Kite • airmail depot'].children_recursive]
motors=[ob for ob in parts if ob.get('Role')=='axial']
assert len(motors)==9
assert sum(ob.name.startswith('Astral •') for ob in motors)==4
counts=Counter()
for ob in parts:
    if ob.type=='CURVE':
        counts['curves']+=1
        continue
    if ob.type!='MESH':continue
    m=bmesh.new()
    try:
        m.from_mesh(ob.data)
        assert all(v.is_manifold for v in m.verts),ob.name
        assert all(e.is_contiguous and e.is_manifold for e in m.edges),ob.name
        assert all(f.calc_area()>1.e-12 for f in m.faces),ob.name
        assert m.calc_volume(signed=True)>0,ob.name
        assert not bmesh.ops.find_doubles(m,verts=m.verts[:],dist=1.e-6)['targetmap'],ob.name
        counts['meshes']+=1
        counts['faces']+=len(m.faces)
        counts['quads']+=sum(len(f.verts)==4 for f in m.faces)
    finally:m.free()

deps=bpy.context.evaluated_depsgraph_get()
def geometry(items,root):
    points,tri=[],[]
    for part in items:
        if part.type not in {'MESH','CURVE'}:continue
        src=part.evaluated_get(deps)
        m=src.to_mesh()
        try:
            basis=root.matrix_world.inverted()@part.matrix_world
            i=len(points)
            points.extend(basis@v.co for v in m.vertices)
            m.calc_loop_triangles()
            tri.extend(tuple(i+k for k in f.vertices) for f in m.loop_triangles)
        finally:src.to_mesh_clear()
    return points,tri

# Test the actual meshes in local space, including the rolled leading
# edges. A sampled angle spans a complete blade repeat plus hub rotation.
for motor in motors:
    frame=BVHTree.FromPolygons(*geometry(motor.parent.children,motor),all_triangles=True)
    shape,faces=geometry(motor.children,motor)
    for sample in range(48):
        matrix=Matrix.Rotation(math.tau*sample/48,3,'Y')
        wheel=BVHTree.FromPolygons([matrix@p for p in shape],faces,all_triangles=True)
        assert not frame.overlap(wheel),(motor.name,sample)
    counts['rotors']+=1

# The angled passage follows the local Y axis. The floating delivery
# plate and both shutters stay entirely above this headroom envelope.
depot=objects['Kite • airmail depot']
tunnel=BVHTree.FromPolygons(*geometry(depot.children_recursive,depot),all_triangles=True)
for j in range(17):
    for k in range(23):
        origin=(-.66+.0825*j,-1.05+k*.095,.021)
        assert tunnel.ray_cast(origin,(0,0,1),1.20)[0] is None,origin


def keyboard_contacts(eye):
    """Cast from the saved lens into every labelled switch in the tray."""
    keyboard=objects['Keychron • 87 switches']
    layout=json.loads(bpy.data.texts[scene['Layout']].as_string())
    caps=layout['nodes'][keyboard['Part']]['switches']
    assert len(caps)==87
    points,faces,ids=[],[],[]
    inv=keyboard.matrix_world.inverted()
    for ob in (*keyboard.children,*objects['West bank • footing'].children):
        if ob.type!='MESH':continue
        basis=inv@ob.matrix_world
        base=len(points)
        points.extend(basis@v.co for v in ob.data.vertices)
        finish=ob.data.attributes['Finish'].data
        for poly in ob.data.polygons:
            faces.append(tuple(i+base for i in poly.vertices))
            code=finish[poly.vertices[0]].value
            ids.append(code-(128 if code>=128 else 40))
    surface=BVHTree.FromPolygons(points,faces)
    origin=inv@eye
    # Key bed plus cap height in units of one standard key.
    top=caps[0][3]*(.156+.869)
    for i,(label,x,y,_) in enumerate(caps):
        aim=Vector((x,y,top))
        p,_,face,_=surface.ray_cast(origin,aim-origin)
        assert face is not None and ids[face]==i,(label,p,face)
        counts['keycaps']+=1


# Check the complete projected silhouettes in the gallery. These positions
# come from the saved, edited Blender meshes, including the tray angle.
rows=(Path(__file__).resolve().parents[2]/'web'/'frames.js').read_text(encoding='utf8')
rows={row.strip()[2:4]:row.strip().rstrip(',') for row in rows.splitlines() if row.strip().startswith('["')}
views={
    '27':('Keychron K8-J3',['Keychron • 87 switches']),
    '28':('Vertical Astral',['ROG Astral • test cradle']),
    '29':('Front intakes',[f'Crosshair • intake {j}' for j in range(1,4)]),
    '30':('Crosshair and Ryzen',['Crosshair • AM5 cold plate','Crosshair • dual channel',
                             'Crosshair • M.2 1','Crosshair • M.2 2']),
    '31':('Hardware test bench',['Crosshair • chassis','Keychron • 87 switches'])
}
for number,(camera,targets) in views.items():
    id,t,x,y,z,dist,yaw,tilt,*_=json.loads(rows[number])
    a,h=map(math.radians,(yaw,tilt))
    side=Vector((math.cos(a),math.sin(a),0))
    out=Vector((math.sin(a)*math.cos(h),-math.cos(a)*math.cos(h),math.sin(h)))
    up=out.cross(side)
    eye=Vector((x,y,z))+out*dist
    if number=='27':keyboard_contacts(eye)
    if scene.render.fps==60 and scene.frame_end==2880:assert camera in objects,camera
    if camera in objects:
        lens=objects[camera]
        assert (eye-lens.location).length<.0001,id
        assert (lens.rotation_euler.to_matrix().col[2]-out).length<.0001,id
    # All five prints use the 3:2 close lens at d < 5.5 in web/lens.js.
    tangent=math.tan(math.atan(.532/1.5)+math.radians(35-34.968+5.8)/2)
    for label in targets:
        root=objects[label]
        points,_=geometry(root.children_recursive,root)
        assert points,(id,label)
        least=Vector((10,10));most=-least
        for p in points:
            delta=root.matrix_world@p-eye
            depth=-delta.dot(out)
            assert depth>.05,id
            x0=delta.dot(side)/(depth*tangent*1.5)
            y0=delta.dot(up)/(depth*tangent)
            least.x=min(least.x,x0);most.x=max(most.x,x0)
            least.y=min(least.y,y0);most.y=max(most.y,y0)
        assert min(least)>-.98 and max(most)<.98 and most.y-least.y>.084,(id,label,least,most)
    counts['album pictures']+=1
if scene.render.fps==60 and scene.frame_end==2880:
    for motor in motors:
        assert motor.animation_data and motor.animation_data.action,motor.name
print('Machine room · hardware, cameras, 48 rotor positions and airmail arch verified',dict(counts))
