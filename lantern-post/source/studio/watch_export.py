"""Compact the watch's evaluated Blender pieces by moving part for glTF.
Archive the lossless print in the binary buffer. No URI or network request.
"""
import bpy as b
import numpy as np
from pathlib import Path

HOME=Path(__file__).resolve().parents[2]


def material(pack,name,metal,picture=None):
    doc=pack.doc
    pbr=dict(metallicFactor=.65 if metal else 0.,roughnessFactor=.34 if metal else .59)
    if picture:
        while len(pack.data)%4:pack.data.append(0)
        payload=picture.packed_file.data
        view=dict(buffer=0,byteOffset=len(pack.data),byteLength=len(payload))
        pack.data.extend(payload)
        doc['bufferViews'].append(view)
        desc=dict(mimeType='image/png',bufferView=len(doc['bufferViews'])-1,name='Enamel')
        doc.setdefault('images',[]).append(desc)
        doc.setdefault('textures',[]).append(dict(source=len(doc['images'])-1))
        pbr['baseColorTexture']=dict(index=len(doc['textures'])-1)
    doc['materials'].append(dict(name='Watch • '+name,pbrMetallicRoughness=pbr))
    return len(doc['materials'])-1


def component(ob, deps, node, areas):
    if ob.get('Watch movement'):return
    if ob.type in ('CURVE','MESH'):
        body=ob.evaluated_get(deps)
        mesh=body.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
        try:
            mesh.calc_loop_triangles()
            has_print=ob.get('Watch image')
            mat=mesh.materials[0]
            attr='print' if has_print else ('gold' if mat.metallic>.3 else 'enamel')
            pos,normal,ink,faces=areas[attr]
            xf=node.matrix_world.inverted() @ body.matrix_world
            norm=xf.to_3x3().inverted().transposed()
            verts=[tuple(xf @ v.co) for v in mesh.vertices]
            uv=mesh.uv_layers.active.data if has_print else None
            colour=tuple(mat.diffuse_color[:3])
            mmap={}
            for tri in mesh.loop_triangles:
                t=[]
                for vi,k in zip(tri.vertices,tri.loops):
                    n=tuple((norm @ mesh.corner_normals[k].vector).normalized())
                    paint=(uv[k].uv.x,1.-uv[k].uv.y) if has_print else colour
                    key=(vi,n,paint)
                    if key not in mmap:
                        mmap[key]=len(pos)
                        pos.append(verts[vi])
                        normal.append(n)
                        ink.append(paint)
                    t.append(mmap[key])
                faces.append(t)
        finally:
            body.to_mesh_clear()
    for child in ob.children:
        component(child,deps,node,areas)


def assemble(pack,scene,parent):
    from reel import evaluate
    doc=pack.doc
    scene.frame_set(1)
    deps=b.context.evaluated_depsgraph_get()
    case=next(x for x in scene.objects if x.get('Watch movement')=='Case')
    picture=next(x for x in case.children_recursive if x.get('Watch image'))
    photo=next(n for n in picture.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE').image
    mats={'gold':material(pack,'Gold',True),'enamel':material(pack,'Enamel',False),
          'print':material(pack,'Miniature',False,photo)}

    def part(obj,container):
        index=len(doc['nodes'])
        info=dict(movement=obj['Watch movement'])
        if obj==case:
            info.update(station=list(case['Signal station']),yaw=case['Local yaw'],
                        unlatched=(case['Open frame']-1)/60,close=(case['Close frame']-1)/60)
        desc=dict(name=obj.name,extras=info)
        doc['nodes'].append(desc)
        doc['nodes'][container].setdefault('children',[]).append(index)
        state,_=evaluate(obj,None,pack.frames)
        for key,channel in [('translation',state[:,:3]),('rotation',state[:,3:7]),('scale',state[:,7:10])]:
            desc[key]=channel[0].tolist()
            pack.channel(index,key,channel)
        areas={k:([],[],[],[]) for k in mats}
        for child in obj.children:component(child,deps,obj,areas)
        groups=[]
        for mat,(v,n,c,ix) in areas.items():
            if not ix:continue
            vertices=np.array(v,'<f4')
            tris=np.array(ix,'<u4')
            a,b_,c_=vertices[tris].transpose(1,0,2)
            live=np.linalg.norm(np.cross(b_-a,c_-a),axis=1)>1e-12
            ids,triangles=np.unique(tris[live],return_inverse=True)
            points=dict(POSITION=pack.put(vertices[ids],'VEC3',target=34962,bounds=True),
                        NORMAL=pack.put(np.array(n,'<f4')[ids],'VEC3',target=34962))
            if mat=='print':
                points['TEXCOORD_0']=pack.put(np.array(c,'<f4')[ids],'VEC2',target=34962)
            else:
                points['COLOR_0']=pack.put(np.array(c,'<f4')[ids],'VEC3',target=34962)
            short=len(ids)<65536
            faces=pack.put(triangles.ravel().astype('<u2' if short else '<u4'),
                    'SCALAR',5123 if short else 5125,target=34963)
            groups.append(dict(attributes=points,indices=faces,material=mats[mat]))
        desc['mesh']=len(doc['meshes'])
        doc['meshes'].append(dict(primitives=groups,name=obj.name))
        for kid in obj.children:
            if kid.get('Watch movement'):part(kid,index)
    part(case,parent)


def standalone(scene):
    from portable import Portable
    pack=Portable(scene,'Keeper’s watch')
    assemble(pack,scene,0)
    pack.save(HOME/'signal-watch.glb','Open the watch')
