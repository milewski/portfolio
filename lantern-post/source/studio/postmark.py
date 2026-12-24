"""Front of the paper stage, printed cards and the courier's patch.
Run on an animated Paper Mite take. The forehead pin is measured in Blender
so edits to the creature carry through to the seal and delivery trajectory.
"""
from pathlib import Path
import sys,json,math
from math import pi,tau
import numpy as np
from numpy import sin,cos,exp
import bpy as b
from mathutils import Vector,Euler,Quaternion
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import CACHE,action
from reel import stream,evaluate
from cards import Cards,smooth,gate,surface
from copper import envelope,feather,plaster,star,Plate,geometry

IMPACT=14.56

def step(t,a,b):
    x=np.clip((t-a)/(b-a),0,1)
    return x**3*(10+x*(-15+6*x))
def spring(t,a,d,hz):
    x=np.maximum(0,t-a)
    return sin(hz*x)*exp(-4.7*x/d)
def frame(parent,name,position):
    obj=b.data.objects.new(name,None)
    parent.objects.link(obj)
    obj.rotation_euler.x=pi*.5
    obj.location=position;obj.empty_display_size=.147
    return obj

def locate(s):
    crown=next(o for o in s.objects if o.get('Channel')=='Crown')
    seq=[]
    while crown:
        seq.append(evaluate(crown,None,s.frame_end+1)[0]);crown=crown.parent
    def one(i):
        p=Vector((0.,-1.534,1.276))
        for animation in seq:
            v=animation[i]
            p=Vector(v[:3])+Quaternion([v[6],*v[3:6]])@(p*Vector(v[7:10]))
        return p.x,p.z-5
    samples=[one(i) for i in range(s.frame_end+1)]
    return np.array(samples,'f').T

def flight(t,aimx,aimy):
    u=np.clip((t-12.874)/(IMPACT-12.874),0,1)
    rise=step(u,0,.48);drop=step(u,.563,1)
    amount=.186*rise+.814*(.31*drop+.69*u**3.43)
    x=-6.544+(aimx+6.544)*amount+sin(u*tau)*.083
    y=-.703+3.723*rise+(aimy-3.02)*drop+.377*sin(u*pi)+.097*sin(u*tau*2)
    return x,y

def rotation(a,beta,gamma,count,axes='ZYX'):
    x,y,z,_=np.broadcast_arrays(a,beta,gamma,np.empty(count))
    return np.array([Euler((u,v,w),axes).to_quaternion()[:] for u,v,w in zip(x,y,z)],'f')[:,[1,2,3,0]]

def post(s,col,root,t,px,py):
    objects={};names=[];names_by_mesh={};dg=b.context.evaluated_depsgraph_get()
    def rig(ob,role,x,y,z,k,a,beta,gamma,parent=None):
        ob.parent=parent or root
        ob.rotation_mode='QUATERNION'
        ob['Front']=len(objects)
        ob['Job']=role
        objects[len(objects)]=ob
        v=np.zeros((len(t),10),'f')
        v[:,0]=x;v[:,1]=y;v[:,2]=z
        v[:,3:7]=rotation(a,beta,gamma,len(t))
        v[:,7:10]=np.asarray(k).reshape(-1,1)
        ob.location=v[0,:3];ob.rotation_quaternion=[v[0,6],*v[0,3:6]];ob.scale=v[0,7:]
        action(ob,v,np.flatnonzero(np.ptp(v,axis=0)>.0000001),'Return post',.000029)
        return ob
    into=smooth(t,14.241,IMPACT)
    aimx=-.145+(px+.145)*into;aimy=2.579+(py-2.579)*into
    x,y=flight(t,aimx,aimy)
    r=step(t,12.874,13.522);k=step(t,14.043,IMPACT)
    arrive=step(t,IMPACT,IMPACT+.208);tilt=sin(18.087*t)
    size=(.119+.839*r+.109*k+.23*spring(t,13.469,1.381,10.2))*(1-arrive)*smooth(t,12.853,12.984)
    body=rig(envelope(col),'letter',x,y,1.907,size,.108+.147*tilt,.214*sin(t*6.14)+.137-.227*k,
        .399-.167*r+.143*cos(t*12.076)-.349*k+.328*arrive)
    for side in (-1,1):
        rig(feather(col,side),'feather',side*.799,.092,-.112,1,0,side*(.325*cos(18.087*t)+arrive*1.52),
            side*(.336+.595*tilt+.344*arrive),body)
    a=Plate();a.seal(0,0,0,2.13)
    size=smooth(t,IMPACT+.034,IMPACT+.189)*(1+.276*spring(t,IMPACT+.17,.951,23.3))*(1-step(t,16.431,16.733))
    rig(a.blender(col,'Delivery seal'),'seal',px,py,1.31,size,0,0,-.127-.24*spring(t,IMPACT,1.11,25))
    first=star(col)
    for i in range(6):
        ob=first if i==0 else first.copy()
        if i:
            ob.animation_data_clear()
            col.objects.link(ob)
        u=t-IMPACT-i*.027;v=gate(u,0,.22,1.372,2.152)
        angle=tau*i/6+(t-IMPACT)*4.457
        d=2.151+.152*sin(9*t)+.291*sin(4.2*t)
        leave=step(u,1.235,2.134)
        h=3.696+.26*sin(9.003*t)-.423*smooth(t,15.711,16.42)-2.179*leave
        rig(ob,'star',cos(angle)*(d+1.037*leave),h+.62*sin(angle)+.085*cos(i*4.92+t*13.251),1.669+.214*sin(angle),
            (.209+.06*sin(angle)+.034*cos(14.467*t+i))*v,.233*sin(7*t),.41*cos(5*t),t*5.43+i)
    pop=spring(t,18.62,1.039,19.2);off=step(t,19.721,20.109);u=step(t,18.354,18.647)
    rig(plaster(col),'patch',.083+.15*pop+3.371*off**2,.696+1.27*(1-u)+1.836*off,1.923,
        u*(1.502-.502*u+.307*pop)*(1-off),.517*(1-u)+.079*pop,-1.39*(1-u)+1.35*off,-.618+.724*u-.197*pop-.834*off)
    return aimx,aimy

def emboss(s):
    dg=b.context.evaluated_depsgraph_get()
    parts={o['Front']:o for o in s.objects if 'Front' in o}
    names=[];assets={}
    for i in range(len(parts)):
        ob=parts[i]
        name=ob.data.name
        if name not in assets:assets[name]=geometry(ob,dg)
        names.append([ob.name,name,ob.parent.get('Front',-1),ob['Job']])
    stream(parts,{},'post',dict(count=0,names=names,assets=assets))

def chips(ca):
    t=ca.t
    me=b.data.meshes.new('Folded rag stock')
    pts=[(x,y*(.971+.537*x),.4*x*x) for x in np.linspace(-.5,.5,9) for y in [-.5,.5]]
    me.from_pydata(pts,[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(8)])
    for p in me.polygons:p.use_smooth=True
    uv=me.uv_layers.new(name='Paper')
    for lp in me.loops:
        j=lp.vertex_index
        uv.data[lp.index].uv=(j//2/8,j%2)
    mat=b.data.materials.new('Torn rag stock');mat.diffuse_color=(.958,.834,.643,1.)
    me.materials.append(mat);me.update()
    seed=189931
    def rnd():
        nonlocal seed
        seed=(seed*16807)&0xffffffff;return seed/4294967296
    def tear(at,x,y,count,sign,scale=1,drift=0,flow=0):
        for i in range(count):
            side=sign or (-1 if rnd()<.5 else 1)
            birth=at+drift*i/count+.096*rnd()
            X=side*(x+.233*rnd());Y=y+flow*i/count+.33*(rnd()-.5)
            size=scale*(.137+rnd()**2*.401)
            speed=scale*(3.05+rnd()*8.083);rise=scale*(.931+rnd()*7.075)
            life=1.012+1.263*rnd();gravity=.66+.639*rnd()
            p=tau*rnd();q=tau*rnd();r=tau*rnd()
            curl=.11+.57*rnd();width=.293+.421*rnd()
            u=np.clip(t-birth,0,life)
            travel=(1-exp(-1.116*u))*.895
            xx=X+side*speed*travel+.376*u*sin(6.466*u+p)
            yy=Y+rise*travel-5.146*gravity*u*u+.393*u*sin(8.717*u+q)
            k=gate(u/life,0,.056,.632,1)*size
            qs=rotation(p+7.556*u,-q-u*6.117,r+u*(2.497+5.693*cos(q)),len(t),'XYZ')
            ca.add('Paper','Flying corner',xx,yy,.235+.211*sin(q+u),k,k*width,k*curl/.4,
                style=[.5+side*(.016+.029*math.cos(p)),Y,p],face=False,mesh=me,orient=qs)
    tear(2.046,.026,.712,7,0,.528,.126)
    tear(2.746,.256,1.161,11,0,.657,.354,-1.149)
    tear(3.698,.551,.573,12,-1,.691)
    tear(4.188,.571,-.341,9,1,.696)
    tear(5.081,1.253,1.216,28,0,1.029,.531,3.825)
    tear(5.964,1.716,-1.592,33,0,1.006,.423,-3.201)
    for s in [-1,1]:
        tear(6.346,2.986,-s*.382,13,s,.938)
        tear(9.361+.617*(s+1),3.279,-.31*s,8,s,.737,.132)
        tear(11.804,2.561,-2.316,11,s,.651,.185)
        tear(16.293+.141*s,2.762,.227-s*.46,11,s,.79,.126)
        tear(17.886,.7,.201,8,s,.653,.169)
    tear(14.517,0,1.064,13,0,.673)

def glitter(ca,aimx,aimy):
    t=ca.t
    def gleam(code,x,y,z,w,h,k,angle,style):
        ca.add('Spark','Flight path' if style==0 else 'Spark',x,y,z,w,h,k,angle,code+style*3,
            hue=(1.,.762,.33,.837),face=False)
    for i in range(54):
        written=t-.01371*i
        r=np.clip((IMPACT-written)/.18,0,1)
        k=gate(written,12.865,13.211,IMPACT-.08,IMPACT+.066)*(1-i/54)
        x,y=flight(written,aimx,aimy)
        size=k*(.41 if i%5==0 else .173)
        gleam(1 if i%5==0 else 0,x+.091*r*sin(t*5+i),y+.097*sin(t*12.1+i*.502),.883,size,size*1.149,k,
            .958*np.clip(t,12.86,15.4)+i,0)
    for at,level in [(6.451,1),(6.844,.691),(11.838,.782),(12.106,.648)]:
        for s in [-1,1]:
            for i in range(-2,3):
                u=np.clip((t-at-.017*i)/.628,0,1);k=gate(u,0,.19,.361,1)
                a=i*.331+.046*cos(at+i)
                r=(3.216+u*2.751+.266*cos(i*4.753))*level*.39+2.331+1.799*u
                size=level*(1.077+.251*cos(i*3.45))*k
                gleam(2,s*r*cos(a),r*sin(a)+.125,.758,size,.137*level,k*.9,a*s+(pi if s<0 else 0),1)
    def flare(x,y,at,span,size,n,lag):
        for i in range(n):
            u=np.clip((t-at-lag*(1+cos(14.4*i)))/(span*(.789+.197*sin(i*71.29))),0,1)
            a=tau*i/n+.091*sin(6.714*i)+.207
            d=size*(.506+.436*smooth(u,0,.688)+.141*sin(5.476*i))
            k=(1-step(u,.409,1))*smooth(u,0,.121)
            scale=(.522+.194*sin(i*15.044))*k
            length=scale*(1.555 if i%2==0 else 1.)
            gleam(2 if i%2==0 else 1,x+d*cos(a),y+.884*d*sin(a)-.366*u*u,2.58,length,
                scale*(.246 if i%2==0 else 1.),k,a+i%2*.744*u,2)
    flare(-.031,2.643,IMPACT-.052,.929,2.072,19,.054)
    flare(.11,.701,18.547,1.189,2.644,21,.061)

def assemble():
    s=b.context.scene
    assert s['Edition']=='mite' and b.app.background
    if 'reissue' in sys.argv:
        ca=Cards.__new__(Cards)
        ca.parts={o['Print']:o for o in s.objects if 'Print' in o and o['Stock'] in ('Paper','Spark')}
        emboss(s);ca.export('confetti',2);return
    col=b.data.collections.new('80    Express stationery')
    s.collection.children.link(col)
    root=frame(col,'Pinboard',(0,-4.5,5))
    ca=Cards(s,'Ink, sparks and shavings')
    px,py=locate(s)
    aimx,aimy=post(s,col,root,ca.t,px,py)
    chips(ca)
    glitter(ca,aimx,aimy)
    for ob in ca.parts.values():ob.parent=root
    b.context.view_layer.update()
    emboss(s)
    ca.export('confetti',2)
    b.context.preferences.filepaths.save_version=0
    s.frame_set(1+round(14.107*60))
    b.ops.wm.save_as_mainfile(filepath=str(CACHE/'studio'/'postmark.blend'),compress=True)
if __name__=='__main__':assemble()
