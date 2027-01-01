// Règles du jeu, sans affichage : même graine et mêmes entrées, même partie.
// step(G, entrée, dt) fait avancer le monde et remplit G.ev, que l'affichage lit puis vide.
import {DUREE,RAYON,ELEMENTS,FUSIONS,OBJETS,PASSIFS,EQUIP,RARETES,HEROS,TALENTS,NIVEAUX,ENNEMIS,VAGUES,FAILLES,BULLES,PLUIES,BELIERS,RANGMAX,PALIERS,FORMES,POUVOIRS,COMBOS,CRAINT,RESISTE,FORCE,ASSAUTS,RELAIS,CARTES,EVTS,PACTES,PACTESMAX,MONTURE,COLOSSE,FOULE,paire,xpPour,MINIS,MACHINES,MACREP,MACR,UNIONS,CHEMINS,CHEMT,CHEMD,ARMES,TALH} from './data.js';

// Deux ordinateurs jouent la même partie chacun de leur côté : chaque calcul doit donner le même résultat au bit près.
// + - * / et la racine sont garantis par la norme, pas les sinus des navigateurs : on fait les nôtres.
const PI=Math.PI,TAU=PI*2,CASE=2.5,hyp=(x,y)=>Math.sqrt(x*x+y*y);
const sin=x=>{x-=TAU*Math.floor(x/TAU+.5);if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q*(1/362880-q/39916800)))))},cos=x=>sin(x+PI/2);
const atan=x=>{const q=x*x;return x*(1+q*(-.3333314528+q*(.1999355085+q*(-.1420889944+q*(.1065626393+q*(-.0752896400+q*(.0429096138+q*(-.0161657367+q*.0028662257))))))))};
const atan2=(y,x)=>{const a=Math.abs(x),b=Math.abs(y);if(a===0&&b===0)return 0;let r=b>a?PI/2-atan(a/b):atan(b/a);if(x<0)r=PI-r;return y<0?-r:r};
const puis=(x,n)=>{let r=1;for(let i=0;i<n;i++)r*=x;return r};
const rnd=G=>{G.rng=G.rng+0x6d2b79f5|0;let t=G.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const pick=(G,a)=>a[Math.floor(rnd(G)*a.length)];
const ev=(G,...a)=>{a.J=G.J;G.ev.push(a)};

export const main=(el,i)=>({el,i,rang:1,ch:.35,t:.3+i*.4,bank:0,f:[],n:0,n2:0,ec:0,s:{id:el,els:[el],main:i}});
// Chaque joueur a ses affaires. G.J est « le joueur dont on s'occupe » : G.p, G.S, G.mains… renvoient toujours les siennes.
const PERSO=['p','S','mains','elfes','vise','furie','epaule','veut','choix','nc','attente','relances','coffres','pierres','vues','obj','pas','eq','ceT','boT','releve','esq','pris','bulles','vuPret','pf','gaT','perso','boucl','cbT','res','echT','echN','hT','mon','pac','pacA','fonce','fixe','hC','ar'];
// ce que le joueur apporte de son camp. Vient aussi de l'autre ordinateur : on ne garde que ce qui existe
export const persoOk=o=>{o=o&&typeof o==='object'?o:{};const t={};for(const k in TALENTS)t[k]=Math.max(0,Math.min(3,(o.t&&o.t[k])|0));const L=Array.isArray(o.f)?o.f:[];
  const h=HEROS[o.h]?o.h:'rodeur',n=Array.isArray(o.n)?['1','2','A','B','3'].filter(k=>o.n.includes(k)):[];
  return{h,a:ARMES[o.a]?o.a:'miroir',n,fo:(o.fo==='A'||o.fo==='B')&&n.includes(o.fo)?o.fo:'',t,f:Object.values(FORMES).flatMap(F=>Object.keys(F).filter(f=>F[f].os&&L.includes(f)))}};
const joueur=(els,i,n,o)=>({i,perso:o,hC:HEROS[o.h].cd,ar:{t:0,x:0,z:0,vx:0,vz:0,a:0},hT:0,mon:null,pac:[],pacA:0,fonce:null,fixe:0,res:null,echT:0,echN:0,boucl:0,cbT:0,p:{x:n>1?(i%2?2.2:-2.2):0,z:i>1?3:0,fx:0,fz:1,pv:1,roul:0,rx:0,rz:1,charges:o.h==='ombre'?3:2,rech:0,inv:0,bouge:false,mort:false,rv:0},S:null,vise:null,mains:els.map(main),
  elfes:[-1,1].map(k=>({x:k*.55+(n>1?(i%2?2.2:-2.2):0),z:i>1?3:0,vx:0,vz:0,k})),furie:0,epaule:true,veut:0,choix:null,nc:0,attente:0,relances:3+o.t.rel,coffres:[],pierres:[],vues:[],obj:{},pas:{},eq:{},ceT:0,boT:0,releve:false,esq:0,pris:0,bulles:0,vuPret:0,pf:null,gaT:0});
// els : ['feu','vent'] seul, ou une paire par joueur
// opt : niv, difficulté de 0 à 4 · persos, un camp par joueur
export function creer(els,seed,terre=0,opt={}){
  const T=Array.isArray(els[0])?els:[els],G={rng:seed|0,dif:Math.max(0,Math.min(NIVEAUX.length-1,opt.niv|0)),or:0,combos:0,oh:[],as:null,asT:ASSAUTS.debut,asV:null,terre:CARTES[terre]?terre:0,tot:null,totT:MONTURE.debut,totN:0,cl:.35,colo:null,coloN:0,leu:[],mares:[],evt:null,evtT:70,evtV:[],evtN:0,mini:null,miT:null,miN:0,miV:[],mac:null,glaces:[],av:[],avT:38,un:[],po:null,poN:0,chs:[],t:0,ev:[],en:[],id:1,grid:new Map(),pr:[],zo:[],on:[],co:[],q:[],gem:[],tirs:[],lieux:[],obs:[],fx:[],failles:[],
    js:T.map((e,i)=>joueur(e,i,T.length,persoOk((opt.persos||[])[i]))),J:null,bul:[],bulT:9,niv:1,xp:0,dg:[],pluieT:0,belierT:0,xpTot:0,tues:0,fermees:0,spawnT:0,eliteT:100,failleT:0,phase:'horde',fin:null,degats:{},boss:null,encercle:0,fusions:0,unions:0};
  G.J=G.js[0];for(const k of PERSO)Object.defineProperty(G,k,{get(){return this.J[k]},set(v){this.J[k]=v}});
  carte(G);for(const j of G.js){G.J=j;calc(G);G.p.pv=G.S.pv}G.J=G.js[0];grille(G);return G}
const vivants=G=>G.js.filter(j=>!j.p.mort);
const auPif=G=>{const L=vivants(G);G.J=L.length>1?pick(G,L):L[0]||G.js[0]};
const presDe=(G,x,z)=>{if(G.js.length<2)return G.js[0];let b=null,bd=1e18;for(const j of G.js){if(j.p.mort)continue;const X=j.p.x-x,Z=j.p.z-z,d=X*X+Z*Z;if(d<bd){bd=d;b=j}}return b||G.js[0]};
export const cleF=G=>paire(G.mains[0].el,G.mains[1].el);
export const pret=G=>Math.min(G.mains[0].ch,G.mains[1].ch);

function carte(G){
  const pts=[{x:0,z:0,r:12}],place=(d0,d1,r)=>{for(let k=0;k<200;k++){const a=rnd(G)*TAU,d=d0+rnd(G)*(d1-d0),x=cos(a)*d,z=sin(a)*d;if(pts.every(p=>hyp(p.x-x,p.z-z)>p.r+r)){pts.push({x,z,r});return{x,z}}}return null};
  const L=(k,o,n,a,b,r)=>{for(let i=0;i<n;i++){const p=place(a,b,r);p&&G.lieux.push({k,...p,...o,pris:false,pr:0})}};
  L('repaire',{},1,52,64,13);L('pierre',{},1,18,24,7);L('pierre',{},5,30,76,9);{const E=[...new Set(G.js.flatMap(j=>j.mains.map(m=>m.el)))];G.lieux.filter(l=>l.k==='pierre').forEach((l,i)=>l.el=i<2?E[i%E.length]:pick(G,E))}L('source',{},4,28,76,8);
  {const q=place(19,27,8)||{x:22,z:0};G.mac={k:MACHINES[G.terre].k,x:q.x,z:q.z,r:1.9,cd:0,t:0,t0:1,p:0,a:0,tic:0,J:null}}
  for(let i=0;i<58;i++){const p=place(10,RAYON-3,2.6);if(p)G.obs.push({...p,r:.7+rnd(G)*.9,k:rnd(G)<.55?'arbre':'roche',a:rnd(G)*TAU})}
  // les mares du marais ralentissent le joueur
  if(G.terre===2)for(let i=0;i<13;i++){const r=3.6+rnd(G)*3,p=place(12,RAYON-8,r);p&&G.mares.push({x:p.x,z:p.z,r})}
  // plaques de glace : on y glisse
  if(G.terre===3)for(let i=0;i<15;i++){const r=4.5+rnd(G)*3.5,p=place(11,RAYON-8,r);p&&G.glaces.push({x:p.x,z:p.z,r})}
}

/* ---------- statistiques ---------- */
function calc(G){
  const C=HEROS[G.perso.h],t=G.perso.t,H=G.perso.h,o=k=>G.obj[k]||0,q=k=>G.pas[k]||0,e={},P={};Object.entries(G.eq).forEach(([slot,p])=>{if(p.rar==='legendaire')P[slot]=true;Object.entries(p.st).forEach(([k,v])=>e[k]=(e[k]||0)+v)});const E=k=>e[k]||0;
  G.S={P,chm:H==='ombre'?3:2,dmg:(1+E('dmg'))*(1+t.force*.05),zone:1+o('loupe')*.18+E('zone'),duree:1,cad:1+o('ressort')*.22+E('cad')+(H==='mage'?.35:0),nb:P.coiffe?1:0,fus:1+o('puiss')*.34,echo:o('echo'),reste:0,
    pv:C.pv+t.vie*12+q('coeur')*35+E('pv'),regen:.15+q('coeur')*.35+E('regen'),vit:C.vit*(1+[0,.1,.16][nbEl(G,'vent')]+q('bottes')*.09+E('vit')+t.vit*.025),por:PORTEE,rech:2.3/(1+q('bottes')*.15+[0,.35,.6][nbEl(G,'vent')]),aimant:3.6+t.aim*.8,crit:.05+E('crit')+(H==='ombre'?.08:0),arm:C.arm+E('arm')};
  {const S=G.S,n=x=>G.perso.n.includes(x);if(n('2')){if(H==='rodeur')S.crit+=.1;if(H==='chevalier'){S.pv+=30;S.arm+=1}if(H==='mage')S.cad+=.18;if(H==='ombre'){S.vit*=1.06;S.crit+=.05}if(H==='barbare'){S.pv+=25;S.regen+=.4}}if(G.chs.includes('source'))S.pv+=45;G.hC=C.cd*(n('3')?.72:1)*(G.perso.a==='cor'?.55:1)}
  const S=G.S,k=x=>G.pac.includes(x);if(k('colere')){S.dmg*=1.65;S.chm=0}if(k('verre')){S.dmg*=2;S.pv=Math.round(S.pv/2)}if(k('geant')){S.zone*=1.45;S.por=7.5}if(k('echo')){S.double=1;S.cad*=.6}if(k('comete'))S.chm=1;if(k('sang'))S.regen=-S.pv*.012;if(k('rage'))S.regen*=.5;if(k('ancre'))S.vit*=.84;G.p.pv=Math.min(G.p.pv,S.pv);G.p.charges=Math.min(G.p.charges,S.chm)}
export const aPacte=(G,k)=>G.pac.includes(k),unPacte=(G,k)=>G.js.some(j=>j.pac.includes(k));
// ce que les pactes changent à la force, selon ce que fait le joueur
function elan(G){let m=1;const p=G.p,L=G.pac;if(!L.length)return 1;if(L.includes('rage'))m*=1+1.1*(1-p.pv/G.S.pv);if(L.includes('course'))m*=p.bouge||p.roul>0||G.mon?1.6:.6;if(L.includes('ancre')&&G.fixe>.5)m*=1.6;if(L.includes('lien')&&G.js.length>1)m*=G.js.some(j=>j!==G.J&&!j.p.mort&&hyp(j.p.x-p.x,j.p.z-p.z)<7)?1.6:.8;return m}
// les deux esprits d'un joueur, choisis au départ et gardés jusqu'au bout
export const tous=G=>G.mains;
export const nbEl=(G,el)=>(G.mains[0].el===el?1:0)+(G.mains[1].el===el?1:0);
// ce qu'un monstre craint : un sort de deux éléments profite du meilleur des deux
export const effet=(e,els)=>{const c=els.includes(CRAINT[e.k]),r=els.every(k=>k===RESISTE[e.k]);return c?(e.boss?FORCE.bossC:FORCE.craint):r?(e.boss?FORCE.bossR:FORCE.resiste):1};
const forme=(m,f)=>m.f.includes(f),aForme=(G,f)=>G.mains.some(m=>forme(m,f));
export const nbDe=(G,m)=>m.rang+G.S.nb;
export const dmgDe=(G,m)=>ELEMENTS[m.el].dmg*(1+.32*(m.rang-1));

/* ---------- voisinage ---------- */
function grille(G){G.grid.clear();for(const e of G.en){if(e.mort)continue;const k=(Math.floor(e.x/CASE)+500)*1000+Math.floor(e.z/CASE)+500;let c=G.grid.get(k);c?c.push(e):G.grid.set(k,[e])}}
function pres(G,x,z,r,f){const m=r+1.7,x0=Math.floor((x-m)/CASE),x1=Math.floor((x+m)/CASE),z0=Math.floor((z-m)/CASE),z1=Math.floor((z+m)/CASE);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const c=G.grid.get((i+500)*1000+j+500);if(c)for(const e of c){if(e.mort)continue;const d=hyp(e.x-x,e.z-z);if(d<r+e.r)f(e,d)}}}
function proche(G,x,z,r,sauf){let b=null,bd=1e9;pres(G,x,z,r,(e,d)=>{if(d<bd&&!(sauf&&sauf.has(e.id))){bd=d;b=e}});return b}
function amas(G,r,rz){ // point le plus dense à portée, sur un échantillon
  const L=[];pres(G,G.p.x,G.p.z,r,e=>L.push(e));if(!L.length)return null;let b=null,bn=-1;for(let k=0;k<9;k++){const e=pick(G,L);let n=rnd(G);pres(G,e.x,e.z,rz,f=>n+=f.elite||f.boss?4:1);if(n>bn){bn=n;b=e}}return b}

/* ---------- coups et essences ---------- */
function touche(G,e,d,s,o={}){
  if(e.mort)return;
  // un boss qu'on tire du sommeil se dresse d'abord : rien ne le blesse pendant ce temps
  if(e.dort)reveille(G,e);if(e.eveil>G.t||e.vo)return;
  const S=G.S,p=G.p;let m=S.dmg*elan(G);if(e.marq>G.t)m*=1.5;if(G.perso.h==='barbare')m*=1+Math.min(.35,G.encercle*.014);if(s&&s.fus&&e.elite)m*=2;let ef=1;if(s&&s.els){ef=effet(e,s.els);m*=ef;if(s.els.includes('foudre')&&(e.elite||e.boss||e.or||e.belier))m*=[1.15,1.4,1.65][nbEl(G,'foudre')]}
  const crit=rnd(G)<S.crit;if(crit)m*=2;d=d*m*(.92+rnd(G)*.16);
  // face à un boss, les pouvoirs ne dépassent jamais une part de sa vie toutes les 2,5 secondes
  if(e.boss&&s&&(s.fus||s.id==='bulle'||s.id==='bombe'||s.id==='heros'||s.id==='monture')){if(!(e.fwT>G.t)){e.fwT=G.t+2.5;e.fw=0}d=Math.min(d*.8,Math.max(0,e.pvm*.11*FOULE.boss[G.js.length]-e.fw));e.fw+=d;if(d<=0)return}
  if(e.boucl)d*=.08;
  // un mini-boss, ou un boss sous la moitié de sa vie, a le temps de montrer ce qu'il sait faire
  if(e.mini||e.ph2){if(!(e.toT>G.t)){e.toT=G.t+1;e.to=0}d=Math.min(d,Math.max(0,e.pvm*(e.mini?.075:.055)*(e.marq>G.t?1.5:1)*FOULE.boss[G.js.length]-e.to));e.to+=d;if(d<=0)return}
  if(e.boss&&!e.ph2&&e.pv-d<=e.pvm*.5){e.pv=Math.max(e.pv-d,e.pvm*.46);ev(G,'coup',e,d,crit,1,s&&s.id,0);phase2(G,e);return}
  // un joueur avalé : chaque coup des autres l'aide à sortir
  if(e.boss&&G.js.length>1)for(const j of G.js)if(j.p.aval&&j!==G.J)j.p.aval.q+=d/(e.pvm*.045);
  e.pv-=d;e.hit=.13;if(s){G.degats[s.id]=(G.degats[s.id]||0)+d}
  ev(G,'coup',e,d,crit,o.muet?1:0,s&&s.id,ef>1?1:ef<1?-1:0);
  if(o.pousse&&!e.boss){const k=o.pousse*(e.elite||e.belier?.2:ENNEMIS[e.k].lourd?.35:1)/Math.max(.6,e.r*1.6),l=hyp(o.dx,o.dz)||1;e.kx+=o.dx/l*k;e.kz+=o.dz/l*k}
  if(s&&s.els&&!o.sec){if(s.main!=null&&e.pv>0)combo(G,e,d,s);statut(G,e,d,s)}
  // une fusion coupe l'attaque en préparation du gardien
  if(e.boss&&s&&s.fus&&e.act&&!(e.stT>G.t)){e.act=null;e.repos=1.1;e.stT=G.t+5;ev(G,'stop',e.x,e.z)}
  if(e.pv<=0)tue(G,e,s)}
function reveille(G,e){e.dort=false;e.eveil=G.t+1.5;e.repos=1.5;ev(G,'reveil',e.x,e.z)}
// sous la moitié de sa vie, un boss change de jeu
function phase2(G,e){e.ph2=1;e.act=null;e.suite=0;e.eveil=G.t+1.7;e.repos=1.9;e.att=.2;e.kx=e.kz=0;ev(G,'phase',e);
  explose(G,e.x,e.z,9,1,null,{pousse:16});for(const j of vivants(G))if(hyp(j.p.x-e.x,j.p.z-e.z)<6)j.p.inv=Math.max(j.p.inv,.6);
  if(e.k==='reine')for(let i=0,a0=rnd(G)*TAU;i<3;i++){let x=e.x+cos(a0+i*TAU/3)*9.5,z=e.z+sin(a0+i*TAU/3)*9.5;const l=hyp(x,z);if(l>RAYON-4){x*=(RAYON-4)/l;z*=(RAYON-4)/l}const n=nait(G,'nid',x,z);n.x0=x;n.z0=z;n.sp=1+i*.5;n.vie=30}
  if(e.k==='crapaud')e.avT=0}
function gele(G,e,t){if(e.mort||e.mini)return;e.gel=Math.max(e.gel,(e.boss?t*.3:e.elite?t*.5:t)*G.S.duree);ev(G,'gel',e.x,e.z,e.r)}
function statut(G,e,d,s){if(e.mort)return;const D=G.S.duree;
  if(s.els.includes('feu')){e.feu=3*D;e.feuD=Math.max(e.feuD||0,d*(s.fus?.12:.34));e.feuS=s;e.feuJ=G.J}
  if(s.els.includes('givre')){e.froid=2.4*D;e.fr=(e.fr||0)+1;if(e.fr>=(e.boss?45:e.elite?16:5)&&e.pv>0){e.fr=0;gele(G,e,1.4)}}}
// le petit sort d'un esprit rencontre ce qu'un autre a laissé : feu, givre ou charge électrique
const COMBO={id:'combo',els:null};
function combo(G,e,d,s){const k=s.id,feu=e.feu>0,fr=e.froid>0||e.gel>0,ch=e.choc>G.t;let c=null;
  if(k==='feu'&&fr||k==='givre'&&feu)c='feu+givre';else if(k==='foudre'&&feu)c='feu+foudre';else if(k==='foudre'&&fr)c='foudre+givre';else if(k==='vent'&&feu)c='feu+vent';else if(k==='vent'&&fr)c='givre+vent';else if(k==='vent'&&ch)c='foudre+vent';
  if(k==='foudre')e.choc=G.t+2.5;if(!c||e.cbT>G.t||G.cbT>G.t)return;e.cbT=G.t+1.6;G.cbT=G.t+.16;G.combos++;
  const x=e.x,z=e.z,b=Math.min(d,60+G.niv*6)/G.S.dmg,r=2.7*G.S.zone;ev(G,'combo',c,x,z,r);
  if(c==='feu+givre'){e.gel=e.froid=e.feu=0;explose(G,x,z,r,b*1.5,COMBO,{pousse:5,muet:1})}
  if(c==='feu+foudre'){e.feu=0;explose(G,x,z,r,b*1.6,COMBO,{pousse:6,muet:1})}
  if(c==='foudre+givre'){let c0=e;const v=new Set([e.id]);for(let i=0;i<5;i++){let n=null,bd=1e9;pres(G,c0.x,c0.z,5.5,(f,q)=>{if(!v.has(f.id)&&(f.froid>0||f.gel>0||i<2)&&q<bd){bd=q;n=f}});if(!n)break;v.add(n.id);ev(G,'eclair',c0.x,c0.z,n.x,n.z);touche(G,n,b*1.35,COMBO,{muet:1});c0=n}}
  if(c==='feu+vent'){const D=e.feuD||d*.34,S=e.feuS||s,J=e.feuJ||G.J;pres(G,x,z,r*1.25,f=>{if(!(f.feu>0)){f.feuJ=J;f.feuS=S}f.feu=3;f.feuD=Math.max(f.feuD||0,D);touche(G,f,b*.7,COMBO,{muet:1})})}
  if(c==='givre+vent'){const a0=rnd(G)*TAU;e.froid=0;for(let i=0;i<6;i++)G.pr.push({J:G.J,k:'fleche',x,z,vx:cos(a0+i/6*TAU)*16,vz:sin(a0+i/6*TAU)*16,a:a0+i/6*TAU,t:.36,r:.45*G.S.zone,d:b*1.1,s:COMBO,perce:2,c:ELEMENTS.givre.c,pousse:1.5,exp:0,vus:new Set([e.id])});pres(G,x,z,r,f=>{f.froid=Math.max(f.froid,2)})}
  if(c==='foudre+vent'){e.choc=0;pres(G,x,z,r*1.6,(f,q)=>{if(f.boss||q<.7)return;const t=Math.min(q-.5,f.elite?.6:2.4);f.x+=(x-f.x)/q*t;f.z+=(z-f.z)/q*t;f.kx=f.kz=0});G.q.push({J:G.J,t:.12,f:()=>explose(G,x,z,r*.8,b*1.35,COMBO,{muet:1})})}}
function tue(G,e,s){
  if(e.mort)return;e.mort=true;G.tues++;ev(G,'mort',e);const g=(e.elite?.5:.05)*(s&&s.els&&s.els.includes(CRAINT[e.k])?1.5:1);if(e.feu>0&&nbEl(G,'feu')){let n=nbEl(G,'feu')>1?5:3;const D=e.feuD,S=e.feuS;pres(G,e.x,e.z,2.6,f=>{if(n>0&&f!==e&&!(f.feu>0)){n--;f.feu=2.6;f.feuD=Math.max(f.feuD||0,D);f.feuS=S;f.feuJ=G.J}})}if(s&&s.main!=null)G.mains[s.main].bank+=g;else if(s&&(s.id==='bulle'||s.id==='bombe'))G.mains.forEach(m=>m.bank+=g*.5);
  if(G.pac.length&&!G.p.mort){if(aPacte(G,'sang')&&!(G.p.sgT>G.t)){G.p.sgT=G.t+.12;G.p.pv=Math.min(G.S.pv,G.p.pv+G.S.pv*(e.elite?.06:.005))}
    if(aPacte(G,'poudre')&&G.dg.length<16&&(e.elite||rnd(G)<.1))G.dg.push({x:e.x,z:e.z,r:e.elite?4:2.9,t:.8,t0:.8,k:'poudre',J:G.J})}
  if(e.gel>0&&aForme(G,'bris')){const x=e.x,z=e.z;ev(G,'cassure',x,z,3.2);pres(G,x,z,3.2,f=>f!==e&&gele(G,f,1.5))}
  if(s&&s.id==='foudre'&&s.main!=null&&forme(G.mains[s.main],'surt')){const x=e.x,z=e.z,d=dmgDe(G,G.mains[s.main])*1.3;G.q.push({J:G.J,t:.07,f:()=>{ev(G,'petitboum',x,z,2.1,ELEMENTS.foudre.c);explose(G,x,z,2.1*G.S.zone,d,SURT,{pousse:4,muet:1})}})}
  if(e.gel>0){ev(G,'eclats',e.x,e.z);pres(G,e.x,e.z,1.8,f=>touche(G,f,e.pvm*.18+4,e.feuS||s,{sec:1,muet:1}))}
  if(e.bombe){const x=e.x,z=e.z;G.q.push({J:G.J,t:.09,f:()=>{ev(G,'comete',x,z,3.4,'#ffd34a');explose(G,x,z,3.4,60+G.niv*13,BOMBE,{pousse:9})}})}
  if(e.boss){ev(G,'bossmort',e);G.boss=null;if(e.final){G.fin='victoire';G.finT=2.6}else{const L=G.lieux.find(l=>l.k==='repaire');L.pris=true;G.js.forEach(j=>{j.coffres.push('boss');j.pacA++})}}
  else if(e.mini){ev(G,'minimort',e);G.mini=null;G.js.forEach(j=>{j.coffres.push('boss');j.p.mort||(j.p.pv=Math.min(j.S.pv,j.p.pv+j.S.pv*.3))});G.cl=Math.min(1,G.cl+.3);for(let i=0;i<14;i++){const a=i/14*TAU;gemme(G,e.x+cos(a)*2.4,e.z+sin(a)*2.4,2+G.t/80)}}
  else if(e.elite){G.js.forEach(j=>j.coffres.push('veuve'))}
  if(e.or){G.or++;ev(G,'dore',e.x,e.z);for(let i=0;i<8;i++){const a=i/8*TAU;gemme(G,e.x+cos(a)*1.6,e.z+sin(a)*1.6,2+G.t/120)}}
  const D=ENNEMIS[e.k];
  if(D.spore&&G.dg.length<18&&!e.ru)G.dg.push({x:e.x,z:e.z,r:D.spore,t:.85,t0:.85,k:'spore'});
  if(D.fend&&G.en.length<330)for(const q of[-1,1]){const f=nait(G,D.fend,e.x+q*.5,e.z);f.kx=q*3;f.kz=rnd(G)*2-1;if(e.mau)f.mau=1}
  if(e.fuit){for(let i=0;i<16;i++){const a=i/16*TAU;gemme(G,e.x+cos(a)*2.2,e.z+sin(a)*2.2,2+G.t/110)}finEvt(G,1)}
  gemme(G,e.x,e.z,e.xp*(G.evt&&G.evt.k==='eclipse'?2:1))}
function gemme(G,x,z,v){if(G.gem.length>260){const g=G.gem[Math.floor(rnd(G)*G.gem.length)];g.v+=v;return}G.gem.push({x,z,v,vole:0})}
const BULLE={id:'bulle',els:null},SURT={id:'foudre',els:null},ROUL={id:'roulade',els:null},BOMBE={id:'bombe',els:null};
function explose(G,x,z,r,d,s,o={}){pres(G,x,z,r,e=>touche(G,e,d,s,{...o,dx:e.x-x,dz:e.z-z}))}

/* ---------- petits sorts, un par main ---------- */
// l'elfe frappe tout autour de lui, sans que le joueur vise
function petit(G,m){const o=G.elfes[m.i],E=ELEMENTS[m.el],n=nbDe(G,m),d=dmgDe(G,m),s=m.s,z=G.S.zone,c0=proche(G,o.x,o.z,8.5);if(!c0)return false;if(!m.ec&&G.mains[0].el===G.mains[1].el&&rnd(G)<.22){m.ec=1;G.q.push({J:G.J,t:.18,f:()=>{if(G.mains[m.i]===m){ev(G,'combo',m.el+'+'+m.el,G.elfes[m.i].x,G.elfes[m.i].z,2);petit(G,m)}m.ec=0}})}
  if(m.el==='feu'){const v=new Set();for(let i=0;i<n+1;i++){const e=proche(G,o.x,o.z,9,v);if(!e&&i)break;v.add(e.id);G.q.push({J:G.J,t:i*.05,f:()=>tir(G,o,'boule',atan2(e.z-o.z,e.x-o.x),18,.6,.45,d,s,1,E.c,3,1.6*z,m)})}
    if(forme(m,'phen')&&++m.n%3===0){const e=amas(G,12,3)||c0;tir(G,o,'phenix',atan2(e.z-o.z,e.x-o.x),15,1.15,1.7*z,d*2.6,s,99,E.c,4)}}
  if(m.el==='givre'){const k=6+2*n,a=rnd(G)*TAU;for(let i=0;i<k;i++)tir(G,o,'fleche',a+i/k*TAU,17,.42,.42*z,d,s,2,E.c,1.5);
    if(forme(m,'lanc')){const v=new Set();for(let i=0;i<1+(n>>1);i++){const e=proche(G,o.x,o.z,13,v);if(!e)break;v.add(e.id);tir(G,o,'lance',atan2(e.z-o.z,e.x-o.x),25,.62,.85*z,d*2.4,s,14,E.c,3)}}
    if(forme(m,'banq')&&++m.n%3===0&&G.zo.length<36){const e=amas(G,8,3)||c0;ev(G,'pic',e.x,e.z,1.6);G.zo.push({J:G.J,x:e.x,z:e.z,r:2.9*z,t:3.4,tic:0,d:d*.75,s,k:'sillage',c:E.c})}}
  if(m.el==='foudre'){const v=new Set();const ra=forme(m,'ramu');for(let i=0;i<(1+(n>>1))*(ra?2:1);i++){let c=o,e=proche(G,o.x,o.z,8,v);for(let k=0;k<3+n&&e;k++){v.add(e.id);ev(G,'eclair',c.x,c.z,e.x,e.z);const f=e;touche(G,e,d*(k?.8:1),s,{muet:k?1:0});c=f;e=proche(G,c.x,c.z,4.4*z,v)}}
    if(forme(m,'orag')){const L=[];pres(G,o.x,o.z,9,e=>L.push(e));for(let i=0;i<1+(n>>1)&&L.length;i++){const e=pick(G,L),x=e.x,z1=e.z;G.q.push({J:G.J,t:.12+i*.11,f:()=>{ev(G,'tombefoudre',x,z1,1.7*z);explose(G,x,z1,1.7*z,d*1.5,s,{muet:1})}})}}}
  if(m.el==='vent'){m.rot=(m.rot||0)+.7;const k=2+n;for(let i=0;i<k;i++)tir(G,o,'lame',m.rot+i/k*TAU,15,.5,.95*z,d,s,99,E.c,forme(m,'siph')?1.5:4,0,m);
    if(forme(m,'siph')){aspire(G,o.x,o.z,6.5*z,1.5);ev(G,'siphon',o.x,o.z,6.5*z)}
    if(forme(m,'faux')&&++m.n%2===0){const r=4.6*z;ev(G,'faux',o.x,o.z,r);explose(G,o.x,o.z,r,d*1.6,s,{pousse:5})}
    if(forme(m,'trmb')&&++m.n2%4===0){const e=amas(G,10,3)||c0,a=atan2(e.z-o.z,e.x-o.x);G.fx.push({J:G.J,k:'tornade',mini:1,x:o.x,z:o.z,vx:cos(a)*6.5,vz:sin(a)*6.5,t:2.2,t0:2.2,r:1.6*z,d:d*.75,tic:0,s,c:E.c})}}
  ev(G,'son',m.el==='vent'?'sw':'arc');return true}
function tir(G,o,k,a,v,life,r,d,s,perce,c,pousse=0,exp=0,m=null){G.pr.push({J:G.J,k,x:o.x,z:o.z,vx:cos(a)*v,vz:sin(a)*v,a,t:life,r,d,s,perce,c,pousse,exp,vus:new Set(),frag:!!m&&forme(m,'frag'),bras:!!m&&forme(m,'bras'),ret:m&&forme(m,'reto')?G.elfes[m.i]:null})}
/* ---------- les elfes volent vers la souris ---------- */
export const PORTEE=13;
export const centre=G=>({x:(G.elfes[0].x+G.elfes[1].x)/2,z:(G.elfes[0].z+G.elfes[1].z)/2});
function volent(G,dt){const p=G.p,S=G.S;let t=G.vise;if(!t){const e=G.boss&&!G.boss.dort&&hyp(G.boss.x-p.x,G.boss.z-p.z)<9?G.boss:amas(G,8,3);t=e||p}
  let dx=t.x-p.x,dz=t.z-p.z,d=hyp(dx,dz);if(d>S.por){dx*=S.por/d;dz*=S.por/d;d=S.por}
  G.epaule=d<1.7;G.furie=Math.max(0,G.furie-dt);
  if(aForme(G,'gard')){G.gaT-=dt;if(G.gaT<=0){G.gaT=3.4;const m=G.mains.find(m=>forme(m,'gard')),r=4.6*S.zone;ev(G,'garde',p.x,p.z,r);pres(G,p.x,p.z,r,e=>{gele(G,e,1.3);touche(G,e,dmgDe(G,m)*1.5,m.s,{muet:1,pousse:2,dx:e.x-p.x,dz:e.z-p.z})})}}
  G.elfes.forEach((o,i)=>{const a=G.t*2.6+i*Math.PI,tx=G.epaule?p.x-p.fz*o.k*-.6:p.x+dx+cos(a)*1.15,tz=G.epaule?p.z+p.fx*o.k*-.6:p.z+dz+sin(a)*1.15,ex=tx-o.x,ez=tz-o.z,l=hyp(ex,ez),v=Math.min(l*11,26*S.vit/6.6),k=Math.min(1,dt*14);
    if(G.colo||G.mon&&G.mon.i===i){const C=G.colo||p,q=G.colo?1.3:0;o.x=C.x+(i?q:-q);o.z=C.z;o.vx=o.vz=o.sp=0}else{
    o.vx+=((l?ex/l*v:0)-o.vx)*k;o.vz+=((l?ez/l*v:0)-o.vz)*k;o.x+=o.vx*dt;o.z+=o.vz*dt;o.sp=hyp(o.vx,o.vz)}
    // lancé à pleine vitesse, un elfe tranche ce qu'il traverse
    const m=G.mains[i];if(o.sp>9)pres(G,o.x,o.z,1.15*S.zone,e=>{const c='c'+(G.J.i*2+i);if(e[c]>G.t)return;e[c]=G.t+.4;touche(G,e,(6+G.niv*.8)*(1+.12*(m.rang-1)),m.s,{pousse:4,dx:o.vx,dz:o.vz})});
    if(forme(m,'cour')){m.ct=(m.ct||0)-dt;if(m.ct<=0){m.ct=.34;pres(G,o.x,o.z,2.5*S.zone,e=>touche(G,e,dmgDe(G,m)*.75,m.s,{muet:1}))}}
    if(forme(m,'fil')&&!G.epaule){m.ft=(m.ft||0)-dt;if(m.ft<=0){m.ft=.24;const x=o.x-p.x,z=o.z-p.z,l=hyp(x,z)||1,ux=x/l,uz=z/l;ev(G,'fil',p.x,p.z,o.x,o.z);pres(G,p.x+x/2,p.z+z/2,l/2+.5,e=>{const X=e.x-p.x,Z=e.z-p.z,a=X*ux+Z*uz;if(a>-.4&&a<l+.4&&Math.abs(-X*uz+Z*ux)<.7*S.zone+e.r)touche(G,e,dmgDe(G,m)*.62,m.s,{muet:1})})}}
    for(const g of G.gem)if(!g.vole&&hyp(g.x-o.x,g.z-o.z)<1.5+S.aimant*.2){g.vole=.01;g.J=G.J}
    for(const b of G.bul)if(!b.pris&&hyp(b.x-o.x,b.z-o.z)<1.7){b.pris=true;prendBulle(G,b)}})
}
function bulles(G,dt){auPif(G);const p=G.p,S=G.S;
  G.bulT-=dt;if(G.bulT<=0){G.bulT=(6.5+rnd(G)*4)/(1+.4*(G.js.length-1))/(1+.4*(G.obj.bulles||0))/(G.chs.includes('bulles')?2:1);if(G.bul.length<3+(G.obj.bulles||0)){let q=Object.values(BULLES).reduce((a,b)=>a+b.p,0)*rnd(G),k='boum';for(const n in BULLES){q-=BULLES[n].p;if(q<=0){k=n;break}}if(k==='soin'&&p.pv>S.pv*.8)k='boum';const a=rnd(G)*TAU,l=6+rnd(G)*4.5,x=p.x+cos(a)*l,z=p.z+sin(a)*l*.8;if(hyp(x,z)<RAYON-3){G.bul.push({k,x,z,t:10,t0:10});ev(G,'bulle',x,z,BULLES[k].c)}}}
  for(const b of G.bul)b.t-=dt;G.bul=G.bul.filter(b=>!b.pris&&b.t>0)}
function prendBulle(G,b){const S=G.S,x=b.x,z=b.z,c=BULLES[b.k].c;G.bulles=(G.bulles||0)+1;ev(G,'prise',b.k,x,z,c);for(const m of G.mains)m.bank+=.04;
  if(b.k==='gel')pres(G,x,z,14,e=>gele(G,e,2.8));
  if(b.k==='boum'){ev(G,'comete',x,z,6*S.zone,c);explose(G,x,z,6*S.zone,(40+G.niv*11)*S.fus,BULLE,{pousse:9})}
  if(b.k==='furie')G.furie=6;if(b.k==='aimant')for(const g of G.gem)if(!g.vole){g.vole=.01;g.J=G.J}
  if(b.k==='soin'){const q=S.pv*.25;G.p.pv=Math.min(S.pv,G.p.pv+q);ev(G,'soin',q)}}

/* ---------- fusions : les deux mains jointes ---------- */
// seules les fusions ferment les failles et brisent les pierres. vus : déjà touchées par cette fusion
function brise(G,x,z,r,pu,vus){for(const f of G.failles){if(f.pv<=0||vus.has(f)||hyp(f.x-x,f.z-z)>r+f.r)continue;vus.add(f);f.pv-=pu;ev(G,'faillet',f);if(f.pv<=0)ferme(G,f)}
  for(const L of G.lieux)if(L.k==='pierre'&&!L.pris&&!vus.has(L)&&hyp(L.x-x,L.z-z)<r+1.4){vus.add(L);L.pris=true;ev(G,'pierre',L);donne(G,L.el)}}
const donne=(G,el)=>{for(const j of G.js)if(j.mains.some(m=>m.el===el))j.pierres.push(el)};
function ferme(G,f){G.fermees++;ev(G,'fermee',f);for(const j of G.js)for(const m of j.mains)m.ch=Math.min(2,m.ch+.45);const n=12+Math.floor(G.t/26);for(let i=0;i<n;i++){const a=rnd(G)*TAU,q=1+rnd(G)*3;gemme(G,f.x+cos(a)*q,f.z+sin(a)*q,1+Math.floor(G.t/200))}if(G.fermees%3===0)G.js.forEach(j=>j.coffres.push('veuve'))}
// point visé, ramené à portée ; sans souris, on vise la faille proche, sinon le groupe le plus dense
// l'affichage aussi la consulte : elle rend le tirage au sort comme elle l'a trouvé, sinon les deux écrans divergeraient
export function visee(G,vx,vz){const r=G.rng,v=viser(G,vx,vz);G.rng=r;return v}
function viser(G,vx,vz){const p=G.p;if(vx==null){const f=G.failles.find(f=>f.pv>0&&hyp(f.x-p.x,f.z-p.z)<14),l=!f&&G.lieux.find(l=>l.k==='pierre'&&!l.pris&&hyp(l.x-p.x,l.z-p.z)<9),e=f||l||(G.boss&&!G.boss.dort&&hyp(G.boss.x-p.x,G.boss.z-p.z)<14?G.boss:amas(G,13,4));vx=e?e.x:p.x+p.fx*7;vz=e?e.z:p.z+p.fz*7}
  const dx=vx-p.x,dz=vz-p.z,d=hyp(dx,dz)||1,k=Math.min(1,15/d);return{x:p.x+dx*k,z:p.z+dz*k,a:atan2(dz,dx)}}
export const rayonF=(G,k,q)=>FUSIONS[k].r*G.S.zone*(.85+.15*q)*(G.pf==='gean'?1.5:1);
function fusionne(G,V,q,force=1,echo=0){
  const p=G.p,k=cleF(G),F=FUSIONS[k],r=rayonF(G,k,q),d=(38+G.niv*8.6)*(G.pf==='gean'?1.2:1)*G.S.fus*(q*(1+.18*(q-1)))*force,s={id:k,els:k.split('+'),fus:1},vus=new Set(),D=G.S.duree,c=F.c,{x,z,a}=V;
  ev(G,'fusionne',k,x,z,x,z,q,echo);p.inv=Math.max(p.inv,echo?0:.35);
  switch(k){
    case'feu+feu':G.co.push({J:G.J,x,z,t:.8,t0:.8,r,d:d*1.9,s,c,gros:1,br:()=>brise(G,x,z,r,q,vus)});break;
    case'feu+foudre':G.fx.push({J:G.J,k:'plasma',a,x,z,t:2.6*D,t0:2.6*D,l:9*G.S.zone,r,d:d*.42,tic:0,s,c,q,vus});break;
    case'feu+vent':G.fx.push({J:G.J,k:'tornade',x,z,t:4.6*D,t0:4.6*D,r,d:d*.3,tic:0,s,c,q,vus});break;
    case'feu+givre':G.zo.push({J:G.J,x,z,r,t:1.25,tic:0,d:d*.08,s,k:'vapeur',c,fin:()=>{ev(G,'comete',x,z,r,'#ffc68a');explose(G,x,z,r*1.1,d*1.75,s,{pousse:6});brise(G,x,z,r*1.1,q,vus)}});break;
    case'foudre+foudre':{let e=proche(G,x,z,r)||proche(G,p.x,p.z,14),c0=p;const v=new Set(),n=Math.round(26*q);brise(G,x,z,r,q,vus);for(let i=0;i<n&&e;i++){v.add(e.id);const A=c0,B=e;G.q.push({J:G.J,t:i*.028,f:()=>{ev(G,'eclair',A.x,A.z,B.x,B.z);if(!B.mort){touche(G,B,d*1.7,s,{muet:i%3});if(!B.mort&&!B.boss)B.aveugle=1.3}}});c0=e;e=proche(G,c0.x,c0.z,6.5*G.S.zone,v)}for(let i=0;i<4;i++){const a=rnd(G)*TAU,q=rnd(G)*r*.75;G.q.push({J:G.J,t:i*.16,f:()=>{const X=x+cos(a)*q,Z=z+sin(a)*q;ev(G,'tombefoudre',X,Z,2.2);explose(G,X,Z,2.6*G.S.zone,d*.95,s)}})}break}
    case'foudre+givre':pres(G,x,z,r,e=>gele(G,e,2.6));ev(G,'cage',x,z,r);brise(G,x,z,r,q,vus);for(let i=0;i<8;i++)G.q.push({J:G.J,t:.15+i*.26,f:()=>{const L=[];pres(G,x,z,r*1.1,e=>L.push(e));for(let j=0;j<5&&L.length>1;j++){const A=pick(G,L),B=pick(G,L);if(A!==B)ev(G,'eclair',A.x,A.z,B.x,B.z)}for(const e of L)touche(G,e,d*(e.gel>0?.3:.18),s,{muet:1})}});break;
    case'foudre+vent':G.fx.push({J:G.J,k:'cyclone',x,z,t:2.4*D,t0:2.4*D,r,tic:0,s,c,q});brise(G,x,z,r*.75,q,vus);for(let i=0;i<Math.round(15*q);i++)G.q.push({J:G.J,t:.15+i*2.1/(15*q),f:()=>{const L=[];pres(G,x,z,r,e=>L.push(e));const e=L.length?pick(G,L):{x:x+(rnd(G)-.5)*r,z:z+(rnd(G)-.5)*r};ev(G,'tombefoudre',e.x,e.z,1.9*G.S.zone);explose(G,e.x,e.z,1.9*G.S.zone,d*.95,s)}});break;
    case'givre+givre':for(let b=0;b<6;b++)for(let i=b?1:0;i<=6;i++)G.q.push({J:G.J,t:i*.045,f:()=>{const A=a+b*TAU/6,X=x+cos(A)*i*1.3,Z=z+sin(A)*i*1.3;ev(G,'pic',X,Z,r);pres(G,X,Z,r,e=>{if(vus.has(e))return;vus.add(e);touche(G,e,d*1.35,s,{pousse:2,dx:cos(A),dz:sin(A)});gele(G,e,2.4)});brise(G,X,Z,r,q,vus)}});break;
    case'givre+vent':ev(G,'onde',x,z,r,ELEMENTS.givre.c,1);G.on.push({J:G.J,x,z,r:.5,m:r,v:19,d:d*1.05,s,vus:new Set(),pousse:8,gel:1.9,br:o=>brise(G,o.x,o.z,o.r,q,vus)});break;
    case'vent+vent':ev(G,'trou',x,z,r,c);G.zo.push({J:G.J,x,z,r,t:1.25,tic:0,d:0,s,k:'trou',c,fin:()=>{ev(G,'ecrase',x,z,r*.8,c);explose(G,x,z,r,d*1.7,s,{pousse:15});brise(G,x,z,r,q,vus)}});break}
  if(G.pf==='sill'&&echo<2){const col=F.c;G.zo.push({J:G.J,x,z,r:Math.min(6,r*.8),t:5,tic:.6,d:d*.16,s,k:s.els.includes('feu')?'braise':'sillage',c:col})}
  if(G.pf==='rafa'&&!echo){const b=rnd(G)*TAU;for(let i=0;i<2;i++){const A=b+i*PI,W={x:x+cos(A)*6.5,z:z+sin(A)*6.5,a:A};G.q.push({J:G.J,t:.22+i*.2,f:()=>fusionne(G,W,q,.5*force,2)})}}
  if(!echo){if(!G.colo&&G.cl<1){G.cl=Math.min(1,G.cl+(G.js.length>1?COLOSSE.duo/G.js.length:COLOSSE.ulti)*Math.min(1.5,q));if(G.cl>=1)ev(G,'coloPret')}if(G.S.double)G.q.push({J:G.J,t:.5,f:()=>fusionne(G,V,q,.9*force,1)});G.fusions++;if(G.S.echo)for(let i=1;i<=G.S.echo;i++)G.q.push({J:G.J,t:.75*i,f:()=>fusionne(G,V,q,.5*force,1)});if(G.S.P.anneau&&rnd(G)<.25)G.q.push({J:G.J,t:.45,f:()=>fusionne(G,V,q,force,1)})}}
// à deux : quand les deux pouvoirs sont prêts et que les elfes se rejoignent, un clic lance les deux, fusionnés
export const LIEN=5;
const pretJ=j=>!j.p.mort&&Math.min(j.mains[0].ch,j.mains[1].ch)>=1,milieu=j=>[(j.elfes[0].x+j.elfes[1].x)/2,(j.elfes[0].z+j.elfes[1].z)/2];
// ceux dont les esprits, prêts eux aussi, touchent les miens ; vide si je suis seul
export function groupe(G){if(G.js.length<2||!pretJ(G.J))return[];const[x,z]=milieu(G.J),L=G.js.filter(j=>{if(j===G.J)return true;if(!pretJ(j))return false;const[a,b]=milieu(j);return hyp(a-x,b-z)<LIEN});return L.length>1?L:[]}
export const lies=G=>groupe(G).length>1;
// l'esprit le plus avancé de chacun donne son élément
export const cleU=L=>{const e=j=>(j.mains[1].rang>j.mains[0].rang?j.mains[1]:j.mains[0]).el;return paire(e(L[0]),e(L[1]))};
function union(G){const moi=G.J,L=groupe(G),V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),k=cleU(L),U=UNIONS[k];let q=0,f=0;G.unions++;
  for(const j of L){G.J=j;q+=pret(G)/2;f+=G.S.fus;for(const m of G.mains)m.ch=G.S.reste;j.veut=0;G.fusions++;G.p.inv=Math.max(G.p.inv,.5);if(!G.colo&&G.cl<1){G.cl=Math.min(1,G.cl+COLOSSE.duo/G.js.length*1.5);if(G.cl>=1)ev(G,'coloPret')}}G.J=moi;
  const els=[...new Set(k.split('+'))],d=(52+G.niv*12)*q*f/L.length*(1+.25*(L.length-2));ev(G,'union',V.x,V.z,9,k,L.flatMap(j=>j.mains.map(m=>m.el)));
  G.un.push({J:moi,k,x:V.x,z:V.z,a:V.a,av:.4,t:U.t,t0:U.t,d,s:{id:'union',els,fus:1},tic:0,n:0,r:0,vus:new Set(),c:U.c})}
function versVise(G,u,v,dt){const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),x=V.x-u.x,z=V.z-u.z,d=hyp(x,z);if(d>.3){const q=Math.min(d,v*dt);u.x+=x/d*q;u.z+=z/d*q}}
function pasUnions(G,dt){const Z=Math.min(1.5,G.js[0].S.zone);for(let i=G.un.length-1;i>=0;i--){const u=G.un[i],k=u.k,s=u.s,d=u.d;G.J=G.js.includes(u.J)?u.J:G.js[0];
  if(u.av>0){u.av-=dt;if(u.av>0)continue;ev(G,'unionb',u.x,u.z,9,k);explose(G,u.x,u.z,8*Z,d*.9,s,{pousse:9});brise(G,u.x,u.z,10,5,new Set());
    if(k==='givre+vent')G.av.push({x:u.x,z:u.z,a:u.a,t:0,p:-17,L:26,w:8.5*Z,v:19,ami:1,J:G.J,d:d*2.1,s,vus:new Set(),jv:[]})}
  const vu=u.t0-u.t;u.t-=dt;u.tic-=dt;const go=u.tic<=0;
  if(k==='feu+feu'){if(go){u.tic=.13;u.n++;const a=rnd(G)*TAU,l=2+rnd(G)*9.5*Z;G.co.push({J:G.J,x:u.x+cos(a)*l,z:u.z+sin(a)*l,t:.62,t0:.62,r:2.8*Z,d:d*.95,s,c:'#ffa21e'});if(u.n%3===0)explose(G,u.x,u.z,4.4*Z,d*.3,s,{muet:1})}}
  if(k==='givre+givre'){const r0=u.r;u.r=Math.min(19*Z,vu*17);if(u.r>r0)pres(G,u.x,u.z,u.r,(e,q)=>{if(u.vus.has(e.id))return;u.vus.add(e.id);touche(G,e,d*.7,s,{muet:1});gele(G,e,2.6)})}
  if(k==='foudre+foudre'&&go){u.tic=.085;const n=u.n++,l=1.5+n*.44*Z;for(let b=0;b<3;b++){const a=u.a+n*.5+b*TAU/3,x=u.x+cos(a)*l,z=u.z+sin(a)*l;ev(G,'tombefoudre',x,z,2.5*Z);explose(G,x,z,2.9*Z,d*.72,s,{muet:1})}}
  if(k==='vent+vent'){versVise(G,u,7.5,dt);aspire(G,u.x,u.z,13*Z,9.5*dt);if(go){u.tic=.2;explose(G,u.x,u.z,7.5*Z,d*.27,s,{muet:1})}}
  if(k==='foudre+vent'){versVise(G,u,6.5,dt);aspire(G,u.x,u.z,11*Z,2.5*dt);if(go){u.tic=.11;const L=[];pres(G,u.x,u.z,9.5*Z,e=>L.push(e));const e=L.length?pick(G,L):{x:u.x+(rnd(G)-.5)*12,z:u.z+(rnd(G)-.5)*12};ev(G,'tombefoudre',e.x,e.z,2.1*Z);explose(G,e.x,e.z,2.5*Z,d*.85,s,{muet:1})}}
  if(k==='feu+givre'&&go&&u.t>.5){u.tic=.36;const L=[];pres(G,u.x,u.z,13,e=>L.push(e));let b={x:u.x+(rnd(G)-.5)*14,z:u.z+(rnd(G)-.5)*14},bn=0;for(let c=0;c<6&&L.length;c++){const e=pick(G,L);let n=0;pres(G,e.x,e.z,4,()=>n++);if(n>bn){bn=n;b={x:e.x,z:e.z}}}const x=b.x,z=b.z;ev(G,'geyserp',x,z,4.2*Z);G.q.push({J:G.J,t:.34,f:()=>{ev(G,'geyser',x,z,4.2*Z);explose(G,x,z,4.2*Z,d*1.3,s,{pousse:8,muet:1});pres(G,x,z,4.2*Z,e=>{if(!e.boss)e.aveugle=Math.max(e.aveugle,1.6)})}})}
  if(k==='feu+foudre'){versVise(G,u,5,dt);u.a+=2.5*dt;if(go){u.tic=.1;const l=11*Z;pres(G,u.x,u.z,l,(e,q)=>{const x=e.x-u.x,z=e.z-u.z;for(let b=0;b<3;b++){const a=u.a+b*TAU/3,c=cos(a),y=sin(a),p=x*c+z*y;if(q<2.6||p>0&&Math.abs(-x*y+z*c)<1.15+e.r){touche(G,e,d*.34,s,{muet:1});break}}})}}
  if(k==='feu+vent'){const n=Math.min(2,Math.floor(vu/1.1)),q=(vu-n*1.1)/1.1;if(n!==u.n||!u.vx){u.n=n;u.vus=new Set();versVise(G,u,99,1);u.b=u.a+[0,2.2,-2.1][n]+(n?rnd(G)*.4:0);u.vx=cos(u.b);u.vz=sin(u.b);ev(G,'dragon',u.x-u.vx*22,u.z-u.vz*22,u.b)}
    const l=-22+44*q,w=sin(q*TAU)*3.5;u.dx=u.x+u.vx*l-u.vz*w;u.dz=u.z+u.vz*l+u.vx*w;pres(G,u.dx,u.dz,4.2*Z,e=>{if(u.vus.has(e.id))return;u.vus.add(e.id);touche(G,e,d*1.45,s,{pousse:7,dx:u.vx,dz:u.vz})});if(go){u.tic=.12;if(G.zo.length<44)G.zo.push({J:G.J,x:u.dx,z:u.dz,r:2.3*Z,t:2,tic:.2,d:d*.14,s,k:'braise',c:'#ffa21e'})}}
  if(k==='foudre+givre'&&go){u.tic=.2;const L=[];pres(G,u.x,u.z,12*Z,e=>L.push(e));for(let c=0;c<6&&L.length;c++){const e=L.splice(Math.floor(rnd(G)*L.length),1)[0];ev(G,'zap',u.x,u.z,e.x,e.z);e.froid=Math.max(e.froid,1.5);touche(G,e,d*.62,s,{muet:1})}}
  if(u.t<=0){G.un.splice(i,1);const r={'givre+givre':19,'vent+vent':11,'foudre+givre':10,'feu+foudre':8}[k];if(r){ev(G,'unionf',u.x,u.z,r*Z,k);explose(G,u.x,u.z,r*Z,d*(k==='givre+givre'?2.1:1.7),s,{pousse:k==='vent+vent'?18:8});if(k==='foudre+givre')pres(G,u.x,u.z,r*Z,e=>gele(G,e,2))}}}}

/* ---------- avalanches ---------- */
const AVAL={id:'avalanche',els:null};
// t : annonce · p : où en est le front, de -L à L le long de la bande
function pasAval(G,dt){for(let i=G.av.length-1;i>=0;i--){const A=G.av[i];if(A.t>0){A.t-=dt;if(A.t<=0)ev(G,'avalanche',A.x-cos(A.a)*A.L,A.z-sin(A.a)*A.L);continue}
    const c=cos(A.a),s=sin(A.a);A.p+=A.v*dt;G.J=G.js.includes(A.J)?A.J:G.js[0];const fx=A.x+c*(A.p-1.5),fz=A.z+s*(A.p-1.5);
    pres(G,fx,fz,A.w+2,e=>{if(e.dort||e.vo)return;const x=e.x-A.x,z=e.z-A.z,l=x*c+z*s;if(l>A.p+1||l<A.p-4||Math.abs(-x*s+z*c)>A.w)return;if(!A.vus.has(e.id)){A.vus.add(e.id);touche(G,e,A.ami?A.d:(e.boss?0:e.elite?e.pvm*.25:e.pvm*.8+10)/Math.max(1,G.S.dmg),A.s||AVAL,{muet:1});if(A.ami)gele(G,e,1.6)}if(!e.boss&&!e.mort&&!e.mini){e.x+=c*A.v*(e.elite?.3:.75)*dt;e.z+=s*A.v*(e.elite?.3:.75)*dt;e.kx=e.kz=0}});
    if(A.ami)brise(G,fx,fz,A.w*.8,2,A.fv=A.fv||new Set());
    else for(const j of vivants(G)){const x=j.p.x-A.x,z=j.p.z-A.z,l=x*c+z*s;if(l>A.p+.5||l<A.p-2.6||Math.abs(-x*s+z*c)>A.w-.2||A.jv.includes(j.i))continue;A.jv.push(j.i);G.J=j;const pv=G.p.pv;vise1(G,A.atk);if(G.p.pv<pv&&!G.mon){G.p.x+=c*3;G.p.z+=s*3}}
    if(A.p>=A.L)G.av.splice(i,1)}
  if(G.terre===3&&!G.fin){G.avT-=dt;if(G.avT<=0){G.avT=27+rnd(G)*14-Math.min(8,G.t/70);auPif(G);lanceAval(G,G.p.x,G.p.z,2.3)}}}
function lanceAval(G,x,z,t){G.av.push({x,z,a:rnd(G)*TAU,t,t0:t,p:-25,L:25,w:4.6,v:23,atk:24+G.t*.085,vus:new Set(),jv:[]});ev(G,'avalp',x,z)}

/* ---------- chemins : deux portes, l'équipe en passe une ---------- */
function pasChemins(G,dt){const P=G.po;
  if(!P){if(G.poN>=CHEMT.length||G.t<CHEMT[G.poN]||G.phase!=='horde'||G.boss&&!G.boss.dort||G.colo)return;G.poN++;const V=vivants(G);if(!V.length)return;let x=0,z=0;for(const j of V){x+=j.p.x/V.length;z+=j.p.z/V.length}const l=hyp(x,z);if(l>RAYON-20){x*=(RAYON-20)/l;z*=(RAYON-20)/l}
    const L=Object.keys(CHEMINS).filter(k=>!G.chs.includes(k)&&!(k==='geant'&&G.cl>.7)&&!(k==='arene'&&(G.mini||G.miN>=MINIS.L.length))&&!(k==='esprits'&&G.js.some(j=>j.mains.every(m=>m.rang>=RANGMAX)))&&!(k==='os'&&G.js.every(j=>j.pac.length>=PACTESMAX))),A=[];
    for(const s of[-1,1]){const k=L.splice(Math.floor(rnd(G)*L.length),1)[0];let X=x+s*8,Z=z-4;for(let q=0;q<14;q++){const y=z-4+(q%2?1:-1)*Math.ceil(q/2)*1.7;if(G.obs.every(o=>hyp(o.x-X,o.z-y)>o.r+2.4)&&hyp(G.mac.x-X,G.mac.z-y)>5){Z=y;break}}A.push({k,x:X,z:Z,p:0})}
    G.po={t:CHEMD,t0:CHEMD,A};G.evtT=Math.max(G.evtT,22);G.asT=Math.max(G.asT,6);ev(G,'portes',A[0].k,A[1].k);return}
  P.t-=dt;const V=vivants(G);let g=null;for(const a of P.A){const n=V.filter(j=>!j.p.aval&&hyp(j.p.x-a.x,j.p.z-a.z)<2.7).length;a.n=n;a.p=Math.max(0,a.p+(n?dt*(n/V.length)/1.15:-dt*.7));if(a.p>=1)g=a}
  if(g){G.po=null;passe(G,g.k,g.x,g.z)}else if(P.t<=0){G.po=null;ev(G,'portesfin')}}
function passe(G,k,x,z){G.chs.push(k);ev(G,'chemin',k,x,z);const tousJ=f=>{for(const j of G.js){G.J=j;f(j)}G.J=G.js[0]};
  if(k==='marchand')tousJ(j=>j.coffres.push('boss'));if(k==='os')tousJ(j=>j.pacA++);if(k==='source')tousJ(j=>{calc(G);if(!j.p.mort)j.p.pv=j.S.pv});
  if(k==='esprits')tousJ(j=>{for(const m of j.mains)if(m.rang<RANGMAX)m.rang++});if(k==='geant'){G.cl=1;tousJ(j=>{for(const m of j.mains)m.ch=Math.max(1,m.ch)});ev(G,'coloPret')}
  if(k==='arene'){tousJ(j=>j.coffres.push('boss'));G.miT=0;G.miF=1}}

/* ---------- l'arme du héros ---------- */
const ARM={id:'arme',els:null};
function pasArme(G,dt){const p=G.p,A=G.ar,d=12+G.niv*4.2;A.t-=dt;if(G.mon||p.aval)return;const a=G.perso.a;
  if(a==='miroir'){if(A.t<=0){let n=0;pres(G,p.x,p.z,1.25,()=>n++);if(n){A.t=1.25;ev(G,'miroir',p.x,p.z);explose(G,p.x,p.z,2.6,d*.9,ARM,{pousse:11,muet:1})}}}
  if(a==='braise'&&p.bouge&&A.t<=0&&G.zo.length<44){A.t=.2;G.zo.push({J:G.J,x:p.x,z:p.z,r:1.25,t:2.6,tic:.05,d:d*.42,s:ARM,k:'braise',c:'#ffa21e'})}
  if(a==='faux'&&A.t<=0&&proche(G,p.x,p.z,2.9)){A.t=1.35;A.a=G.t;ev(G,'fauche',p.x,p.z,3.7*Math.min(1.5,G.S.zone));explose(G,p.x,p.z,3.7*Math.min(1.5,G.S.zone),d*1.15,ARM,{pousse:5,muet:1})}
  if(a==='boulet'){if(!A.ok||hyp(A.x-p.x,A.z-p.z)>9){A.ok=1;A.x=p.x-p.fx*2;A.z=p.z-p.fz*2;A.vx=A.vz=0}const x=p.x-A.x,z=p.z-A.z,l=hyp(x,z)||.01,L=2.9;if(l>L){const k=(l-L)*95*dt;A.vx+=x/l*k;A.vz+=z/l*k}const f=Math.max(0,1-dt*1.5);A.vx*=f;A.vz*=f;const v=hyp(A.vx,A.vz);if(v>24){A.vx*=24/v;A.vz*=24/v}A.x+=A.vx*dt;A.z+=A.vz*dt;
    if(v>2.5)pres(G,A.x,A.z,1.25,e=>{const c='b'+G.J.i;if(e[c]>G.t)return;e[c]=G.t+.4;touche(G,e,d*(.5+v/11),ARM,{pousse:4+v*.5,dx:A.vx,dz:A.vz,muet:1})})}}
// un tir qui frappe le bouclier repart vers le monstre le plus proche
function renvoie(G,q){const A=G.ar;if(G.perso.a!=='miroir'||A.r>G.t)return false;A.r=G.t+.3;const e=proche(G,q.x,q.z,14),a=e?atan2(e.z-q.z,e.x-q.x):atan2(-q.vz,-q.vx);ev(G,'miroir',G.p.x,G.p.z);tir(G,q,'lance',a,24,.7,.75,40+G.niv*13,ARM,8,'#8fc8ff',4);return true}
// un clic un peu trop tôt n'est pas perdu : il attend une demi-seconde
function joint(G){const q=pret(G);if(G.p.mort)return;if(G.colo){bondColo(G);return}if(q<1){if(!(G.veut>0)){G.veut=.5;ev(G,'pasprete')}return}G.veut=0;if(lies(G)){union(G);return}const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z);for(const m of G.mains)m.ch=G.S.reste;fusionne(G,V,q)}
/* ---------- le Colosse : tous les esprits en un seul géant ---------- */
// il marche vers la souris (à deux, entre les deux souris) et frappe seul ; un clic le fait bondir
function invoque(G){const L=G.js.filter(j=>!j.p.mort),els=L.length>1?[...L.map(j=>j.mains[0].el),...L.map(j=>j.mains[1].el)].slice(0,4):tous(G).map(m=>m.el),V=cibleColo(G,8);for(const j of G.js){for(const m of j.mains){m.ch=0;m.bank=0}j.veut=0;j.p.inv=Math.max(j.p.inv,.6)}
  const B=gabarit(G);G.cl=0;G.coloN++;G.colo={g:B.g,f:B.f,x:V.x,z:V.z,a:PI/2,t:COLOSSE.t,t0:COLOSSE.t,els,n:0,cd:1.5,bo:1.6,saut:{x0:V.x,z0:V.z,x:V.x,z:V.z,t:1.1,t0:1.1,ne:1},ph:0,bras:0,uni:0};ev(G,'colosse',V.x,V.z,els);}
const forceColo=G=>(80+G.niv*21)*G.js.reduce((a,j)=>a+j.S.fus,0)/G.js.length*(G.colo?G.colo.f:1);
// g : sa taille, f : sa force. Il garde tout ce que les esprits ont gagné : rangs, évolutions, zone, échos
export function gabarit(G){let r=0,z=0,f=0,e=0;const n=G.js.length;for(const j of G.js){for(const m of j.mains){r+=(m.rang-1)/(RANGMAX-1)/2/n;f+=m.f.length/2/n}z+=j.S.zone/n;e+=j.S.echo/n}return{g:Math.min(2.2,1+.7*r+.28*(z-1)+.06*f),f:(1+.5*r)*(1+.08*f)*(1+.1*e)}}
const large=C=>1+(C.g-1)*.45;
function frapColo(G,x,z,r,k){const C=G.colo,el=C.els[C.n++%C.els.length],s={id:'colosse',els:[el],fus:1},d=forceColo(G)*k;ev(G,'coloFrappe',x,z,r,el);explose(G,x,z,r,d*(el==='foudre'?.8:1),s,{pousse:el==='vent'?15:7});brise(G,x,z,r,1,new Set());
  if(el==='feu'&&G.zo.length<40)G.zo.push({J:G.J,x,z,r:r*.75,t:2.6,tic:.3,d:d*.14,s,k:'braise',c:ELEMENTS.feu.c});if(el==='givre')pres(G,x,z,r,e=>gele(G,e,1.7));
  if(el==='foudre'){let c={x,z};const v=new Set();for(let i=0;i<7;i++){const e=proche(G,c.x,c.z,8,v);if(!e)break;v.add(e.id);ev(G,'eclair',c.x,c.z,e.x,e.z);touche(G,e,d*.7,s,{muet:1});c={x:e.x,z:e.z}}}}
// il reste assez près du joueur pour ne pas quitter l'écran
function cibleColo(G,m){const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),x=V.x-G.p.x,z=V.z-G.p.z,d=hyp(x,z),k=d>m?m/d:1;return{x:G.p.x+x*k,z:G.p.z+z*k}}
function bondColo(G){const C=G.colo;if(C.bo>0||C.saut)return;const V=cibleColo(G,10);C.bo=2.1;C.saut={x0:C.x,z0:C.z,x:V.x,z:V.z,t:.55,t0:.55};C.a=atan2(V.z-C.z,V.x-C.x);ev(G,'coloBond',C.x,C.z,V.x,V.z)}
function pasColo(G,dt){const C=G.colo;if(!C)return;const L=vivants(G);if(!L.length)return;C.t-=dt;C.bo-=dt;
  if(C.saut){const B=C.saut;B.t-=dt;const k=1-Math.max(0,B.t)/B.t0;C.x=B.x0+(B.x-B.x0)*k;C.z=B.z0+(B.z-B.z0)*k;if(B.t<=0){C.saut=null;C.cd=.45;G.J=L[C.n%L.length];frapColo(G,C.x,C.z,(B.ne?8.5:7)*large(C)*(1+.15*(C.uni?1:0)),B.ne?3:2.6)}return}
  let x=0,z=0;const W=[];for(const j of L){G.J=j;const V=cibleColo(G,8);W.push(V);x+=V.x/L.length;z+=V.z/L.length}
  // deux souris au même endroit : il s'emporte
  C.uni=W.length>1&&W.every(w=>hyp(w.x-x,w.z-z)<2.8)?1:0;G.J=L[C.n%L.length];
  const dx=x-C.x,dz=z-C.z,d=hyp(dx,dz),v=COLOSSE.v*(C.uni?1.25:1);C.v=0;if(d>1.2&&!(C.fr>0)){const q=Math.min(d,v*dt);C.x+=dx/d*q;C.z+=dz/d*q;C.v=v;C.ph+=q;C.a=atan2(dz,dx)}
  C.cd-=dt;C.fr=(C.fr||0)-dt;if(C.cd<=0){const e=proche(G,C.x,C.z,5.2*large(C));if(e||G.failles.some(f=>hyp(f.x-C.x,f.z-C.z)<5)){const t=e||G.failles.find(f=>hyp(f.x-C.x,f.z-C.z)<5),a=atan2(t.z-C.z,t.x-C.x);C.a=a;C.cd=C.uni?.62:.95;C.fr=.34;C.bras^=1;ev(G,'coloLeve',C.bras);const J=G.J;G.q.push({J,t:.24,f:()=>{if(G.colo===C)frapColo(G,C.x+cos(a)*2.6*C.g,C.z+sin(a)*2.6*C.g,4.6*large(C),1.25)}})}}
  if(C.t<=0&&!(C.fr>0)){ev(G,'coloFin',C.x,C.z,9*large(C),C.els);C.n=0;for(let i=0;i<C.els.length;i++)frapColo(G,C.x,C.z,9*large(C),2.2/C.els.length);G.colo=null;for(const j of G.js)for(const m of j.mains)m.ch=Math.max(m.ch,.3)}}

/* ---------- la chevauchée ---------- */
function pasTotem(G,dt){const T=G.tot;
  if(!T){if(G.phase!=='horde'||G.js.some(j=>j.mon))return;G.totT-=dt;if(G.totT>0||G.boss&&!G.boss.dort)return;auPif(G);const q=autour(G,11,16);G.tot={x:q.x,z:q.z,t:MONTURE.attend,t0:MONTURE.attend};ev(G,'totem',q.x,q.z);return}
  T.t-=dt;if(vivants(G).some(j=>hyp(j.p.x-T.x,j.p.z-T.z)<2.4)){G.tot=null;G.totN++;G.totT=MONTURE.repos;for(const j of vivants(G)){G.J=j;const i=G.mains[0].rang>=G.mains[1].rang?0:1;G.mon={t:MONTURE.t,t0:MONTURE.t,i,el:G.mains[i].el,tr:0,vus:new Set()};G.p.roul=0;G.fonce=null;ev(G,'monte',G.p.x,G.p.z,G.mon.el)}return}
  if(T.t<=0){ev(G,'totemFin',T.x,T.z);G.tot=null;G.totT=MONTURE.repos*.6}}
function chevauche(G,mx,mz,dt){const p=G.p,M=G.mon,s=M.s||(M.s={id:'monture',els:[M.el]}),l=hyp(mx,mz);M.t-=dt;p.inv=Math.max(p.inv,.15);
  // on tourne large : la monture a de l'élan
  if(l>.15){const k=Math.min(1,dt*7);let x=p.fx+(mx/l-p.fx)*k,z=p.fz+(mz/l-p.fz)*k;const q=hyp(x,z);if(q<.05){x=mx/l;z=mz/l}else{x/=q;z/=q}p.fx=x;p.fz=z}
  p.bouge=true;p.x+=p.fx*MONTURE.v*dt;p.z+=p.fz*MONTURE.v*dt;const D=hyp(p.x,p.z);if(D>RAYON-1){p.x*=(RAYON-1)/D;p.z*=(RAYON-1)/D}
  const d=32+G.niv*10;pres(G,p.x,p.z,2.5,e=>{if(e.mnT>G.t)return;e.mnT=G.t+.45;const c=p.fx*(e.z-p.z)-p.fz*(e.x-p.x)>0?1:-1;touche(G,e,d,s,{pousse:13,dx:p.fx-p.fz*c*.9,dz:p.fz+p.fx*c*.9})});brise(G,p.x,p.z,2,1,M.vus);
  M.tr-=dt;if(M.tr<=0){M.tr=.17;if(G.zo.length<44)G.zo.push({J:G.J,x:p.x-p.fx*1.6,z:p.z-p.fz*1.6,r:1.7,t:2,tic:.2,d:d*.28,s,k:M.el==='feu'?'braise':'sillage',c:ELEMENTS[M.el].c})}
  if(M.t<=0){G.mon=null;p.inv=1;ev(G,'descend',p.x,p.z,7,M.el);explose(G,p.x,p.z,7,d*2.6,s,{pousse:14});if(M.el==='givre')pres(G,p.x,p.z,7,e=>gele(G,e,1.6))}}

/* ---------- un sort par héros ---------- */
const HERS={id:'heros',els:null};
function sortH(G){const p=G.p,h=G.perso.h;if(G.hT>G.t||p.mort||G.mon||p.roul>0)return;const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),c=cos(V.a),s=sin(V.a),d=(56+G.niv*17)*(1+.12*(G.obj.puiss||0)),N=x=>G.perso.n.includes(x),fo=G.perso.fo;G.hT=G.t+G.hC;p.fx=c;p.fz=s;ev(G,'sortH',h,p.x,p.z,V.a,V.x,V.z,fo);
  if(h==='rodeur'&&fo==='A')for(let i=0,n=N('1')?30:20;i<n;i++){const a=rnd(G)*TAU,l=Math.sqrt(rnd(G))*6.4,x=V.x+cos(a)*l,z=V.z+sin(a)*l;G.q.push({J:G.J,t:.12+i*.05,f:()=>{ev(G,'flechep',x,z);pres(G,x,z,2,e=>{e.marq=G.t+5;touche(G,e,d*.5,HERS,{muet:1})})}})}
  else if(h==='rodeur')for(const o of N('1')?[0,-.2,.2]:[0]){const a=V.a+o,b=fo==='B';G.pr.push({J:G.J,k:'trait',x:p.x+cos(a),z:p.z+sin(a),vx:cos(a)*32,vz:sin(a)*32,a,t:b?.36:.8,r:1.35,d:d*(o?.7:1.5),s:HERS,perce:999,c:HEROS.rodeur.c,pousse:3,exp:0,vus:new Set(),marq:1,boum:b?(o?3.4:5.4):0})}
  if(h==='chevalier'){const l=Math.min(11,Math.max(3,hyp(V.x-p.x,V.z-p.z)));G.fonce=fo==='B'?{t:.52,t0:.52,x:c,z:s,d,vus:new Set(),v:l/.52,bond:1}:{t:.45,x:c,z:s,d:d*.9,vus:new Set(),feu:fo==='A'?.01:0}}
  if(h==='mage'){const X=p.x+(V.x-p.x)*.6,Z=p.z+(V.z-p.z)*.6;const r=N('1')?8.2:6.4,z={J:G.J,x:fo==='B'?p.x:X,z:fo==='B'?p.z:Z,r,t:3.6,tic:9,d:0,s:HERS,k:'temps',c:HEROS.mage.c,asp:fo==='A'?1:0,suit:fo==='B'?1:0};z.fin=()=>{ev(G,'tempsFin',z.x,z.z,r);explose(G,z.x,z.z,r,d*(fo==='A'?2.3:1.5),HERS,{pousse:6})};G.zo.push(z)}
  if(h==='ombre'){const x0=p.x,z0=p.z,l=Math.min(11,hyp(V.x-x0,V.z-z0));let x=x0+c*l,z=z0+s*l;const D=hyp(x,z);if(D>RAYON-1){x*=(RAYON-1)/D;z*=(RAYON-1)/D}p.x=x;p.z=z;p.inv=Math.max(p.inv,.6);const tL=N('1')?5:3.2,dL=d*(N('1')?1.4:1);G.leu.push({J:G.J,x:x0,z:z0,t:tL,d:dL});if(fo==='B')for(const o of[-1,1])G.leu.push({J:G.J,x:x0-s*3.6*o+c*2,z:z0+c*3.6*o+s*2,t:tL+o*.25,d:dL*.7});if(fo==='A'){const L=hyp(x-x0,z-z0),vus=new Set();ev(G,'lameO',x0,z0,x,z);for(let q=0;q<=L;q+=1.5)pres(G,x0+c*q,z0+s*q,2.1,e=>{if(vus.has(e.id))return;vus.add(e.id);touche(G,e,d*1.7,HERS,{pousse:4,dx:-s,dz:c})})}ev(G,'surgit',x,z);explose(G,x,z,3.4,d*1.1,HERS,{pousse:6})}
  if(h==='barbare')for(const[i,o]of(fo==='A'?[[0,-.55],[1,.55]]:[[0,0]])){const C=cos(V.a+o),Z=sin(V.a+o),t=fo==='B'?4.2:3.2;G.fx.push({J:G.J,k:'hache',i,orb:fo==='B'?1:0,x:p.x+C,z:p.z+Z,vx:C,vz:Z,t,t0:t,n:0,a:V.a,r:N('1')?3:2.1,d:d*.42,tic:0,s:HERS,c:HEROS.barbare.c})}}
function chargeAldric(G,dt){const p=G.p,F=G.fonce;F.t-=dt;p.inv=Math.max(p.inv,.15);
  if(F.bond){p.x+=F.x*F.v*dt;p.z+=F.z*F.v*dt;p.fx=F.x;p.fz=F.z;p.bouge=true;if(F.t<=0){G.fonce=null;p.inv=Math.max(p.inv,.5);ev(G,'heurt',p.x,p.z,7);explose(G,p.x,p.z,7,F.d*2.1,HERS,{pousse:9});pres(G,p.x,p.z,7,e=>{if(!e.boss){e.aveugle=Math.max(e.aveugle,2.4);e.att=0}})}return}
  if(F.feu){F.feu-=dt;if(F.feu<=0){F.feu=.045;G.zo.push({J:G.J,x:p.x,z:p.z,r:2,t:3.6,tic:.1,d:F.d*.16,s:HERS,k:'braise',c:'#ffa21e'})}}p.x+=F.x*25*dt;p.z+=F.z*25*dt;p.fx=F.x;p.fz=F.z;p.bouge=true;
  pres(G,p.x+F.x*1.2,p.z+F.z*1.2,2.1,e=>{if(!F.vus.has(e.id)){F.vus.add(e.id);touche(G,e,F.d,HERS,{muet:1})}if(!e.boss&&!e.mort){const k=e.elite?10:23;e.x+=F.x*k*dt;e.z+=F.z*k*dt;e.kx=e.kz=0}});
  if(F.t<=0){G.fonce=null;p.inv=Math.max(p.inv,.45);const x=p.x+F.x*1.6,z=p.z+F.z*1.6;ev(G,'heurt',x,z,4.6);explose(G,x,z,4.6,F.d*1.3,HERS,{pousse:5});pres(G,x,z,4.6,e=>{if(!e.boss){e.aveugle=Math.max(e.aveugle,2);e.att=0}})}}
// le double de Nox : la horde s'acharne dessus, puis il éclate
function pasLeurres(G,dt){for(let i=G.leu.length-1;i>=0;i--){const L=G.leu[i];L.t-=dt;if(L.t<=0){G.leu.splice(i,1);G.J=L.J;ev(G,'leurre',L.x,L.z,5);explose(G,L.x,L.z,5,L.d*1.6,HERS,{pousse:8})}}}
function attire(G,e){if(G.colo&&!G.colo.saut&&hyp(G.colo.x-e.x,G.colo.z-e.z)<10)return G.colo;for(const L of G.leu)if(hyp(L.x-e.x,L.z-e.z)<12)return L;return null}

function pasFx(G,dt){for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];G.J=f.J;f.t-=dt;f.tic-=dt;const go=f.tic<=0;
    if(f.k==='plasma'){const C=centre(G);f.x=C.x;f.z=C.z;f.a+=3.4*dt;if(go){f.tic=.09;const c=cos(f.a),s=sin(f.a);pres(G,f.x,f.z,f.l+1,e=>{const x=e.x-f.x,z=e.z-f.z;if(Math.abs(x*c+z*s)<f.l&&Math.abs(-x*s+z*c)<f.r+e.r)touche(G,e,f.d,f.s,{muet:1,pousse:.5,dx:x,dz:z})});for(let q=-f.l;q<f.l;q+=2)brise(G,f.x+c*q,f.z+s*q,f.r,f.q,f.vus)}}
    if(f.mini){f.x+=f.vx*dt;f.z+=f.vz*dt;aspire(G,f.x,f.z,f.r*1.5,4*dt);if(go){f.tic=.2;pres(G,f.x,f.z,f.r,e=>touche(G,e,f.d,f.s,{muet:1}))}}
    else if(f.k==='tornade'){const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),dx=V.x-f.x,dz=V.z-f.z,d=hyp(dx,dz);if(d>.3){const v=Math.min(d,8.5*dt);f.x+=dx/d*v;f.z+=dz/d*v}aspire(G,f.x,f.z,f.r*1.5,6.5*dt);if(go){f.tic=.2;pres(G,f.x,f.z,f.r,e=>touche(G,e,f.d,f.s,{muet:1}));brise(G,f.x,f.z,f.r*.8,f.q,f.vus)}}
    if(f.k==='hache'){const p=f.J.p;f.n+=dt;const al=f.n<.42;if(f.orb){const a=f.a+f.n*6.2,l=Math.min(3.7,f.n*12);f.x=p.x+cos(a)*l;f.z=p.z+sin(a)*l}else if(al){const v=27*(1-f.n/.42*.8);f.x+=f.vx*v*dt;f.z+=f.vz*v*dt}else if(f.n>.75){const dx=p.x-f.x,dz=p.z-f.z,l=hyp(dx,dz)||1,q=Math.min(l,20*dt);f.x+=dx/l*q;f.z+=dz/l*q;aspire(G,f.x,f.z,3.6,9*dt);if(l<1.3&&!p.mort){f.t=0;f.J.hT-=2.5;ev(G,'rattrape',p.x,p.z)}}
      if(go){f.tic=.11;pres(G,f.x,f.z,f.r,e=>touche(G,e,f.d,f.s,{muet:1,pousse:al?2:0,dx:f.vx,dz:f.vz}))}}
    if(f.k==='cyclone')aspire(G,f.x,f.z,f.r*1.25,3.4*dt);
    if(f.t<=0)G.fx.splice(i,1)}}
function aspire(G,x,z,r,v){pres(G,x,z,r,(e,d)=>{if(e.boss||d<.6)return;const k=Math.min(d,e.elite?v*.3:v),ux=(x-e.x)/d,uz=(z-e.z)/d;e.x+=ux*k-uz*k*.7;e.z+=uz*k+ux*k*.7})}

/* ---------- récompenses et choix ---------- */
function butin(G,src){let r=Math.min(99.99,rnd(G)*100+6*G.dif),rar='commun';for(const k in RARETES){r-=RARETES[k].p[src];if(r<=0){rar=k;break}}
  const L=Object.keys(EQUIP),rang=k=>Object.keys(RARETES).indexOf(k),mieux=L.filter(k=>!G.eq[k]||rang(G.eq[k].rar)<rang(rar)),slot=pick(G,mieux.length?mieux:L),D=EQUIP[slot],m=RARETES[rar].m*(.92+rnd(G)*.16),ar=(k,v)=>k==='pv'?Math.round(v):k==='arm'?Math.max(1,Math.round(v)):k==='regen'?Math.round(v*10)/10:Math.round(v*100)/100;
  const st={[D.st]:ar(D.st,D.v*m)};if(rar==='epique'||rar==='legendaire'){const o=pick(G,L.filter(k=>k!==slot));st[EQUIP[o].st]=ar(EQUIP[o].st,EQUIP[o].v*1.3)}
  return{slot,rar,st,n:rar==='legendaire'?D.leg:D.noms[rang(rar)],pouv:rar==='legendaire'?D.pouv:null}}
function soigne(G,v){if(aPacte(G,'rage'))v*=.5;G.p.pv=Math.min(G.S.pv,G.p.pv+v);ev(G,'soin',v)}
function carteDe(G,avoir){
  const W=[],T=tous(G);
  // deux elfes du même élément : une seule carte, pour le moins avancé des deux
  for(const m of T)if(m.rang<RANGMAX&&!T.some(q=>q!==m&&q.el===m.el&&(q.rang<m.rang||q.rang===m.rang&&q.i<m.i)))W.push([{k:'main',id:'main'+m.i,i:m.i,rang:m.rang+1},m.i===2?1.3:2.2]);
  for(const id in OBJETS)if((G.obj[id]||0)<OBJETS[id].max)W.push([{k:'obj',id,rang:(G.obj[id]||0)+1},{echo:.6}[id]||1.1]);
  for(const id in PASSIFS)if((G.pas[id]||0)<PASSIFS[id].max)W.push([{k:'pas',id,rang:(G.pas[id]||0)+1},.8]);
  let L=W.filter(([c])=>!avoir.some(a=>a.id===c.id));
  // pas les cartes qu'on vient de voir, tant qu'il en reste d'autres
  const N=L.filter(([c])=>!(G.vues||[]).includes(c.id));if(N.length)L=N;let t=L.reduce((a,b)=>a+b[1],0)*rnd(G);for(const[c,w]of L){t-=w;if(t<=0)return c}return L.length?L[0][0]:{k:'soin',id:'soin'}}
function propose(G){const L=[];while(L.length<3){const c=carteDe(G,L);if(c.k==='soin')break;L.push(c)}
  // tout est au maximum : un soin direct, sans écran
  if(!L.length){G.attente--;soigne(G,40);return}G.vues=L.map(c=>c.id);G.nc++;G.choix={type:'niveau',cartes:L}}
export function relance(G){if(G.relances>0&&G.choix&&G.choix.type==='niveau'){G.relances--;propose(G)}}
export function choisir(G,i){
  const C=G.choix;if(!C)return;
  if(C.type==='pacte'){const k=C.cartes[i];if(!k)return;G.choix=null;G.pacA--;if(k==='non')return;G.pac=[...G.pac,k];const av=G.p.pv/G.S.pv;calc(G);G.p.pv=Math.max(1,G.S.pv*av);G.p.inv=Math.max(G.p.inv,1);ev(G,'pacte',k);return}
  if(C.type==='forme'){const f=C.cartes[i];if(!f)return;G.choix=null;const m=tous(G)[C.i];m.f=[...m.f,f];ev(G,'evolue',m.el,C.i);return}
  if(C.type==='pouvoir'){const f=C.cartes[i];if(!f)return;G.choix=null;G.pf=f;ev(G,'evoluep');return}
  // le meilleur objet s'équipe seul ; un objet moins bon devient un soin
  if(C.type==='coffre'){G.choix=null;G.p.inv=Math.max(G.p.inv,.7);if(C.mieux){const av=G.S.pv;G.eq[C.piece.slot]=C.piece;calc(G);G.p.pv=Math.min(G.S.pv,G.p.pv+Math.max(0,G.S.pv-av));ev(G,'equipe',C.piece)}else soigne(G,Math.round(G.S.pv*.2));return}
  const c=C.cartes[i];if(!c)return;G.choix=null;G.attente--;
  if(c.k==='main'){tous(G)[c.i].rang++;}
  if(c.k==='obj')G.obj[c.id]=(G.obj[c.id]||0)+1;
  if(c.k==='pas'){G.pas[c.id]=(G.pas[c.id]||0)+1;if(c.id==='coeur')G.p.pv+=35}
  if(c.k==='soin')soigne(G,40);
  calc(G)}
function formesDe(G,m){const F=FORMES[m.el],L=Object.keys(F).filter(f=>!m.f.includes(f)&&(!F[f].os||G.perso.f.includes(f)));while(L.length>3){const i=Math.floor(rnd(G)*(L.length-1));L.splice(i,1)}return L}
function verifie(G){
  if(G.choix||G.p.mort||G.fin)return;
  for(const m of tous(G))if(m.f.length<PALIERS.filter(r=>m.rang>=r).length){G.nc++;G.choix={type:'forme',i:m.i,el:m.el,cartes:formesDe(G,m)};return}
  if((G.obj.puiss||0)>=2&&!G.pf){G.nc++;G.choix={type:'pouvoir',cartes:Object.keys(POUVOIRS)};return}
  if(G.pacA>0){if(G.pac.length>=PACTESMAX)G.pacA=0;else{const L=Object.keys(PACTES).filter(k=>!G.pac.includes(k)&&!G.pac.some(q=>(PACTES[q].non||[]).includes(k))&&(!PACTES[k].duo||G.js.length>1)),T=[];while(T.length<3&&L.length)T.push(L.splice(Math.floor(rnd(G)*L.length),1)[0]);G.nc++;G.choix={type:'pacte',cartes:[...T,'non']};return}}
  if(G.coffres.length){const src=G.coffres.shift(),piece=butin(G,src),a=G.eq[piece.slot]||null,rg=k=>Object.keys(RARETES).indexOf(k);
    G.nc++;G.choix={type:'coffre',src,piece,avant:a,mieux:!a||rg(piece.rar)>rg(a.rar),cartes:[0]};return}
  if(G.pierres.length){const el=G.pierres.shift(),m=tous(G).filter(m=>m.el===el).sort((a,b)=>a.rang-b.rang)[0];
    // une pierre renforce l'esprit de son élément ; au rang maximal, elle soigne
    if(m&&m.rang<RANGMAX){m.rang++;ev(G,'renfort',el)}else soigne(G,30);G.mains.forEach(m=>m.ch=Math.max(m.ch,1));return}if(G.attente>0)propose(G)}

/* ---------- ennemis ---------- */
const carteG=G=>CARTES[G.terre];
function nait(G,role,x,z,o={}){const k=carteG(G).m[role]||role,D=ENNEMIS[k],m=G.t/60,f=(1+m*.56+m*m*.26)*FOULE.pv[G.js.length]*(1+.35*G.dif)*(G.chs.includes('esprits')?1.15:1),or=G.dif>0&&!D.boss&&!D.elite&&role!=='lutin'&&!o.ru&&!o.mau&&!o.belier&&rnd(G)<.0006+.0002*G.dif,pv=D.pv*f*(o.m||1)*(or?6:1);const e={id:G.id++,k,x,z,r:D.r,pv,pvm:pv,v:D.v*(.9+rnd(G)*.2)*(1+m*.042)*(G.chs.includes('savoir')?1.1:1),atk:D.atk*(.62+Math.min(.38,m*.16)+m*.18)*(1+.16*G.dif),xp:D.xp,elite:D.elite,mini:D.mini,boss:D.boss,tir:D.tir,a:0,kx:0,kz:0,feu:0,froid:0,gel:0,aveugle:0,cd:rnd(G),hit:0,ph:rnd(G),att:0,rec:0,mort:false,...o};if(or){e.or=1;e.r*=1.35;e.v*=1.1}if(role==='rodeur'&&G.t>15&&rnd(G)<.085){e.bombe=true;e.v*=.8}G.en.push(e);return e}
function bord(G){if(G.js.length>1)auPif(G);for(let k=0;k<12;k++){const a=rnd(G)*TAU,d=(G.t<8?14:23)+rnd(G)*5,x=G.p.x+cos(a)*d*1.12,z=G.p.z+sin(a)*d;if(hyp(x,z)<RAYON)return[x,z]}return[G.p.x*.7,G.p.z*.7+20]}
function apparait(G,dt){
  let V=VAGUES[0];for(const v of VAGUES)if(G.t>=v[0])V=v;const i=VAGUES.indexOf(V),N=VAGUES[i+1];let vise=N?V[1]+(N[1]-V[1])*(G.t-V[0])/(N[0]-V[0]):V[1];vise=(vise+10*G.failles.length)*(1+.08*G.dif);if(G.as&&G.as.av<=0)vise=Math.min(340,vise*1.18);if(unPacte(G,'maree'))vise=Math.min(345,vise*1.35);if(G.chs.includes('os'))vise=Math.min(345,vise*1.25);if(G.dif)vise=Math.min(345,vise);if(G.js.length>1)vise=Math.min(345,vise*FOULE.vise[G.js.length]);
  G.spawnT-=dt;const viv=G.en.length;if(viv<vise&&G.spawnT<=0){G.spawnT=.1;const n=Math.min(9,1+Math.ceil((vise-viv)/22)),as=G.as&&G.as.av<=0?G.as:null,H={...V[2]};for(const[t,k,w]of carteG(G).plus)if(G.t>=t)H[k]=w;const tot=Object.values(H).reduce((a,b)=>a+b);let[bx,bz]=bord(G);for(let j=0;j<n;j++){let r=rnd(G)*tot,k;for(k in H){r-=H[k];if(r<=0)break}if(as&&rnd(G)<.8)k=as.gros&&rnd(G)<.55?'rodeur':as.k;nait(G,k,bx+(rnd(G)-.5)*5,bz+(rnd(G)-.5)*5)}}
  // assaut : une espèce domine pendant un moment, annoncée à l'avance
  if(G.as){const a=G.as;if(a.av>0){a.av-=dt;if(a.av<=0)ev(G,'assaut',a.m,1)}else if((a.t-=dt)<=0){G.as=null;G.asT=ASSAUTS.repos*(.85+rnd(G)*.3)}}
  else if(G.phase==='horde'&&G.t<DUREE-40&&!(G.evt&&G.evt.k==='ruee')){G.asT-=dt;if(G.asT<=0){const L=['araignee','rodeur'];if(G.t>150)L.push('guerrier');if(G.t>200)L.push('mage');for(const[t,k]of carteG(G).plus)if(G.t>=t)L.push(k);const M=L.map(k=>carteG(G).m[k]||k),N=L.filter((k,i)=>M[i]!==G.asV&&(!G.asV||CRAINT[M[i]]!==CRAINT[G.asV])),k=pick(G,N.length?N:L),m=carteG(G).m[k]||k;G.asV=m;G.as={k,m,av:ASSAUTS.avant,t:ASSAUTS.t,t0:ASSAUTS.t,gros:k==='guerrier'||k==='mage'||k==='epouvantail'};ev(G,'assaut',m,0)}}
  if(G.t>G.eliteT&&G.t<DUREE){G.eliteT+=62;const[x,z]=bord(G);const e=nait(G,carteG(G).elite,x,z);ev(G,'elite',e)}
  if(G.t>=DUREE&&G.phase==='horde'){G.phase='final';if(G.boss){G.boss.final=true;G.boss.ph2=0;G.boss.suite=0;G.boss.pvm=Math.max(G.boss.pvm*1.2,1);G.boss.pv=G.boss.pvm;G.boss.dort=false}else{const[x,z]=bord(G);G.boss=nait(G,carteG(G).boss,x,z,{final:true,m:1.05*(1+.2*G.js.reduce((a,j)=>a+j.pac.length,0)/G.js.length)})}ev(G,'final')}}
function pasFailles(G,dt){let P=null;for(const f of FAILLES)if(G.t>=f[0])P=f;if(P){G.failleT-=dt;if(G.failleT<=0&&G.failles.length<P[2]){auPif(G);for(let k=0;k<40;k++){const a=rnd(G)*TAU,d=17+rnd(G)*14,x=G.p.x+cos(a)*d,z=G.p.z+sin(a)*d;if(hyp(x,z)>RAYON-7||G.failles.some(f=>hyp(f.x-x,f.z-z)<15)||G.lieux.some(l=>hyp(l.x-x,l.z-z)<6))continue;const f={x,z,r:1.7,pv:P[3],pvm:P[3],t:0,sp:1};G.failles.push(f);ev(G,'faille',f);G.failleT=P[1];break}}}
  for(const f of G.failles){f.t+=dt;f.sp-=dt;if(f.sp<=0&&G.en.length<350){f.sp=Math.max(.42,1.25-G.t/800);const a=rnd(G)*TAU,k=G.t>320&&rnd(G)<.16?'guerrier':rnd(G)<.55?'araignee':'rodeur',e=nait(G,k,f.x+cos(a)*1.4,f.z+sin(a)*1.4);e.kx=cos(a)*2;e.kz=sin(a)*2}}
  G.failles=G.failles.filter(f=>f.pv>0)}
function bossIA(G,e,dt,d){if(e.k==='reine')e.boucl=e.ph2&&G.en.some(n=>n.k==='nid'&&!n.mort)?1:0;if(e.eveil>G.t)return false;
  const p=G.p;e.att=(e.att??1.6)-dt;if(e.act){const A=e.act;A.t-=dt;if(A.t<=0){frappeBoss(G,e,A);e.act=null;e.repos=Math.max(e.k==='boss'&&e.suite>0?.3:.75,e.repos||0)}return false}
  if(e.repos>0){e.repos-=dt;return false}
  if(e.att<=0){const enr=e.final||e.ph2||e.pv<e.pvm*.5||G.dif>2,ang=atan2(p.z-e.z,p.x-e.x),k0=e.k==='mammouth'?(d<7.5?pick(G,['cone','cercle','glacons']):pick(G,['charge','glacons','souffle','charge'])):e.k==='reine'?(d<7?pick(G,['dards','cercle','charge']):pick(G,['charge','dards','essaim','pluie'])):e.k==='crapaud'?(e.ph2&&!(e.avT>G.t)&&!(e.suite>0)&&d<13&&!p.aval&&!G.mon&&!G.colo?'avale':e.suite>0?'saut':d<6.5?pick(G,['cercle','saut','crachat']):pick(G,['langue','saut','crachat','ponte'])):e.suite>0?'charge':d<6?pick(G,e.ph2?['cone','cercle','charge']:['cone','cercle','cone']):d<18?pick(G,['charge','saut','cornes']):'charge',neuf=k0!=='avale'&&G.dif>0&&!(e.suite>0)&&!(e.ntT>G.t)?{boss:'seisme',mammouth:'seisme',reine:'spirale',crapaud:'vague'}[e.k]:null,k=neuf||k0,w={seisme:1.05,spirale:.9,vague:1,cone:.75,cercle:.95,charge:.85,saut:1,cornes:.9,dards:.9,essaim:1,pluie:.9,langue:.85,avale:1.15,crachat:.9,ponte:1.1,glacons:.95,souffle:1}[k]*(enr?.82:1)*(e.suite>0?.78:1);
    const A={k,t:w,t0:w,ang,x:e.x,z:e.z,px:p.x,pz:p.z,r:{cone:6.5,cercle:6.2,charge:15,saut:4.6,cornes:16,langue:14,avale:14,dards:5,glacons:5,souffle:15,seisme:4,spirale:4,vague:5}[k]||6};if(neuf)e.ntT=G.t+13-G.dif;if(e.k==='mammouth'){if(k==='charge')A.r=21;if(k==='cone')A.r=7.6;if(k==='cercle')A.r=7;if(e.ph2&&!(e.avT>G.t)){e.avT=G.t+6.5;for(const j of vivants(G)){lanceAval(G,j.p.x,j.p.z,1.7);if(G.av.length>3)break}}}if(k==='saut'){A.x=p.x+p.fx*(p.bouge?1.8:0);A.z=p.z+p.fz*(p.bouge?1.8:0)}e.act=A;e.a=ang;e.att=(enr?1.5:2.3)+rnd(G)*.7;if(e.k==='crapaud'&&k==='saut'){e.suite=e.suite>0?e.suite-1:2;if(e.suite>0)e.att=0}if(k==='avale')e.avT=G.t+15;if(e.k==='boss'&&e.ph2&&k==='charge'){e.suite=e.suite>0?e.suite-1:2;if(e.suite>0)e.att=0}ev(G,'prepare',e,A)}
  return true}
function frappeBoss(G,e,A){
  const c=cos(A.ang),s=sin(A.ang);for(const j of vivants(G)){G.J=j;const p=G.p,x=p.x-A.x,z=p.z-A.z,d=hyp(x,z);let da=Math.abs(atan2(z,x)-A.ang);if(da>Math.PI)da=TAU-da;let t=false;const l=x*c+z*s,tr=Math.abs(-x*s+z*c);
  if(A.k==='cone')t=d<A.r&&da<.95;if(A.k==='cercle'||A.k==='saut')t=d<A.r;if(A.k==='charge')t=l>-1&&l<A.r&&tr<(e.k==='mammouth'?2.4:1.9);if(A.k==='souffle')t=l>0&&l<A.r&&tr<2.3;if(A.k==='langue'){t=l>0&&l<A.r&&tr<1.25;if(t&&!(p.inv>0)&&!(p.roul>0)){const q=Math.max(0,d-3.2);p.x-=x/(d||1)*q;p.z-=z/(d||1)*q}}
  if(A.k==='avale'&&l>0&&l<A.r&&tr<1.5&&!(p.inv>0)&&!(p.roul>0)&&!G.mon&&!G.js.some(j=>j.p.aval)){p.inv=0;blesse(G,e.atk*.5,e);if(!p.mort&&!(p.inv>.3)){p.aval={e,q:0,t:0,c:0};G.fonce=null;ev(G,'avale',p.x,p.z)}}
  if(t)blesse(G,e.atk*(A.k==='cone'?1:1.25),e)}
  if(A.k==='charge'){e.x+=c*A.r*.85;e.z+=s*A.r*.85}if(A.k==='saut'){e.x=A.x;e.z=A.z}
  if(A.k==='cornes')for(let i=-3;i<=3;i++)G.tirs.push({x:e.x,z:e.z,vx:cos(A.ang+i*.2)*9.5,vz:sin(A.ang+i*.2)*9.5,t:2.6,atk:e.atk*.7,r:.55});
  const P=presDe(G,e.x,e.z).p,enr=e.final||e.pv<e.pvm*.5;
  if(A.k==='dards'){const n=enr?18:14;for(let i=0;i<n;i++){const a=A.ang+i/n*TAU;G.tirs.push({x:e.x,z:e.z,vx:cos(a)*8.5,vz:sin(a)*8.5,t:2.6,atk:e.atk*.65,r:.5})}}
  if(A.k==='glacons')for(let i=0;i<(enr?13:10);i++){const a=rnd(G)*TAU,l=i?1.8+rnd(G)*7.5:0,t=.8+i*.075;G.dg.push({x:P.x+cos(a)*l,z:P.z+sin(a)*l,r:2.1,t,t0:t,k:'glacon'})}
  if(A.k==='essaim'||A.k==='ponte')for(let i=0;i<(enr?11:8)&&G.en.length<345;i++){const a=i/8*TAU;nait(G,'araignee',e.x+cos(a)*2.6,e.z+sin(a)*2.6)}
  if(A.k==='pluie')for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const t=.8+.13*(i+1)+.1*(j+1);G.dg.push({x:P.x+i*4.4,z:P.z+j*4.4,r:1.95,t,t0:t,k:'miel'})}
  if(A.k==='crachat')for(let i=0;i<(enr?9:7);i++){const a=rnd(G)*TAU,l=i?1.5+rnd(G)*6:0,t=.85+i*.07;G.dg.push({x:P.x+cos(a)*l,z:P.z+sin(a)*l,r:2.2,t,t0:t,k:'spore'})}
  if(A.k==='seisme')for(let i=0;i<(G.dif>1?3:2);i++)G.q.push({J:G.J,t:.01+i*.95,f:()=>{ev(G,'seisme',e.x,e.z);G.oh.push({x:e.x,z:e.z,r:1.2,v:8.5,m:21,vus:[]})}});
  if(A.k==='spirale'){const n=26+G.dif*4,s=rnd(G)<.5?1:-1;for(let i=0;i<n;i++)G.q.push({J:G.J,t:i*.085,f:()=>{if(!e.mort)for(let b=0;b<3;b++){const a=A.ang+s*i*.23+b*TAU/3;G.tirs.push({x:e.x,z:e.z,vx:cos(a)*7.2,vz:sin(a)*7.2,t:3,atk:e.atk*.6,r:.48})}}});e.repos=1.6}
  if(A.k==='vague')for(let b=-1;b<2;b++)for(let i=1;i<8;i++){const a=A.ang+b*.55,t=.35+i*.15;G.dg.push({x:e.x+cos(a)*(1.5+i*2.7),z:e.z+sin(a)*(1.5+i*2.7),r:1.9,t,t0:t,k:'spore'})}
  ev(G,'frappe',A)}
// dans le ventre du crapaud : on s'agite pour sortir, les autres aident en frappant
function dedans(G,I,dt){const p=G.p,V=p.aval,e=V.e;G.vise=I.vx==null?null:{x:I.vx,z:I.vz};p.bouge=false;p.roul=0;p.inv=.4;V.t+=dt;V.c-=dt;V.q+=dt*.07;
  if((I.roule||I.fus||I.her)&&V.c<=0){V.c=.07;V.q+=G.js.length>1?.065:.1;ev(G,'agite',e.x,e.z)}
  if(!e.mort)p.pv=Math.max(1,p.pv-G.S.pv*.035*dt);p.x=e.x;p.z=e.z;
  if(V.q>=1||e.mort||V.t>9){const a=e.a;p.aval=null;p.inv=1.4;p.x=e.x+cos(a)*3.4;p.z=e.z+sin(a)*3.4;ev(G,'recrache',p.x,p.z);if(!e.mort){e.act=null;e.repos=3;e.son=G.t+3;e.marq=G.t+3.2;explose(G,p.x,p.z,5,30+G.niv*8,null,{pousse:12})}}}
function blesse(G,d,src){const p=G.p,niv=G.niv;if(p.inv>0||p.mort)return;if(G.perso.h==='chevalier'&&!(G.boucl>G.t)){G.boucl=G.t+(G.perso.n.includes('1')?5:8);p.inv=.5;ev(G,'bouclier',p.x,p.z);return}if(G.fixe>.5&&aPacte(G,'ancre'))d*=.35;d=Math.max(1,d-G.S.arm)*(src&&src.faible>0?.7:1)*[1,.78,.62][nbEl(G,'givre')];if(src&&src.id&&nbEl(G,'givre')&&!(src.gvT>G.t)){src.gvT=G.t+3;src.froid=2;gele(G,src,src.boss?0:1.1)}p.pv-=d;p.inv=.16;ev(G,'blesse',d);if(G.S.P.ceinture&&p.pv>0&&!(G.ceT>G.t)){G.ceT=G.t+2.5;ev(G,'onde',p.x,p.z,4.5,'#ffd98a',0);explose(G,p.x,p.z,4.5,30+niv*5,null,{pousse:9})}if(p.pv<=0&&G.S.P.amulette&&!G.releve){G.releve=true;p.pv=G.S.pv*.5;p.inv=2.2;ev(G,'releve');explose(G,p.x,p.z,8,60+niv*8,null,{pousse:12})}if(p.pv<=0){G.mon=G.fonce=null;p.pv=0;p.mort=true;p.rv=0;p.roul=0;p.bouge=false;ev(G,'tombe');if(!vivants(G).length){G.fin='defaite';G.finT=1.8}}}

/* ---------- attaques qui visent le joueur : seules ses jambes et sa roulade l'en sortent ---------- */
const palier=(G,L)=>{let P=null;for(const f of L)if(G.t>=f[0])P=f;return P};
function vise1(G,atk,src){const p=G.p;if(p.mort)return;if(p.roul>0||G.t-(p.tr??-9)<.42){if(G.t-(p.te??-9)>.5){p.te=G.t;G.esq=(G.esq||0)+1;for(const m of G.mains)m.ch=Math.min(2,m.ch+.3);ev(G,'esquive',p.x,p.z)}}else{G.pris=(G.pris||0)+1;blesse(G,atk,src)}}
function dangers(G,dt){const A=20+G.t*.08,V=vivants(G);let P=palier(G,PLUIES);
  if(P&&!G.fin){G.pluieT-=dt;if(G.pluieT<=0){G.pluieT=P[1]*(.8+rnd(G)*.4)*(G.chs.includes('geant')?.7:1);const n=V.length>1?Math.max(1,Math.ceil(P[2]*(V.length>2?.55:.7))):P[2];for(const j of V){G.J=j;const p=G.p;for(let i=0;i<n;i++){const a=rnd(G)*TAU,l=i===0?0:i===1?0:2.5+rnd(G)*4,v=i===0&&p.bouge?G.S.vit*.95:0;G.dg.push({x:p.x+p.fx*v+cos(a)*l,z:p.z+p.fz*v+sin(a)*l,r:2.5,t:.95+i*.14,t0:.95+i*.14})}}ev(G,'alerte')}}
  for(const g of G.dg){g.t-=dt;if(g.t<=0){ev(G,'chute',g.x,g.z,g.r,g.k);if(g.J){G.J=g.J;explose(G,g.x,g.z,g.r,(34+G.niv*9)/G.S.dmg*Math.min(2,G.S.dmg),BOMBE,{pousse:7})}for(const j of G.js)if(!j.p.mort&&hyp(j.p.x-g.x,j.p.z-g.z)<g.r+.1){G.J=j;vise1(G,A)}}}G.dg=G.dg.filter(g=>g.t>0);
  // ondes de choc du gardien : on les franchit d'une roulade
  for(const o of G.oh){const r0=o.r;o.r+=o.v*dt;for(const j of G.js){if(j.p.mort||o.vus.includes(j.i))continue;const d=hyp(j.p.x-o.x,j.p.z-o.z);if(d>r0-.3&&d<o.r+.35){o.vus.push(j.i);G.J=j;vise1(G,A*1.1)}}}G.oh=G.oh.filter(o=>o.r<o.m);
  P=palier(G,BELIERS);if(P&&!G.fin){G.belierT-=dt;if(G.belierT<=0&&G.en.filter(e=>e.belier).length<P[2]*(V.length>1?1.5:1)){G.belierT=P[1]/(V.length>1?1.4:1);const[x,z]=bord(G),e=nait(G,'guerrier',x,z,{m:4,belier:true});e.r=.8;e.v*=1.25;e.xp*=5;e.bc=1}}}
function belier(G,e,dt,d,dx,dz){const p=G.p;
  if(e.da>0){e.da-=dt;const v=25*dt;e.x+=cos(e.a)*v;e.z+=sin(e.a)*v;e.ph+=dt*2.5;if(!e.th&&hyp(p.x-e.x,p.z-e.z)<e.r+.65){e.th=1;vise1(G,22+G.t*.09,e)}if(e.da<=0){e.rec=1;e.bc=2.6+rnd(G)*1.5}return true}
  if(e.ch>0){e.ch-=dt;if(e.ch>.28)e.a=atan2(dz,dx);if(e.ch<=0){e.da=.44;e.th=0;ev(G,'charge',e.x,e.z)}return true}
  e.bc-=dt;if(e.bc<=0&&d<10&&d>2.5&&!(e.rec>0)&&!(e.aveugle>0)){e.ch=.85;ev(G,'alerte');return true}return false}

/* ---------- événements : de petites surprises, une à la fois ---------- */
function finEvt(G,gagne){const E=G.evt;if(!E)return;ev(G,'evtfin',E.k,gagne,E.x,E.z);if(gagne){G.evtN++;if(E.k==='voleur'||E.k==='maudit'||E.k==='cercle')for(const j of G.js)j.pacA++}G.evt=null;G.evtT=62+rnd(G)*22}
const autour=(G,a,b)=>{for(let k=0;k<30;k++){const q=rnd(G)*TAU,d=a+rnd(G)*(b-a),x=G.p.x+cos(q)*d,z=G.p.z+sin(q)*d;if(hyp(x,z)<RAYON-8&&G.obs.every(o=>hyp(o.x-x,o.z-z)>o.r+2)&&G.lieux.every(l=>l.pris||hyp(l.x-x,l.z-z)>5))return{x,z}}return{x:G.p.x*.6,z:G.p.z*.6}};
function pasEvt(G,dt){const E=G.evt;
  if(!E){if(G.phase!=='horde'||G.t>DUREE-45)return;G.evtT-=dt;if(G.evtT>0||G.boss&&!G.boss.dort)return;auPif(G);
    let L=Object.keys(EVTS).filter(k=>!G.evtV.includes(k));if(!L.length){G.evtV=G.evtV.slice(-2);L=Object.keys(EVTS).filter(k=>!G.evtV.includes(k))}if(G.evtV.length%2===0){const P=L.filter(k=>k==='voleur'||k==='maudit'||k==='cercle');if(P.length)L=P}const k=pick(G,L),N=G.evt={k,t:EVTS[k].t,t0:EVTS[k].t,x:G.p.x,z:G.p.z,p:0,ph:0};G.evtV.push(k);
    if(k==='voleur'){const q=autour(G,8,11),e=nait(G,'lutin',q.x,q.z,{fuit:1,r:.95});e.pv=e.pvm=e.pv*(1.2+G.t/260);e.v=6.6;N.x=q.x;N.z=q.z}
    if(k==='maudit')Object.assign(N,autour(G,12,17));if(k==='cercle')Object.assign(N,autour(G,9,14),{r:5.2});
    if(k==='ruee'){const a=rnd(G)*TAU;N.c=cos(a);N.s=sin(a);N.sp=1.7}if(k==='bulles')N.sp=.3;
    ev(G,'evt',k,N.x,N.z);return}
  E.t-=dt;
  if(E.k==='voleur'){const e=G.en.find(e=>e.fuit&&!e.mort);if(e){E.x=e.x;E.z=e.z;if(E.t<=0){e.mort=true;finEvt(G,0)}}else finEvt(G,0);return}
  if(E.k==='maudit'){if(!E.ph){if(vivants(G).some(j=>hyp(j.p.x-E.x,j.p.z-E.z)<1.9)){E.ph=1;E.t=E.t0=50;const n=Math.round(12+G.t/32);for(let i=0;i<n;i++){const a=i/n*TAU,e=nait(G,i%3?'rodeur':i%2?'guerrier':'araignee',E.x+cos(a)*8,E.z+sin(a)*8);e.mau=1;e.bombe=false}E.n=n;ev(G,'maudit',E.x,E.z)}}
    else{let n=0;for(const e of G.en)if(e.mau&&!e.mort)n++;E.p=1-n/Math.max(n,E.n);if(!n){G.js.forEach(j=>j.coffres.push('veuve'));finEvt(G,1);return}}}
  if(E.k==='cercle'){if(vivants(G).some(j=>hyp(j.p.x-E.x,j.p.z-E.z)<E.r))E.p+=dt/11;if(E.p>=1){for(const j of G.js){j.attente++;G.J=j;if(!j.p.mort){soigne(G,G.S.pv*.4);for(const m of G.mains)m.ch=2}}auPif(G);explose(G,E.x,E.z,12,50+G.niv*12,BULLE,{pousse:12});finEvt(G,1);return}}
  if(E.k==='ruee'){E.sp-=dt;if(E.sp<=0&&E.t>2.6){E.sp=.42;const p=G.p;for(let i=0;i<5&&G.en.length<345;i++){const l=(i-2)*2.3+(rnd(G)-.5)*1.4,x=E.x-E.c*27-E.s*l,z=E.z-E.s*27+E.c*l,e=nait(G,'araignee',x,z,{ru:{c:E.c,s:E.s},vie:5.4});e.a=atan2(E.s,E.c)}}else if(E.sp>0&&E.t>7.4){E.x=G.p.x;E.z=G.p.z}}
  if(E.k==='bulles'){E.sp-=dt;if(E.sp<=0){E.sp=.75;const L=Object.keys(BULLES),k=pick(G,L),q=autour(G,3,10);G.bul.push({k,x:q.x,z:q.z,t:7,t0:7});ev(G,'bulle',q.x,q.z,BULLES[k].c)}}
  if(E.t<=0)finEvt(G,E.k==='maudit'||E.k==='cercle'?0:1)}
// le chapardeur file loin du joueur, en contournant le bord de la carte
function fuit(G,e,dt,d,dx,dz){let a=atan2(-dz,-dx)+sin(G.t*2.1+e.id)*.55;const R=hyp(e.x,e.z);if(R>RAYON-14){const b=atan2(e.z,e.x),s=sin(a-b)>=0?1:-1;a=b+s*(R>RAYON-7?1.9:1.45)}const v=e.v*(d>11?.35:d<6?1:.84)*(e.froid>0?.7:1)*(e.lent>0?.75:1);e.x+=cos(a)*v*dt;e.z+=sin(a)*v*dt;e.a=a;e.ph+=dt*v/1.7}

/* ---------- mini-boss ---------- */
function pasMini(G,dt){if(G.miT===null)G.miT=MINIS.debut+rnd(G)*MINIS.jeu;const e=G.mini;if(e){if(e.mort){G.mini=null;return}auPif(G);if(!e.vo&&!e.tp&&G.js.every(j=>j.p.mort||hyp(j.p.x-e.x,j.p.z-e.z)>32)){const q=autour(G,15,18);e.x=q.x;e.z=q.z;ev(G,'miniici',e.x,e.z)}return}
  if(G.miN>=MINIS.max+(G.miF?1:0)||G.phase!=='horde'||G.t>DUREE-60||G.t<G.miT||G.evt||G.boss&&!G.boss.dort)return;
  auPif(G);const k=pick(G,MINIS.L.filter(k=>!G.miV.includes(k))),q=autour(G,12,15),m=G.mini=nait(G,k,q.x,q.z);m.at=2.2;m.n=0;m.eveil=G.t+.9;m.a=atan2(G.p.z-q.z,G.p.x-q.x);G.miV.push(k);G.miN++;G.miT=G.t+MINIS.repos+rnd(G)*MINIS.jeu;G.evtT=Math.max(G.evtT,38);ev(G,'mini',m)}
const heurte=(G,x,z,r,atk)=>{for(const j of vivants(G))if(hyp(j.p.x-x,j.p.z-z)<r&&!((j.p.miC||0)>G.t)){j.p.miC=G.t+.6;G.J=j;vise1(G,atk)}};
function miniIA(G,e,dt){const p=G.p,dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz)||.01,vf=e.pv<e.pvm*.5?.72:1,A=e.atk*1.1;
  if(e.son>0){e.son-=dt;e.marq=G.t+.15;return}
  // la tortue rentre sa tête et ricoche
  if(e.tp){const T=e.tp;if(T.av>0){T.av-=dt;if(T.av>.28)T.a=atan2(dz,dx);e.a=T.a;return}e.x+=cos(T.a)*20*dt;e.z+=sin(T.a)*20*dt;T.l-=20*dt;heurte(G,e.x,e.z,e.r+.5,A);if(T.l<=0||hyp(e.x,e.z)>RAYON-2){if(--T.n>0){T.av=.72*vf;T.t0=T.av;T.l=15}else{e.tp=null;e.son=2.8;e.at=1.9;ev(G,'sonne',e)}}return}
  // le corbeau s'envole : seule son ombre le trahit
  if(e.vo){const V=e.vo;V.t-=dt;if(V.t>.42){const k=Math.min(1,dt*7);V.x+=(p.x-V.x)*k;V.z+=(p.z-V.z)*k}e.x+=(V.x-e.x)*Math.min(1,dt*6);e.z+=(V.z-e.z)*Math.min(1,dt*6);
    if(V.t<=0){e.x=V.x;e.z=V.z;ev(G,'plonge',e.x,e.z);heurte(G,e.x,e.z,3.2,A);if(--V.n>0){V.t=V.t0=1.15*vf}else{e.vo=null;e.son=1.9;e.at=2.2;const a0=atan2(dz,dx);for(let i=0;i<12;i++)G.tirs.push({x:e.x,z:e.z,vx:cos(a0+i/12*TAU)*7.5,vz:sin(a0+i/12*TAU)*7.5,t:2.4,atk:e.atk*.6,r:.42})}}return}
  if(e.an>0){e.an-=dt;return}
  e.a=atan2(dz,dx);e.at-=dt*(e.froid>0?.8:1);
  if(e.at<=0&&d<17){e.n++;ev(G,'miniatk',e);
    if(e.k==='tortue'){e.tp={n:3+(vf<1?1:0),av:1,t0:1,l:15,a:e.a};return}
    if(e.k==='corbac'){e.vo={n:3,t:1.5,t0:1.5,x:e.x,z:e.z};return}
    e.an=.8;e.at=2.7*vf;
    if(e.n%3===0){for(let r=0;r<2;r++)for(let i=0,n=r?13:7;i<n;i++){const a=i/n*TAU+r*.2,l=r?7.4:3.8;G.dg.push({x:e.x+cos(a)*l,z:e.z+sin(a)*l,r:1.85,t:1+r*.5,t0:1+r*.5,k:'courge'})}}
    else for(let b=-1;b<2;b++)for(let i=1;i<7;i++){const a=e.a+b*.5,t=.6+i*.17;G.dg.push({x:e.x+cos(a)*(1+i*2.7),z:e.z+sin(a)*(1+i*2.7),r:1.75,t,t0:t,k:'courge',dx:cos(a),dz:sin(a)})}return}
  if(d>e.r+1.3){const v=e.v*(e.froid>0?.7:1)*(e.lent>0?.7:1);e.x+=dx/d*v*dt;e.z+=dz/d*v*dt;e.ph+=dt*v/3}
  if(d<e.r+.6&&p.roul<=0&&!((e.ct||0)>G.t)){e.ct=G.t+.8;blesse(G,e.atk*.6,e)}}

/* ---------- machines : rester dans le cercle les lance ---------- */
const MAC={id:'machine',els:null};
function pasMac(G,dt){const M=G.mac;if(!M)return;if(M.cd>0)M.cd-=dt;
  if(!(M.t>0)){if(M.cd>0||G.fin)return;const L=vivants(G).filter(j=>!j.p.aval&&hyp(j.p.x-M.x,j.p.z-M.z)<MACR+.4);M.p=Math.max(0,M.p+(L.length?dt/.9:-dt));if(M.p>=1){const D=MACHINES[G.terre];M.p=0;M.t=M.t0=D.t;M.J=L[0].i;M.tic=.5;M.bx=M.x;M.bz=M.z;M.vx=M.vz=0;M.br=1.3;M.cd=MACREP+D.t;ev(G,'mac',M.k,M.x,M.z)}return}
  M.t-=dt;G.J=G.js.find(j=>j.i===M.J)||G.js[0];const u=M.t0-M.t,S=Math.max(1,G.S.dmg),co=(e,a,b,c)=>touche(G,e,(e.boss?e.pvm*c:e.elite||e.belier||e.or||e.x0!==undefined?e.pvm*b:e.pvm*a+12)/S,MAC,{muet:1});
  if(M.k==='moulin'){if(u<.8)return;M.a+=3.5*dt;pres(G,M.x,M.z,15,(e,d)=>{if(e.mlT>G.t||e.dort)return;let q=(atan2(e.z-M.z,e.x-M.x)-M.a)%(TAU/4);if(q<0)q+=TAU/4;q=Math.min(q,TAU/4-q);if(d*q>1.5+e.r)return;e.mlT=G.t+.3;touche(G,e,(e.boss?e.pvm*.009:e.elite?e.pvm*.07:e.pvm*.85+15)/S,MAC,{muet:1,pousse:15,dx:e.x-M.x,dz:e.z-M.z})})}
  else if(M.k==='ruche'){M.tic-=dt;if(M.tic>0)return;M.tic=.11;const p=G.p,L=[];pres(G,p.x,p.z,15,e=>{if(!e.dort)L.push(e)});for(let i=0;i<3&&L.length;i++){const e=L.splice(Math.floor(rnd(G)*L.length),1)[0];ev(G,'dard',e.x,e.z);co(e,.8,.035,.0009)}}
  else if(M.k==='boule'){const V=visee(G,G.vise&&G.vise.x,G.vise&&G.vise.z),x=V.x-M.bx,z=V.z-M.bz,l=hyp(x,z)||1,k=Math.min(1,dt*2.2),v=Math.min(13,l*2.5);M.vx+=(x/l*v-M.vx)*k;M.vz+=(z/l*v-M.vz)*k;M.bx+=M.vx*dt;M.bz+=M.vz*dt;M.br=Math.min(3.5,M.br+hyp(M.vx,M.vz)*dt*.035);
    if(u>.6)pres(G,M.bx,M.bz,M.br,e=>{if(e.dort||e.blT>G.t)return;e.blT=G.t+.5;M.br=Math.min(3.5,M.br+.02);touche(G,e,(e.boss?e.pvm*.012:e.elite?e.pvm*.09:e.pvm*.85+15)/S,MAC,{muet:1,pousse:11,dx:e.x-M.bx,dz:e.z-M.bz})});brise(G,M.bx,M.bz,M.br,1,M.bv=u<.1?new Set():M.bv||new Set());
    if(M.t<=0){ev(G,'bouleF',M.bx,M.bz,8);pres(G,M.bx,M.bz,8,e=>{if(e.dort)return;gele(G,e,2);co(e,.9,.14,.03)})}}
  else{const r=Math.min(21,u*13),r0=Math.min(21,(u-dt)*13);if(r0<21)pres(G,M.x,M.z,r,(e,d)=>{if(d<r0-.6||e.dort||e.vaT>G.t)return;e.vaT=G.t+2;touche(G,e,(e.boss?e.pvm*.045:e.elite?e.pvm*.22:e.pvm*.6+12)/S,MAC,{muet:1,pousse:20,dx:e.x-M.x,dz:e.z-M.z})});
    M.tic-=dt;if(M.tic<=0){M.tic=.5;pres(G,M.x,M.z,r,e=>{if(e.dort)return;e.lent=.8;e.froid=Math.max(e.froid,.8);co(e,.14,.02,.003)})}}}

/* ---------- un pas de temps ---------- */
// I : les commandes du joueur, ou une liste, une par joueur. c et n : carte choisie et numéro du choix
export function step(G,I,dt){const Is=Array.isArray(I)?I:[I];
  if(G.fin){G.finT-=dt;if(G.fin==='defaite')return}
  for(const j of G.js){const c=Is[j.i]&&Is[j.i].c;if(c!=null&&j.choix&&Is[j.i].n===j.nc){G.J=j;if(c==='r')relance(G);else choisir(G,c)}}
  if(G.js.some(j=>j.choix))return;G.t+=dt;
  for(let i=G.q.length-1;i>=0;i--){const q=G.q[i];q.t-=dt;if(q.t<=0){G.q.splice(i,1);G.J=q.J;q.f()}}
  for(const j of G.js){G.J=j;if(j.p.mort){j.p.aval=null;aTerre(G,dt)}else if(j.p.aval)dedans(G,Is[j.i]||{},dt);else marche(G,Is[j.i]||{},dt)}
  if(!G.fin){auPif(G);apparait(G,dt);pasFailles(G,dt);dangers(G,dt);pasEvt(G,dt);pasMini(G,dt);pasTotem(G,dt);pasChemins(G,dt)}pasAval(G,dt);pasUnions(G,dt);pasMac(G,dt);pasColo(G,dt);pasLeurres(G,dt);pasFx(G,dt);
  monde(G,dt);for(const j of G.js){G.J=j;verifie(G)}G.J=G.js[0]}
// un joueur tombé se relève quand l'autre reste près de lui
function aTerre(G,dt){const p=G.p,a=G.js.find(j=>!j.p.mort&&hyp(j.p.x-p.x,j.p.z-p.z)<2.6);if(G.fin)return;p.rv=Math.max(0,p.rv+(a?dt/2.4:-dt/6));if(p.rv>=1){p.rv=0;p.mort=false;p.pv=G.S.pv*.5;p.inv=2;p.charges=G.S.chm;ev(G,'debout',p.x,p.z);explose(G,p.x,p.z,6,20+G.niv*6,null,{pousse:12})}}
function marche(G,I,dt){const p=G.p,S=G.S;
  let mx=I.x||0,mz=I.z||0;const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l}p.bouge=l>.15;G.fixe=p.bouge||p.roul>0?0:G.fixe+dt;
  if(p.charges<S.chm){p.rech-=dt;if(p.rech<=0){p.charges++;p.rech=S.rech}}
  if(I.roule&&p.roul<=0&&p.charges>0&&!G.mon&&!G.fonce){if(p.charges===S.chm)p.rech=S.rech;p.charges--;p.roul=.34;p.inv=Math.max(p.inv,.4);p.rx=p.bouge?mx/Math.min(1,l):p.fx;p.rz=p.bouge?mz/Math.min(1,l):p.fz;p.tr=G.t;ev(G,'roule');const rx=G.pas.roulade||0;if(aPacte(G,'comete')){const x=p.x,z=p.z,D=(46+G.niv*14)*(1+.3*rx);G.q.push({J:G.J,t:.34,f:()=>{const X=G.p.x,Z=G.p.z;ev(G,'comete',X,Z,5.4,'#ffa21e');explose(G,X,Z,5.4*Math.min(1.5,G.S.zone),D,ROUL,{pousse:12})}})}else if(rx){const x=p.x,z=p.z,r=2.6+rx*.8;G.q.push({J:G.J,t:.16,f:()=>{ev(G,'comete',x,z,r,'#ffd98a');explose(G,x,z,r,(26+G.niv*9)*rx,ROUL,{pousse:7})}})}if(S.P.cape){const x=p.x,z=p.z;G.q.push({J:G.J,t:.3,f:()=>{ev(G,'boum',x,z,3.4,'#ffd98a');explose(G,x,z,3.4,28+G.niv*5,null,{pousse:5})}})}}
  G.vise=I.vx==null?null:{x:I.vx,z:I.vz};if(G.veut>0){G.veut-=dt;if(pret(G)>=1)joint(G)}if(I.fus)joint(G);if(I.her)sortH(G);if(I.ech===1&&!G.p.mort&&!G.colo){if(G.cl>=1)invoque(G);else ev(G,'coloPas')}
  p.inv=Math.max(0,p.inv-dt);if(G.mon)chevauche(G,mx,mz,dt);else if(G.fonce)chargeAldric(G,dt);else if(p.roul>0){p.roul-=dt;p.x+=p.rx*16.5*dt;p.z+=p.rz*16.5*dt;p.fx=p.rx;p.fz=p.rz}else if(p.bouge){const mv=p.eau?.7:1;if(!p.glisse){p.x+=mx*S.vit*mv*dt;p.z+=mz*S.vit*mv*dt}p.fx=mx/Math.min(1,l);p.fz=mz/Math.min(1,l)}
  if(p.roul>0)pres(G,p.x,p.z,1.7,e=>{if(e.rl>G.t)return;e.rl=G.t+.5;touche(G,e,14+G.niv*2.5,ROUL,{pousse:9,dx:e.x-p.x,dz:e.z-p.z});});
  if(S.P.bottes&&p.bouge&&!(G.boT>G.t)){G.boT=G.t+.28;G.zo.push({J:G.J,x:p.x,z:p.z,r:1.15,t:1.9,tic:0,d:5+G.niv*.7,s:null,k:'braise',c:'#ffa21e'})}
  if(!G.mon)for(const o of G.mac?[...G.obs,G.mac]:G.obs){const dx=p.x-o.x,dz=p.z-o.z,d=hyp(dx,dz),m=o.r+.4;if(d<m&&d>.001){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}}
  {const d=hyp(p.x,p.z);if(d>RAYON){p.x*=RAYON/d;p.z*=RAYON/d}}
  // sur la glace, on garde son élan
  {const g=G.glaces.length>0&&G.glaces.some(m=>hyp(p.x-m.x,p.z-m.z)<m.r-.3),on=g&&!G.mon&&!G.fonce&&!(p.roul>0);if(on){if(!p.glisse){p.gx=p.bouge?mx*S.vit:0;p.gz=p.bouge?mz*S.vit:0;if(p.tr!==undefined&&G.t-p.tr<.5){p.gx=p.rx*13;p.gz=p.rz*13}}const k=Math.min(1,dt*1.9),v=S.vit*1.3;p.gx+=(mx*v-p.gx)*k;p.gz+=(mz*v-p.gz)*k;p.x+=p.gx*dt;p.z+=p.gz*dt}p.glisse=on}
  pasArme(G,dt);
  p.eau=G.mares.some(m=>hyp(p.x-m.x,p.z-m.z)<m.r-.5);
  if(!p.mort&&(S.regen>0||p.pv>S.pv*.2))p.pv=Math.min(S.pv,p.pv+S.regen*dt);
  // charge : un peu avec le temps, surtout en tuant avec cette main ; au-delà de 1, c'est la surcharge
  if(!G.colo)for(const m of G.mains){const g=Math.min(m.bank,.075*dt);m.bank=Math.min(.6,m.bank-g);m.ch=Math.min(2,m.ch+(dt*.02+g)*S.cad*(m.ch>=1?.8:1))}
  }
function monde(G,dt){
  let enc=0;const V=vivants(G);if(!V.length)return;
  for(const e of G.en){if(e.mort)continue;e.hit-=dt;G.J=presDe(G,e.x,e.z);const p=G.p;
    if(e.x0!==undefined){e.x=e.x0;e.z=e.z0;e.kx=e.kz=0;e.vie-=dt;if(e.vie<=0){e.mort=true;continue}if(!(e.gel>0)&&(e.sp-=dt)<=0){e.sp=1.5;if(G.en.length<330){const a=rnd(G)*TAU,f=nait(G,'bourdon',e.x+cos(a)*1.5,e.z+sin(a)*1.5);f.kx=cos(a)*3;f.kz=sin(a)*3}}}
    if(e.feu>0){e.feu-=dt;e.ft=(e.ft||0)+dt;if(e.ft>.5){e.ft=0;const j=G.J;G.J=e.feuJ||j;touche(G,e,e.feuD*.5/Math.max(1,G.S.dmg),e.feuS,{sec:1,muet:1});G.J=j;if(e.mort)continue}if(e.feu<=0)e.feuD=0}
    if(e.froid>0)e.froid-=dt;if(e.aveugle>0)e.aveugle-=dt;if(e.faible>0)e.faible-=dt;if(e.lent>0)e.lent-=dt;
    e.x+=e.kx*dt*4;e.z+=e.kz*dt*4;const fr=Math.max(0,1-dt*7);e.kx*=fr;e.kz*=fr;
    if(e.gel>0){e.gel-=dt;continue}
    if(e.fig>G.t){if(!e.boss)continue;e.lent=.2}
    if(e.x0!==undefined)continue;if(e.mini){miniIA(G,e,dt);continue}
    if((G.colo||G.leu.length)&&!e.boss&&!e.ru&&!e.fuit&&!e.dort&&!(e.da>0)){const L=attire(G,e);if(L){const x=L.x-e.x,z=L.z-e.z,l=hyp(x,z)||.01,D=ENNEMIS[e.k];e.a=atan2(z,x);e.att=0;e.ch=0;if(l>e.r+(L===G.colo?1.6:.7)){const v=e.v*(e.froid>0?.62:1);e.x+=x/l*v*dt;e.z+=z/l*v*dt}e.ph+=dt*e.v/D.pas;continue}}
    const dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz)||.01;if(d<4.8)enc+=e.elite||e.boss?4:1;
    if(e.fuit){fuit(G,e,dt,d,dx,dz);continue}if(e.ru){e.x+=e.ru.c*10.5*dt;e.z+=e.ru.s*10.5*dt;e.ph+=dt*3;e.vie-=dt;if(d<e.r+.45&&p.roul<=0&&!((e.ct||0)>G.t)){e.ct=G.t+.8;blesse(G,e.atk*1.2,e)}if(e.vie<=0)e.mort=true;continue}
    if(e.dort){if(d<13)reveille(G,e);continue}
    if(e.boss&&!bossIA(G,e,dt,d))continue;
    let v=e.v*(e.froid>0?.62:1)*(e.lent>0?.5:1)*(e.boss&&e.final?1.2:1),vx=dx/d,vz=dz/d;if(e.aveugle>0){const a=e.ph*TAU+G.t*2;vx=cos(a);vz=sin(a);v*=.5}
    const D=ENNEMIS[e.k];e.cd-=dt;
    if(D.zig&&d>2){const q=sin(G.t*4.6+e.id*1.7)*D.zig,c=cos(q),s=sin(q),a=vx;vx=a*c-vz*s;vz=a*s+vz*c}
    if(D.saut){e.ph+=dt*1.15;const q=e.ph-Math.floor(e.ph);v*=q>.25&&q<.8?1.72:.1}
    if(e.pi>0){e.pi-=dt;e.x+=cos(e.a)*13*dt;e.z+=sin(e.a)*13*dt;e.ph+=dt*2;if(d<e.r+.5&&p.roul<=0&&!((e.ct||0)>G.t)){e.ct=G.t+.9;blesse(G,e.atk,e)}continue}if(e.belier&&belier(G,e,dt,d,dx,dz))continue;
    // toucher un corps blesse, même sans coup : on ne traverse la horde qu'en roulade
    if(d<e.r+.3&&!e.boss&&!(e.aveugle>0)&&p.roul<=0&&!((e.ct||0)>G.t)){e.ct=G.t+.7;blesse(G,e.atk*.5,e)}
    if(e.rec>0){e.rec-=dt;if(!e.boss)continue}
    if(e.att>0&&!e.boss){e.att-=dt;if(!e.tir){const q=v*.4*dt;if(d>e.r+.5){e.x+=cos(e.a)*q;e.z+=sin(e.a)*q}}
      if(e.att<=0){e.rec=e.elite?.5:.32;e.cd=e.tir?2.2+rnd(G):e.elite?.7:.55+rnd(G)*.3;if(e.tir){G.tirs.push({x:e.x,z:e.z,vx:vx*7,vz:vz*7,t:2.4,atk:e.atk,r:.36});ev(G,'son','mage')}
        else if(D.pique){e.pi=.62;e.rec=0;e.cd=1.8+rnd(G)}else{let da=Math.abs(atan2(dz,dx)-e.a);if(da>Math.PI)da=TAU-da;ev(G,'griffe',e);if(d<e.r+D.al&&(da<1.05||d<e.r+.3))blesse(G,e.atk,e)}}continue}
    if(e.tir&&d<e.tir){v=d<5?-v*.6:0;if(e.cd<=0&&!(e.aveugle>0)){e.att=D.el;e.a=atan2(vz,vx);continue}}
    if(d>e.r+.45||v<0){e.x+=vx*v*dt;e.z+=vz*v*dt}e.a=atan2(vz,vx);if(!D.saut)e.ph+=dt*Math.abs(v)/D.pas;
    if(!e.tir&&!e.boss&&d<(D.pique||e.r+D.al*.72)&&!(e.aveugle>0)&&e.cd<=0)e.att=D.el;
    if(e.boss&&d<e.r+.7&&e.cd<=0){e.cd=.8;blesse(G,e.atk*.5,e)}
    if(d>36&&!e.elite&&!e.boss&&!e.mau){const[x,z]=bord(G);e.x=x;e.z=z}}
  G.encercle+=(enc-G.encercle)*Math.min(1,dt*6);
  grille(G);
  // les corps se repoussent
  for(const e of G.en){if(e.mort||e.dort)continue;const cx=Math.floor(e.x/CASE),cz=Math.floor(e.z/CASE);let n=0;for(let i=cx-1;i<=cx+1&&n<9;i++)for(let j=cz-1;j<=cz+1&&n<9;j++){const c=G.grid.get((i+500)*1000+j+500);if(c)for(const f of c){if(f.id<=e.id||f.mort)continue;const x=e.x-f.x,z=e.z-f.z,m=(e.r+f.r)*.92,q=x*x+z*z;if(q<m*m&&q>1e-6){const d=Math.sqrt(q),k=(m-d)/d*.3,we=e.boss?0:e.elite?.15:1,wf=f.boss?0:f.elite?.15:1;e.x+=x*k*we;e.z+=z*k*we;f.x-=x*k*wf;f.z-=z*k*wf;n++}}}}
  for(const o of G.mac?[...G.obs,G.mac]:G.obs)pres(G,o.x,o.z,o.r,(e,d)=>{if(e.boss||e.mini||d<.01||ENNEMIS[e.k].vol||e.ru)return;const m=o.r+e.r;e.x=o.x+(e.x-o.x)/d*m;e.z=o.z+(e.z-o.z)/d*m});
  for(const j of V){G.J=j;volent(G,dt);
    // petits sorts
    for(const m of G.mains){m.t-=dt;if(m.t<=0){const ok=petit(G,m);m.t=ok?ELEMENTS[m.el].cd*puis(.97,m.rang-1)/(G.furie>0?2.6:1)/(G.perso.a==='lanterne'&&hyp(G.elfes[m.i].x-G.p.x,G.elfes[m.i].z-G.p.z)<4.5?1.55:1):.1;if(ok)ev(G,'lance',m.i)}}}
  bulles(G,dt);
  for(let i=G.pr.length-1;i>=0;i--){const q=G.pr[i];G.J=q.J;q.t-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;let fini=q.t<=0;if(!fini)pres(G,q.x,q.z,q.r,e=>{if(fini||q.vus.has(e.id))return;q.vus.add(e.id);touche(G,e,q.d,q.s,{pousse:q.pousse||.8,dx:q.vx,dz:q.vz});if(q.marq)e.marq=G.t+5;if(q.exp){ev(G,'petitboum',q.x,q.z,q.exp,q.c);pres(G,q.x,q.z,q.exp,f=>f!==e&&touche(G,f,q.d*.65,q.s,{muet:1}));
      if(q.bras&&G.zo.length<36)G.zo.push({J:G.J,x:q.x,z:q.z,r:1.5*G.S.zone,t:2.3,tic:.2,d:q.d*.4,s:q.s,k:'braise',c:q.c});
      if(q.frag){const a0=rnd(G)*TAU;for(let i=0;i<3;i++)G.q.push({J:G.J,t:.01,f:()=>tir(G,q,'boule',a0+i/3*TAU,13,.3,.35,q.d*.5,q.s,1,q.c,2,q.exp*.7)})}}if(--q.perce<=0)fini=true});if(fini&&q.ret&&q.t<=0){const a=atan2(q.ret.z-q.z,q.ret.x-q.x);q.a=a;q.vx=cos(a)*18;q.vz=sin(a)*18;q.t=.5;q.vus=new Set();q.ret=null;fini=false}if(fini&&q.boum){ev(G,'comete',q.x,q.z,q.boum,'#ffc23a');explose(G,q.x,q.z,q.boum,q.d*1.1,q.s,{pousse:8})}if(fini){G.pr[i]=G.pr[G.pr.length-1];G.pr.pop()}}
  for(let i=G.on.length-1;i>=0;i--){const o=G.on[i];G.J=o.J;o.r+=o.v*dt;pres(G,o.x,o.z,o.r,(e,d)=>{if(o.vus.has(e.id))return;o.vus.add(e.id);e.faible=4;touche(G,e,o.d,o.s,{pousse:o.pousse,dx:e.x-o.x,dz:e.z-o.z});if(o.gel)gele(G,e,o.gel)});if(o.br)o.br(o);if(o.r>=o.m)G.on.splice(i,1)}
  for(let i=G.zo.length-1;i>=0;i--){const z=G.zo[i];G.J=z.J;z.t-=dt;z.tic-=dt;if(z.k==='temps'){if(z.suit&&!z.J.p.mort){z.x=z.J.p.x;z.z=z.J.p.z}if(z.asp)aspire(G,z.x,z.z,z.r*1.25,5*dt);pres(G,z.x,z.z,z.r,e=>{e.fig=G.t+.12});for(const q of G.tirs)if(hyp(q.x-z.x,q.z-z.z)<z.r)q.fig=G.t+.05}else if(z.k==='trou'){pres(G,z.x,z.z,z.r*1.25,(e,d)=>{if(e.boss||d<.5)return;const k=Math.min(d,(e.elite?4:12)*dt);e.x-=(e.x-z.x)/d*k;e.z-=(e.z-z.z)/d*k});}
    else if(z.tic<=0){z.tic=.4;pres(G,z.x,z.z,z.r,e=>{if(z.k==='vapeur'){if(!e.boss)e.aveugle=1.6}else e.lent=.6;touche(G,e,z.d,z.s,{muet:1})})}if(z.t<=0){G.zo.splice(i,1);z.fin&&z.fin()}}
  for(let i=G.co.length-1;i>=0;i--){const c=G.co[i];G.J=c.J;c.t-=dt;if(c.t<=0){G.co.splice(i,1);ev(G,'comete',c.x,c.z,c.r,c.c);explose(G,c.x,c.z,c.r,c.d,c.s,{pousse:4});c.br&&c.br()}}
  for(let i=G.tirs.length-1;i>=0;i--){const q=G.tirs[i];if(q.fig>G.t)continue;q.t-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;for(const j of G.js)if(q.t>0&&!j.p.mort&&hyp(q.x-j.p.x,q.z-j.p.z)<q.r+.42&&j.p.inv<=0){G.J=j;if(!renvoie(G,q))blesse(G,q.atk);q.t=0}if(q.t<=0)G.tirs.splice(i,1)}
  // gemmes
  const gx=(unPacte(G,'maree')?1.55:1)*(G.chs.includes('savoir')?1.45:1);
  for(let i=G.gem.length-1;i>=0;i--){const g=G.gem[i];if(!g.J||g.J.p.mort)g.J=null;G.J=g.J||presDe(G,g.x,g.z);const p=G.p,dx=p.x-g.x,dz=p.z-g.z,d=hyp(dx,dz);if(g.vole||d<G.S.aimant){g.vole+=dt;const v=(5+g.vole*34)*dt;if(d<.6+v){G.xp+=g.v*gx;G.xpTot+=g.v*gx;ev(G,'gemme');G.gem[i]=G.gem[G.gem.length-1];G.gem.pop();while(G.xp>=xpPour(G.niv)){G.xp-=xpPour(G.niv);G.niv++;for(const j of G.js){j.attente++;G.J=j;ev(G,'niveau',G.niv)}}}else{g.x+=dx/d*v;g.z+=dz/d*v}}}
  // lieux
  for(const j of V)for(const L of G.lieux){if(L.pris||j.p.mort)continue;G.J=j;const p=G.p,S=G.S,d=hyp(L.x-p.x,L.z-p.z);
    if(L.k==='coffre'&&d<1.7){L.pris=true;ev(G,'ouvre',L);G.js.forEach(k=>k.coffres.push('coffre'))}
    // marcher sur une pierre d'élément l'ouvre tout de suite ; le pouvoir la brise aussi à distance
    if(L.k==='pierre'&&d<2.6){L.pris=true;ev(G,'pierre',L);donne(G,L.el)}
    if(L.k==='source'&&d<2.2&&p.pv<S.pv*.9){L.pris=true;ev(G,'boit',L);soigne(G,S.pv*.5)}
    if(L.k==='repaire'&&!G.boss&&!L.ne&&d<42&&G.phase==='horde'){L.ne=true;G.boss=nait(G,carteG(G).boss,L.x,L.z,{dort:true})}}
  if(G.boss&&G.boss.dort){const m=G.t/60;G.boss.pvm=G.boss.pv=ENNEMIS[G.boss.k].pv*(.95+m*.42+m*m*.09)*(1+.35*G.dif)}
  if(G.en.some(e=>e.mort))G.en=G.en.filter(e=>!e.mort)}
// empreinte de la partie, pour vérifier que les deux ordinateurs sont d'accord
export const empreinte=G=>{let h=G.rng|0;const a=v=>h=Math.imul(h^(v*1024|0),16777619);a(G.t);a(G.en.length);a(G.cl);if(G.mac){a(G.mac.p);a(G.mac.t)}if(G.mini){a(G.mini.x);a(G.mini.z)}for(const u of G.un){a(u.x);a(u.z)}if(G.po)for(const o of G.po.A)a(o.p);a(G.chs.length);a(G.av.length);if(G.colo){a(G.colo.x);a(G.colo.z)}for(const j of G.js){a(j.p.x);a(j.p.z);a(j.p.pv)}for(const e of G.en){a(e.x);a(e.z);a(e.pv)}return h>>>0};

// os rapportés par une partie, gagnée ou non
export const osDe=G=>Math.round((Math.min(G.t,DUREE)/12+G.tues/250+G.fermees*2+G.evtN*4+(G.lieux.some(l=>l.k==='repaire'&&l.pris)?20:0)+(G.fin==='victoire'?40:0))*(1+.25*G.dif)+G.or*3);

// un joueur s'en va : il disparaît chez tous les autres au même instant. S'il était le dernier debout, les autres se relèvent
export function retire(G,i){const j=G.js.find(j=>j.i===i);if(!j||G.js.length<2)return null;j.choix=null;j.mon=j.fonce=null;j.p.mort=true;const moi=G.J;G.js=G.js.filter(k=>k!==j);
  if(!G.fin&&!G.js.some(k=>!k.p.mort)){for(const k of G.js){k.p.mort=false;k.p.rv=0;k.p.pv=k.S.pv*.5;k.p.inv=2.5}}G.J=G.js.includes(moi)?moi:G.js[0];return j}
