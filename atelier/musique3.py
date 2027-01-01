# La montagne : mêmes cinq couches que les autres cartes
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

# ---------- la montagne : si éolien, large, cloches de glace, chœur et tambours ----------
regle(132,16,4)
AC=[(35,[54,59,62,66]),(35,[54,59,62,69]),(43,[55,59,62,67]),(38,[54,57,62,66]),(40,[55,59,64,67]),(35,[54,59,62,66]),(33,[52,57,61,64]),(42,[54,57,61,66])]*2
p=Piste()
for b,(r,a) in enumerate(AC):
    if b%2==0:p.pose(nappe([a[0],a[1],a[2]],8*B,1100),V(b,0),.3,(-1)**(b//2)*.3)
    p.pose(corde(r+12,1.8,.35),V(b,0),.5,-.1)
    for t,i in((.5,3),(1.5,2),(2,1),(3,3),(3.5,2)):p.pose(lame(a[i]+12,1.5),V(b,t),.2,.55*np.sin(b*1.7+t))
    if b%4==3:p.pose(lame(a[3]+24,2),V(b,2.5),.16,.6)
calme=p.rev(.42,R3).x
p=Piste()
for b in range(NB):
    for t,g in((0,1),(1.5,.55),(2,.8),(3.5,.5)):p.pose(s('drum_tom_lo_soft',.7,.7),V(b,t),.72*g,-.1)
    for t in(1,3):p.pose(f(s('drum_cymbal_closed',1.25,.12),5500),V(b,t),.2,.35)
    for k in range(8):p.pose(f(s('hat_tap',1.3,.06),5000),V(b,k*.5),.09+.06*(k%2),-.4)
    if b%4==3:
        for k in range(4):p.pose(s('drum_tom_mid_soft' if 0 else 'drum_tom_lo_soft',1+.12*k,.4),V(b,2+k*.5),.5,-.4+.25*k)
marche=p.rev(.2,R2).x
p=Piste()
for b,(r,a) in enumerate(AC):
    for t,g in((0,.95),(.75,.5),(2,.8),(2.75,.5)):p.pose(sat(s('drum_heavy_kick',.8,.4),1.8),V(b,t),g)
    for t in(1,3):p.pose(s('drum_snare_hard',.82,.34),V(b,t),.44,.05)
    for k in range(8):p.pose(sat(corde(r+(12 if k in(3,6,7) else 0),.32,.75,.985),2),V(b,k*.5),.5 if k%2==0 else .38)
    p.pose(essaim([a[1]+12,a[3]+12],4*B,9),V(b,0),.17,(-1)**b*.5)
    if b%4==3:
        for k in range(6):p.pose(s('drum_tom_hi_hard',.95-.06*k,.3),V(b,2.5+k*.25),.44,.5-.2*k)
    if b%8==0:p.pose(s('drum_splash_hard',.85),V(b,0),.36,-.3)
bataille=p.rev(.13,R2).x
TH=[[(0,66,1.5),(1.5,71,.5),(2,74,2)],[(0,73,1),(1,71,1),(2,69,2)],[(0,71,1.5),(1.5,67,.5),(2,74,2)],[(0,73,1.5),(1.5,74,.5),(2,69,2)],[(0,71,1),(1,74,1),(2,76,2)],[(0,78,1.5),(1.5,76,.5),(2,74,1),(3,71,1)],[(0,73,1),(1,76,1),(2,73,1),(3,69,1)],[(0,70,2),(2,66,2)]]
p=Piste()
for b in range(NB):
    for t,m,d in TH[b%8]:
        p.pose(choeur([m],d*B*1.05),V(b,t),.42,-.15);p.pose(lame(m+12,1.6),V(b,t),.24,.35)
        if b>=8:p.pose(flute(m+12,d*B*.95),V(b,t),.26,.1);p.pose(basson(m-12,d*B*.95),V(b,t),.26,-.3)
theme=p.rev(.36,R3).x
def corne(m,d):
    t=T(d);x=sum(2*((hz(m+k)*(t+.004*np.sin(5*t))+k)%1)-1 for k in(-.07,0,.07));return N(f(x,60,900)*(.5+.5*np.minimum(1,t/.25)))*np.minimum(1,t/.06)*np.minimum(1,(d-t)/.2)
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(choeur([r+12,r+19,a[2]],4*B),V(b,0),.42,(-1)**b*.2)
    if b%2==0:p.pose(corne(r,3.4*B),V(b,0),.6);p.pose(corne(r+(1 if b%8==6 else 7),2*B),V(b,2),.3,.3)
    for t in(0,.5,1.5,2,3):p.pose(f(sat(s('bd_boom',.75,.6),1.5),42),V(b,t),.46);p.pose(s('drum_tom_lo_hard',.66,.5),V(b,t),.4,.15)
    for k in(1,3):p.pose(lame(a[3]+24,.8),V(b,k),.12,-.5)
    if b%8==0:p.pose(s('misc_cineboom',.9,3),V(b,0),.5)
boss=p.rev(.25,R3).x
boucle('n_calme',calme,-20);boucle('n_marche',marche,-21,True,56);boucle('n_bataille',bataille,-19,True,72);boucle('n_theme',theme,-22);boucle('n_boss',boss,-19,True,72);print('montagne',L)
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

ve=np.zeros(n)
for lo,hi,fr,ph in((250,900,.11,0),(600,1500,.17,2),(1400,3600,.13,4)):ve+=f(rng.standard_normal(n),lo,hi)*(.35+.65*np.sin(np.pi*fr*t*2+ph)**2)*(900/lo)**.3
si=np.sin(2*np.pi*np.cumsum(620+150*np.sin(2*np.pi*.12*t)+40*np.sin(2*np.pi*.5*t))/SR)*f(np.abs(rng.standard_normal(n)),None,2)*.02
cl=pl([(lame(m,2.2),q,g) for m,q,g in((90,1.5,.07),(93,4.8,.06),(85,8.1,.07),(97,11.2,.05),(90,14.6,.06))])
fond('amb_cimes',reverb(N(ve)*.8+si+cl,.3)[:n])
