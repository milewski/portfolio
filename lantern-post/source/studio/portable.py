"""Write an interchange GLB directly from a saved Blender take and its
full-precision writeback. The master retains curves, modifiers and materials.
This file shares evaluated geometry between recurring props and samples the
artist's F-curves, including shape keys, at the Blender frame rate.
"""
from pathlib import Path
import bpy as b
import math,numpy as np,sys,struct,json
sys.path.insert(0,str(Path(__file__).resolve().parent))
from reel import evaluate
from motion import HOME,CACHE

class Portable:
    def __init__(self,scene,name):
        self.doc=g=dict(asset=dict(version='2.0',generator='Lantern Post · Blender '+b.app.version_string),
            scene=0,scenes=[dict(nodes=[0],name=name)],
            nodes=[dict(name=name,rotation=[-2**-.5,0,0,2**-.5],children=[])],meshes=[],materials=[],cameras=[],accessors=[],bufferViews=[])
        self.data=bytearray();self.cache={};self.channels=[];self.samplers=[];self.frames=scene.frame_end+1
        self.timeline=self.put(np.arange(self.frames,dtype='f')/scene.render.fps,'SCALAR',bounds=True)
        self.buffers={};self.source={};self.names={};self.effects={}
        for folder in ['town','mite','rush','swarm']:
            src=CACHE if folder=='town' else CACHE/folder
            if not (src/'world.json').exists():continue
            self.source[folder]=json.loads((src/'world.json').read_text())
        self.index={}
    def put(self,a,t,fmt=5126,target=None,bounds=False,unit=False):
        g=self.doc
        while len(self.data)%4:self.data.append(0)
        view=dict(buffer=0,byteLength=a.nbytes,byteOffset=len(self.data))
        if target:view['target']=target
        g['bufferViews'].append(view)
        acc=dict(bufferView=len(g['bufferViews'])-1,type=t,componentType=fmt,count=len(a))
        if unit:acc['normalized']=True
        if bounds:
            acc.update(min=np.atleast_1d(a.min(0)).tolist(),max=np.atleast_1d(a.max(0)).tolist())
        g['accessors'].append(acc);self.data.extend(a.tobytes())
        return len(g['accessors'])-1
    def material(self,key):
        if key in self.effects:return self.effects[key]
        transparent=key in ('Steam','Canal');metal=key in ('Metal','Bronze')
        glint=key in ('Lamp','Ink','Window')
        pbr=dict(metallicFactor=.293 if metal else .012,roughnessFactor=.416 if metal else .244 if key=='Canal' else .882)
        if key=='Balloon silk':pbr['roughnessFactor']=.351
        if key=='Nova lacquer':pbr['roughnessFactor']=.262
        if key=='Periwinkle':pbr['roughnessFactor']=.781
        m=dict(name=key,doubleSided=True,pbrMetallicRoughness=pbr)
        if transparent:
            m['alphaMode']='BLEND';pbr['baseColorFactor']=[1.,1.,1.,.29]
        if glint:m['emissiveFactor']=[.493,.197,.042] if key=='Lamp' else [.083,.078,.064]
        self.effects[key]=i=len(self.doc['materials'])
        self.doc['materials'].append(m);return i
    def convert(self,kind,j):
        if (kind,j) in self.cache:return self.cache[kind,j]
        src=CACHE if kind=='town' else CACHE/kind
        if kind not in self.buffers:self.buffers[kind]=(src/'world.bin').read_bytes()
        raw=self.buffers[kind];doc=self.source[kind]
        entry=doc['nodes'][j]
        if 'count' not in entry:return None,[]
        n=entry['count'];at=entry['offset']
        coords=np.frombuffer(raw,'<f4',n*3,at).reshape(-1,3)
        normals=np.frombuffer(raw,'<f4',n*3,at+n*12).reshape(-1,3).copy()
        flags=np.frombuffer(raw,'u1',n*6,at+n*24).reshape(-1,6)
        f=np.frombuffer(raw,'<u4',entry['length'],at+n*30).reshape(-1,3)
        normals[np.linalg.norm(normals,axis=1)<.2]=(0,0,1.)
        normals/=np.linalg.norm(normals,axis=1,keepdims=True)
        assert np.isfinite(coords).all() and np.isfinite(normals).all()
        colors=flags[:,:3].astype('f')/255
        # Color 0 in glTF is linear light. Pack normalized RGBA16 to preserve
        # the inky low values on the shop roofs.
        linear=np.where(colors<.04045,colors/12.92,((colors+.055)/1.055)**2.4)
        pigment=np.rint(np.column_stack((linear,np.ones(len(colors))))*65535).astype('<u2')
        attrs=dict(POSITION=self.put(coords,'VEC3',target=34962,bounds=True),
            NORMAL=self.put(normals,'VEC3',target=34962),COLOR_0=self.put(pigment,'VEC4',5123,34962,unit=True))
        name=entry['name']
        mesh=dict(name=name,primitives=[])
        tags=[doc['techs'][t] for t in sorted(set(flags[:,4].tolist())-{0})]
        targets=[]
        if 'targets' in entry:
            names=entry['targets']
            shape=np.load(src/entry.get('morphFile','tail.npy'))
            assert shape.shape==(len(names),2,n,3),(name,shape.shape)
            mesh.update(weights=[0.]*len(names),extras={'targetNames':names})
            for dp,dn in shape:
                targets.append(dict(POSITION=self.put(dp,'VEC3',target=34962,bounds=True),
                    NORMAL=self.put(dn,'VEC3',target=34962)))
        swatch=flags[f[:,0],3]
        assignments={3:'Lamp',4:'Metal',7:'Ink'} if kind=='mite' else {3:'Lamp',5:'Bronze',8:'Canal',11:'Ink',12:'Steam',19:'Metal',20:'Window',22:'Ink',23:'Ink',
            32:'Balloon silk',33:'Nova lacquer',34:'Periwinkle'}
        grades=np.zeros(len(swatch),dtype='u1')
        materials=['Paint']
        for k,t in assignments.items():
            if t not in materials:materials.append(t)
            grades[swatch==k]=materials.index(t)
        for g in np.unique(grades):
            loops=f[grades==g].ravel()
            compact=n<65535
            indices=self.put(loops.astype('<u2' if compact else '<u4'),'SCALAR',5123 if compact else 5125,34963)
            draw=dict(attributes=attrs,indices=indices,material=self.material(materials[g]))
            if targets:draw['targets']=targets
            mesh['primitives'].append(draw)
        index=len(self.doc['meshes']);self.doc['meshes'].append(mesh)
        self.cache[kind,j]=(index,tags)
        return index,tags
    def channel(self,idx,component,values):
        assert np.isfinite(values).all()
        if np.ptp(values,axis=0).max()<=.0000001:return
        shape='SCALAR' if component=='weights' else 'VEC'+str(values.shape[1])
        out=values.ravel() if component=='weights' else values
        marker=out.tobytes()
        if marker not in self.index:self.index[marker]=self.put(out,shape)
        self.channels.append(dict(sampler=len(self.samplers),target=dict(node=idx,path=component)))
        self.samplers.append(dict(input=self.timeline,output=self.index[marker],interpolation='LINEAR'))
    def actor(self,ob,member,position,parent,skin=None):
        name=ob.get('Channel',ob.name)
        entry=dict(name=name,extras=dict(pivot=position))
        if member:
            mesh,brands=self.convert(*member)
            if mesh is not None:entry['mesh']=mesh
            if brands:entry['extras']['technologies']=brands
        if 'Role' in ob:entry['extras']['role']=ob['Role']
        i=len(self.doc['nodes'])
        self.doc['nodes'].append(entry)
        self.doc['nodes'][parent].setdefault('children',[]).append(i)
        pose,_=evaluate(ob,skin,self.frames)
        for k,path in enumerate(['translation','rotation','scale','weights']):
            if path=='weights' and pose.shape[1]==10:continue
            channel=pose[:,[slice(0,3),slice(3,7),slice(7,10),slice(10,None)][k]]
            entry[path]=channel[0].tolist()
            self.channel(i,path,channel)
        return i
    def camera(self,ob,aspect,parent=0):
        spec=ob.data
        if spec.type=='PERSP':
            y=2*math.atan(spec.sensor_width*.5/spec.lens/aspect)
            camera=dict(type='perspective',perspective=dict(aspectRatio=aspect,yfov=y,znear=spec.clip_start,zfar=spec.clip_end))
        else:
            vertical=spec.sensor_fit=='VERTICAL' or (spec.sensor_fit=='AUTO' and aspect<1)
            half=spec.ortho_scale*.5*(aspect if vertical else 1)
            camera=dict(type='orthographic',orthographic=dict(xmag=half,ymag=half/aspect,znear=spec.clip_start,zfar=spec.clip_end))
        node=dict(name=ob.name,camera=len(self.doc['cameras']))
        self.doc['cameras'].append(dict(name=ob.name,**camera))
        i=len(self.doc['nodes']);self.doc['nodes'].append(node)
        self.doc['nodes'][parent]['children'].append(i)
        if ob.animation_data:
            v,_=evaluate(ob,None,self.frames)
            node['translation']=v[0,:3].tolist();node['rotation']=v[0,3:7].tolist()
            self.channel(i,'translation',v[:,:3]);self.channel(i,'rotation',v[:,3:7])
        else:
            node['translation']=list(ob.location)
            q=ob.matrix_world.to_quaternion();node['rotation']=[q.x,q.y,q.z,q.w]
    def save(self,path,name):
        g=self.doc
        if not g['cameras']:del g['cameras']
        g['animations']=[dict(name=name,channels=self.channels,samplers=self.samplers)]
        while len(self.data)%4:self.data.append(0)
        g['buffers']=[dict(byteLength=len(self.data))]
        content=json.dumps(g,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode('utf8')
        content+=b' '*(-len(content)%4)
        with path.open('wb') as f:
            f.write(struct.pack('<4sIIII',b'glTF',2,28+len(content)+len(self.data),len(content),0x4E4F534A))
            f.write(content);f.write(struct.pack('<II',len(self.data),0x004E4942));f.write(self.data)
        print(path.name,len(g['nodes']),'nodes',len(self.channels),'channels',len(self.data),'bytes',flush=True)
def export(s):
    edition=s['Edition'];take=s.get('Take',edition)
    title={'town':'Lantern Post','typing':'Unsloth at the Moonlander','duo':'Duolingo · Air mail','march':'Composer and FrankenPHP','tailwind':'PHP · Tailwind','saddle':'GitHub and Ollama','greeting':'Seven strides','mite':'The Paper Mite','bugs':'Uncaught exceptions','kraken':'The Great Pull Request','cve':'CVE encounter'}[take]
    path={'town':HOME/'lantern-post.glb','typing':HOME/'unsloth.glb','duo':HOME/'duolingo.glb','march':HOME/'composer-frankenphp.glb','tailwind':HOME/'php-balloons.glb','saddle':HOME/'github-ollama.glb','greeting':HOME/'github-ollama-loop.glb','mite':HOME/'paper-mite.glb','bugs':HOME/'lantern-post-bugs.glb'}.get(take,CACHE/'studio'/(take+'.harbour.glb'))
    pack=Portable(s,title)
    records={o['Part']:o for o in s.objects if 'Part' in o}
    keys={o.parent['Part']:o.data.shape_keys for o in s.objects if o.type=='MESH' and o.data.shape_keys and o.parent and 'Part' in o.parent}
    count=len(pack.source[edition]['nodes'])
    extra=json.loads(b.data.texts[s['Reel']].as_string())['extra'] if 'Reel' in s else []
    ids={}
    for i in sorted(records):
        obj=records[i]
        parent=ids[obj.parent['Part']] if obj.parent else 0
        member=(edition,i) if i<count else extra[i-count].get('part')
        ids[i]=pack.actor(obj,member,i,parent,keys.get(i))
    if take=='town':
        from watch_export import assemble
        assemble(pack,s,ids[s.objects['Signal station']['Part']])
    s.frame_set(1)
    for c in [s.camera]+[o for o in s.objects if o.type=='CAMERA' and o!=s.camera]:
        aspect=s.render.resolution_x/s.render.resolution_y if c==s.camera else (16/9 if c.animation_data else 1.5)
        pack.camera(c,aspect)
    pack.save(path,title)
if __name__=='__main__':
    assert b.app.background and b.data.filepath
    export(b.context.scene)
