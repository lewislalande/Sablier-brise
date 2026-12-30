// L'esprit de feu, en volume, d'après un dessin fourni par Lewis. Visage et ventre viennent du dessin (tex/singe.webp).
// Repère : pieds à y=0, sommet du crâne vers y=1.6, il regarde vers +z.
import * as T from 'three';
const BRUN='#b67554',PECHE='#ffd9c5',SAUMON='#eba887',SOMBRE='#74503e',QUEUE='#5a3a2b',JAUNE='#f2b848',ORANGE='#f26a14',OREILLE='#ae430a';
let tex=null;const trait=new T.ShaderMaterial({side:T.BackSide,uniforms:{e:{value:.014}},vertexShader:'uniform float e;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*e,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.05,.025,.03,1.);}'});
const mat=(c,o={})=>new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.14,...o}),feu=c=>new T.MeshBasicMaterial({color:c});
// forme lisse agrandie : les normales suivent l'étirement, le trait noir garde la même épaisseur
const boule=(sx,sy,sz,n=20)=>{const g=new T.SphereGeometry(1,n,Math.round(n*.75));g.scale(sx,sy,sz);g.computeVertexNormals();return g};
const cone=(r,h,cou=0)=>{const g=new T.CylinderGeometry(.002,r,h,9,5);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)/h;p.setX(i,p.getX(i)+cou*k*k)}g.computeVertexNormals();return g};
function membre(a,b,r0,r1,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r1,r0,L,10,1),o=new T.Mesh(g,m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());return o}
// projette une moitié de la texture sur la face avant ; le dos reçoit une couleur unie prise au bord
function face(g,x0,x1,y0,y1,moitie,dos){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){let a=(p.getX(i)-x0)/(x1-x0),b=(p.getY(i)-y0)/(y1-y0);if(p.getZ(i)<0){a=dos[0];b=Math.max(b,dos[1])}u.setXY(i,(moitie+Math.max(.012,Math.min(.988,a)))/2,Math.max(.012,Math.min(.988,b)))}return g}
class Flamme{constructor(r,h,n=3){const P=[];for(let i=0;i<=16;i++){const k=i/16;P.push(new T.Vector2(Math.max(.001,r*Math.pow(Math.sin(Math.PI*Math.pow(k,.55)),.9)*(1-.35*k)),k*h))}const g=new T.LatheGeometry(P,14);this.g=g;this.o=g.attributes.position.array.slice();this.h=h;this.r=r;this.d=Math.random()*9;this.grp=new T.Group();this.m=new T.Mesh(g,feu(JAUNE));this.t=new T.Mesh(g,trait);this.grp.add(this.m,this.t);
    this.i=new T.Mesh(boule(r*.52,h*.2,r*.3,12),feu(ORANGE));this.i.position.set(0,h*.27,r*.78);this.pt=new T.Mesh(cone(r*.3,h*.26,r*.3),feu(ORANGE));this.pt.position.set(0,h*.36,r*.74);this.grp.add(this.i,this.pt);
    for(let i=0;i<n;i++){const a=n===2?i*3.14+.1:i*3.14+.1+(i>1?.5:0),c=new T.Mesh(cone(r*.36,h*.5,r*.2*(i%2?1:-1)),feu(JAUNE)),q=new T.Mesh(c.geometry,trait);for(const o of[c,q]){o.position.set(Math.cos(a)*r*.72,h*.3,Math.sin(a)*r*.4-r*.15);o.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.62)}this.grp.add(c,q)}}
  maj(t,vent){const p=this.g.attributes.position.array,o=this.o,h=this.h;for(let i=0;i<p.length;i+=3){const k=o[i+1]/h,w=k*k*this.r;p[i]=o[i]+Math.sin(t*7+k*7+this.d)*w*1.1+vent*w*1.6;p[i+1]=o[i+1]*(1+.06*Math.sin(t*9+this.d));p[i+2]=o[i+2]+Math.cos(t*6+k*5+this.d)*w*.6-w*.5}this.g.attributes.position.needsUpdate=true}}
export function chargeSinge(){tex=new T.TextureLoader().load('tex/singe.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}
export function creeSinge(){const g=new T.Group(),dess=new T.MeshLambertMaterial({map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.2}),F=[];
  const M={brun:mat(BRUN),peche:mat(PECHE),saumon:mat(SAUMON),sombre:mat(SOMBRE),queue:mat(QUEUE),oreille:mat(OREILLE)};
  const pose=(par,m,ombre=true)=>{par.add(m);if(ombre){const q=new T.Mesh(m.geometry,trait);q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale);par.add(q)}return m},
    P=(par,geo,m,x,y,z,rx=0,ry=0,rz=0,om=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return pose(par,o,om)},flamme=(par,r,h,x,y,z,rx,rz,n)=>{const f=new Flamme(r,h,n);f.grp.position.set(x,y,z);f.grp.rotation.set(rx||0,0,rz||0);par.add(f.grp);F.push(f);return f};
  // corps en poire
  const prof=[[.001,.4],[.1,.41],[.19,.47],[.235,.55],[.23,.63],[.185,.74],[.165,.83],[.175,.93],[.15,1.02],[.08,1.08],[.001,1.09]].map(a=>new T.Vector2(a[0],a[1])),gc=new T.LatheGeometry(prof,26);gc.scale(1,1,.82);gc.computeVertexNormals();P(g,face(gc,-.256,.256,.4,1.04,1,[.03,.02]),dess,0,0,0);
  // tête
  const tete=new T.Group();tete.position.set(0,1.0,.02);tete.scale.setScalar(1.14);g.add(tete);const gt=new T.SphereGeometry(1,34,26);{const p=gt.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const j=1+.1*Math.max(0,-y)*(1-Math.abs(y));p.setXYZ(i,x*.31*j,y*.3+.29,z*.27*(1+.08*Math.max(0,-y)))}gt.computeVertexNormals()}
  P(tete,face(gt,-.3,.3,-.01,.6,0,[.03,.6]),dess,0,0,0);
  for(const k of[-1,1]){P(tete,boule(.115,.165,.05),M.brun,k*.37,.27,-.02,0,-k*.35,-k*.18);P(tete,boule(.05,.085,.03,14),M.oreille,k*.385,.255,.03,0,-k*.35,-k*.3,false)}
  // tignasse : mèches saumon derrière, brunes devant
  for(const[x,y,z,h,rx,rz,c]of[[-.02,.55,.02,.24,-.1,-.25,1],[.12,.55,-.02,.3,-.15,-.42,1],[.22,.47,-.02,.3,-.1,-.72,1],[.27,.38,-.04,.22,-.1,-1,1],[-.22,.47,-.03,.2,-.1,.6,1],[-.13,.53,-.06,.2,-.3,.2,1],[.05,.54,-.13,.28,-.6,-.2,1],[.17,.44,-.17,.27,-.8,-.5,1],[-.14,.44,-.17,.25,-.8,.4,1],[0,.34,-.23,.26,-1.2,0,1],[.16,.52,.06,.2,.1,-.5,0],[-.08,.55,.06,.16,.1,.1,0],[.06,.56,.05,.17,.05,-.2,0],[-.2,.45,.05,.14,.1,.55,0]])P(tete,cone(c?.115:.09,h*(c?1.25:.8),(x<0?-1:1)*.05),c?M.saumon:M.brun,x,y-.07,z,rx,0,rz);
  const f1=flamme(tete,.125,.62,-.17,.42,.12,.1,.14,1),f2=flamme(tete,.125,.64,.16,.41,.12,.1,-.1,1);
  // bras : fins, gros poignets, grandes mains
  const B=[-1,1].map(k=>{const b=new T.Group();b.position.set(k*.14,1,0);g.add(b);pose(b,membre([0,0,0],[k*.27,-.22,.03],.036,.034,M.brun));P(b,boule(.09,.095,.085),M.peche,k*.31,-.245,.03);P(b,boule(.105,.085,.06),M.sombre,k*.44,-.25,.03,0,0,-k*.12);
    for(const[y,rz,l]of[[-.2,-.05,.14],[-.25,-.25,.17],[-.3,-.5,.14]]){const d=P(b,new T.CapsuleGeometry(.029,l,4,8),M.sombre,k*(.56+Math.cos(rz)*.02),y,.03,0,0,k*(1.571+rz))}P(b,new T.CapsuleGeometry(.029,.1,4,8),M.sombre,k*.42,-.37,.03,0,0,-k*.12);return b});
  // jambes : genouillères de flammes, grands pieds
  const J=[-1,1].map(k=>{const j=new T.Group();j.position.set(k*.18,.52,.0);g.add(j);const f=flamme(j,.135,.42,0,-.34,.02,0,-k*.12,3);pose(j,membre([0,-.3,0],[0,-.45,0],.062,.055,M.sombre));P(j,boule(.085,.062,.14),M.sombre,k*.02,-.462,.07);for(const x of[-.05,.005,.06])P(j,boule(.034,.036,.05,10),M.sombre,k*.02+x,-.475,.19);return j});
  // queue et sa boule de feu
  const q=new T.Group();q.position.set(.1,.58,-.16);g.add(q);const C=new T.CatmullRomCurve3([[0,0,0],[.2,.07,-.1],[.38,.0,-.14],[.48,-.16,-.12],[.52,-.26,-.1]].map(a=>new T.Vector3(...a)));P(q,new T.TubeGeometry(C,16,.026,8),M.queue,0,0,0);const fq=flamme(q,.16,.5,.53,-.38,-.1,0,-.9,2);
  const base=F.map(f=>f.grp.scale.x);
  // t : temps, v : vitesse, niv : 0 à 2 évolutions, plein : pouvoir prêt
  return{g,maj(t,v=0,niv=0,plein=0){const e=1+.22*niv+.35*plein;F.forEach((f,i)=>{f.maj(t*(1+plein*.7),-v*.4);f.grp.scale.setScalar(base[i]*(i<2?e:1+(e-1)*.7))});tete.rotation.z=Math.sin(t*1.7)*.07;tete.rotation.x=Math.sin(t*2.3)*.05;B.forEach((b,i)=>{const k=i?1:-1;b.rotation.z=k*(.25+.3*Math.sin(t*3.1+i)+Math.min(.7,v*.7));b.rotation.x=Math.sin(t*2.4+i*2)*.25});J.forEach((j,i)=>{j.rotation.x=.12+Math.sin(t*3.6+i*2.6)*.28+v*.5});q.rotation.y=Math.sin(t*2.2)*.35;q.rotation.x=Math.sin(t*1.6)*.2}}}
