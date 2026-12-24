"""The Lantern Line, a standalone 48-second Blender take.

blender -b -t 6 --factory-startup --python-exit-code 1 -P source/studio/promenade.py
blender -b promenade.blend --python-exit-code 1 -P source/studio/promenade.py -- export

Edit the .blend and use the second command to keep sculpt and animation edits.
The exporter reads the saved master. No scenery is generated in the player.
"""
from pathlib import Path
import sys, json, math
import numpy as np
import bpy as b
from mathutils import Vector, Euler

ROOT=Path(__file__).resolve().parents[2]
CACHE=ROOT/'studies'/'promenade-proofs'
CACHE.mkdir(parents=True,exist_ok=True)
sys.path[:0]=[str(ROOT/'source'),str(ROOT/'source'/'studio'),str(ROOT/'studies'/'blender-deps')]
FPS=30
SECONDS=48


def channels(pivots):
    """Convert the choreography to native, editable Bezier actions."""
    from promenade_traffic import actions
    from motion import action,channels
    for uid,pivot in enumerate(pivots):
        pose=actions.get(uid)
        if not pose:continue
        pos=pivot.location.copy()
        rot=pivot.rotation_quaternion.copy()
        prev=None
        take=np.empty((FPS*SECONDS+1,10),'f')
        for frame in range(FPS*SECONDS+1):
            values=pose(frame/FPS)
            q=rot@Euler(values.get('euler',(0,0,0)),'XYZ').to_quaternion()
            if prev is not None and prev.dot(q)<0:q.negate()
            prev=q
            take[frame]=[* (pos+Vector(values.get('xyz',(0,0,0)))),q.x,q.y,q.z,q.w,
                         *values.get('scale',(1,1,1))]
        channels(pivot,take[0])
        action(pivot,take,set(np.flatnonzero(np.ptp(take,axis=0)>.000001)),'Lantern Line',.00022)


def viewpoints(s):
    """Use the album's signed camera angles and the 3:2 lens from lens.js."""
    from motion import camera
    # The album embeds one JSON row per bridge exposure. Read only those
    # rows, leaving the other scene cameras and their frame rates alone.
    path=ROOT/'web'/'frames.js'
    rows={line.strip()[2:4]:line.strip().rstrip(',') for line in path.read_text(encoding='utf8').splitlines()
          if line.strip().startswith('["')}
    s.render.resolution_x=1680
    s.render.resolution_y=1120
    s.render.resolution_percentage=100
    for index in range(84,93):
        key,t,x,y,z,distance,yaw,tilt,dusk,stop,label,_,_=json.loads(rows[str(index)])
        assert stop==34,key
        theta,pitch=map(math.radians,(yaw,tilt))
        reach=math.cos(pitch)*distance
        eye=(x+math.sin(theta)*reach,y-math.cos(theta)*reach,z+distance*math.sin(pitch))
        zoom=min(1,max(0,(distance-5.5)/25.5))
        near=1-zoom*zoom*(3-2*zoom)
        vertical=35+math.degrees(2*math.atan(.532/1.5))-34.968+5.8*near
        fov=math.degrees(2*math.atan(1.5*math.tan(math.radians(vertical)*.5)))
        ob=camera(f'{index} · {label}',eye,(x,y,z),fov,2.54)
        ob['Picture']=key
        ob['Preview seconds']=t
        ob['Frame']=round(t*s.render.fps)+1
        ob['Dusk']=dusk
        s.timeline_markers.new(ob.name,frame=ob['Frame'])


def author():
    import kit
    from studio import paint, panels, ink
    from promenade_quay import build
    from promenade_traffic import traffic
    b.ops.wm.read_factory_settings(use_empty=True)
    b.context.preferences.filepaths.save_version=0
    kit.nodes[0]['name']='The Lantern Line'
    build()
    traffic()
    k=kit
    s=paint.setup('promenade','Lantern Post · The Lantern Line','promenade')
    s.frame_start=1;s.frame_end=FPS*SECONDS;s.render.fps=FPS;s.render.film_transparent=False
    s['Edition']='promenade';s['Layout']='Layout · promenade'
    layout=dict(nodes=k.nodes,techs=k.techs,lights=k.lights,points=k.points)
    b.data.texts.new(s['Layout']).write(json.dumps(layout,ensure_ascii=False,separators=(',',':')))
    trays={};objects=[];groups=[]
    def tray(name):
        if name not in trays:
            trays[name]=c=b.data.collections.new(name)
            s.collection.children.link(c)
        return trays[name]
    print('Assembling',len(k.nodes),'pivots',sum(map(len,k.pieces)),'surfaces',len(k.splines),'live curves',flush=True)
    for j,n in enumerate(k.nodes):
        parent=n['parent']
        c=tray(n['name']) if parent<=0 else groups[parent]
        pivot=b.data.objects.new(n['name'],None);c.objects.link(pivot)
        pivot.empty_display_type='PLAIN_AXES';pivot.empty_display_size=.055
        if parent>=0:pivot.parent=objects[parent]
        pivot.rotation_mode='QUATERNION'
        pivot.location=n['p'];pivot.rotation_quaternion=Euler(n['r'],'XYZ').to_quaternion()
        pivot['Part']=j;pivot['Channel']=n['name']
        if n['anim']:pivot['Role']=n['anim'][0]
        objects.append(pivot);groups.append(c)
    for j,n in enumerate(k.nodes):
        for label,parts in panels.batches(k,j).items():
            panels.build(label,parts,objects[j],groups[j],'promenade',n,None)
    ink.paths(k,'promenade',objects,groups)
    ink.badges(k,'promenade',objects,groups)
    channels(objects)
    s.frame_set(1)
    paint.setup_camera(s,tray('90    Viewfinder and lights'),'rush',layout)
    s.camera.data.ortho_scale=32.5
    s.camera.location=(1.7,-34,14.2)
    s.camera.rotation_euler=(Vector((0,-13.15,1.5))-s.camera.location).to_track_quat('-Z','Y').to_euler()
    viewpoints(s)
    for frame,description in [(1,'Noodle run'),(251,'Tea bell'),(572,'Opposite shifts'),
                              (1006,'East lock'),(1218,'West lock')]:
        s.timeline_markers.new(description,frame=frame)
    b.context.view_layer.update()
    b.ops.wm.save_as_mainfile(filepath=str(ROOT/'promenade.blend'),compress=True)


def export():
    from portable import Portable
    import writeback
    s=b.context.scene
    assert s['Edition']=='promenade'
    s.frame_set(1)
    writeback.out=CACHE
    writeback.export()
    raw=(CACHE/'world.bin').read_bytes()
    desc=json.loads((CACHE/'world.json').read_text(encoding='utf8'))
    class Pack(Portable):
        # Keep four finish bytes in the GLB instead of splitting each tiny
        # joint into five separate PBR draw calls. A plain GLB viewer still
        # sees the full vertex painting through the standard COLOR_0 layer.
        def convert(self,kind,j):
            entry=desc['nodes'][j]
            if 'count' not in entry:return None,[]
            n=entry['count'];a=entry['offset']
            coords=np.frombuffer(raw,'<f4',n*3,a).reshape(-1,3)
            normal=np.frombuffer(raw,'<f4',n*3,a+12*n).reshape(-1,3).copy()
            normal[np.linalg.norm(normal,axis=1)<.2]=(0.,0.,1.)
            normal/=np.linalg.norm(normal,axis=1)[:,None]
            flags=np.frombuffer(raw,'u1',n*6,a+24*n).reshape(-1,6)
            face=np.frombuffer(raw,'<u4',entry['length'],a+30*n)
            face=face.astype('<u2') if n<65535 else face
            rgb=flags[:,:3].astype('f')/255
            linear=np.where(rgb<.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
            color=np.rint(np.column_stack((linear,np.ones(n)))*65535).astype('<u2')
            styles=np.zeros((n,4),'u1')
            styles[:,:3]=flags[:,3:]
            # Small pools of warm light are baked in local space. The same
            # lanterns drive the lights in the editable Blender master.
            if j and entry['parent']==0 and not entry['anim']:
                xyz=coords@np.asarray(Euler(entry['r'],'XYZ').to_matrix()).T+np.array(entry['p'])
                pool=np.zeros(n)
                for x,y,z,r,_,weight in desc['lights']:
                    sq=np.square(xyz-(x,y,z)).sum(axis=1)
                    pool+=weight*np.maximum(0,1-sq/(r*r))**2
                styles[:,3]=np.clip(np.rint(127*pool),0,225)
            styles[:,2]=np.clip(205+25*normal[:,2],148,245).astype('u1')
            attrs=dict(POSITION=self.put(coords,'VEC3',target=34962,bounds=True),
                NORMAL=self.put(normal,'VEC3',target=34962),COLOR_0=self.put(color,'VEC4',5123,34962,unit=True),
                _SURFACE=self.put(styles,'VEC4',5121,34962))
            packet=dict(attributes=attrs,material=self.material('Paint'),
                indices=self.put(face,'SCALAR',5123 if n<65535 else 5125,34963))
            idx=len(self.doc['meshes'])
            self.doc['meshes'].append(dict(name=entry['name'],primitives=[packet]))
            return idx,[desc['techs'][int(t)] for t in np.unique(flags[:,4]) if t]

        def channel(self,idx,component,values):
            # Discard *linear* redundant samples, retaining artist-edited
            # curves and preserving the closing time of all loops.
            if np.ptp(values,axis=0).max()<1.e-6:return
            key=(component,values.tobytes())
            if key not in self.index:
                keep=np.r_[True,np.max(np.abs(np.diff(values,n=2,axis=0)),axis=1)>2.e-6,True]
                # Consecutive quaternion poses interpolate as shortest arcs.
                # Keep enough keys to preserve the number of wheel revolutions.
                if component=='rotation':keep[::8]=True
                times=(np.flatnonzero(keep)/s.render.fps).astype('<f4')
                mark=times.tobytes()
                if mark not in self.index:self.index[mark]=self.put(times,'SCALAR',bounds=True)
                out=self.put(values[keep],'VEC'+str(values.shape[1]))
                self.index[key]=len(self.samplers)
                self.samplers.append(dict(input=self.index[mark],output=out,interpolation='LINEAR'))
            self.channels.append(dict(sampler=self.index[key],target=dict(node=idx,path=component)))

    pack=Pack(s,'Lantern Line')
    pack.index[(np.arange(pack.frames,dtype='<f4')/s.render.fps).tobytes()]=pack.timeline
    pack.doc['nodes'][0]['extras']={'tags':desc['techs'],'metres':True}
    records={o['Part']:o for o in s.objects if 'Part' in o}
    ids={}
    for i in sorted(records):
        obj=records[i]
        parent=ids[obj.parent['Part']] if obj.parent else 0
        ids[i]=pack.actor(obj,('promenade',i),i,parent)
    pack.save(ROOT/'promenade.glb','Lantern Line')


if __name__=='__main__':
    assert b.app.background
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if 'export' not in args:author()
    export()
