// Moteur d'effets. Les volumes viennent de formes.js ; ici, tout ce qui est plat ou filant : anneaux, taches au sol, traits, éclairs.
// Même style partout : bords nets, deux ou trois tons, aucune brume.
import * as T from 'three';
import {Formes,genre,SOL} from './formes.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
const R=Math.random,TAU=Math.PI*2;
const VS=`attribute vec3 aP;attribute vec2 aS;attribute float aR;attribute vec4 aC;attribute vec3 aK;uniform float face;varying vec2 u;varying vec4 c;varying vec3 k;
void main(){u=position.xy*2.;c=aC;k=aK;float s=sin(aR),o=cos(aR);vec2 q=position.xy*aS*2.;q=vec2(q.x*o-q.y*s,q.x*s+q.y*o);vec4 p;
if(face>.5){p=viewMatrix*vec4(aP,1.);p.xy+=q;}else p=viewMatrix*vec4(aP+vec3(q.x,0.,q.y),1.);gl_Position=projectionMatrix*p;
// le feu avance un peu en profondeur pour ne pas être coupé net par le sol
if(aK.x>19.5){p.z+=aS.y*.55;vec4 z=projectionMatrix*p;gl_Position.z=z.z/z.w*gl_Position.w;}}`;
const BR=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+3.7)*.3+vn(p*4.3+9.1)*.15;}`;
// k = (forme, progression 0..1, additif 0..1)
const FS=`varying vec2 u;varying vec4 c;varying vec3 k;uniform float time,vo;
${BR}
float A(float d){float w=fwidth(d)+1e-4;return smoothstep(-w,w,d);}
float n1(float x){return vn(vec2(x,1.7));}
void main(){float r=length(u),a=0.,w=0.;int f=int(k.x+.5);float ad=k.z,t=k.y,g=atan(u.y,u.x);vec2 d2=u/max(r,.001);

if(f==0){a=smoothstep(1.,0.,r);a*=a*.62;w=a*.3;}
else if(f==1){float lw=.028+.07*pow(1.-t,1.6),d=abs(r-.86),m=step(t*1.25-.35,vn(vec2(g*3.+9.,3.))*.95);a=A(lw-d-.02*vn(vec2(g*9.,1.)))*m;w=A(lw*.38-d)*1.6;ad*=.2;}
else if(f==2){float q=clamp((g+1.4)/2.8,0.,1.),h1=min(1.,t*3.),p1=q/max(h1,.01),q0=max(0.,(t-.4)*1.65),e=(q-q0)/max(h1-q0,.01),th=.30*pow(max(0.,sin(3.1416*clamp(e,0.,1.))),.8)*step(abs(g),1.4);a=A(r-(.98-th))*A(.98-r)*step(.02,th);w=A(r-(.98-th*.42))*1.6;ad*=.15;}
else if(f==3){float wd=.78*smoothstep(-1.,.55,u.x)*smoothstep(1.,.75,u.x),y=abs(u.y)+.10*sin(u.x*9.-time*22.)*(1.-u.x)*.5;a=A(wd-y)*.9;w=A(wd*.42-y)*1.5;ad*=.3;}
else if(f==4){a=(r<1.?.16+.34*step(r,t):0.)+smoothstep(.93,.97,r)*step(r,1.)*.8;}
else if(f==5){float d=abs(g);a=(d<.95&&r<1.)?.16+.34*step(r,t)+smoothstep(.94,.98,r)*.7+smoothstep(.9,.94,d)*.4:0.;}
else if(f==6){vec2 q=abs(u);a=.16+.34*step(u.x*.5+.5,t)+smoothstep(.9,.95,q.y)*.6+smoothstep(.985,.99,q.x)*.6;}
else if(f==7){float z=smoothstep(.02,0.,abs(r-.94)-.012)+smoothstep(.02,0.,abs(r-.74)-.006);float p=6.28318/7.;float m=mod(g+time*.5,p)-p*.5;z+=smoothstep(.03,0.,abs(m*r)-.012)*step(.74,r)*step(r,.94);a=(z*.8+.13)*step(r,1.);if(k.y>0.)a+=.3*step(r,.74)*step(g/6.28318+.5,k.y);}
else if(f==8){float q=.55+.42*fb(d2*2.4+k.y*40.);a=smoothstep(q,q*.3,r)*(.55+.45*fb(u*5.+k.y*9.));}
else if(f==9){a=smoothstep(1.,.35,r);}
else if(f==11){float d=abs(u.x)+abs(u.y);a=smoothstep(1.,.7,d);w=smoothstep(.6,.1,d);}
else if(f==12){vec2 q=u*1.12;float n=k.y*13.,d=length(q)-.62;for(int i=0;i<5;i++){float b=float(i)*1.257+n;d=min(d,length(q-.46*vec2(cos(b),sin(b)))-(.30+.08*sin(b*3.)));}a=A(-d)*min(1.,c.a>0.?1.7:0.);w=0.;float l=A(.55-length(q-vec2(-.16,.22)));gl_FragColor=vec4(c.rgb*(.62+.5*l),1.)*a*min(1.,c.a*1.7);if(a<.01)discard;return;}
else if(f==13){float q=fract(g*3./6.28318+r*1.5-t),lw=.30*smoothstep(1.,.55,r)*smoothstep(.12,.4,r)+.0,d=abs(q-.5);a=(A(lw-d)*.85+.05)*step(r,1.);w=A(lw*.4-d)*1.3;ad*=.85;}
else if(f==15){vec2 q=u*3.4+7.,i=floor(q),bc=vec2(0.);float f1=9.,f2=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=vec2(float(x),float(y)),o=i+e+vec2(h(i+e),h(i+e+31.7));float d=length(o-q);if(d<f1){f2=f1;f1=d;bc=o;id=h(i+e+5.);}else f2=min(f2,d);}float rc=length(bc-7.)/3.4,l=smoothstep(0.,.14,t)*1.02;if(rc>l*.88)discard;float dis=step(t,.62+.38*id),bd=A(f2-f1-.07);vec3 co=mix(mix(c.rgb*.55,c.rgb,step(.33,id)),vec3(.93,.99,1.),step(.74,id));co=mix(vec3(.96,1.,1.),co,bd);a=c.a*1.15*dis;if(a<.01)discard;a=min(a,.92);gl_FragColor=vec4(co*a,a);return;}
else if(f==22){float n=h(vec2(floor(k.z*97.),3.)),q=abs(fract(g*(6.+floor(n*3.))/3.14159)-.5)*2.,b=.52+.40*q*(.7+.3*vn(vec2(g*2.+n*9.,1.)));float vi=1.-smoothstep(.72,1.,t);a=A(b*vi*(.75+.25*smoothstep(0.,.12,t))-r);float l=A(b*vi*.62-r);gl_FragColor=vec4(c.rgb*(1.-.35*l),1.)*a*c.a;if(a<.01)discard;return;}
else if(f==16){vec2 q=u*3.1+(vec2(fb(u*3.7),fb(u*3.7+11.))-.5)*2.6+(vec2(vn(u*13.),vn(u*13.+5.))-.5)*.5,i=floor(q);float f1=9.,f2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=vec2(float(x),float(y));vec2 o=vec2(h(i+e),h(i+e+31.7));float d=length(e+o-fract(q));if(d<f1){f2=f1;f1=d;}else f2=min(f2,d);}
  float li=f2-f1,ep=.10*(1.15-r),m=smoothstep(1.,.45,r+.5*(fb(u*2.6+4.)-.5))*smoothstep(.30,.52,fb(u*4.4+2.)+.35*(1.-r));float ch=(1.-t)*(1.-t);a=(smoothstep(ep,ep*.2,li)*1.2+smoothstep(.26,0.,li)*.22)*m*ch*smoothstep(0.,.05,t);w=smoothstep(ep*.5,0.,li)*ch*.7;}
a=clamp(a,0.,1.4)*c.a;if(a<.004)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.3),clamp(w,0.,1.)*.45)*a,min(1.,a)*(1.-ad))*vo;}`;
const PRE={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
function lotGeo(max,L,face){const g=new T.InstancedBufferGeometry(),a={};g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex(face?[0,1,2,0,2,3]:[0,2,1,0,3,2]);for(const[n,s]of L){const b=new T.InstancedBufferAttribute(new Float32Array(max*s),s);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);a[n]=b}return[g,a]}
class Lot{constructor(max,face,tex){[this.g,this.a]=lotGeo(max,[['aP',3],['aS',2],['aR',1],['aC',4],['aK',3]],face);this.max=max;this.n=0;this.att=1;this.u={face:{value:face?1:0},time:{value:0},vo:{value:1}};this.m=new T.Mesh(this.g,new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:this.u,...PRE}));this.m.frustumCulled=false}
  add(x,y,z,sx,sy,rot,c,al,f,t=0,ad=1){al*=this.att;if(f===21){if(al>.05)this.F.met('flamme',x,y-sy*.8,z,-Math.sin(rot),Math.cos(rot),.12,sx*1.35*Math.min(1,al*1.4),sy*1.65*Math.min(1,al*1.4),this.F.ton(c),t*5+x);return}const i=this.n;if(i>=this.max)return;this.n++;const A=this.a;A.aP.array.set([x,y,z],i*3);A.aS.array.set([sx,sy],i*2);A.aR.array[i]=rot;A.aC.array.set([c.r,c.g,c.b,al],i*4);A.aK.array.set([f,t,ad],i*3)}
  fin(time){this.g.instanceCount=this.n;for(const k in this.a){this.a[k].needsUpdate=true}this.u.time.value=time;this.n=0}}
// segments lumineux face caméra : éclairs et étincelles étirées par leur vitesse
class Fils{constructor(max){[this.g,this.a]=lotGeo(max,[['aA',3],['aB',3],['aC',4],['aK',3]],1);this.max=max;this.n=0;this.m=new T.Mesh(this.g,new T.ShaderMaterial({...PRE,vertexShader:`attribute vec3 aA,aB;attribute vec4 aC;attribute vec3 aK;varying vec2 u;varying vec4 c;varying float ef;void main(){u=position.xy*2.;c=aC;ef=aK.y;vec4 a=viewMatrix*vec4(aA,1.),b=viewMatrix*vec4(aB,1.);vec2 d=b.xy-a.xy;float l=max(length(d),1e-4);d/=l;vec4 p=mix(a,b,position.x+.5);p.xy+=d*position.x*mix(aK.x,aK.z,position.x+.5)*.9+vec2(-d.y,d.x)*position.y*2.*aK.x;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 u;varying vec4 c;varying float ef;float A(float d){float w=fwidth(d)+1e-4;return smoothstep(-w,w,d);}void main(){float y=abs(u.y);
if(ef>2.5){float t=c.a*20.,e=1.-pow(abs(u.x),14.),k=(.70+.13*sin(u.x*21.+t)+.07*sin(u.x*47.-t*1.7))*e,a=A(k-y);if(a<.01)discard;vec3 q=mix(c.rgb*.5,c.rgb,A(k*.84-y));q=mix(q,mix(c.rgb,vec3(1.2,1.1,.75),.75),A(k*(.42+.12*sin(u.x*30.-t*2.))-y));gl_FragColor=vec4(q,1.)*a;return;}
if(ef>1.5){float a=A(.72-y);if(a<.01)discard;vec3 q=mix(c.rgb*.42,c.rgb,A(.56-y));q=mix(q,vec3(1.25,1.18,.78),A(.27-y));gl_FragColor=vec4(q,1.)*a*min(1.,c.a);return;}
if(ef>.5){float w=.8*smoothstep(-1.,.55,u.x)*sqrt(max(0.,1.-max(0.,(u.x-.55)/.45))),a=A(w-y);if(a<.01)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.25),A(w*.45-y)*.6),1.)*a*min(1.,c.a*1.3);return;}
float bo=smoothstep(1.,.86,abs(u.x)),a=(exp(-y*y*7.)*.30*smoothstep(1.,.7,y)+smoothstep(.26,.10,y)*.8)*bo*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*a,a*.25);}`}));this.m.frustumCulled=false}
  add(ax,ay,az,bx,by,bz,w,c,al,ef=0,w2=w){const i=this.n;if(i>=this.max)return;this.n++;const A=this.a;A.aA.array.set([ax,ay,az],i*3);A.aB.array.set([bx,by,bz],i*3);A.aC.array.set([c.r,c.g,c.b,al],i*4);A.aK.array.set([w,ef,w2],i*3)}
  fin(){this.g.instanceCount=this.n;for(const k in this.a)this.a[k].needsUpdate=true;this.n=0}}
// déformation de l'image par les ondes de choc, calculée sur le vrai plan du sol
export function passeOndes(){const p=new ShaderPass(new T.ShaderMaterial({uniforms:{tDiffuse:{value:null},W:{value:Array.from({length:8},()=>new T.Vector4())},n:{value:0},iVP:{value:new T.Matrix4()},oeil:{value:new T.Vector3()}},
  vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 q;uniform sampler2D tDiffuse;uniform vec4 W[8];uniform int n;uniform mat4 iVP;uniform vec3 oeil;void main(){vec4 z=iVP*vec4(q*2.-1.,1.,1.);vec3 d=normalize(z.xyz/z.w-oeil);vec2 o=vec2(0.);if(d.y<-.02){vec3 g=oeil+d*((.6-oeil.y)/d.y);for(int i=0;i<8;i++){if(i>=n)break;vec2 e=g.xz-W[i].xy;float r=length(e),l=.35+W[i].z*.16,b=(r-W[i].z)/l;o+=vec2(e.x,-e.y*.8)/max(r,.05)*exp(-b*b)*W[i].w;}}
   gl_FragColor=vec4(texture2D(tDiffuse,q-o*1.18).r,texture2D(tDiffuse,q-o).g,texture2D(tDiffuse,q-o*.82).b,1.);}`}));p.enabled=false;return p}
const CC={};export const col=h=>CC[h]||(CC[h]=new T.Color(h));
const O=new T.Object3D(),CO=new T.Color(),V3=new T.Vector3();
export class Effets{
  constructor(sc,pieces){const tex=null;this.F=new Formes(sc,pieces);
    this.sol=new Lot(1800,0,tex);this.air=new Lot(2600,1,tex);this.dan=new Lot(700,0,tex);this.fil=new Fils(3600);this.sol.F=this.air.F=this.dan.F=this.F;this.sol.m.renderOrder=2;this.air.m.renderOrder=4;this.fil.m.renderOrder=5;this.dan.m.renderOrder=6;
    // le danger reste visible à travers les sorts et la horde
    {const m=this.dan.m.material.clone();m.uniforms={...this.dan.u,vo:{value:.6}};m.depthFunc=T.GreaterDepth;const o=new T.Mesh(this.dan.g,m);o.frustumCulled=false;o.renderOrder=6;sc.add(o)}sc.add(this.sol.m,this.air.m,this.fil.m,this.dan.m);
    this.L=[];this.P=[];this.E=[];this.X=[];this.B=[];this.S=[];this.A=[];this.G=[];this.C=[];this.D=[];this.j=.7;this.secousse=()=>{};this.passe=null;this.px=this.pz=0; // j : intensité des effets du joueur, réglable
    // cristaux de glace : facettes, liseré et reflets
    const cg=new T.ConeGeometry(.5,1,5,1);cg.translate(0,.5,0);this.ice=new T.InstancedMesh(cg,new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 v,w;varying float y;void main(){y=position.y;vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;q=viewMatrix*q;v=q.xyz;gl_Position=projectionMatrix*q;}`,
      fragmentShader:`varying vec3 v,w;varying float y;${BR}void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v)));if(n.z<0.)n=-n;float fr=pow(1.-abs(dot(n,normalize(v))),1.6);vec2 re=w.xz*2.3+n.xy*1.6;float vein=pow(1.-abs(2.*vn(re+w.y*1.7)-1.),4.);float ec=pow(max(0.,dot(n,normalize(vec3(-.45,.6,.62)))),9.);vec3 co=mix(vec3(.05,.26,.52),vec3(.34,.80,1.),clamp(fr+y*.45,0.,1.))+vec3(.5,.75,.85)*vein*.45+vec3(1.4)*ec;gl_FragColor=vec4(co,mix(.72,.97,fr));}`,transparent:true}),420);
    this.pie=new T.InstancedMesh(new T.DodecahedronGeometry(.5,0),new T.MeshStandardMaterial({color:'#7d6a55',roughness:.95,flatShading:true}),110);
    for(const m of[this.ice,this.pie]){m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m)}this.ice.renderOrder=1;this.nc=0;
    const dg=new T.SphereGeometry(1,28,12,0,TAU,0,Math.PI/2);this.dom=Array.from({length:6},()=>{const m=new T.Mesh(dg,new T.ShaderMaterial({uniforms:{c:{value:new T.Color()},t:{value:1},a:{value:1}},vertexShader:`varying vec3 n,v,p;void main(){p=position;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 n,v,p;uniform vec3 c;uniform float t,a;${BR}void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);float b=fb(p.xz*3.+p.y*2.+t*2.);float q=(f*.8+.03)*(.35+1.2*b)*(1.-t)*(1.-t)*a+exp(-p.y*9.)*.4*(1.-t)*a*b;gl_FragColor=vec4(c*q*1.5,0.);}`,...PRE}));m.visible=false;m.renderOrder=3;m.t=9;sc.add(m);return m});
    this.lum=[0,1,2].map(()=>{const l=new T.PointLight('#fff',0,17,1.4);l.t=9;l.d=1;sc.add(l);return l})}
  // part d'un effet à l'écran : 1 pour les miens, moins pour ceux des autres
  doux(k){this.sol.att=this.air.att=this.att=k;this.F.ech=k<1?.72:1}
  vide(){for(const k of'LPEXBSAG')this[k].length=0;this.F.vide();this.dom.forEach(d=>{d.t=9;d.visible=false})}
  pose(o){if(this.L.length<500){const q=Object.assign({y:.06,t:0,d:.4,s0:1,s1:1,rot:0,al:1,f:0,ad:1,w:1},o);if(!q.en)q.al*=this.att||1;this.L.push(q)}}
  part(o){if(this.P.length<900)this.P.push(Object.assign({y:.8,vx:0,vy:0,vz:0,g:-9,t:0,d:.5,s:.15,f:11,ad:1,al:1,fr:1.5,cr:0},o))}
  // étincelles : traits incandescents portés par un tourbillon
  gerbe(x,z,n,c,v=4,s=.16,o={}){n=Math.max(1,Math.round(n*.5*(this.att||1)));s*=1.35;if(this.E.length>520)n=Math.ceil(n/3);for(let i=0;i<n&&this.E.length<900;i++){const a=R()*TAU,q=v*(.35+R()*1.1);this.E.push({x,y:o.y??.7,z,vx:Math.cos(a)*q,vy:1.6+R()*v*.95,vz:Math.sin(a)*q,g:o.g??-7,t:0,d:(o.d||.42)*(.6+R()*.9),s:s*(.5+R()*.6),c:col(c)})}}
  fumee(x,z,n,c,s=1,v=2,al=.32){if(this.P.length>260)n=Math.ceil(n/4);for(let i=0;i<n;i++){const a=R()*TAU,q=v*(.3+R()*.8);this.part({x,z,y:.3+R()*.5,vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:.5+R()*.9,g:0,c:col(c),s:s*(.8+R()*.8),d:.6+R()*.6,f:12,ad:0,al,cr:1.3,fr:2.4,gr:R()})}}
  onde(x,z,r,d=.4,f=.02){if(f<.014||this.S.length>=4)return;const n=this.S.filter(o=>!o.fixe).length;if(n>=2)return;this.S.push({x,z,r,d,f:f*(n?.35:.6),t:0})}
  dome(x,z,r,c,d=.45,a=1){const m=this.dom.find(m=>m.t>=1);if(!m)return;m.t=0;m.d=d;m.r=r;m.position.set(x,0,z);m.material.uniforms.c.value.copy(col(c));m.material.uniforms.a.value=a}
  flash(x,z,c,i=60,d=.28){const T0=this.fT||0;this.fT=Math.min(6,T0+1);i/=1+T0*.35;const l=this.lum.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b);l.t=0;l.d=d;l.i=i;l.color.copy(col(c));l.position.set(x,2.4,z)}
  gravats(x,z,n,v=5){for(let i=0;i<n&&this.G.length<108;i++){const a=R()*TAU,q=v*(.4+R()*.8);this.G.push({x,y:.2,z,vx:Math.cos(a)*q,vy:3+R()*v*.9,vz:Math.sin(a)*q,s:.1+R()*.2,t:0,d:.9+R()*.7,r:R()*6,w:6+R()*12})}}
  // anticipation : la matière est aspirée en spirale avant l'impact
  aspire(x,z,r,n,c,d=.4){for(let i=0;i<n&&this.A.length<260;i++)this.A.push({x,z,r:r*(.7+R()*.5),a:R()*TAU,c:col(c),t:-R()*d*.3,d,s:.05+R()*.07,h:R()})}
  fissures(x,z,r,c,d=1.1){this.pose({x,z,s0:r*2,s1:r*2.05,rot:R()*TAU,c:col(c),f:16,d,y:.05,al:1.1})}
  givre(x,z,r,d=1.7){if(r>5){for(let i=0;i<6;i++){const a=i*1.047+R()*.5,q=i?r*.62:0;this.pose({x:x+Math.cos(a)*q,z:z+Math.sin(a)*q,s0:r*.62,s1:r*.62,rot:R()*TAU,c:col('#bfeaff'),f:15,d:d*.8,t:-q/60,y:.045+i*.001,al:.5,ad:.8})}return}if(this.L.reduce((n,e)=>n+(e.f===15),0)>6)return;this.pose({x,z,s0:r*1.7,s1:r*1.7,rot:R()*TAU,c:col('#bfeaff'),f:15,d:d*.8,y:.045,al:.5,ad:.8})}
  // l'explosion complète
  boum(x,z,r,c,o={}){const q=o.q??1,plein=this.F.L.length>260;this.F.eclate(x,z,r,c,q);this.tache(x,z,r,c,.4+r*.035);
    this.pose({x,z,y:.09,s0:r*.7,s1:r*2.3,d:.34,c:col(c),f:1});if(!plein){this.gravats(x,z,r>2?5:1,3+r);this.flash(x,z,c,8+r*4)}this.gerbe(x,z,Math.round((plein?3:5+r*2)*q),c,3+r*1.5,.2,{d:.5});if(r>1.8)this.onde(x,z,r*1.9,.34,.007+r*.0016)}
  // tache découpée au sol, dans le ton sombre de l'élément
  tache(x,z,r,c,d=.6){if(this.L.reduce((n,e)=>n+(e.f===22),0)>26)return;this.pose({x,z,y:.04,s0:r*1.75,s1:r*1.85,d,c:col(SOL[genre(c)]),f:22,ad:R(),al:.5,rot:R()*TAU})}
  // éclair ramifié, retracé plusieurs fois pendant sa courte vie
  foudre(ax,ay,az,bx,by,bz,c='#ffe45c',w=.26,d=.2,br=3){if(this.B.length>44)return;this.B.push({A:[ax,ay,az],B:[bx,by,bz],c:col(c),w,d,t:0,br:this.B.length>18?0:br,g:0,L:null})}
  trace(b){const L=[],[ax,ay,az]=b.A,[bx,by,bz]=b.B,lg=Math.hypot(bx-ax,by-ay,bz-az)||.1,ligne=(p,q,n,e,w,al)=>{let P=[p,q];for(let s=0;s<n;s++){const N=[];for(let i=0;i<P.length-1;i++){const m=P[i],k=P[i+1];N.push(m,[(m[0]+k[0])/2+(R()-.5)*e,Math.max(.1,(m[1]+k[1])/2+(R()-.5)*e*.8),(m[2]+k[2])/2+(R()-.5)*e])}N.push(P[P.length-1]);P=N;e*=.52}for(let i=0;i<P.length-1;i++)L.push([P[i],P[i+1],w,al]);return P};
    const P=ligne(b.A,b.B,lg>9?3:2,Math.min(lg*.34,2.6),b.w,1);for(let i=0;i<b.br;i++){const o=P[1+Math.floor(R()*(P.length-2))],s=(R()<.5?-1:1)*(.5+R()*.6),dx=bx-ax,dz=bz-az,dy=by-ay,k=.22+R()*.25;ligne(o,[o[0]+(dx*Math.cos(s)-dz*Math.sin(s))*k+(Math.abs(dy)>3?(R()-.5)*4:0),Math.max(.1,o[1]+dy*k*.8+(R()-.5)*.6),o[2]+(dx*Math.sin(s)+dz*Math.cos(s))*k+(Math.abs(dy)>3?(R()-.5)*4:0)],1,lg*k*.4,b.w*.55,1)}b.L=L}
  cristal(x,z,h,a,pen,k,l=.34){this.F.met('cristal',x,-.05,z,Math.cos(a)*Math.sin(pen),Math.cos(pen),Math.sin(a)*Math.sin(pen),h*l*1.05,h*k,this.F.ton('givre'),0,a);return;O.position.set(x,-.05,z);O.rotation.set(0,-a,-pen,'YXZ');O.scale.set(h*l,h*k,h*l);O.updateMatrix();this.ice.setMatrixAt(this.nc++,O.matrix)}
  // gerbe de cristaux qui jaillit du sol
  glace(x,z,r,n=6,d=1){for(let i=0;i<n&&this.C.length<90;i++){const a=i/n*TAU+R(),q=r*(.15+R()*.75);this.C.push({x:x+Math.cos(a)*q,z:z+Math.sin(a)*q,h:(.7+R()*1.1)*(1.25-q/r*.5),a,p:.15+q/r*.75,t:-R()*.06,d:d*(.8+R()*.4)})}}
  maj(dt,time,cam){const S=this.sol,A=this.air,F=this.fil,J=this.j;
    let L=this.L;const ch=Math.min(1,26/Math.max(26,L.length)),dose=.35+.65*ch; // plus il y a d'effets, plus chacun est discret
    for(let i=L.length-1;i>=0;i--){const e=L[i];e.t+=dt;if(e.t>=e.d){L[i]=L[L.length-1];L.pop();continue}if(e.t<0)continue;const k=e.t/e.d,z=1-(1-k)*(1-k)*(1-k),s=e.s0+(e.s1-e.s0)*z,auto=e.f===1||e.f===2||e.f===22||e.f>14;(e.en?this.dan:S).add(e.x,e.y,e.z,s,s*e.w,e.rot,e.c,e.al*(auto?.95:1-k*k)*(e.ad?dose:1)*(e.en?1.35:e.ad?.3+J:1),e.f,auto?k:(e.gr??k),e.f===22?e.ad:e.ad*(auto?.6:.72))}
    L=this.P;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.d){L[i]=L[L.length-1];L.pop();continue}const f=Math.max(0,1-p.fr*dt);p.vx*=f;p.vz*=f;p.vy+=p.g*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;if(p.y<.05){p.y=.05;p.vy*=-.35}const k=p.t/p.d,s=p.s*(1+p.cr*k)*(p.f===12?1:1-k*.8);A.add(p.x,p.y,p.z,s,s,p.f===12?p.gr*6+p.t*.5:p.t*3,p.c,p.al*(p.en?1:.45+.55*J)*(p.f===12?Math.sin(Math.PI*Math.min(1,k*.9+.1)):1),p.f,p.gr||0,p.ad)}
    // étincelles : écoulement tourbillonnant sans divergence, elles refroidissent en vieillissant
    L=this.E;const T3=time*2.3;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.d){L[i]=L[L.length-1];L.pop();continue}const k=p.t/p.d,x=p.x*1.5+T3,y=p.y*1.7,z=p.z*1.5-T3,w=(8+26*k)*dt,f=Math.max(0,1-2.1*dt);p.vx=p.vx*f+(Math.sin(z)+Math.cos(y))*w;p.vy=p.vy*f+(Math.sin(x)+Math.cos(z))*w*.6+p.g*dt*(1-k*.7);p.vz=p.vz*f+(Math.sin(y)+Math.cos(x))*w;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.06){p.y=.06;p.vy=Math.abs(p.vy)*.4}
      const al=(1-k*k)*(.5+.5*J)*1.15,h=Math.min(.03,.42/(Math.hypot(p.vx,p.vy,p.vz)+1));F.add(p.x-p.vx*h,p.y-p.vy*h,p.z-p.vz*h,p.x,p.y,p.z,p.s*.55*(1-k*.5),CO.copy(p.c).multiplyScalar(1.5-k),al,1)}
    L=this.A;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.d){L[i]=L[L.length-1];L.pop();continue}if(p.t<0)continue;const pos=k=>{const q=p.r*Math.pow(1-k,1.4),a=p.a+k*k*3;return[p.x+Math.cos(a)*q,.25+p.h*1.4*(1-k)+k*.7,p.z+Math.sin(a)*q]},k=p.t/p.d,m=pos(Math.max(0,k-.13)),n=pos(k);F.add(...m,...n,p.s*2.4,p.c,Math.min(1,k*4)*(.45+.6*J),1)}
    L=this.B;for(let i=L.length-1;i>=0;i--){const b=L[i];b.t+=dt;if(b.t>=b.d){L.splice(i,1);continue}b.g-=dt;if(b.g<=0){b.g=.075;this.trace(b)}const am=1-Math.pow(b.t/b.d,2.2);for(const[p,q,w,a]of b.L)F.add(p[0],p[1],p[2],q[0],q[1],q[2],w*1.9*am,b.c,1,2)}
    for(const e of this.X)if((e.t+=dt)>=0){this.F.eclate(e.x,e.z,e.s*.8,'#'+e.c.getHexString(),.5);e.fini=1}if(this.X.length)this.X=this.X.filter(e=>!e.fini);
    // solides
    L=this.G;let n=0;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.d){L.splice(i,1);continue}p.vy-=17*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.s*.4){p.y=p.s*.4;p.vy*=-.35;p.vx*=.6;p.vz*=.6;p.w*=.5}p.r+=p.w*dt;O.position.set(p.x,p.y,p.z);O.rotation.set(p.r,p.r*.7,0);O.scale.setScalar(p.s*Math.min(1,(p.d-p.t)*4));O.updateMatrix();this.pie.setMatrixAt(n++,O.matrix)}this.pie.count=n;this.pie.instanceMatrix.needsUpdate=true;
    L=this.C;for(let i=L.length-1;i>=0;i--){const c=L[i];c.t+=dt;if(c.t>=c.d){this.gerbe(c.x,c.z,2,'#bfeaff',2.5,.14,{y:c.h*.5});L.splice(i,1);continue}if(c.t<0)continue;const k=Math.min(1,c.t/.09),e=1+.18*Math.max(0,1-Math.abs(c.t-.12)*12);this.cristal(c.x,c.z,c.h,c.a,c.p,k*e)}
    this.ice.count=this.nc;this.ice.instanceMatrix.needsUpdate=true;this.nc=0;
    for(const m of this.dom){if(m.t>=1){m.visible=false;continue}m.t+=dt/m.d;const k=Math.min(1,m.t),e=1-Math.pow(1-k,3);m.visible=k<1;m.scale.setScalar(Math.max(.01,m.r*e));m.scale.y*=.62;m.material.uniforms.t.value=k}
    this.fT=Math.max(0,(this.fT||0)-dt*2);for(const l of this.lum){l.t+=dt;l.intensity=l.t<l.d?l.i*.75*Math.pow(1-l.t/l.d,2)*(.4+.6*J):0}
    L=this.S;for(let i=L.length-1;i>=0;i--){L[i].t+=dt;if(L[i].t>=L[i].d)L.splice(i,1)}
    if(this.passe){const u=this.passe.uniforms;while(L.length>8)L.shift();this.passe.enabled=L.length>0;u.n.value=L.length;L.forEach((o,i)=>{if(o.suit){o.x=o.suit.x;o.z=o.suit.z}const k=o.t/o.d,e=1-(1-k)*(1-k);u.W.value[i].set(o.x,o.z,o.fixe?o.r:o.r*e,o.f*.3*(o.fixe?1:(1-k)))});if(L.length){cam.updateMatrixWorld();u.oeil.value.copy(cam.position);u.iVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)}}
    this.F.maj(dt,time,J);S.fin(time);A.fin(time);this.dan.fin(time);F.fin()}
}
