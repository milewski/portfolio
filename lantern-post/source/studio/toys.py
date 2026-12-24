"""Open either native scene and use the export command to republish your edits.

 blender --background --factory-startup --python source/studio/toys.py -- shop
 blender --background --factory-startup --python source/studio/toys.py -- orbit
 blender --background print-shop.blend --python source/studio/toys.py -- export
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from toys_studio import *


def shop():
    from toys_cast import rally, tug, rocket, crane, slicer, ascent, ignition, garage
    scene = begin('Printworks • three pocket expeditions', 2)
    scene['publisher'] = 'print-shop'
    rally()
    tug()
    rocket()
    crane(False)
    crane(True)
    slicer()
    ascent()
    ignition()
    garage()
    import toys_wiring, toys_return
    toys_wiring.install()
    toys_return.airlift()
    toys_return.thermal()
    toys_return.splash()
    studio(scene)
    camera(scene,(1.75,-4.7,2.73),(0,0,.257),3.35)
    note('Inside the U1', """PRINTWORKS    /    03
Roadster, Tugboat and Skylark fit the print bed at 1:1. Travel is along -Y
and height is measured from the build plate. The launch rigs use the same
origins in the motion actions and on the physical drawer in the village.
The car suspension, steering and hubs each have their own 60-frame action.
The reveal of wet filament tracks the machine's nozzle in world space.
The three radio kits are children of the vehicle sockets. The bench uses
the lift tray to set their contacts at the height of Ferris's solder tip.
Skyway stores a normalized horizontal journey and metre-scale offsets.
Crown, Surge and Spindles make the impact plume and its secondary wash.
The cabin lights, white caps and exhaust cones retain their own materials.

To make an edit, adjust the appropriate collection or action, save and
run the export command from source/studio/toys.py. Do not run shop again
unless restoring a study copy from scratch.
""")
    return scene


def main():
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['export']
    if args[0]=='export':
        scene=b.context.scene
    elif args[0]=='shop':
        scene=shop()
    elif args[0]=='orbit':
        from toys_earth import orbit
        scene=orbit()
    else:
        raise ValueError('Expected shop, orbit or export')
    title = scene['publisher']
    assert title in ('print-shop','orbit')
    scene.frame_set(1)
    b.context.view_layer.update()
    PROOFS.mkdir(parents=True, exist_ok=True)
    audit(scene)
    if args[0]!='export':
        save(scene,title)
    publish(scene,title)
    if 'proof' in args:
        write_proof(scene,title)


if __name__=='__main__':
    main()
