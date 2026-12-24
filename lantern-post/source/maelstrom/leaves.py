"""Two inked halves, folded paper lips, a broken edge and an animated pull.

The live scene is sampled in the undeformed UVs. A single pair of shape-key
tracks controls the physical tear in Blender and in the browser.
"""
from .workroom import *
from . import keys
from .cues import SHIFT,Poses

margin=paint('Reverse • warm fibres','fff4d8','margin')
core=paint('Rag • cotton','fffefd','deckle')
shade=paint('Crease • kraft','c99161','fold')
printface=paint('Page • the valley','dfae69','page')
# Width at full deflection, then ends of the rip.
profiles=[
('Paper cut',.084,.03,1.419),
('Who is there',1.072,-.511,2.453),
('The grip',.997,-1.668,3.057),
('First pull',1.436,-3.327,10.753),
('Torn clear',SHIFT,-36,36),
('Leftover',.313,-2.13,-.488)]
movement=[
 [0,0.],[1.723,0.],[1.916,1.],[2.074,.853],[2.38,2.],[2.674,1.934],[3.169,1.974],[3.558,3.],
 [3.766,2.874],[4.183,4.],[4.313,3.984],[4.927,5.],[20.278,5.],[21.016,4.],[21.375,3.38],[21.712,6.],[22.645,6.],[22.962,0.],[24.8,0.]]
reach=Poses([[0,-7.848,0],[3.304,-7.848,0],[3.751,-4.166,0],[4.239,-3.931,0],
              [4.581,-3.273,.03],[4.916,1.527,.316],[5.219,1.797,-.097],[5.58,1.899,.039],
              [5.906,1.997,0],[20.49,1.997,0],[20.751,.457,.331],[21.354,-3.966,-.057],
              [21.682,-4.308,.037],[21.917,-4.183,-.041],[22.49,-4.13,0],[22.708,-4.632,0],[23.14,-8.,0]])
def weights(t):
    def value(j):
        i=int(j)
        if i==6:return [0.,0.,0.,0.,0.,1.]
        return [max(0,1-abs(j-a)) for a in range(1,7)]
    at=next(k for k,(f,w) in enumerate(movement[1:]) if f>=t)
    a,x=movement[at];b,y=movement[at+1]
    return mix(np.array(value(x)),np.array(value(y)),ease(t,a,b))
def profile_lines():
    random=np.random.default_rng(9080)
    z=np.r_[np.linspace(-34,-9,47)[:-1],np.linspace(-9,9,862),np.linspace(9,34,47)[1:]]
    def weave(spans):
        return sum(np.interp(z,np.arange(-34,35,d),random.uniform(-1,1,len(np.arange(-34,35,d))))*gain for d,gain in spans)
    mid=weave([(1.441,.261),(.536,.145),(.166,.083),(.054,.051),(.026,.023)])
    mid-=np.interp(.813,z,mid)
    mid+=.126*np.sin(z*.979)
    return z,mid
columns=[-.162,-.039,.001,.058,.115,.212,.38,.631,.997,1.416,2.287,3.36,4.313,6.,8.,11.,15.,19.,24.,31.]
def layout(s,z,mid,width=0,a=-36,b=36,seed=0):
    rng=np.random.default_rng(seed)
    tooth=rng.uniform(-1,1,len(z))
    rip=np.minimum(z-a,b-z)
    amt=np.clip((rip+.058)/(1.242 if width>1 else .732),0,1)
    amt=np.sqrt(amt*amt*(3-2*amt))
    m=np.clip(width*2.537,0,1)*amt
    bark=.109*np.sin(8.62*z+s*.683)+.086*np.sin(24.679*z)+.056*np.cos(41*z+s*4.)+.063*tooth
    ns=width*amt
    y0=.094*s
    data=[]
    for j,d in enumerate(columns):
        uv=np.exp(-max(d,0)*1.332)
        rigid=1. if width==SHIFT else max(0.,1.-max(0,d-.133)/(1.18+width*1.233))
        k=ns*rigid+.163*amt*np.cos(1.316*z+.496)*width*uv
        # Fold back the first rows over the print, with a raw white edge
        # showing at the very tip. The outer four rows remain rigid.
        if j<=3:
            f=[.677,.358,.166,.063][j]
            k+=f*bark*m
        else:k+=.023*uv*bark*m
        bend=(.105*sin(5*d)-.236)*uv+.173*bark*uv
        lip=[-.623,-.526,-.373,-.159,-.044,.028]
        y=-.043-y0+(lip[j]+bark*.234 if j<6 else bend)*m
        x=mid+s*(d+(k if width else 0))
        zz=z+m*uv*(.069*np.sin(z*4.731+s*.461)+.042*np.cos(z*3.157))*(1. if j<6 else .462)
        data.append(np.stack((x,y,zz),axis=1))
    return np.array(data).transpose(1,0,2).reshape(-1,3)

def build():
    z,mid=profile_lines()
    n=len(columns)
    for s,label in [(-1,'Left bank'),(1,'Right bank')]:
        side=control(label+' • flex')
        pts=layout(s,z,mid)
        # Break the margin into a paper strip, a warmer fold and a bright fray.
        ids=np.tile([1,2,3,2]+[0]*(n-5),len(z)-1)
        ob=mesh(side,label,pts,webbing(n,len(z),flip=s<0),[printface,core,margin,shade],ids)
        ob['PageSide']=s
        geo=ob.data
        uv=geo.uv_layers.new(name='Printed valley')
        lookup=np.empty(len(geo.loops),'i4')
        geo.loops.foreach_get('vertex_index',lookup)
        # Blender uses bottom-up UVs. The GLB flip is undone in the page shader.
        st=(pts[lookup][:,[0,2]]/80.+.5).astype('f')
        uv.data.foreach_set('uv',st.ravel())
        ob.shape_key_add(name='Intact',from_mix=False)
        for name,w,h0,h1 in profiles:
            shape=ob.shape_key_add(name=name,from_mix=False)
            shape.data.foreach_set('co',layout(s,z,mid,w,h0,h1,813+s).astype('f').ravel())
            shape.value=0
        at=keys.keys(1.52,23.346)
        bag=keys.action(ob.data.shape_keys,'Rip • '+label,'Opening and repair')
        poses=np.array([weights(t) for t in at])
        for j,shape in enumerate(list(ob.data.shape_keys.key_blocks)[1:]):
            keys.points(bag,shape.path_from_id('value'),at,poses[:,j])
        def act(t):
            depth,stress=reach(t)
            side.location.x=s*stress
            side.location.y=depth
            side.location.z=s*.142*stress
            side.rotation_euler.y=s*stress*.123
        keys.transforms([side],act,at,'Fold toward the reader')
