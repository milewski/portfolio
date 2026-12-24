"""Pack the finished editions and their reproducible source, then verify each member."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
import sys
import json

BASE=Path(__file__).resolve().parents[1]
ARCHIVE=BASE/'lantern-post-project.zip'
PAIR=BASE/'github-ollama-assets.zip'
BALLOONS=BASE/'php-balloons-assets.zip'
DUO=BASE/'duolingo-assets.zip'
MARCH=BASE/'composer-frankenphp-assets.zip'
CACHE=BASE/'studies'
MANIFEST=BASE/'SHA256SUMS'
MODELS=('town','mite','swarm','rush')
TAKES=('cve','bugs','kraken')
BLENDS=('lantern-post','paper-mite','compose-kraken','github-ollama','github-ollama-loop','php-balloons','duolingo','composer-frankenphp','signal-watch','digital-haven','unsloth','digital-realm','mini-me','print-shop','orbit','promenade',*('lantern-post-'+n for n in TAKES))
MEDIA=('lantern-post','lantern-post-drone','lantern-post-concert','lantern-post-duo','lantern-post-march','lantern-post-haven','lantern-post-typing',*('lantern-post-'+n for n in TAKES))
# Ship the complete code directories, including the early motion studies.
# Keep local dependencies, backups and personal reference material out.
def source_files():
    for directory,types in [('source',{'.py','.json','.svg','.txt','.npz'}),('web',{'.js','.mjs','.json','.html','.css'})]:
        root=BASE/directory
        for path in sorted(root.rglob('*') if directory=='source' else root.iterdir()):
            if path.suffix not in types or not path.is_file():continue
            if '__pycache__' in path.parts or path.name.startswith('.'):continue
            yield path

def contents():
    yield from source_files()
    yield CACHE/'zip-check.py'
    yield CACHE/'topology.json'
    for utility in ('portrait.py','geometry.mjs'):yield CACHE/'balloon-proofs'/utility
    for draft in ('A','B','C'):
        for width in (9,16,32):yield CACHE/'balloon-proofs'/f'escape-{draft}-{width}.jpg'
    for doc in ('README.md','lantern-post.html','lantern-post.png','lantern-post-banner.png',
                'lantern-post-banner@2x.png','lantern-post-banner-close.png','lantern-post-ultrawide.png',
                'unsloth.webp','unsloth-loop.webp','unsloth.png','unsloth-puzzled.png','unsloth-warning.png','unsloth-angry.png',
                'compose-kraken.png','digital-haven.png','github-ollama.png','github-ollama.webp','github-ollama-loop.webp',
                'php-balloons.png','php-balloons.webp','php-balloons-loop.webp',
                'php-balloons-canal.png','php-balloons-canal@2x.png',
                'duolingo.png','duolingo.webp','duolingo-loop.webp','duolingo-flight.png','duolingo-flight@2x.png',
                'composer-frankenphp.png','composer-frankenphp.webp','composer-frankenphp-loop.webp',
                'composer-frankenphp-parade.png','composer-frankenphp-parade@2x.png',
                'github-ollama-bridge.png','github-ollama-bridge@2x.png',*('lantern-post-'+t+'.png' for t in TAKES)):
        yield BASE/doc
    for names,extensions in [(BLENDS,('.blend','.glb')),(MEDIA,('.mp4','.mp3'))]:
        for stem in names:
            for ext in extensions:yield BASE/(stem+ext)
    for album,number in [('portraits',99),('incident-stills',12),('bugs-stills',12),('kraken-stills',12)]:
        yield BASE/album/'index.html'
        # Select the exposure names from the published album. Old proofs
        # such as the retired fourth-fan angle can stay on the artist's disk.
        images=sorted((BASE/album).glob('[0-9][0-9]-*.png'))
        if album=='portraits':
            import re
            keys=re.findall(r'^\s*\["([0-9]{2}-[a-z0-9-]+)"', (BASE/'web/frames.js').read_text(encoding='utf8'),re.M)
            images=[BASE/album/(key+'.png') for key in keys]
        if [int(p.name[:2]) for p in images]!=list(range(1,number+1)):
            raise RuntimeError(f'Expected {number} unique prints in {album}')
        yield from images
    # The early studies are independent, retained exports. Limit the
    # public album to the exact paths selected by the gallery builder.
    for book,count in (('rider-studies',320),('balloon-studies',343),('duo-studies',209),('march-studies',320)):
        album=BASE/book
        yield album/'index.html'
        paths=json.loads((album/'files.json').read_text(encoding='utf8'))
        if len(paths)!=count:raise ValueError(f'Expected {count} studies in {book}')
        for row in paths:
            dest=album/row
            if not dest.resolve().is_relative_to(album) or dest.suffix not in {'.png','.jpg','.webp'}:raise ValueError(row)
            yield dest
        yield album/'files.json'
    for name in ('locations.json','locations.wav','locations.mp3'):yield CACHE/'audio'/name
    for name in json.loads((CACHE/'audio'/'locations.json').read_text(encoding='utf8')):
        if not name.isascii() or not name.isalnum():raise ValueError(name)
        yield CACHE/'audio'/'effects'/(name+'.wav')
    yield BASE/'lantern-post-ambience.mp3'
    for take in ('town','drone','concert','duo','march','haven','typing','ambience',*TAKES):yield CACHE/(take+'-score.wav')
    for lens in ('town','drone','concert','ollama','rabbitmq','elephpant','duo','march','haven','typing'):yield CACHE/(lens+'-camera.json')
    for item in ('tail','chin','gasp','mona'):
        yield CACHE/'control'/(item+'.npy')
        yield CACHE/(item+'.npy')
    for side in ('left','right'):yield CACHE/('duo-'+side+'.npy')
    yield CACHE/'trumpet.npy'
    yield CACHE/'ceiling.bin'
    for kind in MODELS:
        folder=CACHE if kind=='town' else CACHE/kind
        for p in ('mesh.json','mesh.dat','world.bin','world.json'):yield folder/p
        for p in ('model.blend','layout.json'):yield CACHE/'studio'/f'{kind}.{p}'
    for p in ('poses.dat','poses.json'):yield CACHE/'typing-loop'/p
    for kind in ('town','mite','typing',*TAKES):
        folder=CACHE if kind=='town' else CACHE/('mite' if kind=='mite' else 'story-'+kind)
        for p in ('poses.dat','poses.json'):yield folder/p
        if kind in TAKES:
            for p in ('camera.json','stage.json'):yield folder/p
    for kind in ('town','mite',*TAKES,'air','post','alarm','confetti','dolly','typing'):
        yield CACHE/'studio'/(kind+'.reel')
    for kind in ('cve','kraken'):
        for p in ('.motion.blend','-print.png','.harbour.glb'):yield CACHE/'studio'/(kind+p)
    yield CACHE/'studio'/'postmark.blend'
    for base in ('actor','sheets'):
        for ext in ('.blend','.glb'):yield CACHE/'theatre'/(base+ext)
    for report in ('pacing','incident-pacing','kraken-pacing','bugs-pacing'):
        path=CACHE/(report+'.json')
        if path.is_file():yield path

def digest(stream):
    h=sha256()
    for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
    return h.hexdigest()

def checksums(paths,check=False):
    # This works on a plain Git checkout, with no ZIP, GPU or Blender.
    if check:
        wanted={}
        for row in MANIFEST.read_text(encoding='ascii').splitlines():
            stamp,key=row.split('  ',1)
            if key in wanted:raise ValueError('Duplicate checksum '+key)
            wanted[key]=stamp
    rows=[]
    for p in paths:
        if not p.is_file() or not p.resolve().is_relative_to(BASE):raise FileNotFoundError(p)
        key=p.relative_to(BASE).as_posix()
        with p.open('rb') as stream:
            if stream.read(43).startswith(b'version https://git-lfs.github.com/spec/v1'):
                raise RuntimeError('Run git lfs pull before checking or packaging '+key)
            stream.seek(0)
            stamp=digest(stream)
        if check and wanted.pop(key,None)!=stamp:raise ValueError('Checksum mismatch for '+key)
        rows.append(stamp+'  '+key+'\n')
    if check:
        if wanted:raise RuntimeError('Missing from checkout '+next(iter(wanted)))
        print('Verified',len(rows),'production files against SHA256SUMS.',flush=True)
    else:
        MANIFEST.write_bytes(''.join(rows).encode('ascii'))

def verify(archive,files):
    with ZipFile(archive) as z:
        if sorted(z.namelist())!=sorted(files):raise ValueError('Unexpected archive contents')
        for name,path in files.items():
            with z.open(name) as member,path.open('rb') as source:
                if digest(member)!=digest(source):raise ValueError('Bad copy of '+name)
    with archive.open('rb') as f:
        stamp=digest(f)
    print(f'Verified {len(files)} files. {archive.stat().st_size:,} bytes. SHA256 {stamp}',flush=True)
    return stamp

def pair():
    # A small, self-contained handoff for use outside the village.
    for stem in ('github-ollama','github-ollama-loop'):
        for ext in ('.blend','.glb','.webp'):
            yield BASE/(stem+ext)
    yield BASE/'github-ollama.png'

def balloons():
    for suffix in ('.blend','.glb','.png','.webp','-loop.webp','-canal.png','-canal@2x.png'):
        yield BASE/('php-balloons'+suffix)

def duo():
    for suffix in ('.blend','.glb','.png','.webp','-loop.webp','-flight.png','-flight@2x.png'):
        yield BASE/('duolingo'+suffix)

def march():
    for suffix in ('.blend','.glb','.png','.webp','-loop.webp','-parade.png','-parade@2x.png'):
        yield BASE/('composer-frankenphp'+suffix)

def pack(archive,paths):
    files={}
    for p in paths:
        if not p.is_file() or not p.resolve().is_relative_to(BASE):raise FileNotFoundError(p)
        key=p.relative_to(BASE).as_posix()
        if key in files:raise ValueError('Duplicate '+key)
        files[key]=p
    if '--verify' in sys.argv:
        expected=verify(archive,files)
        if archive.with_suffix('.zip.sha256').read_text().split()[0]!=expected:
            raise ValueError('Archive hash mismatch')
        return
    if '--list' in sys.argv:
        for key in files:print(key)
        print(len(files),'files',sum(p.stat().st_size for p in files.values()),'bytes')
        return
    temp=archive.with_suffix('.zip.building')
    with ZipFile(temp,'w',compression=ZIP_DEFLATED,compresslevel=5,allowZip64=True) as z:
        for name,p in files.items():
            mode=ZIP_STORED if p.suffix in {'.mp4','.mp3','.png','.jpg','.webp','.blend'} else ZIP_DEFLATED
            z.write(p,name,compress_type=mode)
    stamp=verify(temp,files)
    temp.replace(archive)
    archive.with_suffix('.zip.sha256').write_text(stamp+'  '+archive.name+'\n',encoding='ascii')

if __name__=='__main__':
    if '--pair' in sys.argv:pack(PAIR,pair())
    elif '--balloons' in sys.argv:pack(BALLOONS,balloons())
    elif '--duo' in sys.argv:pack(DUO,duo())
    elif '--march' in sys.argv:pack(MARCH,march())
    else:
        files=list(contents())
        if '--check-files' in sys.argv:checksums(files,True)
        else:
            if '--list' not in sys.argv:checksums(files,'--verify' in sys.argv)
            if MANIFEST.exists():files.append(MANIFEST)
            pack(ARCHIVE,files)
