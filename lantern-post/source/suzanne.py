"""Run inside headless Blender to take the built-in Suzanne primitive to the U1."""
import bpy as b
import numpy as np
from pathlib import Path

if not b.app.background:
    raise RuntimeError('Use a factory-startup background process')
b.ops.mesh.primitive_monkey_add()
monkey=b.context.object
mod=monkey.modifiers.new(name='Smooth ear rims and brow',type='SUBSURF')
mod.levels=1
b.ops.object.modifier_apply(modifier=mod.name)
mesh=monkey.data
mesh.calc_loop_triangles()
points=np.array([tuple(v.co) for v in mesh.vertices],np.float32)
normal=np.array([tuple(v.normal) for v in mesh.vertices],np.float32)
faces=np.array([tuple(tri.vertices) for tri in mesh.loop_triangles],np.int32)
points*=.452/np.ptp(points[:,2])
points[:,2]-=points[:,2].min()
np.savez_compressed(Path(__file__).with_name('suzanne.npz'),vertices=points,normals=normal,faces=faces)
print('Suzanne', len(points),'vertices', len(faces), 'faces')
