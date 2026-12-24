"""Cubic control-point splines, closed turned hoops, and enamel lettering."""
from collections import defaultdict
import bpy as b
import numpy as np
from mathutils import Matrix
from .paint import surface

def independent_sections(deck):
    """Keep coincident stroke terminals distinct when the end caps are welded."""
    for key,sections in deck.items():
        if len(sections)==1 or all(section[2] for section in sections):
            yield key,sections
            continue
        batch=[];occupied=set()
        for section in sections:
            controls={tuple(point) for point in np.round(section[0],5)}
            if occupied.intersection(controls):
                yield key,batch
                batch=[];occupied=set()
            batch.append(section)
            occupied.update(controls)
        yield key,batch

def seal_rims(obj):
    # Blender caps a bevel with a separate ring of coincident points. Leave
    # the guide spline live, joining only those duplicate rims on evaluation.
    obj.modifiers.new('Seal end rings','WELD').merge_threshold=.00001

def enamel_fill():
    """An editable constrained fill. The old scanline cap could span separate
    contours with zero-area triangles wherever glyphs share a baseline."""
    tree=b.data.node_groups.new('Enamel · fill and counters','GeometryNodeTree')
    tree.interface.new_socket(name='Geometry',in_out='INPUT',socket_type='NodeSocketGeometry')
    tree.interface.new_socket(name='Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    slot=tree.interface.new_socket(name='Pigment',in_out='INPUT',socket_type='NodeSocketMaterial')
    start=tree.nodes.new('NodeGroupInput');start.location=(-680,90)
    fill=tree.nodes.new('GeometryNodeFillCurve');fill.location=(-456,155)
    # Ink islands such as the corners of the NVIDIA mark can touch at one
    # point. Separate those fans without splitting interior triangles.
    edge=tree.nodes.new('GeometryNodeInputMeshEdgeNeighbors');edge.location=(-680,-206)
    rim=tree.nodes.new('FunctionNodeCompare');rim.location=(-456,-186)
    rim.data_type='INT';rim.operation='LESS_THAN'
    left,right=[s for s in rim.inputs if s.enabled and s.name in ('A','B')]
    right.default_value=2
    split=tree.nodes.new('GeometryNodeSplitEdges');split.location=(-218,162)
    paint=tree.nodes.new('GeometryNodeSetMaterial');paint.location=(0,0)
    end=tree.nodes.new('NodeGroupOutput');end.location=(230,0)
    tree.links.new(start.outputs['Geometry'],fill.inputs['Curve'])
    tree.links.new(edge.outputs['Face Count'],left)
    tree.links.new(rim.outputs['Result'],split.inputs['Selection'])
    tree.links.new(fill.outputs['Mesh'],split.inputs['Mesh'])
    tree.links.new(split.outputs['Mesh'],paint.inputs['Geometry'])
    tree.links.new(start.outputs['Pigment'],paint.inputs['Material'])
    tree.links.new(paint.outputs['Geometry'],end.inputs['Geometry'])
    return tree,slot.identifier

def paths(k,kind,nodes,collections):
    deck=defaultdict(list)
    for index,stem,mode,tech,col,count,res,pos,w,loop in k.splines:
        key=(index,stem,mode,tech,col,max(1,(count-3)//2),max(1,abs(res)))
        deck[key].append((pos,w,loop,res))
    for (i,stem,mode,tag,hue,spokes,resolution),sections in independent_sections(deck):
        name=(k.techs[tag]+' · ' if tag else '')+stem+' · Line'
        path=b.data.curves.new(name,type='CURVE')
        path.dimensions='3D';path.resolution_u=resolution;path.render_resolution_u=resolution
        path.twist_mode='MINIMUM'
        path.bevel_depth=thick=float(max(np.max(row[1]) for row in sections))
        path.bevel_resolution=spokes;path.use_fill_caps=True
        path.materials.append(surface(kind,mode,hue))
        cloud=np.vstack([row[0] for row in sections])
        center=(cloud.min(axis=0)+cloud.max(axis=0))*.5
        for p,width,loop,res in sections:
            p=p-center
            spline=path.splines.new('BEZIER' if res else 'POLY')
            spline.use_cyclic_u=bool(loop)
            spline.use_smooth=True
            n=len(p)
            if res:
                spline.resolution_u=abs(res)
                points=spline.bezier_points;points.add(n-1)
                points.foreach_set('co',p.ravel())
                prev=np.roll(p,1,axis=0);nxt=np.roll(p,-1,axis=0)
                if not loop:prev[0]=p[0];nxt[-1]=p[-1]
                # Four anchors only for a circular ferrule.
                length=.2761423749154 if res<0 else 1./6
                dv=length*(nxt-prev)
                for point in points:
                    point.handle_left_type=point.handle_right_type='FREE'
                points.foreach_set('handle_left',(p-dv).ravel())
                points.foreach_set('handle_right',(p+dv).ravel())
                spline.radius_interpolation='CARDINAL'
            else:
                points=spline.points;points.add(n-1)
                pos=np.ones((n,4),'f');pos[:,:3]=p
                points.foreach_set('co',pos.ravel())
            points.foreach_set('radius',(width/thick).astype('f'))
        ob=b.data.objects.new(name,path)
        if any(not loop for _,_,loop,_ in sections):seal_rims(ob)
        collections[i].objects.link(ob);ob.parent=nodes[i];ob.location=center
        ob['Finish']=int(mode);ob['Technology ID']=int(tag)

def badges(k,kind,nodes,collections):
    import shapely as gp
    fill=None
    for i,letter,mode,tag,hue,area,pos,basis in k.art:
        path=b.data.curves.new(letter,type='CURVE')
        path.dimensions='2D';path.fill_mode='BOTH';path.resolution_u=2
        if letter.startswith('PHP 8 • '):
            path.extrude={'casting':.01,'bevel':.004,'letters':.002,'figure':.002}[letter.split()[-1]]
            path.bevel_depth=.0018 if letter.endswith('casting') else .0008
            path.bevel_resolution=2
        if letter.startswith('Qwen • '):
            path.extrude={'casting':.026,'bevel':.008,'letters':.003}[letter.split()[-1]]
            path.bevel_depth=.0031 if letter.endswith('casting') else .0014
            path.bevel_resolution=2
        path.materials.append(surface(kind,mode,hue))
        for shell in gp.get_parts(area):
            if shell.geom_type!='Polygon':continue
            for loop in (shell.exterior,*shell.interiors):
                coords=np.asarray(loop.coords,'f')[:-1]
                if len(coords)<3:continue
                spline=path.splines.new('POLY')
                spline.use_cyclic_u=True;spline.use_smooth=False
                n=len(coords)
                spline.points.add(n-1)
                pos4=np.zeros((n,4),'f');pos4[:,:2]=coords;pos4[:,3]=1.
                spline.points.foreach_set('co',pos4.ravel())
        ob=b.data.objects.new('Enamel · '+letter,path)
        collections[i].objects.link(ob);ob.parent=nodes[i]
        if path.extrude or path.bevel_depth:
            seal_rims(ob)
        else:
            if fill is None:fill=enamel_fill()
            tree,slot=fill
            path.fill_mode='NONE'
            mod=ob.modifiers.new('Constrained enamel fill','NODES')
            mod.node_group=tree
            mod.use_apply_on_spline=True
            if hasattr(mod,'properties'):mod.properties.inputs[slot]['value']=ob.active_material
            else:mod[slot]=ob.active_material
        transform=Matrix(basis.tolist())@Matrix.Rotation(np.pi/2,3,'X')
        ob.matrix_basis=transform.to_4x4();ob.location=pos
        ob['Finish']=int(mode);ob['Technology ID']=int(tag)
