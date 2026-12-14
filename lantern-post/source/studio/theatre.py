"""Join the Blender foreground with an editable, independently moving harbour.

Open studies/theatre/actor.blend or studies/studio/postmark.blend in background.
See the studio guide for the master, proof and glb arguments.
"""
import bpy as b
import math,sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from mathutils import Vector,Matrix,Euler,Quaternion
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import HOME,CACHE,key,score,action,marks,take
from reel import channels,evaluate
from glpack import add_harbour
from window import print_ink,live,backdrop
from cut import TITLES,HIGHLIGHTS

def load_scene(path):
    with b.data.libraries.load(str(path),link=False) as (src,tgt):
        assert len(src.scenes)==1
        tgt.scenes=src.scenes
    return tgt.scenes[0]

def sheets(s):
    src=load_scene(CACHE/'theatre'/'sheets.blend')
    for col in src.collection.children:
        if not col.name.startswith('90 '):s.collection.children.link(col)
    b.data.scenes.remove(src)
    b.context.view_layer.update()

def impulse(o,correction,frames):
    # Bake the local additive TRS the same way the WebGL player applies the
    # actor's accent track to the main performance. No handler on file open.
    base=evaluate(o,None,frames)[0]
    delta=np.tile(np.asarray([*correction.location,*correction.rotation_euler,*correction.scale],'f'),(frames,1))
    for c in channels(correction):
        j={'location':0,'rotation_euler':3,'scale':6}[c.data_path]+c.array_index
        delta[:,j]=np.fromiter(map(c.evaluate,range(1,frames+1)),'f',frames)
    base[:,:3]+=delta[:,:3];base[:,7:10]*=delta[:,6:9]
    for i,p in enumerate(base):
        q=Quaternion((p[6],*p[3:6]))@Euler(delta[i,3:6].tolist(),'XYZ').to_quaternion()
        base[i,3:7]=[q.x,q.y,q.z,q.w]
    o.animation_data_clear()
    o.rotation_mode='QUATERNION'
    action(o,base,range(10),'Reactions')

def shutter(ob,a,z,visible):
    values=[(1,not visible),(1+math.ceil(a*60),visible),(1+math.ceil(z*60),not visible)]
    for frame,k in values:
        ob.scale=(float(k),)*3
        ob.keyframe_insert(data_path='scale',frame=frame,group='On stage')
    for curve in channels(ob):
        for p in curve.keyframe_points:p.interpolation='CONSTANT'

def gate(parent,col,role,a,z,show):
    pivot=b.data.objects.new(role,None);col.objects.link(pivot)
    pivot.empty_display_size=.047;pivot.parent=parent
    shutter(pivot,a,z,show)
    return pivot

def furnish(s,town):
    gather=defaultdict(list)
    for ob in sorted([o for o in town.objects if 'Part' in o],key=lambda x:x['Part']):
        gather[ob['Channel']].append(ob)
    for cue in s.objects:
        if 'Direct' in cue:
            impulse(gather[cue['Direct']][cue['Member']],cue,s.frame_end+1)
        if 'Effect' in cue:
            # Hold just outside the effect's keyed interval at zero scale.
            for c in channels(cue):
                if c.data_path!='scale':continue
                for frame in (1+cue['In']*60-.015,1+cue['Out']*60+.015):
                    p=c.keyframe_points.insert(frame,0.,options={'FAST'})
                    p.interpolation='CONSTANT'
                c.update()
    group=b.data.collections.new('11   Borrowed from the harbour')
    s.collection.children.link(group)
    def borrow(name,holder,a,z,loc=(0.,0.,0.)):
        src=gather[name][0]
        placed=gate(holder,group,'To the stage · '+name,a,z,True)
        placed.location=loc
        land=gate(src.parent,src.users_collection[0],'In the town · '+name,a,z,False)
        src.parent=land
        copies={}
        def clone(o,parent):
            obj=o.copy()
            group.objects.link(obj);obj.parent=parent
            if 'Part' in obj:del obj['Part']
            if o==src:
                obj.animation_data_clear()
                obj.matrix_parent_inverse=Matrix.Identity(4)
                obj.matrix_basis=Matrix.Identity(4)
            if o.get('Channel'):copies[o['Channel']]=obj
            for child in o.children:clone(child,obj)
        clone(src,placed)
        return copies
    jobs={'Moby':'Moby Dock','Waterwheel':'Mill race','Redis':'Mountain lift Redis'}
    crates=[n+' • intermodal crate' for n in ['TypeScript','PHP','Flutter','Rust','JavaScript','Dart']]
    for node in [n for n in s.objects if 'Prop' in n]:
        prop=node['Prop'];a=node['Catch'];z=node['LetGo']
        name=crates[int(prop[-1])] if prop.startswith('Cargo') else jobs[prop]
        poses=borrow(name,node,a,z)
        if prop=='Moby':
            for i in range(2):borrow(crates[i],poses['Moby • breath'],a,z,(-.526+i*.574,0.,1.45))
    b.context.view_layer.update()

def feature(kind):
    kraken=kind=='kraken'
    s=b.context.scene
    assert (s.name.startswith('Compose') if kraken else s.name=='The Paper Mite')
    town=load_scene(CACHE/'studio'/(kind+'.motion.blend'))
    assert town.frame_end==s.frame_end and town.render.fps==s.render.fps==60
    s.name=TITLES[kind]
    if kraken:
        sheets(s)
        furnish(s,town)
        score(s,'kraken')
    else:
        from deckle import page
        page(s)
        # Keep one stereo track in each scene for independent editing.
        if not s.sequence_editor or not len(s.sequence_editor.strips):score(s,'cve')
    for marker in list(s.timeline_markers):s.timeline_markers.remove(marker)
    marks(s,HIGHLIGHTS[kind])
    s.render.resolution_x=1920;s.render.resolution_y=1080
    s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGB'
    height=12. if kraken else 10./.861
    width=height*16/9
    s.camera.location=(0.,-36.,0. if kraken else 5.)
    s.camera.data.ortho_scale=width
    s.camera.name='Theatre · Paper stage'
    print_ink(s,kind,width,height)
    backdrop(s)
    live(s,town,kind)
    frame=key(9.154 if kraken else 6.779)
    s.frame_set(frame);town.frame_set(frame)
    for view in b.context.screen.areas:
        if view.type=='VIEW_3D':
            v=view.spaces.active;v.overlay.show_overlays=False
            v.shading.color_type='MATERIAL' if kraken else 'VERTEX'
            v.shading.type='SOLID'
            v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=11
    s.cycles.samples=28;s.cycles.use_denoising=True
    s.render.filepath='//lantern-post-'+kind+'-native.png'
    s['Edit']='Use the scene selector to switch between the stage and the animated harbour. Key poses are named in the timeline.'
    return s,town

def portable(s,kind):
    # Leave background rendering to the second standard glTF scene.
    path=CACHE/'studio'/(kind+'.foreground.glb')
    b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_frame_step=1,
        use_active_scene=True,export_animation_mode='SCENE',export_anim_scene_split_object=False,
        export_anim_slide_to_zero=True,export_optimize_animation_keep_anim_armature=False,
        export_cameras=True,export_yup=True,export_apply=False,export_vertex_color='ACTIVE',
        export_extras=True)
    add_harbour(path,CACHE/'studio'/(kind+'.harbour.glb'),HOME/('lantern-post-'+kind+'.glb'))

def proof(s,town,kind):
    for scene in (s,town):
        scene.render.resolution_percentage=46;scene.cycles.samples=5
        scene.cycles.use_denoising=True
    for f in [s.frame_current]+[key(float(value)) for value in sys.argv if value.startswith('+')]:
        s.frame_set(f);town.frame_set(f)
        s.render.filepath=str(CACHE/('native-'+kind+str(f)+'.png'))
        b.ops.render.render(write_still=True,scene=s.name)
if __name__=='__main__':
    assert b.app.background and b.data.filepath
    b.context.preferences.filepaths.save_version=0
    kind=sys.argv[sys.argv.index('--')+1]
    if 'reopen' in sys.argv:
        scene=b.context.scene
        town=next(s for s in b.data.scenes if s!=scene)
    else:scene,town=feature(kind)
    if 'master' in sys.argv:
        b.ops.wm.save_as_mainfile(filepath=str(HOME/('lantern-post-'+kind+'.blend')),compress=True)
    if 'glb' in sys.argv:portable(scene,kind)
    if 'proof' in sys.argv:proof(scene,town,kind)
