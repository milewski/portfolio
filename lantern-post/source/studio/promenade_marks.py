"""Brushwork for the ceramics, food stalls and insulated bags.

All letters become native editable Blender outline curves. This optional
font lookup runs only to redraw, never on re-export of an edited master.
"""
from shops import *
from pathlib import Path


@lru_cache(None)
def chinese_face():
    from fontTools.ttLib import TTFont
    for path in ['C:/Windows/Fonts/msyhbd.ttc',
                 '/System/Library/Fonts/PingFang.ttc',
                 '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc']:
        if Path(path).is_file():return TTFont(path,fontNumber=0)
    raise FileNotFoundError('A CJK typeface is needed to redraw the handbills')


@lru_cache(None)
def lettering(text):
    from fontTools.pens.basePen import BasePen
    font=chinese_face();glyphs=font.getGlyphSet();cmap=font.getBestCmap()
    loops=[];x=0
    class Brush(BasePen):
        def _moveTo(self,p):
            loops.append([]);self._lineTo(p)
        def _lineTo(self,p):
            loops[-1].append((p[0]+x,p[1]))
        def _qCurveToOne(self,b,c):
            a=self._getCurrentPoint()
            for i in range(1,4):
                t=i/3;u=1-t
                self._lineTo([u*u*a[j]+2*t*u*b[j]+t*t*c[j] for j in (0,1)])
        def _curveToOne(self,b,c,d):
            a=self._getCurrentPoint()
            for i in range(1,5):
                t=i/4;u=1-t
                self._lineTo([u**3*a[j]+3*t*u*u*b[j]+3*t*t*u*c[j]+t**3*d[j] for j in (0,1)])
    pen=Brush(glyphs)
    for ch in text:
        g=glyphs[cmap[ord(ch)]];g.draw(pen);x+=g.width+45
    artwork=gp.Polygon()
    for loop in loops:
        if len(loop)>=3:artwork=artwork.symmetric_difference(gp.Polygon(loop).buffer(0))
    u,l,v,h=artwork.bounds;size=v-u
    artwork=gp.transform(artwork,lambda pts:(pts-((u+v)/2,(h+l)/2))/size)
    return gp.orient_polygons(artwork.simplify(.0009,preserve_topology=True))


def sign(text,p,width,color,turn=0):
    art=lettering(text) if any(ord(c)>127 for c in text) else outline(text,lettering=True)
    with group(p,turn,width):pin(text,art,color)
