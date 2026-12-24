"""Print the two riders from the animated village, with transparent film.

The town file is opened in a disposable background process. The output Scene
contains only the courier, studio lights and one camera. Translation along
the road and the four offsets at the bridge joints belong to the village.
Everything else is the same set of keyed Blender actions and shape keys.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from math import sin,cos,radians
import bpy as b
from mathutils import Vector
import sys

sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import HOME,CACHE
from portable import export

PRINT=(65.5,7,41.03333,2.558)
LABEL='GitHub and Ollama'

def spotlight(scene,name,xyz,power,size,rgb):
    light=b.data.lights.new(name,type='AREA')
    light.shape='DISK'
    light.energy=power
    light.size=size
    light.color=rgb
    ob=b.data.objects.new(name,light)
    scene.collection.objects.link(ob)
    ob.location=xyz
    ob.rotation_euler=(Vector((0,0,1.08))-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob

def plate(src):
    carrier=src.objects['Express • Ollama']
    s=b.data.scenes.new(LABEL)
    s['Edition']='town'
    s['Take']='saddle'
    s['Studio notes']='Animated in place. Move Express • Ollama to place both characters. Select Mona • tail to edit the curl and turn.'
    s.render.fps=src.render.fps
    s.frame_start=src.frame_start
    s.frame_end=src.frame_end
    s.use_preview_range=False
    actors=b.data.collections.new('Saddle mail')
    s.collection.children.link(actors)
    pieces=[carrier,*carrier.children_recursive]
    for obj in pieces:
        actors.objects.link(obj)
        if obj==carrier or obj.get('Channel')=='Ollama • footing':
            obj.animation_data_clear()
            obj.location=(0,0,0)
            obj.rotation_quaternion=(1,0,0,0)
            obj.scale=(1,1,1)
    carrier.parent=None
    carrier.matrix_parent_inverse.identity()
    b.context.window.scene=s
    for t,name in [(2.76,'Climbing the bridge'),(3.96,'Wave'),(11.68,'The tea room'),
                   (18.55,'Salut!'),(23.61,'Wink'),(41.03333,'The sunny side')]:
        s.timeline_markers.new(name,frame=1+round(s.render.fps*t))
    world=b.data.worlds.new('Daylight')
    world.color=(.405,.452,.522)
    s.world=world
    spotlight(s,'Honey key',(1.42,-3.2,4.85),276,3.4,(1.,.929,.872))
    spotlight(s,'Window fill',(3.5,1.32,2.6),116,3.3,(.818,.882,1.))
    spotlight(s,'Silk rim',(-2.5,1.18,3.2),321,2.7,(.926,.949,1.))
    spotlight(s,'Warm bounce',(1.73,-.3,-1.48),31,2.5,(1.,.847,.648))
    cam=b.data.cameras.new('Portrait lens')
    cam.type='ORTHO'
    ob=b.data.objects.new('The travelling pair',cam)
    s.collection.objects.link(ob)
    s.camera=ob
    s.render.engine='CYCLES'
    s.render.resolution_percentage=100
    s.render.film_transparent=True
    s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.color_depth='8'
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.view_settings.look='None'
    s.view_settings.exposure=-.41
    s.cycles.use_denoising=True
    return s

def point(scene,yaw,tilt,t,width):
    s=scene
    a=radians(yaw)
    h=radians(tilt)
    aim=Vector((.053,.028,1.068))
    cam=scene.camera
    cam.data.ortho_scale=width
    cam.location=aim+7.8*Vector((sin(a)*cos(h),-cos(a)*cos(h),sin(h)))
    cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
    s.frame_set(1+round(t*s.render.fps))
    b.context.view_layer.update()

def accelerator(s):
    prefs=b.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA','HIP','METAL','ONEAPI'):
        try:
            prefs.compute_device_type=backend
            prefs.refresh_devices()
            if not any(dev.type==backend for dev in prefs.devices):
                continue
            for dev in prefs.devices:dev.use=dev.type==backend
            s.cycles.device='GPU'
            return
        except (TypeError,RuntimeError,ValueError):continue
    s.cycles.device='CPU'

def render(s,path):
    s.render.filepath=str(path)
    b.ops.render.render(write_still=True,scene=s.name)
    image=b.data.images.load(str(path),check_existing=False)
    try:
        import numpy as np
        w,h=image.size
        pixels=np.empty(w*h*4,'f')
        image.pixels.foreach_get(pixels)
        alpha=pixels.reshape(h,w,4)[:,:,3]
        rows,cols=np.nonzero(alpha>.1)
        margins=(int(cols.min()),int(w-1-cols.max()),int(h-1-rows.max()),int(rows.min()))
        print(path.name,'margins l/r/t/b',margins,'of',w,flush=True)
        if w==2048:assert min(margins)>26,'One edge is too close'
    finally:
        b.data.images.remove(image)

def native_file(s,label=LABEL,stem='github-ollama',focus=(0,0,1.055)):
    # Extract only the studio dependency graph, then append it to a fresh
    # Layout workspace. A library on its own has no window or active view.
    assert b.app.background
    with TemporaryDirectory(prefix='lantern-saddle-') as scratch:
        library=str(Path(scratch)/'rider.blend')
        b.data.libraries.write(library,{s},fake_user=True)
        b.ops.wm.read_factory_settings(use_empty=True)
        blank=b.context.scene
        with b.data.libraries.load(library,link=False) as (available,chosen):
            assert available.scenes==[label]
            chosen.scenes=[label]
        s=b.data.scenes[label]
        window=b.context.window
        window.scene=s
        b.data.scenes.remove(blank)
        b.context.view_layer.update()
        for area in window.screen.areas:
            if area.type!='VIEW_3D':continue
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.color_type='VERTEX'
            space.shading.light='STUDIO'
            space.clip_start=.01
            space.region_3d.view_distance=3.15
            space.region_3d.view_location=Vector(focus)
            space.region_3d.view_rotation=s.camera.matrix_world.to_quaternion()
            space.region_3d.view_perspective='CAMERA'
            space.region_3d.view_camera_zoom=13
            space.camera=s.camera
        if label==LABEL:point(s,*PRINT)
        # Save the portable, CPU-compatible configuration before choosing
        # a GPU for this machine's one still.
        b.context.preferences.filepaths.save_version=0
        b.ops.wm.save_as_mainfile(filepath=str(HOME/(stem+'.blend')),compress=True)
        return s

def main(args):
    assert b.app.background and b.data.filepath
    src=b.context.scene
    assert src.name=='Lantern Post'
    s=plate(src)
    if args and args[0]=='proof':
        s.render.resolution_x=s.render.resolution_y=512
        s.cycles.samples=16
        accelerator(s)
        for index,view in enumerate(args[2:]):
            point(s,*[float(k) for k in view.split(',')])
            render(s,CACHE/(args[1]+str(index)+'.png'))
        return
    s.render.resolution_x=s.render.resolution_y=2048
    s.cycles.samples=96
    point(s,*PRINT)
    export(s)
    point(s,*PRINT)
    s.render.filepath='//github-ollama.png'
    s=native_file(s)
    accelerator(s)
    render(s,HOME/'github-ollama.png')

if __name__=='__main__':
    main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
