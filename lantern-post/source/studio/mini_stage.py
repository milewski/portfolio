"""Keeper of the west terrace. Edit mini-me.blend and re-export with

blender -b mini-me.blend --python-exit-code 1 -P source/studio/mini_stage.py -- export

The avatar has a conventional deform rig. Its geometry, weights and joint
poses come from the open Blender file. All seven clips are extracted from
the marked intervals on the same strip so an artist can scrub the full set.
"""
from pathlib import Path
import sys, json
import bpy as b
import numpy as np
from mathutils import Vector, Quaternion, Matrix, Euler

ROOT=Path(__file__).resolve().parents[2]
sys.path[:0]=[str(ROOT/'source'),str(ROOT/'source'/'studio'),str(ROOT/'studies'/'blender-deps')]
RIG='West terrace • Keeper'
BENCH='West terrace'


def rig(scene,group):
    from mini_gait import REGISTRY
    data=b.data.armatures.new('Post keeper')
    actor=b.data.objects.new(RIG,data)
    group.objects.link(actor)
    actor.show_in_front=True
    actor.data.display_type='STICK'
    b.context.view_layer.objects.active=actor
    b.ops.object.mode_set(mode='EDIT')
    bones={}
    for name,parent,head,tail in REGISTRY:
        bone=data.edit_bones.new(name)
        bones[name]=bone;bone.head=head;bone.tail=tail
        if parent:bone.parent=bones[parent]
        if abs(bone.vector.z)<.01:bone.align_roll(Vector((0,0,1)))
    b.ops.object.mode_set(mode='OBJECT')
    groups={k:data.collections.new(k) for k in ['Balance','Face','Gestures','Steps']}
    for bone in data.bones:
        label='Balance'
        if bone.name.startswith(('Eyes','Smile','Brow')):label='Face'
        if bone.name.startswith(('Upper','Forearm','Palm')):label='Gestures'
        if bone.name.startswith(('Shoe','Thigh','Shin')):label='Steps'
        groups[label].assign(bone)
    b.context.view_layer.update()
    return actor


def skin(ob,label,arm):
    # Resting axis of one sleeve and of one continuous trouser leg.
    # Interpolate both sides of every bend across several control rings.
    if ob.type!='MESH':
        ob.parent=arm;ob.parent_type='BONE';ob.parent_bone=label
        ob['Anchor']=label
        return
    ob.parent=arm
    primary=ob.vertex_groups.new(name=label)
    if label.startswith(('Upper','Thigh')):
        knee=label.startswith('Thigh')
        low,high=(.162,.263) if knee else (.392,.478)
        secondary=ob.vertex_groups.new(name=('Shin' if knee else 'Forearm')+label[-2:])
        for v in ob.data.vertices:
            k=min(1,max(0,(v.co.z+ob.location.z-low)/(high-low)))
            # Ease less along the back of the knee to preserve the cuff
            # width when the shoe swings forward.
            k=k*k*(3-2*k)
            if k>0:primary.add([v.index],k,'REPLACE')
            if k<1:secondary.add([v.index],1-k,'REPLACE')
    else:
        primary.add(list(range(len(ob.data.vertices))),1,'REPLACE')
    m=ob.modifiers.new('West terrace • character weights','ARMATURE')
    m.object=arm;m.use_deform_preserve_volume=False


def animate(s,actor):
    from mini_gait import playback,tracks,FPS
    from motion import curves,take
    s.render.fps=FPS;s.frame_start=1;s.frame_end=tracks()[-1][2]
    s['Clips']=json.dumps(tracks())
    for label,a,end,_ in tracks():
        s.timeline_markers.new(label,frame=a)
        s.timeline_markers.new(label+' • out',frame=end)
    bag=take(actor,'Life on the terrace')
    frames=list(playback())
    assert len(frames)==s.frame_end
    for bone in actor.pose.bones:
        bone.rotation_mode='QUATERNION'
        joint=bone.name
        axis=bone.bone.matrix_local.to_quaternion()
        inv=axis.inverted()
        previous=None;out=[]
        for sample in frames:
            p,q,scale=sample[joint]
            r=inv@q@axis
            if previous and r.dot(previous)<0:r.negate()
            previous=r
            out.append([*(inv@p),*r,*scale])
        table=np.array(out,'f')
        props=[(bone.path_from_id(path),idx) for path,n in
              [('location',3),('rotation_quaternion',4),('scale',3)] for idx in range(n)]
        active=np.flatnonzero(np.ptp(table,axis=0)>1.e-6)
        bone.location=table[0,:3]
        bone.rotation_quaternion=table[0,3:7]
        bone.scale=table[0,7:]
        curves(bag,[props[k] for k in active],table[:,active],.000014)


def author():
    import kit as k
    import mini_me
    from studio import panels,ink,paint
    b.ops.wm.read_factory_settings(use_empty=True)
    b.context.preferences.filepaths.save_version=0
    mini_me.visitor()
    mini_me.bench()
    s=paint.setup('keeper','Lantern Post · The west terrace','mini-me')
    s['Edition']='keeper';s['Layout']='Maker notes'
    s['Action']='Open the timeline markers to preview all seven performances.'
    b.data.texts.new(s['Layout']).write(json.dumps(dict(nodes=k.nodes,techs=k.techs),ensure_ascii=False))
    folders={}
    def folder(name):
        if name not in folders:
            folders[name]=c=b.data.collections.new(name);s.collection.children.link(c)
        return folders[name]
    arm=rig(s,folder('01    Character rig'))
    dummies=[];groups=[]
    for i,n in enumerate(k.nodes):
        name=n['name']
        drawer=('05    Terrace' if name==BENCH else '02    Portrait' if
            name.startswith(('Neck','Eyes','Smile','Brow')) else '03    Coat and gloves'
            if name.startswith(('Chest','Upper','Forearm','Palm')) else '04    Jeans and sneakers')
        grp=folder(drawer)
        ob=b.data.objects.new(name,None);grp.objects.link(ob)
        dummies.append(ob);groups.append(grp)
        for label,parts in panels.batches(k,i).items():
            panels.build(label,parts,ob,grp,'keeper',n,None)
    ink.paths(k,'keeper',dummies,groups)
    b.context.view_layer.update()
    absolute={}
    for parent,n in zip(dummies,k.nodes):
        name=n['name']
        if name==BENCH:
            parent['Seat']=True
            continue
        for piece in list(parent.children):
            absolute[piece]=piece.matrix_world.copy()
            skin(piece,name,arm)
        b.data.objects.remove(parent,do_unlink=True)
    b.context.view_layer.update()
    for ob,m in absolute.items():ob.matrix_world=m
    b.context.view_layer.update()
    animate(s,arm)
    s.frame_set(1)
    paint.setup_camera(s,folder('90    Portrait and lights'),'rush',dict(lights=[],nodes=[]))
    s.render.resolution_x=1400;s.render.resolution_y=1400
    s.camera.data.ortho_scale=1.5
    s.camera.location=(1.39,-3.82,1.736)
    s.camera.rotation_euler=(Vector((0,.216,.472))-s.camera.location).to_track_quat('-Z','Y').to_euler()
    s.camera.data.clip_start=.01
    b.context.view_layer.objects.active=arm
    b.context.view_layer.update()
    b.ops.wm.save_as_mainfile(filepath=str(ROOT/'mini-me.blend'),compress=True)


def read_group(items,numbers):
    """Evaluated Catmull-Clark surfaces at rest, with split normals."""
    import writeback as wb
    g=b.context.evaluated_depsgraph_get()
    rows=[];n=0
    for ob in items:
        ev=ob.evaluated_get(g)
        m=ev.to_mesh(preserve_all_data_layers=True,depsgraph=g)
        if not m or not len(m.polygons):raise ValueError(ob.name)
        ids,no,face=wb.split(m)
        mx=np.array(ev.matrix_world,dtype='f')
        v=wb.data(m.vertices,'co',3)[ids]@mx[:3,:3].T+mx[:3,3]
        norms=wb.unit(no@np.linalg.inv(mx[:3,:3]))
        marks=wb.labels(ob,m,ids)
        bind=np.zeros((len(m.vertices),4),'u1')
        weights=np.zeros((len(m.vertices),4),'f')
        if numbers is not None:
            if 'Anchor' in ob:
                bind[:,0]=numbers[ob['Anchor']];weights[:,0]=1.
            else:
                slots={group.index:numbers[group.name] for group in ob.vertex_groups if group.name in numbers}
                for vtx in m.vertices:
                    links=[(slots[l.group],l.weight) for l in vtx.groups if l.weight>.000001 and l.group in slots]
                    assert 0<len(links)<=4,(ob.name,vtx.index,links)
                    for i,(bone,wt) in enumerate(links):
                        bind[vtx.index,i]=bone
                        weights[vtx.index,i]=wt
            weights/=weights.sum(axis=1,keepdims=True)
        rows.append((v,norms,marks,bind[ids],weights[ids],face+n))
        n+=len(v)
        ev.to_mesh_clear()
    return [np.concatenate(a) for a in zip(*rows)]


def export():
    from portable import Portable
    from mini_export import write_glb
    s=b.context.scene
    assert s['Edition']=='keeper'
    arm=s.objects[RIG]
    stool=s.objects[BENCH]
    s.frame_set(1)
    arm.data.pose_position='REST'
    b.context.view_layer.update()
    bones=list(arm.pose.bones)
    numbers={bone.name:i for i,bone in enumerate(bones)}
    meshes=lambda owner:sorted([o for o in owner.children_recursive
        if not o.hide_render and o.type in ('MESH','CURVE')],key=lambda o:o.name)
    body=read_group(meshes(arm),numbers)
    bench=read_group(meshes(stool),None)
    arm.data.pose_position='POSE'
    b.context.view_layer.update()
    write_glb(Portable,s,arm,bones,body,bench,ROOT/'mini-me.glb')


if __name__=='__main__':
    assert b.app.background
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if 'export' not in args:author()
    export()
