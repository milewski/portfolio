"""Assemble the original Blender master, organized by area, joint and craft."""
from pathlib import Path
import time,sys,json
import bpy as b
from mathutils import Euler
from math import radians
import numpy as np
from . import ink,panels,paint

TITLES={'town':('Lantern Post','lantern-post'),'mite':('The Paper Mite','paper-mite'),
        'swarm':('Uncaught exceptions','exceptions'),'rush':('Letter carriers','express-lane')}

def place(kind,j,node):
    name=node['name']
    if kind!='town':
        if kind=='mite':return '01    Carapace' if not name.startswith(('Grip','Lower')) else '02    Gripping claws'
        return '01    Towpath' if name=='Towpath' else '02    Cast'
    if name.startswith('Duo •'):return '08    Duolingo air mail'
    if name.startswith('FrankenPHP •'):return '09    The PHP 8 procession'
    if name=='Beneath the canal':return '07    Below the waterline'
    if j in (0,1,2,3,4) or name in ['Foreground','Lily pads','Canal','Waterway','River']:return '01    Water, foliage and stone'
    if name.startswith(('elePHPant','ElePHPant','Balloon','PHP •','Festival','Nova •','Composer','Express • elePHPant')):return '07    The balloon concert'
    if name.startswith(('Moby','Traefik','Harbour','Crane','Container','Dispatch')):return '04    Dock and shipping'
    if name.startswith(('Astral','ROG','Clock signal','Keychron','Crosshair')):return '06    Hardware'
    if name.startswith(('Ferris','Unsloth','PHP','Franken','Ollama','Android','Filing','Parcel','Welding')):return '05    Workshop'
    if node['anim']:return '03    Residents and machinery'
    return '02    High street'

def assemble(k):
    kind=next((s for s in TITLES if s in sys.argv),'town')
    title,stem=TITLES[kind]
    if kind=='town':
        with k.joint('River') as idx:
            k.geom([(-68,-68,0),(68,-68,0),(68,68,0),(-68,68,0)],[(0,1,2,3)],'267783',k.WATER,flat=True)
            k.nodes[idx]['water']=True
    s=paint.setup(kind,title,stem)
    layout=dict(nodes=k.nodes,techs=k.techs,lights=k.lights,points=k.points)
    s['Edition']=kind
    s['Layout']='Layout · '+kind
    print('Layout',len(k.nodes),'pivots,',sum(map(len,k.pieces)),'pieces and',len(k.splines),'splines',flush=True)
    folders={};objects=[];groups=[]
    def tray(name):
        if name not in folders:
            c=folders[name]=b.data.collections.new(name)
            s.collection.children.link(c)
        return folders[name]
    for j,node in enumerate(k.nodes):
        par=node['parent']
        c=tray(place(kind,j,node)) if par<=0 else groups[par]
        pivot=b.data.objects.new(node['name'],None);c.objects.link(pivot)
        pivot.empty_display_type='PLAIN_AXES';pivot.empty_display_size=.082
        if par>=0:pivot.parent=objects[par]
        pivot.rotation_mode='QUATERNION'
        pivot.location=node['p'];pivot.rotation_quaternion=Euler(node['r'],'XYZ').to_quaternion()
        pivot['Part']=j;pivot['Channel']=node['name']
        if node['anim']:pivot['Role']=node['anim'][0]
        objects.append(pivot);groups.append(c)
    for j,node in enumerate(k.nodes):
        if not k.pieces[j]:continue
        delta=None
        if node.get('targets'):
            delta=np.load(k.OUT/'control'/node.get('morphFile','tail.npy')).reshape(len(node['targets']),2,-1,3)
        batches=panels.batches(k,j)
        for label,parts in batches.items():
            body=panels.build(label,parts,objects[j],groups[j],kind,node,delta)
            if 'feathers' in node:
                from duo import fold
                assert len(batches)==1
                fold(body,node)
            if node.get('pinna'):
                from frankenphp import ear_shapes
                assert len(batches)==1
                ear_shapes(body,node)
            if node.get('limb'):
                from frankenphp import leg_shapes
                assert len(batches)==1
                leg_shapes(body,node)
            if node.get('trumpet'):
                from parade import call_shapes
                assert len(batches)==1
                call_shapes(body,node)
    b.data.texts.new(s['Layout']).write(json.dumps(layout,ensure_ascii=False,separators=(',',':')))
    ink.paths(k,kind,objects,groups)
    ink.badges(k,kind,objects,groups)
    paint.setup_camera(s,tray('90    Viewfinder and lights'),kind,layout)
    out=k.BASE/'studies'/'studio';out.mkdir(exist_ok=True)
    (out/(kind+'.layout.json')).write_text(json.dumps(layout,ensure_ascii=False),encoding='utf8')
    b.context.view_layer.update()
    print('Saved master',len(b.data.meshes),'mesh pieces,',len(b.data.curves),'curves and',len(objects),'pivots',flush=True)
    b.ops.wm.save_as_mainfile(filepath=str(out/(kind+'.model.blend')),compress=True)
    return s
