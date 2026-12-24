"""Native look development. The WebGL window has its own matching optics."""
from math import tau,cos,sin
from haven_craft import colour,SWATCHES,STEPS,SUN,CLOUD,TIDE


def native():
    for m in SWATCHES.values():
        circuit=m['Circuit']
        if circuit not in (TIDE,CLOUD,SUN):continue
        tree=m.node_tree
        link=tree.links.new
        shader=tree.nodes.get('Principled BSDF')
        def node(kind,x,y,name):
            ob=tree.nodes.new('ShaderNode'+kind)
            ob.label=name
            ob.location=(x,y)
            return ob
        p=node('NewGeometry',-1240,290,'Metres')
        if circuit in (SUN,CLOUD):
            sun=circuit==SUN
            z=node('SeparateXYZ',-1010,290,'Elevation')
            link(p.outputs['Position'],z.inputs[0])
            fit=node('MapRange',-788,290,'From water to sky')
            fit.inputs['From Min'].default_value=0
            fit.inputs['From Max'].default_value=11.72 if sun else 48
            link(z.outputs['Z'],fit.inputs[0])
            paint=node('ValToRGB',-480,299,'Apricot' if sun else 'Nightfall')
            ramp=paint.color_ramp
            ramp.elements.remove(ramp.elements[1])
            stops=([(0,'ff425d'),(.498,'ff9251'),(.774,'ffce5e'),(1.,'fff6ca')] if sun else
                   [(0.,'ff6b99'),(.155,'a561c7'),(.382,'474eaa'),(.676,'241858'),(1.,'070b31')])
            for i,(height,c) in enumerate(stops):
                pt=ramp.elements.new(height) if i else ramp.elements[0]
                pt.color=colour(c)
            link(fit.outputs[0],paint.inputs[0])
            for field in ('Base Color','Emission Color'):link(paint.outputs['Color'],shader.inputs[field])
            shader.inputs['Emission Strength'].default_value=1.23 if sun else .628
        else:
            # A cyclic orbit through a 4D noise field keeps the water moving
            # at the loop seam without turning any image into a height map.
            stretch=node('VectorMath',-1010,290,'Long ripples')
            stretch.operation='MULTIPLY'
            stretch.inputs[1].default_value=(1.294,7.48,1)
            link(p.outputs['Position'],stretch.inputs[0])
            phase=node('VectorMath',-806,290,'Current')
            phase.operation='ADD'
            link(stretch.outputs[0],phase.inputs[0])
            ripple=node('TexNoise',-575,290,'Canal wavelets')
            ripple.noise_dimensions='4D'
            ripple.inputs['Scale'].default_value=1.811
            ripple.inputs['Detail'].default_value=2.531
            ripple.inputs['Roughness'].default_value=.367
            link(phase.outputs[0],ripple.inputs['Vector'])
            for i in range(65):
                t=i*tau/16
                for key,v in ((phase.inputs[1],(0.,.115*sin(t),.452*cos(t))),(ripple.inputs['W'],.582*sin(t))):
                    key.default_value=v
                    key.keyframe_insert(data_path='default_value',frame=1+i*STEPS/64)
            bump=node('Bump',-317,290,'Rippling reflection')
            bump.inputs['Distance'].default_value=.035
            bump.inputs['Strength'].default_value=.19
            link(ripple.outputs['Fac'],bump.inputs['Height'])
            link(bump.outputs[0],shader.inputs['Normal'])
            shader.inputs['Base Color'].default_value=colour('498fc3')
            shader.inputs['Metallic'].default_value=.874
            shader.inputs['Roughness'].default_value=.103
            shader.inputs['Emission Strength'].default_value=.064
