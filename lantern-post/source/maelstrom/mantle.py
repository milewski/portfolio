"""Sculpted head, eyelid sockets and the pearlescent markings on its crown.

All modelling coordinates are local to the head control. Cheek details and
spots are shrinkwrapped once, leaving the individual cages editable.
"""
from .workroom import *
from . import palette as P
from mathutils.bvhtree import BVHTree

def skull(parent):
    # Z, half width, half depth, crown lean, retreat, cheek pinch.
    stations=[
      (-2.91,.44,.47, .03, .13,0.),
      (-2.84,1.22,1.27,.01,.09,0.),
      (-2.66,1.69,1.55,0.,.02,.015),
      (-2.494,1.792,1.659,0.,-.113,.021),
      (-2.257,1.765,1.693,0.,-.153,.054),
      (-2.047,1.687,1.701,0.,-.207,.077),
      (-1.81,1.684,1.761,0.,-.268,.094),
      (-1.54,1.832,1.891,0.,-.245,.145),
      (-1.241,2.052,2.028,0.,-.176,.19),
      (-.871,2.335,2.167,0.,-.081,.274),
      (-.508,2.644,2.265,0.,-.034,.282),
      (-.154,2.938,2.374,0.,-.013,.256),
      (.284,3.228,2.492,0.,.036,.17),
      (.697,3.439,2.595,-.003,.116,.172),
      (1.14,3.529,2.673,.023,.209,.167),
      (1.679,3.556,2.711,.079,.259,.126),
      (2.273,3.429,2.685,.173,.307,.048),
      (2.898,3.139,2.497,.287,.373,0.),
      (3.447,2.757,2.209,.416,.476,0.),
      (3.988,2.191,1.815,.542,.555,0.),
      (4.381,1.548,1.327,.638,.621,0.),
      (4.604,.902,.776,.702,.651,0.),
      (4.681,.402,.327,.716,.659,0.),
      (4.695,.102,.087,.72,.66,0.)]
    rows=[]
    for z,w,d,x,y,pinch in stations:
        row=[]
        for j in range(32):
            a=j*tau/32
            h=max(0,-sin(a))**2
            cheek=pinch*h*(.37+.62*sin(2*a)**2)
            row.append((x+w*cos(a),y+d*sin(a)-cheek,z+.063*h*cos(a)*bump(z,3,1.98)))
        rows.append(row)
    shell=loft(parent,'01 • Mantle and neck',rows,P.skin)
    shell['Topology']='32 meridians. The cheek and neck loops can be edited below subdivision.'
    b.context.view_layer.update()
    return BVHTree.FromObject(shell,b.context.evaluated_depsgraph_get())

class Contours:
    def __init__(self,parent,shell):
        self.parent=parent;self.shell=shell
    def y(self,x,z):
        v=self.shell.ray_cast((x,-9,z),(0,1,0),15)[0]
        if v is None:raise ValueError(('Outside the crown',x,z))
        return v.y
    def dot(self,label,x,z,w,h,angle,mat,offset=.008,puff=.012):
        n=16
        a=radians(angle)
        rows=[]
        for r in [.13,.576,.882,.99,1.]:
            row=[]
            for j in range(n):
                k=tau*j/n
                u=x+r*(w*cos(k)*cos(a)-h*sin(k)*sin(a))
                v=z+r*(h*sin(k)*cos(a)+w*cos(k)*sin(a))
                row.append((u,self.y(u,v)-offset-puff*(1-r*r),v))
            rows.append(row)
        faces=webbing(n,len(rows),True,True)
        faces.append(tuple(range(n)))
        return mesh(self.parent,label,[p for row in rows for p in row],faces,mat,sub=1)
    def arc(self,label,points,r,mat,offset=.033):
        return stroke(self.parent,label,[(q[0],self.y(q[0],q[1])-offset,q[1],q[2]) for q in points],r,mat)
    def decorate(self):
        # A sweep of cetacean spots crosses the raised side of the dome.
        marks=[(2.069,3.204,.398,.473,29),(1.271,3.842,.296,.198,-23),
                (2.687,2.658,.172,.286,22),(2.104,3.774,.128,.086,-21),
                (2.455,2.227,.078,.103,-18),(2.817,2.129,.118,.153,11),
                (-2.249,2.731,.231,.324,-31),(-2.652,2.183,.119,.184,-24),
                (-2.268,2.134,.105,.089,12),(-1.826,3.31,.142,.129,-32)]
        for j,data in enumerate(marks):self.dot('Blue spot %02d'%j,*data,P.spot if j in (0,1,2,6) else P.cove,.014)
        self.dot('Window glint',-1.008,3.664,.541,.105,22,P.light,.018)
        self.dot('Small glint',-.308,3.879,.124,.084,17,P.light,.017)
        for s in [-1,1]:
            for j,(x,z,w,h) in enumerate([(2.21,.68,.151,.129),(2.611,.853,.112,.106),
                    (2.408,.441,.079,.075),(2.854,1.168,.071,.083),(2.787,.566,.048,.051)]):
                self.dot('Glow • %d • %d'%(s,j),s*x,z,w,h,s*18,P.opal if j in (1,2,3) else P.light,.027,.023)
            self.arc('Lower eyelid fold',[(1.126*s,.077,.07),(1.554*s,.174,1.0),(1.893*s,.376,.075)],.038,P.hudson,.05)
            self.arc('Insomnia',[(1.42*s,-.041,.08),(1.67*s,.013,.891),(1.856*s,.147,.061)],.022,P.cove,.034)
            for j,pts in enumerate([
                    [(1.68,.31,.064),(1.93,.317,1.),(2.193,.252,.053)],
                    [(1.721,.174,.064),(1.997,.133,.943),(2.256,-.021,.081)],
                    [(1.781,.053,.067),(2.023,-.041,.862),(2.178,-.182,.062)]]):
                self.arc('Tension line',[(s*x,z,r) for x,z,r in pts],.033-.003*j,P.lapis,.045)
            self.arc('Nose bridge',[(s*.174,1.433,.027),(s*.101,1.216,1),(s*.128,1.083,.127)],.046,P.hudson,.062)
            self.arc('Concentration',[(s*.331,1.626,.07),(s*.249,1.568,.916),(s*.194,1.474,.039)],.026,P.hudson,.042)
            self.arc('Jaw crease',[(s*1.419,-1.241,.031),(s*1.577,-1.393,1.),(s*1.57,-1.621,.099)],.046,P.cove,.062)
        self.arc('Chin', [(-.698,-1.886,.087),(-.391,-1.798,.741),(.031,-1.794,.978),(.473,-1.873,.097)],.043,P.lapis,.076)
        self.arc('Second chin',[(-.327,-1.989,.056),(-.047,-1.958,.891),(.363,-1.998,.04)],.028,P.hudson,.046)

def fins(parent):
    # Flattened folds, radiating out from the base of the skull.
    ears=[]
    for s in [-1,1]:
        ear=control('Fin swivel '+str(s),parent,(s*3.124,.27,.989))
        ears.append(ear)
        rows=[]
        for x,y,z,d,h in [(-.323,0,-.116,.22,.359),(-.066,-.003,.01,.392,.741),(.159,.033,.131,.427,.764),
              (.441,.053,.274,.372,.631),(.678,.116,.447,.286,.473),(.814,.196,.676,.218,.326),
              (.928,.282,.899,.159,.224),(1.037,.371,1.097,.038,.074),(1.071,.414,1.146,.017,.022)]:
            rows.append([(s*x,y+d*cos(s*tau*j/12),z+h*sin(s*tau*j/12)) for j in range(12)])
        loft(ear,'Outer fin',rows,P.hudson)
        rows=[]
        for x,y,z,d,h in [(-.087,-.276,-.116,.028,.284),(.036,-.322,-.035,.069,.521),
               (.132,-.363,.024,.082,.577),(.38,-.329,.145,.053,.407),(.591,-.239,.306,.034,.244),(.837,.034,.768,.024,.024)]:
            rows.append([(s*x,y+d*cos(s*tau*j/12),z+h*sin(s*tau*j/12)) for j in range(12)])
        loft(ear,'Auricle',rows,P.cove,sub=2)
        stroke(ear,'Small crease',[(s*.088,-.445,-.183,.082),(s*.273,-.424,-.033,.947),
               (s*.479,-.32,.147,.927),(s*.671,-.158,.427,.057)],.042,P.lapis)
        if s==1:
            loop(ear,'Gold hoop',(.413,-.115,-.378),.306,.066,P.gold,1.17,(.08,-.057,-.489))
            egg(ear,'Stud',(.316,-.413,-.148),.098,P.gold)
    return ears
