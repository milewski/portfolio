"""Articulate the eight arms and three overhand grips in Blender."""
from sea_sculpt import *
from mathutils.geometry import interpolate_bezier

# The three longer arms can reach back for a load. Five low arms brace the
# body and paddle. All controls are authored in the same metre space as the dock.
outlines=[
[(.417,.062,1.084),(.782,.176,1.061),(1.061,.252,1.126),(1.417,.243,1.431),
 (1.796,.206,1.811),(2.173,.179,1.937),(2.453,.131,1.764),(2.493,.062,1.465),
 (2.367,-.082,1.227),(2.149,-.179,1.196),(2.02,-.207,1.328),(2.107,-.182,1.444)],
[(-.013,.165,1.126),(-.417,.495,1.252),(-.922,.596,1.503),(-1.428,.58,1.83),
 (-1.533,.542,2.212),(-1.42,.471,2.648),(-1.442,.289,2.981),(-1.701,.154,3.112),
 (-1.883,-.024,3.052),(-1.952,-.091,2.883),(-1.844,-.107,2.776),(-1.721,-.112,2.838)],
[(-.191,.083,1.087),(-.612,.201,1.121),(-1.075,.248,1.27),(-1.369,.202,1.508),
 (-1.802,.068,1.727),(-2.17,.014,1.667),(-2.423,-.027,1.409),(-2.558,-.191,1.081),
 (-2.535,-.309,.856),(-2.387,-.417,.704),(-2.184,-.447,.713),(-2.131,-.453,.882)],
[(.479,-.236,1.112),(.793,-.415,1.033),(1.071,-.583,.903),(1.397,-.729,.896),
 (1.698,-.803,1.077),(1.968,-.847,1.325),(2.254,-.791,1.369),(2.521,-.737,1.289),
 (2.731,-.663,1.166),(2.871,-.622,1.159)],
[(.403,-.278,1.033),(.606,-.512,.872),(.716,-.736,.574),(.941,-.896,.312),
 (1.304,-1.024,.256),(1.633,-1.057,.387),(1.695,-1.031,.614),
 (1.569,-.947,.748),(1.384,-.891,.729),(1.298,-.837,.601)],
[(.213,-.32,.955),(.242,-.641,.775),(.225,-.852,.479),(.177,-1.138,.283),
 (-.081,-1.286,.162),(-.239,-1.47,-.052),(-.197,-1.582,-.218),(.043,-1.567,-.347),
 (.299,-1.491,-.2),(.312,-1.46,-.045)],
[(-.077,-.336,1.02),(-.344,-.616,.833),(-.574,-.905,.512),(-.866,-1.093,.441),
 (-1.118,-1.264,.517),(-1.206,-1.353,.718),(-1.114,-1.394,.864),
 (-.928,-1.452,.891),(-.841,-1.492,.805),(-.846,-1.498,.712)],
[(-.183,-.195,1.001),(-.601,-.46,.94),(-1.017,-.649,1.093),(-1.417,-.728,1.202),
 (-1.757,-.725,.988),(-1.956,-.736,.654),(-2.075,-.844,.326),(-2.047,-.958,.07),
 (-1.927,-1.086,-.078),(-1.717,-1.214,-.065)]
]
rests=['Sweep','Rise','Stream']
throws=['Reach','Latch','Hoist','Uncurl','Display','Wind up','Release','Follow through']

def bend(i,k):
    points=[]
    for j,(x,y,z) in enumerate(outlines[i]):
        u=j/(len(outlines[i])-1)
        h=min(1,u*1.52);h=h*h*(3-2*h)
        s=-1 if i in (1,2,6,7) else 1
        if k==0:
            x+=s*h*.067;y-=.114*h;z-=h*(.189+.09*sin(u*6.8+i))
        if k==1:
            x-=s*h*.089;y+=.19*h*sin(6.82*u+.59*i)
            z+=h*(.221+.103*cos(u*6.8+i)+(.159 if i in (2,4,7) else 0))
        if k==2:
            x-=h*(.402+.197*cos(u*4.22))
            y+=h*(.396*sin(u*3.68+i)-.197)
            z+=h*(.249*sin(u*4.236-i*1.16)-.148)
        points.append((x,y,z))
    return points

def grasp(i,k,track):
    # The last seven centres form the same hooked saddle in every grip.
    # The lid of a container sits 0.2415 m above its centre.
    j=max(0,min(5,k-1))
    x,y,z=track[j]
    if k==0:y-=.701;z+=1.338 if i==0 else .759
    if k==7:
        x+=(-.229 if i==2 else .136);y-=.358;z-=.813
    start=outlines[i][0]
    bends=[
      [(.797,.442,1.168),(1.179,1.087,1.356),(1.937,1.424,1.832)],
      [(.168,.568,1.241),(.814,1.39,1.451),(1.376,1.966,1.671)],
      [(-.373,.526,1.147),(-.157,1.394,1.384),(.563,2.136,1.548)]
    ][i]
    if k<=2:
        p=[start,*bends,(x-.69,y-1.254,z+.412),(x-.16,y-1.119,z+.709)]
        if i==0:
            p=[start,(.821,.087,1.164),(1.295,.445,1.481),(1.887,.916,2.537),
                (x-.861,y-1.836,2.874+.266*(k==0)),(x-.264,y-1.237,max(2.469,z+.592))]
    elif k==3:
        p=[
          [start,(.882,.267,1.204),(1.447,.728,1.426),(1.821,.969,2.153),(2.36,1.034,2.959),(x-.186,y-.982,z+.636)],
          [start,(.148,.742,1.215),(.509,1.365,1.717),(.712,1.633,2.674),(1.01,1.677,3.271),(x-.216,y-.94,z+.681)],
          [start,(-.628,.542,1.23),(-1.046,.898,1.73),(-1.284,1.365,2.288),(-1.142,1.574,3.224),(x-.146,y-1.004,z+.589)]
        ][i]
    else:
        # The centre arm rises behind the head and turns over its crown.
        if i==0:
            p=[start,(.842,.201,1.119),(1.242,.093,1.246),
               (1.349+.129*(x-2),-.134,1.818),(x-.434,y-.711,z+.155),(x-.291,y-.981,z+.432)]
        elif i==1:
            p=[start,(-.353,.664,1.503),(-.776,1.024,2.222),(-.609,1.157,3.171),
               (x*.532-.216,.672,3.808),(x-.431,y-.653,z+.293),(x-.216,y-.973,z+.578)]
        else:
            p=[start,(-.582,.089,1.013),(-1.053,-.004,1.292),
               (-1.372,-.237,1.91),(x-.347,y+.181,z+.064),(x-.481,y-.489,z+.411)]
    if k==7:
        p.extend([(x,y-.69,z+.285),(x,y-.512,z+.096),(x,y-.274,z-.142),
                  (x,y+.045,z-.174),(x,y+.267,z-.088),(x,y+.431,z+.098),(x,y+.416,z+.211)])
    else:
        p.extend([(x,y-.73,z+.55),(x,y-.468,z+.391),(x,y-.193,z+.333),
                  (x,y+.107,z+.321),(x,y+.342,z+.322),(x,y+.445,z+.219),(x,y+.436,z+.07)])
    return p

def guide(points):
    # Pass one segment per control pair through Blender's cubic evaluator.
    # Preserve ring correspondence across poses, even during overhand throws.
    p=[Vector(q) for q in points]
    c=[]
    for j in range(len(p)-1):
        a,b=p[j:j+2];length=(b-a).length
        u=(b-p[max(0,j-1)]).normalized()
        v=(p[min(j+2,len(p)-1)]-a).normalized()
        c.extend(interpolate_bezier(a,a+.32*length*u,b-.32*length*v,b,14)[:-1])
    c.append(p[-1])
    pts=np.array(c)
    # A blend of arc distance and segment index keeps the hook in the same
    # rings for each pose. The final control point tapers to a soft tip.
    q=np.linspace(0,1,len(pts))
    a=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    t=.593*q+.407*a/a[-1]
    return np.column_stack([np.interp(np.linspace(0,1,77),t,a) for a in pts.T])

def normal(a):return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-10)
def geometry(i,points,grabbing=False):
    pos=guide(points);n=len(pos);t=np.linspace(0,1,n)
    tangent=normal(np.gradient(pos,axis=0))
    r=np.interp(t,[0,.11,.25,.41,.596,.736,.846,.929,.974,.996,1],
        [.248,.219,.175,.141,.113,.089,.078,.055,.034,.013,.003] if grabbing else
        [.248,.213,.168,.134,.104,.087,.069,.045,.026,.011,.003])
    # Parallel transport keeps the rings on the underside as an arm turns over.
    w=Vector((0,-.676,-.759))
    turns=[]
    for j,v in enumerate(tangent):
        b=Vector(v)
        if j:w=Vector(tangent[j-1]).rotation_difference(b)@w
        w=(w-w.dot(b)*b).normalized()
        turns.append(w)
    down=np.array(turns)
    side=normal(np.cross(down,tangent))
    # A light twist reveals a little of the underside in the outer curls.
    spin=t*(.53 if i in (0,1,5) else -.46)
    down,side=down*np.cos(spin[:,None])+side*np.sin(spin[:,None]),side*np.cos(spin[:,None])-down*np.sin(spin[:,None])
    segments=24
    angle=np.arange(segments)*tau/segments
    verts=[];faces=[];colors=[]
    def strip(a,b,size,m):
        for index in range(size):
            j=(index+1)%size
            faces.append((a+index,b+index,b+j,a+j))
            colors.append(m[index] if isinstance(m,list) else m)
    for j in range(n):
        ring=down[j]*np.cos(angle[:,None])+side[j]*np.sin(angle[:,None])
        verts.extend(pos[j]+ring*r[j])
        if j:
            stripe=[1 if min(k+.5,segments-k-.5)<3.29 and j>11 else 0 for k in range(segments)]
            strip((j-1)*segments,j*segments,segments,stripe)
    faces.append(tuple(range((n-1)*segments,n*segments))[::-1]);colors.append(0)
    # Fewer, hollow cups, flush at the base and smaller at the tips.
    start=17 if i in [0,1,2,4,6] else 25
    for j in range(start,68,6 if i<3 else 7):
        width=r[j]*(.533 if i in (1,2,4,6) else .477)
        p=pos[j];axis=down[j]
        k=14;v=np.arange(k)*tau/k
        radial=np.cos(v[:,None])*tangent[j]+np.sin(v[:,None])*side[j]
        facebase=len(faces)
        profile=[(.761,.762),(.97,1.01),(1.081,.91),(1.119,.684),(1.084,.466),(1.037,.381),(1.018,.01)]
        for layer,(h,size) in enumerate(profile):
            offset=len(verts)
            verts.extend(p+axis*r[j]*h+width*radial*size)
            if layer:strip(offset-k,offset,k,[1,1,2,2,3,3][layer-1])
        for k in range(facebase,len(faces)):faces[k]=tuple(reversed(faces[k]))
    return np.asarray(verts),faces,colors

def build(root,base):
    tracks=json.loads((base/'source'/'sling.json').read_text())['arms']
    for i,points in enumerate(outlines):
        if i in [0,3]:
            binder('04   Cargo lifters' if i==0 else '05   Swimming arms')
        arm=pivot('Compose • arm '+str(i+1),root,points[0],['curl',i])
        rest,faces,colors=geometry(i,points)
        obj=surface(arm,'Tentacle '+str(i+1),rest,faces,ice)
        for paint in [under,sucker,groove]:obj.data.materials.append(paint)
        obj.data.polygons.foreach_set('material_index',np.asarray(colors,dtype='i4'))
        obj.shape_key_add(name='Basis',from_mix=False)
        for j,key_name in enumerate(rests+(throws if i<3 else [])):
            pose=bend(i,j) if j<3 else grasp(i,j-3,tracks[i]['path'])
            position,_,_=geometry(i,pose,j>=3)
            shape=obj.shape_key_add(name=key_name,from_mix=False)
            shape.data.foreach_set('co',np.asarray(position,dtype='f').ravel());shape.value=0
        obj['Purpose']='Pick up, swing and release a container' if i<3 else 'Propulsion and balance'
