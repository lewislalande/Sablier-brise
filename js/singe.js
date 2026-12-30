// L'esprit de feu, sculpté d'après un dessin fourni par Lewis (modeles/singe.json, produit par l'atelier).
// Style des esprits : volumes taillés, aplats de couleur en relief, ombres peintes, aucun contour noir ; seul l'élément bouge et brille.
// Aura commune : liseré de lumière, halo, ailes faites de l'élément, éclats en orbite. Seules les couleurs changent d'un esprit à l'autre.
// Repère : pieds à y=0, il regarde vers +z.
import * as T from 'three';
let D=null;const lit=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
export function geo(o){const g=new T.BufferGeometry(),p=lit(o.p,Int16Array),q=new Float32Array(p.length);for(let i=0;i<p.length;i++)q[i]=p[i]/32767*o.e;const c=lit(o.c,Uint8Array),l=new Float32Array(c.length),k=new T.Color();for(let i=0;i<c.length;i+=3){k.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,T.SRGBColorSpace);l[i]=k.r;l[i+1]=k.g;l[i+2]=k.b}g.setAttribute('position',new T.BufferAttribute(q,3));const n=lit(o.m,Int8Array);for(let i=0;i<n.length;i+=3)if(!n[i]&&!n[i+1]&&!n[i+2])n[i+1]=127;g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setAttribute('color',new T.BufferAttribute(l,3));g.setIndex(new T.BufferAttribute(lit(o.i,Uint16Array),1));return g}
export async function chargeSinge(av=()=>{}){const x=await(await fetch('modeles/singe.json')).text();av(x.length);const j=JSON.parse(x),G={};for(const k in j)G[k]=geo(j[k]);D=G}
let rond=null;function halo(){if(rond)return rond;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createRadialGradient(64,64,4,64,64,64);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.35,'rgba(255,255,255,.42)');d.addColorStop(.7,'rgba(255,255,255,.1)');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,128,128);return rond=new T.CanvasTexture(c)}
const eclat=new T.OctahedronGeometry(.045,0);eclat.scale(.75,1.5,.75);
export function aura(g,c1,c2){const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false},A=new T.Sprite(new T.SpriteMaterial({map:halo(),color:c2,opacity:.5,...add})),B=new T.Sprite(new T.SpriteMaterial({map:halo(),color:c1,opacity:.35,...add}));A.renderOrder=B.renderOrder=-1;A.position.set(0,1,-.25);B.position.set(0,.02,0);g.add(A,B);
  const N=14,I=new T.InstancedMesh(eclat,new T.MeshBasicMaterial({color:c1,...add,opacity:.95}),N),o=new T.Object3D();I.frustumCulled=false;g.add(I);
  return(t,e)=>{const p=1+.07*Math.sin(t*3.2);A.scale.setScalar(2.9*p*(.8+.2*e));A.material.opacity=.3+.16*(e-1)+.05*Math.sin(t*5);B.scale.set(1.5*p,.6*p,1);for(let i=0;i<N;i++){const k=(t*.32+i/N)%1,a=i*2.4+t*(1.1+.3*(i%3)),r=(.8+.22*(i%4)/3)*(1-.35*k)*(.85+.15*e);o.position.set(Math.cos(a)*r,-.1+k*2.1,Math.sin(a)*r);o.rotation.set(0,a*2,0);o.scale.setScalar(Math.sin(k*3.14)*(.7+.5*(i%3)/2)*e);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.instanceMatrix.needsUpdate=true}}
export function creeSinge(){if(!D)return null;const g=new T.Group(),temps={value:0},vent={value:0};
  const peau=new T.MeshLambertMaterial({vertexColors:true});peau.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.24;float li=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=vec3(1.,.42,.08)*li*.8;')};
  const feu=new T.MeshBasicMaterial({vertexColors:true});feu.onBeforeCompile=s=>{s.uniforms.te=temps;s.uniforms.ve=vent;s.vertexShader='uniform float te,ve;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float k=clamp((position.y-.1)/.45,0.,1.2),d=modelMatrix[3][1]*3.;k*=k;transformed.x+=k*(.07*sin(te*7.-position.y*13.+d)+ve*.12);transformed.z+=k*(.05*cos(te*5.6-position.y*11.+d)-abs(ve)*.1);transformed.y*=1.+.05*sin(te*9.+d);')};
  const P=(par,n,m,x=0,y=0,z=0)=>{const o=new T.Mesh(D[n],m);o.position.set(x,y,z);par.add(o);return o},groupe=(x,y,z,par=g)=>{const o=new T.Group();o.position.set(x,y,z);par.add(o);return o};
  P(g,'corps',peau);const tete=groupe(0,1.02,.03);tete.scale.setScalar(1.14);P(tete,'tete',peau);
  const F=[],fl=(par,n,x,y,z,rx,ry,rz,s)=>{const o=P(par,n,feu,x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);F.push([o,s]);return o};
  fl(tete,'mecheD',-.165,.47,.13,0,-.15,.06,1);fl(tete,'mecheD',.2,.47,.12,0,.15,-.1,1.02);
  const B=[-1,1].map(k=>{const b=groupe(k*.15,1,0);b.scale.x=k;P(b,'bras',peau);return b});
  const J=[-1,1].map(k=>{const j=groupe(k*.14,.52,0);const o=groupe(0,0,0,j);o.scale.x=k;P(o,'jambe',peau);fl(o,'genou',.02,-.39,.01,0,0,-.06,1);return j});
  const q=groupe(.08,.56,-.17);P(q,'queue',peau);fl(q,'bout',.53,-.32,-.1,0,0,-1.75,.95);
  // ailes de flammes, trois plumes par côté
  const plume=feu.clone();plume.onBeforeCompile=feu.onBeforeCompile;Object.assign(plume,{transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide});
  const ail=[-1,1].map(k=>{const a=groupe(k*.07,.92,-.17);a.scale.x=k;for(const[r,l,w]of[[-.72,2.35,1.15],[-1.28,2.05,1.05],[-2.0,1.4,.9]]){const o=P(a,'mecheD',plume,0,0,-.02);o.rotation.z=r;o.scale.set(w*1.25,l*1.12,.5)}return a});
  const au=aura(g,'#ffb43c','#ff5a12');
  // t : temps, v : vitesse, niv : 0 à 2 évolutions, plein : pouvoir prêt
  return{g,maj(t,v=0,niv=0,plein=0){const e=1+.2*niv+.32*plein;temps.value=t*(1+plein*.6);au(t,e);ail.forEach((a,i)=>{const k=i?1:-1;a.rotation.y=k*(.18+.34*Math.sin(t*(6+3*plein)));a.scale.set(k*(.8+.2*e),.8+.2*e,1)});vent.value=-v*.5;F.forEach(([o,s],i)=>o.scale.setScalar(s*(i<2?e:1+(e-1)*.55)));tete.rotation.set(Math.sin(t*2.3)*.05,Math.sin(t*1.1)*.1,Math.sin(t*1.7)*.07);
    B.forEach((b,i)=>{const k=i?1:-1;b.rotation.z=k*(.2+.25*Math.sin(t*3.1+i)+Math.min(.7,v*.7));b.rotation.x=Math.sin(t*2.4+i*2)*.25});J.forEach((j,i)=>{j.rotation.x=.1+Math.sin(t*3.6+i*2.6)*.26+v*.5});q.rotation.y=Math.sin(t*2.2)*.35;q.rotation.x=Math.sin(t*1.6)*.2}}}
