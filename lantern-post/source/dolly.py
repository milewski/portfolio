"""Block five continuous follow shots through the real Blender set.

At each point on a walk, survey the view from a ring of dolly positions.
A least-cost path on the cylinder favours steady shots with a clear view
of the rider, feet, forks, and whatever the courier is carrying. Ray tests
only run during production. Playback reads the five saved Blender Actions.
"""
import json
import numpy as np
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
from scipy.spatial.transform import Rotation
from scipy.ndimage import gaussian_filter1d,maximum_filter1d,gaussian_filter
from kit import OUT,rot

nodes=json.loads((OUT/'world.json').read_text(encoding='utf8'))['nodes']
layout=json.loads((OUT/'poses.json').read_text(encoding='utf8'))
stride=6
n=(layout['frames']-1)//stride
fps=layout['rate']/stride

def survey():
    shapes=[];faces=[];transforms=[];moving=[];off=0
    src=(OUT/'world.bin').read_bytes()
    for o in nodes:
        m=np.eye(4,dtype='f');m[:3,:3]=rot(np.degrees(o['r']).tolist());m[:3,3]=o['p']
        j=o['parent']
        moving.append(bool(o['anim']) or j>=0 and moving[j])
        if j>=0:m=transforms[j]@m
        transforms.append(m)
        if 'count' not in o or moving[-1] or o.get('water'):continue
        count=o['count']
        v=np.frombuffer(src,'<f4',count*3,o['offset']).reshape(-1,3)
        f=np.frombuffer(src,'<i4',o['length'],o['offset']+30*count).reshape(-1,3)
        shapes.append(v@m[:3,:3].T+m[:3,3]);faces.append(f+off);off+=count
    tree=rtcore_scene.EmbreeScene()
    return tree,TriangleMesh(tree,np.vstack(shapes),np.vstack(faces))

# Predict traffic from the same pose sheets the studio uses to block the action.
def arrivals():
    wanted=['Express • '+a for a in ['Ollama','RabbitMQ','elePHPant']]
    wanted+=['Mountain lift PostgreSQL','Mountain lift Redis']
    raw=(OUT/'poses.dat').read_bytes()
    cars={};flying=[]
    def read(row):
        return np.frombuffer(raw,'<f4',layout['frames']*10,row['offset']).reshape(-1,10)[:-1]
    for row in layout['tracks']:
        part=nodes[row['id']]
        name,task=part['name'],part['anim']
        if name in wanted or name in ('Festival • balloon fan','Festival • swivel','Festival • lowering arm'):
            cars[name]=read(row)
        if task[:2]==['duo','route']:
            flying.append((read(row)[::stride,:3],.918,36.))
    # The knots are pivots. The centre of the silk bulb is a little further
    # up its local axis. A shallow view can look right under the entire fan.
    fan=cars['Festival • balloon fan'][::stride,:3]
    for row in layout['tracks']:
        task=nodes[row['id']]['anim']
        if task[:2]!=['silk','envelope']:continue
        radius=(.377,.32,.318,.305,.307)[task[2]]
        motion=read(row)[::stride]
        bulb=fan+motion[:,:3]+Rotation.from_quat(motion[:,3:7]).apply([0,0,radius*1.321])
        flying.append((bulb,radius*1.165,57.))
    # The organ jib sits between the bridges.
    hinge=Rotation.from_quat(cars['Festival • swivel'][::stride,3:7])
    tilt=Rotation.from_quat(cars['Festival • lowering arm'][::stride,3:7])
    rod=(hinge*tilt).apply([0,0,.946])
    for f in (.15,.61,1.):
        flying.append((np.array([2.303,2.987,3.621])+f*rod,.136,19.))
    return [cars[k] for k in wanted],flying

def smooth(a,width):
    return gaussian_filter1d(a.astype('f8'),width,axis=0,mode='wrap')

def unit(x):
    return x/np.maximum(1e-9,np.linalg.norm(x,axis=-1,keepdims=True))

def block(aim,directions):
    # One centre ray plus a fan wide enough for the ears and front wheels.
    offsets=[(0,0,37),(0,.446,12),(0,-.46,11),(-.377,0,12),(.377,0,12),
             (-.512,-.446,5),(.512,-.446,5),(-.451,.462,4),(.451,.462,4),
             (0,-.737,3),(.698,0,2),(-.698,0,2)]
    eye=aim[:,None]+directions
    directions=np.broadcast_to(directions,eye.shape)
    normal=unit(directions)
    across=unit(np.cross([0.,0.,1.],normal))
    up=np.cross(normal,across)
    cost=np.zeros(eye.shape[:2])
    for x,y,w in offsets:
        ray=directions-across*x-up*y
        end=np.linalg.norm(ray,axis=-1)
        starts=np.ascontiguousarray(eye.reshape(-1,3),'f')
        mask=tree.run(starts,np.ascontiguousarray(-unit(ray).reshape(-1,3),'f'),query='DISTANCE').reshape(end.shape)<end-.015
        cost+=mask*w
    return cost

def traffic(i,aim,direction):
    cost=np.zeros((n,direction.shape[1]))
    for j,body in enumerate(cars):
        if i==j:continue
        origin=body[::stride,:3].copy()
        if j>=3:origin[:,2]-=.856
        else:origin[:,2]+=.987
        point=origin[:,None]-aim[:,None]
        along=np.sum(point*direction,axis=-1)/np.sum(direction**2,axis=-1)
        delta=point-direction*np.clip(along,.077,1.)[...,None]
        gap=np.linalg.norm(delta,axis=-1)
        cost+=21*np.maximum(0,1.24-gap)**2
    # Track the face and the centre of the picture with a tapered cone.
    # Anything grazing the eye will be huge even if its centre is off-axis.
    depth2=np.sum(direction**2,axis=-1)
    for body,radius,weight in flying:
        point=body[:,None]-aim[:,None]
        along=np.clip(np.sum(point*direction,axis=-1)/depth2,0.,1.)
        gap=np.linalg.norm(point-direction*along[...,None],axis=-1)
        reach=radius+.37+.488*(1.-along)
        cost+=weight*np.maximum(0,reach-gap)**2
    if i==1:
        for obstruction,margin in [((12.92,-3.695,2.19),1.19),((-6.42,-5.491,2.215),1.036),((-6.42,-5.491,3.73),1.276)]:
            point=obstruction-aim[:,None]
            along=np.sum(point*direction,axis=-1)/np.sum(direction**2,axis=-1)
            gap=np.linalg.norm(point-direction*np.clip(along,.077,1.)[...,None],axis=-1)
            cost+=55*np.maximum(0,margin-gap)**2
    return cost

def plan(cost,az,el):
    a,h=np.degrees(az).ravel(),np.degrees(el).ravel()
    da=np.abs(a[None,:]-a[:,None]);da=np.minimum(da,360-da)
    dh=np.abs(h[None,:]-h[:,None])
    turn=(da/7.5)**2*1.617+(dh/6.)**2*1.243
    turn[(da>8.)|(dh>7.)]=1e5
    # A full lap of warm-up on either end makes the edit invisible at frame 1.
    seq=[np.flatnonzero(t<1e4) for t in turn]
    edges=max(map(len,seq))
    ix=np.stack([np.pad(s,(0,edges-len(s)),mode='edge') for s in seq])
    change=np.take_along_axis(turn,ix,axis=1)
    best=np.zeros(len(a));route=[];cx=np.arange(len(a))
    for k in range(n*3):
        c=best[ix]+change
        pick=c.argmin(axis=1)
        best=c[cx,pick]+cost[k%n]
        route.append(ix[cx,pick])
    x=best.argmin();path=[]
    for row in reversed(route):
        path.append(x);x=row[x]
    return np.array(path[::-1][n:2*n])

def shot(i,title,radius,height):
    body=cars[i]
    centre=smooth(body[:,:3],2.43);centre[:,2]+=height
    t=np.arange(len(centre))/layout['rate']
    def beat(a,b,c,d):
        def step(x):
            k=np.clip(x,0,1)
            return k*k*(3-2*k)
        return step((t-a)/(b-a))-step((t-c)/(d-c))
    if i==1:
        # Hold a two-shot at the printer, then watch Ferris over the
        # courier's shoulder while its lift slides forward onto the mat.
        east=beat(-4,-1,8.15,9.88)+beat(45.3,47.4,49,50)
        west=beat(22.1,23.752,24.42,26.03)
        centre+=east[:,None]*[.111,.626,.145]+west[:,None]*[-.784,-.064,.077]
    arm=np.full(len(centre),radius)
    if i==2:
        # Hold the printed fan and the dangling sphere together, then tilt
        # down to make room for the impact before the spiral slips free.
        fall=sum(beat(k-1.309,k-.147,k+1.349,k+2.295) for k in (7.8,30.8))
        centre+=[-.278,-.147,.491]
        centre[:,2]+=(2.886-centre[:,2])*fall
        centre[:,1]-=.621*fall
        arm+=.873+2.67*fall
    aim=centre[::stride]
    forward=Rotation.from_quat(body[::stride,3:7]).apply([0,-1,0])
    az,el=np.deg2rad(np.meshgrid(np.arange(-180.,180.,7.5),np.arange(16.,84.,6.)))
    def view(a,b):
        return np.stack((np.cos(b)*np.sin(a),-np.cos(b)*np.cos(a),np.sin(b)),axis=-1)
    ring=view(az,el).reshape(1,-1,3)*radius
    lens=ring*arm[::stride,None,None]/radius
    obstruction=block(aim,lens)
    clear=traffic(i,aim,lens)
    # Smooth, mostly three-quarter views. Back streets are narrow. Prefer to
    # rise above a roof for a few seconds to a sudden switch of shoulder.
    front=np.sum(forward[:,None]*ring,axis=-1)/radius
    quality=((np.degrees(el.ravel())-25.)/55.)**2+(.80-np.cos(az.ravel()))*.428
    score=quality+(.495-front)**2*.544
    def direction(heading,tilt):
        return 1.-np.sum(ring*view(*np.deg2rad([heading,tilt])),axis=-1)/radius
    if i==0:
        # Lead the red-bridge pass, then track to the embroidered side
        # coming back over the stone arch. Never cut through the rails.
        score+=23.*beat(.09,1.294,3.572,4.52)[::stride,None]*direction(161,14)
        score+=7.2*beat(4.097,5.333,6.35,8.73)[::stride,None]*direction(17,21)
        score+=7.*beat(7.1,8.27,10.255,12.09)[::stride,None]*direction(118,25)
        score+=6.*beat(10,11.38,13.821,14.918)[::stride,None]*direction(51,18)
        score+=11.*np.maximum(0.,(np.degrees(el.ravel())-54.)/25)**2
        score+=9.*beat(15.68,17.3,19.41,20.33)[::stride,None]*direction(-24,18)
        score+=13.*beat(20.08,21.91,25.618,27.33)[::stride,None]*direction(-16,16)
        score+=8.*beat(27.41,28.691,34.83,36.)[::stride,None]*direction(-18,20)
        score+=12.*beat(39.723,41.163,43.45,44.643)[::stride,None]*direction(-125,19)
    if i==1:
        score+=5.*east[::stride,None]*direction(29,27)
        score+=9.*beat(20.36,22.365,24.867,26.182)[::stride,None]*direction(68,34)
        score+=7.*beat(25.112,26.221,27.405,29.22)[::stride,None]*direction(35,44)
    if i==2:
        # Stay on the audience side of both the spiral and the lettering.
        score+=31.*direction(0,12)
        score+=18.*beat(9.23,11.74,14.48,18.01)[::stride,None]*direction(23,17)
        score+=23.*beat(19.62,21.462,23.988,25.042)[::stride,None]*direction(-15,17)
        score+=24.*beat(34.6,36.11,38.32,41.2)[::stride,None]*direction(-24,23)
    # Penalise skimming corners, especially with the edge of the lens.
    near=gaussian_filter(obstruction.reshape(n,*el.shape),(.65,.60,.61),mode=('wrap','nearest','wrap')).reshape(n,-1)
    cost=score+.415*obstruction+.278*near+clear*.554
    pick=plan(cost,az,el)
    yaw=az.ravel()[pick];pitch=el.ravel()[pick]
    def expand(v):
        return np.interp(np.arange(n*stride)/stride,np.arange(n),v,period=n)
    def path(width):
        x=smooth(expand(np.cos(yaw)),width);y=smooth(expand(np.sin(yaw)),width)
        return view(np.arctan2(y,x),smooth(expand(pitch),width))*arm[:,None]
    dolly=path((22,15,21)[i])
    lower=block(centre,dolly[:,None]).ravel()
    # Relax the dolly along the local collision boundary, then smooth the
    # correction over either side of the contact instead of snapping it.
    spread=np.deg2rad(np.arange(-15,16,3.))
    dx,dy=np.meshgrid(spread,spread)
    dx=dx.ravel();dy=dy.ravel()
    for attempt in range(4):
        hit=maximum_filter1d(lower,31,mode='wrap')>30
        if not hit.any():break
        a=np.arctan2(dolly[:,0],-dolly[:,1]);b=np.arcsin(dolly[:,2]/arm)
        candidates=view(a[hit,None]+dx,np.clip(b[hit,None]+dy,.287,1.471))*arm[hit,None,None]
        bad=block(centre[hit],candidates)
        fav=(smooth(bad,5)+bad)*.43+95.*(np.square(dx)+np.square(dy))
        choice=np.argmin(fav,axis=-1)
        delta=np.zeros_like(dolly)
        delta[hit]=candidates[np.arange(hit.sum()),choice]-dolly[hit]
        dolly=unit(dolly+smooth(delta,7.8)*1.29)*arm[:,None]
        lower=block(centre,dolly[:,None]).ravel()
    print(title,'centre at risk',np.sum(lower>=37),'of',len(lower),'worst',lower.max(),'blocked times',np.where(lower>=37)[0][::6][:23]/60,flush=True)
    f=unit(dolly)
    side=unit(np.cross([0,0,1.],f))
    matrix=np.stack([side,np.cross(f,side),f],axis=2)
    q=Rotation.from_matrix(matrix).as_quat()
    camera=np.column_stack((centre+dolly,q,np.full(len(f),40.8),arm))
    return np.round(np.vstack([camera,camera[0]]),7).tolist()

def follow_duo():
    """Hand-operated pan and tilt on the bird's smoothed flight path.

    Keep the horizon level through the banks. The camera leaves a little
    space ahead of the beak, then drifts round to show the schoolbag on
    the two turns back into town. Wing beats never move the lens.
    """
    from scipy.interpolate import CubicSpline
    j=next(j for j,node in enumerate(nodes) if node['name']=='Duo • language courier')
    row=next(row for row in layout['tracks'] if row['id']==j)
    xyz=np.fromfile(OUT/'poses.dat',dtype='<f4',offset=row['offset'],
                    count=layout['frames']*10).reshape(-1,10)[:-1,:3]
    t=np.arange(len(xyz))/layout['rate']
    centre=smooth(xyz,6.6)
    centre+=.047*smooth(np.gradient(centre,axis=0)*layout['rate'],15.7)
    centre[:,2]+=.013
    # seconds, horizontal angle, elevation, radius in metres
    marks=np.array([
      [0,-24,21.2,4.36],[2,-26,16,4.83],[4.2,-3,11.7,3.86],[5.4,6.5,9.4,3.67],
      [7,-14,14.3,4.1],[10,-53,24.2,4.32],[12.85,-119,39.2,4.84],[15,-104,27,5.46],
      [17,-59,31.4,5.18],[19,6,22,4.41],[21.56,46,11,3.673],[23.63,39,15,4.046],
      [25.55,14,29,5.13],[27.72,-25,16.2,4.522],[30.64,-42.3,8.21,3.93],
      [32.08,-45.6,13.94,4.28],[35.26,-112,26.71,5.36],[37.58,-68,29.63,5.04],
      [39.76,7,25.36,4.936],[41.31,53.7,21,4.394],[43.97,64,13.38,3.958],
      [46.18,28,23,4.83],[48,-24,21.2,4.36]])
    pan,el,arm=CubicSpline(marks[:,0],marks[:,1:],bc_type='periodic')(t).T
    a,b=np.deg2rad([pan,el])
    f=np.column_stack((np.sin(a)*np.cos(b),-np.cos(a)*np.cos(b),np.sin(b)))
    # Lift the eye over the south promenade's lanterns, keeping the aim
    # on Duo. Bake the same curve into the reel and the travelling mic.
    offset=arm[:,None]*f
    lift=np.clip((-(offset[:,1]+centre[:,1])-13.1)/1.31,0,1)
    offset[:,2]+=lift*lift*(3-2*lift)*np.maximum(0,4.71-centre[:,2]-offset[:,2])
    arm=np.linalg.norm(offset,axis=1)
    f=unit(offset)
    side=unit(np.cross([0,0,1.],f))
    k=block(centre,(arm[:,None]*f)[:,None]).ravel()
    risk=t[k>=37]
    affected=t[k>0]
    print('Duo line of sight',len(risk),'obscured,',len(affected),'grazes',np.round(affected[::6],3)[:36],
          'worst',k.max(),flush=True)
    matrix=np.stack([side,np.cross(f,side),f],axis=2)
    q=Rotation.from_matrix(matrix).as_quat()
    poses=np.column_stack((centre+arm[:,None]*f,q,np.full(len(f),40.8),arm))
    poses=np.round(np.vstack([poses,poses[0]]),7).tolist()
    (OUT/'duo-camera.json').write_text(json.dumps(poses,separators=(',',':')))
    if len(risk):raise ValueError('Duo camera obstruction at '+str(np.round(risk[::6],3)))

def follow_march():
    """Follow FrankenPHP, widening to a two-shot for the organ solo."""
    from scipy.interpolate import CubicSpline
    def motion(name):
        j=next(i for i,node in enumerate(nodes) if node['name']==name)
        row=next(row for row in layout['tracks'] if row['id']==j)
        return np.fromfile(OUT/'poses.dat',dtype='<f4',offset=row['offset'],
                           count=layout['frames']*10).reshape(-1,10)[:-1].astype('d')
    root=motion('FrankenPHP • parade')
    xyz=root[:,:3]
    turn=Rotation.from_quat(root[:,3:7])
    seat=xyz+turn.apply(motion('Composer • travelling seat')[:,:3])
    t=np.arange(len(xyz))/layout['rate']
    def point(x,y,z):
        return xyz+turn.apply([x,y,z])
    def step(a,b):
        v=np.clip((t-a)/(b-a),0,1)[:,None]
        return v*v*(3.-2.*v)
    music=step(20.675,22.831)-step(35.936,37.89)
    centre=smooth(point(0,-.104,1.297),6.4)*(1.-music)+music*[3.538,2.536,3.061]
    # Seconds, unwrapped azimuth, elevation, radius. Come low alongside
    # the bridge at 7s and 39s. Drop level with the second salute, then
    # rise over the passing delivery cart before framing the organ duet.
    marks=np.array([
      [0,84,32,5.114],[0.837,79,44,5.115],[1.47,53,60,5.16],
      [2.03,15,56,5.141],[2.716,-3,42,4.918],[3.413,-20,33,4.86],
      [4.117,-41,37,4.932],[5.126,-45,63,5.12],[6.351,-51,23,4.81],
      [7.135,-54,16,4.746],[8.01,-49,20,4.85],[9.14,-20,40,4.951],
      [10.338,-6,47,5.014],[11.16,6,49,5.053],[11.745,28,41,5.045],
      [12.61,72,32,4.81],[13.551,121,30,4.89],[14.39,120,37,4.941],
      [15.158,107,29,4.891],[16.295,114,15.18,4.656],[16.827,122,7.34,4.392],
      [17.047,123.6,9.09,4.411],[17.638,124.7,33.26,4.887],[18.52,126,31.7,5.04],
      [19.382,143,53,4.996],[20.39,201,62,4.93],[21.407,276,45,5.22],
      [22.414,326,34,6.342],[23.612,345.5,32.8,6.312],[24.66,353,30.5,6.023],
      # Keep the lens east of the balloon flight lane during the solo.
      [26.54,366,23,5.8],[28.88,367,21,5.752],[31.073,332,21.7,5.834],
      [32.046,319,23.45,5.933],[33.67,329,29,5.961],[35.503,346,34.7,6.389],[36.248,345.5,34.2,6.438],
      [37.951,309,24,4.978],[39.017,305,15,4.79],[39.713,292,23,4.875],
      [40.26,259,38,5.004],[40.886,234,39,5.142],[41.776,232,30,5.23],
      [42.309,222,57,5.126],[42.97,173,77.5,5.032],[43.53,127,70,4.921],
      [44.022,108,48,4.941],[44.518,119,34,4.939],[45.799,122,24,4.91],
      [46.786,95,25,4.938],[47.52,86,29,5.023],[48,84,32,5.114],
    ])
    pan,tilt,arm=CubicSpline(marks[:,0],marks[:,1:],bc_type='periodic')(t).T
    a,b=np.deg2rad([pan,tilt])
    f=np.column_stack((np.sin(a)*np.cos(b),-np.cos(a)*np.cos(b),np.sin(b)))
    side=unit(np.cross([0,0,1.],f))
    up=np.cross(f,side)
    # Balance headroom against the projected feet, trunk and baton.
    # Ease the correction across the stride to keep the lens steady.
    points=np.stack([point(s*.337,y,.025) for s in [-1,1] for y in [-.432,.614]]+
        [point(s*.382,y,z) for s in [-1,1] for y,z in [(-.98,.751),(-.14,1.448)]]+
        [point(0,-1.282,.473),point(0,.859,.74),seat+[0,0,1.142]]+
        [seat+[s*.467,0,1.398] for s in [-1,1]],axis=1)-centre[:,None]
    depth=arm[:,None]-np.sum(points*f[:,None],axis=-1)
    def balance(axis,limit):
        slope=np.sum(points*axis[:,None],axis=-1)/depth
        return np.clip((slope.min(1)+slope.max(1))*.5*arm,-limit,limit)[:,None]
    centre+=smooth(up*balance(up,.395)+.76*side*balance(side,.219),14)
    # Clear the front hoof as the lens comes level with the salute.
    centre-=.129*up*(step(15.761,16.582)-step(17.113,17.645))
    dolly=f*arm[:,None]
    risk=block(centre,dolly[:,None]).ravel()
    print('FrankenPHP line of sight',np.sum(risk>=37),'obscured,',np.sum(risk>0),'grazes',flush=True)
    if np.any(risk>=37):raise ValueError('FrankenPHP camera obstruction at '+str(t[risk>=37][:12]))
    q=Rotation.from_matrix(np.stack([side,up,f],axis=2)).as_quat()
    poses=np.column_stack((centre+dolly,q,np.full(len(f),40.8),arm))
    poses=np.round(np.vstack([poses,poses[0]]),7).tolist()
    (OUT/'march-camera.json').write_text(json.dumps(poses,separators=(',',':')))

if __name__=='__main__':
    tree,geometry=survey()
    import sys
    if '--march' in sys.argv:
        follow_march()
        sys.exit(0)
    follow_duo()
    if '--duo' in sys.argv:sys.exit(0)
    follow_march()
    cars,flying=arrivals()
    for i,(name,r,h) in enumerate([('ollama',3.958,1.114),('rabbitmq',4.345,.915),('elephpant',5.317,1.117)]):
        poses=shot(i,name,r,h)
        (OUT/(name+'-camera.json')).write_text(json.dumps(poses,separators=(',',':')))
