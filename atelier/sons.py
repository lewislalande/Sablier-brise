import sys;sys.path.insert(0,'/home/claude/outils')
from studio import *
E=lambda x,a=.002,d=.2,c=4:N(x)*env(len(x),a,d,c)
# --- petites attaques des esprits : courtes, chacune dans sa bande de fréquences
for i in range(3):
    p=1+.12*(i-1)
    ecrit(f'feu{i}',mix((E(balaye(bruit(.32),420*p,1500*p,1.1),.02,.24),.8,0),(E(flammes(.34,120,2200),.01,.26),.7,0),(E(sinus(260*p,90,.2),.004,.14),.45,0)),rms=-18)
    ecrit(f'feub{i}',sat(mix((E(S('bd_boom',1.25*p,0,.5),.001,.32),.9,0),(E(flammes(.55,140,3200),.002,.4),.75,0),(E(bruit(.05),.0005,.03),.4,0),(E(S('perc_impact2',.8*p,0,.4),.001,.25),.5,0)),1.8),rms=-16)
    ecrit(f'giv{i}',mix((E(cristal(1480*p,.3,5),.001,.24),.5,0),(grains(.12,9,2200*p,6800,.03),.35,.01),(E(f(bruit(.12),4500),.001,.07),.25,0)),rms=-20)
    ecrit(f'givb{i}',reverb(mix((E(f(bruit(.07),2500),.0005,.05),.6,0),(grains(.3,46,1500*p,7500,.035),.75,.005),(E(S('elec_wood',1.5*p),.001,.08),.5,0),(E(sinus(420*p,160,.14),.001,.09),.4,0)),.12,R1),rms=-18)
    ecrit(f'fou{i}',mix((E(electr(.2,150*p,2600),.001,.16),.75,0),(E(balaye(bruit(.16),5200*p,900,2.2),.001,.12),.6,0),(E(sinus(1900*p,240,.1),.001,.07),.3,0)),rms=-20)
    ecrit(f'ven{i}',mix((E(S('perc_swoosh',1.25*p,0,.45),.01,.4,3),.8,0),(cloche(int(.3*SR))*N(balaye(bruit(.3),700*p,2300*p,2.4,1.3)),.5,0)),rms=-20)
for i in range(2):
    p=1-.12*i;ecrit(f'ton{i}',reverb(sat(mix((E(bruit(.03),.0003,.02),1,0),(E(electr(.3,90,1500),.001,.2),.6,0),(E(f(bruit(1.),None,420),.004,.75),1.1,.01),(E(S('bd_boom',.9*p),.001,.6),.7,0)),2),.18),rms=-15)
# --- la horde : os secs, jamais agressifs
for i,(a,b,q) in enumerate([('tabla_ke1','elec_wood',1.15),('tabla_ke2','tabla_te1',1.0),('tabla_ke3','perc_snap2',1.05),('tabla_te2','elec_wood',.9)]):
    ecrit(f'os{i}',mix((E(S(a,q,0,.16),.0005,.12),.8,0),(E(S(b,q*1.2,0,.12),.0005,.08),.55,.018),(E(sinus(210*q,85,.1),.001,.08),.6,0),(E(f(bruit(.05),2500,9000),.0005,.03),.2,.03)),rms=-18)
for i in range(3):ecrit(f'tap{i}',mix((E(S('tabla_tas1',1.2+.15*i,0,.07),.0005,.05),.5,0),(E(f(bruit(.04),900,5000),.0004,.025),.5,0),(E(sinus(300,130,.05),.0005,.04),.5,0)),-6,rms=-20)
ecrit('griffe',E(balaye(bruit(.22),2600,700,1.8),.012,.17),rms=-20)
# --- le joueur
ecrit('roule',mix((E(S('perc_swash',.75),.004,.3,3),.6,0),(cloche(int(.36*SR))*N(balaye(bruit(.36),380,1500,1.6)),.8,0),(E(f(bruit(.18),None,260),.004,.13),.8,.2)),rms=-17)
ecrit('mal',sat(mix((E(S('perc_impact1',.85,0,.4),.0005,.22),.8,0),(E(sinus(170,48,.35),.001,.26),1,0),(E(f(bruit(.09),500,3000),.0005,.06),.5,0)),2.2),rms=-13)
ecrit('esquive',reverb(mix((S('perc_swoosh',1.5,0,.4)[::-1]*.5,1,0),(E(cristal(1175,.9,4),.002,.7),.5,.13),(E(cristal(1760,.9,4),.002,.7),.4,.2)),.3),rms=-18)
ecrit('chutej',reverb(mix((E(S('bd_boom',.55),.002,1.4),1,0),(E(S('ambi_dark_woosh',.8,0,2.2),.01,2,2),.6,0),(E(sinus(220,55,1.5,3),.01,1.3),.5,0)),.4,R3),rms=-15)
ecrit('releve',reverb(mix(*[(E(cristal(294*2**(n/12),1.5,5),.004,1.2),.4,.08*k) for k,n in enumerate([0,7,12,16,19])],(cloche(int(.9*SR))*N(balaye(bruit(.9),500,4200,1.5)),.25,0)),.4,R3),rms=-17)
# --- dangers : reconnaissables même dans le chaos
ecrit('alerte',mix((E(S('drum_tom_lo_soft',.9,0,.5),.001,.3),.8,0),(E(np.sin(2*np.pi*196*T(.3))+.5*np.sin(2*np.pi*207*T(.3)),.01,.25),.35,0)),rms=-18)
ecrit('chute',reverb(sat(mix((E(S('perc_impact1',.7),.0005,.5),.9,0),(E(S('drum_heavy_kick',.75),.001,.4),.9,0),(grains(.35,20,300,1400,.03),.3,.03),(E(f(bruit(.5),None,700),.002,.35),.5,0)),1.8),.12,R1),rms=-15)
ecrit('belier',mix((E(flammes(.7,60,500),.05,.6,2),.6,0),*[(E(S('drum_tom_lo_hard',.8+.03*k,0,.25),.001,.15),.5+.08*k,.11*k) for k in range(5)]),rms=-16)
ecrit('faille',reverb(mix((S('ambi_dark_woosh',1.1,0,2),.8,0),(E(S('bass_drop_c',.8,0,1.6),.002,1.3),.7,.25),(E(electr(.7,40,600),.05,.6),.25,.2)),.3,R3),rms=-15)
ecrit('faillet',sat(mix((E(S('perc_impact2',.75),.0005,.4),.9,0),(E(cristal(311,.6,5),.001,.5),.4,0),(E(sinus(150,50,.3),.001,.25),.8,0)),1.8),rms=-15)
ecrit('fermee',reverb(mix((S('ambi_swoosh',1.4,0,1,True)*.6,.7,0),(E(S('drum_heavy_kick',.8),.001,.4),.9,.55),*[(E(cristal(294*2**(n/12),1.6,5),.003,1.3),.42,.55+.035*k) for k,n in enumerate([0,4,7,12,16])]),.35,R3),rms=-15)
# --- progression
ecrit('pret',reverb(mix((cloche(int(.35*SR))*N(balaye(bruit(.35),900,6500,2)),.25,0),(E(cristal(587,1.1,5),.002,.9),.5,.2),(E(cristal(880,1.1,5),.002,.9),.5,.28),(E(cristal(1175,1.2,4),.002,1),.35,.36)),.3),rms=-19)
ecrit('niveau',reverb(mix(*[(E(cristal(440*2**(n/12),.9,5),.002,.7),.45,.065*k) for k,n in enumerate([0,3,7,12])],(E(S('drum_tom_mid_soft',1.1),.001,.2),.5,0)),.25),rms=-17)
ecrit('evolue',reverb(mix((cloche(int(1.*SR))**2*N(balaye(bruit(1.),250,7000,1.6,1.8)),.45,0),(E(S('bd_boom',.7),.001,1.2),1,.95),(E(S('drum_splash_soft',.9),.001,1.3),.35,.95),*[(E(cristal(220*2**(n/12),2.,6),.004,1.7),.4,.95+.05*k) for k,n in enumerate([0,7,12,15,19,24])]),.4,R3),rms=-15)
ecrit('bulle',mix((E(sinus(420,980,.12,2),.002,.11),.7,0),(E(cristal(1318,.4,3),.002,.3),.3,.05)),rms=-18)
ecrit('gemme',mix((E(np.sin(2*np.pi*880*T(.22))+.35*np.sin(2*np.pi*2640*T(.22))*np.exp(-T(.22)*30),.001,.16),.7,0),(E(f(bruit(.01),5000),.0003,.006),.15,0)),-8,rms=-22)
ecrit('pierre',reverb(mix((E(S('perc_impact1',.8),.0005,.5),.7,0),(grains(.6,60,900,6000,.05),.6,.02),(E(cristal(440,1.4,6),.002,1.2),.5,.05),(E(cristal(660,1.4,6),.002,1.2),.4,.12)),.35,R3),rms=-16)
ecrit('coffre',mix((E(S('perc_door',1.,0,.7),.002,.6,2),.9,0),(E(cristal(880,.6,3),.002,.5),.25,.25),(E(cristal(1320,.6,3),.002,.5),.25,.32)),rms=-17)
ecrit('cran',mix((E(S('elec_wood',1.9,0,.05),.0003,.035),.8,0),(E(S('tabla_te1',2.,0,.04),.0003,.025),.5,0)),-6,rms=-20)
ecrit('clic',mix((E(S('elec_wood',1.35,0,.08),.0003,.05),.7,0),(E(cristal(1175,.2,2),.001,.12),.2,0)),-6,rms=-22);ecrit('survol',E(S('elec_wood',2.4,0,.04),.0003,.025),-14)
for q,L in enumerate([[0,7],[0,7,12],[0,4,7,12,16],[0,4,7,12,16,19,24]]):
    d=[.8,1.2,1.8,2.8][q];M=[(E(cristal(349*2**(n/12),d,6),.002,d*.85),.45,.05*k) for k,n in enumerate(L)]+[(E(S('drum_heavy_kick',.9-.08*q),.001,.3+.15*q),.6+.12*q,0)]
    if q>1:M+=[(E(S('drum_splash_hard',.9),.001,1.4),.3,0)]
    if q>2:M+=[(E(S('misc_cineboom',1.1,0,3),.002,2.6,3),.8,0),(E(S('ambi_choir',1.0),.03,1.5,2),.45,.05),(grains(1.4,70,2500,8000,.05),.2,.1)]
    ecrit(f'butin{q}',reverb(mix(*M),.3,R3 if q>1 else R2),rms=-16)
# --- les dix pouvoirs, chacun sa signature
P={}
P['feu+feu']=sat(mix((np.linspace(0,1,int(.5*SR))**2*N(balaye(bruit(.5),3200,500,3)),.55,0),(E(S('misc_cineboom',1.15,0,2.6),.001,2,3),1.1,.42),(E(flammes(1.7,70,2800),.01,1.4,3),.7,.44),(E(S('perc_impact1',.55),.0005,.6),.7,.42)),1.6)
P['feu+foudre']=mix((E(S('bass_hit_c',.7),.001,.4),.7,0),(cloche(int(2.6*SR))**.5*N(sat(np.sin(2*np.pi*110*T(2.6)+3*np.sin(2*np.pi*55*T(2.6)))+.5*np.sin(2*np.pi*221.5*T(2.6)),2.5)),.42,.04),(electr(2.4,210,2400)*np.exp(-T(2.4)*.9),.42,.05),(E(flammes(2.4,200,3000),.05,2.2,2),.35,.05))
P['feu+givre']=mix((E(f(bruit(1.6),1400,9000),.12,1.4,2.4)*(1+.3*np.sin(2*np.pi*17*T(1.6))),.55,0),(E(flammes(1.3,60,500),.05,1.2,2),.6,0),(E(S('misc_cineboom',1.35,0,2),.001,1.4,3),1,1.0),(E(f(bruit(.6),900),.001,.4),.5,1.0))
P['feu+vent']=mix((E(S('drum_heavy_kick',.7),.001,.5),.7,0),(np.minimum(1,T(3.2)/.35)*np.minimum(1,(3.2-T(3.2))/1.1)*vent(3.2,260,1000,2),.6,0),(np.minimum(1,T(3.2)/.3)*np.minimum(1,(3.2-T(3.2))/1.2)*N(flammes(3.2,80,2200)),.75,0))
P['foudre+foudre']=sat(mix(*[(E(electr(.3,100,1700),.0005,.2),.6*.88**k,.1*k+.02*(k%3)) for k in range(9)],(E(bruit(.03),.0003,.02),1,0),(E(f(bruit(2.4),None,330),.01,2,3),1.2,.03),(E(S('bd_boom',.65),.001,1),.9,0)),1.8)
P['foudre+givre']=mix((E(cristal(523,1.8,7),.002,1.5),.55,0),(grains(.7,80,1200,7000,.05),.55,0),(electr(1.7,60,1900)*np.exp(-T(1.7)*1.4),.38,.15),(E(S('drum_heavy_kick',.75),.001,.4),.7,0))
P['foudre+vent']=mix((np.minimum(1,T(2.8)/.5)*np.minimum(1,(2.8-T(2.8))/1)*vent(2.8,180,700,2.6),.8,0),*[(E(bruit(.03),.0003,.02),.6,.6+.55*k) for k in range(3)],*[(E(f(bruit(1.),None,380),.004,.8),.9,.61+.55*k) for k in range(3)],(E(S('bd_boom',.7),.001,.8),.7,0))
P['givre+givre']=mix((E(S('drum_heavy_kick',.8),.001,.3),.8,0),*[(E(cristal(420*2**(k*2.2/12),.6,6),.001,.45),.4,.065*k) for k in range(8)],*[(grains(.16,16,1500+240*k,7500,.03),.5,.065*k) for k in range(8)],(E(S('ambi_glass_rub',1.4,0,1.5),.05,1.3,2),.25,.1))
P['givre+vent']=mix((np.minimum(1,T(2.6)/.12)*np.exp(-T(2.6)*1.1)*vent(2.6,700,2200,3),.75,0),(grains(1.6,110,2500,8500,.05),.4,.05),(E(S('ambi_dark_woosh',1.2,0,2),.01,1.8,2),.7,0),(E(S('bd_boom',.8),.001,.6),.7,0))
P['vent+vent']=mix((np.linspace(0,1,int(.75*SR))**1.6*N(balaye(bruit(.75),250,3000,2.2)),.75,0),(E(S('bass_drop_c',1.,0,1.4),.001,1),.8,.74),(E(balaye(bruit(1.1),2400,220,1.4),.002,.9),.9,.74),(E(S('drum_heavy_kick',.6),.001,.6),.9,.74))
for k,x in P.items():ecrit('p_'+k.replace('+','_'),reverb(x,.22,R3),-1.5,96,rms=-14)
ecrit('surcharge',mix((E(S('bass_drop_c',.65,0,2.4),.002,2),1,0),(E(sinus(95,32,1.4,3),.002,1.2),1,0)),rms=-14)
ecrit('union0',mix((np.linspace(0,1,int(.55*SR))**2*N(balaye(bruit(.55),200,6500,2)),.7,0),(E(S('ambi_choir',1.2,0,.9,True),.4,.6,1),.5,0)),rms=-15)
ecrit('union1',reverb(sat(mix((E(S('misc_cineboom',.95,0,4.5),.001,3.8,3),1.3,0),(E(S('perc_impact1',.5),.0005,.8),.8,0),(E(S('ambi_choir',.75),.02,2,2),.6,.03),(E(electr(.8,90,1500),.001,.6),.35,0),(grains(1.2,90,1500,8000,.06),.3,.05),*[(E(cristal(147*2**(n/12),3,6),.004,2.6),.35,.02) for n in(0,7,12,19)]),1.5),.35,R3),-1,96,rms=-13)
# --- Grondecorne
ecrit('cri',reverb(mix((E(S('bd_boom',.5),.002,1.5),.9,.05),(cloche(int(1.7*SR))**.6*N(f(sat(N(np.sin(2*np.pi*np.cumsum(62+24*np.sin(2*np.pi*3.1*T(1.7))*np.exp(-T(1.7))+12*f(rng.standard_normal(int(1.7*SR)),None,30)/.05*.02)/SR))+.9*N(f(bruit(1.7),80,900)),4),70,1500)),.9,0)),.4,R3),-1,96,rms=-14)
ecrit('frappe',reverb(sat(mix((E(S('misc_cineboom',1.5,0,1.8),.001,1.2,3),1,0),(E(S('perc_impact1',.6),.0005,.6),1,0),(grains(.5,30,200,1100,.05),.35,.04)),1.8),.2),-1.5,96,rms=-14)
ecrit('prepare',mix((E(flammes(.8,50,420),.3,.6,1.5),.8,0),(E(S('drum_roll',.8,1,.8),.3,.6,1),.35,0)),rms=-18)
ecrit('bossmort',reverb(mix((E(S('misc_cineboom',.8,0,6),.001,5,3),1.3,0),*[(E(cristal(147*2**(n/12),4,6),.004,3.5),.4,.35+.16*k) for k,n in enumerate([0,7,12,16,19,24])],(E(S('ambi_choir',1.),.05,1.5,1.5),.6,.4),(E(S('drum_splash_hard',.7),.001,2),.35,0)),.4,R3),-1,96,rms=-14)
print(len(tot),'sons',sum(tot.values())//1000,'ko')
