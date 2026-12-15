"""Bake contact light in Blender at export. No additional runtime draw calls."""
from math import cos, sin, sqrt, pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def occlude(batch):
    points, normals, _, lamps, faces = batch
    if len(points) < 400 or not faces:
        return
    bvh = BVHTree.FromPolygons(points, faces, all_triangles=True)
    sun = Vector((-.45,-.69,.74)).normalized()
    sample = []
    for j in range(12):
        z=(j+.5)/12
        phase=j*2.39996323
        x,y = cos(phase)*sqrt(z),sin(phase)*sqrt(z)
        sample.append((x,y,sqrt(1-z)))
    memo={}
    for i,(p,n) in enumerate(zip(points,normals)):
        a,b,c,_=lamps[i]
        if a in (3,34,35,36,37,40,41):
            continue
        key=(p,n)
        if key not in memo:
            N=Vector(n)
            U=Vector(p).normalized()
            X=N.orthogonal().normalized()
            Y=N.cross(X)
            origin=Vector(p)+N*.0027+U*.00021
            total=0
            for x,y,z in sample:
                d=bvh.ray_cast(origin,X*x+Y*y+N*z,.241)[3]
                if d is not None:
                    total+=(1.-d/.241)**1.5
            strength=1-min(.486,total*.065)
            if N.dot(sun)>.012 and U.dot(sun)>0:
                d=bvh.ray_cast(origin,sun,1.77)[3]
                if d is not None:
                    strength*=.71+.133*d/1.77
            memo[key]=int(255*strength+.5)
        lamps[i]=(a,b,c,memo[key])
