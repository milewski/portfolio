"""The bridge post. Saddle mail, a queue on wheels and the Composer express."""
from mascots import *

def logo_cast(name,depth,color,side):
    # Preserve both negative spaces and the original winding of the vector outlines.
    v,f=paths(name)
    for i in [-1,1]:
        geom([(x,i*depth/2,z) for x,_,z in v],np.asarray(f)[:,::-i],color,0)
    for loop in marks[name]['loops']:
        pts=[p for i,p in enumerate(loop) if i==0 or p!=loop[i-1]]
        if pts[0]==pts[-1]:pts.pop()
        for j,(x,z) in enumerate(pts):
            u,h=pts[(j+1)%len(pts)]
            geom([(x,-depth/2,z),(u,-depth/2,h),(u,depth/2,h),(x,depth/2,z)],[(0,1,2),(2,3,0)],side)

def rabbitmq():
    from wagon import wagon
    wagon(logo_cast)

from saddle import ollama

def elephpant():
    from elephant import elephant
    elephant()
