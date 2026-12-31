// Affichage 3D : lit l'état de sim.js, ne le modifie jamais.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SKU from 'three/addons/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Effets,col,passeOndes} from './effets.js';
import {genre} from './formes.js';
import {creeSinge,chargeSinge,geo} from './singe.js';
import {creeEsprit,chargeEsprits} from './esprits.js';
import {RARETES,ENNEMIS,HEROS,COMBOS,ESSENCES,ELEMENTS,FUSIONS,RAYON,SORTS,DUREE,CARTES,EVTS} from './data.js';
import {visee,rayonF,cleF,pret,centre,lies} from './sim.js';import {I as TRAITS} from './icones.js';import {BULLES} from './data.js';
import {chargeBoss,creeBossS,bossPret} from './boss.js';
import * as son from './son.js';

export const DANGER='#ff1f45'; // rouge réservé aux attaques ennemies
const TAU=Math.PI*2,R=Math.random,O=new T.Object3D(),V=new T.Vector3(),CO=new T.Color(),blanc=new T.Color('#fff');
let hemi,bleM=null,terre=0;let rd,sc,cam,comp,bloom,soleil,FX,ctx,cv2,LG=1,HT=1,pr=1,sec=0,secousse=0,time=0,lent=0;
const M={},horde={},cadavres=[],chiffres=[],fantomes=[];let HE=[],moi=0,loin=false,boss=null,decor=null,gemM,gemO,flM,laM,coM,basse=false;
const bin=t=>{const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const lire=async(u,av)=>{const r=await fetch(u);if(!r.ok)throw Error(u+' : '+r.status);const t=await r.text();av(t.length);return t};
const glb=async(n,av)=>{const t=await lire('modeles/'+n+'.txt',av);return new Promise((ok,no)=>new GLTFLoader().parse(bin(t),'',ok,no))};

const fich={},prets={};
const monstre=(k,av=()=>{})=>fich[k]=fich[k]||lire('modeles/'+(ENNEMIS[k].mesh||k)+'.json',av).then(t=>prepare(k,JSON.parse(t)));
export const chargeCarte=(i,av)=>{const C=CARTES[i],L=['araignee','rodeur','guerrier','mage'].map(r=>C.m[r]||r).concat(C.elite,C.plus.map(p=>p[1]),'lutin');if(L.includes('vase'))L.push('gout');return Promise.all([...L.map(k=>monstre(k,av)),chargeBoss(C.boss)]).then(()=>{prets[i]=1})};
export const cartePrete=i=>!!prets[i];
// les héros arrivent un par un ; tant qu'un modèle manque, Orvane prend sa place
const herosF={};
const chargeHeros1=h=>herosF[h]=herosF[h]||(async()=>{const H=HEROS[h];if(H.piece){const j=await(await fetch('modeles/'+H.piece+'.json')).json(),G={};for(const k in j)G[k]=geo(j[k]);M[H.piece]=G}if(!M[H.mod])M[H.mod]=await glb(H.mod,()=>{});cliche(h)})();
export const chargeHeros=(L=Object.keys(HEROS))=>Promise.all(L.map(chargeHeros1));
export async function charge(canvas,canvas2,progres,carte=0,heros0='rodeur'){
  cv2=canvas2;ctx=cv2.getContext('2d');rd=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});rd.shadowMap.enabled=true;rd.shadowMap.autoUpdate=false;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.12;
  sc=new T.Scene();sc.background=new T.Color('#4d4150');sc.fog=new T.Fog('#5a4a52',34,88);cam=new T.PerspectiveCamera(42,1,.5,170);
  hemi=new T.HemisphereLight('#ffe3bd','#2c3a4a',1.5);sc.add(hemi);soleil=new T.DirectionalLight('#ffc27a',3.6);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);Object.assign(soleil.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:90});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.04;sc.add(soleil,soleil.target);
  const ps=await(await fetch('modeles/sorts.json')).json(),pg={};for(const k in ps)pg[k]=geo(ps[k]);FX=new Effets(sc,pg);
  comp=new EffectComposer(rd,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));FX.passe=passeOndes();comp.addPass(FX.passe);bloom=new UnrealBloomPass(new T.Vector2(4,4),.32,.5,1);comp.addPass(bloom);comp.addPass(new OutputPass());
  addEventListener('resize',taille);taille();
  let recu=0;const TOT=6.4e6,av=n=>{recu+=n;progres(Math.min(.97,recu/TOT))};
  const esp=Promise.all([chargeSinge(av),chargeEsprits(av)]);esp.catch(()=>{});
  const mobs=chargeCarte(carte,av);mobs.catch(()=>{});
  const [ra,wa,a1,a2]=await Promise.all([glb('ranger',av),glb('warrok',av),glb('anim1',av),glb('anim2',av)]);
  await esp;await Promise.all([chargeBoss('reine'),chargeBoss('crapaud')]).catch(()=>{});M.ranger=ra;M.warrok=wa;M.clips=[...a1.animations,...a2.animations];portraitise();await Promise.all([mobs,chargeHeros([heros0]).catch(()=>{})]);
  gemO=new T.OctahedronGeometry(.17,0);gemO.scale(1,1.5,1);gemM=new T.InstancedMesh(gemO,new T.MeshBasicMaterial(),320);
  const fl=new T.ConeGeometry(.09,.95,5);fl.rotateZ(-Math.PI/2);flM=new T.InstancedMesh(fl,new T.MeshBasicMaterial(),500);
  const la=new T.OctahedronGeometry(1,0);la.scale(1.5,.07,.34);laM=new T.InstancedMesh(la,new T.MeshBasicMaterial(),160);coM=new T.InstancedMesh(new T.IcosahedronGeometry(.6,0),new T.MeshBasicMaterial(),80);
  for(const m of[gemM,flM,laM,coM]){m.frustumCulled=false;m.count=0;m.setColorAt(0,blanc);sc.add(m)}
  progres(1)}
async function prepare(k,j){if(j.col)return prepareS(k,j);const D=ENNEMIS[k],uv=new T.BufferAttribute(new Float32Array(bin(j.uv)),2),idx=new T.BufferAttribute(new Uint16Array(bin(j.idx)),1),im=new Image();im.src=j.tex;await im.decode();const tx=new T.Texture(im);tx.flipY=j.flip;tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map:tx,side:T.DoubleSide}),toile=k==='araignee'||k==='veuve',N=j.nm,A=j.na;
  mat.onBeforeCompile=S=>{S.vertexShader='attribute vec3 posB;attribute float aMix;\n'+S.vertexShader.replace('#include <begin_vertex>','vec3 transformed=mix(position,posB,aMix);');S.fragmentShader=S.fragmentShader.replace('#include <opaque_fragment>','float liser=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);outgoingLight+=vec3(.85,.05,.13)*liser;\n#include <opaque_fragment>')};
  const P=j.frames.map(f=>{const q=new Int16Array(bin(f)),p=new Float32Array(q.length),s=D.h/8000;for(let i=0;i<q.length;i++)p[i]=q[i]*s;return p});
  if(toile){const b=P[N],h=D.h;for(let f=0;f<N;f++){const p=new Float32Array(b),w=f/N*TAU;for(let i=0;i<p.length;i+=3){const x=b[i]/h,z=b[i+2]/h,l=Math.max(T.MathUtils.smoothstep(Math.abs(x),.5,.82),T.MathUtils.smoothstep(-z,.58,.85));if(l<=0)continue;const ph=w+(x>0?Math.PI:0)+Math.atan2(z,Math.abs(x))*4.4;p[i+2]+=Math.sin(ph)*.3*h*l;p[i+1]+=Math.max(0,Math.cos(ph))*.36*h*l}P[f]=p}}
  horde[k]=P.map((p,f)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('posB',new T.BufferAttribute(f<N?P[(f+1)%N]:P[Math.min(f+1,N+A-1)],3));g.setAttribute('uv',uv);g.setIndex(idx);g.computeVertexNormals();
    const cap=D.elite?16:f<N?200:110,mi=new T.InstancedBufferAttribute(new Float32Array(cap),1);mi.setUsage(T.DynamicDrawUsage);g.setAttribute('aMix',mi);const m=new T.InstancedMesh(g,mat,cap);m.frustumCulled=false;m.count=0;m.setColorAt(0,blanc);m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m);return m});horde[k].N=N;horde[k].A=A}
// monstres sculptés : couleurs peintes sur les sommets, mêmes poses enchaînées que les autres
function prepareS(k,j){const D=ENNEMIS[k],N=j.nm,A=j.na,oc=new Uint8Array(bin(j.col)),cl=new Float32Array(oc.length),K=new T.Color();for(let i=0;i<oc.length;i+=3){K.setRGB(oc[i]/255,oc[i+1]/255,oc[i+2]/255,T.SRGBColorSpace);cl[i]=K.r;cl[i+1]=K.g;cl[i+2]=K.b}
  const ca=new T.BufferAttribute(cl,3),idx=new T.BufferAttribute(new Uint16Array(bin(j.idx)),1),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=S=>{S.vertexShader='attribute vec3 posB;attribute float aMix;\n'+S.vertexShader.replace('#include <begin_vertex>','vec3 transformed=mix(position,posB,aMix);');S.fragmentShader=S.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.16;').replace('#include <opaque_fragment>','float liser=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);outgoingLight+=vec3(.85,.05,.13)*liser*.75;\n#include <opaque_fragment>')};
  const P=j.frames.map(f=>{const q=new Int16Array(bin(f)),p=new Float32Array(q.length),s=D.h/8000;for(let i=0;i<q.length;i++)p[i]=q[i]*s;return p});
  const L=P.map((p,f)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('posB',new T.BufferAttribute(f<N?P[(f+1)%N]:P[Math.min(f+1,N+A-1)],3));g.setAttribute('color',ca);g.setIndex(idx);g.computeVertexNormals();const cap=D.elite||k==='lutin'?16:f<N?200:110,mi=new T.InstancedBufferAttribute(new Float32Array(cap),1);mi.setUsage(T.DynamicDrawUsage);g.setAttribute('aMix',mi);const m=new T.InstancedMesh(g,mat,cap);m.frustumCulled=false;m.count=0;m.setColorAt(0,blanc);m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m);return m});L.N=N;L.A=A;horde[k]=L}
function taille(){LG=innerWidth;HT=innerHeight;pr=Math.min(devicePixelRatio||1,basse?1:1.75);rd.setPixelRatio(pr);rd.setSize(LG,HT,false);comp.setPixelRatio(pr);comp.setSize(LG,HT);bloom.setSize(LG*pr/2,HT*pr/2);const q=Math.min(devicePixelRatio||1,2);cv2.width=LG*q;cv2.height=HT*q;ctx.setTransform(q,0,0,q,0,0);cam.aspect=LG/HT;cam.updateProjectionMatrix()}

/* ---------- personnages ---------- */
function std(c,o={}){return new T.MeshStandardMaterial({color:c,roughness:.6,flatShading:true,...o})}
const tailleM=m=>{m.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m);return b.max.y-b.min.y};let ECH=0;
export function perso(cls){const H=HEROS[cls],src=M[H.mod],m=SKU.clone(src.scene),g=new T.Group(),pv=new T.Group();pv.add(m);g.add(pv);const B={};ECH=ECH||2.05/tailleM(M.ranger.scene);m.updateMatrixWorld(true);let sq=null;m.traverse(o=>{if(o.isMesh){if(o.isSkinnedMesh)sq=sq||o.skeleton;o.castShadow=true;o.frustumCulled=false;o.material=o.material.clone();if(o.material.map)o.material.map.colorSpace=T.SRGBColorSpace;if(H.piece)o.visible=false}if(o.isBone)B[o.name]=o});
  if(H.piece){const mt=new T.MeshLambertMaterial({vertexColors:true}),P=M[H.piece];mt.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','float li=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=vColor.rgb*.16+vec3(1.,.62,.3)*li*.45;')};
    const pose=(n,os,mir)=>{const i=sq.bones.findIndex(b=>b.name===os),o=new T.Mesh(P[n],mt);o.matrixAutoUpdate=false;o.matrix.copy(sq.boneInverses[i]);if(mir)o.matrix.multiply(new T.Matrix4().makeScale(-1,1,1));o.castShadow=true;o.frustumCulled=false;sq.bones[i].add(o)};
    pose('head','head');pose('chest','chest');pose('chest2','chest');pose('hips','hips');for(const n of['upperarm','lowerarm','hand','upperleg','lowerleg','foot']){pose(n,n+'l');pose(n,n+'r',1)}}
  m.scale.multiplyScalar(ECH*(H.piece?1.06:1));
  g.userData.mains=[B.handslotl||B.handl,B.handslotr||B.handr];
  const mx=new T.AnimationMixer(m),act={};M.clips.forEach(c=>act[c.name]=mx.clipAction(c));act.Idle_A.play();return{g,pv,m,mx,act,cur:'Idle_A',cls}}
const heroPret=h=>{const H=HEROS[h];return M[H.mod]&&(!H.piece||M[H.piece])?h:'rodeur'};
function anime(P,n,once,ts=1){const a=P.act[n];if(!a)return;if(P.cur!==n){const o=P.act[P.cur];a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat,Infinity);a.clampWhenFinished=!!once;a.fadeIn(.13).play();o&&o.fadeOut(.13);P.cur=n}a.paused=false;a.timeScale=ts}
function creeBoss(){const m=SKU.clone(M.warrok.scene),g=new T.Group();g.add(m);m.updateMatrixWorld(true);const mx=new T.AnimationMixer(m),act={};M.warrok.animations.forEach(c=>act[c.name]=mx.clipAction(c));act.idle.play();mx.update(.1);m.updateMatrixWorld(true);const bb=new T.Box3();m.traverse(o=>o.isBone&&bb.expandByPoint(o.getWorldPosition(V)));const s=ENNEMIS.boss.h/((bb.max.y-bb.min.y)*1.1);m.scale.multiplyScalar(s);m.position.y=-bb.min.y*s;const mats=[];m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.material=o.material.clone();if(o.material.map)o.material.map.colorSpace=T.SRGBColorSpace;o.material.emissive=new T.Color(0);o.material.metalness=.1;o.material.roughness=.7;o.material.color.multiplyScalar(2);mats.push(o.material)}});sc.add(g);return{g,m,mx,act,cur:'idle',mats,suite:0}}

// la Reine et le Crapaud-roi : zones rouges communes, gestes propres
function bossSculpt(G,b,dt){if(!bossPret(b.k))return;if(boss&&boss.k!==b.k){sc.remove(boss.g);boss=null}if(!boss){boss=creeBossS(b.k);sc.add(boss.g)}const B=boss,Ac=b.act,k=Ac?1-Ac.t/Ac.t0:0,tel=col(DANGER);B.g.visible=true;let air=0,x=b.x,z=b.z,y=0;
  if(Ac){if(Ac.k==='saut'){const u=Math.max(0,(k-.22)/.78);if(u>0){air=u;y=Math.sin(Math.PI*u)*6;x+=(Ac.x-b.x)*u;z+=(Ac.z-b.z)*u}}const l=Ac.r/2;
    if(Ac.k==='cercle'||Ac.k==='saut'||Ac.k==='dards'||Ac.k==='spirale'||Ac.k==='vague')FX.dan.add(Ac.x,.07,Ac.z,Ac.r,Ac.r,0,tel,Ac.k==='dards'||Ac.k==='spirale'?.5:.75,4,k,0);
    else if(Ac.k==='charge'||Ac.k==='langue')FX.dan.add(Ac.x+Math.cos(Ac.ang)*l,.07,Ac.z+Math.sin(Ac.ang)*l,l,Ac.k==='langue'?1.25:1.9,Ac.ang,tel,.75,6,k,0);
    else FX.sol.add(b.x,.08,b.z,3.4*(1-.4*k),3.4*(1-.4*k),time*3,tel,.8,7)}
  if(B.lg>0){B.lg-=dt;const q=Math.sin(Math.PI*Math.min(1,B.lg/.28)),L=14*q,c=Math.cos(B.la),s=Math.sin(B.la);FX.fil.add(b.x+c*1.6,1.5,b.z+s*1.6,b.x+c*(1.6+L),1,b.z+s*(1.6+L),1.5,col('#ff7d92'),1);FX.air.add(b.x+c*(1.6+L),1.1,b.z+s*(1.6+L),1,1,0,col('#ff9aa8'),1,9,0,0)}
  B.g.position.set(x,y,z);let q=Math.PI/2-b.a-B.g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));B.g.rotation.y+=q*Math.min(1,dt*9);if(!(b.gel>0))B.maj(time,Ac&&({spirale:'dards',vague:'crachat'}[Ac.k]||Ac.k),k,b.dort,air);
  B.coup.value.set(b.fl>0?'#6a3018':b.gel>0?'#123a52':b.final?'#2a0804':'#000');FX.sol.add(x,.04,z,b.k==='crapaud'?5.4:3.6,b.k==='crapaud'?5:3.6,0,noir,.5,9,0,0);
  if(b.final&&R()<.5)FX.part({x:b.x+(R()-.5)*2.4,y:1+R()*3,z:b.z+(R()-.5)*2.4,vy:2,g:1,c:col(b.k==='reine'?'#ffc23a':'#7dffb0'),s:.24,d:.7})}
// événements : ce qui se voit au sol
let malle=null;
function evenements(G,dt){const E=G.evt,S=FX.sol,A=FX.air;if(malle)malle.visible=false;if(!E)return;
  if(E.k==='voleur'){const o=col('#ffd34a');S.add(E.x,.06,E.z,2,2,time*4,o,.8,1,.5);FX.fil.add(E.x,1.5,E.z,E.x,10,E.z,.5,o,.35);A.add(E.x,1.2,E.z,2.4,2.4,0,o,.45,0);if(R()<.4)FX.gerbe(E.x,E.z,1,'#ffe27a',2,.18,{g:2})}
  if(E.k==='maudit'&&!E.ph){if(!malle){malle=new T.Group();const M1=std('#4a2a6e'),M2=std('#c77bff',{emissive:'#8a3ad8',emissiveIntensity:.7}),b=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;malle.add(o)};b(1.7,.8,1.1,M1,0,.4,0);b(1.8,.42,1.2,M1,0,1.02,0);for(const x of[-.6,.6])b(.17,1.3,1.26,M2,x,.64,0);b(.34,.34,.14,M2,0,.78,.62);sc.add(malle)}malle.visible=true;malle.position.set(E.x,.06*Math.sin(time*9),E.z);malle.rotation.y=.12*Math.sin(time*7);const c=col('#c77bff');S.add(E.x,.06,E.z,3.2,3.2,time*.8,c,.9,7);FX.fil.add(E.x,1,E.z,E.x,9,E.z,.7,c,.4);A.add(E.x,1,E.z,3.4,3.4,0,c,.4,0)}
  if(E.k==='maudit'&&E.ph)S.add(E.x,.06,E.z,9,9,time*.4,col('#c77bff'),.5,7);
  if(E.k==='cercle'){const c=col('#ffe08a'),d=G.js.some(j=>!j.p.mort&&Math.hypot(j.p.x-E.x,j.p.z-E.z)<E.r);S.add(E.x,.06,E.z,E.r,E.r,time*.35,c,d?1:.6,7);S.add(E.x,.055,E.z,E.r*Math.max(.05,E.p),E.r*Math.max(.05,E.p),0,c,.55,0);FX.fil.add(E.x,0,E.z,E.x,11,E.z,.5+1.6*E.p,c,.35+.3*E.p);if(d&&R()<.6){const a=R()*TAU;FX.gerbe(E.x+Math.cos(a)*E.r*.9,E.z+Math.sin(a)*E.r*.9,1,'#ffe08a',1.5,.2,{g:-3})}}
  if(E.k==='ruee'&&E.sp>0&&E.t>7.2){const k=Math.min(1,(9-E.t)/1.7);FX.dan.add(E.x,.07,E.z,26,6,Math.atan2(E.s,E.c),col(DANGER),.7,6,k,0)}}
export function langue(a){if(boss){boss.lg=.28;boss.la=a}}

/* ---------- décor de Fauchelande ---------- */
const bruit=(x,z)=>Math.sin(x*.11+1.3)*Math.cos(z*.13-.4)+Math.sin(x*.047-z*.061)*.8+Math.sin(x*.31+z*.27)*.25;
function texSol(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#b9b9a8';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=R()*512,y=R()*512,l=3+R()*9,a=-1.57+(R()-.5)*1.2,k=120+R()*125|0;g.strokeStyle=`rgba(${k},${k},${k*.82|0},.32)`;g.lineWidth=.8+R();for(const[dx,dy]of[[0,0],[512,0],[-512,0],[0,512],[0,-512]]){if(x+dx<-12||x+dx>524||y+dy<-12||y+dy>524)continue;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx+Math.cos(a)*l,y+dy+Math.sin(a)*l);g.stroke()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(34,34);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let solT=null;
// une terre par partie : les couleurs changent, le terrain et les règles restent les mêmes
export const TERRES=[
 {n:'Les blés de Fauchelande',sol:['#5f7a42','#a3934a','#7d5a3a','#33463a'],ble:'#d6b886',arb:['#c0692b','#d99535','#99843a','#ad4d2a'],roc:'#8a8378'},
 {n:'Les lavandes d’Ombelle',sol:['#4d5f80','#7f66c4','#57458a','#332f5c'],ble:'#a27cff',arb:['#e0b04a','#d88f3c','#c9a35a','#a8b04a'],roc:'#9a92a8'},
 {n:'Le marais bleu',sol:['#1f5f7a','#2f8f9c','#2f4a78','#1c3450'],ble:'#5ad4ea',arb:['#2f8f7c','#3f7fa0','#55a878','#2f6a86'],roc:'#6f8790'}];
export const terreDe=G=>{if(G.terre!==undefined)return G.terre;const o=G.obs[0];return o?Math.abs(Math.round((o.x*7.3+o.z*3.1)*10))%3:0};
// le ciel suit la partie : fin de journée, crépuscule, nuit de lune, puis lune rouge pour Grondecorne
const CIELS=[[0,'#5b4753','#6a5250','#ffe3bd','#34424a',1.55,'#ffc27a',3.7],[.3,'#4d3a58','#5a4560','#ffd2c0','#33385a',1.5,'#ff9f6a',3.3],[.58,'#232a4c','#2c3558','#b8ccff','#2a3560',1.75,'#a9c4ff',2.5],[.92,'#1c2244','#262e52','#b4c4ff','#2c3058',1.8,'#a8bcff',2.5],[1,'#3a1424','#451c2c','#ffc0b4','#3a2444',1.75,'#ff8a6a',3.2]].map(c=>c.map((v,i)=>typeof v==='string'?new T.Color(v):v));
let eclK=0,eclV=0;const CNUIT=new T.Color('#0c0a1c');let cielK=-1;function ciel(k,dt){cielK=cielK<0||Math.abs(k-cielK)>.3?k:cielK+(k-cielK)*Math.min(1,dt*.8);let i=0;while(i<CIELS.length-2&&cielK>CIELS[i+1][0])i++;const a=CIELS[i],b=CIELS[i+1],q=Math.max(0,Math.min(1,(cielK-a[0])/(b[0]-a[0])));sc.background.copy(a[1]).lerp(b[1],q);sc.fog.color.copy(a[2]).lerp(b[2],q);hemi.color.copy(a[3]).lerp(b[3],q);hemi.groundColor.copy(a[4]).lerp(b[4],q);hemi.intensity=a[5]+(b[5]-a[5])*q;soleil.color.copy(a[6]).lerp(b[6],q);soleil.intensity=a[7]+(b[7]-a[7])*q;eclK+=(eclV-eclK)*Math.min(1,dt*1.6);if(eclK>.01){const n=eclK;hemi.intensity*=1-.5*n;soleil.intensity*=1-.72*n;sc.background.lerp(CNUIT,n*.85);sc.fog.color.lerp(CNUIT,n*.85)}sc.fog.near=34-20*eclK;sc.fog.far=88-34*eclK;if(bleM)bleM.color.set(TERRES[terre].ble).multiply(CO.copy(soleil.color).lerp(blanc,.45)).multiplyScalar(1-.3*Math.min(1,cielK*1.5))}

function inst(geo,mat,L,ombre=true){const m=new T.InstancedMesh(geo,mat,L.length);L.forEach((l,i)=>{O.position.set(l.x,l.y||0,l.z);O.rotation.set(l.rx||0,l.a||0,l.rz||0);O.scale.set(l.sx||l.s||1,l.sy||l.s||1,l.sz||l.s||1);O.updateMatrix();m.setMatrixAt(i,O.matrix);l.c&&m.setColorAt(i,CO.set(l.c))});m.castShadow=ombre;m.receiveShadow=true;return m}
const uVent={value:0},uJ={value:new T.Vector3()};
function construit(G){
  if(decor){sc.remove(decor);decor.traverse(o=>o.geometry&&o.geometry.dispose())}decor=new T.Group();sc.add(decor);terre=terreDe(G);const TT=TERRES[terre];
  const g=new T.PlaneGeometry(260,260,130,130);g.rotateX(-Math.PI/2);const P=g.attributes.position,C=new Float32Array(P.count*3),[h1,h2,h3,h4]=TT.sol.map(c=>new T.Color(c));
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),d=Math.hypot(x,z),b=bruit(x,z);CO.copy(h1).lerp(h2,T.MathUtils.smoothstep(b,-.2,1.3));CO.lerp(h3,T.MathUtils.smoothstep(-b,.55,1.3)*.8);for(const L of G.lieux){const q=Math.hypot(L.x-x,L.z-z);CO.lerp(h3,Math.max(0,1-q/(L.k==='repaire'?13:5.5))*.85)}CO.lerp(h4,T.MathUtils.smoothstep(d,RAYON-4,RAYON+8));C.set([CO.r,CO.g,CO.b],i*3);if(d>RAYON+2)P.setY(i,Math.min(9,(d-RAYON-2)*.35)*(.7+.4*Math.sin(x*.3)*Math.cos(z*.28)))}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();solT=solT||texSol();const s=new T.Mesh(g,new T.MeshLambertMaterial({map:solT,vertexColors:true}));s.receiveShadow=true;decor.add(s);
  // blé, couché par le vent et par les pas du joueur
  const bl=new T.BufferGeometry(),bp=[],bc=[];for(let i=0;i<9;i++){const a=i*2.4,r=.08+.34*Math.sqrt(i/9),x=Math.cos(a)*r,z=Math.sin(a)*r,h=.5+.32*((i*7)%5)/5,l=.035,ex=Math.cos(a)*.1,ez=Math.sin(a)*.1;bp.push(x-l,0,z,x+l,0,z,x+ex,h,z+ez);bc.push(.32,.27,.1,.32,.27,.1,.95,.74,.32);bp.push(x+ex-.05,h*.72,z+ez,x+ex+.05,h*.72,z+ez,x+ex*1.5,h*1.14,z+ez*1.5);bc.push(.9,.66,.24,.9,.66,.24,1,.86,.48)}
  bl.setAttribute('position',new T.Float32BufferAttribute(bp,3));bl.setAttribute('color',new T.Float32BufferAttribute(bc,3));bl.setAttribute('normal',new T.Float32BufferAttribute(bp.map((_,i)=>i%3===1?1:0),3));
  const LB=[];for(let i=0;i<30000&&LB.length<(basse?3500:9000);i++){const a=R()*TAU,d=Math.sqrt(R())*(RAYON+3),x=Math.cos(a)*d,z=Math.sin(a)*d;if(bruit(x,z)<.42||d<6||G.mares.some(m=>Math.hypot(m.x-x,m.z-z)<m.r+.4)||G.lieux.some(l=>Math.hypot(l.x-x,l.z-z)<(l.k==='repaire'?12:4.6)))continue;LB.push({x,z,a:R()*TAU,s:.8+R()*.6})}
  const bm=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:TT.ble});bleM=bm;cielK=-1;bm.onBeforeCompile=S=>{S.uniforms.uV=uVent;S.uniforms.uJ=uJ;S.vertexShader='uniform float uV;uniform vec3 uJ;\n'+S.vertexShader.replace('#include <project_vertex>','vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);float hh=max(0.,wp.y);wp.x+=hh*(.22*sin(uV*1.7+wp.x*.35+wp.z*.22)+.1);vec2 dj=wp.xz-uJ.xz;float q=length(dj);float pl=smoothstep(1.7,.2,q);wp.xz+=dj/max(q,.05)*pl*hh*1.1;wp.y*=1.-pl*.72;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;')};
  const bi=inst(bl,bm,LB,false);bi.receiveShadow=false;decor.add(bi);
  const arb=G.obs.filter(o=>o.k==='arbre'),ro=G.obs.filter(o=>o.k==='roche');for(let i=0;i<150;i++){const a=i/150*TAU+R()*.03,d=RAYON+3+R()*13;(R()<.75?arb:ro).push({x:Math.cos(a)*d,z:Math.sin(a)*d,r:1+R()*.9,a:R()*TAU,y:Math.max(0,(d-RAYON-3)*.27)})}
  const F=[],TE=TT.arb,rd3=k=>TE[k%4];
  if(terre===2){ // marais : champignons géants, souches et nénuphars
    const ch=new T.SphereGeometry(1,14,7,0,TAU,0,Math.PI/2);decor.add(inst(new T.CylinderGeometry(.3,.46,2.4,8),std('#d9cfae',{flatShading:false}),arb.map(o=>({x:o.x,z:o.z,y:(o.y||0)+1.1,s:o.r*.85,a:o.a,rz:.08*Math.sin(o.a*3)}))));arb.forEach((o,i)=>F.push({x:o.x,z:o.z,y:(o.y||0)+2.1*o.r*.85,s:o.r*1.55,sy:o.r*1.05,a:o.a,rz:.12*Math.sin(o.a*3),c:rd3(i)}));decor.add(inst(ch,std('#fff',{roughness:.55,flatShading:false,side:T.DoubleSide}),F));
    const po=[];arb.forEach(o=>{for(let k=0;k<5;k++){const a=o.a+k*1.3,u=.35+.4*(k%2);po.push({x:o.x+Math.cos(a)*o.r*1.55*Math.sin(u*1.57),z:o.z+Math.sin(a)*o.r*1.55*Math.sin(u*1.57),y:(o.y||0)+2.1*o.r*.85+o.r*1.05*Math.cos(u*1.57),s:o.r*(.12+.06*(k%3)),c:'#fff2c8'})}});decor.add(inst(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:'#fff2c8',emissive:'#7fe0d0',emissiveIntensity:.35}),po,false));
    const ne=[];G.mares.forEach(m=>{const e=new T.Mesh(new T.CircleGeometry(m.r,30),new T.MeshLambertMaterial({color:'#1f7f9c',emissive:'#1b6f92',emissiveIntensity:.5,transparent:true,opacity:.86}));e.rotation.x=-Math.PI/2;e.position.set(m.x,.045,m.z);e.receiveShadow=true;decor.add(e);const b=new T.Mesh(new T.RingGeometry(m.r-.16,m.r+.1,34),new T.MeshBasicMaterial({color:'#9fe8e4',transparent:true,opacity:.45}));b.rotation.x=-Math.PI/2;b.position.set(m.x,.05,m.z);decor.add(b);for(let i=0;i<4;i++){const a=R()*TAU,d=m.r*(.35+.5*R());ne.push({x:m.x+Math.cos(a)*d,z:m.z+Math.sin(a)*d,y:.08,s:.35+R()*.45,sy:1,a:R()*6,c:R()<.5?'#4fc48a':'#79d69a'})}});if(ne.length)decor.add(inst(new T.CylinderGeometry(1,1,.05,12,1,false,.35,5.7),std('#fff',{roughness:.7}),ne,false))}
  else if(terre===1){ // lavandes : cyprès et colonnes en ruine
    decor.add(inst(new T.CylinderGeometry(.2,.3,1.2,6),std('#6b4a3c'),arb.map(o=>({x:o.x,z:o.z,y:(o.y||0)+.5,s:o.r*.8,a:o.a}))));arb.forEach((o,i)=>{F.push({x:o.x,z:o.z,y:(o.y||0)+2.7*o.r*.8,s:o.r*.72,sy:o.r*2.1,a:o.a,c:['#4f8f6a','#3f7f6e','#5f9a62','#47847a'][i%4]})});decor.add(inst(new T.IcosahedronGeometry(1,1),std('#fff',{roughness:.9}),F))}
  else{decor.add(inst(new T.CylinderGeometry(.24,.42,2.6,6),std('#5b3d2a'),arb.map(o=>({x:o.x,z:o.z,y:(o.y||0)+1.2,s:o.r*.85,a:o.a}))));arb.forEach((o,i)=>{const c=rd3(i);for(let k=0;k<3;k++){const a=o.a+k*2.1;F.push({x:o.x+Math.cos(a)*o.r*(k?.75:0),z:o.z+Math.sin(a)*o.r*(k?.75:0),y:(o.y||0)+(2.5+(k?0:.7))*o.r*.85,s:o.r*(k?.95:1.2),sy:o.r*.8,a:a,c})}});decor.add(inst(new T.IcosahedronGeometry(1,1),std('#fff',{roughness:.95}),F))}
  if(terre===1){const rc=ro.filter((_,i)=>i%2),rs=ro.filter((_,i)=>!(i%2));decor.add(inst(new T.CylinderGeometry(.62,.7,2.4,10),std('#cfc6dc',{roughness:.9}),rc.map(o=>({x:o.x,z:o.z,y:(o.y||0)+.9*o.r,s:o.r,sy:o.r*(.6+.5*((o.a*7)%1)),a:o.a,rz:.07*Math.sin(o.a*5)}))));decor.add(inst(new T.DodecahedronGeometry(1,0),std(TT.roc,{roughness:.95}),rs.map(o=>({x:o.x,z:o.z,y:(o.y||0)+o.r*.3,s:o.r,sy:o.r*.75,a:o.a,rx:o.a*.1}))))}
  else decor.add(inst(new T.DodecahedronGeometry(1,0),std(TT.roc,{roughness:.95}),ro.map(o=>({x:o.x,z:o.z,y:(o.y||0)+o.r*.3,s:o.r,sy:o.r*.75,a:o.a,rx:o.a*.1}))));
  G.lieux.forEach(L=>{const q=new T.Group();q.position.set(L.x,0,L.z);const A=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;q.add(o);return o};
    if(L.k==='coffre'){q.rotation.y=R()*TAU;A(new T.BoxGeometry(1.25,.62,.8),std('#7a4a26'),0,.31);const c=new T.Group();c.position.set(0,.62,-.4);q.add(c);const o=new T.Mesh(new T.CylinderGeometry(.4,.4,1.25,8,1,false,0,Math.PI),std('#8b5529'));o.rotation.set(0,0,Math.PI/2);o.position.z=.4;o.castShadow=true;c.add(o);const or=std('#e0a83e',{metalness:.7,roughness:.3});for(const x of[-.45,.45])A(new T.BoxGeometry(.12,.66,.84),or,x,.33);A(new T.BoxGeometry(.2,.24,.08),or,0,.55,.42);L.v={couv:c}}
    if(L.k==='pierre'){A(new T.CylinderGeometry(1.5,1.8,.34,8),std('#7d7688'),0,.17);A(new T.CylinderGeometry(.62,.85,.8,6),std('#8d8699'),0,.7);for(let i=0;i<5;i++){const a=i/5*TAU,o=A(new T.BoxGeometry(.55,1.7+(i%3)*.5,.38),std('#6d6678'),Math.cos(a)*3.5,.8,Math.sin(a)*3.5);o.rotation.set((i%2)*.12,-a,.08)}const k=A(new T.OctahedronGeometry(.42),new T.MeshBasicMaterial({color:ELEMENTS[L.el].c}),0,2);k.scale.set(1.5,2.4,1.5);L.v={cri:k}}
    if(L.k==='source'){A(new T.TorusGeometry(1.35,.3,6,14),std('#8f8a80'),0,.22).rotation.x=Math.PI/2;const e=A(new T.CircleGeometry(1.3,20),new T.MeshBasicMaterial({color:'#5fe0c8'}),0,.27);e.rotation.x=-Math.PI/2;e.castShadow=false;L.v={eau:e}}
    if(L.k==='repaire'){for(let i=0;i<13;i++){const a=i/13*TAU+.2;if(i===3||i===4)continue;const o=A(new T.ConeGeometry(.55+R()*.3,3.4+R()*2.6,5),std(['#d8c8a6','#f0b23c','#5fae8a'][terre],{roughness:.8}),Math.cos(a)*10.5,1.5,Math.sin(a)*10.5);o.rotation.set(Math.sin(a)*-.4,0,Math.cos(a)*.4)}for(let i=0;i<9;i++){const o=A(new T.IcosahedronGeometry(.3+R()*.3,0),std(['#cdbf9f','#e8912c','#d8f0c0'][terre]),(R()-.5)*14,.15,(R()-.5)*14);o.rotation.set(R()*3,R()*3,0)}L.v={}}
    decor.add(q)})}

export function nouvelle(G){appris={};construit(G);FX.vide();SC.forEach(o=>{o.t=9;o.m.visible=false});cadavres.length=chiffres.length=0;if(boss){sc.remove(boss.g);boss=null}setHeros(G);if(G.js.length<2)ELF[1].forEach(L=>L.g.visible=false);ELF.flat().forEach(L=>L.tr.length=0);G.J=G.js.find(j=>j.i===moi)||G.js[0];cam.userData.x=G.p.x;cam.userData.z=G.p.z;lent=0}
// moi : numéro du joueur assis devant cet écran
export function setMoi(i){moi=i}
const HK=[{},{}];
function setHeros(G){for(let i=0;i<2;i++){for(const k in HK[i])HK[i][k].g.visible=false;HE[i]=null;const j=G.js[i];if(!j)continue;const k=heroPret(j.perso.h);let h=HK[i][k];if(!h){h=HK[i][k]=perso(k);sc.add(h.g)}HE[i]=h;h.g.visible=true;anime(h,'Idle_A');h.pv.rotation.set(0,0,0);h.pv.position.y=0}}
let appris={},unionT=-9;
// deux petits elfes : corps, bonnet pointu, oreilles, ailes. Dessin provisoire, simple à remplacer.
const ELF=[0,1].map(()=>[0,1].map(()=>{const racine=new T.Group(),g=new T.Group();racine.add(g);racine.visible=false;const hab=new T.MeshBasicMaterial(),peau=new T.MeshBasicMaterial({color:'#c98f66'}),aile=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}),noirM=new T.MeshBasicMaterial({color:'#2a1a2e'});
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);g.add(o);return o};
  add(new T.ConeGeometry(.2,.42,8),hab,0,-.18,0);add(new T.SphereGeometry(.17,12,10),peau,0,.12,0);add(new T.ConeGeometry(.17,.42,8),hab,0,.38,-.03,-.25);
  for(const k of[-1,1]){add(new T.ConeGeometry(.045,.2,5),peau,k*.21,.14,0,0,0,-k*1.35);add(new T.SphereGeometry(.03,6,5),noirM,k*.065,.13,.155)}
  const w=new T.CircleGeometry(.27,14),W=[-1,1].map(k=>{const o=new T.Group();o.position.set(k*.06,0,-.13);const a=new T.Mesh(w,aile);a.position.set(k*.24,.12,0);a.scale.set(1,.62,1);a.rotation.z=k*.5;const b=new T.Mesh(w,aile);b.position.set(k*.18,-.12,0);b.scale.set(.7,.42,1);b.rotation.z=-k*.4;o.add(a,b);g.add(o);return o});
  const or=new T.MeshBasicMaterial({color:'#ffcf5a'}),cour=new T.Group();for(let i=0;i<7;i++){const a=i/7*6.283,o=new T.Mesh(new T.ConeGeometry(.045,.2,4),or);o.position.set(Math.cos(a)*.19,.27,Math.sin(a)*.19);cour.add(o)}{const o=new T.Mesh(new T.TorusGeometry(.19,.028,6,18),or);o.rotation.x=Math.PI/2;o.position.y=.18;cour.add(o)}g.add(cour);
  const plume=new T.MeshBasicMaterial({transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}),W2=[-1,1].map(k=>{const o=new T.Group();o.position.set(k*.05,.02,-.16);for(let i=0;i<3;i++){const a=new T.Mesh(w,plume);a.position.set(k*(.34-.05*i),.26-.2*i,-.02*i);a.scale.set(1.35-.25*i,.42,1);a.rotation.z=k*(.75-.55*i);o.add(a)}g.add(o);return o});
  return{g:racine,corps:g,esp:{},hab,W,tr:[],cour,W2,plume}}));
function parure(G,m,o,x,y,z,i){const S=FX.sol,A=FX.air,c=col(ELEMENTS[m.el].c),f=k=>m.f.includes(k);
  if(f('cour')){const r=2*G.S.zone;S.add(x,.07,z,2.5*G.S.zone,2.5*G.S.zone,-time*3,col('#ff7a1e'),.4,13,-time*.8%1,.6);for(let j=0;j<5;j++){const a=time*4.6+j*1.257;A.add(x+Math.cos(a)*r,1.1,z+Math.sin(a)*r,.7,1.05,0,c,1,21,time*2+j*.3,0)}}
  if(f('siph'))S.add(x,.07,z,3.2,3.2,-time*7,c,.4,13,-time*1.2%1,.6);
  if(f('orag')&&R()<.09)FX.foudre(x,y+.4,z,x+(R()-.5)*2.4,y+2+R(),z+(R()-.5)*2,ELEMENTS.foudre.c,.16,.09,1);
  if(f('gard')&&i===G.mains.indexOf(m)){const k=1-Math.max(0,G.gaT)/3.4;S.add(G.p.x,.06,G.p.z,1.4+k*1.4,1.4+k*1.4,time*.8,c,.25+.4*k,7)}
  if(f('bris')||f('lanc'))A.add(x,y-.1,z,.95,.95,-time*1.2,c,.7,11)}
// tenues : une teinte posée sur les couleurs d'origine, et un accessoire
const tenueDe=(J,el)=>tenues[J.i]&&tenues[J.i][el]||'';
export const tenues=[{},{}];
const TEINTE={or:'mix(vec3(.36,.12,.02),vec3(1.,.74,.2),smoothstep(0.,.75,gr))*(.3+gr*1.1),.74',nuit:'mix(vec3(.05,.03,.17),vec3(.52,.5,1.),smoothstep(.05,.85,gr))*(.35+gr*1.1),.78'};
function esprit(el,tn){const E=el==='feu'?creeSinge():creeEsprit(el);if(!E||!TEINTE[tn])return E;const vus=new Set();
  E.g.traverse(o=>{const m=o.material;if(!m||!m.vertexColors||vus.has(m))return;vus.add(m);const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+tn;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace(/vColor\.rgb\*/g,'diffuseColor.rgb*').replace('#include <color_fragment>',`#include <color_fragment>\nfloat gr=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,${TEINTE[tn]});`)}});
  const a=new T.Group(),mt=(c,e=0)=>new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:e,flatShading:true}),J=mt('#ffd04a',.35);
  if(tn==='or'){const b=new T.Mesh(new T.CylinderGeometry(.2,.185,.1,14,1,true),J);b.material.side=T.DoubleSide;a.add(b);for(let i=0;i<7;i++){const w=i/7*TAU,p=new T.Mesh(new T.ConeGeometry(.05,.17,4),J);p.position.set(Math.cos(w)*.195,.11,Math.sin(w)*.195);a.add(p);const r=new T.Mesh(new T.OctahedronGeometry(.03),mt(i%2?'#ff5a6a':'#6ad0ff',.5));r.position.set(Math.cos(w)*.21,0,Math.sin(w)*.21);a.add(r)}}
  else{const V=mt('#3b2f8c',.15),b=new T.Mesh(new T.CylinderGeometry(.36,.4,.045,18),V),c=new T.Mesh(new T.ConeGeometry(.23,.42,14),V),d=new T.Mesh(new T.ConeGeometry(.105,.26,10),V),e=new T.Mesh(new T.CylinderGeometry(.236,.24,.06,14),J);c.position.y=.2;d.position.set(.06,.44,-.05);d.rotation.set(-.35,0,-.6);e.position.y=.05;a.add(b,c,d,e);for(const[x,y,z]of[[.12,.17,.14],[-.09,.26,.12],[.0,.12,.21]]){const q=new T.Mesh(new T.OctahedronGeometry(.032),mt('#fff0b0',1));q.position.set(x,y,z);a.add(q)}}
  const H={feu:[.02,.86,.02],givre:[0,.83,-.02],foudre:[0,.8,-.02],vent:[0,.84,.0]}[el];a.position.set(...H);a.rotation.x=-.1;E.tete.add(a);return E}
function elfes(G,dt,mode){const S=FX.sol,A=FX.air,p=G.p,vit=mode==='titre',q=pret(G),dbl=!vit&&q>=1;ELF[G.J.i].forEach((L,i)=>{if(!L.g.parent)sc.add(L.g);const o=G.elfes[i],m=G.mains[i],c=col(ELEMENTS[m.el].c),w=Math.sin(time*(3+i*.4)+i*2)*.12;L.g.visible=!p.mort;if(p.mort)return;
    let x=o.x,z=o.z,y=(G.epaule?1.75:1.55)+w,e=vit?.95:1.45;L.pr=(L.pr||0)+((dbl||!vit&&(L.tenu||0)>time?1:0)-(L.pr||0))*Math.min(1,dt*9);const P=L.pr,C0=centre(G);if(P>.01){const a=time*4+i*Math.PI;x+=(C0.x+(i?1:-1)*(1.2+.12*Math.sin(time*5))-x)*P;z+=(C0.z+Math.sin(a)*.22-z)*P;y+=.35*P;e*=1+.75*P}if(vit){x=p.x+(i?1:-1)*1.08;z=p.z+.25;y=1.5+w}
    const k=Math.min(1,m.ch),su=Math.max(0,m.ch-1),sp=o.sp||0;L.g.position.set(x,y,z);L.g.scale.setScalar(e*(1+.15*su));L.g.rotation.set(vit?0:-.5+Math.min(.4,sp*.02),vit?0:Math.max(-.7,Math.min(.7,(o.vx||0)*.05)),-Math.max(-.5,Math.min(.5,(o.vx||0)*.03)));const tk=tenueDe(G.J,m.el),ke=m.el+tk;if(!L.esp[ke]){const q=esprit(m.el,tk);if(q){L.esp[ke]=q;L.g.add(q.g)}}const E=L.esp[ke];L.corps.visible=!E;for(const q in L.esp)L.esp[q].g.visible=q===ke;if(E){E.g.scale.setScalar(vit?.62:.84);E.g.position.y=vit?-.6:-.8;
      // à l'accueil, ils s'échauffent de temps en temps
      if(vit&&time>(L.ech||0)){L.ech=time+2.2+R()*2.6;L.coup=time;L.bras=!L.bras;if(R()<.22)L.ulti=time}
      E.maj(time+i*3,Math.min(1,sp/22),m.f?m.f.length:0,vit?0:P,{coup:time-(L.coup??-9),bras:L.bras,ulti:time-(L.ulti??-9)});
      // il se tourne vers ce qu'il frappe, sans jamais nous montrer que son dos
      const vise=time-(L.coup??-9)<.5&&!vit?L.cap:0;L.lac=(L.lac||0)+((vise||0)-(L.lac||0))*Math.min(1,dt*14);L.g.rotation.y+=L.lac}L.hab.color.copy(c).multiplyScalar(.72+.5*P);const b=Math.sin(time*(G.furie>0?60:34)+i)*.75;L.W[0].rotation.y=b;L.W[1].rotation.y=-b;const nf=m.f?m.f.length:0;L.cour.visible=nf>0;L.W2.forEach((o,n)=>{o.visible=nf>1;o.rotation.y=(n?-1:1)*Math.sin(time*9+i)*.45});L.plume.color.copy(c);if(!vit&&nf)parure(G,m,o,x,y,z,i);
    const r=.85+.55*k+su*.5+(dbl?.12*Math.sin(time*11):0);A.add(x,y,z-.3,r,r,0,c,.22+.24*k,0);S.add(x,.05,z,.6,.6,0,noir,.4,9,0,0);
    if(vit)return;L.tr.unshift([x,y-.1,z]);if(L.tr.length>9)L.tr.pop();for(let j=1;j<L.tr.length;j++){const a=L.tr[j-1],d=L.tr[j],f=(1-j/9);FX.fil.add(a[0],a[1],a[2],d[0],d[1],d[2],.75*f*(sp>9?1.4:.6),c,.8*f*(sp>9?1:.45))}
    if(sp>9)S.add(x,.07,z,1.2*G.S.zone,1.2*G.S.zone,-time*14,c,.55,13,-time*2%1,.6);if(G.furie>0){S.add(x,.08,z,2,2,time*6,col('#ff9af0'),.8,7);if(R()<dt*20)FX.gerbe(x,z,1,'#ff9af0',4,.18,{y})}if(R()<dt*(3+8*k))FX.gerbe(x,z,1,ELEMENTS[m.el].c,.9,.1,{y,g:3,d:.5})});
  if(vit||p.mort)return;const[a,b]=G.elfes,C=centre(G),F=FUSIONS[cleF(G)],c=col(F.c);if(dbl){const s=q-1;FX.fil.add(a.x,1.5,a.z,b.x,1.5,b.z,.3+.35*s,c,.9);const pu=1+.1*Math.sin(time*10);A.add(C.x,1.9,C.z-.5,3*pu,3*pu,0,c,.42,0);S.add(C.x,1,C.z,1.7*pu,1.7*pu,time*3,c,.9,1,.4);FX.fil.add(C.x,0,C.z,C.x,9,C.z,.5*pu,c,.4);S.add(C.x,.08,C.z,2.3*pu,2.3*pu,-time*5,c,.8,13,-time%1,.6);if(!G.vuPret){G.vuPret=1;FX.dome(C.x,C.z,4,F.c,.4,1.5);FX.onde(C.x,C.z,7,.4,.03);FX.gerbe(C.x,C.z,40,F.c,9,.26,{y:1.6});FX.flash(C.x,C.z,F.c,45,.3);tremble(.14);if(G.J.i===moi)son.fort('pret',{vol:.6,fixe:1,creux:.25})}const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),r=F.rv?F.rv*G.S.zone:rayonF(G,cleF(G),q);if(!G.fin)S.add(V.x,.07,V.z,r,r,0,c,.5+.12*Math.sin(time*7),7);if(R()<dt*(5+26*s))FX.aspire(C.x,C.z,3.2,1,F.c,.4)}
  if(!dbl)G.vuPret=0}
// à deux et prêts : les quatre elfes se lient, l'anneau montre la grande fusion
function lien(G){if(!lies(G))return;const[a,b]=G.js.map(j=>({x:(j.elfes[0].x+j.elfes[1].x)/2,z:(j.elfes[0].z+j.elfes[1].z)/2})),r=9.5*G.S.zone,V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),c=col('#fff1c0'),b1=1+.05*Math.sin(time*9);FX.fil.add(a.x,1.9,a.z,b.x,1.9,b.z,1.5*b1,c,.95);FX.sol.add(V.x,.09,V.z,r*b1,r*b1,time*.7,c,.85,7);G.js.forEach((j,n)=>j.mains.forEach((m,k)=>FX.sol.add(V.x,.08,V.z,r*(.9-.16*(n*2+k)),r*(.9-.16*(n*2+k)),time*(n?-2:2)*(k?1:.6),col(ELEMENTS[m.el].c),.6,13,-time*.5%1,.8)));if(!G.vuLien){G.vuLien=1;son.fort('pret',{vol:.8,ton:1.26,fixe:1});FX.dome(V.x,V.z,6,'#fff1c0',.5,1.6);tremble(.25)}}
function bullesSol(G){
  const S=FX.sol,A=FX.air;for(const u of G.bul){const c=col(BULLES[u.k].c),z=Math.min(1,u.t*2)*Math.min(1,(u.t0-u.t)*4)*(1+.08*Math.sin(time*5+u.x)),f=u.t<3&&time*6%1<.35?.35:1;S.add(u.x,.06,u.z,1.5*z,1.5*z,time*.6,c,.8*f,7);A.add(u.x,1.3,u.z,2*z,2*z,0,c,.5*f,0);FX.fil.add(u.x,0,u.z,u.x,5,u.z,.4,c,.35*f)}}
const IC={},trait=(x2,ic,t,c,w=3)=>{x2.save();x2.scale(t/32,t/32);x2.translate(-16,-16);x2.lineWidth=w;x2.strokeStyle=c;x2.lineCap=x2.lineJoin='round';x2.stroke(IC[ic]??=new Path2D(TRAITS[ic]));x2.restore()};
function pres2(G,x2,dt){const p=G.p;if(p.mort||G.fin)return;const F=FUSIONS[cleF(G)],V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),C=G.vise?V:centre(G),e=ecran(C.x,C.z),x=e.x??e[0],y=e.y??e[1],q=pret(G),su=Math.max(0,q-1),R0=30;
  x2.save();x2.lineCap='round';if(q<1){x2.globalAlpha=.85;x2.lineWidth=9;x2.strokeStyle='#140d18b0';x2.beginPath();x2.arc(x,y,R0,0,7);x2.stroke();x2.lineWidth=5;x2.strokeStyle=F.c;x2.beginPath();x2.arc(x,y,R0,-1.571,-1.571+6.283*q);x2.stroke()}
  else{const b=1+.09*Math.sin(time*10);x2.lineWidth=7;x2.strokeStyle='#fff';x2.beginPath();x2.arc(x,y,R0*b*1.15,0,7);x2.stroke();if(su>0){x2.lineWidth=6;x2.strokeStyle=F.c;x2.beginPath();x2.arc(x,y,R0*b*1.15+10,-1.571,-1.571+6.283*su);x2.stroke()}}
  // vie et roulades, sous les pieds du héros
  const h=ecran(p.x,p.z),X=h.x??h[0],Y=(h.y??h[1])+30,k=p.pv/G.S.pv,w=64;x2.globalAlpha=1;x2.fillStyle='#140d18c0';x2.fillRect(X-w/2-2,Y-2,w+4,11);x2.fillStyle=k<.3?'#ff4a3a':'#7fe06a';x2.fillRect(X-w/2,Y,w*k,7);for(let i=0,N=G.S.chm;i<N;i++){x2.beginPath();x2.arc(X-7*(N-1)+i*14,Y+18,4.5,0,7);x2.fillStyle=i<p.charges?'#fff3d0':'#140d18c0';x2.fill()}
  x2.restore()}
// l'autre joueur : son nom, sa vie ; à terre, l'anneau du relevage
export const noms=['',''];
export function partis(i){HE[1-i]&&(HE[1-i].g.visible=false);ELF[1-i].forEach(L=>L.g.visible=false)}
function compagnon(G,x2,j){if(G.js.length<2||G.fin)return;const p=j.p,e=ecran(p.x,p.z);if(e.d)return;const X=e.x,Y=e.y,k=p.pv/j.S.pv,w=64;x2.save();x2.textAlign='center';x2.lineJoin='round';
  if(p.mort){x2.lineWidth=11;x2.strokeStyle='#140d18c8';x2.beginPath();x2.arc(X,Y-26,38,0,7);x2.stroke();x2.lineWidth=7;x2.strokeStyle='#9be88a';x2.beginPath();x2.arc(X,Y-26,38,-1.571,-1.571+6.283*p.rv);x2.stroke()}
  else if(j!==G.J){x2.fillStyle='#140d18c0';x2.fillRect(X-w/2-2,Y+28,w+4,11);x2.fillStyle=k<.3?'#ff4a3a':'#7fc4ff';x2.fillRect(X-w/2,Y+30,w*k,7)}
  if(j!==G.J){x2.font='800 17px "Alegreya Sans",sans-serif';x2.lineWidth=5;x2.strokeStyle='#1a1016';x2.strokeText(noms[j.i],X,Y+58);x2.fillStyle=p.mort?'#9be88a':'#bfe2ff';x2.fillText(noms[j.i],X,Y+58)}x2.restore()}
function dessineBulles(G,x2){for(const u of G.bul){const e=ecran(u.x,u.z),x=e.x??e[0],y=(e.y??e[1])-34,B=BULLES[u.k],z=Math.min(1,u.t*2)*(1+.06*Math.sin(time*5+u.x));x2.save();x2.translate(x,y);x2.scale(z,z);x2.globalAlpha=u.t<3&&time*6%1<.35?.45:1;x2.beginPath();x2.arc(0,0,23,0,7);x2.fillStyle='#1c1420d8';x2.fill();x2.lineWidth=4;x2.strokeStyle=B.c;x2.stroke();x2.translate(-16,-16);x2.lineWidth=3;x2.lineCap=x2.lineJoin='round';x2.stroke(IC[u.k]??=new Path2D(TRAITS[B.ic]));x2.restore()}}

/* ---------- événements ---------- */
const num=(x,z,h,v,c,s)=>{if(chiffres.length>70)return;chiffres.push({x:x+(R()-.5)*.6,z,y:h,t:0,v:String(Math.round(v)),c,s})};
// tout ce qui s'entend pendant la bataille est ici. Les petits bruits passent par joue, les moments forts par fort.
const FAM={};for(const k of['bourdon','fleur','scarabe','papillon','araignee'])FAM[k]='ins';for(const k of['grenouille','bolet','vase','gout','follet'])FAM[k]='mou';
function bruitage(G,e){const[k,a,b,c,d,f]=e,L=loin?.45:1,j=(n,vol,o)=>son.joue(n,{vol:vol*L,...o}),F=(n,vol,o)=>son.fort(n,{vol:vol*L,...o}),p=G.p;
  if(k==='fusionne'||k==='prise')son.place(b,c);else if(k==='evt'||k==='evtfin')son.place();else if(typeof a==='number'&&k!=='blesse'&&k!=='soin'&&k!=='lance')son.place(a,b);else if(a&&a.x!==undefined)son.place(a.x,a.z);else son.place();
  switch(k){
    case'coup':if(!d)j('tap',c?.3:.17,{ecart:.06,max:3});break;
    case'mort':if(a.elite)F('feub',1,{creux:.4});else son.mort(FAM[a.k]);break;
    case'lance':{const el=G.mains[a]&&G.mains[a].el,o=G.elfes[a];if(o)son.place(o.x,o.z);if(el)j({feu:'feu',givre:'giv',foudre:'fou',vent:'ven'}[el],.34,{ecart:.13,max:2,salle:.12});break}
    case'petitboum':case'boum':j('feub',.26,{ecart:.09,max:3,ton:1.15});break;
    case'comete':F('feub',c>2.4?.85:.5,{ecart:.08,ton:c>2.4?.8:1,creux:c>2.4?.35:0,salle:.2});break;
    case'eclair':j('fou',.24,{ecart:.1,max:3,ton:1.2});break;
    case'tombefoudre':j('ton',.55,{ecart:.12,max:3,ton:1.1,salle:.2});break;
    case'eclats':case'pic':j('givb',.24,{ecart:.1,max:3});break;
    case'cassure':case'cage':FX.F.couronne('eclat',a,b,14,c*.95,0,2,3.1,FX.F.ton('foudre'),2.5,{pen:-.18,tenu:.88});j('givb',.5,{ecart:.08,salle:.2});break;
    case'garde':j('givb',.42,{ecart:.1,ton:.8,salle:.2});break;
    case'faux':FX.F.couronne('lame',a,b,5,c*.45,c*1.3,c*.36,c*.34,FX.F.ton('vent'),.36,{y:1,pen:99,tenu:.5});for(const o of FX.F.L.slice(-5))Object.assign(o,{dx:-o.dx,dy:0,dz:-o.dz,plat:1,ep:1.6});j('ven',.7,{ton:.7,salle:.2});break;case'siphon':j('ven',.4,{ton:.6,ecart:.3});break;
    case'rayon':j('fou',.12,{ecart:.12,ton:.7,max:2});break;case'vapeur':j('ven',.2,{ecart:.16,ton:1.5,max:2});break;
    case'son':if(a==='mage')j('fou',.2,{ecart:.12,ton:.55});break;
    case'choc':F(elem(d)==='foudre'?'ton':elem(d)==='givre'?'givb':'feub',.6,{salle:.2});break;
    case'taille':j('ven',.6,{ton:.85});break;
    case'onde':F('ven',.6,{ton:.55,salle:.25});break;case'ecrase':F('chute',.8,{creux:.4});break;case'jugement':F('union1',.8,{creux:.7});break;
    case'fusionne':if(!e[7]){const q=e[6]||1;F('p_'+a.replace('+','_'),{'feu+foudre':.62,'foudre+vent':.8,'feu+vent':.85,'foudre+foudre':1}[a]||1.25,{creux:.65,tenue:.45,ecart:.2,fixe:0});if(q>1.5)F('surcharge',.8)}else j('feub',.4);break;
    case'union':F('union0',1,{fixe:1,creux:.95,tenue:.4});break;case'unionb':F('union1',1,{fixe:1,creux:.85,tenue:.9});break;
    case'griffe':a.elite?F('chute',.6):j('griffe',.24,{ecart:.1,max:2});break;
    case'alerte':F('alerte',.5,{ecart:.2,max:2});break;case'chute':F('chute',.62,{ecart:.09});break;case'charge':if(typeof c!=='number')F('belier',.6,{ecart:.2});break;
    case'faille':F('faille',.8,{creux:.4});break;case'faillet':F('faillet',.8,{creux:.3});break;case'fermee':F('fermee',1,{creux:.6,tenue:.5});break;
    case'bulle':j('bulle',.3);break;case'prise':F('evolue',.5,{ton:1.35,creux:.3});F(a==='gel'?'givb':a==='boum'?'feub':'bulle',.8);break;
    case'pierre':F('pierre',.8,{creux:.35});break;case'change':F({feu:'surcharge',givre:'givb',foudre:'surcharge',vent:'esquive'}[a],.6,{creux:.2});break;case'assaut':if(!b)F('prepare',.7,{creux:.3});break;case'stop':F('faillet',1,{ton:.75,creux:.5});break;
    case'evolue':case'evoluep':F('evolue',1,{creux:.7,tenue:1.1,fixe:1});break;case'niveau':F('niveau',.55,{fixe:1});break;
    case'gemme':if(!loin)son.gemme();break;case'soin':F('bulle',.5,{ton:.8});break;case'ouvre':F('coffre',.8);break;
    case'roule':j('roule',.55,{bus:'fort'});break;case'esquive':F('esquive',.9,{creux:.6,tenue:.2});break;
    case'blesse':F('mal',.8,{ecart:.16,creux:.45});break;
    case'tombe':F('chutej',1,{creux:.95,tenue:1.6});if(!loin)son.etouffe(2.4);break;case'debout':case'releve':F('releve',1,{creux:.6,tenue:.9});break;
    case'evt':F({voleur:'coffre',maudit:'faille',cercle:'pret',ruee:'belier',bulles:'bulle',eclipse:'surcharge'}[a],.8,{fixe:1,creux:.4});break;case'maudit':F('cri',.6,{ton:1.4,creux:.5});break;case'evtfin':if(b&&(a==='voleur'||a==='maudit'||a==='cercle'))F('fermee',1,{fixe:1,creux:.5});break;
    case'elite':F('faille',.7,{ton:.8});break;case'reveil':case'final':F({reine:'cri_reine',crapaud:'cri_crapaud'}[CARTES[G.terre].boss]||'cri',G.terre?.8:1,{fixe:1,creux:.8,tenue:1.1});break;
    case'combo':{const[u,v]=a.split('+');if(u===v)break;if(u==='feu'&&v!=='vent')j('feub',.5,{ecart:.14,ton:1.15});if(v==='givre'||u==='givre')j('givb',.42,{ecart:.14});if(v==='vent')j('ven',.35,{ecart:.16});break}case'bouclier':F('givb',.8,{ton:.7,creux:.4});break;case'dore':F('coffre',.55,{ton:1.3,creux:.25});break;case'seisme':F('frappe',.8,{creux:.5});break;
    case'prepare':F('prepare',.8,{ecart:.3});break;case'frappe':F('frappe',.85,{creux:.6,tenue:.3});break;case'bossmort':F('bossmort',1,{fixe:1,creux:.95,tenue:2.4});break}
  son.place()}
function evenement(G,e){bruitage(G,e);const[k,a,b,c,d,f,g]=e;
  switch(k){
    case'coup':{const ef=e[7]||0,cs=ef<0?'#a99da4':f?SORTS[f]?.c:'#fff3dc';a.fl=.09;a.som=(a.som||0)+b;if(!(a.nt>time)&&(c||R()<.55||a.elite||a.boss)){num(a.x,a.z,ENNEMIS[a.k].h+.3,a.som,cs||'#fff3dc',(c?26:a.elite||a.boss?21:16)*(ef>0?1.35:ef<0?.8:1));a.som=0;a.nt=time+.22}if(!d){if(R()<.4)FX.gerbe(a.x,a.z,2,cs||'#ffe2b0',3,.1)}break}
    case'mort':{const E=ENNEMIS[a.k];if(cadavres.length<90&&!a.boss)cadavres.push({k:a.k,x:a.x,z:a.z,a:a.a,f:horde[a.k]?Math.floor((a.ph%1+1)%1*horde[a.k].N):0,t:0,kx:a.kx*1.5+(R()-.5),kz:a.kz*1.5+(R()-.5)});FX.gerbe(a.x,a.z,a.elite?40:4,a.k==='araignee'||a.elite?'#c9e07a':'#f0e6cc',a.elite?8:3.4,a.elite?.3:.13);if(a.elite){FX.boum(a.x,a.z,3.2,'#c9e07a');fige(.05);tremble(.45);}break}
    case'griffe':{const D=ENNEMIS[a.k],r=(a.r+D.al)*2;FX.pose({x:a.x,z:a.z,y:.5,s0:r*.9,s1:r*1.05,rot:a.a,d:.24,c:col(DANGER),f:2,en:1});if(a.elite){tremble(.3);}break}
    case'fusionne':{const F=FUSIONS[a],[E1,E2]=a.split('+'),q=e[6],ec=e[7];if(!ec)for(const L of ELF[G.J.i]){L.ulti=time;L.tenu=time+.8}FX.aspire(b,c,3.4,16,ELEMENTS[E1].c,.2);FX.aspire(b,c,3.4,16,ELEMENTS[E2].c,.2);FX.pose({x:b,z:c,y:.9,s0:.6,s1:5+q*2,d:.4,c:col(F.c),f:1});FX.dome(b,c,3+q,F.c,.35,1);FX.flash(b,c,F.c,35+30*q,.3);FX.gerbe(b,c,20,F.c,8,.22);FX.onde(b,c,6+q*2,.35,.015*q);if(!ec)sceau(a,b,c,Math.min(5.2,F.r&&F.r>2?F.r*.8:3.6));if(!ec&&time-unionT>.1){chiffres.push({x:b,z:c,y:3.3,t:-.5,v:q>1.75?F.n+' surchargé'+(/^(Lance|Chaudière|Tornade|Colère|Cage|Glaciation|Trombe)/.test(F.n)?'e':''):F.n,c:F.c,s:q>1.75?34:26});fige(.03*q);}tremble(.12+.14*q);break}
    case'bulle':FX.pose({x:a,z:b,s0:2.4,s1:.4,d:.45,c:col(c),f:1});break;
    case'prise':{const B=BULLES[a];FX.dome(b,c,3,d,.45,1.3);FX.onde(b,c,7,.4,.03);FX.gerbe(b,c,34,d,9,.26);FX.flash(b,c,d,50,.3);chiffres.push({x:b,z:c,y:2.4,t:-.4,v:B.n,c:d,s:28});if(a==='gel'){FX.givre(b,c,12,2.6);FX.onde(b,c,15,.6,.04)}if(a==='aimant')FX.aspire(G.p.x,G.p.z,9,50,d,.7);tremble(.2);break}
    case'alerte':break;
    case'charge':FX.gravats(a,b,8,6);tremble(.08);break;
    case'chute':if(d){const q=d==='miel'?'#ffc23a':'#9dff7a';FX.fumee(a,b,7,q,1.3,5,.4);FX.gerbe(a,b,12,q,6,.2);FX.pose({x:a,z:b,s0:.5,s1:c*2,d:.3,c:col(q),f:1});tremble(.06);break}FX.boum(a,b,c*.8,'#ff8a7a');FX.gravats(a,b,9,7);FX.fissures(a,b,c,'#ff6a5a',.7);FX.onde(a,b,c*1.6,.3,.02);tremble(.16);break;
    case'esquive':FX.dome(a,b,3.4,'#fff3c4',.4,1.5);FX.onde(a,b,6,.35,.03);FX.gerbe(a,b,30,'#fff3c4',9,.22);FX.pose({x:a,z:b,s0:.5,s1:4,d:.35,c:col('#ffe9a0'),f:1});chiffres.push({x:a,z:b,y:2.8,t:-.35,v:'Esquive',c:'#fff3c4',s:30});fige(.09);break;
    case'union':{const r=c;unionT=time;FX.pose({x:a,z:b,s0:r*1.3,s1:.6,d:.36,c:col('#fff1c0'),f:7});d.forEach(k=>FX.aspire(a,b,r,26,ELEMENTS[k].c,.35));chiffres.push({x:a,z:b,y:4.4,t:-.9,v:'Grande fusion',c:'#fff1c0',s:44});break}
    case'unionb':{const r=c;FX.boum(a,b,r*.5,'#ffd98a');d.forEach((k,i)=>{const n=i/d.length*6.283+.4;FX.dome(a,b,r*(.55+.16*i),ELEMENTS[k].c,.6+.12*i,1);FX.boum(a+Math.cos(n)*r*.5,b+Math.sin(n)*r*.5,r*.34,ELEMENTS[k].c);FX.gerbe(a,b,44,ELEMENTS[k].c,16,.32,{d:1})});FX.onde(a,b,r*1.5,.7,.06);FX.fissures(a,b,r,'#fff1c0',1.4);FX.flash(a,b,'#fff1c0',45,.45);FX.gravats(a,b,26,12);fige(.1);tremble(.9);break}
    case'debout':FX.dome(a,b,6,'#9be88a',.6,1.5);FX.pose({x:a,z:b,s0:1,s1:7,d:.5,c:col('#9be88a'),f:1});FX.gerbe(a,b,60,'#9be88a',8,.26,{g:-2});FX.flash(a,b,'#9be88a',60,.4);break;
    case'cassure':FX.glace(a,b,c,8,1.1);FX.givre(a,b,c,1.6);FX.pose({x:a,z:b,s0:.5,s1:c,d:.3,c:col('#cfeeff'),f:1});FX.gerbe(a,b,18,'#e2f6ff',9,.22);tremble(.07);break;
    case'siphon':FX.aspire(a,b,c,10,ELEMENTS.vent.c,.4);FX.pose({x:a,z:b,s0:c,s1:.6,d:.4,c:col(ELEMENTS.vent.c),f:1,al:.6});break;
    case'faux':FX.pose({x:a,z:b,y:.9,s0:c*.9,s1:c,d:.34,c:col('#dcfff0'),f:2,rot:R()*6,w:1.6});FX.pose({x:a,z:b,y:.9,s0:c*.9,s1:c,d:.34,c:col(ELEMENTS.vent.c),f:2,rot:R()*6});FX.pose({x:a,z:b,s0:1,s1:c,d:.3,c:col(ELEMENTS.vent.c),f:1});tremble(.06);break;
    case'garde':FX.pose({x:a,z:b,s0:.6,s1:c,d:.4,c:col('#cfeeff'),f:1});FX.givre(a,b,c,1.6);FX.gerbe(a,b,16,'#e2f6ff',8,.2);break;
    case'maudit':FX.dome(a,b,9,'#c77bff',.8,1.6);FX.onde(a,b,13,.6,.04);FX.gerbe(a,b,50,'#c77bff',9,.28);tremble(.4);break;
    case'evtfin':if(b&&c!==undefined){const q={voleur:'#ffd34a',maudit:'#c77bff',cercle:'#ffe08a'}[a];if(q){FX.dome(c,d,8,q,.8,1.8);FX.onde(c,d,13,.6,.05);FX.gerbe(c,d,90,q,11,.3,{d:1});FX.flash(c,d,q,80,.5);tremble(.35)}}break;
    case'evolue':{const o=G.elfes[b]||G.elfes[0],c1=ELEMENTS[a].c;FX.aspire(o.x,o.z,5,40,c1,.35);FX.dome(o.x,o.z,5,c1,.7,1.6);FX.dome(o.x,o.z,3,'#fff1c0',.45,1.4);FX.onde(o.x,o.z,10,.5,.04);FX.gerbe(o.x,o.z,80,c1,11,.3,{y:1.6,d:.9});FX.flash(o.x,o.z,c1,90,.5);tremble(.35);break}
    case'evoluep':for(const o of G.elfes)FX.dome(o.x,o.z,5,FUSIONS[cleF(G)].c,.7,1.6);FX.gerbe(G.elfes[0].x,G.elfes[0].z,90,FUSIONS[cleF(G)].c,11,.3,{y:1.6,d:.9});tremble(.35);break;
    case'petitboum':if(FX.X.length<14)FX.X.push({x:a,y:.9,z:b,s:c*1.05,d:.42,t:0,c:col(d),m:R()<.5?-1:1,rot:R()*6});FX.pose({x:a,z:b,s0:.4,s1:c*2,d:.28,c:col(d),f:1});FX.gerbe(a,b,4,d,4,.16);break;
    case'cage':FX.givre(a,b,c*1.1,3);FX.dome(a,b,c,'#b3c4ff',.8,1.4);FX.glace(a,b,c,10,2.4);FX.pose({x:a,z:b,s0:c,s1:c*1.03,d:2.4,c:col('#c79bff'),f:7});FX.onde(a,b,c*1.3,.4,.03);tremble(.25);break;
    case'pic':FX.glace(a,b,c*.8,3,1.5);FX.givre(a,b,c*1.1,2.1);FX.gerbe(a,b,3,'#d8f4ff',4,.18);tremble(.04);break;
    case'tombefoudre':FX.foudre(a+(R()-.5)*3,15,b-3,a,.1,b,ESSENCES.foudre.c,.42,.22,3);FX.pose({x:a,z:b,s0:.4,s1:c*2.2,d:.3,c:col(ESSENCES.foudre.c),f:1});FX.F.eclate(a,b,c*.85,ESSENCES.foudre.c,.35);FX.tache(a,b,c*.8,ESSENCES.foudre.c,.5);FX.gerbe(a,b,6,'#e4d2ff',6,.18);if(R()<.5)FX.flash(a,b,ESSENCES.foudre.c,30,.14);tremble(.08);break;
    case'faille':FX.pose({x:a.x,z:a.z,s0:1,s1:5,d:.7,c:col(DANGER),f:1,en:1});FX.gravats(a.x,a.z,14,7);FX.onde(a.x,a.z,10,.5,.02);tremble(.22);break;
    case'faillet':FX.boum(a.x,a.z,2.4,'#ff8a9a');tremble(.2);break;
    case'fermee':FX.dome(a.x,a.z,7,'#fff0c8',.7,1.5);FX.onde(a.x,a.z,12,.6,.04);FX.gerbe(a.x,a.z,60,'#ffe6a0',9,.26,{d:.9});FX.flash(a.x,a.z,'#ffe6a0',70,.5);fige(.06);tremble(.4);break;
    case'pierre':FX.dome(a.x,a.z,5,ELEMENTS[a.el].c,.6,1.4);FX.gerbe(a.x,a.z,60,ELEMENTS[a.el].c,9,.28,{y:2});FX.gravats(a.x,a.z,16,8);fige(.05);tremble(.3);break;
    case'change':{const c1=ELEMENTS[a].c,X=c??G.p.x,Z=d??G.p.z,r=f||4;FX.aspire(X,Z,r,14,c1,.2);FX.boum(X,Z,r*.8,c1);if(a==='givre')FX.givre(X,Z,r);if(a==='foudre')FX.foudre(X+2,13,Z-3,X,.1,Z,c1,.42,.26,3);FX.flash(X,Z,c1,40,.3);tremble(.22);break}
    case'recrue':FX.aspire(G.p.x,G.p.z,6,30,ELEMENTS[a].c,.5);FX.F.eclate(G.p.x,G.p.z,2.6,ELEMENTS[a].c,.4,a);FX.pose({x:G.p.x,z:G.p.z,s0:7,s1:1,d:.6,c:col(ELEMENTS[a].c),f:7});break;
    case'combo':{const c1=ELEMENTS[a.split('+')[0]].c,c2=ELEMENTS[a.split('+')[1]].c,J=G.J,V=J.cbV||(J.cbV={});if(a==='feu+givre'){FX.F.eclate(b,c,d*.75,'#8fdcff',.5,'givre');FX.boum(b,c,d*.8,'#ffd0a0');FX.givre(b,c,d);FX.gerbe(b,c,14,'#d8f4ff',9,.24)}else if(a==='feu+foudre'){FX.boum(b,c,d,'#ffb04a');FX.gerbe(b,c,12,'#e2c4ff',10,.22)}else if(a==='feu+vent'){FX.F.eclate(b,c,d*.8,'#ff9a3a',.4);FX.pose({x:b,z:c,s0:.5,s1:d*1.4,d:.4,c:col('#ff9a3a'),f:13});FX.gerbe(b,c,16,'#ffb43c',8,.24)}else if(a==='givre+vent'){FX.F.eclate(b,c,d*.7,'#4ce2b0',.4,'vent');FX.givre(b,c,d*.8);FX.gerbe(b,c,14,'#d8fff4',9,.22)}else if(a==='foudre+vent'){FX.F.eclate(b,c,d*.7,'#4ce2b0',.4,'vent');FX.F.eclate(b,c,d*.6,'#c79bff',.3,'foudre');FX.aspire(b,c,d*1.6,14,'#c9b0ff',.2);FX.flash(b,c,'#c79bff',26,.2)}else FX.pose({x:b,z:c,s0:.4,s1:1.8,d:.25,c:col(c1),f:1});
      // le nom du combo ne revient pas à chaque coup
      if(J.i===moi&&!(V[a]>time)&&!(V._>time)){V[a]=time+7;V._=time+1.6;chiffres.push({x:b,z:c,y:2.6,t:-.35,v:COMBOS[a].n,c:a.split('+')[0]===a.split('+')[1]?c1:'#ffe9a0',s:27})}break}
    case'fil':FX.foudre(a,1.1,b,c,1.3,d,ELEMENTS.foudre.c,.3,.2,1);break;
    case'bouclier':FX.dome(a,b,2.6,'#7fc4ff',.35,1.5);FX.onde(a,b,5,.3,.03);FX.gerbe(a,b,18,'#bfe2ff',8,.22);tremble(.12);if(G.J.i===moi)chiffres.push({x:a,z:b,y:2.7,t:-.35,v:'Paré',c:'#bfe2ff',s:27});break;
    case'dore':FX.pose({x:a,z:b,s0:.5,s1:4,d:.4,c:col('#ffc93a'),f:1});FX.gerbe(a,b,40,'#ffd75a',10,.26);FX.flash(a,b,'#ffc93a',45,.3);chiffres.push({x:a,z:b,y:2.7,t:-.4,v:'+3 os',c:'#ffe08a',s:28});tremble(.12);break;
    case'seisme':FX.fissures(a,b,4,DANGER,1.2);FX.fumee(a,b,10,'#9a8262',1.7,7);FX.gravats(a,b,14,8);tremble(.45);break;
    case'stop':num(a,b,5,0,'#ffe6a0',26);chiffres[chiffres.length-1].v='Interrompu';FX.onde(a,b,7,.4,.03);tremble(.3);break;
    case'lance':{const m=G.mains[a],o=G.elfes[a],L=ELF[G.J.i]&&ELF[G.J.i][a];
      if(L&&o){let n=null,bd=90;for(const e of G.en){const X=e.x-o.x,Z=e.z-o.z,q=X*X+Z*Z;if(q<bd&&!e.mort){bd=q;n=e}}const an=n?Math.atan2(n.x-o.x,n.z-o.z):0;L.cap=Math.max(-1.25,Math.min(1.25,an));if(time-(L.coup??-9)>(m.el==='vent'?.4:.22)){L.coup=time;L.bras=!L.bras}
        const c=ELEMENTS[m.el].c,gr=1+.8*(L.pr||0),X=o.x+Math.sin(an)*.9*gr,Z=o.z+Math.cos(an)*.9*gr,Y=1.5+.5*(L.pr||0);FX.pose({x:X,z:Z,y:Y,s0:.35*gr,s1:1.5*gr,d:.2,c:col(c),f:1});FX.gerbe(X,Z,5+5*(L.pr||0)|0,c,6,.2,{y:Y});if(m.el==='foudre')FX.foudre(o.x,Y+.3,o.z,X+Math.sin(an)*1.4,Y,Z+Math.cos(an)*1.4,c,.14,.2,2);if(m.el==='vent')FX.pose({x:o.x,z:o.z,y:Y-.3,s0:1.2*gr,s1:2.3*gr,d:.3,c:col(c),f:2,rot:time*9})}
      if(o){const v={x:o.x,y:1.4,z:o.z};FX.pose({x:v.x,z:v.z+.1,y:v.y+.1,s0:.7,s1:.35,d:.09,c:col(ELEMENTS[m.el].c),f:0});FX.gerbe(v.x,v.z,3,ELEMENTS[m.el].c,4,.14)}tremble(.012);break}
    case'equipe':{const q=RARETES[a.rar];FX.pose({x:G.p.x,z:G.p.z,s0:7,s1:1,d:.7,c:col(q.c),f:7});FX.gerbe(G.p.x,G.p.z,a.rar==='legendaire'?90:26,q.c,a.rar==='legendaire'?9:5,.24,{g:-2});break}
    case'releve':FX.pose({x:G.p.x,z:G.p.z,s0:2,s1:22,d:1,c:col('#ffe9b0'),f:1});FX.gerbe(G.p.x,G.p.z,80,'#ffe9b0',9,.3,{g:-3});lent=.9;tremble(.6);break;
    case'choc':{const el=elem(d);FX.fumee(a,b,5,'#8a7458',1.1,4);FX.gravats(a,b,5,5);if(el==='feu')FX.boum(a,b,c*.8,d);else{FX.pose({x:a,z:b,y:.09,s0:.6,s1:c*2.2,d:.42,c:col(d),f:1});FX.fissures(a,b,c*1.05,d,1.1);FX.dome(a,b,c,d,.38,.8);FX.flash(a,b,d,45);FX.gerbe(a,b,12,d,6,.2);FX.onde(a,b,c*1.6,.32,.012);FX.pose({x:a,z:b,s0:c*1.5,s1:c*1.6,d:1.5,c:col('#1d1510'),f:8,ad:0,al:.45,gr:R(),y:.03})}if(el==='givre'){FX.givre(a,b,c*1.15);FX.glace(a,b,c*.75,8,.9)}if(el==='foudre')FX.foudre(a+2,13,b-3,a,.1,b,d,.42,.26,4);tremble(.12);break}
    case'taille':{FX.pose({x:a,z:b,y:.7,s0:d*2,s1:d*2.14,rot:c,d:.36,c:col(f),f:2,al:1.15});FX.pose({x:a,z:b,y:1.15,s0:d*1.6,s1:d*1.8,rot:c,d:.27,c:col('#fff'),f:2,al:.55});for(let i=0;i<12;i++){const q=c-1.2+i*.22,X=a+Math.cos(q)*d*.85,Z=b+Math.sin(q)*d*.85;FX.gerbe(X,Z,1,f,3,.18)}const el=elem(f);if(el==='givre')FX.givre(a+Math.cos(c)*d*.55,b+Math.sin(c)*d*.55,d*.55);if(el==='feu')for(let i=-1;i<2;i++)FX.X.push({x:a+Math.cos(c+i*.7)*d*.72,y:.8,z:b+Math.sin(c+i*.7)*d*.72,s:d*.32,d:.5,t:-.04*(i+1),c:col(f),m:1,rot:i});FX.fumee(a+Math.cos(c)*d*.6,b+Math.sin(c)*d*.6,3,'#8a7458',.9,3);tremble(.09);break}
    case'charge':FX.aspire(a,b,c*.75,22,d,.2);break;
    case'onde':{const el=elem(d),v=c/(f?17:20);FX.pose({x:a,z:b,y:.4,s0:1,s1:c*2.15,d:v+.24,c:col(d),f:1,al:1.15});FX.dome(a,b,c,d,v+.2,f?1:.75);FX.onde(a,b,c,v+.12,f?.03:.02);FX.fumee(a,b,f?12:7,f?'#cfeee0':'#a08a66',1.3,f?9:6);FX.gerbe(a,b,14,d,c*1.1,.2,{y:.4});FX.flash(a,b,d,40);if(f){FX.F.couronne('volute',a,b,14,1,c/v*.62,2.1,2.5,FX.F.ton('vent'),v+.15,{pen:.5,tenu:.8,vr:4});FX.F.couronne('cristal',a,b,16,1.4,c/v*.7,.75,1.9,FX.F.ton('givre'),v+.15,{pen:1.3,tenu:.8})}if(el==='givre')FX.givre(a,b,c*.8);if(el==='foudre')for(let i=0;i<4;i++){const q=i*1.57+R();FX.foudre(a,.8,b,a+Math.cos(q)*c*.8,.6,b+Math.sin(q)*c*.8,d,.22,.24,2)}tremble(f?.14:.08);break}
    case'son':break;
    case'pose':case'trou':break;
    case'rayon':{const o=oeilPos(G,a),L=Math.hypot(b-o.x,c-o.z);FX.pose({x:(o.x+b)/2,z:(o.z+c)/2,y:1.5,s0:L,s1:L,w:.55/L,rot:Math.atan2(c-o.z,b-o.x),d:.15,c:col(d),f:3});FX.gerbe(b,c,3,d,3.5,.15);break}
    case'comete':{const el=elem(d);FX.boum(a,b,c,d);if(c>2.4)FX.dome(a,b,c*1.1,d,.4,.8);if(el==='givre'){FX.givre(a,b,c*1.2);FX.glace(a,b,c*.8,7,.9)}if(el==='foudre')FX.foudre(a+3,14,b-3,a,.1,b,d,.42,.26,3);tremble(.17);break}
    case'ecrase':FX.boum(a,b,c*.75,d);FX.dome(a,b,c*1.1,d,.5,1.2);FX.fissures(a,b,c*1.1,d,1.4);FX.gravats(a,b,16,8);tremble(.34);break;
    case'eclair':FX.foudre(a,1,b,c,.9,d,ESSENCES.foudre.c,.24,.2,1);if(FX.F.L.length<240)FX.F.couronne('eclat',c,d,3,.1,1,.8,.95,FX.F.ton('foudre'),.2,{y:.6,pen:1.6});FX.gerbe(c,d,3,'#e4d2ff',4,.15,{d:.3});if(R()<.2)FX.flash(c,d,ESSENCES.foudre.c,22,.14);break;
    case'boum':FX.boum(a,b,c,d,{q:.6});tremble(.04);break;
    case'vapeur':FX.F.couronne('bouffee',a,b,6,.4,3,.7,.7,FX.F.ton('vapeur'),.55,{y:.5,vy:1.5,vr:3});FX.gerbe(a,b,5,'#ffd27a',5,.16);FX.onde(a,b,c*1.2,.35,.014);FX.pose({x:a,z:b,y:.4,s0:.5,s1:c*2.1,d:.35,c:col('#9cc9e6'),f:1,al:.7});break;
    case'gel':FX.givre(a,b,1.5+c,1.9);FX.gerbe(a,b,4,'#d8f4ff',2.5,.14);break;
    case'eclats':FX.gerbe(a,b,12,'#bfeaff',6.5,.2);FX.fumee(a,b,2,'#d8f0ff',.9,2.5,.22);FX.onde(a,b,1.8,.22,.008);break;
    case'gemme':break;
    case'niveau':FX.pose({x:G.p.x,z:G.p.z,s0:1,s1:9,d:.7,c:col('#ffd873'),f:1});FX.gerbe(G.p.x,G.p.z,26,'#ffd873',5,.2,{g:-3});break;
    case'soin':num(G.p.x,G.p.z,2.6,a,'#9be88a',22);FX.gerbe(G.p.x,G.p.z,16,'#9be88a',3,.18,{g:1});break;
    case'blesse':num(G.p.x,G.p.z,2.4,a,'#ff6a55',21);tremble(.16);break;
    case'roule':FX.fumee(G.p.x,G.p.z,5,'#b49a6e',.6,2);break;
    case'reveil':tremble(.5);FX.onde(a,b,18,.8,.045);FX.pose({x:a,z:b,s0:2,s1:26,d:.9,c:col(DANGER),f:1,en:1});break;
    case'elite':break;case'final':tremble(.7);break;
    case'prepare':break;
    case'frappe':{const A=a;tremble(.35);const x=A.k==='cone'?A.x+Math.cos(A.ang)*3.4:A.x,z=A.k==='cone'?A.z+Math.sin(A.ang)*3.4:A.z;if(A.k==='charge')for(let i=0;i<7;i++)FX.fumee(A.x+Math.cos(A.ang)*i*2,A.z+Math.sin(A.ang)*i*2,3,'#9a8262',1.2,2);else{FX.pose({x,z,s0:1,s1:A.k==='cornes'?5:A.r*2,d:.45,c:col(DANGER),f:1,en:1});FX.fumee(x,z,9,'#9a8262',1.6,7);FX.gravats(x,z,14,8);FX.onde(x,z,A.r||5,.4,.025);FX.fissures(x,z,A.k==='cornes'?2.5:A.r*.8,DANGER,1.2)}if(boss)boss.suite=.5;if(A.k==='langue')langue(A.ang);break}
    case'bossmort':FX.boum(a.x,a.z,6,'#ffcf7a');FX.dome(a.x,a.z,15,'#ffe0a0',1.1,1.6);FX.onde(a.x,a.z,18,1,.05);FX.fissures(a.x,a.z,9,'#ffcf7a',3);FX.gravats(a.x,a.z,60,12);fige(.12);FX.gerbe(a.x,a.z,120,'#ffcf7a',12,.4,{d:1.2});FX.pose({x:a.x,z:a.z,s0:2,s1:30,d:1.2,c:col('#ffe0a0'),f:1});tremble(.9);lent=1.2;break;
    case'jugement':FX.boum(a,b,c*.27,'#ffb02e');for(let i=0;i<9;i++){const q=i/9*TAU;FX.X.push({x:a+Math.cos(q)*c*.68,y:1.3,z:b+Math.sin(q)*c*.68,s:c*.2,d:.75,t:-.07-.012*i,c:col('#ffc23a'),m:i%2?1:-1,rot:q})}FX.dome(a,b,c*1.05,'#ffd98a',.7,1.6);FX.onde(a,b,c*1.3,.6,.05);FX.fissures(a,b,c*.95,'#ffb52e',2.2);FX.gravats(a,b,45,13);FX.gerbe(a,b,90,'#ffd070',16,.3,{d:.9});FX.flash(a,b,'#ffd98a',75,.5);FX.pose({x:a,z:b,y:.5,s0:2,s1:c*2.1,d:.7,c:col('#ffd98a'),f:1});fige(.07);tremble(.95);break;
    case'ouvre':FX.gerbe(a.x,a.z,34,'#ffd257',6,.22);break;
    case'tombe':tremble(.6);lent=1.4;break;}}
// le sceau : dessiné une fois par duo, posé au sol quand le pouvoir part
const sceaux={},SC=[];function sceau(k,x,z,r){if(!sceaux[k]){const F=FUSIONS[k],[a,b]=k.split('+').map(e=>FX.F.pal[FX.F.ton(e)*3+1].getStyle()),cl='#fff4dc',c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);g.lineJoin=g.lineCap='round';const cer=(r,w,q)=>{g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.stroke()},pol=(n,r,o,w,q)=>{g.lineWidth=w;g.strokeStyle=q;g.beginPath();for(let i=0;i<=n;i++)g.lineTo(Math.cos(i/n*TAU+o)*r,Math.sin(i/n*TAU+o)*r);g.stroke()};
    g.fillStyle='#1c142066';g.beginPath();g.arc(0,0,236,0,7);g.fill();cer(238,16,a);cer(238,5,cl);cer(196,8,b);pol(4,192,0,8,a);pol(4,192,TAU/8,8,b);cer(112,14,'#1c1420');cer(112,8,cl);g.fillStyle='#1c1420b0';g.beginPath();g.arc(0,0,106,0,7);g.fill();
    for(let i=0;i<16;i++){g.save();g.rotate(i/16*TAU);g.translate(217,0);g.fillStyle=i%2?b:a;g.beginPath();g.moveTo(-13,0);g.lineTo(0,-8);g.lineTo(13,0);g.lineTo(0,8);g.fill();g.restore()}
    g.scale(4.6,4.6);g.translate(-16,-16);g.lineWidth=3;g.strokeStyle=cl;g.stroke(new Path2D(TRAITS[F.ic]));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;sceaux[k]=t}
  let o=SC.find(o=>o.t>=o.d);if(!o){if(SC.length>3)return;const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.renderOrder=3;sc.add(m);o={m};SC.push(o)}o.m.material.map=sceaux[k];o.m.material.needsUpdate=true;o.m.position.set(x,.1,z);Object.assign(o,{t:0,d:.95,r})}
function majSceaux(dt){for(const o of SC){o.t+=dt;const k=o.t/o.d;o.m.visible=k<1;if(k>=1)continue;const u=Math.min(1,o.t/.14),f=k>.65?1-Math.pow((k-.65)/.35,2):1;o.m.scale.setScalar(Math.max(.01,o.r*u*f*(1+.12*Math.sin(u*Math.PI))));o.m.rotation.y=o.t*1.6}}
// secousses : les petits coups n'en donnent plus, celles de l'ami presque pas, et plus elles se répètent, plus chacune s'efface
export const secoue=()=>[secousse,arret,FX.S.reduce((a,o)=>a+Math.abs(o.f)*(1-o.t/o.d),0),FX.lum.reduce((a,l)=>a+l.intensity,0)];
let las=0;const tremble=v=>{if(v<.1)return;if(loin)v*=.2;const gros=v>=.6;v/=1+las*(gros?.5:1.1);las=Math.min(3,las+v);secousse=Math.max(secousse,Math.min(gros?.95:.5,secousse+v))};
// arrêt sur image : jamais deux de suite
let arretT=-9;const fige=v=>{if(loin||time-arretT<1.5)return;arretT=time;arret=v};
const elem=c=>c===ESSENCES.feu.c?'feu':c===ESSENCES.givre.c?'givre':c===ESSENCES.foudre.c?'foudre':'';
let arret=0,forceSec=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1;export const secousses=v=>{forceSec=v};
const oeilPos=(G,i)=>{const a=time*1.3+i*2.2;return{x:G.p.x+Math.cos(a)*1.5,z:G.p.z+Math.sin(a)*1.5}};

/* ---------- image ---------- */
const compte={};
function poseHorde(k,f,x,y,z,a,s,c,rx=0,mi=0){const L=horde[k];if(!L)return;const m=L[f],i=compte[k+f]=(compte[k+f]||0);if(i>=m.instanceMatrix.count)return;compte[k+f]=i+1;O.position.set(x,y,z);O.rotation.set(rx,(k==='veuve'||k==='araignee'?Math.PI:0)+Math.PI/2-a,0,'YXZ');O.scale.setScalar(s);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,c);m.geometry.attributes.aMix.array[i]=mi}
const cH=new T.Color(),noir=col('#0c0a10');
export function ralenti(){return arret>0?.04:lent>0?.28:1}
// Le moteur avance par pas de 1/60 s, l'écran à son propre rythme : on dessine entre le pas précédent et le dernier.
// Les positions sont remises telles quelles après le dessin, la partie n'est jamais modifiée.
const mobiles=(G,f)=>{for(const o of G.en)f(o);for(const o of G.pr)f(o);for(const o of G.tirs)f(o);for(const o of G.fx)f(o);for(const o of G.gem)if(o.vole)f(o);for(const j of G.js){f(j.p);f(j.elfes[0]);f(j.elfes[1])}};
export const marque=G=>mobiles(G,o=>{o.ax=o.x;o.az=o.z});
const garde=[];
export function lisse(G,k,f){k=Math.max(0,Math.min(1,k));garde.length=0;mobiles(G,o=>{if(o.ax===undefined)return;const dx=o.x-o.ax,dz=o.z-o.az;if(dx*dx+dz*dz>9)return;garde.push(o,o.x,o.z);o.x=o.ax+dx*k;o.z=o.az+dz*k});try{f()}finally{for(let i=0;i<garde.length;i+=3){garde[i].x=garde[i+1];garde[i].z=garde[i+2]}}}
let nImg=0;
export function dessine(G,dt,mode){rd.shadowMap.needsUpdate=(nImg++&1)===0;
  time+=dt;lent=Math.max(0,lent-dt);arret=Math.max(0,arret-1/60);if(G){const J=G.J;for(const e of G.ev){if(e.J&&G.js.includes(e.J))G.J=e.J;loin=G.J!==J;evenement(G,e)}G.ev.length=0;G.J=J;loin=false}
  const p=G.p,S=FX.sol,A=FX.air;son.oreille(p.x,p.z);eclV=G.evt&&G.evt.k==='eclipse'?1:0;uVent.value=time;ciel(mode==='titre'?.12:G.phase==='final'?1:Math.min(.92,G.t/DUREE*.95),dt);uJ.value.set(p.x,0,p.z);for(const k in compte)compte[k]=0;
  // héros
  for(const J of G.js){const p=J.p;if(HE[J.i].cls!==J.perso.h&&heroPret(J.perso.h)===J.perso.h)setHeros(G);const H=HE[J.i];H.g.position.set(p.x,0,p.z);if(J.perso.h==='chevalier'&&mode!=='titre'&&!p.mort&&!(J.boucl>G.t)){S.add(p.x,.07,p.z,1.5,1.5,time*.9,col('#7fc4ff'),.7,7);A.add(p.x,1.1,p.z,2.5,2.9,0,col('#7fc4ff'),.2+.06*Math.sin(time*3),0)}const ra=Math.atan2(p.fx,p.fz);let da=ra-H.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));H.g.rotation.y+=da*Math.min(1,dt*14);
    if(p.mort)anime(H,'Death_A',true);else if(p.roul>0){anime(H,'Jump_Idle');H.pv.position.y=.75*Math.sin(Math.PI*(1-p.roul/.34));H.pv.rotation.x=(1-p.roul/.34)*TAU}else{H.pv.rotation.x=0;H.pv.position.y=0;anime(H,p.bouge?'Running_A':'Idle_A',false,p.bouge?1.15:1)}H.mx.update(dt);
    if(J!==G.J){S.add(p.x,.04,p.z,1.3,1.3,0,noir,.45,9,0,0);if(mode!=='titre')S.add(p.x,.05,p.z,1.7,1.7,0,col('#7fc4ff'),.55,1,.55)}
    if(p.mort&&G.js.length>1&&!G.fin){const k=1+.08*Math.sin(time*5);S.add(p.x,.06,p.z,2.6*k,2.6*k,time*.5,col('#9be88a'),.8,7);FX.fil.add(p.x,0,p.z,p.x,7,p.z,.7,col('#9be88a'),.45)}}
  S.add(p.x,.04,p.z,1.3,1.3,0,noir,.45,9,0,0);if(mode!=='titre'){S.add(p.x,.05,p.z,1.7,1.7,0,col(HEROS[G.perso.h].c),.4+.25*Math.sin(time*3),1,.55);if(p.conc>.02)S.add(p.x,.05,p.z,3.4,3.4,0,col('#9fd4ff'),p.conc*.9,7,0)
    if(0)S.add(p.x,.05,p.z,4.4,4.4,0,col('#ffd23e'),Math.min(.55,G.encercle*.036),0)}
  // horde
  let nfl=0;for(const e of G.en){const D=ENNEMIS[e.k];if(e.fl>0)e.fl-=dt;if(e.boss)continue;const dx=e.x-p.x,dz=e.z-p.z;if(dx*dx>1100||dz*dz>800)continue;if(e.bombe){const b=1+.18*Math.sin(time*8+e.id);S.add(e.x,.05,e.z,1.3*b,1.3*b,0,col('#ffd34a'),.7,0);A.add(e.x,D.h+.75,e.z,1*b,1*b,0,col('#ffd34a'),.9,0);A.add(e.x,D.h+.95,e.z,.5,.75,0,col('#ffb31e'),1,21,time*2+e.id,0)}
    cH.set(e.k==='araignee'?'#b57cff':'#fff');if(e.mau)cH.set('#d9a0ff');if(e.gel>0)cH.setRGB(.9,3.4,5);else if(e.fl>0)cH.setRGB(4,3.6,3.2);else{if(e.or){cH.setRGB(3.2,2.1,.42);S.add(e.x,.06,e.z,1.6,1.6,time*2,col('#ffc93a'),.8,7);FX.fil.add(e.x,0,e.z,e.x,6,e.z,.5,col('#ffc93a'),.45);if(R()<.2)FX.gerbe(e.x,e.z,1,'#ffe08a',2,.16,{g:-2})}if(e.elite)cH.set('#ffd0c4');if(e.feu>0)cH.lerp(col('#ff8a3a'),.55).multiplyScalar(1.25);else if(e.froid>0||e.lent>0)cH.lerp(col('#8fd4ff'),.6);if(e.aveugle>0)cH.lerp(col('#fff'),.5);if(e.att>0)cH.lerp(col('#ff5a6e'),.75).multiplyScalar(1.5)}
    {const H=horde[e.k],at=e.att>0,k=at?1-e.att/D.el:0;let q,pas=0,bas=0;if(!H)continue;if(D.vol)bas=(e.pi>0?.35:D.vol+(at&&D.pique?.6*k:0))+.12*Math.sin(time*3+e.id);if(D.saut&&!at){const u=(e.ph%1-.25)/.55;if(u>0&&u<1)bas=Math.sin(Math.PI*u)*1.15}if(at||e.rec>0){q=H.N+(at?k*.5:.5+.5*(1-e.rec/(e.elite?.5:.32)))*(H.A-1.01);pas=at?-Math.sin(k*1.5)*.22*D.h:.35*D.h*Math.max(0,e.rec/.32);if(e.tir)pas=0}else q=((e.ph%1+1)%1)*H.N;const f=Math.floor(q);
      poseHorde(e.k,f,e.x+Math.cos(e.a)*pas,bas,e.z+Math.sin(e.a)*pas,e.a,e.belier?1.7:e.or?1.35:1,cH,0,q-f);
      // élan : cône rouge qui se remplit, puis le coup
      if(at&&D.pique){const l=8;FX.dan.add(e.x+Math.cos(e.a)*l/2,.08,e.z+Math.sin(e.a)*l/2,l/2,.55,e.a,col(DANGER),.6,6,k,0)}else if(at&&!e.tir){const r=e.r+D.al;FX.dan.add(e.x,.08,e.z,r*2,r*2,e.a,col(DANGER),e.elite?.95:.62,5,k,0)}else if(at)A.add(e.x,D.h+.25+(D.vol||0),e.z,.5+k,.5+k,0,col(DANGER),.9,0)}
    S.add(e.x,.035,e.z,e.r*2.3,e.r*2.3,0,noir,.42,9,0,0);
    if(e.gel>0){e.gz=(e.gz||0)+dt;const k=Math.min(1,e.gz/.1)*Math.min(1,e.gel*9),n=e.elite?9:5;for(let i=0;i<n;i++){const a=i/n*TAU+e.id,h=D.h*(.6+.55*((i*7+e.id)%5)/5);FX.cristal(e.x+Math.cos(a)*e.r*.8,e.z+Math.sin(a)*e.r*.8,h,a,.24+.1*(i%3),k,.4)}}else e.gz=0;
    if(e.feu>0&&nfl<110){nfl++;const h=D.h*(e.elite?1.1:.95)+.35,k=Math.min(1,e.feu*2);A.add(e.x,h*.60,e.z+.05,h*.80*(e.id%2?1:-1),h*1.25*k,0,col('#ffa21e'),.45+.4*FX.j,21,time*1.7+e.id*.37,0);if(R()<dt*2.5)FX.gerbe(e.x,e.z,1,'#ffb84a',1.2,.13,{y:D.h*.8,g:3,d:.7})}
    if(e.elite){const w=2.2;S.add(e.x,2.9,e.z-1.2,w,.2,0,noir,.8,6,1,0);S.add(e.x-w/2*(1-e.pv/e.pvm),2.92,e.z-1.2,w*Math.max(.02,e.pv/e.pvm),.13,0,col('#ff7a4a'),1,6,1,0)}}
  for(let i=cadavres.length-1;i>=0;i--){const c=cadavres[i];c.t+=dt;if(c.t>.5){cadavres[i]=cadavres[cadavres.length-1];cadavres.pop();continue}const k=c.t/.5;c.x+=c.kx*dt*3;c.z+=c.kz*dt*3;cH.setRGB(1.6-k*1.4,1.5-k*1.35,1.4-k*1.2);poseHorde(c.k,c.f,c.x,Math.sin(k*2.6)*.5-k*.4,c.z,c.a,1-k*.35,cH,-k*1.7)}
  for(const k in horde)horde[k].forEach((m,f)=>{m.count=compte[k+f]||0;m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.geometry.attributes.aMix.needsUpdate=true}});
  // gardien
  const b=G.boss;if(b){if(b.k!=='boss'){bossSculpt(G,b,dt)}else{if(!boss)boss=creeBoss();const B=boss;B.g.visible=true;let y=0;const Ac=b.act;if(Ac){const nom={cone:'slash',cercle:'attack_3',charge:'power_up',saut:'jump',cornes:'casting',seisme:'attack_3'}[Ac.k];if(B.cur!==nom||B.der!==Ac){B.der=Ac;const a=B.act[nom];B.act[B.cur]?.fadeOut(.1);a.reset().setLoop(T.LoopOnce,1).fadeIn(.1).play();a.clampWhenFinished=true;B.cur=nom}const a=B.act[nom],k=1-Ac.t/Ac.t0;a.paused=true;a.time=a.getClip().duration*.5*k;if(Ac.k==='saut'){y=Math.sin(Math.PI*k)*6;B.g.position.set(b.x+(Ac.x-b.x)*k,y,b.z+(Ac.z-b.z)*k)}
        const tel=col(DANGER);if(Ac.k==='cone')FX.dan.add(Ac.x,.07,Ac.z,Ac.r,Ac.r,Ac.ang,tel,.75,5,k,0);else if(Ac.k==='cercle'||Ac.k==='saut'||Ac.k==='seisme')FX.dan.add(Ac.x,.07,Ac.z,Ac.r,Ac.r,0,tel,.75,4,k,0);else if(Ac.k==='charge')FX.dan.add(Ac.x+Math.cos(Ac.ang)*Ac.r/2,.07,Ac.z+Math.sin(Ac.ang)*Ac.r/2,Ac.r/2,1.9,Ac.ang,tel,.75,6,k,0);else FX.dan.add(Ac.x,.07,Ac.z,16,16,Ac.ang,tel,.4,5,k,0)}
      else{const a=B.act[B.cur];if(B.suite>0){B.suite-=dt;a&&(a.paused=false,a.timeScale=1.3)}else{const v=b.dort||b.repos>0||b.gel>0?'idle':'run';if(B.cur!==v){a&&a.fadeOut(.2);B.act[v].reset().setLoop(T.LoopRepeat,Infinity).fadeIn(.2).play();B.cur=v}B.act[v].paused=b.gel>0;B.act[v].timeScale=b.dort?.4:1}}
      if(!Ac||Ac.k!=='saut')B.g.position.set(b.x,0,b.z);let q=Math.PI/2-b.a-B.g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));B.g.rotation.y+=q*Math.min(1,dt*9);B.mx.update(dt);const ec=b.fl>0?col('#ffb080'):b.gel>0?col('#3a8ab0'):b.final?col('#5a1206'):col('#000');B.mats.forEach(m=>{m.emissive.copy(ec);m.emissiveIntensity=b.fl>0?.16:.8});S.add(b.x,.04,b.z,4.4,4.4,0,noir,.5,9,0,0);if(b.final&&R()<.5)FX.part({x:b.x+(R()-.5)*2,y:1+R()*3,z:b.z+(R()-.5)*2,vy:2,g:1,c:col('#ff6a2a'),s:.24,d:.7})}}
  else if(boss)boss.g.visible=false;evenements(G,dt);
  // projectiles
  let nf=0,nl=0,nc=0;const met=(m,i,x,y,z,a,sx,sy,sz,c)=>{O.position.set(x,y,z);O.rotation.set(0,-a,0);O.scale.set(sx,sy,sz);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,c)};
  const F=FX.F;for(const q of G.pr){const c=col(q.c),C=Math.cos(q.a),Z=Math.sin(q.a),P=F.ton(q.c);
    if(q.k==='lame'){F.plat('lame',q.x+C*.35*q.r,1,q.z+Z*.35*q.r,-C,-Z,q.r*1.05,q.r*1.25,P,0,1.5);S.add(q.x-C*1.8,.9,q.z-Z*1.8,1.9,q.r*.4,q.a,c,.6*FX.j,3)}
    else if(q.k==='lance'){F.met('cristal',q.x-C*1.5,1.1,q.z-Z*1.5,C,0,Z,.8,3.2,P,0,time*9);for(const k of[-1,1])F.met('cristal',q.x-C*1.5,1.1,q.z-Z*1.5,C*.8-Z*k*.6,.25,Z*.8+C*k*.6,.4,1.3,P,0,0);S.add(q.x-C*2.8,1,q.z-Z*2.8,2.4,.5,q.a,c,.7,3)}
    else if(q.k==='phenix'){const b=Math.sin(time*12)*.4;F.met('boule',q.x+C*.5,1.5,q.z+Z*.5,-C,.1,-Z,1.25,2.1,P,time*3);for(const k of[-1,1])for(let i=0;i<5;i++){const l=.25+i*.42,e=.75-i*.16;F.met('flamme',q.x-C*(.1+i*.26)-Z*k*l,1.45+(.2+b)*l*.55,q.z-Z*(.1+i*.26)+C*k*l,-C*e-Z*k*(1-e*.4),.35+b*.6,-Z*e+C*k*(1-e*.4),1.5-i*.12,2-i*.14,i<2?F.ton('coeur'):P,i+k,k*.6)}for(const k of[-.5,0,.5])F.met('flamme',q.x-C*1.3-Z*k*.5,1.35,q.z-Z*1.3+C*k*.5,-C-Z*k,.1,-Z+C*k,.9,1.7,P,k*4);if(R()<dt*40)FX.gerbe(q.x-C*2,q.z-Z*2,1,'#ffb43c',2,.2,{y:1.2})}
    else if(q.k==='boule')F.met('boule',q.x,1.1,q.z,-C,.14,-Z,1.05,1.35,P,q.x);
    else{const s1=.8+q.r*.9;F.met('cristal',q.x-C*.5,1.05,q.z-Z*.5,C,0,Z,.34*s1,1.15*s1,P,0,q.a*3)}}
  for(const c of G.co){const k=c.t/c.t0,y=k*17,cc=col(c.c);if(!c.vu){c.vu=1;FX.aspire(c.x,c.z,c.r*1.3,G.co.length>9?4:11,c.c,c.t0*.95)}S.add(c.x,.05,c.z,c.r,c.r,0,cc,.4*FX.j,4,1-k);const gr=c.gros?3.2:1;F.met('boule',c.x+k*5,y+.6*gr,c.z-k*3,5,17,-3,1.9*gr,3.1*gr,F.ton(c.c),c.x,time*2);if(c.gros)for(let i=0;i<3;i++)F.met('bouffee',c.x+k*5+(1.3+i*.7)*gr*.6,y+gr*(3+i*1.1),c.z-k*3-(.4+i*.3)*gr*.5,1,1,i,gr*(.75-i*.14),gr*(.75-i*.14),F.ton('fumee'),0,time*2+i*2);if(R()<.5)FX.gerbe(c.x+k*5,c.z-k*3,1,c.c,2,.18,{y:y+.6,g:0})}
  for(const z of G.zo){const c=col(z.c);if(z.k==='braise'){const f=Math.min(1,z.t*2);S.add(z.x,.045,z.z,z.r*.95*f,z.r*.95*f,z.x,col('#4a2212'),.7,22,.2,.3);const n=Math.min(8,Math.ceil(z.r*2.2));for(let i=0;i<n;i++){const a=i*2.4+z.x,l=z.r*.8*Math.sqrt((i+.5)/n);A.add(z.x+Math.cos(a)*l,.62,z.z+Math.sin(a)*l,.62,1*f,0,col('#ffa21e'),.9*f,21,time*1.6+i*.37,0)}}else if(z.k==='sillage'){const f=Math.min(1,z.t*2),g=genre(z.c);if(g==='givre'){S.add(z.x,.05,z.z,z.r*1.1*f,z.r*1.1*f,z.x,c,.8,15,.3,.8);for(let i=0;i<6;i++){const a=i*1.05+z.x,q=z.r*(.55+.3*(i%2));F.met('cristal',z.x+Math.cos(a)*q,-.05,z.z+Math.sin(a)*q,Math.cos(a)*.5,1,Math.sin(a)*.5,.3*f,(.55+.35*(i%3))*f,F.ton(z.c),0,i)}}else{S.add(z.x,.06,z.z,z.r*f,z.r*f,0,c,.55,13,time*.9%1,.6);if(R()<dt*7){const a=R()*TAU,q=z.r*R()*.8;F.pose({k:g==='foudre'?'eclat':'volute',x:z.x+Math.cos(a)*q,z:z.z+Math.sin(a)*q,s:.9,l:1.2,p:F.ton(z.c),d:.35,ro:R()*6,vr:3})}}}else if(z.k==='trou'){const f=Math.min(1,(1.25-z.t)*6)*Math.min(1,z.t*5),P=F.ton(z.c);S.add(z.x,.06,z.z,z.r*1.1*f,z.r*1.1*f,0,c,.75,13,-time*1.4%1,.4);if(R()<dt*24)FX.aspire(z.x,z.z,z.r*1.2,1,z.c,.45);if(!z.vu){z.vu=1;FX.S.push({x:z.x,z:z.z,r:z.r*.55,d:z.t,f:-.03,t:0,fixe:1})}S.add(z.x,.07,z.z,1.7*f,1.7*f,0,noir,.95,9,0,0);
      for(let i=0;i<14;i++){const u=(time*.9+i/14)%1,q=z.r*(1-u)*.95+.4,a=i*2.4+u*5.5,m=Math.sin(u*3.1)*f;F.met('volute',z.x+Math.cos(a)*q,u*1.2,z.z+Math.sin(a)*q,-Math.sin(a)*.5+Math.cos(a)*.5,1,Math.cos(a)*.5+Math.sin(a)*.5,1.7*m,1.9*m,P,0,-a)}}else if(z.k==='braise'){S.add(z.x,.06,z.z,z.r*2.2,z.r*2.2,0,c,.4*Math.min(1,z.t),0);A.add(z.x,.55,z.z,1.1,1.5*Math.min(1,z.t*2),0,c,.75,21,time*1.8+z.x*3,0)}else if(z.k==='vapeur'){S.add(z.x,.06,z.z,z.r,z.r,0,c,.5,4,1-z.t/1.25);if(R()<dt*17){const a=R()*TAU,q=z.r*Math.sqrt(R())*.9,g=.55+R()*.45;F.pose({k:'bouffee',x:z.x+Math.cos(a)*q,z:z.z+Math.sin(a)*q,y:.3,vy:1.6,s:g,l:g,p:F.ton('vapeur'),d:.8,vr:2,tenu:.35})}}else{S.add(z.x,.06,z.z,z.r,z.r,0,c,.75*FX.j*Math.min(1,z.t*2),7);S.add(z.x,.05,z.z,z.r,z.r,0,c,.2,0)}}
  for(const f of G.fx){const c=col(f.c),fin=Math.min(1,f.t*3)*Math.min(1,(f.t0-f.t)*5);
    if(f.k==='tornade'||f.k==='cyclone'){const cy=f.k==='cyclone',H=cy?8:f.mini?3.6:6.5,n=cy?9:f.mini?7:12,c2=col(cy?'#b9a2ff':f.mini?'#3fe0a4':'#ff6a14');S.add(f.x,.06,f.z,f.r*1.15*fin,f.r*1.15*fin,0,c2,cy?.2:.5,13,-time*1.3%1,.4);const P1=F.ton(cy?'vent':f.mini?'vent':'feu'),P2=F.ton(cy?'foudre':f.mini?'vent':'coeur'),m=2;
      for(let i=0;i<n;i++){const k=i/(n-1),r=f.r*(cy?.45+.5*k:.16+.62*k*k)*(1+.06*Math.sin(time*9+i))*fin,y=.25+k*H,ox=Math.sin(time*3+k*3)*.14*k*f.r,ta=(cy?.42:.55)*r+.3;for(let j=0;j<m;j++){const a=-time*(11-5*k)+i*1.1+j*TAU/m,X=f.x+ox+Math.cos(a)*r*.8,Z=f.z+Math.sin(a)*r*.8;F.plat('lame',X,y,Z,-Math.cos(a),-Math.sin(a),ta,ta*.66,(i+j)%3?P1:P2,0,cy?1.1:1.6);if(!cy&&!f.mini&&(i+j)%2)F.met('flamme',X,y,Z,Math.cos(a)*.7+Math.sin(a)*.8,1,Math.sin(a)*.7-Math.cos(a)*.8,ta*.95,ta*1.3+.3,(i%3)?P1:P2,i+j)}}
      if(R()<dt*30)FX.gerbe(f.x+(R()-.5)*f.r,f.z+(R()-.5)*f.r,2,f.c,5,.18,{y:R()*4,g:3,d:.7});if(R()<dt*24)FX.aspire(f.x,f.z,f.r*1.5,2,cy?'#e4d2ff':f.c,.5);if(!f.vu){f.vu=1;FX.S.push({x:f.x,z:f.z,r:f.r*.6,d:f.t0,f:-.016,t:0,fixe:1,suit:f})}}
    if(f.k==='plasma'){const X=f.x+Math.cos(f.a)*f.l,Z=f.z+Math.sin(f.a)*f.l,x0=f.x-Math.cos(f.a)*f.l,z0=f.z-Math.sin(f.a)*f.l,w=f.r*(1+.12*Math.sin(time*60));FX.fil.add(x0,1.1,z0,X,1.1,Z,w*1.65*fin,col('#ff8a2a'),time%6/6+.01,3);FX.fil.add(x0,1.15,z0,X,1.15,Z,w*.95*fin,col('#ab66ff'),(time*1.3)%6/6+.01,3);S.add((x0+X)/2,.05,(z0+Z)/2,f.l,w*1.2,f.a,noir,.35*fin,9,0,0);
      // les flammes et les éclats courent le long du rayon
      for(let i=0;i<16;i++){const u=(time*1.3+i/16)%1,e=i%2?1:-1,d=(u*.92+.08)*f.l*e,C=Math.cos(f.a),Q=Math.sin(f.a),s1=(i>>1)%2?1:-1;F.met(i%4<2?'flamme':'eclat',f.x+C*d-Q*s1*w*.3,1,f.z+Q*d+C*s1*w*.4,C*e*.8-Q*s1,.35,Q*e*.8+C*s1,(i%4<2?1.1:1.2)*fin,1.5*fin*Math.sin(u*2.6+.3),F.ton(i%4<2?'feu':'foudre'),i)}for(let i=0;i<2;i++){const q=(R()*2-1)*f.l;FX.gerbe(f.x+Math.cos(f.a)*q,f.z+Math.sin(f.a)*q,1,i?'#c79bff':'#ffb84a',4,.2,{y:1,g:1})}if(R()<.3){const q=2+R()*(f.l-4);FX.foudre(f.x+Math.cos(f.a)*q,1.1,f.z+Math.sin(f.a)*q,f.x+Math.cos(f.a)*q+(R()-.5)*6,.2,f.z+Math.sin(f.a)*q+(R()-.5)*6,'#c79bff',.2,.12,1)}for(const e of[-1,1])for(let i=0;i<5;i++){const a=f.a+(e<0?Math.PI:0)+(i-2)*.6;F.met('flamme',f.x+Math.cos(f.a)*f.l*e,1,f.z+Math.sin(f.a)*f.l*e,Math.cos(a),.3,Math.sin(a),1.1*fin,1.5*fin,F.ton('coeur'),i)}tremble(dt*.7)}}
  for(const o of G.oh){const c=col(DANGER),f=Math.min(1,(o.m-o.r)/4);for(let i=0;i<3;i++)FX.dan.add(o.x,.1+i*.02,o.z,o.r+.3-i*.18,o.r+.3-i*.18,0,c,f*(1-i*.25),4,0,0);const n=Math.round(o.r*2.4);for(let i=0;i<n;i++){const a=i/n*TAU+o.x,h=.5+.35*Math.sin(i*2.7+time*9);FX.fil.add(o.x+Math.cos(a)*o.r,0,o.z+Math.sin(a)*o.r,o.x+Math.cos(a)*(o.r+.25),h,o.z+Math.sin(a)*(o.r+.25),.5,c,.8*f)}}
  for(const g of G.dg){const k=1-g.t/g.t0;FX.dan.add(g.x,.08,g.z,g.r,g.r,0,col(DANGER),.95,4,k,0);const y=1+g.t*22;if(g.k){const c=col(g.k==='miel'?'#ffc23a':'#9dff7a');A.add(g.x,g.k==='miel'?.5+g.t*9:.4,g.z,.9+k*(g.k==='miel'?.2:1.3),.9+k*(g.k==='miel'?.6:1.1),0,c,.8,g.k==='miel'?0:21,time*2+g.x,0);if(g.k==='spore'&&R()<.25)FX.gerbe(g.x,g.z,1,'#b8ff8a',1.4,.16,{g:-2})}else if(g.t<.5&&nc<74){met(coM,nc++,g.x,y,g.z,time*9,1.9,1.9,1.9,CO.set('#fff2dc').multiplyScalar(1.2));A.add(g.x,y+1.4,g.z,1.3,3.4,0,col('#ff6a7e'),.7,0)}}
  for(const e of G.en)if(e.belier){S.add(e.x,.06,e.z,1.7,1.7,time*3,col(DANGER),.7,1,.4);if(e.ch>0){const l=11.5;FX.dan.add(e.x+Math.cos(e.a)*l/2,.08,e.z+Math.sin(e.a)*l/2,l/2,e.r+.65,e.a,col(DANGER),.95,6,1-e.ch/.85,0);A.add(e.x,1.6,e.z,2.4,2.4,0,col(DANGER),.5,0)}if(e.da>0){FX.fil.add(e.x-Math.cos(e.a)*4,1,e.z-Math.sin(e.a)*4,e.x,1,e.z,1.8,col('#ff5a6e'),.8);if(R()<.5)FX.gravats(e.x,e.z,2,4)}}
  // failles : plaies rouges ouvertes dans le sol
  for(const f of G.failles){const o=Math.min(1,f.t*2.5),r=f.r*o,b=1+.08*Math.sin(time*5+f.x);FX.dan.add(f.x,.07,f.z,r*2*b,r*2*b,f.x,col(DANGER),.8,16,.12,0);S.add(f.x,.08,f.z,r*1.45,r*1.45,-time*2,col(DANGER),.95,13,-time*.5%1,.4);S.add(f.x,.09,f.z,r*.85,r*.85,0,noir,1,9,0,0);A.add(f.x,r*1.35,f.z,r*1.1,r*1.8,0,col('#ff5a6e'),.5,21,time*1.3+f.z,0);if(R()<dt*14)FX.gerbe(f.x,f.z,1,'#ff6a7e',2.5,.2,{g:4,d:.9});
    for(let i=0;i<f.pvm;i++){const X=f.x+(i-(f.pvm-1)/2)*.95;A.add(X,3.9,f.z,.95,.95,.0,noir,.9,11,0,0);A.add(X,3.9,f.z,.62,.62,0,col(i<f.pv?'#ff5a6e':'#4a3344'),1,11,0,0)}}
  {const J=G.J;for(const j of G.js){G.J=j;elfes(G,dt,mode)}G.J=J}if(mode!=='titre'){bullesSol(G);if(G.js.length>1){lien(G);if(!lies(G))G.vuLien=0}}
  for(const q of G.tirs){const r=q.r;FX.dan.add(q.x,.09,q.z,r*3,r*3,0,col(DANGER),.8,4,1,0);A.add(q.x,1,q.z,r*4.2,r*4.2,0,noir,.85,9,0,0);A.add(q.x,1,q.z,r*3.2,r*3.2,0,col(DANGER),1,9,0,0);A.add(q.x,1,q.z,r*1.3,r*1.3,time*5,col('#fff'),1,11)}
  let ng=0;for(const g of G.gem){if(ng>=318)break;const v=g.v,c=v>=20?'#ff8a5a':v>=5?'#ffd257':v>=2?'#7fe0a0':'#6fc4ff',s=v>=20?1.9:v>=5?1.45:1;met(gemM,ng++,g.x,.34+Math.sin(time*3+g.x)*.07,g.z,time*2+g.z,s,s,s,CO.copy(col(c)).multiplyScalar(1.15));if(v>=2)S.add(g.x,.05,g.z,.8*s,.8*s,0,col(c),.3,0)}
  flM.count=nf;laM.count=nl;coM.count=nc;gemM.count=ng;for(const m of[flM,laM,coM,gemM]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  // lieux
  for(const L of G.lieux){const v=L.v||{};if(L.k==='coffre'){v.couv.rotation.x+=((L.pris?-1.9:0)-v.couv.rotation.x)*Math.min(1,dt*8);if(!L.pris)S.add(L.x,.05,L.z,3.6,3.6,0,col('#ffd257'),.35+.15*Math.sin(time*3),0)}if(L.k==='pierre'){v.cri.visible=!L.pris;v.cri.rotation.y=time;v.cri.position.y=2.05+Math.sin(time*2)*.12;if(!L.pris){const c=col(ELEMENTS[L.el].c);S.add(L.x,.06,L.z,3.4,3.4,0,c,.6,7);A.add(L.x,2,L.z,3.4,3.4,0,c,.45,0)}}if(L.k==='source'){v.eau.material.color.set(L.pris?'#4a5552':'#5fe0c8');if(!L.pris)S.add(L.x,.3,L.z,4.4,4.4,0,col('#5fe0c8'),.3,0)}}
  
  // caméra
  const u=cam.userData;u.x??=p.x;u.z??=p.z;const vv=1-Math.exp(-dt*7);u.x+=(p.x+p.fx*(p.bouge?1.3:0)-u.x)*vv;u.z+=(p.z+p.fz*(p.bouge?1:0)-u.z)*vv;secousse=Math.max(0,secousse-dt*2.2);las=Math.max(0,las-dt*.6);const tr=secousse*secousse*forceSec,q=tr*1.05,sx=q*(Math.sin(time*53)*.6+Math.sin(time*91+2)*.4),sy=q*(Math.sin(time*61+1)*.6+Math.sin(time*83)*.4),portrait=LG<HT;
  if(mode==='titre'){const x=portrait?0:LG>1100?.12:-2.6;cam.position.set(p.x+x+Math.sin(time*.2)*.3,portrait?3.2:2.7,p.z+(portrait?13.5:7.6));cam.lookAt(p.x+x,portrait?-3.1:LG>1100?.95:1.75,p.z)}
  else{const h=portrait?27:22.5;cam.position.set(u.x+sx,h+sy*.5-tr*1.1,u.z+h*.66+sy);cam.lookAt(u.x+sx*.6,0,u.z-.8+sy*.6);cam.rotateZ(tr*.022*Math.sin(time*47+3))}
  FX.px=p.x;FX.pz=p.z;majSceaux(dt);FX.maj(dt,time,cam);
  soleil.position.set(u.x-17,30,u.z+9);soleil.target.position.set(u.x,0,u.z);
  if(basse)rd.render(sc,cam);else comp.render(dt);
  // chiffres
  ctx.clearRect(0,0,LG,HT);if(mode!=='titre'){dessineBulles(G,ctx);for(const j of G.js)if(j!==G.J||j.p.mort)compagnon(G,ctx,j);pres2(G,ctx,dt);ctx.textAlign='center';ctx.lineJoin='round';for(let i=chiffres.length-1;i>=0;i--){const c=chiffres[i];c.t+=dt;if(c.t>.65){chiffres.splice(i,1);continue}V.set(c.x,c.y+Math.max(0,c.t)*2,c.z).project(cam);const s=c.s*(1+.5*Math.max(0,Math.min(1,1-c.t*9))*(c.t>=0?1:0)),X=(V.x*.5+.5)*LG,Y=(-V.y*.5+.5)*HT;ctx.globalAlpha=c.t>.45?(.65-c.t)*5:1;ctx.font=`700 ${s}px "Alegreya Sans",sans-serif`;ctx.lineWidth=4;ctx.strokeStyle='#1a1016';ctx.strokeText(c.v,X,Y);ctx.fillStyle=c.c;ctx.fillText(c.v,X,Y)}ctx.globalAlpha=1}
}
// baisse la qualité si l'appareil peine
let mes=0,nm=0;export function mesure(dt){mes+=dt;nm++;if(nm>=150){const f=mes/nm;mes=nm=0;if(!basse&&f>1/38){basse=true;soleil.shadow.mapSize.set(1024,1024);soleil.shadow.map&&(soleil.shadow.map.dispose(),soleil.shadow.map=null);taille()}}}
const RC=new T.Raycaster(),NDC=new T.Vector2(),SOLP=new T.Plane(new T.Vector3(0,1,0),-.4),PT=new T.Vector3();
// point du sol sous la souris
export const vise=(x,y)=>{NDC.set(x/LG*2-1,1-y/HT*2);RC.setFromCamera(NDC,cam);return RC.ray.intersectPlane(SOLP,PT)?{x:PT.x,z:PT.z}:null};
export const ecran=(x,z)=>{V.set(x,1,z).project(cam);return{x:(V.x*.5+.5)*LG,y:(-V.y*.5+.5)*HT,d:V.z>1}};
export const intensite=v=>{FX.j=v};
export const infos=()=>({appels:rd.info.render.calls,tris:rd.info.render.triangles});

/* ---------- portraits : chaque esprit photographié une fois au chargement ---------- */
export const portraits={};
let STU=null;
function portraitise(){const S=new T.Scene(),c=new T.PerspectiveCamera(28,1,.1,30),N=384,rt=new T.WebGLRenderTarget(N,N,{type:T.FloatType,samples:4}),b=new Float32Array(N*N*4),cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),l=new T.DirectionalLight('#fff1dc',2.6),a=rd.getClearAlpha();S.add(new T.HemisphereLight('#ffeedd','#4a4a6a',1.9),l);l.position.set(2,4,5);rd.setClearAlpha(0);
  STU={S,c,rt,b,cv,x,im,N};
  for(const el of['feu','givre','foudre','vent']){const E=el==='feu'?creeSinge():creeEsprit(el);if(!E)continue;S.add(E.g);E.maj(1.05,0,0,0);E.g.traverse(o=>{if(o.isSprite||o.isInstancedMesh)o.visible=false});portraits[el]={};
    for(const[k,X,h,d,y]of[['tete',.4,1.62,2.75,1.5],['buste',.55,1.62,4.1,1.42],['entier',.9,1.55,6.7,1.16]]){c.position.set(X,h,d);c.lookAt(0,y,0);rd.setRenderTarget(rt);rd.clear();rd.render(S,c);rd.readRenderTargetPixels(rt,0,0,N,N,b);
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const s=((N-1-j)*N+i)*4,t=(j*N+i)*4,A=Math.min(1,b[s+3]);for(let q=0;q<3;q++){const v=Math.max(0,Math.min(1,b[s+q]/(A||1)));im.data[t+q]=255*(v<.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055)}im.data[t+3]=A*255}
      x.putImageData(im,0,0);portraits[el][k]=cv.toDataURL('image/webp',.9)}
    S.remove(E.g)}
  for(const k of['boss','reine','crapaud']){let o,B;if(k==='boss'){B=creeBoss();o=B.g;sc.remove(o);B.mx.update(.3);B.mats.forEach(m=>{m.emissiveIntensity=0})}else{if(!bossPret(k))continue;B=creeBossS(k);o=B.g;B.maj(.6,null,0,0,0)}S.add(o);c.position.set({boss:1.4,reine:2.6,crapaud:3.2}[k],{boss:4.2,reine:4.4,crapaud:3.4}[k],{boss:8.5,reine:11,crapaud:12.5}[k]);c.lookAt(0,{boss:3,reine:3.35,crapaud:1.75}[k],0);rd.setRenderTarget(rt);rd.clear();rd.render(S,c);rd.readRenderTargetPixels(rt,0,0,N,N,b);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const s=((N-1-j)*N+i)*4,t=(j*N+i)*4,A=Math.min(1,b[s+3]);for(let q=0;q<3;q++){const v=Math.max(0,Math.min(1,b[s+q]/(A||1)));im.data[t+q]=255*(v<.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055)}im.data[t+3]=A*255}x.putImageData(im,0,0);portraits[k]=cv.toDataURL('image/webp',.9);S.remove(o)}
  rd.setRenderTarget(null);rd.setClearAlpha(a);rt.dispose()}

// un portrait de plus, hors du chargement : héros, ou esprit dans une tenue
function photo(o,X,Y,Zc,y){const{S,c,rt,b,cv,x,im,N}=STU,a=rd.getClearAlpha();rd.setClearAlpha(0);S.add(o);c.position.set(X,Y,Zc);c.lookAt(0,y,0);rd.setRenderTarget(rt);rd.clear();rd.render(S,c);rd.readRenderTargetPixels(rt,0,0,N,N,b);rd.setRenderTarget(null);rd.setClearAlpha(a);S.remove(o);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const s=((N-1-j)*N+i)*4,t=(j*N+i)*4,A=Math.min(1,b[s+3]);for(let q=0;q<3;q++){const v=Math.max(0,Math.min(1,b[s+q]/(A||1)));im.data[t+q]=255*(v<.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055)}im.data[t+3]=A*255}x.putImageData(im,0,0);return cv.toDataURL('image/webp',.9)}
function cliche(h){const P=perso(h);P.mx.update(.4);portraits['h-'+h]=photo(P.g,.95,1.95,3.35,1.5)}
export function clicheT(el,tn){const k='t-'+el+tn;if(!portraits[k]){const E=esprit(el,tn);if(!E)return'';E.maj(1.05,0,0,0);E.g.traverse(o=>{if(o.isSprite||o.isInstancedMesh)o.visible=false});portraits[k]=photo(E.g,.55,1.75,4.3,1.5)}return portraits[k]}
