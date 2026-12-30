// Les gestes des esprits. Trois états se superposent : le vol, la garde quand le pouvoir est prêt, l'attaque.
// a : bras vers l'avant (0 à 1) · h : bras levé (-1 à 1) · A = {coup, bras, ulti} : secondes depuis la dernière attaque, bras qui frappe, secondes depuis le pouvoir
const li=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),dou=x=>x*x*(3-2*x),S=Math.sin,PI=Math.PI;
// une attaque : on arme, on frappe, on revient
const frappe=q=>q<.28?-dou(q/.28):q<.5?-1+2*dou((q-.28)/.22):1-dou((q-.5)/.5);
export const STYLES={
  // le singe jette ses boules de feu à bout de bras, l'une après l'autre ; prêt, il se frappe la poitrine et brandit les poings
  feu:{dur:.34,coup(q,m,P){const f=frappe(q),g=m?1:-1;P.a[m]=.15+.95*Math.max(0,f)-.35*Math.max(0,-f);P.h[m]=.55*Math.max(0,-f)+.1;P.a[1-m]=-.25*f;P.h[1-m]=.2;P.ry=-g*.55*f;P.rx=.28*Math.max(0,f);P.y=.12*Math.max(0,f)},
    garde(t,P){const c=t%2.4;if(c<1.3){const b=S(t*17);P.a=[.95,.95];P.h=[.1+.5*Math.max(0,b),.1+.5*Math.max(0,-b)];P.plie=1;P.rx=-.12}else{const b=S(t*9);P.a=[.1,.1];P.h=[.95+.2*b,.95-.2*b];P.rz=.1*b}P.y=.12*Math.abs(S(t*8.5));P.jambes=.5},
    ulti(q,P){const s=dou(li(q,.0,.3)),b=dou(li(q,.3,.42));P.a=[.1+.9*b,.1+.9*b];P.h=[1.15*s-1.35*b,1.15*s-1.35*b];P.y=.75*S(PI*li(q,.05,.5));P.rx=-.35*s+1.0*b*(1-li(q,.7,1))}},
  // le bélier charge tête baissée, puis lève les sabots pour dresser la glace
  givre:{dur:.42,coup(q,m,P){const f=frappe(q);P.rx=.75*Math.max(0,f)-.3*Math.max(0,-f);P.tete=.5*f;P.a=[-.35*f,-.35*f];P.h=[.2,.2];P.z=.35*Math.max(0,f);P.jambes=-.6*f},
    garde(t,P){const b=S(t*5.2),p=Math.max(0,b);P.a=[.55,.55];P.h=[.75*p,.75*p];P.rx=.18-.3*p;P.tete=.3*S(t*10.4);P.y=.1*p;P.gratte=1},
    ulti(q,P){const s=dou(li(q,0,.32)),b=dou(li(q,.34,.44));P.a=[.5+.4*b,.5+.4*b];P.h=[1.2*s-1.6*b,1.2*s-1.6*b];P.rx=-.45*s+1.15*b*(1-li(q,.75,1));P.tete=.5*b;P.y=.6*S(PI*li(q,.05,.48))}},
  // le lièvre enchaîne les directs et danse comme un boxeur
  foudre:{dur:.26,coup(q,m,P){const u=(q*2)%1,n=q<.5?m:1-m,f=S(PI*u);P.a[n]=.35+.75*f;P.h[n]=.12+.1*f;P.a[1-n]=.55;P.h[1-n]=.3;P.plie=1-f;P.ry=(n?-1:1)*.5*f;P.rx=.2*f;P.jambes=.5*f},
    garde(t,P){const u=(t*3.2)%1,n=Math.floor(t*3.2)%2,f=u<.45?S(PI*u/.45):0;P.a=[.6,.6];P.h=[.32,.32];P.a[n]+=.45*f;P.h[n]-=.15*f;P.plie=1;P.ry=(n?-1:1)*.32*f+.15*S(t*2.1);P.rz=.1*S(t*6.4);P.y=.16*Math.abs(S(t*6.4));P.x=.12*S(t*3.2);P.jambes=.35*S(t*12.8)},
    ulti(q,P){const s=dou(li(q,0,.22)),b=li(q,.3,.36)*(1-li(q,.8,1));P.a=[.1,.1];P.h=[1.25*s,1.25*s*(1-b)-.3*b];P.a[1]+=.4*b;P.y=.95*S(PI*li(q,.03,.62));P.ry=PI*2*dou(li(q,.05,.36));P.rz=.18*b}},
  // la chouette fauche d'un tour complet, ailes ouvertes
  vent:{dur:.46,coup(q,m,P){const u=dou(q);P.ry=(m?1:-1)*PI*2*u;P.a=[.12,.12];P.h=[.32,.32];P.rx=.18*S(PI*q);P.y=.14*S(PI*q);P.ouvre=S(PI*q)},
    garde(t,P){const b=S(t*3.1);P.a=[.45+.45*b,.45-.45*b];P.h=[.35+.3*S(t*3.1+1.2),.35+.3*S(t*3.1-1.2)];P.ry=.55*S(t*3.1+.4);P.rz=.16*S(t*3.1);P.y=.12*S(t*6.2);P.ouvre=.6},
    ulti(q,P){const s=li(q,.02,.7);P.ry=PI*6*dou(s);P.a=[0,0];P.h=[.35+.6*S(PI*s),.35+.6*S(PI*s)];P.y=1.05*S(PI*li(q,.02,.75));P.ouvre=1;P.rx=-.15*S(PI*s)}}};
export const DULTI=.95;
const vide=()=>({a:[0,0],h:[0,0],rx:0,ry:0,rz:0,x:0,y:0,z:0,tete:0,jambes:0,plie:0,ouvre:0,gratte:0});
const mele=(A,B,k)=>{if(k<=0)return A;for(const c in A){if(Array.isArray(A[c])){A[c][0]+=(B[c][0]-A[c][0])*k;A[c][1]+=(B[c][1]-A[c][1])*k}else A[c]+=(B[c]-A[c])*k}return A};
// B : bras, J : jambes [gauche, droite] · tete, g : le corps entier · ail : ailes
export function gestes(el,o,t,v,plein,A){const{B,J,tete,g,ail}=o,Y=STYLES[el];
  // en vol : bras qui planent, puis plaqués en arrière quand il file
  const P=vide();for(const i of[0,1]){P.h[i]=.12+.2*S(t*3.1+i*1.4);P.a[i]=.12+.14*S(t*2.4+i*2)-.55*v}P.rx=.55*v;P.jambes=0;
  if(plein>.02){const Q=vide();Y.garde(t,Q);mele(P,Q,plein)}
  let f=0;if(A&&A.coup<Y.dur){const Q=vide(),q=A.coup/Y.dur;Y.coup(q,A.bras?1:0,Q);f=Math.min(1,q*9,(1-q)*5);mele(P,Q,f)}
  let u=0;if(A&&A.ulti<DULTI){const Q=vide(),q=A.ulti/DULTI;Y.ulti(q,Q);u=Math.min(1,q*12,(1-q)*6);mele(P,Q,u)}
  g.rotation.set(P.rx,P.ry%(PI*2),P.rz);g.position.x=P.x;g.position.z=P.z;g.position.y+=P.y;
  tete.rotation.set(S(t*2.3)*.05+P.tete-P.rx*.55,S(t*1.1)*.1*(1-plein),S(t*1.7)*.07);
  B.forEach((b,i)=>{const k=i?1:-1;b.rotation.order='YZX';b.rotation.set(0,-k*1.45*P.a[i],k*(.2+1.25*P.h[i]));const n=1+.4*Math.max(f,u)+.22*plein;b.scale.set(k*n*(1-.3*P.plie*(1-Math.min(1,Math.max(0,P.a[i]-.6)*2.5))+.12*P.ouvre),n*(1+.1*P.ouvre),n)});
  J.forEach((j,i)=>{j.rotation.x=.1+S(t*3.6+i*2.6)*.26*(1-.5*plein)+v*.7+(i?-1:1)*P.jambes*.8-(P.gratte&&i?.5*Math.max(0,S(t*10.4)):0);j.rotation.z=(i?1:-1)*.22*plein});
  if(ail&&(f||u||plein))ail.forEach((a,i)=>{a.rotation.y+=(i?1:-1)*-.35*Math.max(u,f*.6)*(i?1:1)})}
