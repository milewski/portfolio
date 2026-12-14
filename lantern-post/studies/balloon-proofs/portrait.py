"""Fast studio for reviewing the original edit cages and action, away from the village."""
from pathlib import Path
import bpy as b,subprocess,sys,json,math
from mathutils import Vector,Quaternion
base=Path(__file__).absolute().parents[2]
out=Path(__file__).absolute().parent
sys.path[:0]=[str(base/'source'),str(base/'studies/blender-deps')]
args=sys.argv[sys.argv.index('--')+1:]
title=args[0]
parts=[list(map(float,r.split(','))) for r in args[1:]]
import kit
from crossing import elephpant
from bunting import orchestra
from studio.saddle_print import accelerator,spotlight
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
with kit.joint('Express • elePHPant',anim=['courier',2],tag='PHP'):elephpant()
orchestra()
kit.BASE=out/title
kit.BASE.mkdir(exist_ok=True)
(kit.BASE/'studies').mkdir(exist_ok=True)
s=kit.output()
script="""
import * as T from 'three';import {advance} from './action.js';import fs from 'node:fs';
const {nodes,times}=JSON.parse(fs.readFileSync(0,'utf8')),rigs=[];
const objects=nodes.map((o,id)=>{
 const node=new T.Group();node.name=o.name;node.position.fromArray(o.p);node.rotation.set(...o.r,'ZYX');
 if(o.anim)rigs.push({o,id,node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()});
 return node;
});
nodes.forEach((o,i)=>{if(o.parent>=0)objects[o.parent].add(objects[i])});
console.log(JSON.stringify(times.map(t=>{
 advance(rigs,t);return rigs.map(({node:o,id})=>[id,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray()]);
})));
"""
data=json.dumps(dict(nodes=kit.nodes,times=[a[0] for a in parts])).encode()
takes=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],input=data,cwd=base/'web'))
pivots={int(o['Part']):o for o in s.objects if 'Part' in o}
for o in s.objects:
    if o.type=='LIGHT':o.hide_render=True
    if o.name=='River':
        for m in o.children_recursive:m.hide_render=True
s.world.color=(.445,.506,.639)
s.render.film_transparent=True;s.render.use_persistent_data=True
s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=-.41
s.cycles.use_denoising=True;s.cycles.samples=8;s.render.image_settings.color_mode='RGBA'
cam=s.camera;cam.data.type='ORTHO'
accelerator(s)
for i,(name,co,energy,size,rgb) in enumerate([
    ('Key',(-2.93,-4.58,6.64),290,2.5,(1,.922,.821)),
    ('Fill',(4.1,1.27,3.92),204,3.9,(.728,.83,1)),
    ('Rim',(-2.651,2.048,4.18),398,2.21,(.932,.903,1)),
    ('Bounce',(1.034,-.423,-1.713),14,2.871,(1,.79,.686))]):
    spotlight(s,name,co,energy,size,rgb)
express=s.objects['Express • elePHPant']
origin=s.objects['The valley']
for ob in s.objects:
    if ob.type=='LIGHT' and not ob.hide_render:ob['studio']=list(ob.location)
for i,((t,yaw,tilt,width,z,res,kind,*offset),take) in enumerate(zip(parts,takes)):
    for j,p,(x,y,u,w),sc in take:
        ob=pivots[j];ob.location=p;ob.rotation_quaternion=(w,x,y,u);ob.scale=sc
    origin.location=(0,0,0);origin.rotation_quaternion=(1,0,0,0)
    b.context.view_layer.update()
    pos=express.location.copy()
    if kind!=2:
        origin.location=-pos
        ang=express.rotation_quaternion.to_euler('ZYX').z
        spin=Quaternion((0,0,1),-ang-math.pi/2 if kind==1 else 0)
        origin.rotation_quaternion=spin
        origin.location=spin @ (-pos)
    for label,hide in [('Composer • travelling seat',kind==0),('Festival • balloon fan',kind==1),('Festival • orchestra box',kind!=2)]:
        for obj in s.objects[label].children_recursive:obj.hide_render=hide
    b.context.view_layer.update()
    focus=Vector((offset[0] if offset else 0,offset[1] if len(offset)>1 else 0,z))
    a,h=math.radians(yaw),math.radians(tilt)
    for light in s.objects:
        if 'studio' in light:light.location=Vector(light['studio'])+Vector((focus.x,focus.y,focus.z-1.75))
    cam.location=focus+9.87*Vector((math.sin(a)*math.cos(h),-math.cos(a)*math.cos(h),math.sin(h)))
    cam.rotation_euler=(focus-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=width
    s.render.resolution_x=s.render.resolution_y=int(res)
    s.render.filepath=str(out/(title+'-'+str(i)+'.png'))
    b.ops.render.render(write_still=True)
