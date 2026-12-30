// L'esprit de feu, sculpté d'après un dessin fourni par Lewis (modeles/singe.json, produit par l'atelier).
// Style des esprits : volumes taillés, aplats de couleur en relief, ombres peintes, aucun contour noir ; seul l'élément bouge et brille.
// Repère : pieds à y=0, il regarde vers +z.
import * as T from 'three';
let D=null;const lit=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
function geo(o){const g=new T.BufferGeometry(),p=lit(o.p,Int16Array),q=new Float32Array(p.length);for(let i=0;i<p.length;i++)q[i]=p[i]/32767*o.e;const c=lit(o.c,Uint8Array),l=new Float32Array(c.length),k=new T.Color();for(let i=0;i<c.length;i+=3){k.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,T.SRGBColorSpace);l[i]=k.r;l[i+1]=k.g;l[i+2]=k.b}g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(lit(o.m,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(l,3));g.setIndex(new T.BufferAttribute(lit(o.i,Uint16Array),1));return g}
export async function chargeSinge(){const j=await(await fetch('modeles/singe.json')).json(),G={};for(const k in j)G[k]=geo(j[k]);D=G}
export function creeSinge(){if(!D)return null;const g=new T.Group(),temps={value:0},vent={value:0};
  const peau=new T.MeshLambertMaterial({vertexColors:true});peau.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.24;')};
  const feu=new T.MeshBasicMaterial({vertexColors:true});feu.onBeforeCompile=s=>{s.uniforms.te=temps;s.uniforms.ve=vent;s.vertexShader='uniform float te,ve;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float k=clamp((position.y-.1)/.45,0.,1.2),d=modelMatrix[3][1]*3.;k*=k;transformed.x+=k*(.07*sin(te*7.-position.y*13.+d)+ve*.12);transformed.z+=k*(.05*cos(te*5.6-position.y*11.+d)-abs(ve)*.1);transformed.y*=1.+.05*sin(te*9.+d);')};
  const P=(par,n,m,x=0,y=0,z=0)=>{const o=new T.Mesh(D[n],m);o.position.set(x,y,z);par.add(o);return o},groupe=(x,y,z,par=g)=>{const o=new T.Group();o.position.set(x,y,z);par.add(o);return o};
  P(g,'corps',peau);const tete=groupe(0,1.02,.03);tete.scale.setScalar(1.14);P(tete,'tete',peau);
  const F=[],fl=(par,n,x,y,z,rx,ry,rz,s)=>{const o=P(par,n,feu,x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);F.push([o,s]);return o};
  fl(tete,'mecheD',-.165,.47,.13,0,-.15,.06,1);fl(tete,'mecheD',.2,.47,.12,0,.15,-.1,1.02);
  const B=[-1,1].map(k=>{const b=groupe(k*.15,1,0);b.scale.x=k;P(b,'bras',peau);return b});
  const J=[-1,1].map(k=>{const j=groupe(k*.14,.52,0);const o=groupe(0,0,0,j);o.scale.x=k;P(o,'jambe',peau);fl(o,'genou',.02,-.39,.01,0,0,-.06,1);return j});
  const q=groupe(.08,.56,-.17);P(q,'queue',peau);fl(q,'bout',.53,-.32,-.1,0,0,-1.75,.95);
  // t : temps, v : vitesse, niv : 0 à 2 évolutions, plein : pouvoir prêt
  return{g,maj(t,v=0,niv=0,plein=0){const e=1+.2*niv+.32*plein;temps.value=t*(1+plein*.6);vent.value=-v*.5;F.forEach(([o,s],i)=>o.scale.setScalar(s*(i<2?e:1+(e-1)*.55)));tete.rotation.set(Math.sin(t*2.3)*.05,Math.sin(t*1.1)*.1,Math.sin(t*1.7)*.07);
    B.forEach((b,i)=>{const k=i?1:-1;b.rotation.z=k*(.2+.25*Math.sin(t*3.1+i)+Math.min(.7,v*.7));b.rotation.x=Math.sin(t*2.4+i*2)*.25});J.forEach((j,i)=>{j.rotation.x=.1+Math.sin(t*3.6+i*2.6)*.26+v*.5});q.rotation.y=Math.sin(t*2.2)*.35;q.rotation.x=Math.sin(t*1.6)*.2}}}
