"""Open the released native harbour in background Blender before running this check."""
import bpy as b
import math
import numpy as np
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from verify_saddle import check as verify_ride
from verify_watch import check as verify_timepiece

s=b.context.scene
assert b.app.background and s.name=='Lantern Post'
assert s.render.fps==60 and s.frame_end==2880 and s.frame_start==1
assert (s.render.resolution_x,s.render.resolution_y)==(2164,727)
assert s.camera.name=='Quay postcard'
verify_ride(s)
verify_timepiece(s, installed=True)
obs=b.data.objects
for camera in ['Lost cargo','Moby and Traefik','The Moonlander','The Raspberry Pi gramophone','The red bridge',
               'Walk with Ollama','Walk with RabbitMQ','Walk with elePHPant','Fly with Duo','Composer and FrankenPHP','First flight','Six boxes before dark','A little lift','Ferris at work','Hardware test bench']:
    assert obs[camera].type=='CAMERA'
for name in ['ZSA Moonlander','Moby Dock','Traefik • line up','Slonik • car badge','Express • RabbitMQ',
             'SQLite • dispatch ledger','FrankenPHP • parade','Ferris • engineer','Kite • flight deck',
             'Duo • language courier','Post office • name stickers']:
    assert obs[name]['Channel']==name
owl=obs['Duo • language courier']
assert len([o for o in s.objects if o.get('Channel')==owl.name])==1
assert not any(o.get('Channel') in ('Swift','Swallow wing') for o in s.objects)
wall=obs['Post office • name stickers']
assert len([child for child in wall.children if 'Part' in child])==3
for mark in '拉斐尔':
    card=obs['Sticker • '+mark]
    assert card.parent==wall and card.animation_data is None and card not in owl.children_recursive
assert obs['Fly with Duo'].animation_data.action
assert obs['Composer and FrankenPHP']['Dolly']==4 and obs['Composer and FrankenPHP'].animation_data.action
march=obs['FrankenPHP • parade']
assert obs['Composer • travelling seat'].parent==march
assert obs['Composer • allegro'].parent==obs['Composer • travelling seat']
for label,n in [('Composer • cue',2),('FrankenPHP • step',4),('FrankenPHP • head',1),('FrankenPHP • ear',2)]:
    pieces=[o for o in march.children_recursive if o.get('Channel')==label]
    assert len(pieces)==n and all(o.animation_data.action for o in pieces),label
assert len([o for o in obs['FrankenPHP • trunk'].children if o.type=='MESH' and o.data.shape_keys and
            len(o.data.shape_keys.key_blocks)==7])==1
assert obs['Gramophone • mouth'].parent==obs['Gramophone • horn']
assert len([o for o in s.objects if o.get('Channel')=='Composer • allegro'])==1
assert len([o for o in owl.children_recursive if o.type=='MESH' and o.data.shape_keys])==2
bed=obs['Beneath the canal']
for name in ['jQuery • tube set','JavaScript • field manual','CorelDRAW • 3½ inch disk','Mill sandbar','Split packing crate']:
    assert obs[name].parent==bed,name
    assert obs[name].get('Channel')==name
    if '•' in name:
        assert obs[name].matrix_world.translation.z<-.9,name
for label,n in [('Air pearl',16),('Minnow • tail',6)]:
    parts=[ob for ob in s.objects if ob.get('Channel')==label]
    assert len(parts)==n and all(ob.animation_data and ob.animation_data.action for ob in parts),label
water=next(m for m in b.data.materials if m.name.startswith('Water ·'))
assert .1<water.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value<.5
tracks=sorted(s.sequence_editor.strips,key=lambda x:x.channel)
assert len(tracks)==5 and all(q.sound.packed_file and q.sound.packed_file.size>3800000 for q in tracks)
assert not tracks[0].mute and all(q.mute for q in tracks[1:])
assert all(st.left_handle==1 and st.right_handle==2881 for st in tracks[3:5])
assert tracks[2].left_handle==1201 and tracks[2].right_handle==2401
for track,stem in zip(tracks,('town','drone','concert','duo','march')):
    pcm=Path(__file__).resolve().parents[1]/'studies'/(stem+'-score.wav')
    assert track.sound.packed_file.data==pcm.read_bytes(),stem+' score is out of date'
assert len([o for o in s.objects if o.get('Channel','').startswith('Layer ')])==21
assert len([o for o in s.objects if o.get('Channel','').startswith('Kite • rotor')])==4
fin=next(c for c in obs['Moby • flukes'].children if c.type=='MESH' and c.data.shape_keys)
keys=fin.data.shape_keys.key_blocks
assert len(keys)==5
def pose(t):s.frame_set(1+round(t*60))
def xyz(name):return obs[name].matrix_world.to_translation()
def read_at(t):
    pose(t)
    deps=b.context.evaluated_depsgraph_get()
    points=fin.evaluated_get(deps).data.vertices
    data=np.empty((len(points),3),'f')
    points.foreach_get('co',data.ravel())
    assert np.isfinite(data).all()
    return data,keys['kick'].value,xyz('Moby Dock').x
rest=read_at(5.867);kick=read_at(32.35);away=read_at(35.6)
flex=np.max(abs(kick[0][:,2]-rest[0][:,2]))
assert flex>.4 and kick[1]>.5 and away[2]-rest[2]>10,(flex,kick[1],away[2])
def frame():return xyz('Kite • printed guards')
pose(4.8);assert frame().x>10.
pose(18.6);assert abs(frame().x)<1.95
pose(24.9);assert frame().x< -7.
for t in [26.71,28.55,30.07,33.61,36.87,40.91,43.66,45.06]:
    pose(t)
    assert (frame()-xyz('Kite • flight deck')).length<.00031
pose(40.91);assert frame().z>4.56
pose(45.05);assert (frame()-__import__('mathutils').Vector((-14.209,-3.534,3.963))).length<.006
print('Native model verified',len(s.objects),'objects',len(b.data.actions),'actions, five packed scores, 21 print passes, four rotors, fluke travel',round(float(flex),4),flush=True)
