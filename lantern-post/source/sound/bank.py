"""Record all the individual Lantern Post effects into one seekable tape.

The index is in source seconds, independent of browser sample rate. The MP3
encoder may overlap adjacent bins, so all takes get 80 ms of silent leader.
The additional context on either side of loops is a guard interval, taken
from the opposite end of the loop. Keep it for seamless compressed playback.
"""
from pathlib import Path
import json, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'studies'/'audio'
OUT.mkdir(parents=True,exist_ok=True)
SR=48000
tau=np.pi*2
rng=np.random.default_rng(69481322)
rnd=rng.uniform
takes={}
def line(seconds):return np.arange(round(SR*seconds))/SR
def ramp(t,a,b):
    k=np.clip((t-a)/(b-a),0,1)
    return k*k*(3-2*k)
def window(t,a=.002,b=.068):
    return ramp(t,0,a)*ramp(t,t[-1],t[-1]-b)
def curve(t,knots):
    return np.interp(t,np.linspace(0,t[-1],len(knots)),knots)
def phase(f):return np.cumsum(f)*(tau/SR)
def band(x,lo,hi,n=2):
    return signal.sosfilt(signal.butter(n,(lo,hi),btype='bandpass',fs=SR,output='sos'),x)
def rms(x):return np.sqrt(np.mean(x*x))
def white(t,lo,hi):
    x=band(rng.normal(size=len(t)),lo,hi)
    return x/max(1e-9,rms(x))
def breeze(t,rate):
    n=max(4,int(t[-1]*rate+3))
    y=rng.normal(size=n)
    j=np.arange(len(t))*((n-1)/len(t))
    i=j.astype(int);u=j-i
    return y[i]+(y[i+1]-y[i])*u*u*(3-2*u)
def place(dest,t,x,weight=1):
    i=round(t*SR)
    if i>=len(dest):return
    a=max(0,-i);i=max(0,i)
    n=min(len(dest)-i,len(x)-a)
    if n>0:dest[i:i+n]+=x[a:a+n]*weight

def keep(label,x,loop=0):
    x=band(x,38,17000)
    if loop:
        k=round(SR*loop)
        n=len(x)-k
        assert n>k
        u=np.linspace(0,np.pi*.5,k)
        x[:k]=x[:k]*np.sin(u)+x[-k:]*np.cos(u)
        x=x[:n]
    else:
        x*=window(line(len(x)/SR),.00043,min(.024,len(x)/(10*SR)))
    # Sustained sounds share the same RMS. Set the peaks of little
    # transients instead to preserve their attack-to-decay ratio.
    x/=max(np.max(np.abs(x))/.757,rms(x)/(.159 if loop else .201))
    assert label not in takes and np.isfinite(x).all() and rms(x)>.006,label
    takes[label]=(x,bool(loop))

def write(*sessions):
    # Dither at the end of each session. Appending a new recording should
    # leave every sample of every earlier individual WAV untouched.
    index={};offset=0
    def section(first):
        nonlocal offset
        blocks=[]
        gap=np.zeros(3840)
        guard=np.zeros(2400)
        for name in list(takes)[first:]:
            x,loop=takes[name]
            blocks.extend((gap,x[-2400:] if loop else guard))
            offset+=6240
            index[name]=[round(offset/SR,7),round(len(x)/SR,7),int(loop)]
            blocks.extend((x,x[:2400] if loop else guard))
            offset+=len(x)+2400
        blocks.append(gap)
        offset+=len(gap)
        stream=np.concatenate(blocks)
        dither=rnd(-.5,.5,len(stream))+rnd(-.5,.5,len(stream))
        return np.rint(stream*32767+dither).astype(np.int16)
    parts=[section(0)]
    for record in sessions:
        first=len(takes)
        record()
        parts.append(section(first))
    stream=np.concatenate(parts)
    wav=OUT/'locations.wav';mp3=OUT/'locations.mp3'
    wavfile.write(wav,SR,stream)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-q:a','1',
                    '-metadata','title=Canal field kit','-metadata','album=Lantern Post',str(mp3)],check=True)
    (OUT/'locations.json').write_text(json.dumps(index,indent=2)+'\n',encoding='utf8',newline='\n')
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(mp3),'-f','f32le','-'])
    restored=np.frombuffer(raw,dtype='<f')
    assert len(restored)==len(stream)
    seams={}
    for name,(start,duration,loop) in index.items():
        i=round(start*SR);k=i+round(duration*SR)
        audio=restored[i:k]
        similarity=np.corrcoef(audio[::3],stream[i:k:3])[0,1]
        assert similarity>.928,(name,similarity)
        if loop:
            delta=abs(audio[0]-audio[-1])/max(1e-6,rms(np.diff(audio)))
            seams[name]=round(float(delta),3)
            assert delta<4.9,(name,delta)
    print(len(index),'takes,',len(seams),'seamless beds,',round(len(stream)/SR,2),'seconds.',mp3.stat().st_size,'bytes')
    print('Worst join, in units of normal sample-to-sample change',max(seams.items(),key=lambda it:it[1]))
