"""Group evaluated panels by mechanism. Keep every moving pivot and its keys."""
import bpy as b
import numpy as np
from pathlib import Path
from portable import Portable
from reel import evaluate
from haven_craft import VOID

HOME=Path(__file__).resolve().parents[2]


def panel(obj,node,deps,dest):
    if obj.type not in ('MESH','CURVE'):return
    body=obj.evaluated_get(deps)
    mesh=body.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
    try:
        mesh.calc_loop_triangles()
        if not mesh.loop_triangles:return
        # The unloading sockets park at 0.0001 scale. Working locally avoids
        # amplifying round-off in the world translation of their child panels.
        if 'Socket' in node and obj.parent==node and not obj.constraints:
            xf=body.matrix_parent_inverse @ body.matrix_basis
        else:xf=node.matrix_world.inverted() @ body.matrix_world
        normals=xf.to_3x3().inverted().transposed()
        vertices=[tuple(xf @ v.co) for v in mesh.vertices]
        vert,normal,tint,modes,tris=dest
        labels=mesh.color_attributes.get('Labels')
        if 'Socket' in node and labels is None:labels=mesh.color_attributes.get('Paint')
        memo={}
        # A consistent phase across each lamp bank prevents the window
        # borders from twinkling independently of their own centres.
        phase=sum((i+13)*ord(ch) for i,ch in enumerate(obj.name))%251
        glows=[(int(m.get('Circuit',0)),round(255*m.get('Luminance',0)),phase,255)
               for m in mesh.materials]
        swatches=[tuple(m.diffuse_color) for m in mesh.materials]
        for tri in mesh.loop_triangles:
            mi=tri.material_index
            indices=[]
            for i,j in zip(tri.vertices,tri.loops):
                n=tuple((normals@mesh.corner_normals[j].vector).normalized())
                k=(i,n,mi)
                if k not in memo:
                    memo[k]=len(vert)
                    vert.append(vertices[i]);normal.append(n)
                    tint.append(tuple(labels.data[i].color) if labels else swatches[mi])
                    modes.append(glows[mi])
                indices.append(memo[k])
            tris.append(indices)
    finally:body.to_mesh_clear()


def write_mesh(pack,key,areas,mat):
    xyz,n,c,flags,indices=areas
    if not indices:return None
    pts=np.array(xyz,'<f4')
    tris=np.array(indices,'<u4')
    v1,v2,v3=pts[tris].transpose(1,0,2)
    ok=np.linalg.norm(np.cross(v2-v1,v3-v1),axis=1)>1.e-12
    ids,draw=np.unique(tris[ok],return_inverse=True)
    norm=np.array(n,'<f4')[ids]
    assert np.allclose(np.linalg.norm(norm,axis=1),1.,atol=.00012),key
    attrs=dict(POSITION=pack.put(pts[ids],'VEC3',target=34962,bounds=True),
               NORMAL=pack.put(norm,'VEC3',target=34962),
               COLOR_0=pack.put(np.rint(np.array(c)[ids]*65535).astype('<u2'),'VEC4',5123,target=34962,unit=True),
               _LAMP=pack.put(np.array(flags,'u1')[ids],'VEC4',5121,target=34962,unit=True))
    short=len(ids)<65536
    triangles=pack.put(draw.ravel().astype('<u2' if short else '<u4'),'SCALAR',5123 if short else 5125,target=34963)
    mesh=pack.doc['meshes']
    mesh.append(dict(name=key,primitives=[dict(attributes=attrs,indices=triangles,material=mat)]))
    return len(mesh)-1


def standalone(scene):
    scene.frame_set(1)
    deps=b.context.evaluated_depsgraph_get()
    pack=Portable(scene,'Digital Haven')
    doc=pack.doc
    doc['materials']=[dict(name='Night market',pbrMetallicRoughness=dict(metallicFactor=.15,roughnessFactor=.588),doubleSided=True),
                      dict(name='Threshold',alphaMode='BLEND',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,0]))]
    def part(obj,parent):
        index=len(doc['nodes'])
        key=obj['Harbor']
        info=dict(landmark=key,layer=obj['Layer'])
        if 'Socket' in obj:
            info.update(slot=obj['Socket'],collect=obj['Collect'],accept=obj['Accept'],language=obj['Language'])
        if 'Schedule' in obj:
            info['splashes']=list(obj['Schedule'])
        if key=='Locksmith':
            info.update(east=obj['Canal east'],west=obj['Canal west'],y=obj['Canal Y'],
                        spring=obj['Spring'],width=obj['Half width'],rise=obj['Rise'])
        node=dict(name=obj.name,extras=info)
        doc['nodes'].append(node)
        doc['nodes'][parent].setdefault('children',[]).append(index)
        state,_=evaluate(obj,None,pack.frames)
        for path,values in (('translation',state[:,:3]),('rotation',state[:,3:7]),('scale',state[:,7:10])):
            node[path]=values[0].tolist()
            pack.channel(index,path,values)
        groups=([],[],[],[],[])
        for child in obj.children:panel(child,obj,deps,groups)
        mesh=write_mesh(pack,key,groups,int(key=='Aperture'))
        if mesh is not None:node['mesh']=mesh
        for child in obj.children:
            if 'Harbor' in child:part(child,index)
    for obj in scene.objects:
        if obj.parent is None and 'Harbor' in obj:part(obj,0)
    print('Harbor',len(scene.objects),'objects',len(doc['meshes']),'batches',
          sum(x['count']//3 for x in doc['accessors'] if x['type']=='SCALAR' and x['componentType']!=5126),'triangles')
    pack.save(HOME/'digital-haven.glb','Night ferry')
