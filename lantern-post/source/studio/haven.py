"""Digital Haven. Rebuild the editable harbor and bake its matching GLB.

blender -b --factory-startup --python-exit-code 1 -P source/studio/haven.py
blender -b digital-haven.blend --python-exit-code 1 -P source/studio/haven.py -- export
"""
from pathlib import Path
import sys
import bpy as b

HERE=Path(__file__).resolve().parent
HOME=HERE.parents[1]
sys.path.insert(0,str(HERE))
import haven_craft as craft
from haven_craft import *
from haven_gate import lock
import haven_city as city


def studio(s):
    from haven_materials import native
    native()
    s.render.engine='CYCLES'
    s.cycles.samples=48
    s.cycles.use_denoising=True
    s.cycles.max_bounces=5
    s.render.resolution_x=1440
    s.render.resolution_y=1440
    s.render.resolution_percentage=100
    s.render.fps=FPS
    s.frame_start=1
    s.frame_end=STEPS
    s.render.film_transparent=False
    s.world=b.data.worlds.new('Harbor glow')
    s.world.color=(.056,.053,.146)
    lamp=b.data.lights.new('Blue hour','SUN')
    lamp.energy=2.286
    obj=b.data.objects.new(lamp.name,lamp)
    obj.rotation_euler=(.48,-.6,-1.09)
    s.collection.objects.link(obj)
    for x,y,z,area,c,power in [(-4,0,6,5,(.35,.62,1.),874),(1.2,13,6.,4,(.33,.79,1.),889.),
                               (-8.,22.,10.,7.,(1.,.37,.4),1248)]:
        lamp=b.data.lights.new('Glow','AREA')
        lamp.energy=power
        lamp.color=c
        lamp.shape='DISK'
        lamp.size=area
        obj=b.data.objects.new(lamp.name,lamp)
        obj.location=(x,y,z)
        s.collection.objects.link(obj)
    for i,(x,y,z,focal,aim) in enumerate([(0,-8.3,2.8,52,(0,0,2.184)),(-1.7,.3,1.876,34,(.9,11.3,2.85)),
                                          (6.31,4.812,4.33,37,(.51,14.,2.357))]):
        camera=b.data.cameras.new(['Lock','Lantern gardens','Exchange'][i])
        camera.lens=focal
        camera.clip_end=300
        obj=b.data.objects.new(camera.name,camera)
        s.collection.objects.link(obj)
        obj.location=(x,y,z)
        obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
        if not i:s.camera=obj
    s.view_settings.view_transform='Standard'
    for beat,title in [(0,'First light'),(4.9,'Amber'),(5.467,'Beryl'),(20.4,'Crossing the stream'),
                       (32.1,'Last leap'),(38.8,'Unloading'),(41.1,'First receipt'),(42.5,'Dock clear')]:
        s.timeline_markers.new(title,frame=1+round(beat*FPS))
    s.frame_set(1)
    for layer in s.view_layers:layer.update()
    for screen in b.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.clip_end=300
                space.overlay.show_overlays=False
                space.shading.light='STUDIO'
                space.shading.color_type='MATERIAL'
                space.region_3d.view_perspective='CAMERA'


def build():
    b.ops.wm.read_factory_settings(use_empty=True)
    s=b.context.scene
    s.name='Digital Haven'
    s['Loop in seconds']=DURATION
    s['Direction']='Look along +Y, Z is up. The transparent threshold is Y = 0.'
    s['Viewer']='The paired off-axis cameras, shader optics and live crossing are in web/haven.js.'
    lock()
    city.firmament()
    city.islands()
    city.outer_quays()
    city.exchange()
    city.gardens()
    city.span(-1);city.span(1)
    from haven_delivery import launchers
    launchers()
    from haven_koi import jump
    jump(0);jump(1)
    studio(s)
    b.context.preferences.filepaths.save_version=0
    b.ops.wm.save_as_mainfile(filepath=str(HOME/'digital-haven.blend'),compress=True)
    return s


def main(args):
    import haven_export
    if 'still' in args:
        s=b.context.scene
        assert s.name=='Digital Haven'
        s.frame_set(1+round(21.2*FPS))
        s.render.filepath=str(HOME/'digital-haven.png')
        b.ops.render.render(write_still=True)
        return
    if 'export' in args:
        s=b.context.scene
        assert s.name=='Digital Haven'
    else:s=build()
    haven_export.standalone(s)


if __name__=='__main__':
    assert b.app.background
    main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
