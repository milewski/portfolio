"""Bind the harbour and supporting cast for one cue sheet."""
from pathlib import Path
import json
import sys
import bpy as b
import numpy as np
from collections import defaultdict
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import HOME,CACHE,bind,curves,take,marks,key,score

TITLES={'kraken':'The Great Pull Request','bugs':'Uncaught exceptions','cve':'The Paper Mite'}
HIGHLIGHTS={
    'bugs':[(0,'Build'),(1.91,'Exception'),(3.2,'Escape'),(5.729,'Null pointer'),(7.697,'Corruption'),
        (9.028,'Use after free'),(12.628,'Make a run for it'),(14.057,'East house'),(18.055,'Slide the bolt'),
        (19.244,'Stack overflow'),(22.844,'West house'),(24.524,'Lock up'),(25.966,'Access denied'),
        (27.479,'A deep breath'),(29.641,'Hotfix'),(32.849,'Safe to come out'),(37.48,'Build passes')],
    'cve':[(0,'Chime'),(1.86,'Scratch'),(2.61,'First crack'),(3.55,'A claw'),(6.42,'Roar'),
        (9.4,'Left'),(10.72,'Right'),(11.49,'Second roar'),(12.874,'Letter'),(14.56,'Impact'),(16.48,'Slip'),(18.63,'Patch')],
    'kraken':[(0,'Two ready'),(1.84,'Split'),(2.85,'An eye'),(3.88,'First grip'),(5.43,'Roar'),
        (6.96,'Steal the freight'),(7.79,'Cable car'),(8.18,'Water wheel'),(9.154,'The heist'),
        (10.288,'First throw'),(11.312,'Bullseye'),(12.59,'Rolling wheel'),(14.33,'Tail caught'),
        (16.33,'The bite'),(17.32,'Water jet'),(18.41,'Escape'),(19.78,'Redis returns'),
        (21.62,'Trapped'),(22.71,'Flick'),(23.165,'Back to work')]}

def library(parts):
    sources={}
    for family in sorted(parts):
        file=CACHE/'studio'/(family+'.model.blend')
        with b.data.libraries.load(str(file),link=False) as (avail,use):
            use.objects=avail.objects
        shapes=defaultdict(list)
        for ob in use.objects:
            if ob and ob.type in ('MESH','CURVE') and ob.parent:
                shapes[ob.parent['Part']].append(ob)
        sources[family]=shapes
    return sources

def stage(take_name):
    scene=b.context.scene
    assert b.app.background and scene['Edition']=='town' and not scene.get('Take')
    folder=CACHE/('story-'+take_name)
    desc=json.loads((folder/'stage.json').read_text())
    scene.name=TITLES[take_name]+' · Harbour'
    scene['Take']=take_name
    scene['Reel']='Cast · '+take_name
    # The runtime needs only the additional models and the touched channels.
    brief={n:v for n,v in desc.items() if n in ('selected','orders','runners','count','origin')}
    brief['extra']=desc['nodes'][desc['count']:]
    b.data.texts.new(scene['Reel']).write(json.dumps(brief,separators=(',',':'),ensure_ascii=False))
    pivots={o['Part']:o for o in scene.objects if 'Part' in o}
    assert len(pivots)==desc['count']
    keys={o.parent['Part']:o for o in scene.objects if o.type=='MESH' and o.data.shape_keys}
    supporting={node['part'][0] for node in brief['extra'] if node.get('part')}
    lib=library(supporting)
    cols={}
    def root(group):
        if group not in cols:
            col=cols[group]=b.data.collections.new('07    '+group)
            scene.collection.children.link(col)
        return cols[group]
    for i,node in enumerate(brief['extra'],desc['count']):
        col=root(node.get('batch','Express deliveries'))
        p=b.data.objects.new(node['name'],None)
        col.objects.link(p)
        p.empty_display_type='PLAIN_AXES';p.empty_display_size=.04
        if node['parent']>=0:p.parent=pivots[node['parent']]
        p['Channel']=node['name'];p['Part']=i;pivots[i]=p
        if node.get('part'):
            source,number=node['part']
            for stock in lib[source][number]:
                ob=stock.copy()
                col.objects.link(ob);ob.parent=p
    bind(folder,TITLES[take_name],scene,pivots,keys)
    marks(scene,HIGHLIGHTS[take_name])
    scene.render.resolution_x,scene.render.resolution_y=1920,1080
    cam=scene.camera;cam.name='Harbour camera'
    from motion import track_camera
    track_camera(cam,folder/'camera.json')
    score(scene,take_name)
    if take_name=='bugs':
        scene.name=TITLES[take_name]
        from window import dusk
        dusk(scene)
    scene['Notes']='The named actions and curves in this scene control the staged performance. Play from frame 1.'
    scene.frame_set(key({'kraken':9.154,'cve':12.881,'bugs':4.369}[take_name]))
    if 'final' in sys.argv:
        from cards import insert
        insert(scene,take_name)
    b.context.preferences.filepaths.save_version=0
    path=CACHE/'studio'/(take_name+'.motion.blend')
    if take_name=='bugs' and 'final' in sys.argv:path=HOME/'lantern-post-bugs.blend'
    b.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
if __name__=='__main__':stage(sys.argv[sys.argv.index('--')+1])
