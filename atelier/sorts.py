# Les pièces des sorts : sculptées comme les esprits, mais très légères (des centaines à l'écran). Base à y=0, pointe vers +y.
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
import functools
import sculpt
_s=sculpt.fs.simplify
def fort(v,f,target_reduction,agg):
    but=len(f)*(1-target_reduction)
    for _ in range(8):
        if len(f)<=but*1.08:break
        v,f=_s(np.ascontiguousarray(v,np.float32),np.ascontiguousarray(f,np.int32),target_reduction=min(.6,1-but/len(f)),agg=10)
    return v,f
sculpt.fs=type('X',(),{'simplify':staticmethod(fort)})
O={};W='#ffffff';G='#8a8a8a'
union=lambda L,k:functools.reduce(lambda a,b:sm(a,b,k),L)
def fait(n,b,t,f):b.ajoute(t,W,f);O[n]=b.fini()
b=Bloc((-.48,-.22,-.3),(.48,1.08,.3),.011)
fait('flamme',b,union([b.meche([(0,.02,0,.17),(.03,.24,0,.23),(.0,.45,.01,.17),(-.07,.66,.0,.1),(-.02,.86,0,.045),(.07,1.02,0,.003)]),b.meche([(.1,.1,.03,.13),(.24,.3,.04,.1),(.25,.48,.02,.055),(.33,.66,0,.003)]),b.meche([(-.1,.08,-.02,.13),(-.25,.22,-.03,.09),(-.29,.38,-.02,.045),(-.25,.54,0,.003)])],.03),230)
b=Bloc((-.46,-.36,-.46),(.46,1.08,.46),.012);L=[b.ell((0,0,0),(.29,.31,.29)),b.meche([(0,.1,0,.24),(.03,.45,0,.17),(-.03,.75,0,.08),(.03,1.03,0,.003)])]
for i in range(6):
    a=i/6*6.283;c,s=np.cos(a),np.sin(a);h=.62+.16*(i%2);L.append(b.meche([(.13*c,.0,.13*s,.17),(.27*c,.22,.27*s,.11),(.27*c-.06*s,.42,.27*s+.06*c,.06),(.33*c-.02*s,h,.33*s+.02*c,.003)]))
fait('boule',b,union(L,.03),420)
b=Bloc((-.5,-.16,-.2),(.62,1.1,.2),.011);P=[(0,0,0,.13),(-.07,.25,0,.135),(-.03,.52,0,.12)]
for i in range(11):
    k=i/10;a=2.75-k*5.6;r=.25*(1-.62*k);P.append((.23+r*np.cos(a),.72+r*np.sin(a),0,.105*(1-k*.72)))
z=b.Z.copy();b.Z=z*1.35;t=b.meche(P);b.Z=z;fait('volute',b,t,300)
# lame : croissant couché, bombé vers -y (le sens du vol)
b=Bloc((-1.08,-.2,-.16),(1.08,.95,.16),.013);P=[]
for i in range(15):
    a=-np.pi/2+(i/14-.5)*2.75;P.append((np.cos(a)*.95,.78+np.sin(a)*.86,0,.012+.15*np.cos((i/14-.5)*np.pi)**1.2))
z=b.Z.copy();b.Z=z*1.7;t=b.meche(P);b.Z=z
t=sm(t,b.meche([(-.18,-.02,0,.08),(-.24,.2,0,.06),(-.12,.44,0,.003)]),.03);t=sm(t,b.meche([(.3,.02,0,.08),(.28,.24,0,.055),(.42,.42,0,.003)]),.03);fait('lame',b,t,260)
b=Bloc((-.62,-.55,-.6),(.62,.65,.6),.018);fait('bouffee',b,union([b.ell(c,(r,r,r)) for c,r in(((0,.05,0),.38),((.27,-.05,.12),.26),((-.26,-.02,.14),.27),((.05,-.06,-.27),.25),((-.08,.3,.05),.22),((.16,.24,-.1),.2))],.05),130)
json.dump(O,open('/home/claude/survivor/modeles/sorts.json','w'),separators=(',',':'));print({k:(v['n'],v['f']) for k,v in O.items()})
