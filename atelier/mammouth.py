# Vieux-Givre : mammouth des cimes. Morceaux : corps, tete, machoire, defense, trompe1, trompe2, oreille, jambe, queue
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
from functools import reduce
Bloc.brut=False
U=lambda L,k=.05:reduce(lambda a,b:sm(a,b,k),L);co=lambda a,p,k=.02:sx(a,p,k)
NO='#1c1020';F1,F2='#8f6ad0','#3d2a78';G1,G2='#c9b2ff','#6a4cb0';GL,GL2='#e9fbff','#63bdf2';IV,IV2='#fff0d0','#d2a468';OR,OR2='#ffcf4e','#d98a22';PE,PE2='#a88bd8','#5c418f'
O={}
def frange(b,L,c,c2,n=420):b.ajoute(np.minimum.reduce(L),c,n,c2,.7)
b=Bloc((-1.75,-1.55,-2.1),(1.75,2.25,1.8),.05);t=U([b.ell((0,.25,-.55),(1.3,1.15,1.35)),b.ell((0,.5,.45),(1.32,1.28,1.1)),b.ell((0,1.25,.15),(.85,.75,.8))],.3);b.ajoute(t,F1,1500,F2)
for y,r,zr,n,l in((-.15,1.34,1.52,20,.85),(.45,1.3,1.5,18,.7)):
    L=[]
    for i in range(n):
        w=(i+.5*(y>0))/n*2*np.pi;s,c=np.sin(w),np.cos(w);L.append(b.meche([(r*s*.95,y+.15,-.05+zr*c*.95,.2),(r*s*1.06,y-.3,-.05+zr*c*1.04,.17),(r*s*1.02,y-l,-.05+zr*c,.01)]))
    frange(b,L,G1 if y<0 else '#a884e6',G2 if y<0 else '#4f3592',620)
# manteau de neige et de glace sur le dos
ne=co(t-.1,1.05-b.Y+.12*np.sin(b.X*5)*np.cos(b.Z*4),.05);b.ajoute(ne,'#f4faff',420,'#a9cbee')
for x,z,h,r in((0,.1,1.0,.27),(.5,-.35,.75,.22),(-.5,-.3,.8,.22),(0,-.95,.7,.21),(.62,.5,.6,.18),(-.62,.45,.62,.18)):
    y=1.35 if abs(z)<.6 and abs(x)<.3 else 1.1;b.ajoute(b.meche([(x,y-.1,z,r),(x*1.25,y+h*.5,z-.12,r*.72),(x*1.5,min(2.2,y+h),z-.3,.01)]),GL,80,GL2,.4)
O['corps']=b.fini()
b=Bloc((-1.15,-1.05,-1.0),(1.15,1.55,1.15),.044);t=U([b.ell((0,.25,0),(.82,.85,.75)),b.ell((0,.85,-.12),(.55,.55,.5)),b.ell((0,-.25,.45),(.5,.5,.42))],.16);b.ajoute(t,F1,900,F2)
L=[]
for i in range(9):
    x=-.44+.11*i;L.append(b.meche([(x*.8,1.2-.25*abs(x),.1,.15),(x*1.25,1.0-.2*abs(x),.52,.15),(x*1.35,.58+.1*((i%2)),.74,.012)]))
frange(b,L,G1,G2,380)
b.ajoute(b.meche([(0,1.1,.15,.24),(.05,1.4,0,.15),(.18,1.53,-.2,.02)]),G1,80,G2)
for k in(-1,1):
    b.ajoute(b.ell((k*.44,.3,.6),(.19,.19,.14),rz=k*.25),NO,120,None,0);b.ajoute(b.ell((k*.44,.285,.68),(.12,.125,.085)),'#7ff0ff',90,'#2f9ae0',0);b.ajoute(b.ell((k*.42,.28,.755),(.04,.065,.025)),NO,36,None,0)
    b.ajoute(b.meche([(k*.2,.52,.72,.07),(k*.45,.55,.7,.11),(k*.7,.44,.48,.05)]),F2,80,'#241650',.3)
    b.ajoute(co(np.hypot(np.hypot((b.X-k*.44),(b.Y+.32))-.0,0*b.X)-.27,np.abs(b.Z-.72)-.13,.03),OR,110,OR2)
b.ajoute(b.ell((0,-.62,.3),(.34,.22,.34)),PE2,110,'#33215e');O['tete']=b.fini()
b=Bloc((-.45,-1.6,-.6),(1.5,1.35,2.6),.045);b.ajoute(b.meche([(0,0,0,.235),(.28,-.5,.5,.225),(.62,-.95,1.1,.2),(.82,-.75,1.75,.155),(.62,-.1,2.1,.1),(.28,.45,2.12,.008)],1,7),IV,520,IV2)
b.ajoute(co(b.meche([(.56,-.9,1.0,.2),(.66,-.95,1.2,.19)])-.05,np.abs(b.Z-1.1)-.07,.02),OR,110,OR2);b.ajoute(b.meche([(.74,-.5,1.95,.11),(.62,-.1,2.1,.12),(.5,.1,2.14,.1)])-.04,GL,100,GL2,.4);O['defense']=b.fini()
b=Bloc((-.4,-1.25,-.35),(.4,.3,.5),.036);b.ajoute(b.meche([(0,.05,0,.31),(0,-.5,.1,.255),(0,-1.05,.1,.21)]),PE,260,PE2)
b.ajoute(np.minimum.reduce([co(b.meche([(0,.05,0,.31),(0,-.5,.1,.255),(0,-1.05,.1,.21)])-.03,np.abs(b.Y-y)-.035,.01) for y in(-.2,-.45,-.7,-.92)]),PE2,200,'#3f2b70',.3);O['trompe1']=b.fini()
b=Bloc((-.34,-1.05,-.3),(.34,.25,.65),.034);b.ajoute(U([b.meche([(0,.05,0,.215),(0,-.4,.02,.18),(0,-.72,.16,.16),(0,-.82,.4,.14)]),b.meche([(0,-.78,.42,.1),(0,-.68,.56,.03)])],.04),PE,260,PE2);O['trompe2']=b.fini()
b=Bloc((-.2,-1.2,-.3),(1.15,.5,.3),.04);b.ajoute(b.meche([(0,0,0,.2),(.45,.02,0,.36),(.68,-.4,0,.34),(.6,-.85,0,.1)],2.4),F1,260,F2);b.ajoute(co(b.meche([(.1,0,.05,.1),(.45,-.02,.08,.24),(.64,-.4,.08,.22),(.58,-.75,.06,.05)],2.0)-.0,-(b.Z-.02),.01),'#ff9ab8',130,'#a84a80');O['oreille']=b.fini()
b=Bloc((-.62,-1.35,-.62),(.62,.45,.72),.044);b.ajoute(b.meche([(0,.1,0,.5),(0,-.55,0,.42),(0,-1.05,.03,.46)]),PE,360,PE2)
L=[]
for i in range(11):w=i/11*2*np.pi;s,c=np.sin(w),np.cos(w);L.append(b.meche([(.44*s,.05,.44*c,.15),(.52*s,-.4,.52*c,.14),(.5*s,-.82,.5*c,.01)]))
frange(b,L,F1,F2,330)
for k in(-.26,0,.26):b.ajoute(b.ell((k,-1.18,.44-abs(k)*.5),(.13,.13,.1)),IV,46,IV2)
O['jambe']=b.fini()
b=Bloc((-.3,-1.2,-.5),(.3,.2,.3),.036);b.ajoute(b.meche([(0,0,0,.11),(0,-.4,-.15,.07),(0,-.7,-.16,.05)]),F1,80,F2);b.ajoute(U([b.meche([(x,-.62,-.16,.09),(x*2,-.9,-.18,.08),(x*2.4,-1.15,-.12,.008)]) for x in(-.07,0,.07)],.03),G1,100,G2);O['queue']=b.fini()
json.dump(O,open('/home/claude/survivor/modeles/mammouth.json','w'),separators=(',',':'));print({k:v['f'] for k,v in O.items()},sum(len(json.dumps(v)) for v in O.values())//1000,'ko')
