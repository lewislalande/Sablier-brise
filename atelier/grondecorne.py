# Grondecorne, seigneur des blés : morceaux articulés, animés dans js/boss.js
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
from functools import reduce
Bloc.brut=False
U=lambda L,k=.05:reduce(lambda a,b:sm(a,b,k),L)
co=lambda a,p,k=.02:sx(a,p,k)
F,F2='#5a6bb0','#2c2f66';FO,FO2='#343a78','#1b1a44';CR,CR2='#ffe9c4','#dcae7c';IV,IV2='#fff4dc','#cfa468';OR,OR2='#ffcf4e','#d98a22';NO='#24101f';CU,CU2='#7a4a2c','#46261e'
O={}
def epi(b,x,y,z,dx,dy,dz,l=.6,g=.1):
    # un épi : tige courte et grains en chevrons
    d=np.array([dx,dy,dz],float);d/=np.linalg.norm(d);p=np.array([x,y,z]);q=p+d*l;return b.meche([(*p,g*.5),(*(p+d*l*.35),g*1.15),(*(p+d*l*.7),g),(*q,.008)])
# --- corps : tonneau trapu, bosse du dos, ventre clair, ceinture de paille
b=Bloc((-1.75,-1.0,-1.45),(1.75,2.1,1.4),.045);t=U([b.ell((0,.35,.05),(1.12,1.0,.95)),b.ell((0,1.05,-.15),(1.3,.78,.95)),b.ell((0,1.25,-.5),(.95,.62,.7))],.2)
b.ajoute(t,F,1700,F2)
v=np.hypot(b.X/.78,(b.Y-.2)/.86)-1;b.ajoute(b.aplat(t,v*.7,.045,.1,.03),CR,520,CR2)
for y,w in((.52,.5),(.2,.56),(-.12,.5)):b.ajoute(co(b.aplat(t,np.maximum(np.abs(b.Y-y-.12*b.X**2)-.028,np.abs(b.X)-w),.062,.2,.01),-9+0*b.X),CR2,130,None,0)
ce=co(t-.07,np.abs(b.Y+.42-.05*np.sin(b.X*9))-.13,.03);b.ajoute(ce,OR,620,OR2)
for k in np.linspace(-2.6,2.6,9):b.ajoute(b.meche([(1.08*np.sin(k),-.45,.1+.98*np.cos(k),.1),(1.2*np.sin(k),-.72,.1+1.08*np.cos(k),.085),(1.22*np.sin(k),-.95,.1+1.08*np.cos(k),.01)]),OR,60,OR2,.4)
b.ajoute(b.ell((0,-.42,1.06),(.24,.22,.12)),CU,130,CU2);b.ajoute(b.ell((0,-.42,1.15),(.12,.11,.08)),OR,70,OR2)
# touffes sur les épaules et le dos
for k in(-1,1):
    for a,l in((-.5,.42),(0,.52),(.5,.42)):b.ajoute(b.meche([(k*1.05,1.35,a*.9-.1,.24),(k*1.38,1.42,a*1.2-.12,.17),(k*(1.38+l*.55),1.22,a*1.45-.14,.012)]),FO,120,FO2,.4)
for y,l in((1.72,.45),(1.35,.5),(.95,.42)):b.ajoute(b.meche([(0,y,-.85,.22),(0,y+.02,-1.12,.15),(0,y-.2,-1.12-l*.55,.01)]),FO,120,FO2,.4)
O['corps']=b.fini()
# --- tête : grosse tête ronde, mufle clair, anneau d'or
b=Bloc((-2.2,-1.0,-1.1),(2.2,2.0,1.6),.042);t=U([b.ell((0,.35,0),(.88,.8,.76)),b.ell((0,.62,-.05),(.7,.6,.62)),b.ell((.5,.08,.2),(.38,.36,.4)),b.ell((-.5,.08,.2),(.38,.36,.4))],.14);b.ajoute(t,F,1300,F2)
mu=U([b.ell((0,-.1,.72),(.6,.4,.46)),b.ell((.3,-.02,.88),(.3,.27,.26)),b.ell((-.3,-.02,.88),(.3,.27,.26))],.1);b.ajoute(mu,CR,760,CR2)
bl=np.maximum(np.hypot(b.X/.26,(b.Y-.72)/.62)-1,-9);b.ajoute(b.aplat(t,bl*.24,.04,.25,.02),CR,190,CR2)
for k in(-1,1):
    b.ajoute(b.ell((k*.24,.05,1.1),(.095,.115,.09),rz=k*.5),NO,70,None,0)
    # oeil : grand, ambré, pupille fendue, reflet, lourde paupière
    b.ajoute(b.ell((k*.42,.42,.6),(.235,.25,.17),rz=k*.12),NO,190,None,0);b.ajoute(b.ell((k*.41,.4,.665),(.185,.195,.145),rz=k*.12),'#ffb52e',170,'#ff6a1e',0)
    b.ajoute(b.ell((k*.38,.4,.79),(.06,.135,.045)),NO,60,None,0);b.ajoute(b.ell((k*.44,.49,.8),(.05,.055,.035)),'#ffffff',40,None,0)
    b.ajoute(b.meche([(k*.1,.5,.79,.09),(k*.34,.66,.79,.125),(k*.68,.79,.52,.07)]),FO,150,FO2,.4)
    # oreille tombante
    b.ajoute(b.meche([(k*.72,.42,-.08,.16),(k*1.08,.3,-.02,.2),(k*1.4,.08,.05,.03)],1.7),F,170,F2);b.ajoute(b.meche([(k*.86,.36,.05,.07),(k*1.08,.27,.1,.11),(k*1.28,.13,.12,.02)],2),'#ff9c9c',90,'#d8606e',.2)
    # corne : départ large, balayée vers le haut, rainures et bague d'or
    P=[(k*.55,.92,-.05,.27),(k*1.05,1.02,-.05,.275),(k*1.55,1.12,.08,.22),(k*1.84,1.42,.28,.14),(k*1.82,1.84,.45,.012)];h=b.meche(P);
    # la corne de droite (k=1) part en morceau séparé : elle casse à mi-combat
    c=b if k<0 else Bloc((-2.2,-1.0,-1.1),(2.2,2.0,1.6),.042)
    if k>0:b.ajoute(co(h,b.X-1.18-.07*np.sin(b.Y*26)-.05*np.sin(b.Z*31),.005),IV,190,IV2);h2=co(h,1.1-b.X,.005);c2=c
    c.ajoute(h if k<0 else h2,IV,520 if k<0 else 380,IV2)
    for q in(1.36,1.56):c.ajoute(co(h-.022,np.abs(k*b.X-q+.3*(b.Y-1.1))-.028,.01),IV2,110,None,.3)
    b.ajoute(co(h-.05,np.abs(k*b.X-1.0)-.095,.02),OR,190,OR2)
    # joue : touffe
    for y,l in((-.05,.3),(-.25,.24)):b.ajoute(b.meche([(k*.66,y,.1,.17),(k*.88,y-.14,.12,.12),(k*(.92+l*.4),y-.34,.14,.01)]),F,80,F2,.4)
# anneau
r=np.hypot(np.hypot(b.X,(b.Y+.2))-.17,b.Z-1.17)-.045;b.ajoute(r,OR,240,OR2,.2)
# couronne et crinière d'épis : la signature
for i,a in enumerate(np.linspace(-1.25,1.25,9)):
    b.ajoute(epi(b,.46*np.sin(a),1.04-.1*abs(a),.12*np.cos(a)+.08,.75*np.sin(a),1.0,.28*np.cos(a),.82-.13*abs(a)+.1*(i%2),.12),OR if i%2 else '#ffe27a',110,OR2,.35)
for i,a in enumerate(np.linspace(-1.5,1.5,7)):
    b.ajoute(epi(b,.66*np.sin(a),.78-.1*abs(a),-.4,1.0*np.sin(a),.62,-.75,.82,.15),OR,100,OR2,.35)
b.ajoute(b.meche([(-.5,.98,.3,.075),(-.25,1.09,.45,.08),(0,1.12,.5,.085),(.25,1.09,.45,.08),(.5,.98,.3,.075)]),'#ff7a5a',150,'#c03a3a',.3)
b.ajoute(b.ell((0,1.13,.56),(.13,.13,.08)),'#ffe27a',70,OR2,.2)
O['tete']=b.fini();O['corne']=c2.fini()
# --- mâchoire, avec deux crocs de sanglier
b=Bloc((-.7,-.5,-.35),(.7,.4,.85),.032);b.ajoute(U([b.ell((0,-.05,.25),(.5,.2,.45)),b.ell((0,-.12,.45),(.32,.17,.26))],.08),CR,360,CR2);b.ajoute(b.ell((0,.09,.28),(.38,.07,.34)),'#8a2442',100,None,0)
for k in(-1,1):b.ajoute(b.meche([(k*.38,.0,.48,.085),(k*.45,.18,.56,.065),(k*.44,.36,.6,.008)]),IV,70,IV2,.2)
O['machoire']=b.fini()
# --- bras : épaule ronde ; avant-bras poilu ; grosse main
b=Bloc((-.75,-1.2,-.7),(.75,.6,.7),.038);b.ajoute(U([b.ell((0,0,0),(.52,.5,.5)),b.meche([(0,-.15,0,.4),(.03,-.65,0,.34),(0,-.92,.03,.3)])],.1),F,520,F2);O['bras']=b.fini()
b=Bloc((-.8,-1.55,-.8),(.8,.4,.85),.038);b.ajoute(b.meche([(0,.02,0,.3),(0,-.4,.02,.44),(0,-.72,.04,.42)]),F,420,F2)
for a in np.linspace(0,2*np.pi,8)[:-1]:b.ajoute(b.meche([(.33*np.sin(a),-.5,.33*np.cos(a),.16),(.47*np.sin(a),-.74,.04+.47*np.cos(a),.11),(.54*np.sin(a),-.98,.04+.52*np.cos(a),.01)]),FO,64,FO2,.4)
b.ajoute(U([b.ell((0,-1.02,.06),(.4,.34,.38))]+[b.meche([(x,-1.08,.22,.15),(x*1.1,-1.24,.36,.14),(x*1.05,-1.38,.28,.11)]) for x in(-.24,0,.24)]+[b.meche([(-.3,-.95,.15,.14),(-.42,-1.12,.32,.12)])],.05),CR,560,CR2)
b.ajoute(co(b.meche([(0,-.1,0,.36),(0,-.24,.01,.41)])-.03,np.abs(b.Y+.17)-.085),CU,200,CU2);O['main']=b.fini()
# --- faucille de moisson, tenue dans le poing (manche selon Z)
b=Bloc((-.32,-.62,-1.05),(.32,2.4,2.95),.042);b.ajoute(b.meche([(0,0,-.9,.1),(0,.03,0,.09),(0,0,.85,.1)]),CU,220,CU2)
for z in(-.8,.72):b.ajoute(co(b.meche([(0,0,-.9,.15),(0,.03,0,.14),(0,0,.85,.15)]),np.abs(b.Z-z)-.07),OR,90,OR2)
A=np.linspace(-.35,2.75,40);cx,cy,R=1.72,1.0,1.02
an=np.arctan2(b.Y-cy,-(b.Z-cx));rr=np.hypot(b.Y-cy,b.Z-cx);u=np.clip((an+1.15)/(3.6),0,1);ep=.3*np.sin(np.pi*np.clip(.18+u*.82,0,1))**.7+.0;l=np.maximum(np.abs(rr-(R-.02-ep*.35))-ep*.62,np.maximum(-1.15-an,an-2.45));l=np.maximum(l,np.abs(b.X)-.085*np.clip((rr-(R-.55))/.42,.12,1));b.ajoute(l,'#f2f6ff',620,'#9aa6c4',.3)
b.ajoute(co(np.maximum(np.abs(rr-(R+.13))-.07,np.maximum(-1.1-an,an-1.9)),np.abs(b.X)-.115),OR,240,OR2,.2)
O['faux']=b.fini()
# --- jambe courte, sabot
b=Bloc((-.7,-1.3,-.7),(.7,.5,.85),.038);b.ajoute(U([b.ell((0,-.08,0),(.5,.48,.5)),b.meche([(0,-.35,0,.38),(.02,-.8,.02,.3)])],.1),F,460,F2)
for a in np.linspace(0,2*np.pi,8)[:-1]:b.ajoute(b.meche([(.24*np.sin(a),-.62,.03+.24*np.cos(a),.15),(.4*np.sin(a),-.86,.05+.4*np.cos(a),.11),(.47*np.sin(a),-1.06,.06+.46*np.cos(a),.01)]),FO,60,FO2,.4)
s=U([b.ell((k*.17,-1.06,.16),(.24,.26,.4)) for k in(-1,1)],.02);b.ajoute(co(s,-1.24-b.Y,.03),NO,260,'#120812');O['jambe']=b.fini()
# --- queue
b=Bloc((-.4,-.5,-1.7),(.4,.6,.2),.036);b.ajoute(b.meche([(0,0,0,.12),(0,.12,-.45,.09),(0,.02,-.9,.08)]),F,120,F2);b.ajoute(U([b.meche([(x,0,-.85,.13),(x*2.2,.02,-1.15,.15),(x*1.5,.16,-1.6,.01)]) for x in(-.08,0,.08)],.03),OR,130,OR2);O['queue']=b.fini()
json.dump(O,open('/home/claude/survivor/modeles/grondecorne.json','w'),separators=(',',':'));print({k:v['f'] for k,v in O.items()},sum(len(json.dumps(v)) for v in O.values())//1000,'ko')
