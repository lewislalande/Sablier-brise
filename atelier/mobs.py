# Les monstres : mêmes outils que les esprits. Chaque morceau tourne autour de son pivot, et l'on enregistre les poses de marche (N) et d'attaque (A).
import sys;sys.path.insert(0,'/home/claude/outils')
from sculpt import *
Bloc.brut=True
pi=np.pi;sn=lambda p,d=0:0 if p is None else np.sin(2*pi*(p+d))
def U(L,k=.03):
    t=None
    for q in L:t=q if t is None else sm(t,q,k)
    return t
def B(lo,hi,h=.022):return Bloc(lo,hi,h)
def rot(rx,ry,rz):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]);return Y@X@Z
def miroir(m):V,C,F=m;return V*[-1,1,1],C,F[:,::-1]
b64=lambda a:base64.b64encode(a.tobytes()).decode()
TOUT={}
def ecrit(n,h,parts,N=8,A=6):
    P=[];C=[];F=[];k=0
    for m,_,_ in parts:C.append(m[1]);F.append(m[2]+k);k+=len(m[0])
    for f in range(N+A):
        p=f/N if f<N else None;a=(f-N)/(A-1) if f>=N else None;L=[]
        for (V,_,_),pv,fn in parts:
            r=fn(p,a) if fn else {};S=np.array(r.get('s',(1,1,1)));L.append((V*S)@rot(*r.get('r',(0,0,0))).T+np.array(pv)+np.array(r.get('t',(0,0,0))))
        P.append(np.vstack(L))
    C=np.vstack(C);F=np.vstack(F);M=max(np.abs(q).max() for q in P)/h;assert M*8000<32767
    o={'nm':N,'na':A,'n':len(C),'t':len(F),'col':b64(np.round(np.clip(C,0,1)*255).astype('u1')),'idx':b64(F.astype('<u2')),'frames':[b64(np.round(q/h*8000).astype('<i2')) for q in P]}
    json.dump(o,open(f'/home/claude/survivor/modeles/{n}.json','w'),separators=(',',':'));print(n,len(F),'tris',sum(map(len,o['frames']))//1000,'ko',flush=True)
def yeux(b,x,y,z,r,c='#ffe14a',n='#1c1018',fache=.35):
    for k in(-1,1):
        o=b.ell((k*x,y,z),(r,r*1.15,r*.7));b.ajoute(coupe(o,b.plan((k*x,y+r*.35,z),(-k*fache,1,.1))),c,130,None,.2);b.ajoute(b.ell((k*x*.93,y-r*.1,z+r*.52),(r*.38,r*.6,r*.35)),n,70,None,0)
coupe=lambda a,p,k=.01:sx(a,p,k)
NO='#241726'
att=lambda a,c=.45:0 if a is None else (-(a/c) if a<c else -1+2.4*min(1,(a-c)/.25)) # élan puis coup

def bourdon():
    b=B((-.4,.0,-.62),(.4,.8,.5));c=U([b.ell((0,.42,-.12),(.27,.26,.36)),b.ell((0,.43,.25),(.21,.21,.2))],.05);b.ajoute(c,'#ffbf3a',420,'#e08a1e')
    for z,w in((-.02,.055),(-.2,.05),(-.36,.045)):b.ajoute(coupe(c-.014,np.abs(b.Z-z)-w),'#4a2a63',170,'#2e1942')
    b.ajoute(b.meche([(0,.4,-.42,.07),(0,.36,-.52,.04),(0,.33,-.61,.004)]),'#3a2144',60);yeux(b,.115,.47,.4,.09,'#ff5a7a')
    for k in(-1,1):b.ajoute(b.meche([(k*.07,.6,.32,.022),(k*.13,.72,.4,.018),(k*.17,.72,.47,.03)]),'#3a2144',70)
    m=b.fini();w=B((-.04,-.06,-.3),(.6,.06,.22));w.ajoute(U([w.ell((.27,0,-.02),(.27,.022,.14)),w.ell((.2,0,-.17),(.17,.022,.1))],.02),'#efe2ff',150,None,0);w=w.fini()
    f=lambda k:lambda p,a:{'r':(0,0,k*(.35+.75*np.sin(2*pi*(3*p if p is not None else 3*a))))}
    ecrit('bourdon',.8,[(m,(0,0,0),lambda p,a:{'r':(.12*sn(p) if a is None else -.5*att(a),0,0)}),(w,(.08,.63,.0),f(1)),(miroir(w),(-.08,.63,.0),f(-1))])
def fleur():
    b=B((-.34,.3,-.3),(.34,1.05,.3));b.ajoute(U([b.meche([(0,.36,0,.16),(0,.6,0,.13),(0,.95,.02,.085)]),b.ell((0,.42,0),(.2,.13,.18))],.05),'#5fae62',300,'#2f6b4a');corps=b.fini()
    h=B((-.62,-.5,-.35),(.62,.62,.6))
    for i in range(7):
        q=i/7*2*pi+.2;h.ajoute(h.meche([(0,.05,.0,.1),(.3*np.cos(q),.05+.3*np.sin(q),.02,.13),(.55*np.cos(q),.05+.5*np.sin(q),-.09,.02)],2.2),'#a77bff',150,'#6a3fc4')
    t=h.ell((0,.05,.08),(.31,.3,.29));g=h.ell((0,-.02,.36),(.24,.15,.2));h.ajoute(sx(t,-g,.02),'#7d4fe0',420,'#50309c');h.ajoute(coupe(h.ell((0,-.02,.2),(.22,.14,.1)),h.Z-.24),'#3a1030',90)
    for i in range(6):
        x=-.17+.068*i;h.ajoute(h.meche([(x,.09-.03*abs(i-2.5)/2.5,.3,.032),(x,.0,.36,.004)]),'#fff4da',34,None,0)
        if i<5:h.ajoute(h.meche([(x+.034,-.13+.02*abs(i-2)/2,.29,.03),(x+.034,-.05,.35,.004)]),'#fff4da',34,None,0)
    yeux(h,.13,.2,.3,.075);tete=h.fini()
    l=B((-.14,-.38,-.14),(.18,.06,.24));l.ajoute(U([l.meche([(0,0,0,.075),(.02,-.2,.0,.06),(.02,-.32,.02,.07)]),l.meche([(.02,-.33,.0,.07),(.03,-.33,.16,.05),(.04,-.33,.23,.01)])],.03),'#3f8a55',120,'#24553c');l=l.fini()
    r=B((-.06,-.2,-.16),(.62,.26,.16));r.ajoute(r.meche([(0,0,0,.05),(.2,.1,0,.05),(.4,.08,.02,.11),(.6,-.06,.04,.01)],2),'#6fc06a',140,'#3a7d50');r=r.fini()
    pas=lambda d:lambda p,a:{'r':(.7*sn(p,d) if a is None else 0,0,0)};bras=lambda k:lambda p,a:{'r':(0,k*(.3*sn(p) if a is None else -.9*att(a)),k*(.2*sn(p,.2)+.1 if a is None else .3))}
    ecrit('fleur',1.75,[(corps,(0,0,0),lambda p,a:{'t':(0,.03*abs(sn(p)),0)} if a is None else {}),(tete,(0,1.12,.05),lambda p,a:{'r':(.08*sn(p,.1),0,.1*sn(p))} if a is None else {'r':(.75*att(a),0,0),'t':(0,0,.22*max(0,att(a)))}),(l,(.11,.38,0),pas(0)),(miroir(l),(-.11,.38,0),pas(.5)),(r,(.09,.66,0),bras(1)),(miroir(r),(-.09,.66,0),bras(-1))])
def scarabe():
    b=B((-.62,.14,-.8),(.62,1.15,1.05),.026);d=b.ell((0,.52,-.2),(.52,.46,.56));d=coupe(d,-(b.Y-.33),.05);d=sx(d,-(np.maximum(np.abs(b.X)-.012,.55-b.Y)),.015);b.ajoute(d,'#5a78e0',520,'#2c3a92')
    b.ajoute(b.ell((0,.36,-.16),(.44,.18,.5)),'#33254f',200);t=U([b.ell((0,.48,.42),(.3,.24,.22)),b.ell((0,.42,.6),(.2,.17,.17))],.05);b.ajoute(t,'#46508f',240,'#2a2c5c')
    b.ajoute(U([b.meche([(0,.55,.62,.1),(0,.72,.86,.075),(0,.95,.95,.05),(0,1.12,.88,.01)]),b.meche([(0,.8,.9,.05),(.1,.92,1.0,.01)]),b.meche([(0,.8,.9,.05),(-.1,.92,1.0,.01)])],.02),'#ffcf7a',190,'#b9772c')
    for x,z in((.25,-.05),(.3,-.38),(.12,-.58)):
        for k in(-1,1):b.ajoute(b.aplat(d,np.sqrt((b.X-k*x)**2+(b.Z-z)**2)-.075,.014,-9),'#a9c4ff',50,None,0)
    yeux(b,.14,.5,.72,.065);m=b.fini()
    p3=B((0,-.4,-.62),(.42,.08,.66),.024);p3.ajoute(np.minimum.reduce([p3.meche([(.02,0,z,.06),(.24,.02,z*1.15,.05),(.34,-.3,z*1.3,.035)]) for z in(-.42,0,.42)]),'#2a2244',260);p3=p3.fini()
    f=lambda k,d:lambda p,a:{'r':(0,k*.28*sn(p,d) if a is None else 0,0),'t':(0,.03*max(0,sn(p,d+.25)) if a is None else 0,0)}
    ecrit('scarabe',1.15,[(m,(0,0,0),lambda p,a:{'t':(0,.03*sn(2*p),0)} if a is None else {'r':(-.4*att(a),0,0),'t':(0,.08,.2*max(0,att(a)))}),(p3,(.24,.38,0),f(1,0)),(miroir(p3),(-.24,.38,0),f(-1,.5))])
def papillon():
    b=B((-.3,.5,-.3),(.3,1.75,.4));b.ajoute(U([b.ell((0,1.0,-.02),(.15,.32,.15)),b.ell((0,.72,-.04),(.11,.2,.11))],.05),'#cbb6ee',260,'#7f68b8');b.ajoute(U([b.ell((0,1.22,.02),(.2,.11,.17)),b.ell((.1,1.16,.06),(.11,.09,.1)),b.ell((-.1,1.16,.06),(.11,.09,.1))],.02),'#fff2dd',160,'#dcc6e6');b.ajoute(b.ell((0,1.42,.05),(.18,.17,.16)),'#a98fdc',170,'#7f68b8')
    for k in(-1,1):b.ajoute(U([b.meche([(k*.06,1.54,.08,.025),(k*.14,1.66,.12,.02),(k*.24,1.7,.18,.012)])]+[b.meche([(k*(.1+.04*i),1.61+.02*i,.1+.02*i,.015),(k*(.13+.05*i),1.7+.015*i,.16+.02*i,.004)]) for i in(0,1,2)],.005),'#fff2dd',90,None,0)
    yeux(b,.085,1.43,.17,.07,'#8dffe0');m=b.fini()
    w=B((-.04,-.75,-.13),(1.05,.72,.13));w.ajoute(U([w.meche([(0,.05,0,.07),(.35,.3,0,.26),(.72,.42,0,.24),(.98,.62,0,.02)],3),w.meche([(0,-.05,0,.06),(.3,-.28,0,.21),(.5,-.5,0,.15),(.48,-.72,0,.02)],3)],.04),'#8f6bdf',260,'#503192')
    for x,y,r,c in((.6,.36,.17,'#ffd98a'),(.6,.36,.085,'#3a1c5e'),(.34,-.32,.1,'#ffd98a')):w.ajoute(coupe(np.sqrt((w.X-x)**2+(w.Y-y)**2)-r,np.abs(w.Z)-(.098 if r>.09 else .11),.004),c,90,None,0)
    w=w.fini();f=lambda k:lambda p,a:{'r':(0,k*(-.25-.65*sn(p) if a is None else -1.0+1.3*a),0)}
    ecrit('papillon',1.75,[(m,(0,0,0),lambda p,a:{'t':(0,.06*sn(p,.3),0)} if a is None else {'r':(.3*att(a),0,0)}),(w,(.07,1.1,-.08),f(1)),(miroir(w),(-.07,1.1,-.08),f(-1))])
def grenouille():
    b=B((-.42,.02,-.42),(.42,.8,.46));t=U([b.ell((0,.3,-.04),(.31,.24,.33)),b.ell((0,.4,.16),(.29,.17,.22))],.06);b.ajoute(t,'#46b88a',420,'#1f6f68');b.ajoute(b.aplat(t,np.maximum(np.abs(b.X)-.24,b.Y-.3),.012,.02),'#d8f2b0',150,'#a8d08a')
    b.ajoute(b.aplat(t,np.abs(b.Y-.36+.25*b.X**2)-.012,.013,.12,.003),NO,90,None,0)
    for x,z in((.13,-.16),(-.1,-.25),(-.02,-.02)):b.ajoute(b.ell((x,.5,z),(.055,.045,.055)),'#ffb14a',44)
    for k in(-1,1):b.ajoute(b.ell((k*.16,.57,.18),(.12,.12,.12)),'#46b88a',100,'#2b8a72')
    yeux(b,.165,.6,.26,.09,'#fff07a',fache=.2);m=b.fini()
    c=B((-.05,-.3,-.36),(.32,.14,.4));c.ajoute(U([c.ell((.1,-.05,-.04),(.12,.14,.2)),c.meche([(.12,-.14,-.14,.06),(.2,-.22,.06,.05),(.22,-.24,.3,.05)]),c.meche([(.22,-.24,.2,.04),(.3,-.25,.36,.03)])],.03),'#349a7a',170,'#1a5a58');c=c.fini()
    d=B((-.1,-.32,-.1),(.14,.05,.24));d.ajoute(U([d.meche([(0,0,0,.06),(.04,-.2,.04,.045),(.04,-.25,.18,.045)])],.02),'#349a7a',90,'#1a5a58');d=d.fini()
    # le cycle entier est un bond : tassée, élan, vol, réception
    def corps(p,a):
        if a is not None:return{'r':(-.5*att(a),0,0),'t':(0,.06,.18*max(0,att(a)))}
        q=np.clip((p-.25)/.55,0,1);v=np.sin(pi*q);return{'s':(1+.12*(1-v)-.1*v,1-.22*(1-v)+.16*v,1+.12*v),'r':(-.45*np.sin(2*pi*q)*v,0,0)}
    jb=lambda p,a:{'r':(0 if a is not None else 1.5*np.sin(pi*np.clip((p-.25)/.55,0,1)),0,0)}
    ecrit('grenouille',.8,[(m,(0,0,0),corps),(c,(.2,.27,-.14),jb),(miroir(c),(-.2,.27,-.14),jb),(d,(.18,.27,.2),None),(miroir(d),(-.18,.27,.2),None)])
def bolet():
    b=B((-.72,.14,-.72),(.72,1.55,.72),.028);b.ajoute(b.meche([(0,.3,0,.24),(0,.55,0,.25),(0,.85,0,.19)]),'#f2e2c2',330,'#b79a86');ch=coupe(b.ell((0,.86,0),(.66,.58,.66)),-(b.Y-.84),.06);b.ajoute(ch,'#38a8c8',560,'#1d5a96');b.ajoute(coupe(b.ell((0,.88,0),(.58,.12,.58)),b.Y-.86,.02),'#ffd0a8',150,'#d08a78')
    for q,y,r in((.3,1.12,.11),(1.7,1.2,.1),(2.9,1.05,.12),(4.1,1.22,.1),(5.2,1.08,.12),(0,1.44,.12)):
        R=.0 if y>1.4 else .66*np.sqrt(max(0,1-((y-.86)/.58)**2));b.ajoute(b.ell((R*np.sin(q),y,R*np.cos(q)),(r,r*.8,r)),'#fff4d0',60,None,.3)
    yeux(b,.1,.62,.2,.08,'#ffe14a');b.ajoute(b.ell((0,.44,.23),(.09,.05,.05)),NO,50);m=b.fini()
    l=B((-.14,-.26,-.14),(.14,.06,.2));l.ajoute(U([l.meche([(0,0,0,.09),(0,-.17,.0,.085)]),l.ell((0,-.19,.05),(.1,.06,.14))],.03),'#c9ab92',100,'#8a6a62');l=l.fini();f=lambda d:lambda p,a:{'r':(.8*sn(p,d) if a is None else 0,0,0)}
    ecrit('bolet',1.5,[(m,(0,0,0),lambda p,a:{'r':(0,0,.13*sn(p)),'t':(0,.05*abs(sn(p)),0)} if a is None else {'s':(1+.12*max(0,att(a)),1-.15*max(0,att(a)),1+.12*max(0,att(a))),'r':(.5*att(a),0,0)}),(l,(.13,.26,0),f(0)),(miroir(l),(-.13,.26,0),f(.5))])
def vase():
    b=B((-.72,0,-.6),(.72,2.1,.62),.032);t=U([b.ell((0,.45,0),(.55,.46,.47)),b.ell((0,1.05,.0),(.5,.46,.4)),b.ell((0,1.55,.08),(.3,.28,.27))]+[b.meche([(x,.2,z,.16),(x*1.35,.05,z*1.35,.09)]) for x,z in((.4,.2),(-.4,.15),(.2,-.35),(-.2,-.33),(0,.4))],.12);b.ajoute(t,'#7a6a4c',700,'#40382f')
    b.ajoute(U([b.ell((.26,1.42,-.05),(.2,.13,.2)),b.ell((-.3,1.33,.02),(.2,.12,.2)),b.ell((0,1.2,-.32),(.25,.2,.12))],.04),'#5fae5a',200,'#2f6b46')
    b.ajoute(sx(coupe(b.ell((0,1.85,.04),(.42,.05,.4)),-9+0*b.X),-(np.maximum(np.abs(np.arctan2(b.X-.0,b.Z-.04)-.8)-.25,.05-np.hypot(b.X,b.Z-.04))),.01),'#4cc48a',170,'#2c8a66');b.ajoute(U([b.meche([(.1+.1*np.cos(i*1.05),1.92,.05+.1*np.sin(i*1.05),.03),(.1+.17*np.cos(i*1.05),2.04,.05+.17*np.sin(i*1.05),.01)]) for i in range(6)],.02),'#ffd1ec',120,'#ff9ac8',0)
    for k in(-1,1):b.ajoute(b.ell((k*.12,1.58,.31),(.065,.075,.05)),'#b8ff6a',60,None,0)
    b.ajoute(b.ell((0,1.38,.33),(.15,.055,.07)),'#241c1a',60);m=b.fini()
    r=B((-.16,-.95,-.2),(.4,.2,.32),.032);r.ajoute(U([r.meche([(0,0,0,.19),(.14,-.35,.03,.15),(.14,-.65,.1,.2)]),r.ell((.14,-.72,.12),(.2,.17,.19))],.06),'#6b5d45',230,'#38312a');r=r.fini()
    f=lambda k:lambda p,a:{'r':(.5*k*sn(p) if a is None else -1.7*(-att(a) if att(a)<0 else 1-att(a)),0,k*.12)}
    ecrit('vase',2.1,[(m,(0,0,0),lambda p,a:{'r':(0,.1*sn(p),.06*sn(p)),'s':(1+.03*sn(2*p),1-.03*sn(2*p),1)} if a is None else {'r':(.35*att(a),0,0)}),(r,(.46,1.25,.02),f(1)),(miroir(r),(-.46,1.25,.02),f(-1))])
def follet():
    b=B((-.45,.3,-.45),(.45,1.75,.45),.026);b.ajoute(U([b.ell((0,.85,0),(.33,.36,.32))]+[b.meche(m) for m in([(0,1.0,0,.25),(.04,1.3,-.03,.15),(-.04,1.52,-.05,.08),(.05,1.72,-.08,.005)],[(.18,.95,0,.14),(.3,1.2,-.02,.07),(.28,1.4,-.04,.005)],[(-.18,.95,0,.14),(-.32,1.15,-.02,.07),(-.33,1.33,-.04,.005)],[(0,.7,-.05,.16),(.05,.48,-.12,.08),(-.02,.33,-.2,.005)])],.04),'#9dfff0',560,'#2f9fd8',.4)
    mk=sx(b.ell((0,.86,.2),(.25,.26,.17)),-(b.Z-.14),.02);tr=np.minimum(b.ell((.1,.9,.34),(.07,.085,.1)),b.ell((-.1,.9,.34),(.07,.085,.1)));b.ajoute(sx(mk,-np.minimum(tr,b.ell((0,.72,.36),(.05,.03,.09))),.01),'#2c3f63',330,'#1c2744')
    for k in(-1,1):b.ajoute(b.ell((k*.1,.9,.3),(.05,.06,.04)),'#fff3a0',50,None,0)
    m=b.fini();l=B((-.12,-.42,-.12),(.12,.05,.12));l.ajoute(U([l.meche([(0,0,0,.018),(0,-.16,0,.018)]),l.ell((0,-.19,0),(.08,.03,.08)),l.ell((0,-.37,0),(.08,.03,.08))]+[l.meche([(.065*x,-.19,.065*z,.014),(.065*x,-.37,.065*z,.014)]) for x,z in((1,1),(1,-1),(-1,1),(-1,-1))],.004),'#5b4a3a',150);l.ajoute(l.ell((0,-.28,0),(.055,.075,.055)),'#ffd34a',50,None,0);l=l.fini()
    ecrit('follet',1.7,[(m,(0,0,0),lambda p,a:{'t':(0,.07*sn(p),0),'r':(.08*sn(p,.2),0,.08*sn(p,.4)),'s':(1,1+.06*sn(2*p),1)} if a is None else {'r':(.4*att(a),0,0),'s':(1+.15*max(0,att(a)),)*3}),(l,(.36,.9,.2),lambda p,a:{'t':(0,.07*sn(p),0),'r':(.35*sn(p,.3) if a is None else -1.4*max(0,-att(a)),0,.2*sn(p))})])
def corbeau():
    b=B((-.3,.1,-.7),(.3,.8,.55));b.ajoute(U([b.ell((0,.42,-.02),(.18,.18,.3)),b.ell((0,.57,.25),(.15,.15,.15)),b.meche([(0,.42,-.25,.12),(0,.4,-.5,.08),(0,.42,-.68,.02)],.6)],.04),'#4a4a78',330,'#24223f')
    b.ajoute(U([b.meche([(0,.66,.18,.05),(0,.76,.08,.03),(0,.79,-.02,.004)]),b.meche([(.05,.64,.15,.04),(.08,.71,.05,.004)])],.01),'#4a4a78',50);b.ajoute(b.meche([(0,.56,.36,.06),(0,.53,.45,.035),(0,.48,.53,.004)]),'#ffad3a',60,'#d8741e');b.ajoute(coupe(b.ell((0,.47,.17),(.17,.07,.16)),-9+0*b.X),'#c9a35a',90,'#8a6a34');yeux(b,.085,.6,.34,.055);m=b.fini()
    w=B((-.05,-.12,-.42),(.85,.14,.26));w.ajoute(U([w.meche([(0,0,0,.08),(.3,.05,.04,.085),(.55,.04,-.03,.06)],.6)]+[w.meche([(.2+.13*i,.03,-.0,.06),(.3+.17*i,.0,-.2-.03*(3-i),.045),(.34+.16*i,-.02,-.4+.03*i,.006)],.6) for i in range(4)],.015),'#3a3a64',260,'#201e38');w=w.fini();f=lambda k:lambda p,a:{'r':(0,0,k*(.15+.8*sn(p) if a is None else .9-.5*a))}
    ecrit('corbeau',.8,[(m,(0,0,0),lambda p,a:{'t':(0,-.05*sn(p),0)} if a is None else {'r':(.5*max(0,att(a)),0,0)}),(w,(.1,.48,.02),f(1)),(miroir(w),(-.1,.48,.02),f(-1))])
def epouvantail():
    b=B((-.5,.55,-.35),(.5,2.35,.4),.028);b.ajoute(U([b.ell((0,1.05,0),(.27,.36,.2)),b.ell((0,1.3,0),(.33,.17,.19)),b.meche([(-.15,.85,0,.16),(-.2,.6,.02,.05)]),b.meche([(.15,.85,0,.16),(.2,.62,.02,.05)]),b.meche([(0,.85,.05,.16),(.02,.58,.08,.04)])],.05),'#6d7a4a',420,'#3c4a33');b.ajoute(U([b.meche([(q*.12,1.45,.1,.05),(q*.2,1.33,.2,.03),(q*.3,1.22,.22,.004)]) for q in(-1.6,-.8,0,.8,1.6)],.02),'#f2c65a',150,'#c08a2c')
    b.ajoute(b.ell((0,1.7,.03),(.24,.26,.23)),'#e6cfa0',260,'#b08a5c')
    ha=np.minimum(sm(b.ell((0,1.86,.0),(.46,.045,.42)),b.meche([(0,1.86,0,.24),(.02,2.08,-.03,.15),(.09,2.26,-.09,.06),(.18,2.3,-.13,.01)]),.05),9);b.ajoute(ha,'#8a4f2c',360,'#4f2a1c');b.ajoute(coupe(np.hypot(b.X,b.Z)-.25,np.abs(b.Y-1.93)-.035,.01),'#d8a03a',70)
    for k in(-1,1):b.ajoute(coupe(b.ell((k*.095,1.72,.23),(.07,.08,.05)),b.plan((k*.095,1.75,.2),(-k*.4,1,0))),'#ffb02e',50,None,0)
    b.ajoute(U([b.meche([(-.13,1.6,.22,.014),(-.06,1.555,.25,.014),(0,1.6,.26,.014),(.06,1.555,.25,.014),(.13,1.6,.22,.014)])],.001),NO,90,None,0);m=b.fini()
    pi_=B((-.12,0,-.12),(.12,.8,.12),.03);pi_.ajoute(pi_.meche([(0,.03,0,.05),(0,.75,0,.055)]),'#7a5233',70,'#4f3220');pi_=pi_.fini()
    r=B((-.1,-.6,-.25),(.95,.35,.45),.028);r.ajoute(U([r.meche([(0,0,0,.1),(.28,-.02,0,.1),(.46,-.03,0,.12)])],.02),'#5f6b40',110,'#3c4a33');r.ajoute(U([r.meche([(.46,-.03,0,.07),(.6,.0+.06*i,.03*i,.02),(.66,.02+.1*i,.05*i,.004)]) for i in(-1,0,1)],.02),'#f2c65a',90);g=r;r=r.fini()
    fa=B((-.1,-.95,-.12),(.12,1.0,.85),.028);fa.ajoute(fa.meche([(0,-.9,0,.028),(.02,0,.02,.028),(0,.9,0,.028)]),'#6b4329',110);fa.ajoute(fa.meche([(0,.88,0,.05),(0,.95,.25,.07),(0,.85,.55,.055),(0,.62,.78,.006)],1,6) if 0 else coupe(fa.meche([(0,.88,0,.06),(0,.95,.25,.08),(0,.85,.55,.06),(0,.62,.78,.006)]),np.abs(fa.X)-.018),'#dfe6ee',130,'#9aa6b8',.2);fa=fa.fini()
    def bd(p,a):return{'r':(0,(.12*sn(p) if a is None else 1.1*att(a)*-1),.0)}
    def fx(p,a):
        r=bd(p,a)['r'][1];return{'r':(.35,r+.1,0),'t':(.55*np.cos(r)-.55,0,-.55*np.sin(r))}
    ecrit('epouvantail',2.3,[(m,(0,0,0),lambda p,a:{'r':(.06*sn(2*p),0,.14*sn(p)),'t':(0,.12*abs(sn(p)),0)} if a is None else {'r':(.2*att(a),-.5*att(a),0),'t':(0,.05,0)}),(pi_,(0,0,0),lambda p,a:{'t':(0,.12*abs(sn(p)),0),'r':(0,0,.14*sn(p))} if a is None else {}),(r,(.25,1.3,0),bd),(miroir(r),(-.25,1.3,0),lambda p,a:{'r':(0,.12*sn(p,.5),.1)}),(fa,(.8,1.25,.08),fx)])
def lutin():
    b=B((-.55,.2,-.75),(.55,1.35,.45),.026);b.ajoute(U([b.ell((0,.5,0),(.21,.24,.18)),b.ell((0,.85,.08),(.25,.22,.22)),b.meche([(0,.82,.28,.06),(0,.78,.4,.045)])],.05),'#ffd34a',420,'#d88a1e')
    for k in(-1,1):b.ajoute(b.meche([(k*.2,.88,.05,.09),(k*.36,.98,.0,.07),(k*.52,1.12,-.05,.006)],1.8),'#ffc23a',90,'#d88a1e')
    b.ajoute(U([b.meche([(0,.98,.04,.2),(0,1.14,-.04,.12),(.05,1.28,-.14,.06),(.08,1.26,-.26,.01)])],.02),'#8a4fd0',160,'#4f2a8a');b.ajoute(U([b.ell((0,.62,-.42),(.33,.36,.3)),b.meche([(0,.9,-.3,.12),(0,1.0,-.2,.07)])],.04),'#a8743c',330,'#6a4322')
    for x,y,z in((.1,.98,-.36),(-.1,.96,-.4),(.02,1.02,-.44)):b.ajoute(b.ell((x,y,z),(.09,.05,.09)),'#fff07a',40,None,0)
    yeux(b,.1,.9,.26,.07,'#ffffff',fache=.0);m=b.fini()
    l=B((-.1,-.32,-.1),(.1,.05,.2));l.ajoute(U([l.meche([(0,0,0,.065),(0,-.22,0,.05)]),l.ell((0,-.27,.05),(.06,.045,.12))],.02),'#6a3fa8',80);l=l.fini();f=lambda d:lambda p,a:{'r':(1.1*sn(p or 0,d),0,0)}
    ecrit('lutin',1.3,[(m,(0,0,0),lambda p,a:{'t':(0,.06*abs(sn(p or 0)),0),'r':(.2,0,.08*sn(p or 0))}),(l,(.1,.33,0),f(0)),(miroir(l),(-.1,.33,0),f(.5))])
if __name__=="__main__":
  for f in sys.argv[1:] or['bourdon','fleur','scarabe','papillon','grenouille','bolet','vase','follet','corbeau','epouvantail','lutin']:globals()[f]()
