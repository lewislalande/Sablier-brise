# Atelier de sculpture commun aux esprits : volumes fondus, couleurs en aplats posées en relief, ombres douces peintes.
import numpy as np, json, base64
from scipy.ndimage import map_coordinates, distance_transform_edt
from skimage.measure import marching_cubes
from skimage.draw import polygon2mask
import fast_simplification as fs
sm=lambda a,b,k:np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**2/(4*k)
sx=lambda a,b,k:-sm(-a,-b,k)
hexa=lambda c:np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])
def courbe(P,n=6):
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=Q[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
class Bloc:
    brut=False
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,float);s.h=h;s.ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];s.X,s.Y,s.Z=np.meshgrid(*s.ax,indexing='ij');s.sol=[]
    def ell(s,c,r,rz=0,ry=0,rx=0):
        x,y,z=s.X-c[0],s.Y-c[1],s.Z-c[2]
        if rz:C,S=np.cos(rz),np.sin(rz);x,y=C*x+S*y,-S*x+C*y
        if ry:C,S=np.cos(ry),np.sin(ry);x,z=C*x-S*z,S*x+C*z
        if rx:C,S=np.cos(rx),np.sin(rx);y,z=C*y+S*z,-S*y+C*z
        k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)+1e-9;k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)+1e-9
        return k0*(k0-1)/k1
    # mèche : suite de points (x,y,z,rayon), adoucie ; plat écrase la profondeur
    def meche(s,P,plat=1,n=5):
        P=courbe(P,n);P[:,3]=np.maximum(P[:,3],.002);d=np.full(s.X.shape,9.)
        for a,b in zip(P[:-1],P[1:]):
            v=b[:3]-a[:3];v2=v.copy();v2[2]*=plat;L=v2@v2+1e-12;x,y,z=s.X-a[0],s.Y-a[1],(s.Z-a[2])*plat
            t=np.clip((x*v2[0]+y*v2[1]+z*v2[2])/L,0,1);d=np.minimum(d,np.sqrt((x-t*v2[0])**2+(y-t*v2[1])**2+(z-t*v2[2])**2)-(a[3]+t*(b[3]-a[3])))
        return d
    def plan(s,p,n):n=np.array(n,float);n/=np.linalg.norm(n);return(s.X-p[0])*n[0]+(s.Y-p[1])*n[1]+(s.Z-p[2])*n[2]
    def poly(s,P,lisse=0,sym=False):
        P=np.array(P,float)
        if lisse:P=courbe(np.vstack([P,P[:1]]),lisse)
        q=4;e=s.h/q;nx,ny=len(s.ax[0])*q,len(s.ax[1])*q;m=polygon2mask((nx,ny),(P-s.lo[:2])/e)
        if sym:Q=P*[-1,1];m=m|polygon2mask((nx,ny),(Q-s.lo[:2])/e)
        d=(distance_transform_edt(~m)-distance_transform_edt(m))*e
        return d[::q,::q][:,:,None]
    def trait(s,P,r,n=8):
        P=courbe(P,n);x,y=s.X[:,:,0],s.Y[:,:,0];d=np.full(x.shape,9.)
        for a,b in zip(P[:-1],P[1:]):
            v=b-a;t=np.clip(((x-a[0])*v[0]+(y-a[1])*v[1])/(v@v+1e-12),0,1);d=np.minimum(d,np.hypot(x-a[0]-t*v[0],y-a[1]-t*v[1]))
        return d[:,:,None]-r
    # aplat de couleur posé en relief sur un volume
    def aplat(s,base,reg,ep,dz=0,k=.006):return sx(sx(base-ep,reg,k),dz-s.Z,k)
    def ajoute(s,d,c,tri,c2=None,ao=1):s.sol.append((np.broadcast_to(d,s.X.shape),hexa(c),hexa(c2 or c),tri,ao))
    def fini(s):
        tout=np.minimum.reduce([a[0] for a in s.sol]);V=[];F=[];C=[];N=[];k=0;G=np.gradient(tout,s.h)
        for d,c,c2,tri,ao in s.sol:
            v,f,_,_=marching_cubes(d.astype(np.float32),0);f=f[:,::-1]
            if len(f)>tri:v,f=fs.simplify(np.ascontiguousarray(v,dtype=np.float32),np.ascontiguousarray(f,dtype=np.int32),target_reduction=1-tri/len(f),agg=5)
            g=np.gradient(d,s.h);n=np.stack([map_coordinates(q,v.T,order=1) for q in g],1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
            a=v[f[:,0]];w=np.cross(v[f[:,1]]-a,v[f[:,2]]-a)
            if (w*n[f[:,0]]).sum()<0:f=f[:,::-1]
            o=np.zeros(len(v))
            for e,p in((.02,.35),(.05,.35),(.1,.3)):o+=p*np.clip((e-map_coordinates(tout,(v+n*e/s.h).T,order=1,mode='nearest'))/e,0,1)
            y=v[:,1];t=((y-y.min())/(np.ptp(y)+1e-9))[:,None];col=(c2*(1-t)+c*t)*(1-ao*.62*o[:,None]*np.array([.8,1,1.05]))
            V.append(v*s.h+s.lo);N.append(n);C.append(np.clip(col,0,1));F.append(f+k);k+=len(v)
        V,N,C,F=map(np.vstack,(V,N,C,F));
        if s.brut:return V,C,F
        e=float(np.abs(V).max());b=lambda a:base64.b64encode(a.tobytes()).decode()
        return{'n':len(V),'f':len(F),'e':e,'p':b(np.round(V/e*32767).astype('<i2')),'m':b(np.round(N*127).astype('i1')),'c':b(np.round(C*255).astype('u1')),'i':b(F.astype('<u2'))}
