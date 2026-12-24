"""A transparent, seamless, seven-stride greeting for an image embed.

Sample the editable rider directly in background Blender. Sync the wave
from the stone bridge and the skip from the square at their planted feet.
The output uses native Blender actions, including the tail's three keys.
No mesh, texture, path or camera motion is reconstructed from an image.
"""
from pathlib import Path
import math
import subprocess
import sys
import bpy as b
import numpy as np
from mathutils import Quaternion
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import action,curves,take,channels,HOME,CACHE
from reel import evaluate
from portable import export
from saddle_print import accelerator

LENGTH=288
STEPS=7
SIZE=768
NAME='github-ollama-loop'
CUT='Seven strides'
FOLDER=CACHE/'rider-proofs'/'greeting'

def phases(rig,old_frames):
    # Arc-length mark at mid-stance, found on the left front sole. Different
    # shots have different speeds. Interpolate in steps, not absolute time.
    foot=next(o for o in rig.children_recursive if o.name=='Hoof')
    track=evaluate(foot,None,old_frames)[0]
    y=track[:,1]+.371
    idx=np.where((y[:-1]<=0)&(y[1:]>0)&(np.abs(track[1:,3])<.001))[0]
    marks=idx-y[idx]/(y[idx+1]-y[idx])
    start=np.argmin(abs(marks-40.71*60))
    turn=np.argmin(abs(marks-20.46*60))
    assert abs(marks[start]/60-40.71)<.1 and abs(marks[turn]/60-20.46)<.1
    seconds=np.arange(LENGTH+1)/60
    u=seconds/seconds[-1]
    phase=.507+STEPS*u+.029*np.sin(math.tau*u)+.014*np.sin(2*math.tau*u)
    def sample(n):return np.interp(n,np.arange(len(marks)),marks)
    # Two sections overlap, each with the same support diagonal at either
    # end of the dissolve. Hide the time wrap in the other section.
    close=sample(start+np.where(u<.5,phase,phase-STEPS))
    greet=sample(turn+phase)
    step=sample(start+phase%1)
    def ease(a,b):
        f=np.clip((seconds-a)/(b-a),0,1)
        return f*f*(3-2*f)
    weight=ease(.362,.952)-ease(4.214,4.692)
    return step,close,greet,weight[:,None]

def sample(a,frames):
    low=np.floor(frames).astype(int)
    return a[low]+(frames-low)[:,None]*(a[low+1]-a[low])

def greet(scene):
    rig=scene.objects['Express • Ollama']
    old_frames=scene.frame_end+1
    step,close,bridge,mix=phases(rig,old_frames)
    previous=[]
    bones=sorted([o for o in rig.children_recursive if o.get('Channel')],key=lambda o:o.name)
    for o in bones:
        skin=next((c.data.shape_keys for c in o.children if c.type=='MESH' and c.data.shape_keys),None)
        old,_=evaluate(o,skin,old_frames)
        if o.get('Channel') in ('Hoof','Ollama • knee'):
            v=sample(old,step)
        else:
            first=sample(old,close)
            second=sample(old,bridge)
            # Use the shortest quaternion path even across a change of shot.
            second[(first[:,3:7]*second[:,3:7]).sum(axis=1)<0,3:7]*=-1
            v=first+(second-first)*mix
        if o['Channel']=='Mona • hold' and o.location.x>0:
            # The studio lens looks along the axis of the ordinary salute.
            # Open it into a short side wave so the paw clears the face.
            for k,row in enumerate(v):
                high=max(0,min(1,(row[8]-1)/.381))
                swing=high*high*(3-2*high)
                if swing<=0:continue
                twist=1.242+.151*math.sin((k-148)*.211)
                row[8]+=swing*.384
                q=Quaternion((row[6],*row[3:6]))
                nod=.219+.058*math.cos((k-142)*.213)
                q=Quaternion((0,0,1),swing*twist)@q@Quaternion((1,0,0),swing*nod)
                row[3:7]=[q.x,q.y,q.z,q.w]
        if o['Channel']=='Mona • whiskers' and o.location.x>0:
            # Sweep the fine ends above the paw during the salute.
            for k,row in enumerate(v):
                f=max(0,min(1,(k-123)/14,(199-k)/14))
                arc=f*f*(3-2*f)
                q=Quaternion((row[6],*row[3:6]))@Quaternion((0,1,0),-.226*arc)
                row[3:7]=[q.x,q.y,q.z,q.w]
        if o['Channel']=='Ollama • watch':
            # Preserve the entire blink while blending the two takes.
            last=np.abs(bridge/60-21.57)<.235
            v[last]=sample(old,bridge[last])
        if o['Channel'] in ('Mona • eye','Mona • lash'):
            # The bridge wink comes first. Follow it with a quick shared
            # blink before the last step, outside the crossfade.
            mask=np.abs(np.arange(LENGTH+1)/60-3.812)<.227
            times=60*42.08+np.arange(LENGTH+1)[mask]-3.812*60
            v[mask]=sample(old,times)
            v[247:]=v[0]
        v[:,3:7]/=np.linalg.norm(v[:,3:7],axis=1)[:,None]
        assert np.max(abs(v[0]-v[-1]))<.00001,o.name
        v[-1]=v[0]
        if o.animation_data:
            previous.append(o.animation_data.action)
            o.animation_data_clear()
        channels(o,v[0])
        active=np.flatnonzero(np.ptp(v[:,:10],axis=0)>.000001)
        action(o,v,active,CUT,eps=.000032)
        if skin:
            previous.append(skin.animation_data.action)
            skin.animation_data_clear()
            fields=[(key.path_from_id('value'),0) for key in list(skin.key_blocks)[1:]]
            curves(take(skin,CUT+' · Tail','KEY'),fields,v[:,10:],.000035)
    for old in previous:
        if old.users==0:b.data.actions.remove(old)
    scene.timeline_markers.clear()
    for time,title in [(0,'Skip'),(2.13,'Raise a paw'),(2.63,'Wink'),(3.44,'Return to the saddle'),(3.812,'Blink')]:
        scene.timeline_markers.new(title,frame=round(60*time)+1)
    scene['Take']='greeting'
    scene['Studio notes']='In-place greeting for an image embed. Seven strides. First and last poses coincide at 1 and 289. Render 1 to 288.'
    scene.frame_end=LENGTH
    scene.render.resolution_x=scene.render.resolution_y=SIZE
    scene.render.fps=60
    scene.cycles.samples=48
    scene.render.use_persistent_data=True
    scene.frame_set(1)
    b.context.view_layer.update()

def print_loop(s,args):
    FOLDER.mkdir(parents=True,exist_ok=True)
    accelerator(s)
    if 'proof' in args:
        s.cycles.samples=12
        s.render.resolution_x=s.render.resolution_y=400
        frames=[int(k) for k in args if k.isnumeric()]
        for i in frames:
            s.frame_set(i+1)
            s.render.filepath=str(FOLDER/f'proof-{i}.png')
            b.ops.render.render(write_still=True,scene=s.name)
        return
    for frame in range(0,LENGTH,2):
        s.frame_set(frame+1)
        s.render.filepath=str(FOLDER/f'skip-{frame//2:03}.png')
        b.ops.render.render(write_still=True,scene=s.name)
    encode_loops()

def encode_loops():
    # Both editions use the same 144 frames, without a repeated end pose.
    editions=[
        (NAME+'.webp',[],['-pix_fmt','bgra'],'5','92'),
        ('github-ollama.webp',['-vf','scale=416:416:flags=bicubic,format=yuva420p'],[],'6','77'),
    ]
    for filename,scale,pixels,level,quality in editions:
        destination=HOME/filename
        scratch=FOLDER/('building-'+filename)
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','30','-i',str(FOLDER/'skip-%03d.png'),
            '-frames:v',str(LENGTH//2),*scale,'-c:v','libwebp_anim',*pixels,
            '-compression_level',level,'-quality',quality,'-loop','0',str(scratch)],check=True)
        scratch.replace(destination)
        print(destination.name,LENGTH//2,'frames',destination.stat().st_size,'bytes',flush=True)

def main(args):
    assert b.app.background and Path(b.data.filepath).name=='github-ollama.blend'
    s=b.context.scene
    assert s.get('Take')=='saddle'
    greet(s)
    if 'proof' not in args:
        s.render.filepath='//studies/rider-proofs/greeting/skip-'
        export(s)
        b.context.preferences.filepaths.save_version=0
        b.ops.wm.save_as_mainfile(filepath=str(HOME/(NAME+'.blend')),compress=True)
    print_loop(s,args)

if __name__=='__main__':main(sys.argv[sys.argv.index('--')+1:])
