"""Sample the native Blender meshes and shape keys for the offline viewer."""
import bpy
import numpy as np
import json
import kit

def sample(ob,bone,layout=None):
    deps=bpy.context.evaluated_depsgraph_get()
    mod=ob.evaluated_get(deps)
    mat=np.array(bone.matrix_world.inverted()@mod.matrix_world)
    mesh=mod.to_mesh()
    p=np.empty(len(mesh.vertices)*3,dtype='f')
    n=np.empty_like(p)
    mesh.vertices.foreach_get('co',p)
    mesh.vertices.foreach_get('normal',n)
    p=kit.vec(p.reshape(-1,3)@mat[:3,:3].T+mat[:3,3])
    n=kit.vec(kit.unit(n.reshape(-1,3)@np.linalg.inv(mat[:3,:3])))
    n[np.linalg.norm(n,axis=1)<.5]=(0,0,1)
    if layout is None:
        mesh.calc_loop_triangles()
        f=np.empty(len(mesh.loop_triangles)*3,dtype='i4')
        ids=np.empty(len(mesh.loop_triangles),dtype='i4')
        mesh.loop_triangles.foreach_get('vertices',f)
        mesh.loop_triangles.foreach_get('material_index',ids)
        f=f.reshape(-1,3)
        rows=[]
        for j,material in enumerate(mesh.materials):
            faces=f[ids==j]
            if not len(faces):continue
            indices,new=np.unique(faces.ravel(),return_inverse=True)
            data=np.empty((len(indices),6),dtype='u1')
            data[:,:3]=kit.pigment(material['Pigment'])
            data[:,3:]=[kit.INK if material['Line'] else 0,0,255]
            kit.pieces[kit.current].append((p[indices],n[indices],data,new.reshape(-1,3)))
            rows.append(indices)
        layout=np.concatenate(rows)
    mod.to_mesh_clear()
    return np.stack((p[layout],n[layout])),layout

def pack(base,rig):
    kit.OUT=base/'studies'/'kraken'
    kit.OUT.mkdir(exist_ok=True)
    kit.nodes[0]['name']='The undertow'
    bpy.context.view_layer.update()
    idmap={}
    for bone in rig:
        role=json.loads(bone.get('Channel','null'))
        idx=kit.addnode(bone.name,idmap.get(bone.parent,0),list(bone.location),list(bone.rotation_euler),role)
        idmap[bone]=idx;kit.current=idx
        for child in bone.children:
            if child.type not in ('CURVE','MESH'):continue
            rest,layout=sample(child,bone)
            keys=child.data.shape_keys
            if keys:
                values=[]
                for k in list(keys.key_blocks)[1:]:
                    k.value=1
                    child.data.update()
                    child.update_tag(refresh={'DATA'})
                    bpy.context.view_layer.update()
                    delta=sample(child,bone,layout)[0]-rest
                    k.value=0
                    values.append(delta)
                assert np.isfinite(values).all() and all(np.linalg.norm(v)>.01 for v in values),child.name
                names=[k.name for k in keys.key_blocks][1:]
                filename='coil-'+str(role[1])+'.npy'
                np.save(kit.OUT/filename,np.stack(values))
                kit.nodes[idx].update(targets=names,morphFile=filename)
    bpy.context.view_layer.update()
    kit.output()
