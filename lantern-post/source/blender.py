"""Open a new Blender background session for each edition of Lantern Post."""
from pathlib import Path
import sys,bpy
assert bpy.app.background, "Use Blender background mode for the build"
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE),str(HERE.parent/'studies'/'blender-deps')]
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
if 'audit' in args:
    import check_marks
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    import kit
    if 'mite' in args:
        import papermite
        papermite.build()
    elif 'rush' in args:
        import stampede as r
        r.walkway()
        for k in range(4):
            with kit.joint('Runner '+str(k),(-6+k*4,-4.,0)):r.letter(k)
        kit.output()
    elif 'swarm' in args:
        import exceptions as s
        s.build()
        kit.output()
    else:
        import town,traffic
        town.landscape()
        traffic.bustle()
        kit.output()
