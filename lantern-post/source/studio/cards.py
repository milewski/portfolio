"""Native facing cards for optical effects. All timing lives in Blender Actions.
The animation reel carries the cards' vertices, pivots and keyed transform.
Z scale, unused by a flat print, is also the opacity channel in the shader.
"""
from pathlib import Path
import math,sys,json
from functools import lru_cache
import numpy as np
from numpy import sin,cos,pi,maximum as mx,minimum as mn
import bpy as b
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from motion import HOME,CACHE,action
from reel import stream

def smooth(t,a,b):
    q=np.clip((t-a)/(b-a),0,1)
    return q*q*(3-2*q)
def gate(t,a,b,c,d):return smooth(t,a,b)-smooth(t,c,d)

def surface(label,rgba):
    """A soft relief printed directly on a quad. The object-to-world Z basis
    holds the keyed fade, avoiding hundreds of duplicate materials."""
    m=b.data.materials.new('Optics · '+label)
    m.use_nodes=True
    nodes=m.node_tree.nodes;links=m.node_tree.links
    nodes.clear()
    def node(kind,x,y):
        v=nodes.new('ShaderNode'+kind);v.location=(x,y);return v
    def math_op(operation,a,b,x,y):
        n=node('Math',x,y);n.operation=operation
        for i,o in enumerate([a,b]):
            if isinstance(o,(int,float)):n.inputs[i].default_value=o
            else:links.new(o,n.inputs[i])
        return n.outputs[0]
    tc=node('TexCoord',-900,210)
    md=node('VectorMath',-677,210);md.operation='DISTANCE'
    links.new(tc.outputs['UV'],md.inputs[0]);md.inputs[1].default_value=(.5,.5,0.)
    fade=node('MapRange',-460,221);fade.interpolation_type='SMOOTHERSTEP'
    fade.inputs[1].default_value=.014
    fade.inputs[2].default_value=.451 if label=='Steam' else .32
    fade.inputs[3].default_value=rgba[3];fade.inputs[4].default_value=0.
    links.new(md.outputs['Value'],fade.inputs[0])
    vt=node('VectorTransform',-900,-157)
    vt.vector_type='VECTOR';vt.convert_from='OBJECT';vt.convert_to='WORLD'
    vt.inputs[0].default_value=(0,0,1)
    scale=node('VectorMath',-677,-157);scale.operation='LENGTH'
    links.new(vt.outputs[0],scale.inputs[0])
    alpha=math_op('MULTIPLY',scale.outputs['Value'],fade.outputs[0],-185,136)
    light=node('Emission',0,-94);light.inputs[0].default_value=(*rgba[:3],1.)
    light.inputs[1].default_value=2.65 if label in ('Glow','Motes') else .86
    through=node('BsdfTransparent',0,51)
    blend=node('MixShader',229,124)
    links.new(alpha,blend.inputs[0]);links.new(through.outputs[0],blend.inputs[1])
    links.new(light.outputs[0],blend.inputs[2])
    output=node('OutputMaterial',451,138)
    links.new(blend.outputs[0],output.inputs[0])
    if hasattr(m,'surface_render_method'):m.surface_render_method='BLENDED'
    m.diffuse_color=rgba[:3]+(min(1,rgba[3]*.3),)
    return m

def sheet(label,hue):
    me=b.data.meshes.new('Contact print · '+label)
    me.from_pydata([(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)],[],[(0,1,2,3)])
    uv=me.uv_layers.new(name='Paper')
    for i,v in enumerate(me.vertices):uv.data[i].uv=(v.co.x+.5,v.co.y+.5)
    me.materials.append(surface(label,hue))
    me.update()
    return me

class Cards:
    def __init__(self,s,title):
        self.s=s;self.parts={};self.groups={};self.names=[]
        self.t=np.arange(s.frame_end+1,dtype='f8')/s.render.fps
        self.parent=b.data.collections.new('81    '+title)
        s.collection.children.link(self.parent)
        self.sheet={}
    def group(self,name,rgba=None):
        if name not in self.groups:
            c=self.groups[name]=b.data.collections.new(name)
            self.parent.children.link(c)
            if rgba:self.sheet[name]=sheet(name,rgba)
        return self.groups[name]
    def add(self,name,label,x,y,z,w,h,opacity,angle=0,style=0,parent=None,hue=None,face=True,mesh=None,orient=None):
        c=self.group(name,hue)
        ob=b.data.objects.new(label,mesh or self.sheet[name])
        c.objects.link(ob)
        i=len(self.parts);self.parts[i]=ob
        ob['Print']=i;ob['Stock']=name;ob['Treatment']=style
        ob.rotation_mode='QUATERNION'
        if parent is not None:
            ob['Pin']=parent['Part']
            follow=ob.constraints.new('COPY_LOCATION')
            follow.target=parent;follow.use_offset=True
        if face:
            track=ob.constraints.new('COPY_ROTATION')
            track.target=self.s.camera;track.mix_mode='BEFORE'
        ob.visible_shadow=False;ob.visible_diffuse=False;ob.visible_glossy=False
        width=len(self.t)
        v=np.zeros((width,10),dtype='f')
        v[:,0]=x;v[:,1]=y;v[:,2]=z
        if orient is None:
            v[:,5]=sin(angle/2);v[:,6]=cos(angle/2)
        else:v[:,3:7]=orient
        v[:,7]=w;v[:,8]=h;v[:,9]=opacity
        assert np.isfinite(v).all()
        ob.location=v[0,:3];ob.rotation_quaternion=[v[0,6],*v[0,3:6]];ob.scale=v[0,7:]
        ob['Notes']='Facing card. Scale Z controls the ink density.'
        action(ob,v,np.flatnonzero(np.ptp(v,axis=0)>.000001),name,.00044)
        return ob
    def export(self,stem,stride):
        # Export as drawn. Cards may be adjusted by hand in a saved master.
        prints=[];groups={}
        for idx in sorted(self.parts):
            ob=self.parts[idx]
            name=ob['Stock']
            if name not in groups:
                me=ob.data
                me.calc_loop_triangles()
                groups[name]={'p':[list(v.co) for v in me.vertices],
                    'index':[i for f in me.loop_triangles for i in f.vertices]}
            style=ob['Treatment']
            if hasattr(style,'to_list'):style=style.to_list()
            prints.append([name,style,ob.get('Pin',-1)])
        stream(self.parts,{},stem,dict(stride=stride,count=0,groups=groups,prints=prints))

def optics(s,export=True):
    ca=Cards(s,'Lantern light and air')
    collection=s.objects
    nodes={o['Part']:o for o in collection if 'Part' in o}
    layout=json.loads(b.data.texts[s['Layout']].as_string())
    # The old nine proxy volumes are useful workshop guides. Leave them off
    # the performance layer. Each moving wisp now has a separate curve.
    for i,n in enumerate(layout['nodes']):
        if (n.get('anim') or [''])[0]=='wisp':
            for child in nodes[i].children:child.hide_render=True;child.hide_set(True)
    time=ca.t
    t=time*math.tau/48
    b.context.view_layer.update()
    for j,node in enumerate(layout['nodes']):
        if (node.get('anim') or [''])[0]!='plume':continue
        phase=node['anim'][1]
        a,cy,cz=nodes[j].matrix_world.translation
        tug=abs(cy)>6
        for i in range(35):
            k=i*4.2213
            h=np.mod(i/35+phase+time*7/48,1.)
            v=.125*cos(27*h-t*9+i*.211)
            z=cz+h*((1.721 if tug else 3.46)+.13*cos(k+t*6))
            x=a+(-1 if tug else 1)*(h*(.64+.42*sin(t*8+cy+6*h))+1.48*h*h)
            x+=h*(.221*sin(k*7+6*h+t*3)+v)
            y=cy+h*(.671*sin(3*h+t*5)+.164*cos(k*1.21+t*3))
            alpha=(1-smooth(h,.18,1))*smooth(h,0,.08)*.47
            size=(.282+1.107*h)*(.83+.29*sin(k*1.487))*(.75 if tug else 1.)
            print_ob=ca.add('Steam','Steam · '+str(j)+' • '+str(i+1),x,y,z,size,size,alpha,style=k,hue=(.96,.91,.84,.78))
            print_ob['Pin']=j
    # Keep the distribution stable when stems are rebuilt independently.
    state=759
    def roll():
        nonlocal state
        state=(state*16807)&0xffffffff
        return state/4294967296
    for i in range(109):
        k=i*4.2213
        if i<56:a,y0,z0=(roll()-.5)*24.25,-10.7+roll()*4.311,.66+roll()*1.36
        else:a,y0,z0=(roll()-.5)*25.16,-3.74+roll()*10.479,1.21+roll()*5.201
        x=a+.546*sin(t*4+k)+.18*sin(t*8+i)
        y=y0+.736*cos(t*3+i)+.117*cos(t*11+i)
        z=z0+.276*sin(t*5+k)+.131*cos(t*9+k)
        w=.5+.5*sin(t*10+k*1.79)
        r=.583+.367*w
        ca.add('Motes','Firefly',x,y,z,r,r,w**2.2,hue=(1.,.612,.096,.37))
    for i,(x,y,z,r,*_) in enumerate(layout['lights']):
        if r>1.64:continue
        # A small bloom at the face of a luminous lantern, not its point light.
        a=.919+.081*sin(t*21+i)
        size=1.277+.309*sin(i*4.2213)
        ca.add('Glow','Lantern bloom',x,y-.155,z,size,size,a,hue=(1.,.33,.042,.179))
    if export:ca.export('air',3)
    return ca

def alarm(s,export=True):
    ca=Cards(s,'Alarm and running dust')
    t=ca.t
    actors=[
        ('Sloth / head',.879,.519),('Ferris • engineer',.478,.562),
        ('Traefik • watch the load',.706,.384),('Android / head',.741,.387),
        ('FrankenPHP • head',.606,.663),('Owl / head',.738,.541),
        ('Mona • lookout',.501,.381),('Composer • count in',.623,.421),
        ('RabbitMQ • mail hopper',1.297,.474),('Go • following the current',.583,.418)]
    pins={o['Part']:o for o in s.objects if 'Part' in o}
    stage=json.loads(b.data.texts[s['Reel']].as_string())
    by_name={o.get('Channel'):o for key,o in pins.items() if key<stage['count']}
    def mark(pin,kind,v,w,h,x,y,z,angle=0):
        ca.add('Alarm','Punctuation' if kind in (1,2) else 'Rush',x,y,z,w,h,np.clip(v,0,1),
            angle=angle,style=kind,parent=pin,hue=(1.,.715,.218,.85))
    run=gate(t,3.257,4.12,15.758,17.19)
    for i,(name,h,x) in enumerate(actors):
        ob=by_name[name]
        dt=i*7.26%.931
        # The movable residents can start anywhere. Keep both sets of ink
        # on a common timing and mirror the pin offsets on the other bank.
        sgn=-1 if ob.matrix_world.translation.x<0 else 1
        a=t-(2.836+dt*.933);p=t-(6.181+dt*.583)
        j=t-((10.398 if sgn>0 else 9.158)+dt*.511);k=t-(11.898+dt*.374)
        gasp=gate(a,0,.092,.553,.883)+gate(p,0,.104,.579,.961)+.911*gate(j,0,.093,.471,.691)+.854*gate(k,0,.093,.396,.647)
        height=h+.39+.066*sin(28.219*t+i)
        size=(.751+.196*sin(dt*11))*gasp
        mark(ob,2 if i%3==1 else 1,gasp,size,size,x*.34,-.411,height,-.26)
        if i in (2,3,5):
            mark(ob,1,gasp,.594*gasp,.594*gasp,x*.34+.31,-.391,height-.082,-.485)
        for n in (0,1):
            phase=(t*1.894+dt+n*.297)%1
            d=phase*(.432+.051*n)
            opacity=run*gate(phase,.081,.204,.644,.791)*(1.-.71*gasp)
            size=.314-.079*n
            mark(ob,0,opacity,size,size,x+d,-.361,h*.476+.41*phase-.468*phase**2-.177*n,-(.611+.518*phase+.25*n))
    for idx,side,start,scale in stage['runners']:
        ob=pins[idx];elapsed=t-start
        for j in range(4):
            f=(elapsed*2.487+j*.25)%1
            size=scale*(.366+.15*f)
            mark(ob,3,(1-f)*smooth(f,0,.244)*smooth(elapsed,.1,.277),size,size,
                -side*(.407+f*1.42),.128,scale*(.047+.139*f))
        mark(ob,4,.493*smooth(elapsed,.124,.25),scale*.884,scale*.884,
            -side*(1.339+.181*sin(elapsed*21)),0,scale*.737)
    if export:ca.export('alarm',2)
    return ca

def insert(s,mode):
    if mode in ('town','bugs','cve','kraken'):optics(s,mode=='town')
    if mode=='cve':alarm(s)

if __name__=='__main__':
    s=b.context.scene
    kind=s.get('Take',s['Edition'])
    assert b.app.background and kind in ('town','cve','bugs','kraken')
    if 'reissue' in sys.argv:
        for collection in s.collection.children:
            if not collection.name.startswith('81 '):continue
            ac=Cards.__new__(Cards)
            ac.parts={o['Print']:o for o in collection.all_objects if 'Print' in o}
            is_air='air' in collection.name
            ac.export('air' if is_air else 'alarm',3 if is_air else 2)
    else:
        insert(s,kind)
        b.context.preferences.filepaths.save_version=0
        b.ops.wm.save_as_mainfile(filepath=str(CACHE/'studio'/(kind+'.cards.blend')),compress=True)
