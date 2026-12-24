"""Bake local crevice shade and lantern bounce in world space into the compact stream."""
from kit import *
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
edition=next((q for q in ['mite','swarm','rush'] if q in sys.argv),'town')
if edition!='town':OUT/=edition
meta=json.loads((OUT/'world.json').read_text())
src=(OUT/'world.bin').read_bytes()
def load(g):
    N=g['count'];o=g['offset']
    v=np.frombuffer(src,dtype='<f4',count=N*3,offset=o).reshape(-1,3)
    n=np.frombuffer(src,dtype='<f4',count=N*3,offset=o+N*12).reshape(-1,3)
    c=np.frombuffer(src,dtype='u1',count=N*6,offset=o+N*24).reshape(-1,6)
    ix=np.frombuffer(src,dtype='<u4',count=g['length'],offset=o+N*30).reshape(-1,3)
    return v,n,c,ix
xs=[];ns=[];tri=[];blocks=[];offsets=[];motion=[];off=0
for o in meta['nodes']:
    m=np.eye(4,dtype=F);m[:3,:3]=rot(np.degrees(o['r']).tolist());m[:3,3]=o['p']
    parent=o['parent']
    motion.append(bool(o['anim']) or (parent>=0 and motion[parent]))
    if parent>=0:m=offsets[parent]@m
    offsets.append(m)
    if 'count' not in o:continue
    v,n,c,ix=load(o);pos=v@m[:3,:3].T+m[:3,3]
    xs.append(pos);ns.append(n@m[:3,:3].T)
    if not motion[-1] and not o.get("water"):tri.append(ix.astype('i4')+off)
    blocks.append([o,v,n,c.copy(),ix,slice(off,off+len(v)),motion[-1]])
    off+=len(v)
x=np.ascontiguousarray(np.vstack(xs));n=np.ascontiguousarray(np.vstack(ns))
# An independently rigged character may have no static environment. In
# that case use its neutral pose for the restrained ambient occlusion.
if not tri:
    tri=[ix.astype('i4')+sec.start for _,_,_,_,ix,sec,_ in blocks]
scene=rtcore_scene.EmbreeScene()
mesh=TriangleMesh(scene,x,np.vstack(tri))
if edition=='town':
    from airspace import survey
    survey(scene,OUT)
p=x+.013*n
lev=32 if 'final' in sys.argv else (0 if 'quick' in sys.argv else 7)
shade=np.zeros(len(x),F)
u=unit(np.cross(n,np.where(abs(n[:,2:])<.95,vec([0,0,1]),vec([0,1,0]))));v=np.cross(u,n)
for j in range(lev):
    phi=j*2.399963;r=((j+.5)/lev)**.5
    ray=n*float((1-r*r)**.5)+u*float(r*cos(phi))+v*float(r*sin(phi))
    d=scene.run(p,np.ascontiguousarray(ray,F),query='DISTANCE')
    shade+=np.clip(d/(d+.631),0,1)/lev
if not lev:shade+=.81
light=np.zeros(len(x),F)
for a,b,c,r,h,w in meta['lights']:
    delta=vec((a,b,c))-x
    mask=np.sum(delta*delta,axis=1)<r*r
    z=delta[mask];D=np.linalg.norm(z,axis=1)
    light[mask]+=w*(1-D/r)**2*(.48+.52*np.maximum(0,(unit(z)*n[mask]).sum(1)))
with (OUT/'mesh.dat').open('wb') as out:
    for o,v,n,c,ix,sec,moving in blocks:
        ao=shade[sec]
        if lev:
            # Diffuse discontinuities from nearly coincident architectural details.
            a,b,d=ix.T
            i=np.concatenate([a,b,d,b,d,a]);j=np.concatenate([b,d,a,a,b,d])
            mean=np.bincount(i,weights=ao[j],minlength=len(v))/np.maximum(np.bincount(i,minlength=len(v)),1)
            ao=ao*.64+.36*mean
        if moving:ao=.499+.5*ao
        c[:,5]=np.rint(255*np.clip(ao,.0,1))
        glow=np.clip(light[sec],0,2)*127
        rngv=max(1,math.ceil(float(abs(v).max())))
        a=np.zeros((len(v),16),'u1')
        a[:,:6]=np.rint(v*32760/rngv).astype('<i2').view('u1')
        a[:,6:9]=np.rint(n*127).astype('i1').view('u1')
        a[:,9:15]=c;a[:,15]=glow
        o['span']=rngv;o['offset']=out.tell()
        out.write(a.tobytes());out.write(ix.astype('<u4').tobytes())
        if o.get('targets'):
            morphs=np.load(OUT/o.get('morphFile','tail.npy')).reshape(len(o['targets']),2,len(v),3)
            o['morphOffset']=out.tell()
            out.write(morphs.astype('<f4').tobytes())
(OUT/'mesh.json').write_text(json.dumps(meta,separators=(',',':')),encoding='utf8')
print('Light samples',lev,'vertices',len(x),flush=True)
