"""A little lift. A transparent portrait, editable Blender take and glTF.

Open the saved town in a private background process. Borrow the real cage
surfaces and actions, close the breeze into a loop in moving coordinates,
then solve the keeper and each cord after shifting the camera to the stage.
No raster artwork, scene backdrop or keyframe from the rider is required.
"""
from pathlib import Path
import bpy as b
import sys,subprocess
from math import pi,cos,sin,radians,tau
from mathutils import Quaternion,Vector,Euler
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent))
from saddle_print import native_file,spotlight,accelerator,render
from motion import action,channels,HOME,CACHE
from portable import export
from reel import evaluate

NAME='php-balloons'
LABEL='A little lift'
ROOT='Express • elePHPant'
RIDER='Composer • travelling seat'
FAN='Festival • balloon fan'
FOLDER=CACHE/'balloon-proofs'/'flight'
FPS=60
LENGTH=288
PRINT=0
LOOK=(.015,-.157,1.618)
VIEW=(-1.95,4.8,4.393)

def loop(ob,frames):
    original,_=evaluate(ob,None,frames)
    # A real-time slice of the canal flight. Use a long quintic dissolve
    # between two airborne sections, avoiding a time reversal or a hold.
    sec=(np.arange(LENGTH+1)/FPS+2.045)%(LENGTH/FPS)
    at=np.where(sec<.596,sec+4.8,sec)
    k=np.clip((at-4.204)/1.192,0.,1.)[:,None]
    blend=k*k*k*(10.-15.*k+6*k*k)
    def sample(t):
        f=FPS*t
        idx=np.floor(f).astype('i')
        alpha=(f-idx)[:,None]
        return original[idx]*(1-alpha)+original[idx+1]*alpha
    first=sample(27.03+at)
    second=sample(27.03+np.maximum(0,at-3.995)-.805)
    second[:,3:7]*=np.where((first[:,3:7]*second[:,3:7]).sum(1)<0,-1.,1.)[:,None]
    v=first*(1-blend)+second*blend
    v[:,3:7]/=np.linalg.norm(v[:,3:7],axis=1)[:,None]
    return v

def orientation(row):
    return Quaternion((row[6],*row[3:6])).normalized()

def put(row,q):
    row[3:7]=(q.x,q.y,q.z,q.w)

def close_links(poses):
    up=Vector((0,0,1))
    for i in range(LENGTH+1):
        a=tau*i/LENGTH
        row=lambda n:poses[n][i]
        root=row(ROOT)
        rot=orientation(root).to_euler('ZYX')
        rot.z=-.997+.228*(rot.z+1.03)+.036*sin(a)
        rot.x+=.052*sin(2*a)
        q=rot.to_quaternion()
        put(root,q)
        root[:3]=Vector((.036*sin(a),-.048*sin(2*a),.739+.12*sin(2*a)-.064*cos(3*a)))-q@Vector((0,0,.714))
        mount=row('elePHPant • mount')
        grip=row('PHP • grip')
        m=q@orientation(mount)
        put(grip,m.inverted())
        # The tuft and the ring are in different collections. Align them
        # in world coordinates even through the blended part of the take.
        row(FAN)[:3]=Vector(root[:3])+q@Vector(mount[:3])+m@Vector(grip[:3])+Vector((0,-.021,.096))
        for j,mark in enumerate(('Laravel','Laravel Horizon','Filament','Laravel Telescope','Laravel Pulse')):
            knot=Vector(row('Balloon • '+mark)[:3])
            cord=row('Balloon • line '+str(j+1))
            delta=knot-Vector(cord[:3])
            cord[9]=delta.length
            put(cord,up.rotation_difference(delta.normalized()))
    for label,v in poses.items():
        if np.max(abs(v[0]-v[-1]))>.00002:raise ValueError('Open seam '+label)
        v[-1]=v[0]

def pose(scene,pieces):
    pivots=[ob for ob in pieces if 'Part' in ob]
    data={ob:loop(ob,scene.frame_end+1) for ob in pivots}
    poses={o.get('Channel',o.name):values for o,values in data.items()}
    close_links(poses)
    for ob,v in data.items():
        ob.animation_data_clear()
        channels(ob,v[0])
        active=np.flatnonzero(np.ptp(v,axis=0)>.000001)
        action(ob,v,active,LABEL,eps=.000021)

def plate(src):
    carrier=src.objects[ROOT]
    fan=src.objects[FAN]
    rider=src.objects[RIDER]
    s=b.data.scenes.new(LABEL)
    s['Edition']='town'
    s['Take']='tailwind'
    s['Studio notes']='4.8 second cycle. The closure key is frame 289. Render frames 1 to 288. Move both blue and red collections together.'
    s.render.fps=FPS;s.frame_start=1;s.frame_end=LENGTH
    s.use_preview_range=False
    omit={rider,*rider.children_recursive}
    pieces=[]
    for ob,name,colour in [(carrier,'01   PHP and the Nova ball','COLOR_05'),(fan,'02   Printed silk and rigging','COLOR_01')]:
        col=b.data.collections.new(name)
        col.color_tag=colour;s.collection.children.link(col)
        for obj in [ob,*ob.children_recursive]:
            if obj in omit:continue
            col.objects.link(obj);pieces.append(obj)
        ob.parent=None
        ob.matrix_parent_inverse.identity()
    b.context.window.scene=s
    pose(src,pieces)
    for time,title in [(0,'A little lift'),(.306,'Blink'),(1.737,'The dip'),(2.097,'Updraught'),(3.356,'Full sail')]:
        s.timeline_markers.new(title,frame=1+round(FPS*time))
    s.world=b.data.worlds.new('Light through paper')
    s.world.color=(.491,.53,.64)
    for name,xyz,power,size,rgb in [
        ('Skylight',(-2.96,-4.48,6.48),464,2.74,(1.,.924,.883)),
        ('East silk',(4.21,-1.989,3.918),244,3.48,(.797,.872,1.)),
        ('Stern light',(-2.932,1.983,4.69),405,2.15,(.893,.913,1.)),
        ('Coral bounce',(-.184,-2.861,-1.64),76,3.885,(1.,.773,.58))]:
        light=spotlight(s,name,xyz,power,size,rgb)
        light.rotation_euler=(Vector(LOOK)-light.location).to_track_quat('-Z','Y').to_euler()
    cam=b.data.cameras.new('Vertical lens')
    cam.type='ORTHO';cam.sensor_fit='VERTICAL'
    s.camera=ob=b.data.objects.new('Above the mill race',cam)
    s.collection.objects.link(ob)
    s.render.engine='CYCLES'
    s.render.resolution_percentage=100
    s.render.film_transparent=True
    s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.color_depth='8'
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.view_settings.look='None';s.view_settings.exposure=-.138
    s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True
    s.cycles.adaptive_threshold=.019
    return s

def view(s,w,h,yaw,tilt,field,focus=LOOK):
    s.render.resolution_x=w;s.render.resolution_y=h
    a,d=radians(yaw),radians(tilt)
    ob=s.camera;ob.data.ortho_scale=field
    ob.location=Vector(focus)+9.41*Vector((sin(a)*cos(d),-cos(a)*cos(d),sin(d)))
    ob.rotation_euler=(Vector(focus)-ob.location).to_track_quat('-Z','Y').to_euler()
    s.frame_set(PRINT+1)
    b.context.view_layer.update()

def encode():
    # Keep straight alpha through resizing. Neither size has a matte.
    for stem,scale,quality in [(NAME+'-loop','format=bgra',92),
        (NAME,'scale=312:416:flags=lanczos,format=yuva420p',83)]:
        temp=FOLDER/('assemble-'+stem+'.webp')
        subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',str(FOLDER/'lift-%03d.png'),
            '-frames:v',str(LENGTH//2),'-vf',scale,'-c:v','libwebp_anim','-compression_level','5',
            '-quality',str(quality),'-loop','0',str(temp)],check=True)
        dest=HOME/(stem+'.webp');temp.replace(dest)
        print(dest.name,LENGTH//2,'frames',dest.stat().st_size,'bytes',flush=True)

def main(args):
    assert b.app.background and b.context.scene.name=='Lantern Post'
    FOLDER.mkdir(parents=True,exist_ok=True)
    s=plate(b.context.scene)
    if 'proof' in args:
        view(s,414,552,*VIEW);accelerator(s);s.cycles.samples=12
        for frame in [int(n) for n in args if n.isnumeric()]:
            s.frame_set(frame+1)
            render(s,FOLDER/(args[1]+str(frame)+'.png'))
        return
    view(s,1800,2400,*VIEW)
    s.cycles.samples=96
    export(s);s.frame_set(PRINT+1)
    s.render.filepath='//php-balloons.png'
    s=native_file(s,LABEL,NAME,LOOK)
    accelerator(s)
    render(s,HOME/(NAME+'.png'))
    if 'still' in args:return
    view(s,624,832,*VIEW);s.cycles.samples=48
    for frame in range(0,LENGTH,2):
        s.frame_set(frame+1)
        s.render.filepath=str(FOLDER/f'lift-{frame//2:03}.png')
        b.ops.render.render(write_still=True,scene=s.name)
    encode()

if __name__=='__main__':main(sys.argv[sys.argv.index('--')+1:])
