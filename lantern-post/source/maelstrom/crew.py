"""Additive acting controls over the Blender mail-run action."""
from .workroom import *
from . import keys

def characters():
    # An empty in the theatre points to a joint by name and an optional
    # left/right index. The bind list works with any order of the parcels.
    for name,order,role in [
      ('Traefik • line up',0,'captain'),('Traefik • watch the load',0,'head'),
      ('Traefik • paddle',0,'left'),('Traefik • paddle',1,'right'),
      ('Traefik • eyelids',0,'pilotBlink'),('Traefik • eyelids',1,'pilotBlink'),
      ('Moby • flipper',0,'fin'),('Moby • flipper',1,'fin'),
      ('Moby • gaze',0,'eye'),('Moby • gaze',1,'eye'),
      ('Moby • eyelid',0,'blink'),('Moby • eyelid',1,'blink'),
      ('Sloth / head',0,'sloth'),('Owl / head',0,'owl'),('FrankenPHP • head',0,'frank'),
      ('Android / head',0,'droid'),('Gramophone • horn',0,'horn')]:
        ob=control('Reaction • '+role)
        ob['Direct']=name;ob['Member']=order
        s=2*order-1
        def play(t):
            a=arc(t,3.318,4.691,20.214,22.378)
            fear=arc(t,4.513,5.343,16.154,16.638)
            down=arc(t,9.895,10.829,12.347,12.879)
            dash=arc(t,12.73,13.214,14.326,14.736)+arc(t,18.417,18.817,19.622,20.194)
            hang=arc(t,14.265,14.88,16.601,17.09)
            signal=arc(t,15.855,16.178,16.525,16.79)
            spout=arc(t,16.894,17.377,18.161,18.553)
            kick=ring(t,14.398,3.98,4.)+.771*ring(t,17.264,3.117,3.032)
            exhale=bump(t,16.592,.152)
            flap=sin(16.046*t+s*1.76)
            pump=arc(t,5.044,5.253,6.088,6.777)+arc(t,11.071,11.423,12.292,13.114)
            if role=='captain':
                ob.location.z=.127*bump(t,5.176,.153)+.047*abs(flap)*fear-.053*down
                ob.rotation_euler=(.088*fear-.193*signal,.147*kick-.161*dash+.102*flap*fear,-.17*down+.066*sin(6.283*t)*a)
            if role=='head':
                ob.rotation_euler=(-.37*fear+.132*kick-.137*hang+.218*down,-.124*fear+.118*signal,.421*fear-1.233*hang+.129*flap*pump)
                ob.location.z=.046*signal+.023*abs(flap)*fear
            if role in ['left','right']:
                ob.location=(0,-.024*fear,.094*signal+.071*pump)
                ob.rotation_euler=(.273*dash+.156*pump*flap,
                    s*(.336*fear+(.696+.676*flap)*pump+.31*hang*flap+1.619*signal+dash*.203+.433*spout),
                    s*(-.104*fear+.246*signal-.268*dash))
            if role=='pilotBlink':
                blink=max(bump(t,a,.067) for a in [6.104,11.39,14.432,17.244,18.97])
                ob.scale.z=1.-.929*blink
            if role=='blink':
                ob.scale=(1.,1.-.387*exhale,1.+.077*fear-.903*exhale+.043*dash)
            if role=='eye':
                ob.rotation_euler.z=s*(.38*fear-.349*hang-.126*spout)
                ob.location.x=s*(-.032*fear+.053*dash-.013*hang)
                ob.location.z=.06*fear+.019*spout-.021*dash
                ob.scale=(1.-.239*fear+.084*spout,)*3
            if role=='fin':
                ob.rotation_euler=(s*(.161*flap*(pump+dash)+.106*kick),.298*(flap*dash+pump*flap+spout)+.181*hang,
                      s*(-.12*hang+.247*flap*(pump+spout)+.144*flap*dash))
            if role=='sloth':ob.rotation_euler=(.387*down-.183*fear,-.091*fear,1.317*a)
            if role=='frank':ob.rotation_euler=(-.073*a+.077*down,.052*sin(10.18*t)*a,-.126*a+.049*flap*pump)
            if role in ['owl','droid']:
                ob.rotation_euler=(-.293*a+.223*down+.261*pump,.068*sin(10.18*t)*a,-.667*a+.109*flap*pump)
            if role=='horn':ob.rotation_euler.x=-a*(.123+.046*sin(14.737*t))
        keys.transforms([ob],play,keys.keys(2.973,22.551,2),'Acting')
