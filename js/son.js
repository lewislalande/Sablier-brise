// Moteur sonore. Trois bus : la horde (nombreuse, discrète), les moments forts, la musique. Un moment fort fait baisser les deux autres.
// Les fichiers viennent de l'atelier (atelier/sons.py et musique.py), à partir d'enregistrements CC0.
const V={feu:3,feub:3,giv:3,givb:3,fou:3,ven:3,ton:2,os:4,tap:3,ins:3,mou:3},SEULS='griffe roule mal esquive chutej releve alerte chute belier faille faillet fermee pret niveau evolue bulle gemme pierre coffre cran clic survol butin0 butin1 butin2 butin3 surcharge union0 union1 cri frappe prepare bossmort cri_reine cri_crapaud cri_mammouth'.split(' '),
 POUV=['feu+feu','feu+foudre','feu+givre','feu+vent','foudre+foudre','foudre+givre','foudre+vent','givre+givre','givre+vent','vent+vent'].map(k=>'p_'+k.replace('+','_')),COUCHES=['calme','marche','theme','bataille','boss'];
// niveau général, placé après le limiteur (qui remonte le son tout seul), volontairement bas : il arrive en douceur, chacun monte ensuite s'il veut
const NIVEAU=.2;let entree=0;
const BOUCLES=[16*4*60/112,28.8,28.8,16*4*60/132],PREF=['','l_','m_','n_'],FONDS=['amb_bles','amb_lavandes','amb_marais','amb_cimes'],PRE=.06;let carteV=0;
let gen,C=null,out,bus={},filtre,duckM,duckH,salle,B={},der={},voix={},M=null,ici=null,px=0,pz=0,grave=0;// g : général · m : musique · f : pouvoirs et moments forts · h : horde et petits sorts · u : menus. Tous de 0 à 1, .5 = réglage d'origine
export const PISTES=['g','m','f','h','u'];export const reg={g:.5,m:.5,f:.5,h:.5,u:.5,muet:false,force:0,joue:false,titre:true,peril:0,boss:false,voile:false};
try{const r=JSON.parse(localStorage.getItem('survivor-son')||'{}');if(r.x===2)PISTES.forEach(k=>{if(typeof r[k]==='number')reg[k]=Math.max(0,Math.min(1,r[k]))});reg.muet=!!r.muet}catch{}
export function coupe(){reg.muet=!reg.muet;garde();return reg.muet}
export function garde(){try{localStorage.setItem('survivor-son',JSON.stringify({x:2,...Object.fromEntries(PISTES.map(k=>[k,reg[k]])),muet:reg.muet}))}catch{}volume()}
const G=(v,vers)=>{const g=C.createGain();g.gain.value=v;g.connect(vers);return g};
export function eveille(){if(C){C.state==='suspended'&&C.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();
  const k=C.createDynamicsCompressor();k.threshold.value=-14;k.knee.value=8;k.ratio.value=8;k.attack.value=.003;k.release.value=.16;gen=G(0,C.destination);k.connect(gen);out=G(1,k);filtre=C.createBiquadFilter();filtre.type='lowpass';filtre.frequency.value=19000;filtre.Q.value=.4;filtre.connect(out);
  bus.fort=G(1,out);bus.ui=G(1,out);duckH=G(1,filtre);bus.horde=G(1,duckH);duckM=G(1,filtre);bus.mus=G(1,duckM);
  // petite salle commune, pour que tout sonne au même endroit
  const n=C.sampleRate*1.1|0,b=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l*Math.exp(-i/n*6.5)}}salle=C.createConvolver();salle.buffer=b;salle.connect(G(.5,filtre));
  volume();const lis=f=>fetch('audio/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>C.decodeAudioData(b)).then(b=>B[f]=b).catch(()=>{});
  Promise.all([...SEULS,...POUV,...Object.entries(V).flatMap(([f,n])=>[...Array(n)].map((_,i)=>f+i))].map(lis)).then(()=>musique());lireF=lis;setInterval(suit,120)}
let lireF=null;
// courbe : à l'oreille, le milieu du curseur sonne comme la moitié ; tout en haut, 4 fois l'origine en général, 2,5 fois par piste
const courbe=(v,n)=>v<=0?0:Math.pow(v*2,n);
function volume(){if(!C)return;const t=C.currentTime,d=entree?.05:1.6;gen.gain.setTargetAtTime(reg.muet?0:NIVEAU*courbe(reg.g,2),t,d);entree=1;for(const[b,k,o]of[['horde','h',.64],['fort','f',.8],['ui','u',.8],['mus','m',.69]])bus[b].gain.setTargetAtTime(o*courbe(reg[k],1.35),t,.05)}
export function regle(k,v){reg[k]=v;if(v>0&&k==='g'&&reg.muet)reg.muet=false;garde()}
export function origine(){PISTES.forEach(k=>reg[k]=.5);reg.muet=false;garde()}
// un exemple de chaque piste, pour entendre ce qu'on règle
export function essai(k){if(k==='f')fort('p_feu_feu',{vol:1,ecart:.3});else if(k==='h'){for(let i=0;i<5;i++)joue(i%2?'os':'feu',{vol:.4,dans:i*.09,ecart:0,max:9})}else if(k==='u')ui('clic',.6);else if(k==='g')ui('niveau',.6)}
// où se passe l'événement en cours, et où est le joueur : donne le côté et la distance
export const oreille=(x,z)=>{px=x;pz=z};export const place=(x,z)=>{ici=typeof x==='number'&&typeof z==='number'?[x,z]:null};
// o : vol, ton, ecart (délai minimum), max (voix à la fois), bus, salle (réverbération), creux (0 à 1, baisse le reste), dans (retard)
export function joue(n,o={}){if(!C||reg.muet||C.state!=='running')return;const t=C.currentTime,ec=o.ecart??.05;if(t-(der[n]??-9)<ec)return;const nb=V[n],f=nb?n+Math.floor(Math.random()*nb):n,b=B[f];if(!b)return;const mx=o.max||4;if((voix[n]||0)>=mx)return;der[n]=t;voix[n]=(voix[n]||0)+1;
  const s=C.createBufferSource(),g=C.createGain(),p=C.createStereoPanner?C.createStereoPanner():null,d=t+(o.dans||0);let v=o.vol??.5,pan=0;s.buffer=b;s.playbackRate.value=(o.ton||1)*(o.fixe?1:.94+Math.random()*.12);if(ici&&!o.fixe){const dx=ici[0]-px,dz=ici[1]-pz;pan=Math.max(-.75,Math.min(.75,dx/15));v*=1/(1+Math.max(0,Math.hypot(dx,dz)-6)/(o.loin||13))}
  g.gain.value=v;s.connect(g);const sortie=bus[o.bus||'horde'];if(p){p.pan.value=pan;g.connect(p);p.connect(sortie);if(o.salle)p.connect(G(o.salle,salle))}else{g.connect(sortie);if(o.salle)g.connect(G(o.salle,salle))}
  s.onended=()=>{voix[n]--;s.disconnect();g.disconnect();p&&p.disconnect()};s.start(d);if(o.creux)creuse(o.creux,o.dans||0,o.tenue)}
export const fort=(n,o={})=>joue(n,{bus:'fort',vol:.9,ecart:.12,max:3,...o});
export const ui=(n,vol=.6,ton=1)=>joue(n,{bus:'ui',vol,ton,fixe:1,ecart:.02,max:8});
function creuse(q,dans=0,tenue=.12){const t=C.currentTime+dans;for(const[g,k]of[[duckM.gain,q],[duckH.gain,q*.75]]){g.cancelScheduledValues(t);g.setTargetAtTime(1-k,t,.012);g.setTargetAtTime(1,t+tenue+.05,.22)}}
// ralenti ou mort : le monde s'étouffe un instant
export function etouffe(d=1){if(C)grave=Math.max(grave,C.currentTime+d)}
// séries : chaque prise rapprochée monte d'un cran, sur une gamme
const GAM=[0,3,5,7,10,12,15,17,19,22,24];let ng=0,ngt=0,nm=0,nmt=0;
export function gemme(){if(!C)return;const t=C.currentTime;if(t-ngt<.05)return;ng=t-ngt<.55?Math.min(ng+1,10):0;ngt=t;joue('gemme',{vol:.3,ton:Math.pow(2,(GAM[ng]-7)/12),fixe:1,ecart:.05,bus:'ui',max:5})}
export function mort(fam='os'){if(!C)return;const t=C.currentTime;nm=t-nmt<.35?Math.min(nm+.35,9):Math.max(0,nm-3);nmt=t;joue(fam,{vol:fam==='mou'?.29:.42,ton:Math.pow(2,(nm-3)/12),ecart:.045,max:6})}
export const cran=k=>ui('cran',.55,1+.35*k);

/* ---------- musique : cinq couches jouées ensemble, dosées par la bataille. Un thème et un fond sonore par carte ---------- */
const enPlace={};let fondG=null;
export function theme(i){if(i===carteV)return;carteV=i;if(C&&lireF)musique()}
async function musique(){const i=carteV;if(M&&M.i===i)return;const L=[...COUCHES.map(c=>'m_'+PREF[i]+c),FONDS[i]];await(enPlace[i]=enPlace[i]||Promise.all(L.map(n=>B[n]?0:lireF(n))));if(i!==carteV||M&&M.i===i||!B[L[0]])return;
  // l'ancien thème s'efface, le nouveau part de son début ; on oublie les fichiers d'une carte quittée
  const t=C.currentTime+.08;if(M){const A=M;for(const s of A.src){s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.35);s.stop(t+2)}[...COUCHES.map(c=>'m_'+PREF[A.i]+c),FONDS[A.i]].forEach(n=>delete B[n]);delete enPlace[A.i]}
  M={i,src:[]};const pose=(n,fin,c)=>{const b=B[n];if(!b)return;const s=C.createBufferSource(),g=G(0,bus.mus);s.buffer=b;s.loop=true;s.loopStart=c==='fond'?.12:PRE;s.loopEnd=(c==='fond'?.12:PRE)+fin;s.connect(g);s.start(t,s.loopStart);s.g=g;M[c]=g.gain;M.src.push(s)};for(const c of COUCHES)pose('m_'+PREF[i]+c,BOUCLES[i],c);pose(FONDS[i],16,'fond');suit()}
const monte=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
function suit(){if(!C)return;const t=C.currentTime,f=reg.force;filtre.frequency.setTargetAtTime(t<grave?420:reg.voile?700:reg.peril>.5?2600:19000,t,t<grave?.05:.35);if(!M)return;
  const J=reg.joue,D={calme:J?(reg.boss?.35:1-.35*monte(f,.5,.9)):reg.titre?.4:.3,marche:J?.9*monte(f,.04,.16):0,theme:J?(reg.boss?.25:.85*monte(f,.2,.36)):reg.titre?.14:.1,bataille:J?(reg.boss?.9:.95*monte(f,.42,.62)):0,boss:J&&reg.boss?1:0,fond:J?(reg.boss?.25:.75-.4*monte(f,.4,.8)):.4};for(const c in D)M[c]&&M[c].setTargetAtTime(D[c],t,J?.9:.6)}
export const etat=()=>({ctx:C&&C.state,sons:Object.keys(B).length,voix:{...voix},musique:!!M,niveaux:M&&Object.fromEntries(Object.entries(M).filter(([k,g])=>g.setTargetAtTime).map(([k,g])=>[k,+g.value.toFixed(2)]))});
export const analyse=()=>{const a=C.createAnalyser();a.fftSize=2048;out.connect(a);const u=new Float32Array(2048);return()=>{a.getFloatTimeDomainData(u);let m=0,q=0;for(const x of u){m=Math.max(m,Math.abs(x));q+=x*x}return[+m.toFixed(3),+Math.sqrt(q/2048).toFixed(3)]}};
