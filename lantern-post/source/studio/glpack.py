"""Small GLB container tools for Blender's skinned actors."""
from pathlib import Path
import json,struct

def read(path):
    with path.open('rb') as f:
        sig,version,n,j,kind=struct.unpack('<4sIIII',f.read(20))
        assert sig==b'glTF' and version==2 and kind==0x4e4f534a
        doc=json.loads(f.read(j))
        size,kind=struct.unpack('<II',f.read(8));assert kind==0x004e4942
        raw=f.read(size);assert len(raw)==size and f.tell()==n
    return doc,raw

def write(file,doc,data):
    data+=b'\x00'*(-len(data)%4)
    doc['buffers']=[{'byteLength':len(data)}]
    content=json.dumps(doc,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
    content+=b' '*(-len(content)%4)
    with file.open('wb') as f:
        f.write(struct.pack('<4sIIII',b'glTF',2,28+len(content)+len(data),len(content),0x4e4f534a))
        f.write(content);f.write(struct.pack('<II',len(data),0x004e4942));f.write(data)

def promote_skins(doc):
    # Blender puts arm meshes next to the skeleton under a common identity
    # handle. In glTF their placement must come exclusively from the bones.
    targets={ch['target'].get('node') for a in doc.get('animations',[]) for ch in a['channels']}
    for sc in doc['scenes']:
        roots=sc['nodes']
        for idx in list(roots):
            parent=doc['nodes'][idx]
            moved=[i for i in parent.get('children',[]) if 'skin' in doc['nodes'][i]]
            if not moved:continue
            assert idx not in targets and not any(k in parent for k in ('translation','scale','rotation','matrix')),parent
            for j in moved:parent['children'].remove(j);roots.append(j)
            if not parent['children']:del parent['children']

def finish(path):
    doc,data=read(path)
    promote_skins(doc)
    write(path,doc,data)

def add_harbour(stage,harbour,out):
    """Carry a second standard glTF scene for editors without Blender's compositor.

    Only merge the known portable.py dialect. The first scene is the foreground
    with a printed still. The second contains the live backing action and camera.
    Each animation is scoped to its own copy of the nodes.
    """
    doc,raw=read(stage)
    promote_skins(doc)
    bg,more=read(harbour)
    tables={'cameras','scenes','nodes','meshes','materials','accessors','bufferViews','animations'}
    assert not set(bg)-tables-{'asset','scene','buffers'}
    off={name:len(doc.get(name,[])) for name in tables}
    def shift(obj,field,target):
        if field in obj:obj[field]+=off[target]
    for view in bg['bufferViews']:
        view['byteOffset']=len(raw)+view.get('byteOffset',0)
    for attr in bg['accessors']:
        assert 'sparse' not in attr
        shift(attr,'bufferView','bufferViews')
    for m in bg['meshes']:
        for p in m['primitives']:
            shift(p,'material','materials')
            shift(p,'indices','accessors')
            for row in [p['attributes'],*p.get('targets',[])]:
                for k in row:row[k]+=off['accessors']
    for n in bg['nodes']:
        shift(n,'mesh','meshes');shift(n,'camera','cameras')
        if 'children' in n:n['children']=[i+off['nodes'] for i in n['children']]
    for s in bg['scenes']:
        s['nodes']=[i+off['nodes'] for i in s['nodes']]
        s['name']+=' · Harbour'
    for a in bg['animations']:
        a['name']+=' · Harbour'
        for row in a['channels']:shift(row['target'],'node','nodes')
        for sm in a['samplers']:
            for k in ('input','output'):shift(sm,k,'accessors')
    for name in sorted(tables):
        if name in bg:doc.setdefault(name,[]).extend(bg[name])
    write(out,doc,raw+more)
    print(out.name,len(doc['nodes']),'nodes',len(doc['animations']),'animations',flush=True)
