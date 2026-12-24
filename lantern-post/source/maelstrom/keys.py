"""Utilities for the Action editor. Use named action slots and sparse Bezier keys."""
from .workroom import *

def action(block,label,page):
    a=b.data.actions.new(label)
    slot=a.slots.new(id_type=block.id_type,name=block.name)
    data=block.animation_data_create()
    data.action=a
    data.action_slot=slot
    row=a.layers.new(page).strips.new(type='KEYFRAME')
    return row.channelbag(slot,ensure=True)
def points(bag,path,at,vals,flag='BEZIER',force=False):
    # Quaternion and position components share key times. The automatic
    # handles smooth the path, with zero overshoot at a held grip.
    f=np.asarray(at,'f')*FPS+1.
    vals=np.asarray(vals,'f')
    if vals.ndim<2:vals=vals[:,None]
    if not np.isfinite(vals).all():raise ValueError('NaN in '+path)
    n=len(f)
    for j,data in enumerate(vals.T):
        if not force and np.ptp(data)<.000001:continue
        curve=bag.fcurves.new(data_path=path,index=j)
        curve.keyframe_points.add(n)
        curve.keyframe_points.foreach_set('co',np.stack((f,data),axis=1).ravel())
        method={'CONSTANT':0,'LINEAR':1,'BEZIER':2}[flag]
        curve.keyframe_points.foreach_set('interpolation',np.full(n,method,'i4'))
        if method==2:
            for name in ['handle_left_type','handle_right_type']:
                curve.keyframe_points.foreach_set(name,np.full(n,4,'i4'))
        curve.update()
def adjacent(q):
    x=np.asarray(q,'f').copy()
    # Align antipodal quaternions before interpolating their components.
    invert=np.sum(x[1:]*x[:-1],axis=-1)<0
    x[1:]*=np.cumprod(1.-2.*invert,axis=0)[...,None]
    return x
def transforms(objects,play,at,layer='Acting'):
    allrows=[]
    for t in at:
        play(t)
        allrows.append([[*obj.location,*obj.rotation_euler,*obj.scale] for obj in objects])
    tracks=np.array(allrows)
    for i,ob in enumerate(objects):
        path=tracks[:,i]
        if np.max(np.ptp(path,axis=0))<.000001:continue
        bag=action(ob,ob.name+' • '+layer,layer)
        points(bag,'location',at,path[:,:3])
        points(bag,'rotation_euler',at,path[:,3:6])
        points(bag,'scale',at,path[:,6:])
def keys(t0,t1,step=2):
    f0=round(t0*FPS);f1=round(t1*FPS)
    return np.r_[np.arange(f0,f1,step),f1]/FPS

def acting(play,puppets):
    transforms(puppets,play,keys(1.5,22.9,2))
def bones(rig,check=False):
    from . import gestures as g
    from . import arms as a
    bones=[rig.pose.bones[a.bone_name(i,j)] for i in range(8) for j in range(a.BONES)]
    inverse=np.asarray([p.bone.matrix_local.inverted() for p in bones])
    rot=inverse[:,:3,:3];shift=inverse[:,:3,3]
    at=keys(1.5,22.9,2)
    from . import strain
    p,r=map(np.hstack,zip(*(strain.bake(at,i) for i in range(8))))
    loc=np.einsum('ijk,fik->fij',rot,p)+shift[None]
    q=np.asarray([[Matrix(v.tolist()).to_quaternion() for v in row] for row in (rot@r)])
    data=np.concatenate([loc,q],axis=2)
    # Soften the twist at the very end of a whip. Preserve the centres of
    # the cross sections to avoid drifting a suction cup off a container.
    q=adjacent(data[:,:,3:])
    raw=strain.filter_at(q,2.18)
    # A caught tip has a much shorter swing radius than a free arm.
    raw[:,6*a.BONES:7*a.BONES]=strain.filter_at(q[:,6*a.BONES:7*a.BONES],3.48)
    data[:,:,3:]=unit(raw)
    data[:,:,3:]=adjacent(data[:,:,3:])
    for i in range(8):
        sl=slice(i*a.BONES,(i+1)*a.BONES)
        turns=np.diff(data[:,sl,3:],axis=0)
        spin=np.linalg.norm(turns,axis=2)
        worst=np.unravel_index(np.argmax(spin),spin.shape)
        beyond=np.unique(np.round(at[:-1][spin.max(1)>.372],2))
        info(a.names[i],round(float(spin.max()),4),round(float(at[worst[0]]),3),int(worst[1]),'brisk',beyond[:24])
    if check:return
    bag=action(rig,'The pull • coils and contact','Lift and release')
    for j,joint in enumerate(bones):
        val=data[:,j]
        points(bag,joint.path_from_id('location'),at,val[:,:3],force=True)
        points(bag,joint.path_from_id('rotation_quaternion'),at,val[:,3:],force=True)
    info('Armature ready',len(bones),'bones',len(at),'poses')
def pose(rig,t):
    from . import gestures as g
    from . import arms as a
    state=g.prepare(t)
    for i in range(8):
        p,r=g.pose(i,t,state)
        for j,(at,matrix) in enumerate(zip(p,r)):
            basis=Matrix(matrix.tolist()).to_4x4()
            basis.translation=at
            joint=rig.pose.bones[a.bone_name(i,j)]
            joint.matrix_basis=joint.bone.matrix_local.inverted()@basis
