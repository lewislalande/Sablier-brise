# Objets sculptés : dragon de feu, armes des héros, arche des chemins, boule de neige
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
from functools import reduce
Bloc.brut=False
U=lambda L,k=.05:reduce(lambda a,b:sm(a,b,k),L);co=lambda a,p,k=.02:sx(a,p,k)
NO='#1c1020';OR,OR2='#ffcf4e','#d98a22';FE,FE2='#b4bdd6','#565f80';O={}
# tête du dragon, vers +z
b=Bloc((-1.05,-.85,-1.5),(1.05,1.25,1.75),.05)
b.ajoute(U([b.ell((0,.1,-.2),(.62,.52,.7)),b.ell((0,.05,.7),(.42,.3,.72)),b.ell((0,.2,1.15),(.34,.2,.25))],.16),'#ff7a1e',900,'#b02a10')
b.ajoute(U([b.ell((0,-.36,.55),(.34,.13,.72)),b.ell((0,-.3,-.1),(.45,.2,.4))],.1),'#ff9a34',260,'#c23a10')
for k in(-1,1):
    b.ajoute(b.meche([(k*.3,.45,-.25,.17),(k*.62,.85,-.8,.13),(k*.7,1.1,-1.4,.01)]),'#ffe9b0',130,'#d98a22');b.ajoute(b.meche([(k*.55,.05,-.3,.16),(k*.9,.1,-.8,.1),(k*.95,.25,-1.2,.01)]),'#ffb52e',90,'#d9480a')
    b.ajoute(b.ell((k*.42,.3,.28),(.13,.14,.2),rz=k*.3),NO,70,None,0);b.ajoute(b.ell((k*.47,.3,.33),(.09,.1,.14)),'#fff6a8',50,'#ffd23e',0)
    b.ajoute(b.meche([(k*.2,.5,.55,.09),(k*.45,.52,.3,.13),(k*.6,.55,-.1,.03)]),'#c23a10',60,'#7a1c0c');b.ajoute(b.meche([(k*.25,-.12,1.15,.07),(k*.26,-.38,1.2,.008)]),'#fff6dc',30,None,0);b.ajoute(b.meche([(k*.3,-.14,.75,.06),(k*.31,-.33,.78,.008)]),'#fff6dc',30,None,0)
    b.ajoute(b.ell((k*.14,.33,1.3),(.07,.06,.07)),NO,30,None,0)
b.ajoute(U([b.meche([(0,.55+.05*i,.1-.4*i,.14),(0,.95-.05*i,-.25-.4*i,.02)]) for i in range(4)],.02),'#ffcf3e',140,'#ff7a1e');O['dragonT']=b.fini()
b=Bloc((-.75,-.7,-.75),(.75,1.2,.75),.05);b.ajoute(b.ell((0,0,0),(.58,.55,.62)),'#ff7a1e',260,'#b02a10');b.ajoute(co(b.ell((0,0,0),(.62,.59,.6)),b.Y+.18,.04),'#ffc24a',110,'#ff8a18');b.ajoute(b.meche([(0,.35,.1,.2),(0,.75,-.12,.13),(0,1.1,-.5,.01)]),'#ffcf3e',80,'#ff7a1e')
for k in(-1,1):b.ajoute(b.ell((k*.4,.3,0),(.18,.14,.35)),'#d9480a',50,'#7a1c0c')
O['dragonC']=b.fini()
# faux : manche le long de y, lame vers +x
b=Bloc((-.3,-1.6,-.2),(2.15,1.75,.2),.036);b.ajoute(b.meche([(.05,-1.5,0,.07),(-.06,0,0,.065),(.04,1.45,0,.075)]),'#8a5a3a',180,'#4a2c1e')
q=np.hypot((b.X-.1)/2.0,(b.Y-.45)/1.1);b.ajoute(co(co(np.abs(q-.0)-1,-(np.hypot((b.X+.05)/2.05,(b.Y+.0)/1.28)-1),.01),np.maximum(np.abs(b.Z)-.05,-(b.X-.03)),.02),'#dfffee',420,'#3fbf86')
for y in(-.5,.35,1.3):b.ajoute(co(np.hypot(b.X,b.Z)-.12,np.abs(b.Y-y)-.07,.02),OR,50,OR2)
b.ajoute(b.ell((.03,1.42,0),(.16,.17,.15)),'#3fbf86',60,'#1d6a4c');O['faux']=b.fini()
# boulet à pointes
b=Bloc((-1.05,-1.05,-1.05),(1.05,1.05,1.05),.05);b.ajoute(b.ell((0,0,0),(.72,.72,.72)),'#5d6484',420,'#2a2c48');g=(1+5**.5)/2
for v in [(s*1,t*g,0) for s in(-1,1) for t in(-1,1)]+[(0,s*1,t*g) for s in(-1,1) for t in(-1,1)]+[(t*g,0,s*1) for s in(-1,1) for t in(-1,1)]:
    u=np.array(v)/np.linalg.norm(v);b.ajoute(b.meche([(*(u*.6),.2),(*(u*.8),.13),(*(u*1.03),.008)]),FE,34,FE2)
b.ajoute(co(np.hypot(b.X,b.Z)-.76,np.abs(b.Y)-.08,.02),OR,120,OR2);O['boulet']=b.fini()
# plaque du bouclier miroir, face vers +z
b=Bloc((-.5,-.65,-.2),(.5,.65,.25),.03);h=np.maximum(np.maximum(np.abs(b.X)-.36,np.abs(b.Y)*.72+np.abs(b.X)*.45-.42),np.abs(b.Z-.1*(b.X**2))-.05);b.ajoute(h,OR,200,OR2);b.ajoute(np.maximum(np.maximum(np.abs(b.X)-.29,np.abs(b.Y)*.72+np.abs(b.X)*.45-.35),np.abs(b.Z-.1*(b.X**2))-.1),'#bfe4ff',200,'#3f8fe8');b.ajoute(b.meche([(-.16,-.25,.1,.035),(.1,.3,.1,.05)]),'#ffffff',50,None,0);O['plaque']=b.fini()
# cor de guerre
b=Bloc((-1.1,-.6,-.35),(1.1,.75,.35),.036);b.ajoute(b.meche([(-.95,.45,0,.05),(-.6,-.1,0,.1),(0,-.3,0,.17),(.55,0,0,.23),(.85,.45,0,.29)]),'#fff0d0',420,'#c98a4e');b.ajoute(b.ell((.9,.58,0),(.21,.12,.21),rz=.35),NO,70,None,0)
for p,r in(((-.6,-.1,0),.14),((0,-.3,0),.21),((.6,.06,0),.27)):b.ajoute(co(np.hypot(np.hypot(b.X-p[0],b.Y-p[1]),b.Z)-r,np.abs((b.X-p[0])*.85+(b.Y-p[1])*(.0 if p[0]==0 else .5*np.sign(p[0])))-.055,.02),OR,80,OR2)
O['cor']=b.fini()
# lanterne
b=Bloc((-.45,-.62,-.45),(.45,.9,.45),.034);R=np.hypot(b.X,b.Z);b.ajoute(co(R-.24,np.abs(b.Y)-.3,.04),'#fff2a8',160,'#ffb52e',0)
for y,r,e in((-.38,.36,.07),(.36,.36,.06),(-.5,.24,.06)):b.ajoute(co(R-r,np.abs(b.Y-y)-e,.02),'#6a5ab0',90,'#33296a')
b.ajoute(b.meche([(0,.38,0,.3),(0,.55,0,.16),(0,.68,0,.05)]),'#6a5ab0',90,'#33296a');b.ajoute(U([b.meche([(k*.0,.66,0,.03),(k*.16,.76,0,.03),(0,.86,0,.03)]) for k in(-1,1)],.01),OR,60,OR2)
for i in range(4):a=i*np.pi/2+.78;b.ajoute(b.meche([(.28*np.cos(a),-.36,.28*np.sin(a),.035),(.28*np.cos(a),.34,.28*np.sin(a),.035)]),OR,30,OR2)
O['lanterne']=b.fini()
# arche des chemins : deux piliers de pierre, un linteau, des runes claires
b=Bloc((-2.75,-.1,-.75),(2.75,5.1,.75),.075)
for k in(-1,1):
    b.ajoute(U([co(np.maximum(np.abs(b.X-k*(2.05-.05*b.Y))-.42,np.abs(b.Z)-.4),np.abs(b.Y-1.9)-1.9,.12),b.ell((k*2.05,.15,0),(.68,.4,.62))],.08),'#a79cc0',520,'#554a72')
    for y in(1.1,2.5):b.ajoute(co(np.maximum(np.abs(b.X-k*(2.05-.05*y))-.5,np.abs(b.Z)-.48),np.abs(b.Y-y)-.1,.05),'#7d6fa0',110,'#3e3458')
    b.ajoute(b.meche([(k*1.7,4.35,0,.3),(k*2.35,4.55,0,.22),(k*2.7,4.98,0,.03)]),'#8d7fb0',120,'#443a62')
b.ajoute(co(np.maximum(np.abs(b.X)-2.25,np.abs(b.Z)-.46),np.abs(b.Y-4.1-.28*np.cos(b.X*.75))-.34,.12),'#a79cc0',420,'#554a72');O['arche']=b.fini()
# boule de neige cabossée
b=Bloc((-1.2,-1.2,-1.2),(1.2,1.2,1.2),.06);n=.05*np.sin(b.X*6.1)*np.cos(b.Y*5.3)+.04*np.sin(b.Z*7+b.X*3);b.ajoute(np.sqrt(b.X**2+b.Y**2+b.Z**2)-1-n,'#f6fbff',760,'#8fb8e8')
rng=np.random.default_rng(4)
for i in range(9):
    u=rng.standard_normal(3);u/=np.linalg.norm(u)
    if i%2:b.ajoute(b.ell(tuple(u*.95),(.17,.15,.18)),'#7a86a8',36,'#454c70')
    else:w=np.cross(u,[.3,1,.2]);b.ajoute(b.meche([(*(u*.8),.06),(*(u*1.03+w*.12),.05),(*(u*1.1+w*.35),.01)]),'#8a5a3a',34,'#4a2c1e')
O['neige']=b.fini()
# bottes de braise
b=Bloc((-.95,-.7,-.75),(.95,.95,1.0),.045)
for k in(-1,1):
    x=k*.42;b.ajoute(U([b.meche([(x,.45,-.15,.3),(x,-.1,-.15,.27),(x,-.35,-.05,.3)]),b.ell((x,-.42,.3),(.28,.22,.46))],.12),'#8a4a2e',300,'#4a2018');b.ajoute(co(b.ell((x,-.55,.2),(.33,.13,.62)),-b.Y-.66,.02),'#3a2028',90,'#1c1020');b.ajoute(co(np.hypot(b.X-x,b.Z+.15)-.35,np.abs(b.Y-.5)-.09,.03),OR,90,OR2)
    for i,(dx,h) in enumerate(((.0,.5),(.2*k,.36),(-.1*k,.34))):b.ajoute(b.meche([(x+dx,-.2+.1*i,-.42,.15),(x+dx*1.5,.1+h*.3,-.6,.1),(x+dx*1.2,.15+h,-.55,.008)]),'#ffb02e',60,'#ff6a14',0)
O['bottes']=b.fini()
json.dump(O,open('/home/claude/survivor/modeles/objets.json','w'),separators=(',',':'));print({k:v['f'] for k,v in O.items()},sum(len(json.dumps(v)) for v in O.values())//1000,'ko')
