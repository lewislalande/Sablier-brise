# Brann, le guerrier à la hache : crâne rasé, grosse barbe, sangles croisées. Sculpté dans la pose de repos du squelette, une pièce par os.
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
PE,PE2='#eeb08c','#d98f6c';BA,BA2='#4a2a1a','#2b1710';MO,MO2='#8a5430','#5e351d';CU,CU2='#6a3422','#45200f';FO,FO2='#8d7355','#54402c';PA,PA2='#5c5138','#3f3726';FE,FE2='#6d6f7a','#3e3f4a';BO,BO2='#b07a44','#7a4f28';NO='#1c1210'
O={}
union=lambda L,k:__import__('functools').reduce(lambda a,b:sm(a,b,k),L)
def coupe(b,t,L,k=.03):
    for p,n in L:t=sx(t,b.plan(p,n),k)
    return t
miroir=lambda f:f+[(-x,y) for x,y in f[-2:0:-1]]
# --- tête
b=Bloc((-.56,1.02,-.56),(.56,2.12,.62),.0085);X=b.X;b.X=np.abs(X)
t=b.ell((0,1.71,-.02),(.375,.36,.385));t=sm(t,b.ell((0,1.45,.03),(.33,.24,.33)),.12)
t=sm(t,b.ell((.19,1.46,.2),(.13,.115,.12)),.05)                      # pommettes
t=sm(t,b.meche([(.02,1.675,.375,.035),(.13,1.69,.365,.05),(.27,1.655,.27,.035)]),.05)  # arcade lourde
t=sm(t,b.meche([(0,1.63,.385,.04),(0,1.55,.43,.055),(0,1.505,.455,.066)]),.035);t=sm(t,b.ell((.055,1.5,.42),(.05,.042,.045)),.025)  # nez large
t=coupe(b,t,[((.3,1.8,.15),(.85,.35,.5)),((.33,1.5,0),(1,-.1,.1)),((0,1.7,-.36),(0,.2,-1))],.05);nu=t.copy()
t=sm(t,b.ell((.385,1.55,-.02),(.055,.105,.075),rz=-.15),.02);t=sx(t,-b.ell((.425,1.555,.02),(.03,.06,.04)),.015)
b.X=X;b.ajoute(t,PE,4200,PE2)
b.X=np.abs(X)
# sourcils, yeux
b.ajoute(b.meche([(.055,1.668,.4,.022),(.15,1.7,.4,.034),(.265,1.69,.3,.02),(.31,1.66,.25,.004)]),BA,700,BA2)
f=[(.075,1.605),(.105,1.64),(.16,1.65),(.215,1.63),(.225,1.6),(.19,1.578),(.12,1.575)]
P2=lambda P,l=4:b.poly(P,l,True)
b.ajoute(b.aplat(nu,P2(f)-.012,.012,.05),NO,700);b.ajoute(b.aplat(nu,P2(f),.018,.05),'#fff6ec',600)
r=[(.15+.034*np.cos(a),1.612+.036*np.sin(a)) for a in np.linspace(0,6.283,12,endpoint=False)];b.ajoute(b.aplat(nu,sx(P2(r,2),P2(f),.004),.022,.05),'#3b2318',300)
r=[(.162+.011*np.cos(a),1.625+.011*np.sin(a)) for a in np.linspace(0,6.283,10,endpoint=False)];b.ajoute(b.aplat(nu,P2(r,2),.026,.05),'#ffffff',100,None,0)
# barbe : grosse masse taillée en mèches
L=[b.meche([(.33,1.6,.02,.05),(.35,1.46,.06,.09),(.3,1.32,.14,.12),(.2,1.2,.22,.11)])]
L+=[b.ell((0,1.29,.2),(.27,.17,.2))]
for x,y,z in[(0,1.0,.37),(.12,1.02,.36),(.225,1.1,.29),(.31,1.2,.18),(.36,1.31,.06)]:L.append(b.meche([(x*.85,1.36,.23-.35*abs(x),.1),(x,y+.13,z,.075),(x*1.03,y,z+.005,.004)]))
d=union(L,.022);b.X=X;b.ajoute(d,BA,2600,'#6b3d22');b.X=np.abs(X)
# moustache en guidon
b.ajoute(b.meche([(0,1.435,.44,.05),(.09,1.425,.44,.062),(.2,1.37,.39,.052),(.29,1.36,.32,.034),(.345,1.41,.27,.004)]),MO,1100,MO2)
b.ajoute(b.aplat(d,P2([(-.07,1.355),(.07,1.355),(.045,1.325),(-.045,1.325)],3),.012,.1),'#8c3a30',200);b.X=X
O['head']=b.fini()
# --- torse
b=Bloc((-.56,.42,-.62),(.62,1.42,.46),.009);X=b.X;b.X=np.abs(X)
t=union([b.ell((0,1.02,-.01),(.38,.22,.24)),b.ell((0,.76,.03),(.33,.28,.27))],.12);t=sm(t,b.ell((.17,1.03,.14),(.185,.135,.12)),.035);t=sm(t,b.ell((.3,1.13,0),(.16,.14,.16)),.07);t=sm(t,b.ell((0,1.2,-.05),(.19,.12,.15)),.06)
nu=t.copy();t=sx(t,-(b.ell((0,.7,.3),(.02,.024,.03))),.02);b.ajoute(t,PE,3000,PE2)
b.ajoute(b.aplat(nu,b.poly([(x+.17,y+1.0) for x,y in[(.03*np.cos(a),.026*np.sin(a)) for a in np.linspace(0,6.283,10,endpoint=False)]],2,True),.006,.1),'#c9745a',140)
b.X=X
# toison
f=miroir([(0,1.1),(.09,1.11),(.13,1.05),(.07,.98),(.035,.9),(.02,.78),(0,.74)]);b.ajoute(b.aplat(nu,b.poly(f,3),.006,.05,.004),'#b87550',500)
# sangles croisées, devant et derrière
def sangle(P,l):return sx(np.abs(b.trait(np.array(P,float),0,6))-l,nu-.02,.008)
s1=sangle([(-.3,1.3),(-.12,1.08),(.1,.82),(.34,.56)],.042);s2=sangle([(.0,.9),(-.18,.74),(-.36,.6)],.034)
cote=np.minimum(s1,s2);cote=sx(cote,-(nu+.02),.004);b.ajoute(cote,CU,1500,CU2)
b.ajoute(sm(b.ell((-.27,1.22,.02),(.13,.09,.17)),b.ell((-.24,1.17,.12),(.08,.09,.07)),.03),CU,600,CU2)
b.ajoute(b.ell((-.155,1.13,.255),(.026,.026,.02)),'#d8b26a',120)
# la hache, en travers du dos
A=np.array([-.36,.52,-.33]);Bb=np.array([.36,1.34,-.35]);v=Bb-A
b.ajoute(b.meche([(*A,.034),(*(A+v*.5),.03),(*Bb,.036)]),BO,500,BO2)
b.ajoute(b.meche([(*(A+v*.42),.04),(*(A+v*.5),.041),(*(A+v*.58),.04)]),CU,200,CU2)
O['chest']=b.fini()
# fer de hache, à part pour garder le tranchant net
b=Bloc((.1,.84,-.44),(.78,1.5,-.26),.0065);u=v[:2]/np.hypot(*v[:2]);n=np.array([u[1],-u[0]]);c=np.array([.29,1.26])
q=lambda a,k:tuple(c+u*a+n*k)
lame=[q(.075,.03),q(.1,.12),q(.2,.22),q(.235,.27),q(.1,.315),q(-.05,.315),q(-.2,.27),q(-.16,.2),q(-.085,.12),q(-.07,.03)];z=np.abs(b.Z+.345)
D=b.poly(lame,3);b.ajoute(sx(D,z-.026,.012),FE,700,FE2);tr=[q(.235,.265),q(.1,.312),q(-.05,.312),q(-.2,.265)]
b.ajoute(sx(sx(D-.002,b.trait(np.array(tr),.034),.004),z-.03,.012),'#dfe5ec',500,'#aab2be')
b.ajoute(sx(b.poly([q(.08,-.055),q(.08,.06),q(-.075,.06),q(-.075,-.055)]),z-.055,.012),FE2,300,'#2a2b34');O['chest2']=b.fini()
# --- hanches : ceinture, fourrure, pagne
b=Bloc((-.48,.22,-.42),(.48,.76,.46),.0085);X=b.X
b.ajoute(b.ell((0,.5,0),(.3,.15,.25)),PA,700,PA2)
an=lambda y,h_,r:sx(np.sqrt((X/.355)**2+((b.Z-.015)/.3)**2)*.32-.32-r,np.abs(b.Y-y)-h_,.014)
b.ajoute(an(.585,.05,.0),CU,900,CU2)
rg=np.random.RandomState(3);F=[]
def poils(cx,cz,rx,rz,y,l,n,ep,ev=1.16):
    for i in range(n):
        a=(i+rg.uniform(-.3,.3))/n*6.283;L=l*rg.uniform(.7,1.2);x,z=rx*np.cos(a),rz*np.sin(a);w=a+rg.uniform(-.09,.09);X,Z=rx*np.cos(w),rz*np.sin(w)
        F.append(b.meche([(cx+x,y,cz+z,ep),(cx+(x+X)/2*(1+ev)/2,y-L*.5,cz+(z+Z)/2*(1+ev)/2,ep*.85),(cx+X*ev,y-L,cz+Z*ev,.003)],1,3))
poils(0,.015,.325,.275,.665,.075,30,.026,1.08);poils(0,.015,.325,.28,.55,.15,34,.03);poils(0,.015,.335,.29,.52,.09,30,.026)
b.ajoute(union(F,.007),FO,3000,FO2)
bk=np.minimum.reduce([np.maximum(np.abs(np.maximum(np.abs(X)-.07,np.abs(b.Y-.585)-.056))-.0,-1)]);bk=sx(np.abs(np.maximum(np.abs(X)-.062,np.abs(b.Y-.585)-.05))-.013,np.abs(b.Z-.335)-.022,.008);b.ajoute(bk,'#c9a45c',400,'#8f6d34')
b.ajoute(sx(b.poly([(-.13,.54),(.13,.54),(.16,.36),(.05,.3),(-.05,.3),(-.16,.36)],0),np.abs(b.Z-.3-.12*(.54-b.Y))-.022,.012),CU,500,CU2);O['hips']=b.fini()
# --- bras gauche (l'autre est son reflet)
b=Bloc((.1,.9,-.24),(.62,1.34,.24),.008);t=union([b.ell((.27,1.12,0),(.165,.165,.17)),b.ell((.39,1.105,.02),(.15,.125,.135)),b.ell((.47,1.1,-.01),(.1,.095,.1))],.05);b.ajoute(t,PE,1300,PE2);O['upperarm']=b.fini()
b=Bloc((.36,.9,-.22),(.86,1.32,.22),.008);b.ajoute(b.meche([(.46,1.1,-.01,.1),(.56,1.1,-.005,.122),(.72,1.105,0,.085)]),PE,700,PE2)
br=b.meche([(.54,1.1,-.005,.137),(.62,1.1,0,.128),(.7,1.105,0,.112)]);br=coupe(b,br,[((.525,0,0),(-1,0,0)),((.72,0,0),(1,0,0))],.012);b.ajoute(br,CU,700,CU2)
for x,r_ in((.54,.148),(.7,.122)):b.ajoute(coupe(b,np.hypot(b.Y-1.103,b.Z)-r_,[((x-.018,0,0),(-1,0,0)),((x+.018,0,0),(1,0,0))],.01),'#8a4a30',260,CU2)
O['lowerarm']=b.fini()
b=Bloc((.66,.94,-.18),(1.0,1.26,.2),.008);t=union([b.ell((.8,1.1,0),(.095,.09,.095))]+[b.meche([(.83,1.15-.0-.0*i,-.06+.042*i,.034),(.9,1.11,-.06+.042*i,.034),(.87,1.05,-.055+.04*i,.03)]) for i in range(4)]+[b.meche([(.76,1.1,.08,.036),(.82,1.08,.115,.034),(.87,1.075,.1,.03)])],.012);b.ajoute(t,PE,900,PE2);O['hand']=b.fini()
# --- jambe gauche
b=Bloc((.0,.2,-.24),(.4,.62,.26),.008);b.ajoute(b.meche([(.165,.5,0,.15),(.175,.38,.005,.14),(.172,.28,.01,.115)]),PA,800,PA2);O['upperleg']=b.fini()
b=Bloc((.0,.02,-.22),(.38,.4,.26),.008);b.ajoute(b.meche([(.172,.29,.008,.105),(.171,.17,-.01,.108),(.171,.1,-.01,.1)]),CU,600,CU2);F=[];poils(.171,0,.115,.115,.31,.11,18,.026,1.2);poils(.171,0,.118,.118,.27,.07,16,.022,1.12);b.ajoute(union(F,.007),FO,1100,FO2);O['lowerleg']=b.fini()
b=Bloc((.0,-.02,-.24),(.36,.26,.36),.008);t=union([b.ell((.175,.09,-.02),(.11,.1,.13)),b.ell((.18,.07,.13),(.115,.085,.15))],.05);t=coupe(b,t,[((0,.004,0),(0,-1,0))],.012);b.ajoute(t,CU2,600,'#2e150b');O['foot']=b.fini()
json.dump(O,open('/home/claude/survivor/modeles/brann.json','w'),separators=(',',':'));print({k:(v['n'],v['f']) for k,v in O.items()},sum(v['f'] for v in O.values()))
