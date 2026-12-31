# Les lavandes et le marais : un thème chacun, mêmes cinq couches que les blés, autre mesure, autre gamme, autres instruments.
import sys;sys.path.insert(0,'/home/claude/outils')
src=open('/home/claude/outils/musique.py').read().split("# ré mineur")[0].split("if '--juste'")[0]
exec(src)
def regle(bpm,nb,tps):
    global BPM,B,NB,TPS,L,NL
    BPM=bpm;B=60/bpm;NB=nb;TPS=tps;L=nb*tps*B;NL=int(L*SR)
V=lambda b,t:(b*TPS+t)*B
s=lambda n,q=1,d=None:N(S(n,q,0,d))
def lame(m,d=1.4,dur=1.):  # boîte à musique
    t=T(d);h=hz(m);return N(np.sin(2*np.pi*h*t)*np.exp(-t*3.2/d)+.45*np.sin(2*np.pi*h*3.01*t)*np.exp(-t*7/d)+.22*np.sin(2*np.pi*h*6.2*t)*np.exp(-t*16/d))*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.05)*dur
def bois(m,d=.6):  # marimba
    t=T(d);h=hz(m);return N(np.sin(2*np.pi*h*t)*np.exp(-t*7/d)+.4*np.sin(2*np.pi*h*3.93*t)*np.exp(-t*22/d)+.12*f(rng.standard_normal(len(t)),800,3500)*np.exp(-t*160))*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.03)
def basson(m,d,vib=.004):
    t=T(d+.12);v=hz(m)*(1+vib*np.minimum(1,t*2)*np.sin(2*np.pi*4.8*t));p=np.cumsum(v)/SR;x=sum(np.sin(2*np.pi*p*h)*a for h,a in((1,.55),(2,1),(3,.8),(4,.5),(5,.42),(6,.2),(7,.15),(8,.1)));return N(f(x,60,2200))*np.minimum(1,t/.045)*np.minimum(1,np.maximum(0,(d+.12-t)/.12))
def essaim(ms,d,tr=27):  # cordes serrées qui bourdonnent
    t=T(d+.4);y=np.zeros(len(t))
    for m in ms:
        for k in(-.09,.01,.08):y+=2*((hz(m+k)*t+rng.random())%1)-1
    return N(f(y,180,2600)*(.55+.45*np.sin(2*np.pi*tr*t+np.sin(3*t))))*np.minimum(1,t/.12)*np.minimum(1,np.maximum(0,(d+.4-t)/.4))
def goutte(a,b,d=.12):return sinus(a,b,d)*env(int(d*SR),.002,d,4)
AV=.12
def boucle(nom,x,rms,mono=False,br=80):
    k=int(AV*SR);x=np.vstack([x[-k:],x,x[:int(.25*SR)]]);x=np.stack([f(x[:,c],35) for c in(0,1)],1)
    if mono:x=x.mean(1)
    m=10**(rms/20)/np.sqrt((x**2).mean());x=np.tanh(x*m*1.05);ecrit('m_'+nom,x,-1.5,br,stereo=True,rms=rms)
# ---------- les lavandes : une valse en mi dorien, boîte à musique, harpe et bourdon ----------
regle(150,24,3)
AC=[(40,[52,59,64,67]),(33,[52,57,61,64]),(40,[52,59,64,67]),(38,[50,57,62,66]),(43,[50,55,59,67]),(33,[52,57,61,64]),(35,[50,54,59,66]),(40,[52,59,64,71])]*2+[(43,[55,59,62,67]),(38,[54,57,62,66]),(33,[52,57,61,64]),(40,[52,55,59,64]),(36,[52,55,60,64]),(38,[50,57,62,66]),(33,[52,57,61,64]),(35,[51,54,59,63])]
p=Piste()
for b,(r,a) in enumerate(AC):
    if b%2==0:p.pose(nappe([a[0],a[1],a[3]],6*B,900),V(b,0),.26,(-1)**(b//2)*.25)
    p.pose(corde(r+12,1.6,.35),V(b,0),.6,-.1)
    for k,i in enumerate([0,1,2,3,2,1]):
        if k:p.pose(corde(a[i]+12,1.1,.55),V(b,k*.5)+.004*rng.standard_normal(),.34+.08*rng.random(),-.4+.16*k)
calme=p.rev(.34,R3).x
p=Piste()
for b in range(NB):
    p.pose(s('drum_tom_lo_soft',1,.5),V(b,0),.85,-.05)
    for t in(1,2):p.pose(s('tabla_na_s',.95,.18),V(b,t),.3,.3);p.pose(f(s('drum_cymbal_closed',1.1,.1),5000),V(b,t),.16,-.3)
    for k in range(6):p.pose(f(s('hat_tap',1.1,.07),4500),V(b,k*.5),.1+.05*(k%2),.45)
    if b%2:p.pose(s('tabla_ghe3',1.1,.3),V(b,2.5),.35,.1)
    if b%8==7:
        for k in range(3):p.pose(s('tabla_te1',1+.1*k,.2),V(b,1.5+.5*k),.42,-.3+.3*k)
marche=p.rev(.14,R2).x
p=Piste()
for b,(r,a) in enumerate(AC):
    for t,g in((0,.85),(1.5,.5)):p.pose(sat(s('drum_heavy_kick',.95,.3),1.7),V(b,t),g)
    p.pose(s('drum_snare_hard',.95,.28),V(b,2),.42,.05);p.pose(s('drum_tom_mid_hard',.95,.3),V(b,1),.34,-.25)
    for k in range(6):p.pose(sat(corde(r+(12 if k in(2,5) else 0),.3,.8,.985),2),V(b,k*.5),.5 if k%3==0 else .36)
    p.pose(essaim([a[1]+12,a[2]+12],3*B),V(b,0),.17,(-1)**b*.45)
    if b%8==7:
        for k in range(6):p.pose(s('drum_tom_hi_hard',1.05-.05*k,.25),V(b,k*.5),.42+.05*k,-.5+.18*k)
    if b%8==0:p.pose(s('drum_splash_hard',.95),V(b,0),.34,.3)
bataille=p.rev(.1,R2).x
TH=[[(0,76,1.5),(1.5,78,.5),(2,79,1)],[(0,81,2),(2,76,1)],[(0,79,1),(1,78,1),(2,76,1)],[(0,74,2),(2,78,1)],[(0,79,1.5),(1.5,81,.5),(2,83,1)],[(0,85,1),(1,83,.5),(1.5,81,.5),(2,79,1)],[(0,78,1.5),(1.5,76,.5),(2,74,1)],[(0,76,3)],
 [(0,83,2),(2,79,1)],[(0,81,1),(1,78,1),(2,74,1)],[(0,76,1),(1,81,1),(2,85,1)],[(0,83,3)],[(0,84,1.5),(1.5,83,.5),(2,79,1)],[(0,81,1.5),(1.5,78,.5),(2,74,1)],[(0,76,1),(1,79,1),(2,81,1)],[(0,83,1.5),(1.5,78,.5),(2,75,1)]]
p=Piste()
for b in range(NB):
    for t,m,d in TH[b%8 if b<16 else 8+b%8]:
        p.pose(lame(m+12,1.3),V(b,t),.32,.3)
        if b>=8:p.pose(flute(m,d*B*.95),V(b,t),.34,-.25)
        if b>=16:p.pose(corde(m,1,.6),V(b,t),.35,0)
theme=p.rev(.32,R3).x
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(choeur([r+12,r+19,a[2]],3*B),V(b,0),.4,(-1)**b*.2);p.pose(essaim([r+12,r+13 if b%4==3 else r+19],3*B,31),V(b,0),.42,0)
    for t in(0,.75,1.5,2.25):p.pose(f(sat(s('bd_boom',.95,.5),1.5),45),V(b,t),.42);p.pose(s('drum_tom_lo_hard',.85,.4),V(b,t),.36,.15)
    if b%2:p.pose(essaim([88,89],.35,38),V(b,2),.16,.5)
    if b%8==0:p.pose(s('misc_cineboom',1.3,3),V(b,0),.45)
boss=p.rev(.22,R3).x
boucle('l_calme',calme,-20);boucle('l_marche',marche,-21,True,56);boucle('l_bataille',bataille,-19,True,72);boucle('l_theme',theme,-22);boucle('l_boss',boss,-19,True,72);print('lavandes',L)
# ---------- le marais : mi phrygien, lent, marimba, basson et bois creux ----------
regle(100,12,4)
AC=[(40,[52,55,59,64]),(41,[53,57,60,65]),(40,[52,55,59,64]),(38,[50,53,57,62]),(40,[52,55,59,64]),(41,[53,57,60,65]),(43,[50,55,59,62]),(40,[52,56,59,64]),(45,[52,57,60,64]),(43,[50,55,59,62]),(41,[53,57,60,65]),(40,[52,56,59,64])]
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(basson(r+(0 if r>=40 else 12),3.7*B,.002),V(b,0),.34,-.15);p.pose(nappe([a[0],a[2]],4*B,520),V(b,0),.26,.2)
    for t,i in((0,0),(.75,2),(1.5,1),(2.5,3),(3.25,2)):p.pose(bois(a[i]+(12 if (b*3+i)%4==0 else 0),.8),V(b,t),.42,.45*np.sin(b+i*2))
    for _ in range(3):h=500+900*rng.random();p.pose(goutte(h*.6,h*1.5,.09),V(b,rng.integers(0,16)/4),.13,rng.uniform(-.7,.7))
calme=p.rev(.36,R3).x
p=Piste()
for b in range(NB):
    for t,g in((0,1),(1.75,.45),(2.5,.75)):p.pose(s('tabla_ghe5',.72,.6),V(b,t),.75*g,-.1);p.pose(s('drum_tom_lo_soft',.75,.6),V(b,t),.5*g,.1)
    for t,q in((1,1),(1.5,1.25),(3,1),(3.25,1.25),(3.75,.85)):p.pose(s('elec_wood',.62*q,.2),V(b,t),.3,.45 if q>1 else .25)
    for k in range(8):p.pose(f(s('perc_snap',1.2,.06),2500),V(b,k*.5+.04*(k%2)),.09+.05*(k%2),-.45)
    if b%4==3:
        for k in range(5):p.pose(s('tabla_ke1',.8+.12*k,.2),V(b,2.75+k*.25),.42,-.5+.25*k)
marche=p.rev(.18,R2).x
p=Piste()
for b,(r,a) in enumerate(AC):
    for t,g in((0,.9),(1.5,.5),(2,.7),(3.25,.45)):p.pose(sat(s('drum_heavy_kick',.78,.4),1.8),V(b,t),g)
    for t in(1,3):p.pose(s('drum_snare_hard',.72,.35),V(b,t),.42);p.pose(s('drum_tom_mid_hard',.7,.4),V(b,t),.45,-.2)
    for k,i in enumerate([0,3,1,0,2,0,3,1,0,3,2,0,1,3,2,1]):p.pose(bois(a[i],.3),V(b,k*.25),.36 if k%4 else .52,-.35+.7*(k%2))
    for k in range(8):p.pose(sat(corde(r+(12 if k in(3,6) else 0),.4,.6,.985),2),V(b,k*.5),.46)
    if b%4==3:
        for k in range(6):p.pose(s('drum_tom_mid_hard',.95-.07*k,.3),V(b,2.5+k*.25),.46,-.5+.2*k)
    if b%6==0:p.pose(s('drum_splash_hard',.75),V(b,0),.36,.3)
bataille=p.rev(.12,R2).x
TH=[[(0,64,1.5),(1.5,65,.5),(2,67,1),(3,65,1)],[(0,69,2),(2,65,1),(3,60,1)],[(0,64,1),(1,67,.5),(1.5,65,.5),(2,64,2)],[(0,62,1.5),(1.5,60,.5),(2,62,1),(3,65,1)],[(0,64,1),(1,71,1),(2,69,1),(3,67,1)],[(0,65,1.5),(1.5,67,.5),(2,69,2)],[(0,67,1),(1,65,.5),(1.5,62,.5),(2,59,1),(3,62,1)],[(0,64,3),(3,56,1)],[(0,72,1.5),(1.5,71,.5),(2,69,1),(3,64,1)],[(0,71,1),(1,67,1),(2,62,2)],[(0,69,1),(1,65,.5),(1.5,64,.5),(2,65,1),(3,60,1)],[(0,64,2),(2,65,.5),(2.5,64,.5),(3,56,1)]]
p=Piste()
for b in range(NB):
    for t,m,d in TH[b]:
        p.pose(basson(m-12,d*B*.92),V(b,t),.42,-.2)
        p.pose(bois(m+12,.7),V(b,t),.34,.35)
        if d>=1:p.pose(bois(m+12,.5),V(b,t+d-.25),.18,.35)
theme=p.rev(.26,R3).x
def coa(m,d):  # cuivre bouché qui coasse
    t=T(d);x=sum(2*((hz(m+k)*t+k)%1)-1 for k in(-.06,.06));q=np.sin(np.pi*np.minimum(1,t/d))**.7;lo=f(x,80,420);hi=f(x,350,1500);return N(lo*.7+hi*q*(.6+.4*np.sin(2*np.pi*22*t)))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(choeur([r+12,r+19,a[2]-12],4*B),V(b,0),.42,(-1)**b*.15)
    for t,d in((0,.9),(1.5,.4),(2,.45),(3,.7)):p.pose(coa(r+(1 if t==3 and b%2 else 0),d*B),V(b,t),.55)
    for t in(0,1.5,2,3):p.pose(f(sat(s('bd_boom',.72,.7),1.5),42),V(b,t),.5);p.pose(s('drum_tom_lo_hard',.62,.6),V(b,t),.42,.1)
    if b%4==0:p.pose(s('misc_cineboom',1,3),V(b,0),.5)
boss=p.rev(.24,R3).x
boucle('m_calme',calme,-20);boucle('m_marche',marche,-21,True,56);boucle('m_bataille',bataille,-19,True,72);boucle('m_theme',theme,-22);boucle('m_boss',boss,-19,True,72);print('marais',L)
# ---------- le fond de chaque carte : 16 s, raccord fondu ----------
def fond(nom,x,rms=-26):
    k=int(1.5*SR);n=len(x)-k;w=np.linspace(0,1,k);y=x[:n].copy();y[:k]=y[:k]*np.sqrt(w)+x[n:]*np.sqrt(1-w);q=int(.12*SR);y=np.concatenate([y[-q:],y,y[:int(.25*SR)]]);ecrit(nom,y,-3,48,stereo=True,rms=rms);print(nom,n/SR)
D=17.5;n=int(D*SR);t=T(D)
def grillon(fr,cad,dens,ph):return np.sin(2*np.pi*fr*t+1.5*np.sin(2*np.pi*31*t))*np.maximum(0,np.sin(2*np.pi*cad*t+ph))**2*(np.sin(2*np.pi*dens*t+ph*3)>-.1)
def lisse_(x,h):return f(x,None,h)
br=lambda lo,hi,h:f(rng.standard_normal(n),lo,hi)*(1+.75*N(lisse_(rng.standard_normal(n),h)))
def pl(L):
    y=np.zeros(n)
    for x,q,g in L:
        i=int(q*SR)%n;x=x[:n-i]*g;y[i:i+len(x)]+=x
    return y
bles=N(br(150,900,.25))*.9+N(br(2500,7000,.3))*.16+.05*lisse_(grillon(4300,17,.7,0),9000)+.035*grillon(3800,14,.5,2)
bles+=pl([(N(S('misc_crow',.95,0,None))*.5,5.2,.22),(N(S('misc_crow',.8))*.5,13,.12)]);fond('amb_bles',reverb(bles,.12)[:n])
def oiseau(a,b,k):return mix(*[(np.sin(2*np.pi*np.cumsum(a+(b-a)*np.sin(np.linspace(0,np.pi,int(.07*SR))))/SR)*cloche(int(.07*SR)),.8,i*.11) for i in range(k)])
ab=np.zeros(n)
for i in range(4):
    h=175+30*i;w=h*(1+.05*np.sin(2*np.pi*(.23+.07*i)*t+i));ph=np.cumsum(w)/SR;ab+=f(2*(ph%1)-1,150,1700)*np.maximum(0,np.sin(2*np.pi*(.09+.031*i)*t+i*1.9))**2
lav=N(br(200,1100,.2))*.5+N(ab)*.42+pl([(oiseau(2500+300*(i%3),3600+200*(i%2),2+i%3),1.1+i*2.6,.16) for i in range(6)]);fond('amb_lavandes',reverb(lav,.18)[:n])
def coasse(h,c,k,haut):
    u=T(k/c+.05);p=(u*c)%1;x=np.sin(2*np.pi*h*u)+.6*np.sin(2*np.pi*h*2.02*u);return N(x*np.exp(-p*5)*(u*c<k)+haut*f(rng.standard_normal(len(u)),900,2500)*np.exp(-p*9)*.3)*np.minimum(1,u/.03)
mar=N(br(120,600,.2))*.35+.05*grillon(5100,22,.9,1)+.04*grillon(4600,19,.6,4)+pl([(coasse(h,c,k,.4),q,g) for h,c,k,q,g in((420,24,9,.8,.3),(620,31,6,2.3,.16),(410,24,10,4.6,.26),(250,17,7,6.9,.34),(640,31,7,8.4,.15),(430,24,8,10.2,.26),(255,17,8,12.6,.3),(610,30,5,14.4,.17))])+pl([(goutte(500+90*(i%5),1500+200*(i%4),.08),.5+i*1.27,.16) for i in range(13)]);fond('amb_marais',reverb(mar,.25)[:n])
# ---------- morts par famille, cris des gardiens ----------
for i in range(3):
    q=1+.12*i
    ecrit(f'ins{i}',mix((f(bruit(.05),1500,8000)*env(int(.05*SR),.001,.04,5),.8,0),(f(S('perc_snap2',1.3*q,0,.12),900),.8,.004),(f(2*((np.cumsum(np.linspace(330*q,120,int(.16*SR)))/SR)%1)-1,250,3200)*env(int(.16*SR),.003,.14,3.5),.4,.01)),-3)
    ecrit(f'mou{i}',mix((sinus(420*q,110,.13)*env(int(.13*SR),.002,.11,3),.8,0),(f(bruit(.14),300,2300)*env(int(.14*SR),.004,.1,4),.5,0),(goutte(260*q,900*q,.07),.45,.06)),-3)
def cri_reine():
    d=1.7;u=T(d);fr=210+520*np.sin(np.pi*np.minimum(1,u/d))**1.4+18*np.sin(2*np.pi*33*u);p=np.cumsum(fr)/SR;x=f(2*(p%1)-1,300,6000)+.6*f(np.sign(np.sin(4*np.pi*p)),900,7000);return reverb(sat(N(x*(.6+.4*np.sin(2*np.pi*41*u)))*np.minimum(1,u/.05)*np.minimum(1,(d-u)/.5),2.2),.35,R3)
def cri_crapaud():
    d=1.5;u=T(d);c=26-9*u/d;ph=np.cumsum(c)/SR;p=ph%1;x=sum(np.sin(2*np.pi*h*u+k) for k,h in enumerate((95,190,287,410)))*np.exp(-p*3.2)+.5*f(rng.standard_normal(len(u)),350,1400)*np.exp(-p*6);return reverb(sat(N(x)*np.minimum(1,u/.04)*np.minimum(1,(d-u)/.35),2.4),.3,R3)
ecrit('cri_reine',cri_reine(),-2);ecrit('cri_crapaud',cri_crapaud(),-2)
print(sum(tot.values())//1000,'ko')
