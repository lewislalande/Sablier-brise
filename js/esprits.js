// Les trois autres esprits, même style que l'esprit de feu (singe.js) : seules changent la bête, les couleurs et la façon dont l'élément bouge.
import * as T from 'three';
import {aura,geo} from './singe.js';
const BETES={givre:{f:'belier',c1:'#bdf0ff',c2:'#2f9cff',l:'.25,.7,1.',m:[.2,.5,.0,0,0],tq:[0,.62,-.24],bt:[.02,.05,-.16,-.9,0,-.25,.9],bouge:'transformed*=1.+.012*sin(te*3.+d);'},
 foudre:{f:'lievre',c1:'#ffe98a',c2:'#a44cff',l:'.75,.4,1.',m:[.13,.52,-.02,-.12,-.2],ms:.82,tq:[0,.56,-.18],bt:[.05,.05,-.22,-.5,0,-.55,.85],bouge:'float s=floor(te*14.);transformed.x+=k*.05*sin(s*2.4+position.y*30.+d);transformed.z+=k*.05*cos(s*3.7+position.y*26.+d);'},
 vent:{f:'chouette',c1:'#d6ffee',c2:'#2fd8a4',l:'.35,1.,.75',m:[.15,.54,.04,-.1,-.16],ms:.88,tq:[0,.6,-.2],bt:[0,-.1,-.18,-.5,0,-.6,.8],bouge:'transformed.x+=k*(.06*sin(te*3.4-position.y*7.+d)+ve*.12);transformed.z+=k*.07*cos(te*2.7-position.y*6.+d);'}};
const D={};
export async function chargeEsprits(av=()=>{}){await Promise.all(Object.keys(BETES).map(async e=>{const x=await(await fetch(`modeles/${BETES[e].f}.json`)).text();av(x.length);const j=JSON.parse(x),G={};for(const k in j)G[k]=geo(j[k]);D[e]=G}))}
export function creeEsprit(el){const d=D[el],b=BETES[el];if(!d)return null;const g=new T.Group(),temps={value:0},vent={value:0};
  const peau=new T.MeshLambertMaterial({vertexColors:true});peau.customProgramCacheKey=()=>'peau'+el;peau.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vColor.rgb*.22;float li=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=vec3(${b.l})*li*.7;`)};
  const anime=s=>{s.uniforms.te=temps;s.uniforms.ve=vent;s.vertexShader='uniform float te,ve;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float k=clamp((position.y-.1)/.45,0.,1.4),d=modelMatrix[3][1]*3.;k*=k;'+b.bouge)};
  const elem=new T.MeshBasicMaterial({vertexColors:true});elem.onBeforeCompile=anime;elem.customProgramCacheKey=()=>'elem'+el;const plume=elem.clone();plume.onBeforeCompile=anime;plume.customProgramCacheKey=()=>'plume'+el;Object.assign(plume,{transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide});
  const P=(par,n,m,x=0,y=0,z=0)=>{const o=new T.Mesh(d[n],m);o.position.set(x,y,z);par.add(o);return o},groupe=(x,y,z,par=g)=>{const o=new T.Group();o.position.set(x,y,z);par.add(o);return o};
  P(g,'corps',peau);const tete=groupe(0,1.03,.03);tete.scale.setScalar(1.14);P(tete,'tete',peau);const F=[];
  for(const k of[-1,1]){const s=groupe(k*b.m[0],b.m[1],b.m[2],tete);s.scale.x=k;const o=P(s,'meche',elem);o.rotation.set(b.m[3],0,b.m[4]);F.push([o,b.ms||1])}
  const B=[-1,1].map(k=>{const a=groupe(k*.16,1,0);a.scale.x=k;P(a,'bras',peau);return a}),J=[-1,1].map(k=>{const j=groupe(k*.14,.52,0),o=groupe(0,0,0,j);o.scale.x=k;P(o,'jambe',peau);F.push([P(o,'genou',elem,0,-.37,.01),1]);return j});
  const q=groupe(...b.tq);P(q,'queue',peau);const bo=P(q,'bout',elem,...b.bt.slice(0,3));bo.rotation.set(b.bt[3],b.bt[4],b.bt[5]);F.push([bo,b.bt[6]]);
  const ail=[-1,1].map(k=>{const a=groupe(k*.07,.92,-.19);a.scale.x=k;for(const[r,l,w]of[[-.72,2.2,1.3],[-1.28,1.9,1.2],[-2,1.35,1]]){const o=P(a,'aile',plume,0,0,-.03);o.rotation.z=r;o.scale.set(w*1.15,l,.6)}return a}),au=aura(g,b.c1,b.c2);
  return{g,maj(t,v=0,niv=0,plein=0){const e=1+.2*niv+.32*plein;temps.value=t*(1+plein*.6);vent.value=-v*.5;au(t,e);ail.forEach((a,i)=>{const k=i?1:-1;a.rotation.y=k*(.18+.34*Math.sin(t*(6+3*plein)));a.scale.set(k*(.8+.2*e),.8+.2*e,1)});F.forEach(([o,s],i)=>o.scale.setScalar(s*(i<2?1+(e-1)*.7:1+(e-1)*.5)));tete.rotation.set(Math.sin(t*2.3)*.05,Math.sin(t*1.1)*.1,Math.sin(t*1.7)*.07);
    B.forEach((a,i)=>{const k=i?1:-1;a.rotation.z=k*(.2+.25*Math.sin(t*3.1+i)+Math.min(.7,v*.7));a.rotation.x=Math.sin(t*2.4+i*2)*.25});J.forEach((j,i)=>{j.rotation.x=.1+Math.sin(t*3.6+i*2.6)*.26+v*.5});q.rotation.y=Math.sin(t*2.2)*.3}}}
