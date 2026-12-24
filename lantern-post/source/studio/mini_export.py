"""Compact glTF delivery for the keeper. Two paint calls, one skin."""
import bpy as b
import numpy as np
import json, struct
from mathutils import Quaternion, Matrix


def write_glb(Portable,scene,arm,bones,body,bench,path):
    glb=Portable(scene,'West terrace')
    doc=glb.doc
    doc.pop('cameras')
    # Each clip owns its precise sample times. Release the default full
    # timeline before emitting any accessors or skin bindings.
    doc['accessors'].clear();doc['bufferViews'].clear();glb.data.clear()
    nodes=doc['nodes']
    nodes[0]['extras']={'tags':['','Mini Me']}
    numbers={bone.name:i for i,bone in enumerate(bones)}
    ibm=[]
    for i,bone in enumerate(bones):
        rest=bone.bone.matrix_local
        ibm.append(np.asarray(rest.inverted(),'f').T.ravel())
        nodes.append(dict(name=bone.name))
    for bone in bones:
        i=numbers[bone.name]+1
        parent=numbers[bone.parent.name]+1 if bone.parent else 0
        nodes[parent].setdefault('children',[]).append(i)
    doc['skins']=[dict(name='Keeper',skeleton=1,joints=list(range(1,1+len(bones))),
        inverseBindMatrices=glb.put(np.asarray(ibm,'<f4'),'MAT4'))]
    for index,(name,data) in enumerate([('Mini Me',body),('Post bench',bench)]):
        v,n,marks,joints,weights,faces=data
        rgb=marks[:,:3].astype('f')/255
        linear=np.where(rgb<.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
        colours=np.rint(np.column_stack((linear,np.ones(len(v))))*65535).astype('<u2')
        style=np.zeros((len(v),4),'u1')
        style[:,0]=marks[:,3]
        style[:,1]=1
        style[:,2]=np.clip(211+24*n[:,2],0,255).astype('u1')
        if not index:
            style[:,2]=np.clip(style[:,2].astype('f')+np.maximum(-29.,(v[:,2]-.54)*49),0,255)
        attrs=dict(POSITION=glb.put(v.astype('<f4'),'VEC3',target=34962,bounds=True),
            NORMAL=glb.put(n.astype('<f4'),'VEC3',target=34962),
            COLOR_0=glb.put(colours,'VEC4',5123,34962,unit=True),
            _SURFACE=glb.put(style,'VEC4',5121,34962))
        item={'name':name,'mesh':index}
        if not index:
            attrs['JOINTS_0']=glb.put(joints,'VEC4',5121,34962)
            attrs['WEIGHTS_0']=glb.put(weights,'VEC4',target=34962)
            item['skin']=0
        small=len(v)<65536
        triangles=faces.astype('<u2' if small else '<u4').ravel()
        packet=dict(attributes=attrs,material=glb.material('Paint'),
                    indices=glb.put(triangles,'SCALAR',5123 if small else 5125,34963))
        doc['meshes'].append(dict(name=name,primitives=[packet]))
        # The skin inherits its world basis through the armature. The
        # bench is a fixed mesh and needs the Z-to-Y up conversion once.
        parent=nodes[0]['children'] if index else doc['scenes'][0]['nodes']
        parent.append(len(nodes))
        nodes.append(item)
        print(name,len(v),'vertices',len(faces),'triangles',flush=True)

    # The skin is at rest in bind space. Each clip owns every channel
    # that moves at any point so a crossfade also releases closed eyes.
    samples=np.empty((scene.frame_end,len(bones),10),'f')
    for f in range(scene.frame_end):
        scene.frame_set(f+1)
        for j,bone in enumerate(bones):
            matrix=bone.matrix
            if bone.parent:matrix=bone.parent.matrix.inverted()@matrix
            p,q,s=matrix.decompose()
            values=samples[f,j]
            values[:]=[*p,q.x,q.y,q.z,q.w,*s]
            if f and np.dot(values[3:7],samples[f-1,j,3:7])<0:values[3:7]*=-1
    doc['animations']=[]
    cache={}
    def put(data):
        key=(data.shape,data.tobytes())
        if key not in cache:cache[key]=glb.put(data,'SCALAR' if len(data.shape)==1 else 'VEC'+str(data.shape[-1]),bounds=data.ndim==1)
        return cache[key]
    for title,a,z,travel in json.loads(scene['Clips']):
        a=scene.timeline_markers[title].frame
        z=scene.timeline_markers[title+' • out'].frame
        assert scene.frame_start<=a<z<=scene.frame_end
        anim={'name':title,'extras':dict(metres=travel),'channels':[],'samplers':[]}
        doc['animations'].append(anim)
        for j,bone in enumerate(bones):
            for prop,section in [('translation',slice(0,3)),('rotation',slice(3,7)),('scale',slice(7,10))]:
                series=samples[:,j,section]
                nodes[j+1][prop]=series[0].tolist()
                if np.ptp(series,axis=0).max()<.000002:continue
                v=series[a-1:z]
                curved=np.max(abs(np.diff(v,n=2,axis=0)),axis=1)>.000002
                keep=np.r_[True,curved,True]
                time=(np.flatnonzero(keep)/scene.render.fps).astype('<f4')
                anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=j+1,path=prop)))
                anim['samplers'].append(dict(input=put(time),output=put(v[keep]),interpolation='LINEAR'))
    while len(glb.data)%4:glb.data.append(0)
    doc['buffers']=[dict(byteLength=len(glb.data))]
    content=json.dumps(doc,separators=(',',':'),allow_nan=False,ensure_ascii=False).encode()
    content+=b' '*(-len(content)%4)
    with path.open('wb') as f:
        f.write(struct.pack('<4sIIII',b'glTF',2,28+len(content)+len(glb.data),len(content),0x4E4F534A))
        f.write(content)
        f.write(struct.pack('<II',len(glb.data),0x004E4942))
        f.write(glb.data)
    print(path.name,len(bones),'bones',len(doc['animations']),'performances',path.stat().st_size,'bytes')
