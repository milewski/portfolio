"""Export keyframed movement from a saved Blender file.
Each scalar curve is read through Blender's FCurve.evaluate and range packed
for constant-time random access. No dependency on the blocking scripts.
"""
from pathlib import Path
import json,sys,math,struct
from collections import defaultdict
import bpy as b
import numpy as np

S=b.context.scene
BASE=Path(__file__).resolve().parents[2]
OUT=BASE/'studies'/'studio'
MAP={'location':(0,1,2),'rotation_quaternion':(6,3,4,5),'scale':(7,8,9)}

def channels(ob):
    if not ob.animation_data:return ()
    anim=ob.animation_data
    if not anim.action or not anim.action_slot:return ()
    return [curve for layer in anim.action.layers for strip in layer.strips
        if (bag:=strip.channelbag(anim.action_slot)) for curve in bag.fcurves if not curve.mute]

def evaluate(ob,keyset,frames):
    pose=[*ob.location,*ob.rotation_quaternion[1:],ob.rotation_quaternion.w,*ob.scale]
    weights=list(keyset.key_blocks)[1:] if keyset else ()
    pose.extend(key.value for key in weights)
    out=np.tile(np.array(pose,'f'),(frames,1))
    values=0
    for owner in [ob,keyset]:
        if owner is None:continue
        for c in channels(owner):
            if owner==ob:
                if c.data_path not in MAP:continue
                k=MAP[c.data_path][c.array_index]
            else:
                paths=[key.path_from_id('value') for key in weights]
                if c.data_path not in paths:continue
                k=10+paths.index(c.data_path)
            out[:,k]=np.fromiter(map(c.evaluate,range(1,frames+1)),'f',frames)
            values+=len(c.keyframe_points)
    q=out[:,3:7]
    lengths=np.linalg.norm(q,axis=1)[:,None]
    assert np.isfinite(out).all() and lengths.min()>.8,(ob.name,lengths.min())
    q/=lengths
    dots=np.sum(q[1:]*q[:-1],axis=1)
    if dots.min()<0:q[1:]*=np.cumprod(np.where(dots<0,-1,1))[:,None]
    return out,values

def write_header(path,doc,binary):
    s=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode('utf-8')
    with path.open('wb') as file:
        file.write(struct.pack('<I',len(s)))
        file.write(s);file.write(b'\x00'*(-len(s)%4))
        file.write(binary)

def stream(objects,skinned,kind,manifest,pass_file=None):
    stride=manifest.get('stride',1) if manifest else 1
    assert S.frame_end%stride==0
    frames=S.frame_end//stride+1
    cols=0;keys=0
    tracks=[];indices={};signals=[]
    doc={'fps':S.render.fps/S.render.fps_base/stride,'length':frames,'tracks':tracks,
         'edition':kind,'master':Path(b.data.filepath).name,'stage':manifest}
    test=None
    if pass_file:
        check=json.loads((pass_file/'poses.json').read_text())
        test=defaultdict(list)
        for item in check['tracks']:test[item['id']].append(item)
        reference=(pass_file/'poses.dat').read_bytes()
    worst=0;worst_name=''
    for i in sorted(objects):
        ob=objects[i]
        if ob.get('Offline only'):continue
        if manifest and i<manifest['count'] and i not in manifest['selected']:continue
        curve,keycount=evaluate(ob,skinned.get(i),S.frame_end+1)
        if kind=='dolly':
            # Preserve animated focus. Reconstructing the focus point
            # from a constant lens distance crops the top of the bouquet.
            lens=next((f for f in channels(ob.data) if f.data_path=='dof.focus_distance'),None)
            focus=(np.fromiter(map(lens.evaluate,range(1,S.frame_end+2)),'f',S.frame_end+1)
                   if lens else np.full(len(curve),ob.data.dof.focus_distance,'f'))
            curve=np.column_stack([curve,focus])
        curve=curve[::stride]
        cols+=curve.shape[1]*frames
        keys+=keycount
        if test:
            for row in test[i]:
                n=row.get('weights',10)
                data=np.frombuffer(reference,'<f4',frames*n,row['offset']).reshape(frames,n)
                check=curve[:,10:] if 'weights' in row else curve[:,:10].copy()
                if n==10:
                    signs=np.where(np.sum(check[:,3:7]*data[:,3:7],axis=1)<0,-1.,1.)
                    check[:,3:7]*=signs[:,None]
                diff=float(np.max(np.abs(check-data)))
                if diff>worst:worst=diff;worst_name=ob.name
        ranges=[];base=curve[0].tolist()
        for k,channel in enumerate(curve.T):
            lo=float(channel.min());hi=float(channel.max())
            if hi-lo<.00000091:continue
            scale=(hi-lo)/65534.
            q=np.rint((channel.astype('f8')-lo)/scale).astype('<u2')
            stream=q.tobytes()
            if stream not in indices:
                indices[stream]=len(signals)
                # Second differences make constant speed and held poses cheap.
                u=np.frombuffer(stream,'<i2').astype('i4')
                dy=(np.diff(u,prepend=0)).astype('i4')
                dq=np.diff(dy,prepend=0).astype('<u2')
                small=((dq<<1)^(dq.view('<i2')>>15).astype('<u2')).astype('<u2')
                signals.append(small.view('u1').reshape(-1,2).T.tobytes())
            ranges.append([k,indices[stream],lo,scale])
        tracks.append([i,base,ranges])
    doc['columns']=len(signals)
    write_header(OUT/(kind+'.reel'),doc,b''.join(signals))
    print(kind,'Blender keys',keys,'channels',len(signals),'frames',frames,'worst difference',round(worst,7),worst_name,flush=True)
    if test:assert worst<.000138,(worst,worst_name)

def export():
    assert b.app.background and b.data.filepath
    kind=S.get('Take',S['Edition'])
    actors={o['Part']:o for o in S.objects if 'Part' in o}
    morph={o.parent['Part']:o.data.shape_keys for o in S.objects if o.type=='MESH' and o.data.shape_keys and o.parent and 'Part' in o.parent}
    manifest=json.loads(b.data.texts[S['Reel']].as_string()) if 'Reel' in S else None
    folder=BASE/'studies'
    if kind!='town':folder/='mite' if kind=='mite' else 'story-'+kind
    stream(actors,morph,kind,manifest,folder if 'audit' in sys.argv else None)
    if kind=='town':
        rigs={o['Dolly']:o for o in S.objects if 'Dolly' in o}
        if rigs:
            assert len(rigs)==4
            stream(rigs,{},'dolly',None)

if __name__=='__main__':export()
