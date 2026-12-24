"""Editable paper for the CVE stage, measured in the same units as deckle.js.

The first four rows are the folded margins. They nest behind the print when
closed. Side-to-side pressure travels separately from the length of the rip.
"""
import bpy as b
import numpy as np
from motion import curves,take
from cards import smooth,gate

def stock(name,color):
    m=b.data.materials.new(name);m.use_nodes=True
    m.diffuse_color=(*color,1.)
    p=m.node_tree.nodes.get('Principled BSDF')
    for key in ['Base Color','Emission Color']:p.inputs[key].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=.94
    p.inputs['Emission Strength'].default_value=.68
    return m

def page(scene):
    col=b.data.collections.new('03    Sheets of the atlas')
    scene.collection.children.link(col)
    z=np.linspace(-6.53,6.53,640)
    rng=np.random.default_rng(33179)
    def field(bands):
        out=np.zeros_like(z)
        for n,w in bands:out+=np.interp(z,np.linspace(z[0],z[-1],n+1),rng.uniform(-1,1,n+1))*w
        return out
    middle=field([(9,.21),(23,.303),(48,.138),(114,.079),(283,.04),(599,.014)])
    middle+=.031*z+.051*np.sin(z*3.26)-np.interp(.71,z,middle)
    d=np.array([0.,.089,.162,.191,.252,.305,.417,.597,1.34,2.77,4.177,6.113,9.14,12.04])
    rows,cols=len(z),len(d)
    kinds=[stock('Ink · Quayside',(.198,.418,.61)),stock('Fresh fibre',(.99,.958,.914)),
           stock('Raw paper',(.90,.66,.4)),stock('Chestnut fold',(.32,.14,.065))]
    t=np.arange(scene.frame_end+1)/60.
    def recoil(at,length,k=19.):
        age=np.maximum(t-at,0)
        return np.sin(age*k)*np.exp(-4.7*age/length)
    def peak(at,w):return np.exp(-((t-at)/w)**2)
    force=(.046*recoil(3.864,.685)+.113*recoil(5.561,1.12,14.6)+.159*recoil(6.346,1.408,15.5)
        +.033*peak(7.4,.72)+.046*peak(9.47,.347)+.079*peak(12.06,.486)-.064*peak(14.844,.415)+.028*recoil(16.614,.829))
    shapes=[
        ('A scratch',.043,.289,1.221,gate(t,1.861,2.167,18.63,19.23)),
        ('An eye',.781,-.71,2.714,gate(t,2.611,3.171,18.37,19.114)),
        ('Hook the claws',1.036,-1.44,3.454,gate(t,3.453,3.898,17.98,18.351)),
        ('Lift the top',1.847,-3.409,7.417,gate(t,4.971,5.604,17.294,18.065)),
        ('Pull',3.118,-7.61,7.647,gate(t,5.87,6.431,17.036,17.633))]
    for sign,label in [(-1,'West'),(1,'East')]:
        rag=field([(43,.05),(99,.051),(336,.038),(598,.028)])
        def profile(w=0.,low=0.,high=0.):
            tip=smooth(np.minimum(z-low,high-z),-.016,.198+min(1.44,w*.43))**.568 if w else np.zeros_like(z)
            amt=tip*min(1.,w*2.032)
            span=np.clip(2.88+.213*np.sin(.592*z+.844)+.074*z+.108*np.exp(-((z+.357)/1.188)**2),2.27,3.27)
            lines=[]
            for i,r in enumerate(d):
                fold=np.exp(-r*1.62)
                # During a small rip, only the fibres close to the cut curl.
                # Pull the entire bank sideways once the page splits in two.
                far=.805*smooth(w,1.831,3.118)
                curl=max(0.,1.-max(0.,r-.252)/(1.515+1.541*w))
                pull=(far+curl*(1.-far)+fold*(span/2.945-1.))*w*tip
                x=middle+sign*(pull+rag*amt*fold+r)
                y=-1.955+(.014 if sign<0 else -.014)+np.zeros_like(z)
                # No strip of cream paper down the centre of the closed image.
                if i<4:
                    x+=sign*(1.-amt)*(.255+.007*(3-i)-r)
                    y+=.073*(1.-amt)
                y+=([-.226,-.182,-.093,-.035][i] if i<4 else -.034*fold)*amt+.26*rag*amt*fold
                lines.append(np.stack((x,y,z+.054*amt*fold*np.sin(2.728*z+sign)),axis=1))
            return np.array(lines).transpose(1,0,2).reshape(-1,3).astype('f')
        basis=profile()
        faces=[];ids=[]
        for j in range(rows-1):
            for i in range(cols-1):
                a=j*cols+i
                f=(a,a+1,a+1+cols,a+cols)
                faces.append(f if sign>0 else f[::-1])
                ids.append([1,2,3,2][i] if i<4 else 0)
        mesh=b.data.meshes.new(label+' · tear')
        mesh.from_pydata(basis.tolist(),[],faces);mesh.update()
        ob=b.data.objects.new(label+' page',mesh)
        ob['PageSide']=sign;col.objects.link(ob);ob.location.z=5.
        for m in kinds:mesh.materials.append(m)
        mesh.polygons.foreach_set('material_index',np.array(ids,'i4'))
        uv=mesh.uv_layers.new(name='Printed valley')
        ind=np.empty(len(mesh.loops),'i4');mesh.loops.foreach_get('vertex_index',ind)
        # The UV follows the print, even as the margin folds away.
        coords=basis[:,[0,2]].copy()
        coords[:,0]-=sign*.252
        uv.data.foreach_set('uv',(coords[ind]/80.+.5).astype('f').ravel())
        # Pull the print right up to the seam at rest.
        basis[:,0]=coords[:,0]
        mesh.vertices.foreach_set('co',basis.ravel());mesh.update()
        ob.shape_key_add(name='Closed',from_mix=False)
        curvespec=[];v=[];prev=basis.copy()
        for name,w,low,high,factor in shapes:
            points=profile(w,low,high)
            points[:,0]-=sign*.252
            sk=ob.shape_key_add(name=name,from_mix=False)
            sk.data.foreach_set('co',(basis+(points-prev)).ravel())
            curvespec.append((sk.path_from_id('value'),0));v.append(factor)
            prev=points
        sk=ob.shape_key_add(name='Pressure',from_mix=False)
        sk.slider_min=-.3
        push=basis.copy();push[:,0]+=sign*2.93
        sk.data.foreach_set('co',push.ravel())
        curvespec.append((sk.path_from_id('value'),0));v.append(force)
        curves(take(mesh.shape_keys,'At the seam','KEY'),curvespec,np.column_stack(v).astype('f'),.000031)
    return kinds[0]
