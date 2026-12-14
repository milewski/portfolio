"""Construct editable quad surfaces and shape keys, before GPU triangulation."""
import bpy as b
import numpy as np
from collections import defaultdict
from .paint import surface

# a part index refers to the old local cross-section, so the same weld
# applies to Basis and all of its expression shapes.
def surface_indices(verts,faces,mode):
    sz=len(verts)
    source=np.arange(sz,dtype='i4')
    if mode not in ('Surface','Inlay','Carving'):
        return source,faces
    if mode=='Inlay' and len(faces)==2 and sz==4:
        # Two contiguous triangles drawn as a small patch.
        border=set()
        for f in faces:
            for i,j in zip(f,np.roll(f,-1)):
                if (j,i) in border:border.remove((j,i))
                else:border.add((i,j))
        if len(border)==4:
            f=[min(x for x,y in border)]
            lookup=dict(border)
            for j in range(3):f.append(lookup[f[-1]])
            faces=[f]
    if sz<3:return source,faces
    if sz>1200 and mode=='Inlay' and len(faces)*9==sz*4:
        # Disjoint folded leaves already have their own central ridge.
        return source,faces
    packed=verts.copy()
    packed[np.abs(packed)<1.e-8]=0
    _,ix,rev=np.unique(packed.view('V12').reshape(-1),return_index=True,return_inverse=True)
    if len(ix)==sz:return source,faces
    rev=rev.reshape(-1)
    kept=[]
    for f in faces:
        q=list(dict.fromkeys(rev[list(f)]))
        if len(q)>2:kept.append(q)
    return ix,kept

def batches(k,j):
    node=k.nodes[j]
    deck=defaultdict(list)
    offset=0
    for part,(v,n,a,f) in enumerate(k.pieces[j]):
        stem,tool,flat,ends=k.labels[j,part]
        mode=int(a[0,3]);tag=int(a[0,4])
        # A keycap and its engraving should move as a piece in the outliner.
        name=stem+' · '+tool
        if mode>=40:
            index=mode-(128 if mode>=128 else 40)
            name='Key %02d · %s'%(index+1,node['switches'][index][0])
        if 'targets' in node:name=node['name']+' · Skin'
        if tag and not 'targets' in node:name=k.techs[tag]+' · '+name
        ids,fs=surface_indices(v,f,tool)
        if len(fs):
            deck[name].append((v[ids],n[ids] if n is not None else None,a[ids],fs,
                             flat,ends,offset+ids,tool))
        offset+=len(v)
    return deck

def pack(parts):
    pos=[];shades=[];norms=[];indices=[];counts=[];smooth=[];initial=[]
    start=0
    for v,n,a,fs,flat,ends,orig,tool in parts:
        pos.append(v);shades.append(a)
        norms.append(np.zeros_like(v) if n is None else n)
        initial.append(orig)
        if isinstance(fs,np.ndarray):
            counts.append(np.full(len(fs),fs.shape[1],'i4'))
            indices.append(fs.reshape(-1)+start)
        else:
            counts.append(np.fromiter((len(f) for f in fs),'i4'))
            indices.append(np.fromiter((n for f in fs for n in f),'i4')+start)
        smooth.append(np.full(len(fs),not flat,'?'))
        if ends>0:
            smooth[-1][-ends:]=False
        elif ends<0 and not flat:
            smooth[-1][counts[-1]>4]=False
        start+=len(v)
    return (np.vstack(pos),np.vstack(norms),np.vstack(shades),
            *[np.concatenate(a) for a in (indices,counts,smooth,initial)])

def paint_mesh(m,kind,attrs,polygons):
    finishes=attrs[polygons,3]
    slots,rev=np.unique(finishes,return_inverse=True)
    for mode in slots:m.materials.append(surface(kind,int(mode)))
    if len(slots)>1:m.polygons.foreach_set('material_index',rev.astype('i4'))
    col=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
    rgb=np.ones((len(attrs),4),'f')
    rgb[:,:3]=attrs[:,:3]/255.
    col.data.foreach_set('color_srgb',rgb.ravel())
    for i,name in enumerate(('Finish','Technology ID'),start=3):
        channel=m.attributes.new(name,'INT','POINT')
        channel.data.foreach_set('value',attrs[:,i].astype('i4'))

def build(name,parts,parent,collection,kind,node,delta):
    pos,no,a,idx,counts,smooth,initial=pack(parts)
    # Remove collapsed source facets and unused control points, including
    # degenerate contours from the tiniest printed diacritics.
    starts=np.cumsum(counts,dtype='i4')-counts
    co=pos[idx]
    nxt=np.roll(co,-1,axis=0);nxt[starts+counts-1]=co[starts]
    cross=np.add.reduceat(np.cross(co.astype('f8'),nxt.astype('f8')),starts,axis=0)
    valid=(np.linalg.norm(cross,axis=1)>1.e-15)&(counts>=3)
    if not valid.all():
        idx=idx[np.repeat(valid,counts)]
        counts=counts[valid];smooth=smooth[valid]
        if not len(counts):return None
        starts=np.cumsum(counts,dtype='i4')-counts
    used=np.bincount(idx,minlength=len(pos))>0
    if not used.all():
        idx=(np.cumsum(used,dtype='i4')-1)[idx]
        pos=pos[used];no=no[used];a=a[used];initial=initial[used]
    center=(pos.min(axis=0)+pos.max(axis=0))*.5
    if delta is not None:center[:]=0
    pos-=center
    m=b.data.meshes.new(name)
    m.vertices.add(len(pos));m.vertices.foreach_set('co',pos.ravel())
    m.loops.add(len(idx));m.loops.foreach_set('vertex_index',idx)
    m.polygons.add(len(counts));m.polygons.foreach_set('loop_start',starts)
    m.polygons.foreach_set('use_smooth',smooth)
    m.update(calc_edges=True)
    if m.validate(verbose=False,clean_customdata=False):
        raise ValueError('Invalid edit cage '+name)
    paint_mesh(m,kind,a,idx[starts])
    if np.any(no) and delta is None:
        # An unset normal takes Blender's calculated normal, including flat caps.
        m.normals_split_custom_set_from_vertices(no.tolist())
    ob=b.data.objects.new(name,m)
    collection.objects.link(ob);ob.parent=parent;ob.location=center
    if parts[0][-1]=='SubD':
        # Keep these sculpted control loops editable in the native scene.
        # The GPU export samples Blender's evaluated surface in writeback.
        assert delta is None and all(p[-1]=='SubD' for p in parts)
        assert (counts==4).all(),name
        smooth=ob.modifiers.new('Silhouette · keep the cage','SUBSURF')
        smooth.levels=smooth.render_levels=2
        smooth.show_only_control_edges=True
    if delta is not None:
        ob.shape_key_add(name='Basis',from_mix=False)
        for label,target in zip(node['targets'],delta):
            key=ob.shape_key_add(name=label,from_mix=False)
            key.data.foreach_set('co',(pos+target[0,initial]).ravel())
            key.value=0
    return ob
