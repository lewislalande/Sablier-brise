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


def cri_mammouth():
    d=2.1;u=T(d);fr=150+330*np.minimum(1,u/.22)**.7*(1-.35*np.maximum(0,(u-1.2)/.9))+14*np.sin(2*np.pi*27*u);p=np.cumsum(fr)/SR;x=f(2*(p%1)-1,180,4200)+.5*f(2*((p*.5)%1)-1,60,900)+.25*f(rng.standard_normal(len(u)),900,3500);return reverb(sat(N(x*(.7+.3*np.sin(2*np.pi*24*u)))*np.minimum(1,u/.05)*np.minimum(1,(d-u)/.6),2),.4,R3)
ecrit('cri_mammouth',cri_mammouth(),-2)
