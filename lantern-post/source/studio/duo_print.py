"""Cycles proof stage and standalone editable take of Duo.
Use a private copy of the master. The town collection and its cameras are
never included in the exported character.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import bpy as b
import sys,subprocess
from math import sin,cos,radians,tau
from mathutils import Quaternion,Vector,Euler
import numpy as np

HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE),str(HERE.parent),str(HERE.parents[1]/'studies'/'blender-deps')]
from saddle_print import native_file,spotlight,accelerator,render
from motion import HOME,CACHE,channels,action,curves,take
from portable import export
from reel import evaluate

LABEL='Air mail'
STEM='duolingo'
ROOT='Duo • language courier'
FOLDER=CACHE/'duo-proofs'
AIM=(-.059,-.019,-.034)
VIEW=(32,6,2.56)
LENGTH=240
FLIGHT=FOLDER/'flight'

def first_pass():
    b.ops.wm.read_factory_settings(use_empty=True)
    b.context.preferences.filepaths.save_version=0
    import kit,duo
    with TemporaryDirectory(prefix='air-mail-') as tmp:
        kit.BASE=Path(tmp)
        (kit.BASE/'studies').mkdir()
        duo.messenger()
        kit.output()
    s=b.context.scene
    # A held three-quarter key, for inspecting silhouettes and materials.
    for ob in s.objects:
        if 'Part' not in ob:continue
        a=kit.nodes[ob['Part']].get('anim')
        if not a:continue
        ob.rotation_euler=ob.rotation_quaternion.to_euler('XYZ')
        k=a[1]
        d=a[2] if len(a)>2 else 0
        if k=='body':ob.rotation_euler=(.136,-.228,0)
        if k=='wing':ob.rotation_euler=(.075,-.22*d,.149*d-.084)
        if k=='leg':ob.rotation_euler=(.019+d*.866,d*-.09,0)
        if k=='foot':ob.rotation_euler=(.205+.68*d,0,d*.643)
        if k=='beak':ob.rotation_euler=(.543,0,0)
        if k=='squint':ob.scale=(.001,)*3
        ob.rotation_quaternion=ob.rotation_euler.to_quaternion()
    return s

def stage(src):
    carrier=src.objects[ROOT]
    s=b.data.scenes.new(LABEL)
    s['Edition']='town'
    s['Take']='duo'
    s.render.fps=60;s.frame_start=1;s.frame_end=LENGTH
    s.use_preview_range=False
    collection=b.data.collections.new('Air mail • Duolingo')
    s.collection.children.link(collection)
    pieces=[carrier,*carrier.children_recursive]
    for ob in pieces:collection.objects.link(ob)
    carrier.parent=None
    carrier.matrix_parent_inverse.identity()
    b.context.window.scene=s
    s.world=b.data.worlds.new('Pearl sky')
    s.world.color=(.607,.677,.749)
    for name,xyz,power,size,rgb in [
        ('Daylight',(-2.63,-3.77,4.11),235,2.74,(1.,.948,.901)),
        ('North window',(3.716,-1.72,2.552),145,3.48,(.798,.904,1.)),
        ('Sunlit wing',(-2.163,1.956,2.579),228,2.41,(.931,.975,1.)),
        ('Warm paper',(.197,-2.619,-1.987),65,3.392,(1.,.813,.658))]:
        light=spotlight(s,name,xyz,power,size,rgb)
        light.rotation_euler=(Vector(AIM)-light.location).to_track_quat('-Z','Y').to_euler()
    lens=b.data.cameras.new('Square lens')
    lens.type='ORTHO';lens.sensor_fit='HORIZONTAL'
    s.camera=ob=b.data.objects.new('Canal crossing',lens)
    s.collection.objects.link(ob)
    s.render.engine='CYCLES'
    s.render.resolution_percentage=100
    s.render.film_transparent=True
    s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.color_depth='8'
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.view_settings.look='None';s.view_settings.exposure=-.095
    s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True
    s.cycles.adaptive_threshold=.016
    return s,pieces

def view(s,w,yaw,tilt,field,focus=AIM):
    s.render.resolution_x=s.render.resolution_y=w
    a,d=radians(yaw),radians(tilt)
    ob=s.camera;ob.data.ortho_scale=field
    ob.location=Vector(focus)+7.2*Vector((sin(a)*cos(d),-cos(a)*cos(d),sin(d)))
    ob.rotation_euler=(Vector(focus)-ob.location).to_track_quat('-Z','Y').to_euler()
    b.context.view_layer.update()

def loop(ob,keys,frames):
    original,_=evaluate(ob,keys,frames)
    # Join two coasts above the canal. The wrists, feather bends and
    # backpack straps share this same soft cut, including their derivatives.
    i=(np.arange(LENGTH+1)+43)%LENGTH
    a=original[264+i].astype('d')
    b=original[264+i+LENGTH].astype('d')
    u=np.clip(i/24,0.,1.)[:,None]
    w=u**3*(10.-15.*u+6.*u*u)
    b[:,3:7]*=np.where((a[:,3:7]*b[:,3:7]).sum(1)<0,-1.,1.)[:,None]
    v=a*w+b*(1.-w)
    v[:,3:7]/=np.linalg.norm(v[:,3:7],axis=1)[:,None]
    name=ob.get('Channel',ob.name)
    # Keep the stroke from the crossing but put it in a moving frame,
    # looking just past the lens. The owl can be repositioned as a unit.
    for j,row in enumerate(v):
        t=tau*j/LENGTH
        if name==ROOT:
            row[:3]=(.043*sin(t),-.051*sin(2*t),.048*sin(2*t+.12)-.023*cos(3*t))
            q=Euler((0.,0.,.148*sin(t)-.073*sin(2*t)),'ZYX').to_quaternion()
        elif name=='Duo • pitch and bank':
            r=Quaternion((row[6],*row[3:6])).to_euler('ZYX')
            r.z=.43*(r.z-.206)
            r.x=.091+.51*(r.x-.07)+.048*sin(t+.24)
            r.y=.64*r.y-.061+.117*sin(t)
            q=r.to_quaternion()
        else:break
        row[3:7]=q.x,q.y,q.z,q.w
    assert np.abs(v[0]-v[-1]).max()<.00002,ob.name
    v[-1]=v[0]
    return v

def pose(src,s,pieces):
    bend={o.parent:o.data.shape_keys for o in pieces if o.type=='MESH' and o.data.shape_keys}
    assert len(bend)==2
    for ob in pieces:
        if 'Part' not in ob:continue
        keys=bend.get(ob)
        v=loop(ob,keys,src.frame_end+1)
        ob.animation_data_clear()
        channels(ob,v[0])
        action(ob,v,np.flatnonzero(np.ptp(v[:,:10],axis=0)>.000001),LABEL,eps=.000021)
        if keys:
            keys.animation_data_clear()
            fc=[(key.path_from_id('value'),0) for key in list(keys.key_blocks)[1:]]
            curves(take(keys,LABEL+' · Primary feathers','KEY'),fc,v[:,10:],.000024)
    s['Studio notes']='Render 1 to 240. Frame 241 closes the loop. Move Duo • language courier to place the complete owl.'
    for frame,name in [(1,'Greeting'),(31,'Take a stroke'),(97,'Blink'),(134,'Coast'),(218,'Into the light')]:
        s.timeline_markers.new(name,frame=frame)
    s.frame_set(1)

def encode():
    for stem,scale,quality in [(STEM+'-loop','format=bgra',92),
        (STEM,"scale=320:320:flags=lanczos,format=yuva420p,lut=a='if(lte(val,1),0,val)'",85)]:
        temp=FLIGHT/('assemble-'+stem+'.webp')
        subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',str(FLIGHT/'duo-%03d.png'),
            '-frames:v',str(LENGTH//2),'-vf',scale,'-c:v','libwebp_anim','-compression_level','5',
            '-quality',str(quality),'-loop','0',str(temp)],check=True)
        dest=HOME/(stem+'.webp');temp.replace(dest)
        print(dest.name,LENGTH//2,'frames',dest.stat().st_size,'bytes',flush=True)

def main(args):
    assert b.app.background
    FOLDER.mkdir(exist_ok=True)
    if 'draft' in args:
        src=first_pass()
        s,pieces=stage(src)
        accelerator(s);s.cycles.samples=24
        for j,yaw in enumerate([37,0,88,154,-39]):
            view(s,780 if not j else 570,yaw,5,2.43)
            render(s,FOLDER/(args[1]+'-'+str(j)+'.png'))
        return

    src=b.context.scene
    assert src.name=='Lantern Post',src.name
    s,pieces=stage(src)
    pose(src,s,pieces)
    if 'proof' in args:
        view(s,530,*VIEW);accelerator(s);s.cycles.samples=16
        for frame in [int(n) for n in args if n.isnumeric()]:
            s.frame_set(frame+1)
            render(s,FOLDER/(args[1]+'-'+str(frame)+'.png'))
        return
    view(s,2160,*VIEW);s.cycles.samples=96
    export(s);s.frame_set(1)
    s.render.filepath='//duolingo.png'
    s=native_file(s,LABEL,STEM,AIM)
    accelerator(s)
    render(s,HOME/(STEM+'.png'))
    if 'still' in args:return
    FLIGHT.mkdir(parents=True,exist_ok=True)
    view(s,720,*VIEW);s.cycles.samples=48
    for frame in range(0,LENGTH,2):
        s.frame_set(frame+1)
        s.render.filepath=str(FLIGHT/f'duo-{frame//2:03}.png')
        b.ops.render.render(write_still=True,scene=s.name)
    encode()

if __name__=='__main__':main(sys.argv[sys.argv.index('--')+1:])
