import sys;sys.path.insert(0,'/home/claude/outils')
from studio import *
BPM=112;B=60/BPM;NB=16;L=NB*4*B;NL=int(L*SR)
class Piste:
    def __init__(s):s.x=np.zeros((NL,2))
    def pose(s,x,t,g=1,pan=0):
        i=int(t*SR)%NL;x=np.asarray(x)*g;a=(pan+1)*np.pi/4;c,d=np.cos(a),np.sin(a)
        while len(x):k=min(len(x),NL-i);s.x[i:i+k,0]+=x[:k]*c;s.x[i:i+k,1]+=x[:k]*d;x=x[k:];i=0   # la traîne revient au début : boucle sans couture
    def rev(s,w,r):
        for c in(0,1):
            q=np.roll(r,37*c)*(1 if c else .97);y=np.fft.irfft(np.fft.rfft(s.x[:,c])*np.fft.rfft(np.pad(q,(0,max(0,NL-len(q))))[:NL]),NL);s.x[:,c]+=y/(np.abs(y).max()+1e-9)*w*np.abs(s.x).max()
        return s
hz=lambda m:440*2**((m-69)/12)
def corde(m,d=1.6,br=.5,g=.996):  # corde pincée (luth)
    from scipy.signal import lfilter
    p=SR/hz(m)-.3;n=int(d*SR);N0=int(p);q=p-N0;b=f(rng.standard_normal(N0),None,900+5200*br);b-=b.mean();x=np.zeros(n);x[:N0]=b
    a=np.zeros(N0+3);a[0]=1;a[N0:N0+3]=-g*np.convolve([.7,.3],[1-q,q]);y=f(lfilter([1],a,x),70);return y/(np.abs(y).max()+1e-9)*env(n,.001,d,2.5)
def nappe(ms,d,br=700):
    t=T(d+1.2);y=np.zeros(len(t))
    for m in ms:
        for k in(-.07,0,.06):fr=hz(m+k);y+=2*((fr*t+rng.random())%1)-1
    e=np.minimum(1,t/.7)*np.minimum(1,np.maximum(0,(d+1.2-t)/1.2));return N(f(y,120,br,2))*e
def choeur(ms,d):
    t=T(d+1);y=np.zeros(len(t))
    for m in ms:
        for k in(-.1,.02,.11):fr=hz(m+k)*(1+.004*np.sin(2*np.pi*(4.7+k)*t+k*9));ph=np.cumsum(fr)/SR;y+=sum(np.sin(2*np.pi*ph*h)/h for h in range(1,9))
    y=f(y,300,900)*1.+f(y,900,1500)*.8+f(y,2300,3200)*.45;return N(y)*np.minimum(1,t/.35)*np.minimum(1,np.maximum(0,(d+1-t)/1))
def flute(m,d):t=T(d+.25);v=hz(m)*(1+.006*np.minimum(1,t*2)*np.sin(2*np.pi*5.2*t));p=np.cumsum(v)/SR;return(np.sin(2*np.pi*p)+.28*np.sin(4*np.pi*p)+.1*np.sin(6*np.pi*p)+.05*N(f(rng.standard_normal(len(t)),1500,5000)))*np.minimum(1,t/.06)*np.minimum(1,np.maximum(0,(d+.25-t)/.25))
if '--juste' in sys.argv:
    for m in(50,62,69,81,86):
        x=corde(m,1.6);X=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<19));k=int(hz(m)*(1<<19)/SR);z=slice(int(k*.94),int(k*1.06));print(m,'écart en centièmes',round(1200*np.log2((np.argmax(X[z])+z.start)*SR/(1<<19)/hz(m)),1))
    sys.exit()
# ré mineur : Dm Sib Fa Do | Dm Sib Solm La, deux fois
AC=[(38,[50,57,62,65]),(34,[50,58,62,65]),(41,[48,57,60,65]),(36,[48,55,60,64]),(38,[50,57,62,65]),(34,[50,58,62,65]),(43,[50,55,58,62]),(33,[49,57,61,64])]*2
V=lambda b,t:(b*4+t)*B
# 1. le calme : nappe et luth
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(nappe(a,4*B),V(b,0),.32,(-1)**b*.2);p.pose(corde(r+12,2.4,.3),V(b,0),.75)
    if b%2:p.pose(corde(r+19,1.4,.3),V(b,2.5),.4)
    for k,i in enumerate([0,2,1,3,2,1,3,2]):
        if k:p.pose(corde(a[i]+(12 if (b+k)%5==0 else 0),1.3,.45),V(b,k*.5)+.006*rng.standard_normal(),.4+.1*rng.random(),.35*np.sin(k*1.7))
calme=p.rev(.3,R3).x
# 2. la marche : tambours sourds et grelots
p=Piste();s=lambda n,q=1,d=None:N(S(n,q,0,d))
for b in range(NB):
    for t,g in((0,1),(1.5,.55),(2,.8),(3.5,.5)):p.pose(E1:=s('drum_tom_lo_soft',.82,.6),V(b,t),.75*g,-.1)
    for t in(1,3):p.pose(s('tabla_ghe3',.9,.4),V(b,t),.45,.25)
    for k in range(8):p.pose(f(s('hat_gem',1,.09),4000),V(b,k*.5),.11+.06*(k%2),.4)
    if b%4==3:
        for k in range(4):p.pose(s('tabla_te1',.9+.08*k,.2),V(b,3+k*.25),.4+.08*k,-.4+.25*k)
marche=p.rev(.12,R2).x
# 3. la bataille : grosse caisse, caisse claire, basse qui galope
p=Piste()
for b,(r,a) in enumerate(AC):
    for t in(0,.75,2,2.75):p.pose(sat(s('drum_heavy_kick',.85,.35),1.8),V(b,t),.85 if t in(0,2) else .5)
    for t in(1,3):p.pose(s('drum_snare_hard',.82,.35),V(b,t),.5,.05);p.pose(s('drum_tom_mid_hard',.8,.35),V(b,t),.45,-.2)
    for k in range(8):
        for q,g in((0,.5),(.25,.0 if k%2 else .3)):
            if g:x=corde(r+(12 if k in(3,6) else 0),.35,.8,.985);p.pose(sat(x,2),V(b,k*.5+q),g)
    if b%8==7:
        for k in range(8):p.pose(s('drum_tom_hi_hard' if k<4 else 'drum_tom_mid_hard',.95-.04*k,.3),V(b,2+k*.25),.5+.05*k,-.5+.13*k)
    if b%8==0:p.pose(s('drum_splash_hard',.8),V(b,0),.4,.3)
bataille=p.rev(.1,R2).x
# 4. le thème : flûte, puis cordes à l'octave
p=Piste()
TH=[[(0,69,1.5),(1.5,65,.5),(2,62,1),(3,64,1)],[(0,65,2),(2,62,1),(3,58,1)],[(0,60,1),(1,65,1),(2,69,1.5),(3.5,67,.5)],[(0,67,2),(2,64,1),(3,60,1)],[(0,69,1),(1,70,.5),(1.5,69,.5),(2,65,1),(3,62,1)],[(0,65,1.5),(1.5,67,.5),(2,70,2)],[(0,70,1),(1,67,1),(2,62,1),(3,67,1)],[(0,69,2.5),(2.5,64,.5),(3,61,1)]]
for b in range(NB):
    for t,m,d in TH[b%8]:
        if b<8:p.pose(flute(m+12,d*B*.95),V(b,t),.4,-.15)
        p.pose(corde(m+12,1.2,.6),V(b,t),.4,.25)
        if b>=8:
            for k in range(int(d*4)):p.pose(corde(m+(12 if k%2==0 else 0),.3,.85,.985),V(b,t+k*.25),.42,-.35+.7*(k%2))
theme=p.rev(.28,R3).x
# 5. Grondecorne : chœur grave, cuivres sourds, tambours de guerre
p=Piste()
for b,(r,a) in enumerate(AC):
    p.pose(choeur([r+12,r+19,a[2]],4*B),V(b,0),.5,(-1)**b*.15)
    for t,d in((0,.7),(1.5,.4),(2,.9),(3.5,.4)):
        t_=T(d*B+.15);w=sat(sum(2*((hz(r+o+q)*t_+o)%1)-1 for o in(0,12,7) for q in(-.05,.05))/6,3);p.pose(f(w,60,1900)*np.minimum(1,t_/.03)*np.minimum(1,(d*B+.15-t_)/.15),V(b,t),.4)
    for t in(0,1.5,2,3,3.5):p.pose(f(sat(s('bd_boom',.8,.6),1.5),45),V(b,t),.45,0);p.pose(s('drum_tom_lo_hard',.7,.5),V(b,t),.4,.1)
    if b%4==0:p.pose(s('misc_cineboom',1.2,3),V(b,0),.5)
boss=p.rev(.25,R3).x
AV=.12
def boucle(nom,x,rms,mono=False,br=88):
    k=int(AV*SR);x=np.vstack([x[-k:],x,x[:int(.25*SR)]]);x=np.stack([f(x[:,c],35) for c in(0,1)],1);
    if mono:x=x.mean(1)
    m=10**(rms/20)/np.sqrt((x**2).mean());x=np.tanh(x*m*1.05);ecrit('m_'+nom,x,-1.5,br,stereo=True,rms=rms)
boucle('calme',calme,-20);boucle('marche',marche,-21,True,64);boucle('bataille',bataille,-19,True,72);boucle('theme',theme,-22);boucle('boss',boss,-19,True,72)
print('boucle',L,sum(tot.values())//1000,'ko')
