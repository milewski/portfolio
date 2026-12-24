"""The draughtsman's three right-handed mice, in millimetres.

+Y is towards the charging port. Lofts follow the crest of the palm and
the height of the switch hinges. The thumb shelf has its own cross sections.
"""
from shops import (
    ALLOY, RGB, O, box, cyl, disc, grid, group, joint, logo,
    path, rod, tint, vec,
)

MODELS = {
    # length / width / height, upper shell, flank, key plates, edge
    '2S': ((126, 85.7, 48.4), '203e54', '1c3244', '34556d', '9cb7ca'),
    '3': ((124.9, 84.3, 51), '3d424e', '323644', '535964', '737a85'),
    '4': ((128.2, 88.4, 50.8), 'e6e6e3', 'adb6c1', 'f8f6ef', '818997'),
}
JET = '151d2a'
STEEL = 'dce4ed'
LED = '5cffac'


def palm(model, upper, flank, edge):
    # Left rim rises into the thumbwheel shoulder. The opposite flank falls
    # away towards the pinky. Equal-vertex sections allow editable quad strips.
    sections = [
        (-62, 10, 5, 10), (-60, 10, 13, 17), (-54, 10, 22, 28),
        (-45, 10, 29, 38), (-29, 10, 33, 47), (-16, 10, 34, 50.2),
        (-6, 11, 34, 49), (6, 11, 33, 46), (17, 10, 31, 40),
        (32, 9, 29, 32), (49, 9, 28, 23), (58, 9, 25, 17),
        (61, 7, 18, 14), (62, 3, 11, 12),
    ]
    rows = []
    for y, x, w, h in sections:
        reach = 1 if model != '2S' else 1.05
        rows.append([(x + w*u, y, 2 + (h-2)*v) for u, v in [
            (1, .34), (.97, .12), (.80, .02), (.51, 0), (-.52, 0),
            (-.83, .06), (-.91, .29), (-reach, .67), (-.99, .84),
            (-.9, .94), (-.68, .99), (-.39, 1), (0, .981), (.38, .91),
            (.69, .78), (.90, .60),
        ]])
    grid(rows, upper, close=True, cap=True)
    # Black foot and the older 2S's silver reveal, visible around the heel.
    for z, height, colour, size in [(0, 3.2, JET, .89), (2.4, 2.7, edge, .92)]:
        grid([[(x+w*size*u, y*.988, z+height*v) for u, v in [
            (1,.75), (.95,.18), (.8,0), (-.8,0), (-.95,.18), (-1,.75),
            (-.94,1), (.94,1),
        ]] for y,x,w,h in sections], colour, ALLOY, close=True, cap=True)
    # Thumb rest curves down into a broad wing at the base.
    wing = [(-47,-22,16), (-43,-28,18), (-33,-38,23), (-22,-43,26),
            (-13,-44,27), (0,-42,28), (10,-38,28), (15,-33,27), (19,-24,24)]
    rows = []
    for y, x, h in wing:
        rows.append([(u, y, v) for u,v in [
            (-9,3), (x+4,2), (x+1,3), (x,6), (x+1,9),
            (min(x+5,-16),10), (max(x+6,-30),12), (max(x+8,-26),16),
            (max(x+10,-24),h), (-13,h-.5), (-9,h*.49),
        ]])
    grid(rows, flank, close=True, cap=True)
    if model == '2S':
        path([(x,y,5) for y,x,h in wing], 1.3, edge, ALLOY, smooth=3)
        for i in range(4):
            y = -28 + i*8
            for sign in (-1,1):
                path([(-37,y,10.5), (-30,y+sign*4,12.6), (-26,y+sign*7,17.1),
                      (-24,y+sign*8,22)], .46, '63859e')
        for j in range(3):
            box((-30, 3+j*3.4, 12.2), (4,1.4,1.2), LED, .35,(0,-23,0),RGB)
    elif model == '3':
        for i in range(7):
            y = -31 + i*5.7
            path([(-36,y,10.6),(-30,y+2,12.3),(-26.3,y+4,16.3),
                  (-24.6,y+5,22.3)], .83, '59606f', smooth=3)
        box((-36,-16,10.8), (4,12,1.8), edge, .6)
    else:
        # The Actions Ring is a second thumb surface recessed into the wing.
        rim = [(-25,-34,14.4),(-36,-29,10.9),(-41,-17,10.2),(-35,4,11.5),
               (-30,10,14),(-25,8,20.6),(-23,-15,21.7),(-25,-34,14.4)]
        path(rim,.96,'666e80',smooth=3)
        for j in range(8):
            y = -27+j*4.4
            path([(-35,y,11),(-30,y,12.9),(-26,y,17),(-25.5,y,19.7)],.84,'86919e',smooth=3)


def buttons(model, key):
    # Separate switch plates follow the asymmetric fall across the nose.
    # The back cut on the fourth generation is continuous and diagonal.
    for side in (-1,1):
        rows=[]
        for y,w,h in [(7,29,47.1), (13,28.8,45), (25,28,39.8),
                      (40,27,31.9), (54,26,24.4), (59,23,20.6), (61,18,18)]:
            row=[]
            for u,v in [(.95,0),(.71,0),(.48,0),(0,0),(0,1),(.48,1),
                        (.82,1),(.94,1),(.99,.91),(1,.67)]:
                yy = y
                if y==7:
                    if model=='4': yy += 4*u*side
                    elif model=='3': yy += 4-7*u
                    else: yy -= 1+3*u*u
                if y>=54: yy -= (side+1)*3.9*u*u
                x = 8 + side*(.75+u*w)
                z = h - (8.1*u*u + 2.5*u if side>0 else 2*u*u-1.2*u)
                thickness = min(z-5,4.0+7.8*u*u)
                row.append((x,yy,z-thickness*(1-v)))
            rows.append(row if side>0 else row[::-1])
        grid(rows,key,close=True,cap=True)
    # Wheel well, two stainless shoulders and the ratchet between them.
    with group((8,34,35),(-27,0,0)):
        box(O,(12.8,31,4),JET,1.7)
        axle = JET if model=='2S' else 'aab5c0'
        rod((-4.4,0,-.7),(4.4,0,-.7),10,axle,ALLOY,24)
        for i in (-1,1):
            rod((i*3.3,0,-.7),(i*4.4,0,-.7),10.4,STEEL,ALLOY,24)
        for angle in range(-66,67,12):
            with group((0,0,-.7),(angle,0,0)):
                box((0,0,10.1),(6.4,.8,.8), '637080' if model=='2S' else STEEL, mode=ALLOY)
    with group((8,2,46.1),(-14,0,0)):
        box(O,(7.9,11,3.5),JET,1.4)
        box((0,0,1.1),(6,9,2.8),tint(key,.85),1.1)
    if model=='4':
        cyl((8,-7.2,49),1.32,1.8,LED,RGB,10)
    # Horizontal wheel and the generation-specific navigation switch layouts.
    with group((-24,0,35), (0,-14,0)):
        box(O,(6,32,12),JET,2.6)
        y=5 if model=='2S' else 0
        disc((-1.7,y,0),5.3,14, '53647b' if model=='2S' else STEEL,ALLOY,16)
        for j in range(6):
            disc((-1.7,y+1.6*j-4,0),5.56,.71,'737c8d',ALLOY,16)
        if model=='2S':
            for i in (-1,1):
                box((-3,-9,i*2.9),(3,10.8,4.5),key,1.1,(19,0,0))
        else:
            for i in (-1,1):
                box((-1.1,i*6.1,-8.4),(3.4,11.6,4.6),JET,1.5)
            if model=='3':
                box((-3,-12.4,0),(1,4,1.8),LED,.4,mode=RGB)
            else:
                box((-1,-15,-8.4),(3.6,4.9,4.6),JET,1.3)


def mouse(version, seat, yaw):
    label='Logitech MX Master '+version
    size, upper, flank, key, edge = MODELS[version]
    # Mild enlargement keeps both wheels readable beside the iMac.
    with joint(label,seat,yaw,tag=label):
        with group(O,scale=vec(size)/vec((126,86,51))*.0031):
            palm(version,upper,flank,edge)
            buttons(version,key)
            # Charging port and oval status slot.
            box((7,61.8,7.8),(10.5,2.2,4.8),JET,1)
            box((7,63,7.8),(7.6,.7,1.3),'8f98a3',.28)
            if version=='4':
                logo('logi',(-11,14,45.1),12.6,'626876',(68,0,0),label)
