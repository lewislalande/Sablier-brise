// Le Colosse : sculpté dans l'atelier (atelier/colosse.py), en six morceaux articulés ici, sans squelette.
// Chaque morceau porte des parties « élément » peintes en rouge pur : on les teinte selon les esprits réunis.
import * as T from 'three';import {geo} from './singe.js';
let D=null;export async function chargeColosse(){if(D)return;const j=await(await fetch('modeles/colosse.json')).json(),G={};for(const n in j)G[n]=geo(j[n]);D=G}
export const colossePret=()=>!!D;
const S=Math.sin,PI=Math.PI,dou=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function creeColosse(){const g=new T.Group(),mats=[],coup={value:0};
  // un matériau par partie : les trois tons de son élément
  const peau=()=>{const u={ta:{value:new T.Color()},tb:{value:new T.Color()},tc:{value:new T.Color()},te:{value:0},coup},m=new T.MeshLambertMaterial({vertexColors:true});m.u=u;m.customProgramCacheKey=()=>'colosse';
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform vec3 ta,tb,tc;uniform float te,coup;float el;\n'+s.fragmentShader
      .replace('#include <color_fragment>','el=step(vColor.g+vColor.b,vColor.r*.06);float ev=sqrt(vColor.r);vec3 ec=mix(ta,tb,smoothstep(.45,.8,ev));ec=mix(ec,tc,smoothstep(.86,1.,ev)*.55);diffuseColor.rgb=mix(vColor.rgb,ec,el);')
      .replace('#include <emissivemap_fragment>','float li=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.3);totalEmissiveRadiance+=diffuseColor.rgb*mix(.16,.62+.14*te,el)+tb*li*(.55+.3*te)+vec3(1.,.95,.8)*coup;')};mats.push(m);return m};
  const P=(par,n,x,y,z,m)=>{const o=new T.Group();o.position.set(x,y,z);const q=new T.Mesh(D[n],m);q.castShadow=true;q.frustumCulled=false;o.add(q);par.add(o);return o};
  const c=new T.Group();g.add(c);const M=[0,1,2,3].map(peau); // 0 torse · 1 tête · 2 poing gauche · 3 poing droit
  const ba=P(c,'bassin',0,1.72,0,M[0]),to=P(ba,'torse',0,.1,0,M[0]),te=P(to,'tete',0,2.0,.72,M[1]),J=[-1,1].map(k=>P(c,'jambe',k*.62,1.62,0,M[0])),
    B=[-1,1].map((k,i)=>P(to,'bras',k*1.42,1.6,.12,M[2+i])),A=B.map((b,i)=>P(b,'poing',0,-1.18,.03,M[2+i]));
  te.scale.setScalar(1.02);const w=new T.Vector3();
  return{g,te,to,A,coup,
    // t3 : [sombre, franc, clair] pour chaque partie
    teinte(L){M.forEach((m,i)=>{const t=L[i];m.u.ta.value.copy(t[0]);m.u.tb.value.copy(t[1]);m.u.tc.value.copy(t[2])})},
    // où sont ses poings, sa tête, son dos, dans le monde
    point(n){const[o,x,y,z]={g:[A[0],0,-1.45,.2],d:[A[1],0,-1.45,.2],tete:[te,0,.8,-.3],dos:[to,0,1.6,-.95],cg:[B[0],-.2,.6,0],cd:[B[1],.2,.6,0],coeur:[to,0,1.1,.7]}[n];return o.localToWorld(w.set(x,y,z)).clone()},
    // a : marche (phase, vitesse 0..1) · f : {q, bras} coup en cours · air : saut 0..1 · nait : 0..1 · fin : 0..1
    maj(t,ph,v,f,air,nait){const p=ph*1.35,r=S(t*2)*.03;c.position.y=Math.abs(S(p))*.16*v;c.rotation.set(0,0,S(p)*.05*v);ba.rotation.set(0,S(p)*.12*v,0);to.rotation.set(.22+r+.1*v,-S(p)*.2*v,0);te.rotation.set(-.12-r,S(t*.9)*.14*(1-v),S(t*1.3)*.04);
      J.forEach((j,i)=>j.rotation.set(S(p+i*PI)*.55*v,0,0));B.forEach((b,i)=>{const k=i?1:-1;b.rotation.set(S(p+(1-i)*PI)*.5*v-.18,0,k*(.24+.05*S(t*2)));A[i].rotation.set(-.38-.2*v,0,-k*.12)});
      if(f){const i=f.bras,k=i?1:-1,q=f.q,l=dou(q/.42),d=dou((q-.42)/.16),re=dou((q-.7)/.3),h=l*(1-d),b=d*(1-re);B[i].rotation.x=-.18-2.75*h-1.15*b;B[i].rotation.z=k*(.24+.25*h-.1*b);A[i].rotation.x=-.38-.7*h+.3*b;to.rotation.x=.22-.32*h+.5*b;to.rotation.y=k*(.5*h-.55*b);te.rotation.x=-.12-.2*h-.25*b;ba.position.y=1.72-.18*b}else ba.position.y=1.72;
      if(air>0){const u=air<.72?dou(air/.35):1-dou((air-.72)/.2),b=dou((air-.72)/.2);B.forEach((o,i)=>{const k=i?1:-1;o.rotation.set(-.18-2.9*u-1.0*b,0,k*(.24-.12*u));A[i].rotation.x=-.38-.3*u});to.rotation.set(.22-.4*u+.6*b,0,0);te.rotation.x=-.12+.1*u-.35*b;J.forEach((o,i)=>o.rotation.set(.5*u+(i?.25:-.1)*u,0,0));ba.position.y=1.72-.22*b}
      g.scale.setScalar(Math.max(.01,nait));M.forEach((m,i)=>m.u.te.value=.5+.5*S(t*4+i*1.6));g.updateMatrixWorld(true)}}}
