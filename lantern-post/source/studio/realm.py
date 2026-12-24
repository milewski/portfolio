"""Digital Haven | City beyond the two tide locks.

The editable file is the master. To publish changes made in Blender:
blender -b digital-realm.blend --python-exit-code 1 -P source/studio/realm.py -- export
To restore this original layout from the studio source:
blender -b --factory-startup --python-exit-code 1 -P source/studio/realm.py
"""
from pathlib import Path
import sys
import bpy as b
import bmesh

HERE=Path(__file__).resolve().parent
HOME=HERE.parents[1]
sys.path.insert(0,str(HERE))
from haven_craft import *
from realm_city import daytime, metropolis, hub, locks, skyway, fauna, marker, quay
from haven_export import panel, write_mesh
from portable import Portable
from reel import evaluate


def preflight(scene):
    """Check the actual export solids, including bevels and capped splines."""
    scene.frame_set(1)
    deps=b.context.evaluated_depsgraph_get()
    objects=faces=quads=0
    faults=[]
    for obj in scene.objects:
        if obj.type not in ('MESH','CURVE'):continue
        evaluated=obj.evaluated_get(deps)
        body=evaluated.to_mesh()
        bm=bmesh.new()
        try:
            bm.from_mesh(body)
            objects+=1
            faces+=len(bm.faces)
            quads+=sum(len(f.verts)==4 for f in bm.faces)
            if body.validate(verbose=False):faults.append((obj.name,'invalid mesh'))
            if bm.calc_volume(signed=True)<=0:faults.append((obj.name,'inverted shell'))
            if any(not e.is_manifold or not e.is_contiguous for e in bm.edges):
                faults.append((obj.name,'open edge or winding'))
            if any(f.calc_area()<1.e-10 for f in bm.faces):
                faults.append((obj.name,'zero-area face'))
            if any(e.calc_length()<1.e-6 for e in bm.edges):
                faults.append((obj.name,'coincident vertices'))
        finally:
            bm.free()
            evaluated.to_mesh_clear()
    assert not faults,(len(faults),faults[:10])
    print('Preflight',objects,'closed solids',quads,'quads of',faces,'faces')


def publish(scene):
    scene.frame_set(1)
    deps=b.context.evaluated_depsgraph_get()
    pack=Portable(scene,'Digital Haven | Cloud district')
    doc=pack.doc
    doc['materials']=[dict(name='Night metal',pbrMetallicRoughness=dict(
        metallicFactor=.22,roughnessFactor=.416),doubleSided=True)]
    def walk(obj,parent):
        index=len(doc['nodes'])
        key=obj['Harbor']
        info=dict(landmark=key,layer=obj['Layer'])
        for prop in ('clearance','checkpoint','emitter','gateway','track_radius'):
            if prop in obj:
                value=obj[prop]
                info[prop]=value if isinstance(value,(int,float,str)) else list(value)
        node=dict(name=obj.name,extras=info)
        doc['nodes'].append(node)
        doc['nodes'][parent].setdefault('children',[]).append(index)
        state,_=evaluate(obj,None,pack.frames)
        for path,values in (('translation',state[:,:3]),('rotation',state[:,3:7]),('scale',state[:,7:10])):
            node[path]=values[0].tolist()
            pack.channel(index,path,values)
        out=([],[],[],[],[])
        for child in obj.children:panel(child,obj,deps,out)
        marker=info.get('checkpoint') or (obj.parent and obj.parent.get('checkpoint'))
        if marker:
            # The third lamp byte otherwise carries a decorative phase.
            # Assign it to the checkpoint so a relocated ring still scores.
            out[3][:]=[(kind,w,marker if kind==17 else phase,a) for kind,w,phase,a in out[3]]
        mesh=write_mesh(pack,key,out,0)
        if mesh is not None:node['mesh']=mesh
        for child in obj.children:
            if 'Harbor' in child:walk(child,index)
    for obj in scene.objects:
        if obj.parent is None and 'Harbor' in obj:walk(obj,0)
    print('Realm',len(scene.objects),'objects',len(doc['meshes']),'batches',
          sum(x['count']//3 for x in doc['accessors']
              if x['type']=='SCALAR' and x['componentType']!=5126),'triangles')
    pack.save(HOME/'digital-realm.glb','Relay')


def lighting(s):
    s.render.engine='CYCLES'
    s.cycles.samples=32
    s.cycles.use_denoising=True
    s.cycles.max_bounces=4
    s.render.resolution_x=1920
    s.render.resolution_y=1080
    s.render.resolution_percentage=100
    s.render.fps=FPS
    s.frame_start=1
    s.frame_end=STEPS
    s.world=b.data.worlds.new('Haven | Blue hour')
    s.world.color=(.058,.088,.195)
    def lamp(label,kind,x,y,z,power,color,width=10):
        data=b.data.lights.new(label,kind)
        data.energy=power
        data.color=color
        if kind=='AREA':
            data.shape='DISK'
            data.size=width
        obj=b.data.objects.new(label,data)
        obj.location=(x,y,z)
        if kind=='SUN':obj.rotation_euler=(.68,-.58,-.62)
        s.collection.objects.link(obj)
    lamp('Cool dusk','SUN',0,0,65,2.18,(.49,.74,1.))
    for i,y in enumerate((6,26,55,84,104)):
        lamp('Canal lights','AREA',0,y,17,2550,(.29,.74,1.),15)
    lamp('Globe light','AREA',0,55,36,16500,(.99,.39,.48),26)
    lamp('Market lamps','AREA',-22,30,24,6750,(.88,.17,.38),14)
    lamp('Garden lamps','AREA',26,58,25,6450,(.18,.93,.72),14)
    for i,(name,position,aim,focal) in enumerate([
            ('Gateway',(0,1.7,4.8),(0,46,8),24),
            ('Exchange',(-16,30,12),(3,54,16),30),
            ('Over the harbour',(31,77,38),(-9,40,6),22),
            ('View from the east',(0,109,6),(0,39,11),26)]):
        camera=b.data.cameras.new(name)
        camera.lens=focal
        camera.clip_end=455
        obj=b.data.objects.new('View | '+name,camera)
        s.collection.objects.link(obj)
        obj.location=position
        obj.rotation_euler=(Vector(aim)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        if not i:s.camera=obj
    s.view_settings.view_transform='Standard'
    for t,title in [(0,'West lock'),(6,'Ray over the gardens'),(12,'Crossing the line'),
                    (24,'Eastern express'),(36,'On the return arc')]:
        s.timeline_markers.new(title,frame=1+round(t*FPS))
    s.frame_set(1)
    for layer in s.view_layers:layer.update()
    for screen in b.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.clip_end=460
                space.overlay.show_overlays=False
                space.shading.light='STUDIO'
                space.shading.color_type='MATERIAL'
                space.region_3d.view_perspective='CAMERA'


def studio():
    b.ops.wm.read_factory_settings(use_empty=True)
    s=b.context.scene
    s.name='Digital Haven | Cloud district'
    s['Axis']='Z up. Fly from Y=0 (west lock) to Y=110 (east lock).'
    s['Take']='48 seconds at 30 fps with a guard pose at frame 1441.'
    s['Editing']='Clearances are local half extents, base and top on the named pivots. Re-export to update flight paths.'
    s['Viewer']='Water, curved glass, windows, ribbon lights and line diffusion in web/realm-light.js'
    daytime()
    metropolis()
    locks()
    hub()
    skyway()
    fauna()
    marker()
    quay()
    for obj in s.objects:
        if obj.type=='MESH' and obj.name.startswith(('Pixel blossom','Tree lantern','Lampion','Neon palm')):
            smooth=obj.modifiers.new('Garden silhouette','SUBSURF')
            smooth.levels=smooth.render_levels=1
            for f in obj.data.polygons:f.use_smooth=True
    lighting(s)
    preflight(s)
    b.context.preferences.filepaths.save_version=0
    b.ops.wm.save_as_mainfile(filepath=str(HOME/'digital-realm.blend'),compress=True)
    return s


if __name__=='__main__':
    assert b.app.background
    if '--' in sys.argv and 'export' in sys.argv[sys.argv.index('--')+1:]:
        current=b.context.scene
        assert current.name=='Digital Haven | Cloud district'
        preflight(current)
    else:current=studio()
    publish(current)
