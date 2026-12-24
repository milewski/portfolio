"""Eight ring-bound skins and a native armature for the paper theatre.

The eight rows below are drawn from the base outwards. There are no simulated
springs. A pose can be held, played in reverse or scrubbed in the dope sheet.
"""
from .workroom import *
from . import palette as P

names=['Peel · port','Peel · starboard','Cargo · hook','Gondola · hook',
       'Cargo · slingshot','Wheel · hook','Restraint','Counterweight']
# A centreline per silhouette, with a deep curve at every change of direction.
silhouette=[
[(-.88,.36,-2.33),(-1.97,.623,-2.11),(-3.084,.783,-1.654),(-4.004,.751,-.455),
 (-4.324,.622,.899),(-4.4,.377,2.18),(-4.986,-.124,3.288),(-6.039,-.433,3.926),
 (-7.199,-.746,3.757),(-7.741,-.95,2.982),(-7.449,-1.234,2.219),
 (-6.767,-1.38,2.099),(-6.436,-1.432,2.531),(-6.629,-1.447,2.892)],
[(.928,.675,-2.151),(2.158,.89,-1.879),(3.377,.94,-1.299),(4.051,.92,-.148),
 (4.78,.815,1.284),(5.119,.616,2.725),(5.628,.44,3.886),(6.461,.116,4.373),
 (7.19,-.381,3.435),(7.233,-.623,2.581),(6.618,-.887,2.083),(5.974,-1.097,2.306),
 (5.938,-1.141,2.846),(6.234,-1.138,2.989)],
[(-1.161,-.176,-2.439),(-2.089,-.196,-2.216),(-3.176,-.19,-1.836),(-4.379,-.216,-1.168),
 (-5.396,-.378,.098),(-6.505,-.484,.704),(-7.484,-.646,.657),(-8.29,-.756,.971),
 (-8.936,-.563,1.687),(-9.043,-.213,2.38),(-8.924,-.11,3.087),(-9.138,-.018,3.621)],
[(1.173,-.121,-2.426),(2.362,-.145,-2.343),(3.471,-.157,-1.825),(4.53,-.317,-.952),
 (5.417,-.703,.278),(6.724,-.981,.744),(7.891,-.953,.895),(8.619,-.87,1.481),
 (8.74,-.644,2.327),(8.388,-.367,2.992),(7.839,-.286,3.029),(7.623,-.278,2.661)],
[(-1.268,-.944,-2.596),(-2.177,-1.237,-2.913),(-3.366,-1.572,-2.667),
 (-4.618,-1.716,-1.866),(-5.745,-1.786,-1.269),(-6.957,-1.821,-1.046),(-8.022,-1.917,-1.299),
 (-8.631,-2.155,-2.088),(-8.44,-2.419,-2.916),(-7.684,-2.619,-3.289),(-6.907,-2.809,-2.89),
 (-6.887,-2.901,-2.262),(-7.379,-2.921,-2.137),(-7.583,-2.996,-2.453)],
[(1.108,-1.033,-2.567),(2.454,-1.26,-2.783),(3.79,-1.42,-2.291),(5.117,-1.638,-1.424),
 (6.268,-1.72,-.878),(7.514,-1.84,-.826),(8.499,-2.021,-1.415),(8.788,-2.248,-2.458),
 (8.242,-2.599,-3.276),(7.503,-2.822,-3.462),(6.928,-2.973,-3.102),
 (6.912,-3.076,-2.494),(7.386,-3.138,-2.258),(7.702,-3.171,-2.527)],
[(-.492,-1.284,-2.883),(-1.236,-1.701,-3.288),(-1.743,-2.186,-4.032),(-2.617,-2.613,-4.66),
 (-3.631,-2.893,-4.826),(-4.613,-3.069,-4.527),(-5.037,-3.226,-3.758),(-4.743,-3.476,-3.099),
 (-4.059,-3.743,-3.029),(-3.758,-3.928,-3.456),(-4.027,-4.074,-3.897),(-4.335,-4.164,-3.839)],
[(.401,-1.233,-2.817),(1.031,-1.769,-3.411),(1.473,-2.377,-4.139),(2.408,-2.786,-4.677),
 (3.636,-3.07,-4.714),(4.711,-3.31,-4.117),(5.552,-3.51,-3.528),(6.194,-3.617,-3.522),
 (6.555,-3.736,-4.052),(6.391,-3.828,-4.565),(5.995,-3.87,-4.758),(5.783,-3.946,-4.58)]
]
twists=[
[(0,-.91),(.16,-1.84),(.45,-.68),(.71,.242),(1.,1.54)],
[(0,.401),(.11,2.031),(.436,1.991),(.793,.095),(1.,-1.07)],
[(0,-.4),(.19,1.29),(.47,2.141),(.711,.809),(1.,-.787)],
[(0,-.26),(.2,-1.49),(.54,-.16),(.81,.627),(1.,1.5)],
[(0,.662),(.24,2.181),(.475,1.689),(.713,.243),(1.,-1.668)],
[(0,-.754),(.273,-.214),(.597,-1.421),(.81,-.593),(1.,.729)],
[(0,1.32),(.196,1.642),(.421,1.516),(.762,-.017),(1.,-1.383)],
[(0,-1.438),(.371,-1.214),(.616,.093),(.817,1.218),(1.,.518)]
]
RADIAL=20
RINGS=121
BONES=61

def path_samples(points,n=RINGS):
    """Resample a cubic control drawing by arc length, keeping both ends fixed."""
    p=np.asarray(points,float)
    tangent=np.zeros_like(p)
    tangent[[0,-1]]=unit((p[1:]-p[:-1])[[0,-1]])
    tangent[1:-1]=unit(p[2:]-p[:-2])
    span=np.linalg.norm(np.diff(p,axis=0),axis=1,keepdims=True)
    t=np.linspace(0,1,21)[None,:,None];v=1-t
    # Between stations, the incoming and outgoing derivatives have coincident directions.
    left=p[:-1,None,:];right=p[1:,None,:]
    curve=left*v**3+right*t**3+3*v*v*t*(left+tangent[:-1,None,:]*.358*span[:,None])+3*v*t*t*(right-tangent[1:,None,:]*.358*span[:,None])
    poly=np.vstack([curve[:,:-1].reshape(-1,3),p[-1]])
    dist=np.r_[0,np.linalg.norm(np.diff(poly,axis=0),axis=1).cumsum()]
    target=np.linspace(0,dist[-1],n)
    return np.stack([np.interp(target,dist,a) for a in poly.T],axis=1)
def angles(i,t):
    u=np.linspace(0,1,len(t))
    x,y=np.asarray(twists[i]).T
    ix=np.clip(np.searchsorted(x,u)-1,0,len(x)-2)
    v=(u-x[ix])/(x[ix+1]-x[ix])
    return y[ix]+(y[ix+1]-y[ix])*v*v*(3.-2.*v)

def frames(points,theta):
    """Parallel transport one normal per station, then apply the drawn twist."""
    v=unit(np.gradient(points,axis=0))
    a=unit(np.cross(v[0],(0,-1.,0.)))
    e=np.empty_like(v);e[0]=a
    # Minimal rotation between adjacent tangents. The second reflection
    # also handles a straight segment without an arbitrary roll.
    mid=v[:-1]+v[1:]
    step=2*mid/np.maximum(1e-11,(mid*mid).sum(1,keepdims=True))
    for j in range(1,len(v)):
        a=a-step[j-1]*(a@v[j]);e[j]=a
    d=np.cross(e,v)
    e=e*np.cos(theta[:,None])-d*np.sin(theta[:,None])
    return np.stack((e,v,np.cross(e,v)),axis=2)
def radii(i,u):
    width=np.interp(u,[0,.068,.131,.244,.377,.5,.664,.728,.813,.895,.949,.975,.996,1.],
                       [.72,.691,.63,.548,.453,.367,.296,.266,.221,.178,.133,.103,.072,.021])
    return width*[.99,1.02,.985,.942,1.061,1.024,1.067,1.015][i]
def bone_name(i,j):return 'Arm %02d | %02d'%(i+1,j+1)

def model(root):
    armature=b.data.armatures.new('Arms • eight ribbon chains')
    rig=attach(b.data.objects.new('Coils',armature),root)
    rig.show_in_front=False;armature.display_type='STICK'
    b.context.view_layer.objects.active=rig
    rig.select_set(True)
    b.ops.object.mode_set(mode='EDIT')
    rests=[]
    for i,row in enumerate(silhouette):
        p=path_samples(row,BONES)
        axes=frames(p,angles(i,p))
        rests.append((p,axes))
        layer=armature.collections.new(names[i])
        for j,(at,basis) in enumerate(zip(p,axes)):
            bone=armature.edit_bones.new(bone_name(i,j))
            bone.head=at;bone.tail=at+basis[:,1]*np.linalg.norm(p[max(0,j-1)]-p[min(BONES-1,j+1)])*(.483 if 0<j<BONES-1 else .966)
            bone.align_roll(Vector(basis[:,2]))
            layer.assign(bone)
    b.ops.object.mode_set(mode='OBJECT')
    rig.select_set(False)
    rig['Instructions']='Each column of bones describes one cross section. Pose in world space to preserve curl and twist.'
    for i,row in enumerate(silhouette):
        with drawing('04   Tentacles'):
            sculpt(root,rig,i,row)
    return rig,rests

def sculpt(root,rig,i,row):
    pts=path_samples(row)
    basis=frames(pts,angles(i,pts))
    size=radii(i,np.linspace(0,1,RINGS))
    verts=[];faces=[];paint=[];binder=[]
    mat=[P.skin,P.hudson,P.cove,P.sea,P.lilac,P.coral,P.rim,P.well,P.lapis,P.light,P.opal]
    def section(j,offsets,paint_id=None):
        a=len(verts)
        world=pts[j]+np.asarray(offsets)@basis[j].T
        verts.extend(world.tolist())
        k=len(offsets)
        val=j*(BONES-1)/(RINGS-1)
        binder.extend([val]*k)
        if paint_id is not None:
            for q in range(k):
                l=(q+1)%k
                faces.append((a-k+q,a+q,a+l,a-k+l))
                paint.append(paint_id if isinstance(paint_id,int) else paint_id[q])
        return a
    def cap(v,k,m,flip):
        face=tuple(range(v,v+k))
        faces.append(face[::-1] if flip else face)
        paint.append(m)
    a=np.arange(RADIAL)*tau/RADIAL
    for j in range(RINGS):
        stripe=[3 if 2<=k<=7 else 4 if k in (1,8) else 1 if k in (0,9) else 2 if k in (10,19) else 0 for k in range(RADIAL)]
        if j<11:stripe=[0]*RADIAL
        ring=size[j]*np.stack([np.cos(a),np.zeros_like(a),.883*np.sin(a)],axis=1)
        first=section(j,ring,None if not j else stripe)
        if j in [0,RINGS-1]:cap(first,RADIAL,0,j==RINGS-1)
    def button(j,spin,rad,section_profile,fill):
        # Independent annular lips keep their round shape during a bend.
        start=len(faces)
        m=12
        a=np.arange(m)*tau/m
        direction=np.array([sin(spin),0,cos(spin)])
        basis_right=np.array([cos(spin),0,-sin(spin)])
        rim=basis_right*np.cos(a[:,None])+np.array([0,1.,0])*np.sin(a[:,None])
        for k,(height,r) in enumerate(section_profile):
            ring=direction*(height*rad+size[j]*.891)+rim*(rad*r)
            slot=section(j,ring,None if k==0 else fill[k-1])
            if k==0:cap(slot,m,fill[0],False)
        cap(slot,m,fill[-1],True)
        faces[start:]=[q[::-1] for q in faces[start:]]
    for s in [-1,1]:
        for j in [20,27,34,41,48,55,62,68,74,80,86,91,96,101,106,110,114]:
            rad=size[j]*(.409+.018*cos(j*.635+i))
            button(j,.417*s,rad,[(-.271,.626),(.079,.816),(.269,.987),(.452,.991),(.533,.789),
                 (.471,.613),(.307,.441),(.224,.163)],[4,5,5,6,6,7,8])
        for j in [24,33,44,55,60,68,79,91,98,109]:
            rad=size[j]*(.186+.054*sin(i*24+j*61))
            button(j,s*(2.347+.158*cos(j)),rad,[(-.525,.79),(.423,1.),(.544,.451)],[2,9 if j%3 else 10])
    ob=mesh(root,'Arm %02d • '%(i+1)+names[i],verts,faces,mat,paint)
    group=[ob.vertex_groups.new(name=bone_name(i,j)) for j in range(BONES)]
    # Use C2 cubic weights to give the bend a continuous derivative.
    for f in sorted(set(binder)):
        ids=[j for j,v in enumerate(binder) if v==f]
        k=int(f);u=f-k;v=1-u
        values=(v**3,4-6*u*u+3*u*u*u,4-6*v*v+3*v*v*v,u**3)
        for j,w in zip(range(k-1,k+3),values):
            if w>.000001:group[max(0,min(BONES-1,j))].add(ids,float(w/6.),'ADD')
    mod=ob.modifiers.new('Pose • cubic weights','ARMATURE')
    mod.object=rig
    ob['Chain']=i
    ob['Topology']='Closed quad bands and rimmed cups. The two flat caps on each part are planar.'
    ob['Cups']=34
    return ob
