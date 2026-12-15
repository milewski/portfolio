"""Turn the blocking into sparse Blender Actions.
Editable monotone handles at eye closures and foot plants prevent overshoot.
The exporter reads the resulting Blender F-curves, including further artist edits.
"""
from pathlib import Path
import numpy as np
import json,sys,math
import bpy as b
from mathutils import Vector

HOME=Path(__file__).resolve().parents[2]
CACHE=HOME/'studies'
PROPS=(('location',(0,1,2)),('rotation_quaternion',(6,3,4,5)),('scale',(7,8,9)))

def take(ob,label,role='OBJECT'):
    act=b.data.actions.new(ob.name+' · '+label)
    slot=act.slots.new(id_type=role,name=ob.name)
    anim=ob.animation_data_create()
    anim.action=act;anim.action_slot=slot
    bag=act.layers.new(label).strips.new(type='KEYFRAME').channelbag(slot,ensure=True)
    return bag

def handles(v):
    d=np.diff(v,axis=0)
    tangents=np.zeros_like(v)
    # Use one-sided tangents on the two ends of a take. At interior extrema
    # a flat tangent keeps a shut eyelid from becoming a negative scale.
    tangents[0]=d[0];tangents[-1]=d[-1]
    a,b1=d[:-1],d[1:]
    tangents[1:-1]=np.where(a*b1>0,np.sign(a)*np.minimum(np.abs(a+b1)*.5,2.37*np.minimum(abs(a),abs(b1))),0.)
    return tangents

def simplify(v,eps):
    """Coalesce an interval only when the whole original take stays within tolerance."""
    count,channels=v.shape
    m=handles(v)
    saved=np.ones_like(v,dtype='?')
    step=2
    while step<count and step<=2048:
        n=(count-1)//step
        span=n*step
        a=v[:span:step,None,:];d=v[step:span+1:step,None,:]
        p=m[:span:step,None,:]*step;q=m[step:span+1:step,None,:]*step
        t=np.arange(1,step,dtype='f')[None,:,None]/step
        est=a+t*(p+t*((d-a)*3-2*p-q+t*((a-d)*2+p+q)))
        fit=saved[:span].reshape(n,step,channels)[:,1:]
        error=(v[:span].reshape(n,step,channels)[:,1:]-est)
        good=np.max(abs(error),axis=1)<=eps
        fit&=~good[:,None,:]
        step*=2
    return m,saved

def curves(bag,descriptions,values,eps):
    if not len(descriptions):return
    slope,selected=simplify(values,eps)
    for n,(path,idx) in enumerate(descriptions):
        take_idx=np.flatnonzero(selected[:,n])
        x=take_idx.astype('f')+1
        y=values[take_idx,n]
        speed=slope[take_idx,n]
        left=(x-np.r_[x[0]-1,x[:-1]])/3
        right=(np.r_[x[1:],x[-1]+1]-x)/3
        curve=bag.fcurves.new(data_path=path,index=idx)
        points=curve.keyframe_points
        size=len(x);points.add(size)
        points.foreach_set('co',np.column_stack((x,y)).astype('f').ravel())
        zeros=np.zeros(size,'i4')
        points.foreach_set('interpolation',zeros+2)
        points.foreach_set('handle_left_type',zeros);points.foreach_set('handle_right_type',zeros)
        points.foreach_set('handle_left',np.column_stack((x-left,y-left*speed)).astype('f').ravel())
        points.foreach_set('handle_right',np.column_stack((x+right,y+right*speed)).astype('f').ravel())
        curve.update()

def action(o,values,channels,title,eps=.000061):
    items=[(prop,j,k) for prop,nums in PROPS for j,k in enumerate(nums) if k in channels]
    if not items:return
    curves(take(o,title),[(path,i) for path,i,k in items],values[:,[k for _,_,k in items]],eps)

def channels(ob,row):
    ob.rotation_mode='QUATERNION'
    ob.location=row[:3];ob.rotation_quaternion=[row[6],*row[3:6]];ob.scale=row[7:10]

def load(folder):
    return json.loads((folder/'poses.json').read_text()),(folder/'poses.dat').read_bytes()

def bind(folder,title,scene,bones,skinned):
    layout,src=load(folder)
    count=layout['frames'];rate=layout['rate']
    scene.render.fps=rate;scene.frame_start=1;scene.frame_end=count-1
    scene['Timeline']=f'{(count-1)/rate:g} seconds at {rate} fps'
    for row in layout['defaults']:
        idx=row['id'];pose=row['pose'];o=bones[idx]
        o['Rest pose']=pose
        channels(o,pose)
    for tr in layout['tracks']:
        idx=tr['id'];o=bones[idx]
        if 'weights' in tr:
            n=tr['weights']
            v=np.frombuffer(src,'<f4',count*n,tr['offset']).reshape(count,n)
            keys=skinned[idx].data.shape_keys
            fc=[(key.path_from_id('value'),0) for key in list(keys.key_blocks)[1:]]
            assert len(fc)==v.shape[1]
            curves(take(keys,title+' · Shapes','KEY'),fc,v,.000046)
        else:
            v=np.frombuffer(src,'<f4',count*10,tr['offset']).reshape(count,10)
            action(o,v,tr['keys'],title)
    print(title,len(layout['tracks']),'action groups',count,'poses',flush=True)

def key(t):return 1+int(round(b.context.scene.render.fps*t))

def marks(s,events):
    for t,n in events:s.timeline_markers.new(n,frame=key(t))

def score(s,stem):
    seq=s.sequence_editor_create()
    track=seq.strips.new_sound(s.name+' · Stereo',str(CACHE/(stem+'-score.wav')),1,1)
    track.sound.pack()
    s.sync_mode='AUDIO_SYNC'

def camera(label,location,aim,fov,depth=0):
    s=b.context.scene
    d=b.data.cameras.new(label)
    o=b.data.objects.new(label,d);s.camera.users_collection[0].objects.link(o)
    o.location=location
    o.rotation_euler=(Vector(aim)-Vector(location)).to_track_quat('-Z','Y').to_euler()
    d.clip_start=.02;d.clip_end=300
    d.sensor_fit='HORIZONTAL';d.angle=math.radians(fov)
    if depth:
        d.dof.use_dof=True;d.dof.focus_distance=(Vector(location)-Vector(aim)).length;d.dof.aperture_fstop=depth
    return o

def track_camera(cam,path):
    """Camera space is right-handed with -Z forward in both applications."""
    shots=np.asarray(json.loads(path.read_text()),dtype='f')
    cam.data.lens_unit='MILLIMETERS'
    cam.data.sensor_fit='HORIZONTAL'
    cam.data.sensor_width=36.
    cam.rotation_mode='QUATERNION'
    rotations=shots[:,[6,3,4,5]].copy()
    for i in range(1,len(shots)):
        if rotations[i-1]@rotations[i]<0:rotations[i]*=-1
    curves(take(cam,'Tracking'),[('location',i) for i in range(3)]+[('rotation_quaternion',i) for i in range(4)],
           np.column_stack((shots[:,:3],rotations)),.00002)
    lens=18*(9/16)/np.tan(np.deg2rad(shots[:,7])*.5)
    curves(take(cam.data,'Focus','CAMERA'),[('lens',0),('dof.focus_distance',0)],np.column_stack((lens,shots[:,8])),.000041)
    cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=1.24

def studio(s):
    def shot(label,d,yaw,el,z,fov,xy=(0,0),blur=0):
        a,h=math.radians(yaw),math.radians(el)
        x,y=xy
        return camera(label,(x+math.sin(a)*math.cos(h)*d,y-math.cos(a)*math.cos(h)*d,z+math.sin(h)*d),(x,y,z),fov,blur)
    def banner(vertical):
        return math.degrees(2*math.atan(math.tan(math.radians(vertical)*.5)*(2164/727)))
    s.camera=shot('Quay postcard',33.5,-1.07,15.896,3.77,banner(30.819),(0,.369))
    shot('Close crop',33.5,.247,16.836,2.872,banner(26.53),(0,.369))
    shot('Moby and Traefik',6.35,12.23,11.531,1.53,57.7,(-6.95,-7.691),1.67)
    shot('Lost cargo',4.82,3,63,-.75,60,(1.62,-5.921),0)
    shot('The Moonlander',1.852,186.,89.8,1.898,49.75,(-10.15,-4.166),2.44)
    shot('The red bridge',7.7,-7.,17.47,3.208,64.9,(0,1.39),1.04)
    shot('The Raspberry Pi gramophone',4.472,10.54,23.61,2.964,66.3,(8.162,-3.39),1.44)
    shot('Hardware test bench',4.58,-61,19,2.193,banner(34),(-12.745,-5.286),2.32)
    shot('Keychron K8-J3',1.528,-91.35,8.5,1.419,banner(34),(-13.012,-5.286),2.36)
    shot('Vertical Astral',1.583,-82,14,2.113,banner(34),(-12.869,-5.193),2.1)
    shot('Crosshair and Ryzen',1.822,-84,8,2.792,banner(34),(-12.797,-5.074),2.1)
    shot('Front intakes',3.067,-26.3,11.8,2.562,banner(34),(-12.774,-5.527),1.98)
    shot('Unsloth and the LG',4.342,79.8,19.65,2.386,65,(-10.77,-4.183),1.6)
    shot('Ferris at work',2.769,10,22,2.237,65,(-8.008,-3.85),1.6)
    shot('The packing line',10.87,6,21,1.577,56.7,(-8.627,-6.029),1.42)
    # Record both follow films from the moving lenses. Include the cameras
    # in the first blocking reel while their scores are still being made.
    for i,name in enumerate(['Ollama','RabbitMQ','elePHPant','Duo','March']):
        path=CACHE/(name.lower()+'-camera.json')
        if path.exists():
            label={'Duo':'Fly with Duo','March':'Composer and FrankenPHP'}.get(name,'Walk with '+name)
            cam=camera(label,(0,-7,2),(0,0,2),64,1.82)
            track_camera(cam,path)
            cam['Dolly']=i
            cam['Format']='16:9 at 60 fps'
            if name=='Duo':cam['Film']='Air Mail'
            if name=='March':cam['Film']='The Brass Parade'
    if 'blocking' not in sys.argv and ('review' not in sys.argv or (CACHE/'town-camera.json').exists()):
        for kind,label in [('town','Six boxes before dark'),('drone','First flight'),('concert','A little lift')]:
            cam=camera(label,(0,-26,9),(0,0,0),57,1.24)
            track_camera(cam,CACHE/(kind+'-camera.json'))
            cam['Format']='16:9 at 60 fps'
        score(s,'town')
        alt=s.sequence_editor.strips.new_sound('First flight · Stereo',str(CACHE/'drone-score.wav'),2,1)
        alt.sound.pack();alt.mute=True
        concert=s.sequence_editor.strips.new_sound('A little lift · Stereo',str(CACHE/'concert-score.wav'),3,key(20))
        concert.sound.pack();concert.mute=True
        duo=s.sequence_editor.strips.new_sound('Air Mail · Stereo',str(CACHE/'duo-score.wav'),4,1)
        duo.sound.pack();duo.mute=True
        parade=s.sequence_editor.strips.new_sound('The Brass Parade · Stereo',str(CACHE/'march-score.wav'),5,1)
        parade.sound.pack();parade.mute=True
        s['Camera sound']='Films are 16:9. Use one sound channel. 1 Six boxes, 2 First flight, 3 A little lift (frames 1201 to 2400), 4 Air Mail (Fly with Duo), 5 The Brass Parade (Composer and FrankenPHP).'
    marks(s,[(0,'Empty at the quay'),(2.53,'Typing'),(3.193,'First crate'),(4.27,'Ferris'),(5,'Banner'),(5.167,'Duo • wings out'),(6.75,'FrankenPHP • trumpet'),
        (5.651,'Printer pickup'),(6.47,'Moonlander'),(8.11,'Ready for departure'),(12.793,'Third drop'),
        (16.49,'Lift board'),(18.596,'Bridge'),(22.194,'Maestro to the organ'),(23.878,'Latch'),(24.112,'Handoff'),(24.185,'Tailwind'),(26.607,'Seat the ESP32'),
        (27.202,'Six on board'),(28.81,'Push off'),(29.078,'PHP portrait'),(30.817,'Skim'),(31.139,'Duo • skim the water'),(31.414,'Launch'),(35.285,'Touch down'),(36.77,'Final bow'),(40.184,'Open hangar'),(44.971,'Land')])
    s.frame_set(key(5.108))

def establish():
    s=b.context.scene;kind=s['Edition']
    assert b.app.background and kind in ('town','mite') and b.data.filepath
    pivots={o['Part']:o for o in s.objects if 'Part' in o}
    keys={o.parent['Part']:o for o in s.objects if o.type=='MESH' and o.data.shape_keys}
    layout=json.loads(b.data.texts[s['Layout']].as_string())
    s['Technology index']=json.dumps(layout['techs'],ensure_ascii=False)
    if kind=='town':
        bind(CACHE,'The mail run',s,pivots,keys)
        studio(s)
        sys.path.insert(0,str(Path(__file__).resolve().parent))
        from window import dusk
        dusk(s)
        if 'final' in sys.argv:
            from cards import insert
            insert(s,'town')
            from watch import bind as install_watch
            install_watch(s)
        stem='lantern-post'
    else:
        bind(CACHE/'mite','Tear through',s,pivots,keys)
        s.camera.name='Paper window';s.camera.data.ortho_scale=13.28
        marks(s,[(0,'At the window'),(2.611,'Peep'),(3.55,'First claw'),(4.123,'Second claw'),
            (4.971,'Pull up'),(5.87,'Pull down'),(6.42,'Roar'),(9.4,'Left'),(10.72,'Right'),
            (11.49,'Second roar'),(12.874,'Letter'),(14.56,'Impact'),(16.48,'Slip'),(18.63,'Patch')])
        score(s,'cve')
        s.frame_set(key(6.75));stem='paper-mite'
    s['Notes']='Each named pivot has its own Action. Edit the children to change the model. Play from frame 1.'
    if 'review' in sys.argv:dest=CACHE/'studio'/(kind+'.motion.blend')
    else:dest=HOME/(stem+'.blend')
    b.context.preferences.filepaths.save_version=0
    b.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
if __name__=='__main__':establish()
