"""Cubic control-point splines, closed turned hoops, and enamel lettering."""
from collections import defaultdict
import bpy as b
import numpy as np
from mathutils import Matrix
from .paint import surface

def paths(k,kind,nodes,collections):
    deck=defaultdict(list)
    for index,stem,mode,tech,col,count,res,pos,w,loop in k.splines:
        key=(index,stem,mode,tech,col,max(1,(count-3)//2),max(1,abs(res)))
        deck[key].append((pos,w,loop,res))
    for (i,stem,mode,tag,hue,spokes,resolution),sections in deck.items():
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
        collections[i].objects.link(ob);ob.parent=nodes[i];ob.location=center
        ob['Finish']=int(mode);ob['Technology ID']=int(tag)

def badges(k,kind,nodes,collections):
    import shapely as gp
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
        transform=Matrix(basis.tolist())@Matrix.Rotation(np.pi/2,3,'X')
        ob.matrix_basis=transform.to_4x4();ob.location=pos
        ob['Finish']=int(mode);ob['Technology ID']=int(tag)
