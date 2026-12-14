"""Place the live animated harbour on the paper in Cycles.
A packed print is also provided for viewport material previews, glTF, and
applications that cannot evaluate a second scene through the compositor.
"""
import bpy as b
import numpy as np
from motion import CACHE,key

def print_ink(s,kind,width,height):
    layer=s.view_layers[0];layer.use_pass_uv=True
    mask=layer.aovs.add();mask.name='Harbour print';mask.type='VALUE'
    layer.update_render_passes()
    surfaces=[o for o in s.objects if 'PageSide' in o]
    assert len(surfaces)==2
    m=surfaces[0].data.materials[0]
    m.use_nodes=True;nt=m.node_tree
    nt.nodes.clear()
    def node(typ,x,y):
        v=nt.nodes.new('ShaderNode'+typ);v.location=(x,y);return v
    report=node('OutputAOV',238,-390)
    report.aov_name=mask.name;report.inputs['Value'].default_value=1.
    tex=node('TexImage',-475,217)
    tex.label='Still for preview and portable editions'
    tex.image=b.data.images.load(str(CACHE/'studio'/(kind+'-print.png')));tex.image.pack()
    tex.extension='EXTEND'
    mat=node('BsdfPrincipled',-108,207);mat.inputs['Roughness'].default_value=.926
    nt.links.new(tex.outputs['Color'],mat.inputs['Base Color'])
    nt.links.new(tex.outputs['Color'],mat.inputs['Emission Color'])
    mat.inputs['Emission Strength'].default_value=.861
    out=node('OutputMaterial',298,207)
    nt.links.new(mat.outputs['BSDF'],out.inputs['Surface'])
    nt.nodes.active=tex
    for ob in surfaces:
        geo=ob.data
        uv=geo.uv_layers.active.data
        data=np.empty(len(uv)*2,'f');uv.foreach_get('uv',data)
        data=data.reshape(-1,2)
        data=(data-.5)*80./np.array([width,height])+.5
        uv.foreach_set('uv',data.astype('f').ravel())
        ob.visible_diffuse=False;ob.visible_glossy=False;ob.visible_shadow=False
        ob.visible_transmission=False;ob.visible_volume_scatter=False
        geo.update()

def live(s,harbour,kind):
    enable_mist(harbour)
    tree=b.data.node_groups.new('Lantern Post · Living paper','CompositorNodeTree')
    s.compositing_node_group=tree
    tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    def node(typ,label,x,y):
        n=tree.nodes.new(typ);n.label=label;n.location=(x,y);n.width=233
        return n
    stage=node('CompositorNodeRLayers','01    Stage and margins',-942,299)
    stage.scene=s
    background=node('CompositorNodeRLayers','02    Moving harbour',-1219,-99)
    background.scene=harbour
    sky=node('CompositorNodeMapUV','03    Follow the folds',-610,-141)
    mix=node('ShaderNodeMix','04    Project town onto ink',-268,240)
    mix.data_type='RGBA';mix.clamp_factor=True
    full=node('ShaderNodeMix','05    Return to full frame',42,230)
    full.data_type='RGBA'
    out=node('NodeGroupOutput','Camera print',364,201)
    link=tree.links.new
    hazy=valley(tree,background,-914,-113)
    link(hazy,sky.inputs['Image'])
    # The upper edge briefly rolls past the camera as the paper springs.
    # Hold the edge texels instead of sampling a black band outside the print.
    lo=node('ShaderNodeVectorMath','Keep lower margin',-1218,603)
    hi=node('ShaderNodeVectorMath','Keep upper margin',-933,618)
    lo.operation='MAXIMUM';hi.operation='MINIMUM'
    lo.inputs[1].default_value=(.001,.001,0.)
    hi.inputs[1].default_value=(.999,.999,1.)
    link(stage.outputs['UV'],lo.inputs[0]);link(lo.outputs[0],hi.inputs[0])
    link(hi.outputs[0],sky.inputs['UV'])
    link(stage.outputs['Harbour print'],mix.inputs[0])
    link(stage.outputs['Image'],mix.inputs[6])
    link(sky.outputs[0],mix.inputs[7])
    link(hazy,full.inputs[6]);link(mix.outputs[2],full.inputs[7])
    link(full.outputs[2],out.inputs[0])
    blend=full.inputs[0]
    for i,t in enumerate([1.748,2.217,22.623,23.133] if kind=='kraken' else [1.813,2.037,18.788,19.32]):
        blend.default_value=1. if i in (1,2) else 0.
        blend.keyframe_insert(data_path='default_value',frame=key(t))
    s.render.use_compositing=True
    s.render.use_sequencer=False
    s['Paper']='The first render layer carries the shape-keyed pages. The harbour feeds the UV map. Disable compositing for a quick preview using the packed print.'

def backdrop(scene):
    # Warm white void visible only to the camera. All other rays keep
    # the original light from the workshop and the water below it.
    w=scene.world;w.use_nodes=True
    nt=w.node_tree
    out=next(v for v in nt.nodes if v.type=='OUTPUT_WORLD')
    system=next(v for v in nt.nodes if v.type=='BACKGROUND')
    if 'river' in w.name:
        system.inputs[0].default_value=(.108,.156,.32,1)
        system.inputs[1].default_value=1.
    rays=nt.nodes.new('ShaderNodeLightPath');rays.location=(-445,418)
    white=nt.nodes.new('ShaderNodeBackground');white.location=(-113,-186)
    white.inputs[0].default_value=(1.,.99,.918,1);white.inputs[1].default_value=5.883
    m=nt.nodes.new('ShaderNodeMixShader');m.location=(222,138)
    out.location=(483,100)
    nt.links.new(rays.outputs['Is Camera Ray'],m.inputs[0])
    nt.links.new(system.outputs[0],m.inputs[1]);nt.links.new(white.outputs[0],m.inputs[2])
    nt.links.new(m.outputs[0],out.inputs[0])
    scene.render.film_transparent=False

def enable_mist(s):
    # Keep the nearest shops saturated and soften the far side of the valley.
    # Using ray distance keeps the result correct after changing a camera.
    # Steam and lantern bloom can stack more than eight transparent
    # surfaces in front of the tower. Do not truncate the depth rays there.
    s.cycles.transparent_max_bounces=48
    depth=s.world.mist_settings
    depth.start=17.5;depth.depth=76.
    depth.falloff='QUADRATIC'
    layer=s.view_layers[0];layer.use_pass_mist=True;layer.update_render_passes()

def valley(tree,source,x,y):
    fog=tree.nodes.new('ShaderNodeMix');fog.location=(x,y)
    fog.label='Apricot haze';fog.width=209;fog.data_type='RGBA'
    fog.inputs[7].default_value=(.652,.374,.225,1.)
    tree.links.new(source.outputs['Image'],fog.inputs[6])
    tree.links.new(source.outputs['Mist'],fog.inputs[0])
    return fog.outputs[2]

def dusk(s):
    enable_mist(s)
    tree=b.data.node_groups.new('Lantern Post · Evening air','CompositorNodeTree')
    s.compositing_node_group=tree
    tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    view=tree.nodes.new('CompositorNodeRLayers');view.scene=s;view.location=(-610,103)
    result=valley(tree,view,-280,120)
    final=tree.nodes.new('NodeGroupOutput');final.location=(48,114)
    tree.links.new(result,final.inputs[0])
    s.render.use_compositing=True
    s.render.use_sequencer=False
