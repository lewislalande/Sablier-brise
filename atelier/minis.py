# Mini-boss : Maître Courge, Vieille Carapace, Corbac le Sinistre ; et la ruche. Morceaux articulés, animés dans js/boss.js
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
from functools import reduce
Bloc.brut=False
U=lambda L,k=.05:reduce(lambda a,b:sm(a,b,k),L)
co=lambda a,p,k=.02:sx(a,p,k)
def sort(n,O):json.dump(O,open(f'/home/claude/survivor/modeles/{n}.json','w'),separators=(',',':'));print(n,{k:v['f'] for k,v in O.items()},sum(len(json.dumps(v)) for v in O.values())//1000,'ko')
NO='#1c1020';OR,OR2='#ffcf4e','#d98a22'
q=sys.argv[1:] or['courge','tortue','corbac','ruche']
if 'courge' in q:
    O={};CO,CO2='#ff9a2e','#c8451a';VE,VE2='#4f9a52','#1f4a3c';BR,BR2='#8a5a36','#4a2a22'
    b=Bloc((-1.9,-1.35,-1.6),(1.9,2.3,1.7),.045);a=np.arctan2(b.X,b.Z);t=b.ell((0,0,0),(1.45,1.08,1.3))+.075*np.abs(np.cos(a*4.5))**.6-.04
    b.ajoute(t,CO,1700,CO2)
    # visage taillé : yeux obliques et large sourire, creux sombres et braise au fond
    for k in(-1,1):
        o=b.poly([(k*.22,.12),(k*.82,.5),(k*.95,.1),(k*.62,-.06)],3);b.ajoute(b.aplat(t,o,.05,.3,.02),NO,150,None,0);o=b.poly([(k*.36,.14),(k*.76,.38),(k*.82,.12),(k*.6,.03)],3);b.ajoute(b.aplat(t,o,.085,.3,.02),'#fff07a',130,'#ffb52e',0)
    o=b.poly([(-1.0,-.18),(-.72,-.3),(-.5,-.2),(-.28,-.36),(0,-.24),(.28,-.36),(.5,-.2),(.72,-.3),(1.0,-.18),(.78,-.62),(.45,-.72),(.3,-.58),(0,-.8),(-.3,-.58),(-.45,-.72),(-.78,-.62)]);b.ajoute(b.aplat(t,o,.05,.3,.01),NO,260,None,0)
    o=b.poly([(-.84,-.3),(-.66,-.4),(-.46,-.31),(-.26,-.46),(0,-.35),(.26,-.46),(.46,-.31),(.66,-.4),(.84,-.3),(.68,-.53),(.5,-.6),(.3,-.5),(0,-.68),(-.3,-.5),(-.5,-.6),(-.68,-.53)]);b.ajoute(b.aplat(t,o,.085,.3,.01),'#ffe25a',260,'#ff9a2e',0)
    # queue tordue, feuilles et vrilles en chapeau
    b.ajoute(b.meche([(0,.85,0,.34),(.05,1.25,-.02,.2),(.25,1.65,-.05,.17),(.68,1.95,-.05,.13),(.95,1.72,0,.03)]),VE,260,VE2)
    for w in np.linspace(0,2*np.pi,7)[:-1]:b.ajoute(b.meche([(.15*np.sin(w),.98,.15*np.cos(w),.14),(.75*np.sin(w+.2),1.02,.7*np.cos(w+.2),.27),(1.25*np.sin(w+.3),.62,1.15*np.cos(w+.3),.02)],1),VE,110,VE2,.5)
    b.ajoute(b.meche([(-.3,1.0,.3,.06),(-.75,1.45,.35,.055),(-1.15,1.3,.3,.05),(-1.0,1.0,.35,.045),(-.8,1.15,.4,.02)]),VE,110,VE2)
    O['tete']=b.fini()
    # corps : cape de feuilles qui s'effiloche, sans jambes
    b=Bloc((-1.5,-2.1,-1.3),(1.5,.6,1.3),.045);c=U([b.ell((0,-.1,0),(.7,.5,.58)),b.meche([(0,-.2,0,.62),(0,-.8,-.05,.72),(0,-1.3,-.1,.5)])],.15);b.ajoute(c,'#3b3160',620,'#1d1738')
    for r,(y,l,n) in enumerate(((-1.0,.95,11),(-.45,.8,10),(.1,.62,9))):
        for i in range(n):
            w=i/n*2*np.pi+r*.3;s,cc=np.sin(w),np.cos(w);b.ajoute(b.meche([(s*.5,y+.2,cc*.42,.17),(s*(.82-.06*r),y-.15,cc*.72,.2),(s*(.98-.05*r),y-l,cc*.85,.015)]),VE if (i+r)%2 else '#6fb85a',54,VE2,.5)
    b.ajoute(b.ell((0,.05,.68),(.17,.17,.1)),OR,80,OR2);O['corps']=b.fini()
    b=Bloc((-.7,-1.75,-.6),(.7,.4,.8),.04);b.ajoute(b.meche([(0,.1,0,.2),(.02,-.4,0,.15),(0,-.85,.08,.17),(0,-1.05,.1,.2)]),BR,210,BR2)
    for x in(-.24,-.08,.08,.24):b.ajoute(b.meche([(x*.7,-1.05,.1,.1),(x*1.5,-1.32,.22,.075),(x*1.3,-1.6,.34,.012)]),BR,50,BR2,.4)
    for w in np.linspace(0,2*np.pi,6)[:-1]:b.ajoute(b.meche([(.1*np.sin(w),.2,.1*np.cos(w),.14),(.32*np.sin(w),-.05,.32*np.cos(w),.16),(.4*np.sin(w),-.42,.4*np.cos(w),.015)]),VE,48,VE2,.5)
    O['bras']=b.fini();sort('courge',O)
if 'tortue' in q:
    O={};PE,PE2='#4fd0b4','#1c6a78';CA,CA2='#8d7fb8','#3a3060';CL,CL2='#ffe9c0','#d0a070'
    b=Bloc((-2.0,-1.0,-2.1),(2.0,2.2,2.1),.05);d=b.ell((0,.1,0),(1.72,1.25,1.82));t=co(d,-.28-b.Y,.06)
    # écailles : creux entre les plaques
    P=np.array([(0,0)]+[(1.05*np.sin(w),1.1*np.cos(w)) for w in np.linspace(0,2*np.pi,7)[:-1]]+[(1.75*np.sin(w+.26),1.8*np.cos(w+.26)) for w in np.linspace(0,2*np.pi,13)[:-1]]);D=np.sort(np.stack([np.hypot(b.X[:,0,:]-x,b.Z[:,0,:]-z) for x,z in P]),0);g=np.clip((.13-(D[1]-D[0]))/.13,0,1)[:,None,:]
    b.ajoute(t+.1*g,CA,2100,CA2)
    b.ajoute(co(U([b.ell((0,-.3,0),(1.86,.24,1.96))]),.0*b.X-9),CL,520,CL2);b.ajoute(b.ell((0,-.38,0),(1.5,.36,1.6)),CL2,260,'#8a5a46')
    # pointes de cristal d'ambre
    for x,z,l,r in((0,-.1,1.0,.34),(.75,.55,.72,.25),(-.75,.5,.75,.25),(.8,-.6,.7,.25),(-.8,-.65,.68,.25),(0,1.1,.55,.2),(0,-1.15,.62,.22)):
        y=.1+1.25*np.sqrt(max(0,1-(x/1.72)**2-(z/1.82)**2));n=np.array([x*.45,1,z*.45]);n/=np.linalg.norm(n);b.ajoute(b.meche([(x,y-.2,z,r),(x+n[0]*l*.45,y+n[1]*l*.45,z+n[2]*l*.45,r*.72),(x+n[0]*l,y+n[1]*l,z+n[2]*l,.01)]),'#ffd45e',70,'#ff8a2a',.5)
    O['corps']=b.fini()
    b=Bloc((-.95,-.8,-.9),(.95,1.0,1.35),.038);t=U([b.ell((0,.1,.35),(.62,.55,.66)),b.meche([(0,-.15,-.7,.4),(0,-.05,0,.42)]),b.ell((0,-.12,.78),(.46,.3,.34))],.12);b.ajoute(t,PE,900,PE2)
    b.ajoute(b.aplat(t,np.hypot(b.X/.36,(b.Y+.26)/.2)-1,.04,.4,.02),CL,160,CL2)
    b.ajoute(b.meche([(0,.02,1.02,.17),(0,-.12,1.2,.1),(0,-.3,1.2,.015)]),CL,90,CL2)
    for k in(-1,1):
        b.ajoute(b.ell((k*.4,.24,.72),(.17,.2,.15),rz=k*.1),NO,130,None,0);b.ajoute(b.ell((k*.4,.22,.78),(.125,.15,.12)),'#ffe25a',110,'#ff9a2e',0);b.ajoute(b.ell((k*.39,.21,.885),(.045,.09,.03)),NO,40,None,0)
        b.ajoute(b.meche([(k*.1,.42,.86,.08),(k*.38,.5,.8,.12),(k*.66,.42,.5,.05)]),PE2,100,'#0f3f50',.3)
        b.ajoute(b.meche([(k*.3,.5,.2,.14),(k*.42,.78,.05,.09),(k*.44,.95,-.12,.01)]),'#ffd45e',60,'#ff8a2a',.4)
    O['tete']=b.fini()
    b=Bloc((-.65,-.95,-.65),(.65,.5,.8),.04);b.ajoute(U([b.ell((0,0,0),(.46,.42,.46)),b.meche([(0,-.1,0,.4),(0,-.55,.08,.36)]),b.ell((0,-.72,.14),(.42,.2,.46))],.08),PE,420,PE2)
    for x in(-.24,0,.24):b.ajoute(b.ell((x,-.78,.52),(.1,.1,.13)),CL,40,CL2)
    O['patte']=b.fini();sort('tortue',O)
if 'corbac' in q:
    O={};PL,PL2='#4a4788','#17142e';P3='#7a6fd0';OS,OS2='#fff2d8','#c8a880';CU,CU2='#ffb52e','#c8641a'
    b=Bloc((-1.2,-1.35,-1.9),(1.2,1.5,1.2),.042);t=U([b.ell((0,0,0),(.86,1.0,.8)),b.ell((0,.62,.05),(.6,.6,.58))],.18);b.ajoute(t,PL,900,PL2)
    for y,n,l in((.35,7,.36),(.0,9,.36),(-.35,9,.34)):
        for i in range(n):
            w=(i-(n-1)/2)*.27;r=.9*np.sqrt(max(.2,1-(y/1.1)**2));b.ajoute(b.meche([(r*.9*np.sin(w),y+.1,r*.84*np.cos(w),.11),(r*1.0*np.sin(w),y-.1,r*.95*np.cos(w),.12),(r*.98*np.sin(w),y-l,r*.95*np.cos(w),.015)]),P3 if (i+int(y*20))%2 else PL,40,PL2,.5)
    for i,x in enumerate((-.42,-.2,0,.2,.42)):b.ajoute(b.meche([(x*.6,-.35,-.6,.2),(x*1.3,-.6,-1.15,.2),(x*1.9,-.85,-1.75+abs(x)*.5,.02)]),PL if i%2 else P3,80,PL2,.4)
    # fraise claire : le cou se lit de loin
    for i in range(13):
        w=i/13*2*np.pi;b.ajoute(b.meche([(.42*np.sin(w),.98,.05+.4*np.cos(w),.13),(.72*np.sin(w),.86,.05+.68*np.cos(w),.14),(.95*np.sin(w),.56,.05+.9*np.cos(w),.015)]),OS,50,OS2,.5)
    O['corps']=b.fini()
    b=Bloc((-1.15,-.75,-.95),(1.15,1.95,1.95),.04);t=b.ell((0,.15,0),(.62,.6,.6));b.ajoute(t,PL,520,PL2)
    m=U([b.ell((0,.12,.3),(.5,.46,.38)),b.meche([(0,.05,.5,.3),(0,-.02,.95,.2),(0,-.2,1.45,.1),(0,-.42,1.75,.012)])],.08);b.ajoute(m,OS,700,OS2)
    b.ajoute(b.meche([(0,-.2,.5,.17),(0,-.3,.85,.11),(0,-.46,1.2,.012)]),CU,120,CU2)
    for k in(-1,1):
        b.ajoute(b.ell((k*.27,.2,.56),(.2,.22,.16),rz=k*.35),NO,150,None,0);b.ajoute(b.ell((k*.27,.19,.645),(.1,.11,.085)),'#ff5a78',80,'#c01848',0);b.ajoute(b.ell((k*.24,.23,.725),(.03,.03,.02)),'#ffffff',20,None,0)
    # haut-de-forme cabossé
    R=Bloc.ell;h=co(np.hypot(b.X+.05,b.Z+.1)-(.44+.06*(b.Y-.7)),np.abs(b.Y-1.15)-.52,.05);b.ajoute(h,'#3a2a5e',300,'#1b1230');b.ajoute(co(np.hypot(b.X+.03,b.Z+.08)-.82,np.abs(b.Y-.66-.1*b.X**2)-.05,.04),'#3a2a5e',300,'#1b1230')
    b.ajoute(co(np.hypot(b.X+.05,b.Z+.1)-.5,np.abs(b.Y-.84)-.1,.02),OR,200,OR2);b.ajoute(b.meche([(.4,.85,.1,.08),(.75,1.35,.0,.13),(.85,1.85,-.2,.01)],1),'#ff5a78',70,'#a01848',.4)
    O['tete']=b.fini()
    # aile tendue vers +x
    b=Bloc((-.2,-1.5,-.55),(2.9,.65,.5),.045);b.ajoute(b.meche([(0,0,0,.26),(.8,.2,0,.24),(1.6,.12,0,.18),(2.2,-.05,0,.08)]),PL,260,PL2)
    for i in range(8):
        u=i/7;x=.25+1.85*u;b.ajoute(b.meche([(x*.95,.08,-.02*i,.16),(x+.12+.2*u,-.4,-.02*i,.18),(x+.2+.45*u,-1.35+.55*u,-.02*i,.015)],1.6),P3 if i%2 else PL,70,PL2,.5)
    for i in range(5):x=.2+.4*i;b.ajoute(b.meche([(x,.12,.14,.13),(x+.12,-.15,.17,.13),(x+.18,-.5,.15,.012)],1.3),PL,40,PL2,.5)
    O['aile']=b.fini()
    b=Bloc((-.4,-1.0,-.45),(.4,.3,.6),.034);b.ajoute(b.meche([(0,.1,0,.15),(0,-.35,-.04,.075),(0,-.78,0,.075)]),CU,110,CU2)
    for x,z in((-.24,.4),(0,.5),(.24,.4),(0,-.34)):b.ajoute(b.meche([(0,-.8,0,.08),(x*.7,-.84,z*.65,.07),(x,-.92,z,.012)]),CU,40,CU2)
    O['patte']=b.fini();sort('corbac',O)
if 'ruche' in q:
    b=Bloc((-1.35,-.05,-1.35),(1.35,2.75,1.4),.045);L=[]
    for i,(y,r) in enumerate(((.28,1.0),(.68,1.12),(1.08,1.06),(1.48,.9),(1.86,.68),(2.2,.42))):b.ajoute(np.hypot(np.hypot(b.X,b.Z)-r*.62,(b.Y-y)*1.25)-r*.38-.06*(r<.5),'#ffc94e' if i%2 else '#f0a632',420,'#c86f1e',.9)
    b.ajoute(b.ell((0,1.2,0),(.9,1.15,.9)),'#c86f1e',200,None)
    b.ajoute(b.ell((0,.62,.98),(.36,.34,.2)),'#8a4a1e',130,'#5a2a16');b.ajoute(b.ell((0,.62,1.09),(.25,.24,.14)),NO,90,None,0)
    for x,z,y,l in((.55,.85,1.45,.55),(-.7,.7,1.1,.6),(.98,-.1,1.15,.7),(-.9,-.4,1.5,.5),(-.15,1.0,1.85,.5)):
        f=.84 if y>1.3 else .97;x*=f;z*=f;b.ajoute(b.meche([(x*.8,y+.2,z*.8,.12),(x,y-.05,z,.11),(x*1.04,y-l,z*1.04,.1)]),'#fff0a0',60,'#ffc23a',.2)
    b.ajoute(b.meche([(0,2.3,0,.22),(.05,2.55,0,.12),(.18,2.7,.05,.02)]),'#ffc94e',50,'#f0a632');sort('ruche',{'ruche':b.fini()})
