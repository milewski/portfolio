"""Run the real scene builders and fail on a repeated print, even on hidden faces."""
import kit,shops
from collections import Counter
seen=Counter()
call=shops.logo
def audited(name,p,w,*args,**kwargs):
    tag=kwargs.get('tag',args[2] if len(args)>2 else name)
    if name in shops.marks:
        seen[name]+=1
    elif len(name)>1 and tag!='ZSA Moonlander':
        seen[' '.join(name.upper().split()).replace(' ','')]+=1
    return call(name,p,w,*args,**kwargs)
shops.logo=audited
import town,traffic
town.landscape()
traffic.bustle()
assert not {k:v for k,v in seen.items() if v>1},seen
# Some brands are sculpts, multi-colour enamel or lettering instead of
# a single vector path. Their individual physical homes are also unique.
places=[x['name'] for x in kit.nodes]
for name in ('Android service','FrankenPHP • parade','Moby Dock','Ferris • engineer',
        'PyTorch • arcade sign','Qwen • pendant','Mona • passenger','Mona • tail','Bitcoin • arcade sign','Solana • arcade sign',
        'ROG Astral • test cradle','Crosshair • bench test','Keychron • 87 switches'):
    assert places.count(name)==1,name
for name in ('PHP • flank lettering','Nova • held sphere','Festival • balloon fan','Festival • lowering arm','Composer • travelling seat'):
    assert places.count(name)==1,name
for name in ('Laravel','Laravel Horizon','Filament','Laravel Telescope','Laravel Pulse'):
    assert places.count('Balloon • '+name)==1 and not seen[name],name
assert not seen['Laravel Nova'] and not seen['PHP']
assert 'Cat / head' not in places
assert not {'Swift','Swallow wing'}.intersection(places)
assert places.count('Duo • language courier')==1 and kit.techs.count('Duolingo')==1
assert [k for k in places if k.startswith('Sticker •')]==['Sticker • '+c for c in '拉斐尔']
for j in range(6):
    assert sum(name=='Hugging Face '+str(j) for _,name,*_ in kit.art)==1
for mark in ('PyTorch','Ollama','jQuery','CorelDRAW','JavaScript','Bitcoin','Solana','<?PHP','Livewire','Inertia','Symfony','Git','GitHub','Tailwind CSS','Blender','Go',
             'ESP32','PlatformIO','NVIDIA','ASUS','Republic of Gamers','TypeScript','pnpm','Grafana'):
    assert seen[mark]==1,mark
assert len(next(n['switches'] for n in kit.nodes if 'switches' in n))==87
assert sum(n['name'].startswith('Astral • ') for n in kit.nodes)==4
print(len(seen),'distinct printed symbols and wordmarks, no duplicates')
print(len(kit.techs)-1,'hover labels, 87 switches, 4 fans, 1 Android')
