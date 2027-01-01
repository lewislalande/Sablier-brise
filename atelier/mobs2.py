# Les monstres de la montagne et Vieux-Givre
import sys;sys.path.insert(0,'/home/claude/outils')
import mobs;from mobs import *
def manchot():
    b=B((-.36,.06,-.36),(.36,1.08,.44));t=U([b.ell((0,.4,0),(.29,.34,.26)),b.ell((0,.76,.02),(.22,.21,.2))],.07);b.ajoute(t,'#3f5fb0',420,'#22305f')
    b.ajoute(b.aplat(t,np.minimum(np.hypot(b.X/.2,(b.Y-.38)/.28)-1,np.minimum(np.hypot((b.X-.085)/.1,(b.Y-.77)/.12),np.hypot((b.X+.085)/.1,(b.Y-.77)/.12))-1)*.2,.016,.04),'#f4f8ff',260,'#b9cfe8')
    b.ajoute(b.meche([(0,.72,.18,.075),(0,.69,.31,.045),(0,.64,.4,.006)]),'#ffb43a',80,'#e0701e')
    b.ajoute(U([b.meche([(k*.05,.95,-.02,.05),(k*.12,1.03,-.07,.03),(k*.2,1.05,-.14,.004)]) for k in(-1,0,1)],.02),'#3f5fb0',80,'#22305f')
    b.ajoute(coupe(np.hypot(b.X,b.Z)-.245,np.abs(b.Y-.595)-.045,.01),'#ff5f7a',140,'#b02a50');b.ajoute(b.meche([(.16,.58,.17,.05),(.2,.42,.24,.05),(.2,.32,.26,.03)]),'#ff5f7a',60,'#b02a50')
    yeux(b,.085,.79,.17,.065,'#ffe14a');m=b.fini()
    w=B((-.06,-.42,-.16),(.24,.08,.16));w.ajoute(w.meche([(0,0,0,.07),(.1,-.18,0,.08),(.15,-.38,0,.02)],1.6),'#35509a',110,'#1e2b58');w=w.fini()
    l=B((-.1,-.12,-.08),(.1,.05,.24));l.ajoute(U([l.ell((0,-.05,.08),(.075,.04,.13))],.01),'#ffb43a',60,'#e0701e');l=l.fini()
    pl=lambda a:.3*min(0,att(a))+1.1*max(0,att(a))
    corps=lambda p,a:{'r':(0,0,.2*sn(p)),'t':(0,.06*abs(sn(p)),0)} if a is None else {'r':(pl(a),0,0),'t':(0,-.04,.15*max(0,att(a)))}
    f=lambda k:lambda p,a:{'r':(0,0,k*(.35+.3*sn(p,.2)))} if a is None else {'r':(pl(a),0,k*1.3),'t':(0,.58*np.cos(pl(a))-.62,.58*np.sin(pl(a))+.15*max(0,att(a)))};pas=lambda d:lambda p,a:{'t':(0,.07*max(0,sn(p,d)),.09*sn(p,d+.25)) if a is None else (0,0,-.1)}
    ecrit('manchot',1.05,[(m,(0,0,0),corps),(w,(.24,.58,0),f(1)),(miroir(w),(-.24,.58,0),f(-1)),(l,(.12,.1,0),pas(0)),(miroir(l),(-.12,.1,0),pas(.5))])
def bonhomme():
    b=B((-.6,0,-.6),(.6,1.3,.62),.027);t=U([b.ell((0,.36,0),(.46,.38,.44)),b.ell((0,.92,0),(.33,.3,.31))],.05);b.ajoute(t,'#f2f8ff',520,'#93b4dc')
    for y,z in((.8,.33),(.98,.32)):b.ajoute(b.ell((0,y,z),(.05,.05,.04)),NO,50,None,0)
    b.ajoute(coupe(np.hypot(b.X,b.Z*1.05)-.27,np.abs(b.Y-1.17)-.055,.02),'#8a5ad8',150,'#4c2a92');b.ajoute(b.meche([(-.14,1.14,.22,.07),(-.2,.95,.33,.065),(-.18,.78,.38,.03)]),'#8a5ad8',80,'#4c2a92');m=b.fini()
    h=B((-.42,-.3,-.42),(.42,.72,.66),.024);t=h.ell((0,.02,0),(.29,.27,.28));h.ajoute(t,'#f2f8ff',360,'#a9c5e6');yeux(h,.115,.07,.24,.075,'#7fe6ff',fache=.5)
    h.ajoute(h.meche([(0,-.02,.24,.065),(.02,-.03,.42,.045),(.03,0,.62,.004)]),'#ff9a3a',80,'#d8601e')
    h.ajoute(U([h.meche([(-.15,-.1,.245,.018),(-.07,-.15,.26,.018),(0,-.11,.27,.018),(.07,-.15,.26,.018),(.15,-.1,.245,.018)])],.001),NO,90,None,0)
    h.ajoute(coupe(np.hypot(h.X+.03,h.Z)-.4,np.abs(h.Y-.24)-.028,.01),'#4a3a5e',110,'#2a2038');h.ajoute(coupe(np.hypot(h.X+.03,h.Z)-.24,np.abs(h.Y-.43)-.2,.02),'#4a3a5e',130,'#2a2038');h.ajoute(coupe(np.hypot(h.X+.03,h.Z)-.255,np.abs(h.Y-.31)-.04,.005),'#ffcf4e',80,'#d98a22');h=h.fini()
    r=B((-.06,-.2,-.16),(.66,.3,.16));r.ajoute(U([r.meche([(0,0,0,.045),(.28,.05,0,.035),(.5,.06,.02,.03)]),r.meche([(.48,.06,.02,.025),(.62,.18,.03,.006)]),r.meche([(.48,.06,.02,.025),(.63,.03,.06,.006)]),r.meche([(.44,.06,.02,.022),(.5,.2,-.02,.006)])],.012),'#7a5233',120,'#4a2f20');r=r.fini()
    bras=lambda k:lambda p,a:{'r':(0,k*(.35*sn(p) if a is None else -.95*att(a)),k*(.25+.15*sn(p,.3) if a is None else .25))}
    bd=lambda p,a:{'t':(0,.1*abs(sn(p)),0),'s':(1-.05*abs(sn(p)),1+.07*abs(sn(p)),1-.05*abs(sn(p))),'r':(0,0,.09*sn(p))} if a is None else {'r':(.35*att(a),0,0)}
    ecrit('bonhomme',1.75,[(m,(0,0,0),bd),(h,(0,1.36,0),lambda p,a:{'t':(0,.14*abs(sn(p)),0),'r':(0,0,-.12*sn(p))} if a is None else {'r':(.5*att(a),0,0),'t':(0,0,.3*att(a))}),(r,(.28,.95,.02),bras(1)),(miroir(r),(-.28,.95,.02),bras(-1))])
def yeti():
    b=B((-.95,.28,-.72),(.95,2.28,.85),.034);t=U([b.ell((0,.98,-.02),(.62,.55,.46)),b.ell((0,1.42,.02),(.66,.4,.46)),b.ell((0,1.7,.2),(.36,.34,.32))],.14);b.ajoute(t,'#e6f0fc',900,'#7f9cc8')
    # franges de fourrure
    L=[]
    for y,r,n,z in((1.22,.64,13,.47),(.78,.58,12,.43)):
        for i in range(n):w=i/n*2*pi;L.append(b.meche([(r*np.sin(w),y+.1,z*np.cos(w),.1),(r*1.1*np.sin(w),y-.1,z*1.1*np.cos(w),.07),(r*1.08*np.sin(w),y-.27,z*1.08*np.cos(w),.005)]))
    b.ajoute(np.minimum.reduce(L),'#cfe0f6',520,'#6f8cba')
    b.ajoute(b.ell((0,1.68,.44),(.25,.2,.12)),'#5f7fd0',150,'#3a4f94');b.ajoute(b.ell((0,1.6,.53),(.15,.09,.08)),'#4a62b0',80,'#2c3a74')
    for k in(-1,1):
        b.ajoute(b.meche([(k*.1,1.58,.58,.035),(k*.12,1.7,.63,.006)]),'#fff4da',34,None,0);b.ajoute(b.meche([(k*.22,1.95,.1,.1),(k*.42,2.1,.06,.075),(k*.5,2.25,.16,.006)]),'#ffcf7a',80,'#b9772c')
    yeux(b,.13,1.76,.5,.075,'#ffe14a',fache=.5);m=b.fini()
    r=B((-.22,-1.15,-.3),(.34,.24,.42),.034);r.ajoute(U([r.meche([(0,0,0,.24),(.12,-.4,0,.2),(.1,-.75,.08,.2)]),r.ell((.1,-.9,.12),(.2,.18,.2))],.07),'#e6f0fc',330,'#7f9cc8');r.ajoute(U([r.meche([(.0+.1*i,-.95,.24,.075),(.0+.1*i,-1.08,.32,.03)]) for i in(0,1,2)],.01),'#5f7fd0',100,'#3a4f94');r=r.fini()
    l=B((-.24,-.44,-.24),(.24,.1,.36),.034);l.ajoute(U([l.meche([(0,0,0,.2),(0,-.28,0,.17)]),l.ell((0,-.36,.08),(.18,.08,.24))],.05),'#cfe0f6',150,'#6f8cba');l=l.fini()
    f=lambda k,d:lambda p,a:{'r':(.6*sn(p,d) if a is None else -2.5*(-att(a) if att(a)<0 else 1-.9*att(a)),0,k*.12)}
    pas=lambda d:lambda p,a:{'r':(.75*sn(p,d) if a is None else 0,0,0)}
    ecrit('yeti',2.25,[(m,(0,0,0),lambda p,a:{'r':(.06,.09*sn(p),.06*sn(p)),'t':(0,.05*abs(sn(p)),0)} if a is None else {'r':(.35*att(a),0,0)}),(r,(.62,1.5,.02),f(1,.5)),(miroir(r),(-.62,1.5,.02),f(-1,0)),(l,(.28,.44,0),pas(0)),(miroir(l),(-.28,.44,0),pas(.5))])
def flocon():
    b=B((-.62,.2,-.3),(.62,1.55,.4),.026);S=[]
    for i in range(6):
        w=i/6*2*pi+pi/6;c,s_=np.cos(w),np.sin(w);P=lambda u,v=0:(u*c-v*s_,.88+u*s_+v*c)
        S.append(b.meche([(*P(.2),-.02,.085),(*P(.44),-.02,.07),(*P(.62),-.02,.006)]))
        for k in(-1,1):S.append(b.meche([(*P(.36),-.02,.055),(*P(.5,k*.17),-.02,.006)]))
    b.ajoute(U(S,.015),'#8fdcff',620,'#2f74d0');t=b.ell((0,.88,.06),(.3,.3,.2));b.ajoute(t,'#f2f9ff',300,'#9cc8ee')
    for k in(-1,1):b.ajoute(coupe(b.ell((k*.11,.94,.24),(.085,.1,.06)),b.plan((k*.11,1.0,.2),(-k*.45,1,0))),'#2a2f6a',80,None,0);b.ajoute(b.ell((k*.11,.92,.285),(.04,.05,.03)),'#ffe14a',40,None,0)
    b.ajoute(b.ell((0,.74,.25),(.085,.085,.05)),'#2a2f6a',80,None,0);m=b.fini()
    e=B((-.1,-.16,-.08),(.1,.16,.08),.02);e.ajoute(e.meche([(0,-.14,0,.004),(0,0,0,.06),(0,.14,0,.004)]),'#dff6ff',50,'#4fa8f0',0);e=e.fini();P=[(m,(0,0,0),lambda p,a:{'t':(0,.07*sn(p),0),'r':(0,0,.16*sn(p))} if a is None else {'s':(1+.22*max(0,att(a)),)*2+(1,),'r':(.3*att(a),0,0)})]
    for i in range(3):P.append((e,(0,.88,0),(lambda i:lambda p,a:(lambda w:{'t':(.72*np.cos(w),.12*np.sin(2*w),.5*np.sin(w)),'r':(0,w,0)})(2*pi*((p if p is not None else a)+i/3)))(i)))
    ecrit('flocon',1.6,P)
def mammouth():
    import minis2
if __name__=="__main__":
    for f in sys.argv[1:] or['manchot','bonhomme','yeti','flocon']:globals()[f]()
