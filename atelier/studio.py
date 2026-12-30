# Atelier sonore : chaque son = attaque + corps + traîne, à partir d'enregistrements CC0 (Sonic Pi / Freesound) et de synthèse.
import numpy as np,subprocess,os,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=44100;SRC='/home/claude/sonsrc/sp/etc/samples/';OUT='/home/claude/survivor/audio/';rng=np.random.default_rng(7);_c={}
def S(n,ton=1,deb=0,dur=None,rev=False):
    if n not in _c:_c[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SRC+n+'.flac','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
    x=_c[n]
    x=x/(np.abs(x).max()+1e-9);i=np.arange(int(deb*SR),len(x)-1,ton);x=np.interp(i,np.arange(len(x)),x)
    if dur:x=x[:int(dur*SR)];k=min(len(x),int(.012*SR));x=x.copy();x[-k:]*=np.linspace(1,0,k)
    return x[::-1] if rev else x
def T(d):return np.arange(int(d*SR))/SR
def bruit(d):return rng.standard_normal(int(d*SR))
def f(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,min(hi,SR*.49),'lp',fs=SR,output='sos'),x)
    return x
def balaye(x,a,b,q=1.2,p=1):  # passe-bande dont la fréquence glisse de a à b
    n=len(x);y=np.zeros(n);l=bd=0.;fr=a*(b/a)**(np.linspace(0,1,n)**p);g=2*np.sin(np.pi*np.minimum(fr,SR/7)/SR)
    for i in range(n):l+=g[i]*bd;h=x[i]-l-bd/q;bd+=g[i]*h;y[i]=bd
    return y
def env(n,a=.002,d=.2,c=4):t=np.arange(n)/SR;return np.minimum(1,t/max(a,1e-5))*np.exp(-np.maximum(0,t-a)*c/d)
def cloche(n):return np.sin(np.linspace(0,np.pi,n))
def sinus(a,b,d,p=1):t=T(d);fr=b+(a-b)*np.exp(-t/(d*.18*p));return np.sin(2*np.pi*np.cumsum(fr)/SR)
def mix(*L):
    n=max(int(t*SR)+len(x) for x,g,t in L);y=np.zeros(n)
    for x,g,t in L:i=int(t*SR);y[i:i+len(x)]+=x*g
    return y
def salle(d=1.2,lo=250,hi=6500):n=int(d*SR);return f(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*6.9/d),lo,hi)
R1,R2,R3=salle(.5),salle(1.4),salle(2.8,180,5000)
def reverb(x,w=.2,r=None):
    r=R2 if r is None else r;y=fftconvolve(x,r);y/=np.abs(y).max()+1e-9;z=np.zeros(len(y));z[:len(x)]=x;return z+y*w*np.abs(x).max()
def sat(x,k=2):return np.tanh(x*k)/np.tanh(k)
def cristal(fr,d,n=7,s=1.0):
    t=T(d);y=np.zeros(len(t))
    for i,r in enumerate([1,2.76,5.4,8.93,1.51,3.9,6.7][:n]):
        if fr*r<16000:y+=np.sin(2*np.pi*fr*r*t+rng.random()*6)*np.exp(-t*(3+2.6*i)/d*s)/(1+i*.7)
    return y
def grains(d,n,a,b,l=.03):  # pluie de petits éclats
    y=np.zeros(int((d+.2)*SR))
    for _ in range(n):
        q=rng.random()**1.6*d;g=cristal(a*(b/a)**rng.random(),l*(1+2*rng.random()),3)*(.3+.7*rng.random())*(1-.7*q/d);i=int(q*SR);y[i:i+len(g)]+=g
    return y
def electr(d,dens=90,coupe=1800):  # grésillement : impulsions serrées et irrégulières
    n=int(d*SR);y=np.zeros(n);i=0
    while i<n:y[i]=rng.choice([-1,1])*(.4+.6*rng.random());i+=int(SR/(dens*(.3+1.8*rng.random())))
    h=f(rng.standard_normal(int(.006*SR))*np.exp(-np.linspace(0,6,int(.006*SR))),coupe);y=fftconvolve(y,h)[:n]
    p=2*np.abs((T(d)*dens*.9)%1-.5)*2-1;return y/(np.abs(y).max()+1e-9)+.35*f(np.sign(p)*np.abs(p)**.3,400,5000)
def flammes(d,lo=90,hi=2600):
    n=int(d*SR);b=f(rng.standard_normal(n),lo,hi);m=f(rng.standard_normal(n),None,14);m/=np.abs(m).max()+1e-9;cr=np.zeros(n)
    for _ in range(int(34*d)):
        i=int(rng.random()*(n-600));cr[i:i+300]+=rng.standard_normal(300)*np.exp(-np.linspace(0,7,300))*rng.random()
    b/=np.abs(b).max();return b*(.62+.38*m)+.5*f(cr,1800)
def vent(d,a=300,b=900,q=2.2):n=int(d*SR);m=np.sin(2*np.pi*.9*T(d)+1);fr=(a+b)/2+(b-a)/2*m;x=rng.standard_normal(n);y=np.zeros(n);l=bd=0.;g=2*np.sin(np.pi*fr/SR)
def vent(d,a=300,b=900,q=2.2):
    n=int(d*SR);t=T(d);fr=(a+b)/2+(b-a)/2*np.sin(2*np.pi*.9*t+1);x=rng.standard_normal(n);y=np.zeros(n);l=bd=0.;g=2*np.sin(np.pi*fr/SR)
    for i in range(n):l+=g[i]*bd;h=x[i]-l-bd/q;bd+=g[i]*h;y[i]=bd
    return y/(np.abs(y).max()+1e-9)
N=lambda x:x/(np.abs(x).max()+1e-9)
tot={}
def ecrit(nom,x,niveau=-3,br=80,stereo=None,rms=None):
    x=np.asarray(x,float)
    if stereo is None:
        k=np.where(np.abs(x)>1e-3*np.abs(x).max())[0];x=x[max(0,k[0]-20):k[-1]+200];m=min(len(x),int(.02*SR));x[-m:]*=np.linspace(1,0,m)
    g=10**(niveau/20)/(np.abs(x).max()+1e-9)
    if rms is not None:g=min(g,10**(rms/20)/np.sqrt((x**2).mean()))
    x=(x*g).astype('<f4');c=1 if x.ndim==1 else 2
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(c),'-i','-','-ar',str(SR),'-b:a',f'{br}k',OUT+nom+'.mp3'],input=x.tobytes(),check=True);tot[nom]=os.path.getsize(OUT+nom+'.mp3')
