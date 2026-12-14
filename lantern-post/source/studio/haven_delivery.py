"""Lift six parcels off Moby in the order of the deck sockets.

The pickup mark is read from the Blender reel, including the heel and pitch
of the swimmer. These are the same high resolution freight meshes as the
village. Playback can change the labels without changing the choreography.
"""
import json, struct
from pathlib import Path
import numpy as np
from haven_craft import *
from haven_gate import EAST,QUAY

HOME=Path(__file__).resolve().parents[2]
CACHE=HOME/'studies'
FIRST=('TypeScript','PHP','Flutter','Rust','JavaScript','Dart')


def handoff(doc,raw,ident,frame):
    n=doc['length']
    frame=round(doc['fps']*frame)
    _,values,rows=next(t for t in doc['tracks'] if t[0]==ident)
    state=list(values)
    for k,index,start,step in rows:
        chunks=np.frombuffer(raw,'u1',2*n,2*index*n).reshape(2,n).astype('i8')
        encoded=chunks[0]+256*chunks[1]
        value=((encoded>>1)^-(encoded&1)).cumsum().cumsum()[frame]&65535
        state[k]=start+step*value
    p=Vector((QUAY-state[1],state[0]-EAST,state[2]))
    q=Quaternion((0,0,1),pi/2)@Quaternion((state[6],*state[3:6])).normalized()
    assert min(state[7:10])>.9998 and p.y>.704,(state,p)
    return p,q


def shipping_mesh(ob,entry,raw):
    n=entry['count'];pos=entry['offset']
    points=np.frombuffer(raw,'<f4',n*3,pos).reshape(-1,3)
    normals=np.frombuffer(raw,'<f4',n*3,pos+12*n).reshape(-1,3)
    color=np.frombuffer(raw,'u1',n*6,pos+24*n).reshape(-1,6)[:,:3].astype('f')/255.
    faces=np.frombuffer(raw,'<u4',entry['length'],pos+30*n).reshape(-1,3)
    mesh=b.data.meshes.new(entry['name'])
    mesh.from_pydata(points.tolist(),[],faces.tolist());mesh.update()
    mesh.normals_split_custom_set_from_vertices(normals.tolist())
    for f in mesh.polygons:f.use_smooth=True
    layer=mesh.color_attributes.new(name='Labels',type='FLOAT_COLOR',domain='POINT')
    linear=np.where(color<.04045,color/12.92,((color+.055)/1.055)**2.4)
    layer.data.foreach_set('color',np.column_stack((linear,np.ones(n,'f'))).ravel())
    mat=paint(('ffffff',PIXEL,.0))
    if not mat.node_tree.nodes.get('Freight'):
        labels=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        labels.layer_name='Labels';labels.name='Freight'
        mat.node_tree.links.new(labels.outputs['Color'],mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    mesh.materials.append(mat)
    return attach('Cargo • '+entry['name'],ob,mesh,(0,0,0))


def launchers():
    nodes=json.loads((CACHE/'world.json').read_text('utf8'))['nodes']
    raw=(CACHE/'world.bin').read_bytes()
    data=(CACHE/'studio/town.reel').read_bytes()
    size=struct.unpack_from('<I',data)[0]
    doc=json.loads(data[4:4+size])
    keys=data[(size+7)&~3:]
    arrivals=[[],[]]
    for slot,name in enumerate(FIRST):
        ident=next(i for i,r in enumerate(nodes) if r['name']==name+' • intermodal crate')
        column=slot%3
        s=-1 if slot>=3 else 1
        t0=38.8+(2-column)*.223
        t0=round(t0*FPS)/FPS
        t1=round((41.1+.556*(2-column)+.273*(s<0))*FPS)/FPS
        start,q=handoff(doc,keys,ident,t0)
        arrivals[int(s<0)].append(t1)
        # A pair leaves each column sideways, keeping the stacked crates
        # parallel until their corners have cleared the neighbouring pair.
        socket=group(None,'Unload '+str(slot),'03 • Ferry')
        socket['Socket']=slot
        socket['Collect']=t0
        socket['Accept']=t1
        socket['Language']=name
        shipping_mesh(socket,nodes[ident],raw)
        tau0=t1-t0
        x=s*(1.339+.173*(2-column))
        y=start.y
        az=Quaternion((0,0,1),.156*s)
        tilt=Quaternion((0,1,0),s*.204)
        # F-curves enter the flight with the exact velocity of the skiff.
        track=[(0,start,q,.0001),(t0-1/FPS,start-Vector((0,.09665,0)),q,.0001),
               (t0,start,q,1.)]
        for i in range(1,round(tau0*FPS)+1):
            a=i/FPS
            def ease(lo,hi):
                k=max(0.,min(1.,(a-lo)/(hi-lo)))
                return k*k*(3.-2.*k)
            release=ease(0,.704)
            send=ease(.492,tau0-.12)
            bank=sin(pi*send)
            # Follow the last fraction of a roll as the load comes loose.
            # A pair splits vertically before its little banking turn.
            k=min(i,10)/FPS
            dock,r=handoff(doc,keys,ident,t0+k)
            exit_height=(1.114 if s<0 else .928)+.448*(column-1)
            pos=Vector((dock.x+x*release+.292*s*bank,
                        dock.y+(a-k)*2.899,
                        dock.z+exit_height*release+.27*bank))
            pos.z+=.061*(-s)*ease(0,.183)
            pos.x+=(.533-pos.x)*send
            pos.z+=(3.51+.183*sin((t0+a)*pi/6)-pos.z)*send
            # Cubic Hermite approach. End at the front face of the cube,
            # keeping enough speed to traverse the gyroscope cleanly.
            u=a/tau0
            end=13.579
            pos.y+=u*u*((end-y-2.899*tau0)*(3-2*u)+(2.899-5.27)*tau0*(1-u))
            size=1.-.38*ease(0,.498)-.6199*ease(tau0-.467,tau0)
            rotation=r.slerp(az@tilt,ease(.19,.604))
            rotation=rotation@Quaternion((0,0,1),tau*ease(.971,tau0)*s)
            track.append((t0+a,pos,rotation,size))
        track.append((DURATION,start,q,.0001))
        motion(socket,track,'LINEAR')
        # Last lights trail along the flight path. The outer ring never
        # creates a second container or a second copy of the brand.
        for k in range(3):
            lamp=group(None,'Ion '+str(slot)+' '+str(k),'03 • Ferry')
            side=.081-.016*k
            slab('Pilot lamp',lamp,(0,0,0),(side,)*3,('78fff7' if s<0 else 'ffc67a',WICK,.91),.009)
            points=[(0,start,q,.0001),(t0,start,q,.0001)]
            for j,(t,p,rot,sz) in enumerate(track[2:-1]):
                glow=min(1.,j/6)*min(1.,sz*2.)
                # The pilot lights stream out from under the sill. Keeping
                # the first light below the label clears the sightline on
                # approach, even when the rear pair banks across the sky.
                p=p+Vector(((.018*sin(11.*t+k)-.123*s)*sz,0,
                            (-.118-.027*k+.023*cos(14.*t+k))*sz))
                points.append((t+.09+.08*k,p,rot,max(glow,.0001)))
            points.append((DURATION,start,q,.0001))
            motion(lamp,points,'LINEAR')
    # A response on the dome in the same two colours as the port and
    # starboard lights. Two banks let each wave finish in its own time.
    for j,beats in enumerate(arrivals):
        pulse=group(None,'Receipt '+str(j),'03 • Ferry',(.533,14.22,2.107))
        ring('Acknowledgement',pulse,(0,0,0),1.,.033,('78fff7' if j else 'ffc67a',WICK,1.),48)
        keys=[(0,None,None,.0001)]
        for t in sorted(beats):
            for n,r,h in [(-1,.0001,2.18),(2,.317,2.15),(6,.887,2.12),(9,1.348,2.051),(13,1.752,1.852),(14,.0001,1.837)]:
                keys.append((t+n/FPS,(.533,14.22,h),None,r))
        keys.append((DURATION,(.533,14.22,2.18),None,.0001))
        motion(pulse,keys,'LINEAR')
