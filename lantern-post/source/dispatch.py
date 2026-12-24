"""The terminal, press and travelling crates share a single six-slot manifest."""
from shops import *

languages=['JavaScript','TypeScript','Rust','PHP','Flutter','Dart']
colours=['edaa26','2478bb','cd5027','8066b3','1b9ec0','177878']
def crate(index):
    name=languages[index]
    c=colours[index]
    rail=tint(c,.78)
    # Corners project beyond the corrugations. The crane can pick up the
    # iron cap without crushing the wooden rim of the box below it.
    with joint(name+' • intermodal crate',anim=['freight',index],tag=name):
        box((0,0,.241),(.514,.707,.449),c,.019,mode=METAL)
        for j in range(-4,5):
            box((.054*j,0,.464),(.026,.688,.016),rail,.004)
        for s in [-1,1]:
            for j in range(-5,6):
                box((.256*s,j*.056,.241),(.024,.023,.417),rail,.005)
            for z in [.022,.461]:
                box((.25*s,0,z),(.049,.74,.042),maple,.006,mode=WOOD)
                box((0,.362*s,z),(.518,.036,.042),peach,.006,mode=WOOD)
            for d in [-1,1]:
                box((d*.25,s*.35,.242),(.043,.043,.439),maple,.006,mode=WOOD)
                for z in [.023,.46]:
                    box((d*.249,s*.352,z),(.054,.062,.046),brass,.005,mode=METAL)
                    disc((d*.249,s*.384,z),.011,.004,umber,k=9)
            for j in range(-3,4):
                box((j*.059,s*.352,.241),(.024,.019,.404),rail,.004)
            # Side handles, latches and tie-downs.
            box((s*.267,0,.306),(.015,.171,.069),rail,.006)
            box((s*.27,0,.303),(.008,.132,.033),ink,.003)
            box((s*.269,.088,.094),(.008,.136,.038),'f2d891')
            for j in range(8):
                box((s*.274,.033+j*.015,.094),(.002,.007 if j%3 else .011,.024),ink)
        for i in [-1,1]:
            box((i*.153,0,.475),(.035,.709,.014),brass,.004,mode=METAL)
            cyl((i*.091,0,.474),.021,.018,iron,METAL,k=12)
            rod((i*.101,.374,.074),(i*.101,.374,.412),.01,brass,METAL,k=8)
            for z in [.082,.399]:
                box((i*.101,.371,z),(.071,.032,.041),iron,.004)
            box((i*.077,.375,.193),(.071,.031,.017),peach,.003)
        cyl((0,0,.477),.106,.012,iron,METAL,k=24)
        box((0,-.36,.241),(.404,.022,.376),rail,.015)
        # The elephant carries the one PHP wordmark. Its code crate
        # wears the opening tag the typist puts into dock.php.
        if name=='PHP':logo('<?php',(0,-.374,.241),.351,'fff5de',tag=name)
        else:logo(name,(0,-.374,.241),.332,'fff5de')

def press():
    # The west end of the conveyor is open over a lift. In the side wall
    # the three controls are stamped for versioning, bundling and rendering.
    with joint('Build press',(-5.072,0,0)):
        for x in [-.407,.407]:
            for y in [-.396,.396]:
                box((x,y,.335),(.071,.071,.68),iron,.012)
                box((x,y,.662),(.079,.09,.041),brass,.006)
        box((0,0,.046),(.938,.967,.088),ebony,.012)
        for s in [-1,1]:
            box((s*.421,0,.314),(.046,.839,.506),ocean,.01)
            box((0,s*.433,.332),(.787,.045,.496),ocean,.012)
            for x in [-.343,.343]:
                for z in [.127,.478]:disc((x,.463*s,z),.017,.019,brass,k=8)
        box((0,-.469,.29),(.711,.03,.247),ink,.013)
        for i,(name,col) in enumerate([('Git','c94325'),('Vite','7954b7'),('React','147d97')]):
            x=.222*(i-1)
            with group((x,-.495,.29),tag=name):
                box(O,(.208,.04,.196),col,.014)
                logo(name,(0,-.023,0),.16,white)
        for x in [-.46,.46]:
            box((x,0,.078),(.06,.923,.144),paint,.012)
        with joint('Press • ready light',(0,-.486,.526),anim=['feedLight']):
            box(O,(.611,.029,.022),'7affdc',EMIT)
        with joint('Press • rising rollers',(0,0,.681),anim=['feed']):
            for j in range(-2,3):
                disc((j*.147,0,-.064),.063,.747,brass if j%2==0 else iron,METAL,k=12)
            box((0,0,-.131),(.726,.728,.038),slate,.009)
            for s in [-1,1]:
                cyl((s*.246,0,-.37),.04,.465,iron,METAL)
