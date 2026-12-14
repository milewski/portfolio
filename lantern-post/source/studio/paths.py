"""Relink packed media and remove workstation paths from Blender publications.

Only prepared Blender publications are eligible for writeback. Reopen and
compare every staged copy before replacing a file. No external media is read
from paths embedded in a master.
"""
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import bpy as b

HOME=Path(__file__).resolve().parents[2]
STUDIES=HOME/'studies'
sys.path.insert(0,str(HOME/'source'))
from archive import BLENDS, MODELS
from studio import blend_metadata

def publications():
    for name in BLENDS:
        yield HOME/(name+'.blend')
    for name in MODELS:
        yield STUDIES/'studio'/(name+'.model.blend')
    for name in ('postmark','cve.motion','kraken.motion'):
        yield STUDIES/'studio'/(name+'.blend')
    for name in ('actor','sheets'):
        yield STUDIES/'theatre'/(name+'.blend')

def portable(path,dest):
    return '//'+Path(os.path.relpath(path,dest.parent)).as_posix()

def metadata_paths(dest,sources,media):
    """Resolve records by the basename of a shipped file only."""
    def replacement(kind,old):
        if kind==b'FileSelectParams':return '//'
        if not old:return ''
        if kind==b'Strip':return portable(STUDIES,dest)+'/'
        name=old.rsplit('/',1)[-1]
        if kind==b'LibraryWeakReference':
            # The rider editions append a selection from a temporary master.
            # The data is local. No external file is needed after appending.
            if name=='rider.blend':return ''
            if name in sources:return portable(sources[name],dest)
        if kind in (b'ImagePackedFile',b'Image',b'bSound') and name in media:
            return media[name]
        raise ValueError(f'Unexpected {kind.decode()} reference in {dest.name}')
    return replacement

def inspect(dest,edit=False):
    if len(b.data.libraries):raise ValueError(f'{dest.name} has an external library')
    media={}
    references=0
    for bank in (b.data.images,b.data.sounds):
        for data in bank:
            if not data.users or not data.filepath:continue
            if isinstance(data,b.types.Image) and data.source!='FILE':continue
            if not data.packed_file:raise ValueError(f'Unpacked media {data.name} in {dest.name}')
            stored=data.filepath.replace('\\','/')
            name=stored.rsplit('/',1)[-1]
            parent=STUDIES/'studio' if isinstance(data,b.types.Image) else STUDIES
            if name=='miniature.png' and dest.name in ('signal-watch.blend','lantern-post.blend'):
                # The portrait is embedded. Do not require (or publish) a loose photo.
                if data.packed_file.data not in (HOME/'signal-watch.glb').read_bytes():
                    raise ValueError(f'Stale miniature in {dest.name}')
                target='//miniature.png'
            else:
                if not name.endswith(('-score.wav','-print.png')):raise ValueError(name)
                expected=parent/name
                if data.packed_file.data!=expected.read_bytes():raise ValueError(f'Stale media {name} in {dest.name}')
                target=portable(expected,dest)
            if stored!=target and not edit:raise ValueError(f'Non-portable path to {data.name} in {dest.name}')
            media[name]=target
            references+=1
    return media,(references,len(b.data.objects),len(b.data.actions),len(b.data.scenes))

def main(write):
    assert b.app.background
    def load(file):
        b.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
    total=count=edited=0
    with TemporaryDirectory(dir=STUDIES,prefix='relocate-') as folder:
        staged=[]
        sources={file.name:file for file in publications()}
        for file in sources.values():
            if not file.resolve().is_relative_to(HOME) or file.is_symlink():raise ValueError(file)
            load(file)
            media,info=inspect(file,write)
            # Editing just the path arrays also preserves unlinked study props
            # that Blender would discard on a normal Save As.
            copy=Path(folder)/file.name
            resolve=metadata_paths(file,sources,media)
            changed=blend_metadata.clean(file,copy if write else None,resolve)
            if changed:
                load(copy)
                after=inspect(file)[1]
                if after!=info:raise ValueError(f'Missing data in {file.name} {info} vs {after}')
                blend_metadata.clean(copy,None,resolve)
                staged.append((copy,file))
                edited+=1
            print('Checked',file.name,info,'relinked' if changed else 'ready',flush=True)
            total+=info[0];count+=1
        b.ops.wm.read_factory_settings(use_empty=True)
        for copy,file in staged:copy.replace(file)
    print(count,'Blender files,',total,'packed media references,',edited,'files updated.',flush=True)

if __name__=='__main__':
    main('relink' in sys.argv)
