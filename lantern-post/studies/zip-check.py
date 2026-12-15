from pathlib import Path
import tempfile,subprocess,zipfile,sys,re,hashlib,os,json
root=Path.cwd().resolve()
test=(root/'studies').resolve()
assert test.parent==root and test.is_dir()
def sha(p):
    with p.open('rb') as s:return hashlib.file_digest(s,'sha256').hexdigest()
with tempfile.TemporaryDirectory(dir=test,prefix='zip-proof-') as name:
    q=Path(name).resolve()
    assert q.parent==test and q.name.startswith('zip-proof-')
    with zipfile.ZipFile('lantern-post-project.zip') as z:
        for item in z.namelist():
            assert (q/item).resolve().is_relative_to(q),item
        z.extractall(q)
    print('Extracted',q.name,flush=True)
    guide=(q/'README.md').read_text(encoding='utf8')
    links=0
    for ref in re.findall(r"\]\(([^)]+)\)",guide):
        if ref.startswith('http'):continue
        link=re.split(r'[?#]',ref)[0]
        assert (q/link).exists(),link
        links+=1
    print('Verified',links,'relative paths',flush=True)
    def execute(*cmd):
        subprocess.run(list(cmd),cwd=q,check=True,env={**os.environ,'PYTHONUTF8':'1'})
    execute(sys.executable,'source/build.py','check-files')
    old=sha(q/'lantern-post.html')
    before={p.relative_to(q):sha(p) for p in (q/'studies'/'audio').rglob('*') if p.is_file()}
    takes=len(json.loads((q/'studies'/'audio'/'locations.json').read_text(encoding='utf8')))
    assert takes==144 and len(before)==takes+3,len(before)
    execute('uv','run','--no-project','--python','3.12','--with-requirements','source/requirements.txt','python','source/sound/record.py')
    assert all(sha(q/p)==s for p,s in before.items())
    print(f'Regenerated all {takes} individual WAVs plus master, index and embedded sound bank',flush=True)
    desk=[q/'unsloth.glb',q/'studies'/'studio'/'typing.reel']
    desk_before=[sha(p) for p in desk]
    harbor=sha(q/'digital-haven.glb')
    execute(sys.executable,'source/build.py','setup','haven-export','typing-export','viewer')
    assert [sha(p) for p in desk]==desk_before
    print('Byte-identical desk and reactions from the editable Blender file',flush=True)
    assert sha(q/'digital-haven.glb')==harbor
    print('Byte-identical harbour from the editable Blender file',flush=True)
    assert sha(q/'lantern-post.html')==old==sha(root/'lantern-post.html')
    print('Byte-identical standalone from distributed Blender reels and sources',flush=True)
    for book,count,options in (('rider-studies',320,[]),('balloon-studies',343,['--balloons']),('duo-studies',209,['--duo']),('march-studies',320,['--march'])):
        album=q/book
        names=json.loads((album/'files.json').read_text(encoding='utf8'))
        assert len(names)==len(set(names))==count
        expected={p:sha(album/p) for p in ['index.html','files.json',*names]}
        execute('node','web/ride-studies.mjs',*options)
        assert all(sha(album/path)==stamp for path,stamp in expected.items())
        print(f'Regenerated {book} from the archived renders, all {count} originals and both indexes byte-identical.',flush=True)
    execute(sys.executable,'source/build.py','verify')
    print('Rebuilt and verified the extracted project. All tests passed.',flush=True)
