"""Blender 4.2 fleet lofts. Dimensions in metres, +X starboard, +s aft, +h up.
Each rigid part shares a vertex paint batch. No image assets or external libraries."""
import bpy, os, sys
from mathutils import Vector
from math import sin,cos,pi
from collections import defaultdict

ID, view = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
C='202733'; D='0c1320'; T='526171'; S='9daab2'; G='e7a242'; W='f1eee2'; O='ff7521'
CY='61e7ff'; ICE='d9ffff'
body,edge,accent,serial,ex,tail,rw,rh,wing = {
 '07':(W,'c6cdd0','ff9a19',C,3.43,5.57,1.33,.90,7.425),
 '09':('ee941e','bc6413','ffca58',C,2.69,6.7,1.19,1.63,9.10),
 '03':('ce2b32','941828',W,W,1.63,5.7,.86,1.05,6.20),
 '04':('404d60','263345','a88952','95aabc',1.66,5.15,1.01,.52,7.05),
 '12':('88a288','587568','ff7926',W,3.0,7.9,1.39,1.60,9.90)
}[ID]
heavy=ID in ('09','12')
parts=defaultdict(list)
part='Shell'
def face(points,color,k=1,layer=None):
    parts[layer or part].append(([(x,-s,h) for x,s,h in points],color,k))
def ring(s,x,w,b,t,c=.24):
    a=w*c; d=(t-b)*c*.79
    return [(x+u,s,z) for u,z in [(-w+a,b),(w-a,b),(w,b+d),(w,t-d),(w-a,t),(-w+a,t),(-w,t-d),(-w,b+d)]]
def walls(A,B,col,layer=None):
    for i,p in enumerate(A):
        j=(i+1)%len(A)
        face([p,A[j],B[j],B[i]],col[i] if type(col)==list else col, [.54,.62,.78,.91,1,.93,.8,.62][i%8],layer)
def loft(rows,col,c=.24,layer=None):
    R=[ring(*r,c) for r in rows]
    for a,b in zip(R,R[1:]): walls(a,b,col,layer)
    cap=col[2] if type(col)==list else col
    face(R[0][::-1],cap,.86,layer)
    face(R[-1],cap,.94,layer)
def bar(x,s,h,w,l,d,col,c=.23,layer=None):
    loft([(s-l/2,x,w/2,h-d/2,h+d/2),(s+l/2,x,w/2,h-d/2,h+d/2)],col,c,layer)
def plate(points,h,d,col,bevel=.045,rim=C,layer=None):
    # A chamfered panel with an inclined upper surface and contrasting edge band.
    p=points[:]
    if sum(x*v-u*y for (x,y),(u,v) in zip(p,p[1:]+p[:1]))>0:p.reverse()
    cx=sum(x for x,y in p)/len(p);cs=sum(y for x,y in p)/len(p)
    def row(t,z):
        out=[]
        for x,y in p:
            x+=(cx-x)*t;y+=(cs-y)*t
            out.append((x,y,(h(x,y) if callable(h) else h)-z))
        return out
    a,b,e=row(bevel,0),row(0,d*.32),row(0,d)
    face(a,col,1,layer);face(e[::-1],rim,.62,layer)
    for i in range(len(p)):
        j=(i+1)%len(p)
        face([a[j],a[i],b[i],b[j]],col,.83,layer)
        face([b[j],b[i],e[i],e[j]],rim,.9,layer)
def tile(x,s,h,w,l,col,d=.028,layer=None):
    plate([(x+i*w/2,s+j*l/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],h,d,col,.045,C,layer)
def beam(a,b,r,col,layer=None,n=8):
    a,b=Vector(a),Vector(b); axis=(b-a).normalized()
    u=axis.orthogonal().normalized()*r;v=axis.cross(u)
    vs=[u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    # Account for the handedness flip in face().
    walls([a+x for x in vs[::-1]],[b+x for x in vs[::-1]],col,layer)
    face([a+x for x in vs],col,1,layer);face([b+x for x in vs[::-1]],col,1,layer)
def vent(x,s,h,w,l,n=6):
    tile(x,s,h,w,l,D)
    for i in range(n):
        tile(x,s+((i+.5)/n-.5)*l,h+.033,w*.88,l*.45/n,T,.049)
def hatch(x,y,h,w,l,paint):
    def top(offset):return lambda u,v:(h(u,v) if callable(h) else h)+offset
    tile(x,y,top(.009),w,l,T)
    tile(x,y,top(.037),w-.071,l-.069,paint,.04)
    for k in [-1,1]:
        for j in [-1,1]:
            tile(x+k*(w*.5-.102),y+j*(l*.5-.113),top(.059),.063,.087,C)
    tile(x,y+l*.22,top(.055),w*.43,.107,C)
    tile(x,y+l*.22,top(.068),w*.33,.045,S)
def number(x,s,h,scale,color):
    glyph={'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg','7':'abc','9':'abcdfg'}
    for digit,off in zip(ID,[-.35,.35]):
        for k,(dx,ds,w,l) in zip('abcdefg',[(0,-.48,.56,.135),(.214,-.24,.135,.4),(.214,.24,.135,.4),(0,.48,.56,.135),(-.214,.24,.135,.4),(-.214,-.24,.135,.4),(0,0,.56,.135)]):
            if k in glyph[digit]:tile(x+scale*(off+dx),s+scale*ds,h,w*scale,l*scale,color,.012)
def fin(side,x,s,h,length,height,cant=.39):
    def foil(P,col,width):
        a=[(side*(x+cant*y+width),s+z,h+y) for z,y in P]
        b=[(side*(x+cant*y-width),s+z,h+y) for z,y in P]
        if side<0:a.reverse();b.reverse()
        face(a,col);face(b[::-1],col)
        for i in range(len(a)):face([a[i-1],b[i-1],b[i],a[i]],C,.86)
    L,H=length,height
    foil([(0,0),(.69*L,H),(L,H),(.87*L,0)],C,.085)
    foil([(.08*L,.04*H),(.69*L,.94*H),(.91*L,.94*H),(.77*L,.07*H)],body,.101)
    foil([(.65*L,.94*H),(.69*L,H),(L,H),(.99*L,.94*H)],accent,.109)
    for i in range(3):
        t=.33+i*.135
        foil([(L*(.14+.67*t),H*t),(L*(.18+.67*t),H*(t+.052)),(L*(.43+.45*t),H*(t+.052)),(L*(.40+.45*t),H*t)],edge if ID!='09' else C,.112)
def canopy(x,start,end,w,h,rise,industrial=False):
    # Cobalt laminated glass with separate structural bows, sills and a center seam.
    def arc(t,r):
        a,b=((.50,.06),(.86,.69),(1,1),(.91,.91),(.67,.57))[t]
        y=start+(end-start)*[0,.27,.56,.79,1][t]
        n=6 if industrial else 16
        return [(x+w*a*r*cos(i*pi/n),y,h+rise*b*r*sin(i*pi/n)) for i in range(n+1)]
    for j in range(4):
        a=arc(j,1);b=arc(j+1,1)
        for i in range(len(a)-1):face([a[i],a[i+1],b[i+1],b[i]],'294664',1,'Glass')
        for i in [0,-1]:beam(a[i],b[i],.058,T)
        if industrial:beam(a[len(a)//2],b[len(b)//2],.045,C)
    for j in (0,2,3,4):
        a=arc(j,1.013)
        for u,v in zip(a,a[1:]):beam(u,v,.054 if j!=4 else .1,S if j==2 else C,n=5)
    face(arc(4,1),C)
    loft([(start,x,w*.56,h-.38,h),(start*.4+end*.6,x,w*1.04,h-.44,h),(end,x,w*.83,h-.46,h)],C)
def drive(x):
    y=-.037
    def R(z,k):return ring(tail+z,x,rw*k,y-rh*k,y+rh*k,.31 if ID!='04' else .54)
    # A continuous stepped bore, heat shielding, three-depth diffuser, transverse cooling vanes.
    rows=[(-2.16,.91),(-1.64,1.09),(-1.15,1.01),(-.69,.93),(-.12,1),(0,.943),(0,.88),(-.10,.85),(-.10,.78),(-.44,.71)]
    for a,b,col in zip(rows,rows[1:],[T,edge,C,T,S,C,S,D,'2578a5']):walls(R(*a),R(*b),col)
    face(R(-.44,.71),'17547a',1,'Burn')
    for i in range(3):
        t=-1.61+i*.24
        walls(R(t,1.056),R(t+.075,1.056),C)
    for i in range(-3,4):
        xx=x+i*.20*rw
        bar(xx,tail-.53,y+rh*.98,rw*.138,.89,.14,T if i%2 else S)
        tile(xx,tail-.5,y+rh*.98+.085,rw*.065,.64,D)
    n=7 if heavy else 3
    for i in range(n):
        t=(i+.5)/n*2-1
        width=rw*(1.43-.36*abs(t))
        bar(x,tail-.293,y+t*rh*.69,width,.18,1.06*rh/n,CY,.28,'Burn')
        bar(x,tail-.18,y+t*rh*.69,width*.9,.06,.56*rh/n,ICE,.32,'Burn')
def intake(x,s,h,w,r):
    def A(d,k):return ring(s+d,x,k*w,h-k*r,h+k*r,.32)
    for a,b,c in [((.92,.98),(.1,1),body),((.1,1),(0,.91),accent),((0,.91),(0,.77),G if ID=='07' else T),((0,.77),(.07,.72),C),((.07,.72),(.31,.64),T)]:walls(A(*a),A(*b),c)
    face(A(.31,.64)[::-1],D)
    for i in range(-2,3):bar(x,s+.19,h+i*r*.22,w*1.12,.09,.045,T)
def wing_panel(side,pts,h,dep,col,bevel=.032):
    plate([(side*x,y) for x,y in pts],h,dep,col,bevel)

# Each craft has a unique longitudinal section, wing plan, canopy and equipment.
if ID=='07':
    loft([(-12.88,0,.27,-.21,.18),(-11.5,0,.77,-.5,.47),(-8.1,0,1.25,-.77,.85),(-4,0,1.61,-1,.99),(1.5,0,1.45,-.9,.94),(4.48,0,.68,-.47,.25)], [C,T,edge,body,body,body,edge,T],.39)
    loft([(-12.89,0,.26,-.2,.18),(-12.21,0,.53,-.39,.35)],T)
    canopy(0,-10.48,-3.14,1.135,.73,1.43)
    loft([(-3.15,0,1.05,.46,1.56),(-2.04,0,.94,.62,1.48),(2.5,0,.75,.39,.91),(4.22,0,.57,.09,.47)],body,.36)
    tile(0,-1.27,1.44,.39,1.31,C)
    tile(0,-1.28,1.46,.23,.98,accent)
    for i in range(10):
        tile(0,.36+i*.275,1.197-i*.041,.83-i*.014,.146,C,.085)
    for k in [-1,1]:
        loft([(-8.42,k*.99,.18,-.32,.67),(-5.03,k*1.63,.6,-.49,1.13),(.49,k*1.72,.97,-.76,.84),(3.82,k*1.56,.69,-.46,.46)],edge)
        loft([(-8.15,k*1.14,.053,.49,.69),(-5,k*1.73,.14,.75,1.18),(1.18,k*1.51,.108,.59,.83)],accent)
        for j in range(9):
            bar(k*1.8,1.19+j*.28,.8-j*.041,.58,.128,.145,T)
        wh=lambda x,y:.209+.046*abs(x)
        wing_panel(k,[(1.3,-5.44),(4.15,-4.25),(7.42,-1.04),(7.42,2.38),(4.07,3.7),(1.31,2.97)],wh,.65,edge)
        wing_panel(k,[(4.1,-3.85),(7.3,-.94),(7.32,1.71),(4.11,2.75)],lambda x,y:wh(x,y)+.08,.19,body)
        wing_panel(k,[(4.27,3.04),(7.19,1.84),(7.19,2.27),(4.32,3.56)],lambda x,y:wh(x,y)+.074,.168,body)
        for x,w,col in [(6.19,.56,accent),(5.98,.075,T)]:
            wing_panel(k,[(x,-1.91),(x+w,-1.91+w*.93),(x+w,1.79),(x,1.79+w*.28)],lambda x,y:wh(x,y)+.102,.025,col)
        fin(k,4.15,1.37,.33,3.57,2.66,.52)
        # Shoulder nacelles with slanted stepped inspection covers.
        x=ex*k
        intake(x,-5.91,.12,1.29,.97)
        loft([(-5.29,x,1.21,-.75,1.02),(-3.21,x,1.43,-.98,1.29),(1.12,x,1.51,-1.12,1.42),(3.79,x,1.41,-1.06,1.12),(4.45,x,1.29,-.9,.92)],C)
        for s,l,h in [(-4.14,2.05,1.22),(-1.74,2.57,1.4),(.29,1.36,1.47),(2.23,2.39,1.4)]:
            loft([(s-l*.5,x,1.38,-.85,h-.095),(s-l*.41,x,1.445,-.98,h),(s+l*.43,x,1.45,-.98,h),(s+l*.5,x,1.38,-.85,h-.075)],body,.26)
            tile(x+.77*k,s,h+.022,.36,l*.91,accent)
            tile(x+.497*k,s,h+.021,.073,l*.91,T)
        vent(x-k*.24,-3.94,1.253,1.02,1.12)
        hatch(x-k*.27,-1.73,1.42,1.04,1.36,edge)
        vent(x-k*.26,.27,1.491,1.17,.88)
        if k==1:number(x-.29,2.24,1.427,.99,C)
        else:
            for j in range(3):
                q=x-.24+j*.34
                plate([(q,2.76),(q+.22,2.76),(q+.63,1.7),(q+.41,1.7)],1.43,.02,T if j<2 else accent)
        for j in range(6):tile(x+k*(-.87+j*.17),3.066,1.43,.072,.146,C)
        bar(k*5.65,.9,-.098,.66,2.01,.62,C)
    for j in range(5):
        for k in [-1,1]:
            tile(k*(.344+j*.089),-10.0,.742,.044,.211,T)
    tip=2.18;th=.47
elif ID in ('03','04'):
    fast=ID=='03'
    nose=-12.1 if fast else -11.25
    loft([(nose,0,.054,-.046,.08),(nose+2.04,0,.57,-.32,.344),(-6.12,0,1.11,-.54,.68),(-2.95,0,1.59,-.82,.96),(2.14,0,1.49,-.85,.79),(tail+.01,0,.18,-.26,.22)],[D,C,edge,body,body,body,edge,C],.43)
    canopy(0,nose+2.88,-4.24 if fast else -4.61,.84 if fast else .81,.51,.94 if fast else .98)
    loft([(-4.36,0,.8,.18,1.1),(-1.04,0,.65,.06,1.15),(3.73,0,.41,.08,.84),(tail,0,.11,.03,.26)],body,.43)
    loft([(nose-.02,0,.038,-.03,.05),(nose+1.55,0,.465,-.265,.298)],T if fast else edge)
    for k in [-1,1]:
        x=ex*k
        # Separate load-bearing engine fairings joined to the chines.
        loft([(-6.95,k*.82,.24,-.25,.49),(-3.21,x,.86,-.68,.93),(.14,x,1.16,-.88,1.16 if fast else .91),(tail-1.84,x,rw*1.07,-rh*1.01,rh*1.045),(tail-.77,x,rw*.95,-rh*.97,rh*.94)],[C,C,edge,body,body,body,edge,C],.38)
        loft([(-6.11,k*.98,.085,.37,.62),(-3.01,k*1.56,.49,.44,1.04),(-1.3,x,.48,.64,1.12)],body)
        if fast:
            h=lambda x,y: .53-.104*abs(x)
            wing_panel(k,[(.58,-6.6),(2.71,-3.21),(2.99,-1.68),(1.52,2.92)],.411,.813,body)
            wing_panel(k,[(1.93,-2.12),(3.13,-1.37),(6.19,-3.12),(6.19,-.92),(2.11,3.48)],h,.366,body)
            wing_panel(k,[(2.02,-2.04),(3.11,-1.15),(6.12,-2.9),(6.12,-2.58),(3.09,-.77),(1.99,-1.69)],lambda x,y:h(x,y)+.025,.028,W)
            wing_panel(k,[(2.48,2.46),(5.94,-1.34),(6.1,-1.04),(2.46,2.98)],lambda x,y:h(x,y)+.039,.078,T)
            wing_panel(k,[(1.95,1.9),(3.04,3.92),(3.23,5.16),(1.88,4.26)],.11,.22,edge)
            fin(k,1.84,.18,.64,4.52,1.51,.55)
            intake(k*1.85,-4.41,-.028,.59,.494)
            loft([(-8.07,k*.84,.074,.22,.42),(-4.521,k*1.436,.14,.39,.766),(-2.09,k*1.87,.118,.53,.887)],W)
            tip=-1.18;th=-.122
            if k>0:number(4.27,-.28,lambda x,y:h(x,y)+.034,.69,W)
        else:
            h=lambda x,y:.625-.084*abs(x)
            wing_panel(k,[(.94,-7.82),(7.05,.66),(7.05,2.36),(4.67,1.27),(2.32,3.54),(.86,2.12)],h,.39,edge)
            wing_panel(k,[(1.75,-6.27),(6.96,.84),(6.96,2.11),(4.61,.99),(2.38,2.91)],lambda x,y:h(x,y)+.065,.14,body)
            wing_panel(k,[(2.81,-4.65),(6.77,.78),(6.74,1.18),(2.84,-4.13)],lambda x,y:h(x,y)+.121,.083,C)
            plate([(k*x,y) for x,y in [(3.5,-3.51),(6.29,.31),(6.28,.46),(3.47,-3.34)]],lambda x,y:h(x,y)+.138,.026,CY,layer='Glow')
            wing_panel(k,[(2.71,-1.88),(3.17,-1.4),(3.17,.12),(2.75,-.04)],lambda x,y:h(x,y)+.132,.052,G)
            wing_panel(k,[(1.83,1.92),(3.13,1.82),(3.09,4.98),(2.44,5.06)],.33,.6,edge)
            fin(k,2.18,.09,.53,4.39,1.37,.56)
            intake(k*1.93,-4.1,-.008,.62,.337)
            tip=1.84;th=.026
            if k>0:number(5.04,.05,lambda x,y:h(x,y)+.09,.75,serial)
        bar(k*3.17,-.013,-.214,.461,1.55,.47,C)
        # Recessed heat shields and bypass shutters.
        loft([(-2.48,x,.54,.58,.987),(-.15,x,.69,.75,1.25 if fast else 1),(tail-1.85,x,.65,.26,rh*1.05)],body)
        vent(x,-.12,1.276 if fast else 1.025,.71,1.09)
        tile(x,1.09,1.248 if fast else .921,.44,.099,CY,.034,'Glow')
        beam((k*.735,-3.53,.919),(k*.48,3.62,.78),.049,edge)
        for j in range(4):
            tile(k*(ex+.034*j),-1.95+j*.17,1.105+j*.018,.51,.098,C)
        if fast:
            wing_panel(k,[(3.64,.68),(4.21,.01),(4.54,.28),(3.63,1.14)],lambda x,y:h(x,y)+.046,.067,edge)
        else:
            wing_panel(k,[(3.36,-1.56),(4.07,-.61),(4.09,.92),(3.36,1.48)],lambda x,y:h(x,y)+.084,.06,edge)
        for j in range(3):
            tile(k*(2.54+.09*j),.08,h(k*(2.54+.09*j),0)+.061,.044,.36,T)
    for i in range(7):tile(0,1.45+i*.234,1.016-i*.015,.497,.123,edge)
else:
    salvage=ID=='12'
    nose=-15.5 if salvage else -14.95
    loft([(nose,0,.71,-.49,.343),(nose+1.3,0,1.26,-.91,.83),(-9,0,1.67,-1.32,1.27),(-5.18,0,2.1,-1.59,1.54),(.31,0,2.22,-1.78,1.26),(tail-.86,0,1.58,-1.74,1.12)],[C,T,edge,body,body,body,edge,T],.31)
    loft([(nose-.01,0,.724,-.47,.37),(nose+1,0,1.19,-.87,.79)],T if not salvage else edge)
    if salvage:
        loft([(-12.31,-2.23,.52,-.35,.56),(-10.09,-2.48,1.14,-.62,1.23),(-5.2,-2.49,1.23,-.69,1.42),(-3.37,-2.33,1.03,-.61,.94)],body)
        canopy(-2.42,-11.75,-6.13,1.16,1.21,1.39,True)
        loft([(-6.14,-2.42,1.14,.91,2.16),(-4.7,-2.41,1.084,.74,1.81),(-3.72,-2.39,.96,.3,1.13)],edge)
        canopy(0,-12.66,-9.09,.81,.96,.78,True)
        bar(0,-1.12,1.53,2.06,11.68,.44,C)
        for k in [-1,1]:
            for z in [1.7,2.64]:beam((.81*k,-6.79,z),(.81*k,4.62,z),.109,S)
            for j in range(5):
                y=-6.74+2.26*j
                for z,u in [(1.7,2.64),(2.64,1.7)]:beam((.81*k,y,z),(.81*k,y+2.26,u),.076,T)
                beam((.81*k,y,2.62),(-.81*k,y+2.26,2.62),.079,S)
                beam((.81*k,y,1.72),(.81*k,y,2.61),.105,C)
            beam((.81*k,4.57,1.7),(.81*k,4.57,2.64),.121,accent)
            for y in [-3.81,.68]:
                beam((.85*k,y,2.29),(3.53*k,y,1.38),.157,G)
        bar(0,5.064,1.42,2.54,1.36,1.43,edge)
        bar(0,4.77,2.16,2.65,.44,.21,accent)
    else:
        canopy(0,-13.36,-6.38,1.34,1.21,1.57,True)
        loft([(-6.42,0,1.23,.48,2.163),(-4.61,0,1.24,.75,2.59),(1.34,0,1.153,.71,1.93),(5.92,0,1.14,.42,1.35)],body)
        fin(1,0,-1.05,1.744,6.56,2.54,0)
        intake(0,-5.86,2.094,1.04,.59)
        vent(0,-3.19,2.51,1.42,1.91,9)
    for k in [-1,1]:
        x=k*ex
        intake(x,-7.62 if salvage else -8.67,.19,1.28,1.23)
        loft([(-7.06 if salvage else -8.02,x,1.13,-1.05,1.36),(-4.1,x,1.52,-1.28,1.81),(3.28,x,1.53,-1.59,1.57),(tail-1,x,1.37,-1.43,1.45)],C)
        for s,l,t in [(-5.51,3.57,1.74),(-2.27,2.77,1.89),(.01,1.67,1.91),(2.15,2.47,1.88),(4.17,1.43,1.71)]:
            loft([(s-l*.5,x,1.38,-1.42,t-.23),(s-l*.4,x,1.52,-1.52,t),(s+l*.4,x,1.52,-1.52,t),(s+l*.5,x,1.44,-1.41,t-.19)],edge if abs(s)<.1 else body,.29)
            tile(x+k*.89,s,t+.025,.135,.52,T)
        vent(x,-2.24,1.923,1.51,1.85,8)
        hatch(x,-.035,1.939,1.38,1.12,edge)
        for j in [-1,1]:
            p=x+j*1.515
            bar(p,-2.33,.027,.133,1.986,1.38,T)
            bar(p+j*.065,-2.33,.027,.104,1.77,1.21,body)
            for y in [-2.94,-1.68]:
                bar(p+j*.124,y,.35,.045,.25,.327,C)
            for y in [1.36,1.59,1.82,2.05,2.28,2.51]:
                bar(p,y,.11,.125,.112,1.23,T)
        if salvage:
            fin(k,ex,1.08,1.48,4.56,2.52,.38)
            bar(x,5.27,0,2.94,.499,3.33,accent)
            bar(x,-3.55,-1.448,1.49,4.12,.86,G)
        else:
            intake(x,-4.87,1.62,.94,.54)
            vent(x,2.19,1.91,1.39,1.37)
            wing_panel(k,[(3.25,2.1),(4.83,3.8),(5.14,5.12),(3.46,4.55)],.12,.46,body)
        h=lambda x,y:1.02-.146*(abs(x)-3.37)
        lead=-5.08 if salvage else -5.62
        a,b=(lead+1.13,0.28) if salvage else (lead-1.86,-3.37)
        wing_panel(k,[(2.7,lead),(wing,a),(wing,b),(3.06,2.24)],h,.91,C)
        wing_panel(k,[(3.49,lead+.16),(wing-.09,a+.11),(wing-.09,b-.68),(3.35,1.21)],lambda x,y:h(x,y)+.096,.41,body)
        wing_panel(k,[(3.73,1.3),(wing-.23,b-.58),(wing-.18,b-.12),(3.75,1.982)],lambda x,y:h(x,y)+.053,.25,edge)
        wing_panel(k,[(wing-1.16,a+.44),(wing-.66,a+.31),(wing-.66,b-.67),(wing-1.16,b-.45)],lambda x,y:h(x,y)+.131,.038,accent)
        if k>0:number(wing-2.15,a+2.28,lambda x,y:h(x,y)+.15,1.04,serial)
        else:hatch(-wing+2.19,a+2.29,lambda x,y:h(x,y)+.113,1.25,1.37,edge)
        for j in range(3):
            q=wing-1.12-j*1.48
            v=(b-.64)+(wing-q)*.633 if not salvage else b-.66+(wing-q)*.31
            tile(k*q,v,lambda x,y:h(x,y)+.14,.229,.451,T)
            tile(k*q,v,lambda x,y:h(x,y)+.161,.11,.349,S)
        for j in range(5):
            q=wing-3.5
            tile(k*q,a+1.59+j*.141,lambda x,y:h(x,y)+.12,.631,.077,C)
        for j in [-1,1]:
            bar(k*.64,nose+.48,j*.186,.154,.32,.123,ICE,layer='Glow')
        if salvage:
            beam((k*.67,nose+1.32,-.46),(k*.67,nose-.43,-.46),.084,T)
            beam((k*.67,nose-.27,-.46),(k*.67,nose-.68,-.46),.045,S)
            beam((k*.842,nose+1.04,.041),(k*.842,nose+.67,.041),.122,T)
            bar(k*1.211,nose+1.46,.05,.165,.33,1.09,accent)
        else:
            bar(k*.52,nose-.084,-.19,.242,.24,.166,ICE,layer='Glow')
        tip=b-.8;th=h(wing,0)-.15
        for j in range(3):
            u=k*(wing-1.24-j*.72)
            beam((u,a+.37,-.36),(u,b-.51,-.36),.263,T)
            beam((u,b-.54,-.36),(u,b-.47,-.36),.194,C)
        # Independent articulated jaws, individual machined shoulder pivots.
        xx=k*(2.69 if salvage else 4.97); sy=-8.44 if salvage else -7.23; z=-1.11 if salvage else .52
        bar(xx,sy+2.01,z,.74,4.32,.81,G)
        beam((xx,sy,z-.46),(xx,sy,z+.46),.515,C)
        beam((xx,sy,z+.41),(xx,sy,z+.56),.382,G)
        for j in [-1,1]:
            part=('Right' if k>0 else 'Left')+('Outer' if j>0 else 'Inner')
            beam((xx,sy,z),(xx+.695*j,sy-1.56,z),.231,G)
            beam((xx+.695*j,sy-1.56,z),(xx+.39*j,sy-2.49,z),.179,G)
            beam((xx+.39*j,sy-2.49,z),(xx+.23*j,sy-2.81,z),.133,T)
            beam((xx+.695*j,sy-1.56,z-.258),(xx+.695*j,sy-1.56,z+.258),.244,C)
            part='Shell'

# Aft service bay. Recessed umbilical connector, lift eyes and hot-side baffles.
if heavy or ID=='07':
    end=(tail-.86 if heavy else 4.48)
    r=1.26 if heavy else .51
    z=-.19 if heavy else -.105
    loft([(end-.15,0,r,z-r*.68,z+r*.68),(end+.10,0,r*.91,z-r*.59,z+r*.59)],T)
    loft([(end+.11,0,r*.79,z-r*.51,z+r*.51),(end+.18,0,r*.71,z-r*.44,z+r*.44)],D)
    for x in [-.43,0,.43]:
        bar(x*r,end+.203,z,r*.326,.082,r*.65,C)
        bar(x*r,end+.259,z,r*.146,.044,r*.42,accent if x==0 else T)
    if heavy:
        for k in [-1,1]:
            for j in range(6):
                bar(k*1.396,end+.051,.74-j*.296,.22,.12,.138,T)
            bar(k*.82,end+.086,-1.19,.33,.21,.165,'ff5329',layer='Glow')
        vent(0,5.86 if ID=='12' else 4.03,1.546 if ID=='12' else 1.655,1.1,1.05)
    else:
        for k in [-1,1]:
            for j in range(3):
                bar(k*(1.24+j*.28),3.802,-.056,.244,.25,.607,C)
                bar(k*(1.24+j*.28),3.95,-.056,.096,.052,.366,CY,layer='Glow')
            beam((k*.42,3.4,.61),(k*.27,4.54,.22),.072,T)
            for j in range(4):
                tile(k*1.28,-3.15+j*.24,1.106-j*.014,.264,.088,T)
            beam((k*.51,-11.46,-.36),(k*.51,-13.24,-.37),.049,S)
# Common hardware with model-specific local mount points.
for k in [-1,1]:
    drive(k*ex)
    x=k*(wing-.145)
    bar(x,tip-.49,th,.31,1.51,.39,T)
    bar(x,tip-.12,th,.34,.43,.42,accent)
    bar(x,tip+.17,th,.28,.22,.29,CY if k>0 else 'ff331a',layer='Glow')
    px,py,pz={'07':(5.65,1.75,-.39),'03':(3.17,-.13,-.49),'04':(3.17,-.13,-.49),'09':(4.97,-4.16,-.23),'12':(5.33,-2.1,-.27)}[ID]
    px*=k
    if heavy: bar(px,py-.34,pz+.492,.58,1.74,.81,T)
    for dy,l,r,col in [(-.47,1.71,.371,G),(.47,.43,.327,T),(.72,.18,.337,G),(.84,.14,.251,C)]:
        loft([(py+dy-l*.5,px,r,pz-r,pz+r),(py+dy+l*.5,px,r*.936,pz-r*.92,pz+r*.92)],col,.4)
    bar(px,py+.936,pz,.26,.078,.279,CY,layer='Glow')
    # Titanium collar clamps, conductive bus rails and four vented lip covers.
    for u in [-1,1]:
        p=k*ex+rw*u*.987
        bar(p,tail-.95,0,.099,1.22,rh*.92,T)
        bar(p,tail-1.29,0,.14,.22,rh*.75,accent)
        for j in range(3):
            bar(p,tail-.71+j*.177,0,.141,.102,rh*.76,C)
        for j in [-1,1]:
            bar(k*ex+rw*.602*u,tail-.032,rh*.754*j,rw*.17,.135,.087,S)
    part='Siphon'
    for t in [-.91,-.16,.18]:
        bar(px,py+t,pz,.892,.14,.932,G,.51)
    part='Overdrive'
    for i in [-1,0,1]:
        bar(k*ex+i*rw*.39,tail-.96,rh+.044,rw*.21,1.29,.25,G)
        tile(k*ex+i*rw*.39,tail-.94,rh+.183,.081,.76,CY)
    part='Shield'
    bar(k*ex,-1.49,1.99 if heavy else (1.436 if ID=='07' else 1.111),.54,1.32,.21,G)
    part='Shell'

def linear(hexcode):
    return [((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in (int(hexcode[i:i+2],16)/255 for i in (0,2,4))]
def material(name):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    bs=nodes.get('Principled BSDF')
    col=nodes.new('ShaderNodeVertexColor')
    col.layer_name='Livery'
    m.node_tree.links.new(col.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Metallic'].default_value=.47 if name!='Glass' else .61
    bs.inputs['Roughness'].default_value=.35 if name!='Glass' else .105
    return m
for key,faces in parts.items():
    mesh=bpy.data.meshes.new(key)
    obj=bpy.data.objects.new(key,mesh)
    scene.collection.objects.link(obj)
    verts=[];indices=[];colors=[];lut={}
    for pts,col,shade in faces:
        inds=[]
        for p in pts:
            if p not in lut:
                lut[p]=len(verts);verts.append(p)
            inds.append(lut[p])
        indices.append(inds)
        colors.extend([(*[v*shade for v in linear(col)],1)]*len(inds))
    mesh.from_pydata(verts,[],indices)
    mesh.update()
    attr=mesh.color_attributes.new('Livery','BYTE_COLOR','CORNER')
    for i,v in enumerate(colors):attr.data[i].color=v
    mesh.materials.append(material(key+'Paint'))
    if key=='Glass':
        for f in mesh.polygons:f.use_smooth=True
    if key in ('Siphon','Overdrive','Shield'):obj.hide_render=True
# GLB export uses a single paint attribute and no redundant material textures.
bpy.ops.export_scene.gltf(filepath=os.path.abspath('flight.glb'),export_format='GLB',export_yup=True,
    export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_cameras=False,export_lights=False)
# Non-destructive Cycles studio rig retained in the editable .blend.
for key in ('Burn','Glow'):
    m=bpy.data.objects[key].data.materials[0]
    nodes=m.node_tree.nodes
    bs=nodes.get('Principled BSDF')
    m.node_tree.links.new(next(n for n in nodes if n.type=='VERTEX_COLOR').outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=2.8
scene.world=bpy.data.worlds.new('Orbital night')
scene.world.color=(.085,.122,.196)
def aim(obj,at):
    obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(pos,power,size,color):
    bpy.ops.object.light_add(type='AREA',location=pos)
    ob=bpy.context.object;ob.data.energy=power;ob.data.shape='DISK';ob.data.size=size
    ob.data.color=color;aim(ob,(0,0,0))
light((-7,4,16),5300,9,(1.0,.91,.75))
light((9,3,8),2500,11,(.61,.78,1))
light((1,-10,4),1280,7,(.5,.72,1))
light((-12,-8,3),2800,5,(1,.59,.32))
campos={'rear':(14,-21,16),'front':(-14,23,13),'plan':(0,0,35),'none':(14,-21,16)}
bpy.ops.object.camera_add(location=campos[view])
cam=scene.camera=bpy.context.object
aim(cam,(0,2.7,0));cam.data.type='ORTHO';cam.data.ortho_scale=(31 if heavy else 25) if view!='plan' else (38 if heavy else 31)
scene.render.engine='CYCLES'
scene.cycles.samples=8;scene.cycles.max_bounces=3;scene.cycles.use_denoising=True
scene.render.resolution_x=1200;scene.render.resolution_y=810;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//flight.png'
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('flight.blend'),compress=True)
if view!='none':bpy.ops.render.render(write_still=True)
# Embedded bpy can crash during CPython teardown after successful writes.
for ext in (['blend','glb'] + (['png'] if view!='none' else [])):
    assert os.path.getsize('flight.'+ext)>1000
sys.stdout.flush()
os._exit(0)
