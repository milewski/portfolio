"""Local builds for Lantern Post. See the root README for the editing workflow.

No daemon or network service is started. Blender always runs a disposable
background process. The default target rebuilds only the standalone viewer.
"""
from __future__ import annotations
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
BLENDER=os.environ.get('BLENDER') or shutil.which('blender') or (
    'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe')
MODEL=('town','mite','rush','swarm')
SCENES=('cve','bugs','kraken')
MASTER={'town':'lantern-post.blend','mite':'paper-mite.blend','bugs':'lantern-post-bugs.blend',
        **{key:'studies/studio/'+key+'.motion.blend' for key in ('kraken','cve')}}
UV=['uv','run','--no-project','--python','3.12','--with-requirements','source/requirements.txt','python']
CACHE=ROOT/'studies'
DRY=False

def run(*cmd):
    line=list(map(str,cmd))
    print('>',subprocess.list2cmdline(line),flush=True)
    if not DRY:
        subprocess.run(line,cwd=ROOT,env={**os.environ,'PYTHONUTF8':'1'},check=True)

def node(name,*args):
    run('node','web/'+name+'.mjs',*args)

def studio(path,*args,file=None):
    run(BLENDER,'--background',file or '--factory-startup','--python-exit-code','1',
        '--python','source/'+path+'.py','--',*args)

def model(kind):
    return 'studies/studio/'+kind+'.model.blend'

def setup():
    """Install the two small Blender imports alongside the project."""
    run(shutil.which('npm') or 'npm','--prefix','web','ci','--no-audit','--no-fund')
    run('uv','pip','install','--target','studies/blender-deps','--no-deps',
        '--python-version','3.13','shapely==2.2.0','fonttools==4.69.1')

def audio():
    for script in ('sound/record','foley','buzz','ink_music'):
        run(*UV,'source/'+script+'.py')

def surface(kind):
    studio('studio/writeback',file=model(kind))
    run(*UV,'source/sun.py',kind,'final')

def sculpt():
    node('symbols')
    for kind in MODEL:
        studio('blender',kind)
        surface(kind)
    studio('blender','audit')

def sea():
    studio('direct','actor','web')
    studio('flats')
    studio('studio/showcase','glb','render',file='studies/theatre/actor.blend')

def actions():
    # The first take of the walking and flight actions supplies actual
    # source positions to the audio recorder, before the masters are packed.
    for flags in ((),('mite',)):
        node('clips',*flags)
    run(*UV,'source/dolly.py')
    studio('studio/motion','review','blocking',file=model('town'))
    studio('studio/reel','audit',file='studies/studio/town.motion.blend')
    node('stamp-sound','town','drone','concert','duo','march','ambience')
    for kind in ('town','mite'):
        studio('studio/motion','final',file=model(kind))
        studio('studio/reel','audit',file=MASTER[kind])
    studio('studio/postmark',file=MASTER['mite'])
    for kind in SCENES:
        node('episode',kind)
        studio('studio/cut',kind,'final',file=model('town'))
        studio('studio/reel','audit',file=MASTER[kind])

def typing():
    node('typing-study')
    studio('studio/typing',file=model('town'))
    typing_export('audit')

def typing_export(*flags):
    studio('studio/typing','export',*flags,file='unsloth.blend')

def saddle():
    studio('studio/saddle_print',file=MASTER['town'])

def greeting():
    studio('studio/ride_loop',file='github-ollama.blend')

def balloons():
    studio('studio/balloon_print',file=MASTER['town'])

def duo():
    studio('studio/duo_print',file=MASTER['town'])

def march():
    studio('studio/march_print',file=MASTER['town'])

def watch_export():
    studio('studio/watch','export',file='signal-watch.blend')

def watch_install():
    watch_export()
    studio('studio/watch','install',file=MASTER['town'])
    studio('studio/portable',file=MASTER['town'])
    studio('studio/paths','relink')

def haven():
    studio('studio/haven')
    studio('studio/paths','relink')

def haven_still():
    studio('studio/haven','still',file='digital-haven.blend')

def haven_export():
    studio('studio/haven','export',file='digital-haven.blend')

def haven_film():
    node('stamp-sound','haven')
    node('film','haven')

def typing_stills():
    studio('studio/typing','prints',file='unsloth.blend')

def typing_loop():
    node('typing-loop')
    studio('studio/typing','loop',file='unsloth.blend')

def typing_film():
    node('stamp-sound','typing')
    node('film','typing')

# The five editable side scenes have independent native takes. A normal
# export reads edits from disk. Restoring a model is a separate operation.
EXTRAS={
    'promenade':('promenade',()),
    'print-shop':('toys',('shop',)),
    'orbit':('toys',('orbit',)),
    'digital-realm':('realm',()),
    'mini-me':('mini_stage',()),
}

def extras(draft=False):
    for name,(script,flags) in EXTRAS.items():
        if draft:studio('studio/'+script,*flags)
        else:studio('studio/'+script,'export',file=name+'.blend')

def topology():
    studio('studio/topology','--sources','--strict','--report','studies/topology.json')

def export():
    extras()
    typing()
    watch_export()
    haven_export()
    saddle()
    greeting()
    balloons()
    duo()
    march()
    for path in MASTER.values():
        studio('studio/portable',file=path)
    node('pack','--trial')
    for kind,base in [('kraken','theatre/actor'),('cve','studio/postmark')]:
        node('cve-film',kind,'plates')
        studio('studio/theatre',kind,'master','glb',file='studies/'+base+'.blend')
    studio('studio/paths','relink')

def pictures():
    typing_stills()
    typing_loop()
    haven_still()
    node('artwork')
    for kind in SCENES:
        node('cve-film',kind,'stills')
    node('gallery')
    for flags in ((),('--balloons',),('--duo',),('--march',)):
        node('ride-studies',*flags)

def films():
    node('film')
    node('film','drone')
    node('film','concert')
    node('film','duo')
    node('film','march')
    haven_film()
    typing_film()
    for kind in SCENES:
        node('cve-film',kind,'film')

def verify():
    run(sys.executable,'source/sound/takes.py','--verify')
    studio('studio/paths')
    studio('verify_blender',file=MASTER['town'])
    studio('verify_mite',file=MASTER['mite'])
    studio('verify_saddle',file='github-ollama.blend')
    studio('verify_saddle',file='github-ollama-loop.blend')
    studio('verify_balloons',file='php-balloons.blend')
    studio('verify_duo',file='duolingo.blend')
    studio('verify_march',file='composer-frankenphp.blend')
    studio('verify_watch',file='signal-watch.blend')
    node('watch-fit')
    studio('verify_haven',file='digital-haven.blend')
    studio('studio/promenade_check',file='promenade.blend')
    studio('studio/workstation_check',file=MASTER['town'])
    studio('verify_design_quay',file=model('town'))
    for script in ('bridge-sound','u1-test','low-water-check','ferris-check','rotor-test','keeper-check','toys-test','realm-test'):
        node(script)
    node('promenade-check','--lanes')
    node('footpaths-test','--geometry','--sweep')
    node('toys-clearance')
    topology()
    for script in ('typing-check','typing-sound','editor-check','haven-check','haven-sound','lock-camera-check'):
        node(script)
    for script in ('validate','verify-glb','verify-saddle','verify-greeting','verify-duo','verify-march','march-check','duo-airspace','ride-studies-check','verify-mite','flight-test','freight-check','walk-check',
                   'festival-check','concert-check','opening-check','contact-sound','propagation-check','sound-check','spatial-check','flight-check','orbit-check','riverbed-check'):
        node(script)
    node('ride-studies-check','--balloons')
    node('ride-studies-check','--duo')
    node('ride-studies-check','--march')

    node('clearance',60,'only=marshal|flukes|hoist|crane')
    for flags in ((),('typing',)):
        node('clearance',60,*flags,'only=stool|ultragear')
    # Rehearse the actual saved reactions off their original marks. The
    # first scare catches the riders mid-stride, the second a full deck.
    node('clearance',60,'incident=0','live','only=whiskers|cheeks|hoist|siblings|lastPair|ducklings|wildlife')
    node('clearance',60,'incident=35.5','live','only=marshal|hoist|flukes|crane')
    # Check the grip and baton on the organ stage and during the return
    # to the saddle, with a different contact phase in each emergency.
    node('clearance',120,'incident=42','live','only=festival gesture|festival baton|march boots|march arms')
    node('clearance',120,'bugs=5.108','only=festival gesture|festival baton|festival hooves|festival orbit|festival rope|march|saddles|carrier')
    node('clearance',120,'bugs=5.108','lens','full')

def test_viewer():
    for script in ('check','wide','watch-check','portal-check','character-check','typing-player','walk-player','toys-check','realm-check','playback','incident-check','incident-transport'):
        node(script)
    node('incident-auto','--ambience')

def contacts():
    for args in ((),('incident=42',),('kraken=3.26',)):
        node('clearance',60,*args)
    node('clearance',30,'airspace')
    node('clearance',30,'promenade')
    node('clearance',60,'ears','only=march')

def viewer():
    node('pack','final')

def full():
    audio()
    sculpt()
    sea()
    studio('studio/watch')
    studio('studio/haven')
    extras(draft=True)
    actions()
    export()
    viewer()
    verify()
    pictures()
    films()
    node('media-check')

TASKS={
    'extras':extras,'restore-extras':lambda:extras(draft=True),'topology':topology,
    'setup':setup,'viewer':viewer,'audio':audio,'models':sculpt,'sea':sea,
    'actions':actions,'saddle':saddle,'greeting':greeting,'balloons':balloons,'duo':duo,'march':march,'export':export,'pictures':pictures,'films':films,
    'verify':verify,'test-viewer':test_viewer,'contacts':contacts,'full':full,
    'haven':haven,'haven-export':haven_export,'haven-film':haven_film,'haven-still':haven_still,
    'typing':typing,'typing-export':typing_export,'typing-film':typing_film,'typing-stills':typing_stills,'typing-loop':typing_loop,
    'watch':lambda:studio('studio/watch'),'watch-export':watch_export,'watch-install':watch_install,
    'relink':lambda:studio('studio/paths','relink'),
    'test-media':lambda:node('media-check'),
    'march-archive':lambda:run(sys.executable,'source/archive.py','--march'),
    'duo-archive':lambda:run(sys.executable,'source/archive.py','--duo'),
    'balloon-archive':lambda:run(sys.executable,'source/archive.py','--balloons'),
    'pair-archive':lambda:run(sys.executable,'source/archive.py','--pair'),
    'archive':lambda:run(sys.executable,'source/archive.py'),
    'check-files':lambda:run(sys.executable,'source/archive.py','--check-files'),
    'verify-archive':lambda:run(sys.executable,'source/archive.py','--verify'),
}

def main():
    global BLENDER,DRY
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('tasks',nargs='*',metavar='TARGET',help=', '.join(TASKS))
    p.add_argument('--blender',help='Override the Blender executable')
    p.add_argument('--dry-run',action='store_true',help='Print the commands without executing them')
    args=p.parse_args()
    BLENDER=args.blender or BLENDER
    DRY=args.dry_run
    tasks=args.tasks or ['viewer']
    for task in tasks:
        if task not in TASKS:p.error('Unknown target '+task+'. Choose '+', '.join(TASKS))
    if not DRY:
        for child in ('studio','theatre','control','mite','swarm','rush','audio'):
            (CACHE/child).mkdir(parents=True,exist_ok=True)
    for task in tasks:TASKS[task]()

if __name__=='__main__':
    main()
