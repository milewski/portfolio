"""Unsloth's desk. Key the three reactions once, then read the saved
actions into the same binary format used by the rest of the village."""
import json,subprocess,sys
from math import sin,cos,radians,tau
from pathlib import Path
import bpy as b
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import bind,CACHE,HOME
from saddle_print import native_file,spotlight,accelerator,render
from portable import export
from reel import stream

FOLDER=CACHE/'story-typing'
LABEL='Unsloth at the Moonlander'

def install():
    src=b.context.scene
    bench=src.objects['Machine room']
    s=b.data.scenes.new(LABEL)
    s['Edition']='town'
    s['Take']='typing'
    s['Direction']='Markers are entry points for the player. Scrub each strip at 60 Hz. The uninterrupted 48 second performance lives in Lantern Post.'
    cast=b.data.collections.new('The split keyboard')
    s.collection.children.link(cast)
    for ob in [bench,*bench.children_recursive]:
        cast.objects.link(ob)
    bench.parent=None
    bench.matrix_parent_inverse.identity()
    bench.location=(0,0,0)
    bench.rotation_mode='QUATERNION'
    bench.rotation_quaternion=(1,0,0,0)
    b.context.window.scene=s
    pivots={o['Part']:o for o in s.objects if 'Part' in o}
    bind(FOLDER,'Interruptions',s,pivots,{})
    script=json.loads((FOLDER/'poses.json').read_text())
    for cue in script['takes']:
        s.timeline_markers.new(cue['name'],frame=1+cue['offset'])
    s.world=b.data.worlds.new('Quay skylight')
    s.world.color=(.405,.452,.522)
    spotlight(s,'Desk lamp',(-2.4,-3.4,4.5),286,3.1,(1.,.92,.814))
    spotlight(s,'Live monitor',(3.1,-1.32,2.74),128,3.6,(.8,.91,1.))
    spotlight(s,'Paper lanterns',(-.1,2.4,3.88),281,2.7,(1.,.78,.55))
    lens=b.data.cameras.new('Workstation lens')
    cam=b.data.objects.new('Near the keys',lens)
    s.collection.objects.link(cam)
    s.camera=cam
    cam.location=(2.812,-5.563,3.175)
    focus=Vector((-.133,0,1.172))
    cam.rotation_euler=(focus-cam.location).to_track_quat('-Z','Y').to_euler()
    lens.lens=54
    s.render.engine='CYCLES'
    s.render.resolution_x=1920
    s.render.resolution_y=1440
    s.render.resolution_percentage=100
    s.render.film_transparent=True
    s.cycles.use_denoising=True
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.view_settings.exposure=-.38
    s.frame_set(57)
    native_file(s,LABEL,'unsloth',focus)

def print_take():
    s=b.context.scene
    assert s['Take']=='typing' and s.render.fps==60
    poses=json.loads((FOLDER/'poses.json').read_text())
    parts={o['Part']:o for o in s.objects if 'Part' in o}
    ids=[a['id'] for a in poses['defaults']]
    assert all(i in parts for i in ids)
    stage=dict(count=len(json.loads((CACHE/'mesh.json').read_text())['nodes']),
               selected=ids,takes=poses['takes'])
    # Re-exporting after hand edits deliberately skips comparison with
    # the initial blocking. Only the initial build requests an audit.
    stream(parts,{},'typing',stage,FOLDER if 'audit' in sys.argv else None)
    export(s)

def studio_camera(s,yaw,tilt,w,x,z):
    a,h=radians(yaw),radians(tilt)
    cam=s.camera
    cam.data.type='ORTHO'
    cam.data.ortho_scale=w
    aim=Vector((x,.045,z))
    cam.location=aim+7.8*Vector((sin(a)*cos(h),-cos(a)*cos(h),sin(h)))
    cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
    b.context.view_layer.update()

def transparent(width,height,samples):
    s=b.context.scene
    assert s['Take']=='typing'
    accelerator(s)
    s.render.use_persistent_data=True
    s.render.resolution_x,s.render.resolution_y=width,height
    s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.color_depth='8'
    s.cycles.samples=samples
    return s

def desk_prints():
    """Independent portraits from the saved actions, on transparent film."""
    s=transparent(2160,1800,96)
    for name,marker,offset,yaw,tilt,w,x,z in [
        ('','Regular shift',63,-15,14,4.3,-.324,1.059),
        ('-puzzled','Come again?',16,3.2,13,4.3,-.378,1.076),
        ('-warning','Off the keys',26,24,13,4.05,-.39,1.034),
        ('-angry','Seriously?!',38,29.5,13.5,4.07,-.305,1.074)]:
        s.frame_set(s.timeline_markers[marker].frame+offset)
        studio_camera(s,yaw,tilt,w,x,z)
        render(s,HOME/('unsloth'+name+'.png'))

def desk_loop(proof):
    """Play a recorded visit through the real pivots of the isolated desk."""
    folder=CACHE/'typing-loop'
    s=transparent(480,400,8) if proof else transparent(960,800,32)
    parts={o['Part']:o for o in s.objects if 'Part' in o}
    for ob in parts.values():ob.animation_data_clear()
    bind(folder,'Hands Off!',s,parts,{})
    frames=s.frame_end
    assert frames%2==0 and s.render.fps==60
    shots=folder/('angles' if proof else 'frames')
    shots.mkdir(parents=True,exist_ok=True)
    for f in ([0,60,82,101,120,135,148,170,200,233,298,370] if proof else range(0,frames,2)):
        s.frame_set(1+f)
        arc=.5-.5*cos(tau*f/frames)
        studio_camera(s,-10+39*arc,17-3*arc,4.4-.16*arc,-.341+.044*arc,1.042+.025*arc)
        render(s,shots/f'keys-{f//2:03}.png')
    if proof:return
    for name,width,quality in [('unsloth',480,86),('unsloth-loop',960,91)]:
        out=folder/(name+'.webp')
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-framerate','30',
                        '-i',str(shots/'keys-%03d.png'),'-frames:v',str(frames//2),
                        '-vf',f'scale={width}:-1:flags=lanczos,format=bgra',
                        '-c:v','libwebp_anim','-compression_level','5',
                        '-quality',str(quality),'-loop','0',str(out)],check=True)
        out.replace(HOME/out.name)

if __name__=='__main__':
    assert b.app.background and b.data.filepath
    if 'loop' in sys.argv:desk_loop('proof' in sys.argv)
    elif 'prints' in sys.argv:desk_prints()
    elif 'export' in sys.argv:print_take()
    else:install()
