"""Read the saved Blender master. Only the GPU copy is triangulated.
Background process, no scene generation. Curves, edited paint, simple
modifiers and new parts parented to a named channel are included.
"""
from pathlib import Path
import bpy as b
import numpy as np
import sys,json,math
from collections import defaultdict
from mathutils import Matrix,Quaternion

assert b.app.background and b.data.filepath
BASE=Path(__file__).resolve().parents[2]
scene=b.context.scene
kind=scene['Edition']
out=BASE/'studies'
if kind!='town':out/=kind
layout=json.loads(b.data.texts[scene['Layout']].as_string())
pivots={int(o['Part']):o for o in scene.objects if 'Part' in o}
attach=defaultdict(list)

def prop(ob,owner):
    if ob.hide_render:return
    index=ob.get('Part',owner)
    if index is not None and ob.type in ('MESH','CURVE','FONT','SURFACE'):
        attach[index].append(ob)
    for child in kids[ob]:prop(child,index)

def data(collection,key,dim=1,dtype='f'):
    result=np.empty(len(collection)*dim,dtype)
    if result.size:collection.foreach_get(key,result)
    return result.reshape(-1,dim) if dim>1 else result

def unit(x):
    scale=np.linalg.norm(x,axis=1,keepdims=True)
    x=np.where(scale<1.e-8,np.array([[0,0,1]],'f'),x/np.maximum(1.e-9,scale))
    return x

def labels(ob,mesh,indices):
    cols=np.full((len(indices),6),255,'u1')
    colors=mesh.color_attributes.get('Paint')
    if colors and colors.domain=='POINT':
        cols[:,:3]=np.clip(np.rint(data(colors.data,'color_srgb',4)[indices,:3]*255),0,255)
    else:
        tint=np.asarray(ob.active_material.diffuse_color[:3] if ob.active_material else ob.color[:3])
        cols[:,:3]=np.clip(np.rint(np.where(tint<=.0031308,tint*12.92,1.055*tint**(1/2.4)-.055)*255),0,255)
    for j,label in enumerate(('Finish','Technology ID'),3):
        attr=mesh.attributes.get(label)
        if attr and attr.domain=='POINT':cols[:,j]=data(attr.data,'value',dtype='i4')[indices]
        else:cols[:,j]=int(ob.get(label,0))
    return cols

def split(m):
    # The same point can have several shading normals at a hard bevel.
    # Export one vertex per distinct corner normal, retaining the original
    # point order for the unsplit vertices.
    m.calc_loop_triangles()
    idx=data(m.loops,'vertex_index',dtype='i4')
    loops=data(m.loop_triangles,'loops',3,'i4')
    n=data(m.corner_normals,'vector',3)
    canonical=np.zeros((len(m.vertices),3),'f')
    canonical[idx]=n
    distant=np.max(np.abs(n-canonical[idx]),axis=1)>.00035
    source=np.arange(len(m.vertices),dtype='i4')
    if np.any(distant):
        ex=np.empty((distant.sum(),4),'i4')
        ex[:,0]=idx[distant]
        ex[:,1:]=np.rint(n[distant]*4000)
        codes,first,back=np.unique(ex.view('V16').ravel(),return_index=True,return_inverse=True)
        source=np.r_[source,idx[distant][first]]
        canonical=np.vstack((canonical,n[distant][first]))
        idx[distant]=len(m.vertices)+back.ravel()
    return source,canonical,idx[loops]

def local(ob,ancestor):
    if ob==ancestor:return Matrix.Identity(4)
    return local(ob.parent,ancestor)@ob.matrix_parent_inverse@ob.matrix_basis

def facets(ob,idx,desc,deps):
    control=pivots[idx]
    mx=np.asarray(local(ob,control),dtype='f')
    basis=mx[:3,:3];normal=np.linalg.inv(basis)
    source=ob.evaluated_get(deps)
    use_base=ob.type=='MESH' and not ob.modifiers
    mesh=ob.data if use_base else source.to_mesh()
    if not mesh.vertices or not mesh.polygons:
        if not use_base:source.to_mesh_clear()
        return None
    refs,no,faces=split(mesh)
    if np.linalg.det(basis)<0:faces=faces[:,::-1]
    points=data(mesh.vertices,'co',3)[refs]@basis.T+mx[:3,3]
    no=unit(no@normal)
    cols=labels(ob,mesh,refs)
    deltas=[]
    if desc.get('targets') and not use_base and ob.type=='MESH' and ob.data.shape_keys:
        # Preserve live subdivision on every posed control cage. Evaluate
        # each key through that same modifier, preserving the limit surface
        # and the vertex order in both the glTF and the packed viewer.
        assert not use_base and len(mesh.vertices)==len(refs)
        keys=ob.data.shape_keys.key_blocks
        assert all(abs(key.value)<1e-6 for key in keys[1:])
        source.to_mesh_clear()
        for name in desc['targets']:
            keys[name].value=1.
            deps.update()
            wing=ob.evaluated_get(deps)
            target=wing.to_mesh()
            assert len(target.vertices)==len(refs)
            pos=data(target.vertices,'co',3)[refs]@basis.T+mx[:3,3]
            vn=data(target.vertex_normals,'vector',3)[refs]
            deltas.append([pos-points,unit(vn@normal)-no])
            wing.to_mesh_clear()
            keys[name].value=0.
        deps.update()
        return points,no,cols,faces,deltas
    if desc.get('targets'):
        if ob.type=='MESH' and ob.data.shape_keys:
            assert use_base,'Apply topology changes before building shape keys'
            keys=ob.data.shape_keys.key_blocks
            no=unit(data(mesh.vertex_normals,'vector',3)[refs]@normal)
            for name in desc['targets']:
                key=keys[name]
                pos=data(key.data,'co',3)[refs]@basis.T+mx[:3,3]
                vn=np.asarray(key.normals_vertex_get(),dtype='f').reshape(-1,3)[refs]
                deltas.append([pos-points,unit(vn@normal)-no])
        else:deltas=np.zeros((len(desc['targets']),2,len(points),3),'f')
    if not use_base:source.to_mesh_clear()
    return points,no,cols,faces,deltas

def write_mesh(handle,index,desc,deps):
    parts=[f for o in attach[index] if (f:=facets(o,index,desc,deps)) is not None]
    if not parts:return 0,0
    v,n,c,t,d=zip(*parts)
    starts=np.cumsum([0]+[len(x) for x in v[:-1]])
    faces=np.vstack([x+j for j,x in zip(starts,t)]).astype('<u4')
    pos=np.vstack(v).astype('<f4');norm=np.vstack(n).astype('<f4')
    flags=np.vstack(c)
    assert np.isfinite(pos).all() and np.isfinite(norm).all() and faces.max()<len(pos)
    a,b0,c0=pos[faces].transpose(1,0,2)
    live=np.linalg.norm(np.cross(b0-a,c0-a),axis=1)>1.e-15
    faces=faces[live]
    desc.update(offset=handle.tell(),count=len(pos),length=faces.size)
    for block in (pos,norm,flags,faces):handle.write(block.tobytes())
    if desc.get('targets'):
        delta=np.concatenate(d,axis=2).astype('<f4')
        assert delta.shape==(len(desc['targets']),2,len(pos),3) and np.isfinite(delta).all()
        np.save(out/desc.get('morphFile','tail.npy'),delta)
    return len(pos),len(faces)

def export():
    global kids
    kids=defaultdict(list)
    for ob in scene.objects:kids[ob.parent].append(ob)
    for ob in kids[None]:prop(ob,None)
    deps=b.context.evaluated_depsgraph_get()
    total=np.zeros(2,'i8')
    with (out/'world.bin').open('wb') as handle:
        for i,node in enumerate(layout['nodes']):
            pivot=pivots[i]
            if not pivot.animation_data and 'Rest pose' not in pivot:
                node['p']=list(pivot.location);node['r']=list(pivot.matrix_basis.to_euler('XYZ'))
            total+=write_mesh(handle,i,node,deps)
    layout['source']=dict(edition=kind,blender=b.app.version_string,master=Path(b.data.filepath).name)
    (out/'world.json').write_text(json.dumps(layout,separators=(',',':')),encoding='utf8')
    print('Blender export',kind,*total,'vertices, triangles',flush=True)
if __name__=='__main__':export()
