// Les sorts ont le même style que les esprits : des volumes sculptés, trois tons francs, qui jaillissent puis se rétractent.
// Rien n'est transparent : on voit toujours la horde, et la carte graphique respire. Pièces : modeles/sorts.json, produit par l'atelier.
import * as T from 'three';
import {geo} from './singe.js';
const R=Math.random,TAU=Math.PI*2,NP=40;
// sombre, franc, clair
const TONS={feu:['#d9480a','#ff8a18','#ffec8c'],coeur:['#ff7c14','#ffbe34','#fff6c4'],givre:['#2a6fd0','#74ccff','#f4feff'],foudre:['#5a22b8','#ab66ff','#fff2a4'],vent:['#0f8a70','#4ce2b0','#ecfff4'],fumee:['#33262f','#59454e','#8a727a'],or:['#b06c12','#ffcf4e','#fffbe0'],fer:['#3e4254','#9aa3ba','#f4f7ff'],ombre:['#0f3d2c','#3fbf86','#d8ffe9'],temps:['#5a3aa0','#d19bff','#fff0ff'],neige:['#7fa6d8','#d6eaff','#ffffff'],orage:['#33305e','#5f5a9c','#a99ee0'],vapeur:['#6f95b4','#b9d6e6','#f0f8fb']};
// au sol, une trace sombre et mate : le rouge vif reste réservé au danger
export const SOL={feu:'#4a2212',givre:'#2a6fb8',foudre:'#3c1a72',vent:'#12594c','':'#33262f'};
const C1=new T.Color(),H={};
// à quel élément une couleur fait penser
export function genre(c){const C=c.isColor?c:C1.set(c);C.getHSL(H,T.SRGBColorSpace);const h=H.h*360;return H.s<.35?'':h>12&&h<56?'feu':h>182&&h<224?'givre':h>252&&h<292?'foudre':h>135&&h<176?'vent':''}
export class Formes{
  constructor(sc,G){this.L=[];this.ech=1;this.foule=1;this.hx=this.hz=1e6;this.pal=Array.from({length:NP*3},()=>new T.Color('#fff'));this.ids={};this.np=0;this.u={time:{value:0},pal:{value:this.pal}};for(const k in TONS)this.ton(k);this.m={};
    const cr=new T.LatheGeometry([[0,-.04],[.34,0],[.5,.3],[.2,.78],[0,1]].map(p=>new T.Vector2(...p)),6).toNonIndexed(),lz=new T.Shape();[[-.16,0],[.05,.36],[-.14,.36],[.1,.72],[-.03,.7],[.1,1],[.2,.56],[.06,.58],[.25,.2],[.09,.22],[.17,0]].forEach(p=>lz.lineTo(...p));const ez=new T.ExtrudeGeometry(lz,{depth:.12,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1});ez.translate(-.02,0,-.06);
    const go=new T.OctahedronGeometry(.5,0);go.scale(.6,1,.6);
    for(const[k,g,n,f]of[['flamme',G.flamme,900,0],['boule',G.boule,170,0],['volute',G.volute,320,1],['lame',G.lame,230,2],['bouffee',G.bouffee,150,3],['cristal',cr,900,4],['eclat',ez,260,5]]){g.computeVertexNormals();const n0=g.attributes.position.count;if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(n0*3).fill(1),3));
      const q=g.clone(),a=new T.InstancedBufferAttribute(new Float32Array(n*2),2);a.setUsage(T.DynamicDrawUsage);q.setAttribute('aQ',a);
      const m=new T.InstancedMesh(q,new T.ShaderMaterial({uniforms:{...this.u,f:{value:f}},side:f>4?T.DoubleSide:T.FrontSide,vertexShader:`attribute vec2 aQ;attribute vec3 color;uniform float time,f;uniform vec3 pal[${NP*3}];varying vec3 a,b,c,n,v;varying float y,o;
void main(){vec3 p=position;y=p.y;o=color.r;int i=int(aQ.x+.5)*3;a=pal[i];b=pal[i+1];c=pal[i+2];float k=max(0.,p.y);if(f<.5){p.x+=k*k*.13*sin(time*13.-p.y*7.+aQ.y);p.z+=k*k*.10*cos(time*11.-p.y*6.+aQ.y*1.7);}
vec4 w=instanceMatrix*vec4(p,1.);n=mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader:`varying vec3 a,b,c,n,v;varying float y,o;uniform float f;void main(){vec3 N=normalize(n);${f>4?'if(!gl_FrontFacing)N=-N;':''}float l=dot(N,normalize(vec3(-.45,.8,.45))),e=dot(N,normalize(v)),oc=smoothstep(.1,.85,o);vec3 q;
if(f<.5){float t=y+(1.-oc)*.12-l*.10;q=mix(c,b,smoothstep(.10,.34,t));q=mix(q,a,smoothstep(.52,.78,t));}
else if(f<1.5){q=mix(a,b,smoothstep(-.45,.1,l)*oc);q=mix(q,c,smoothstep(.42,.6,l));}
else if(f<2.5){q=mix(b,a,smoothstep(.25,.75,y));q=mix(q,c,smoothstep(.09,.0,y)*.8);q*=.86+.2*smoothstep(-.2,.5,l);}
else if(f<3.5){q=mix(a,b,smoothstep(-.3,.05,l)*oc);q=mix(q,c,smoothstep(.45,.62,l)*.8);}
else if(f<4.5){q=mix(a,b,smoothstep(-.35,.25,l));q=mix(q,c,smoothstep(.45,.8,l+y*.35));}
else{q=mix(a,b,smoothstep(.75,.25,y));q=mix(q,c,smoothstep(.45,.7,abs(N.z)*(1.-y*.35)));}
q+=c*.22*pow(1.-clamp(e,0.,1.),3.);gl_FragColor=vec4(q*(f<1.5?1.12:.94),1.);}`}),n);m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.n=0;m.q=a;m.max=n;sc.add(m);this.m[k]=m}}
  // numéro de palette d'une couleur : celle de l'élément si elle y ressemble, sinon trois tons tirés d'elle
  ton(c){const k=TONS[c]?c:typeof c==='string'?c:'#'+c.getHexString();if(k in this.ids)return this.ids[k];const g=TONS[k]?k:genre(k);if(g&&g!==k)return this.ids[k]=this.ton(g);if(this.np>=NP)return 0;const i=this.np++,t=TONS[k];if(t)t.forEach((h,j)=>this.pal[i*3+j].set(h));else{const C=new T.Color(k);C.getHSL(H);this.pal[i*3].setHSL(H.h,Math.min(1,H.s*1.1),H.l*.38);this.pal[i*3+1].setHSL(H.h,H.s,H.l*.82);this.pal[i*3+2].copy(C).lerp(C1.set('#fff'),.6)}return this.ids[k]=i}
  // une pièce, pour cette image seulement. (dx,dy,dz) : où pointe sa flamme · s largeur, l longueur
  met(k,x,y,z,dx,dy,dz,s,l,p,ph=0,ro=0,ep=1){const m=this.m[k],i=m.n;if(i>=m.max||s<.01)return;m.n++;{const a=x-this.hx,b=z-this.hz,q=a*a+b*b,v=(q<9&&b>-1.2?.5+.5*Math.sqrt(q)/3:1)*this.ech*this.foule;s*=v;l*=v}const d=Math.hypot(dx,dy,dz)||1;dx/=d;dy/=d;dz/=d;
    // quaternion qui mène +y vers la direction, après un tour ro sur soi
    let w=1+dy,qx=dz,qz=-dx;if(w<1e-4){w=0;qx=1;qz=0}const h=Math.hypot(w,qx,qz);w/=h;qx/=h;qz/=h;const cr=Math.cos(ro/2),sr=Math.sin(ro/2),X=qx*cr-qz*sr,Y=w*sr,Z=qz*cr+qx*sr,W=w*cr,e=m.instanceMatrix.array,o=i*16,sx=s,sy=l,sz=s*ep;
    e[o]=(1-2*(Y*Y+Z*Z))*sx;e[o+1]=2*(X*Y+W*Z)*sx;e[o+2]=2*(X*Z-W*Y)*sx;e[o+3]=0;e[o+4]=2*(X*Y-W*Z)*sy;e[o+5]=(1-2*(X*X+Z*Z))*sy;e[o+6]=2*(Y*Z+W*X)*sy;e[o+7]=0;e[o+8]=2*(X*Z+W*Y)*sz;e[o+9]=2*(Y*Z-W*X)*sz;e[o+10]=(1-2*(X*X+Y*Y))*sz;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;m.q.array[i*2]=p;m.q.array[i*2+1]=ph}
  // couchée au sol, à plat (lames de vent)
  plat(k,x,y,z,dx,dz,s,l,p,ph=0,ep=1){this.met(k,x,y,z,dx,0,dz,s,l,p,ph,Math.atan2(dx,dz),ep)}
  // une pièce qui vit : elle jaillit, tient, se rétracte
  pose(o){if(this.ech<1&&R()<.3)return;if(this.L.length<480){const q=Object.assign({y:0,vx:0,vy:0,vz:0,g:0,dx:0,dy:1,dz:0,s:1,l:1,t:0,d:.4,ro:0,vr:0,ph:R()*6,ep:1,tenu:.45},o);q.s*=this.ech;q.l*=this.ech;this.L.push(q)}}
  couronne(k,x,z,n,r,h,s,l,p,d,o={}){const a0=o.a??R()*TAU;for(let i=0;i<n;i++){const a=a0+(i+.25*(R()-.5))/n*TAU,c=Math.cos(a),v=Math.sin(a),q=.86+.28*R();this.pose({k,x:x+c*r,z:z+v*r,y:o.y||0,dx:c*(o.pen??.8),dy:1,dz:v*(o.pen??.8),s:s*q,l:l*q*(i%2?1:1.16),p,d:d*(.85+.3*R()),t:-(o.ret||0)*R(),vx:c*h,vz:v*h,vy:o.vy||0,g:o.g||0,ro:o.ro!==undefined?o.ro-a:R()*TAU,vr:o.vr||0,ep:o.ep||1,tenu:o.tenu??.45})}}
  // l'éclat de chaque élément. q : 0..1, richesse
  eclate(x,z,r,c,q=1,force){const g=force||genre(c)||'feu',p=this.ton(force||c),tas=this.L.length>300?.5:this.L.length>170?.72:1,n=k=>Math.max(3,Math.round(k*tas*(.55+.45*q)));
    if(g==='givre'){this.couronne('cristal',x,z,n(6+r),r*.32,0,r*.17,r*.62,p,.5+.05*r,{pen:1.25,tenu:.6});this.couronne('cristal',x,z,n(3),r*.1,0,r*.2,r*.82,p,.5+.05*r,{pen:.35,tenu:.6})}
    else if(g==='foudre'){this.couronne('eclat',x,z,n(6+r*.6),r*.2,r*.7,r*.5,r*.78,p,.3+.03*r,{pen:2.6,y:.25,tenu:.3});if(r>1.6)this.couronne('eclat',x,z,n(3),r*.05,0,r*.42,r*.8,p,.28,{pen:.8})}
    else if(g==='vent'){this.couronne('volute',x,z,n(5+r*.5),r*.38,r*.9,r*.46,r*.58,p,.42+.04*r,{pen:.9,vr:3})}
    else{const m=r<3.6?r:3.6+(r-3.6)*.3;this.couronne('flamme',x,z,n(6+r*1.5),r*(r>4.5?.62:.42),r*.45,m*.82,m*.86,p,.38+.05*r,{pen:1.15});this.couronne('flamme',x,z,n(r>4.5?7:4),r*(r>4.5?.24:.14),0,m*.82,m*1.12,g==='feu'&&genre(c)==='feu'?this.ton('coeur'):p,.34+.05*r,{pen:.28,ret:.04});
      if(r>1.5){for(let i=0;i<n(3+r*.5);i++){const a=R()*TAU,v=r*(1+R());this.pose({k:'flamme',x:x+Math.cos(a)*r*.4,y:.5,z:z+Math.sin(a)*r*.4,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:3+R()*3,g:-9,s:.2+r*.13,l:.3+r*.2,p,d:.5+R()*.25,suit:1})}
        if(q>.7&&r>2.2)for(let i=0;i<n(3);i++){const a=R()*TAU;this.pose({k:'bouffee',x:x+Math.cos(a)*r*.45,y:m*.35,z:z+Math.sin(a)*r*.45,vx:Math.cos(a)*.8,vz:Math.sin(a)*.8,vy:1.9,s:m*.26,l:m*.26,p:this.ton('fumee'),d:.75+R()*.25,t:-.12,vr:1.5,tenu:.2})}}}}
  vide(){this.L.length=0}
  maj(dt,time,J=1){this.u.time.value=time;const L=this.L,e=.8+.2*J;for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;if(o.t>=o.d){L[i]=L[L.length-1];L.pop();continue}if(o.t<0)continue;o.vy+=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.ro+=o.vr*dt;if(o.suit){o.dx=-o.vx;o.dy=-o.vy;o.dz=-o.vz;if(o.y<.05){o.y=.05;o.vy*=-.3}}
      if(o.plat)o.ro=Math.atan2(o.dx,o.dz);const k=o.t/o.d,u=Math.min(1,o.t/.085),sort=k>o.tenu?1-Math.pow((k-o.tenu)/(1-o.tenu),1.7):1,z=u*(1+.22*Math.sin(Math.min(1,o.t/.2)*Math.PI))*e;this.met(o.k,o.x,o.y,o.z,o.dx,o.dy,o.dz,o.s*sort*z,o.l*sort*z,o.p,o.ph,o.ro,o.ep)}
    let N=0;for(const k in this.m)N+=this.m[k].n;this.foule+=(Math.max(.62,Math.min(1,1.14-N/1900))-this.foule)*Math.min(1,dt*3);for(const k in this.m){const m=this.m[k];m.count=m.n;m.visible=m.n>0;if(m.n){m.instanceMatrix.needsUpdate=true;m.q.needsUpdate=true}m.n=0}}
}
