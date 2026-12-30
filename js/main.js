// Boucle, entrées et interface.
import {creer,step,choisir,relance,cleF,pret,empreinte} from './sim.js';
import {Duo,Cadence,nouveauCode,codeOk,nomPropre} from './reseau.js';
import {EQUIP,RARETES,SORTS,ELEMENTS,FUSIONS,OBJETS,PASSIFS,DUREE,RAYON,RANGMAX,PALIERS,FORMES,POUVOIRS,paire} from './data.js';
import * as vue from './vue.js';import * as son from './son.js';import {ico} from './icones.js';
const $=i=>document.getElementById(i);let G=null,etat='titre',ouvert=null,acc=0,der=0,cle='';
const lit=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecrit=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const mn=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- titre : un élément par main ---------- */
let mains=lit('moisson-mains',['feu','vent']);if(!Array.isArray(mains)||mains.length!==2||mains.some(m=>!ELEMENTS[m]))mains=['feu','vent'];
const cote=['Esprit de gauche','Esprit de droite'];
// un duo est « vainqueur » quand Grondecorne est tombé avec lui
const duosV=()=>{const V=lit('moisson-duos',{}),A=lit('moisson-record3',{});for(const k in A)if(A[k]&&A[k].v&&FUSIONS[k])V[k]=1;return V};
const duosH=()=>{const V=duosV(),n=Object.keys(V).length,ici=paire(...mains);return`<div class="duosv"><p>Duos vainqueurs <b>${n} / 10</b></p><div>${Object.entries(FUSIONS).map(([k,F])=>`<button data-d="${k}" class="${V[k]?'ok':''}${k===ici?' ici':''}" style="--k:${F.c}" aria-label="${F.n}${V[k]?', déjà vainqueur':''}" title="${F.n}">${ico(F.ic,V[k]?F.c:'#9a8a98',22)}</button>`).join('')}</div></div>`};
function choixMains(){const F=FUSIONS[paire(...mains)],r=lit('moisson-record3',{})[paire(...mains)];$('cls').innerHTML=cote.map((t,i)=>`<fieldset><legend>${t}</legend>${Object.entries(ELEMENTS).map(([k,e])=>`<button id="m${i}-${k}" aria-pressed="${mains[i]===k}" style="--k:${e.c}"><img src="${vue.portraits[k].tete}" alt="" draggable="false"><span>${e.n}</span></button>`).join('')}</fieldset>`).join('')+`<div id="fu" style="--k:${F.c}">${ico(F.ic,F.c,50)}<div><b class="t">${F.n}</b><p>${F.d}.</p>${r?`<p class="rc">Ton record : ${mn(r.t)}${r.v?', Grondecorne vaincu':''}</p>`:''}</div></div>`+duosH();for(const b of $('cls').querySelectorAll('[data-d]'))b.onclick=()=>{mains=b.dataset.d.split('+');ecrit('moisson-mains',mains);son.eveille();son.ui('niveau',.5);G.mains.forEach((m,i)=>m.el=mains[i]);choixMains();if(duo){duo.change(moiD(),false);salonH()}};
  for(const i of[0,1])for(const k in ELEMENTS)$(`m${i}-${k}`).onclick=()=>{mains[i]=k;ecrit('moisson-mains',mains);son.eveille();son.ui({feu:'feu0',givre:'giv0',foudre:'fou0',vent:'ven1'}[k],.4);G.mains[i].el=k;choixMains();if(duo){duo.change(moiD(),false);salonH()}$(`m${i}-${k}`).focus()};
  $('rec').hidden=true}
function decorTitre(){const A=duo&&duo.ami;vue.setMoi(0);G=creer(A?[mains,A.els]:mains,12);G.lieux=[];G.terre=0;for(const j of G.js){j.p.fx=j.i?-.35:-.25;j.p.fz=1}if(A){G.js[0].p.x=-1.1;G.js[1].p.x=1.6;G.js[1].p.z=-.2}for(let i=0;i<70;i++){const x=(Math.random()-.5)*46,z=-7-Math.random()*22;G.en.push({id:i,k:['rodeur','guerrier','rodeur','mage','araignee'][i%5],x,z,r:.5,ph:Math.random(),a:Math.atan2(-z,-x),pv:1,pvm:1})}vue.nouvelle(G)}
function commence(){lance(mains,Date.now()%1e9,0)}
function lance(els,graine,moi){son.eveille();son.reg.joue=true;son.reg.titre=false;son.reg.peril=0;vue.setMoi(moi);G=creer(els,graine);G.J=G.js[moi];vue.nouvelle(G);etat='jeu';document.body.classList.toggle('tac',tactile);ouvert=null;cle='';acc=0;$('titre').hidden=true;$('hud').hidden=false;$('voile').hidden=true;$('msg').innerHTML='';$('mal').style.opacity=0;
  $('lieu').textContent=vue.TERRES[vue.terreDe(G)].n;$('lieu').className='';void $('lieu').offsetWidth;$('lieu').className='va';guide=null;$('aide').hidden=true;
  $('ul').innerHTML=ico('prisme','#fff',38)+`<small>${tactile?'':'Clic'}</small>`;$('ru').innerHTML=ico('roulade','#f6ead2',30)+`<small>${tactile?'':'Espace'}</small>`;
  if(lit('moisson-vu',0))return;ecrit('moisson-vu',1);if(!tactile)$('msg').innerHTML=`<div class="aid"><span class="tou"><kbd>Z</kbd><br><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd></span><svg viewBox="0 0 60 80" width="58"><rect x="8" y="6" width="44" height="66" rx="22" fill="#1c1420c0" stroke="#fff" stroke-width="4"/><path d="M30 8V30" stroke="#fff" stroke-width="4"/></svg><span class="tou"><kbd class="esp">Espace</kbd></span></div><div class="aid leg"><span>toi</span><span>esprits</span><span>esquive</span></div>`;else dit('Un pouce pour toi, un doigt pour les esprits');
  const m0=$('msg');setTimeout(()=>{if(m0.querySelector('.aid'))m0.innerHTML=''},6500)}
function retour(){etat='titre';son.reg.titre=true;cad=null;if(duo){duo.enJeu=false;duo.pretM=duo.pretA=false;duo.change(moiD(),false)}son.reg.joue=false;$('hud').hidden=true;$('voile').hidden=true;$('titre').hidden=false;$('mal').style.opacity=0;decorTitre();choixMains();salonH()}

/* ---------- entrées ---------- */
const T={};let roule=false,fus=false,souris=null,doigt=null,tactile=matchMedia('(pointer:coarse)').matches,joy=null;
addEventListener('keydown',e=>{if(e.repeat)return;T[e.code]=1;son.eveille();const k=e.code;
  if(etat==='jeu'){if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
    if(ouvert==='choix'){if(G.choix&&G.choix.type==='coffre'){if((k==='Space'||k==='Enter'||k==='KeyE')&&coffreClic)coffreClic();return}const n=['1','2','3','4'].indexOf(k.replace(/Digit|Numpad/,''));if(n>=0)prend(n);if(k==='KeyR')$('rel')?.click();return}
    if(k==='Tab')e.preventDefault();if(k==='Escape'||k==='KeyP'||k==='Tab'){ouvert==='pause'?reprend():!ouvert&&pause();return}
    if(!ouvert){if(k==='Space')roule=true;if(k==='KeyE')fus=true}}
  else if(etat==='titre'&&k==='Enter'&&!$('jouer').disabled&&$('voile').hidden&&document.activeElement===document.body&&!duo)commence()});
addEventListener('keyup',e=>{T[e.code]=0});addEventListener('blur',()=>{for(const k in T)T[k]=0;if(etat==='jeu'&&!cad&&!ouvert&&!G.choix&&!G.fin)pause()});
$('c').addEventListener('pointerdown',e=>{son.eveille();if(etat!=='jeu'||ouvert)return;if(e.pointerType==='mouse')return;tactile=true;if(joy&&doigt===null){doigt=e.pointerId;souris=[e.clientX,e.clientY-50];return}if(!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const j=$('joy');j.style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`;j.firstChild.style.transform=''}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){souris=[e.clientX,e.clientY];if(tactile){tactile=false}}if(e.pointerId===doigt)souris=[e.clientX,e.clientY-50];if(!joy||e.pointerId!==joy.id)return;let x=e.clientX-joy.x,y=e.clientY-joy.y;const l=Math.hypot(x,y);if(l>48){x*=48/l;y*=48/l}joy.dx=x/48;joy.dy=y/48;$('joy').firstChild.style.transform=`translate(${x}px,${y}px)`});
// n'importe quel bouton, un simple appui : le pouvoir des deux elfes
$('c').addEventListener('mousedown',e=>{if(etat!=='jeu'||ouvert||tactile||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents))return;souris=[e.clientX,e.clientY];fus=true});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId===doigt){doigt=null;souris=null}if(joy&&e.pointerId===joy.id){joy=null;$('joy').style.display='none'}});
$('ru').onpointerdown=e=>{e.stopPropagation();roule=true};$('ul').onpointerdown=e=>{e.stopPropagation();fus=true};addEventListener('contextmenu',e=>e.preventDefault());
const entree=()=>{let x=(T.KeyD||T.ArrowRight?1:0)-(T.KeyA||T.ArrowLeft?1:0),z=(T.KeyS||T.ArrowDown?1:0)-(T.KeyW||T.ArrowUp?1:0);if(joy){x=joy.dx;z=joy.dy}const v=souris?vue.vise(...souris):null;return{x,z,roule,fus,vx:v?v.x:null,vz:v?v.z:null}};

// boutons : un petit bruit au survol et au clic
{let sv=null;addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&b!==sv&&!b.disabled&&e.pointerType==='mouse')son.ui('survol',.35);sv=b});addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!(b.id||'').match(/^(m[01]-|ul$|ru$)/)&&!b.dataset.d)son.ui('clic',.6)})}
// couper ou remettre le son : bouton à l'accueil, touche M partout
function sonH(){const b=$('muet');b.innerHTML=`<svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${son.reg.muet?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>'}</svg>`;b.setAttribute('aria-label',son.reg.muet?'Remettre le son':'Couper le son');b.title=son.reg.muet?'Remettre le son (M)':'Couper le son (M)'}
$('muet').onclick=()=>{son.coupe();sonH()};addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'){if(e.repeat||/INPUT/.test(e.target.tagName))return;son.coupe();sonH();if(etat==='jeu')dit(son.reg.muet?'Son coupé':'Son remis')}});sonH();
/* ---------- fenêtres ---------- */
function ouvre(t,h){ouvert=t;son.reg.voile=t==='pause';$('msg').innerHTML='';$('dlg').innerHTML=h;$('voile').hidden=false;$('voile').scrollTop=0}
function ferme(){ouvert=null;son.reg.voile=false;$('voile').hidden=true;for(const k in T)if(k==='Space')T[k]=0;roule=fus=false}
// une carte : un emblème, un nom, la valeur avant et après
const jumeaux=()=>G.mains[0].el===G.mains[1].el;
// en clair, sans chiffres
function valeur(c){if((c.k==='main'&&PALIERS.includes(c.rang))||(c.id==='puiss'&&c.rang===2))return'<b class="ap">Évolution</b>';if(c.k==='main')return{feu:'Plus de boules de feu',givre:'Plus d’éclats de givre',foudre:'Plus de rebonds',vent:'Plus de lames de vent'}[G.mains[c.i].el];
  return{puiss:'Pouvoir plus fort',ressort:'Pouvoir plus souvent',loupe:'Zone plus grande',echo:c.rang>1?'Pouvoir répété encore une fois':'Pouvoir lancé deux fois',bulles:'Plus de bulles',coeur:'Plus de vie',bottes:'Plus rapide',roulade:c.rang>1?'Explosion plus grande':'La roulade explose'}[c.id]||'Un peu de vie'}
const EFFET={crit:'Plus de coups critiques',arm:'Moins de dégâts reçus',regen:'La vie remonte',dmg:'Plus de dégâts',pv:'Plus de vie',vit:'Plus rapide',zone:'Zone plus grande',cad:'Pouvoir plus souvent'};
const embleme=(ic,c,t=92)=>`<span class="emb"><svg class="run" viewBox="-50 -50 100 100"><circle r="47"/><circle r="38"/>${[...Array(12)].map((_,i)=>`<path d="M0 -47V-${i%3?42:38}" transform="rotate(${i*30})"/>`).join('')}</svg>${ico(ic,c,t*.55)}</span>`;
function carteH(c,i){const F=FUSIONS[cleF(G)],O=OBJETS[c.id]||PASSIFS[c.id],E=c.k==='main'?ELEMENTS[G.mains[c.i].el]:null,k=E?E.c:{coeur:'#ff6a78',bottes:'#7dffbe',roulade:'#ffb43a',bulles:'#ff9af0'}[c.id]||F.c,jm=E&&jumeaux(),mx=E?RANGMAX*(jm?2:1):O?O.max:0,rg=jm?G.mains[0].rang+G.mains[1].rang+1:c.rang;
  return`<button data-i="${i}" style="--k:${k}">${embleme(E?E.ic:O?O.ic:'soin',k)}<span class="t">${E?E.sort:c.id==='puiss'?F.n:O?O.n:'Sève'}</span><span class="val">${valeur(c)}</span><span class="pts" aria-label="rang ${rg||1} sur ${mx||1}">${[...Array(mx)].map((_,j)=>`<i class="${j<rg-1?'a':j===rg-1?'n':''}"></i>`).join('')}</span></button>`}
const caseE=k=>{const p=G.eq[k];return p?`<div class="e" title="${p.n}" style="--k:${RARETES[p.rar].c}">${ico(EQUIP[k].ic,'currentColor',26)}</div>`:`<div class="e v">${ico(EQUIP[k].ic,'currentColor',24)}</div>`};
const effets=p=>Object.keys(p.st).map(k=>EFFET[k]).join(', ');
/* ---------- coffre : la roulette. Rien à décider, on regarde tomber sa pièce ---------- */
let coffreClic=null;
function coffreH(C){const p=C.piece,q=RARETES[p.rar],K=Object.keys(RARETES),rg=K.indexOf(p.rar),S=Object.keys(EQUIP),W=132,N=46,G0=38,al=L=>L[Math.floor(Math.random()*L.length)];
  // la bande suit les vraies chances de ce coffre ; les voisines de la pièce sont tirées comme les autres
  const tire=()=>{let r=Math.random()*100;for(const k of K){r-=RARETES[k].p[C.src];if(r<=0)return k}return'commun'},T=[...Array(N)].map((_,i)=>i===G0?[p.slot,p.rar]:[al(S),tire()]);
  ouvre('choix',`<div id="rou" style="--k:#8a7458"><div class="fen"><div class="ban">${T.map(([s,r])=>`<span class="cas r-${r}" style="--c:${RARETES[r].c}">${ico(EQUIP[s].ic,RARETES[r].c,62)}</span>`).join('')}</div><i class="rep"></i></div><div class="gain" style="--k:${q.c}"><p class="rar">${q.n}</p><p class="t">${p.n}</p><p class="eff">${Object.keys(p.st).map(k=>`<b>${EFFET[k]}</b>`).join('')}</p>${p.pouv?`<p class="pou">${p.pouv}</p>`:''}${C.mieux?'':`<p class="sec">Tu as déjà mieux : <b>un peu de vie en échange</b></p>`}</div></div>`);
  const R=$('rou'),ban=R.querySelector('.ban'),fen=R.querySelector('.fen'),dur=2100+rg*380,deb=performance.now(),fin=G0*W+W/2+(Math.random()-.5)*W*.72;let der=-1,fini=false;garde=1e15;
  const pose=x=>{ban.style.transform=`translateX(${fen.clientWidth/2-x}px)`};
  const revele=()=>{if(fini)return;fini=true;pose(G0*W+W/2);R.className='ok g'+rg;R.style.setProperty('--k',q.c);ban.children[G0].classList.add('elu');garde=performance.now()+350;
    son.ui('butin'+rg,[.55,.7,.9,1][rg]);const n=[10,24,60,150][rg],b=document.createElement('div');b.className='conf';b.innerHTML=[...Array(n)].map(()=>{const a=Math.random()*6.283,l=(130+Math.random()*330)*(1+rg*.22);return`<i style="--x:${Math.cos(a)*l}px;--y:${Math.sin(a)*l*.75-60}px;--r:${Math.random()*900-450}deg;background:${Math.random()<.35?'#fff6dc':q.c};animation-duration:${.8+Math.random()*(.6+rg*.35)}s"></i>`}).join('');R.append(b)};
  (function tour(){if(!R.isConnected||fini)return;const k=Math.min(1,(performance.now()-deb)/dur),e=1-Math.pow(1-k,3.6),x=W*2+(fin-W*2)*e,c=Math.floor(x/W);pose(x);if(c!==der){der=c;son.cran(k);R.style.setProperty('--k',RARETES[T[c]?.[1]]?.c||q.c)}if(k<1)requestAnimationFrame(tour);else setTimeout(revele,260)})();
  coffreClic=()=>{if(!fini){if(performance.now()-deb>450)revele()}else if(performance.now()>garde){coffreClic=null;prend(0)}}}
$('voile').addEventListener('pointerdown',()=>{if(coffreClic&&G&&G.choix&&G.choix.type==='coffre')coffreClic()});
function choixH(){const C=G.choix;$('dlg').onclick=null;if(C.type==='coffre'){coffreH(C);return}
  if(C.type==='niveau')ouvre('choix',`<div class="ca">${C.cartes.map(carteH).join('')}</div>${G.relances?`<div class="r"><button id="rel" aria-label="Autres choix, reste ${G.relances}">${ico('roulade','currentColor',24)} ${G.relances}</button></div>`:''}`);
  else if(C.type==='forme'||C.type==='pouvoir'){const p=C.type==='pouvoir',k=p?FUSIONS[cleF(G)].c:ELEMENTS[C.el].c,T=p?POUVOIRS:FORMES[C.el];ouvre('choix',`${p?'':`<img class="porE" src="${vue.portraits[C.el].buste}" alt="">`}<h2 class="evo" style="--k:${k}">${p?FUSIONS[cleF(G)].n:`Esprit de ${ELEMENTS[C.el].n.toLowerCase()}`}</h2><div class="ca evol">${C.cartes.map((f,i)=>`<button data-i="${i}" style="--k:${k}">${embleme(T[f].ic,k,118)}<span class="t">${T[f].n}</span><span class="val">${T[f].d}</span></button>`).join('')}</div>`);son.ui('pret',.6)}
  else{const E=ELEMENTS[C.el],pion=(k,neuf)=>`<span class="pi${neuf?' neuf':''}" style="--k:${ELEMENTS[k].c}"><img src="${vue.portraits[k].tete}" alt="${ELEMENTS[k].n}"></span>`,carte=(i,a,b,n)=>{const F=FUSIONS[paire(a,b)];return`<button data-i="${i}" style="--k:${F.c}">${embleme(F.ic,F.c)}<span class="t">${F.n}</span><span class="duo">${pion(a,n===0)}${pion(b,n===1)}</span><span class="val">${n<0?'Garder':`${ELEMENTS[G.mains[n].el].n} <i>→</i> <b class="ap" style="color:${E.c}">${E.n}</b>`}</span></button>`},[a,b]=G.mains.map(m=>m.el);
    ouvre('choix',`<h2 style="color:${E.c}">Pierre de ${E.n.toLowerCase()}</h2><div class="ca">${a===C.el||(a===b&&G.mains[1].rang<G.mains[0].rang)?'':carte(0,C.el,b,0)}${b===C.el||(a===b&&G.mains[1].rang>=G.mains[0].rang)?'':carte(1,a,C.el,1)}${carte(-1,a,b,-1)}</div>`)}
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b)prend(+b.dataset.i)};if($('rel'))$('rel').onclick=e=>{e.stopPropagation();if(cad){if(performance.now()<garde)return;repond('r')}else{relance(G);choixH()}}}
let garde=0;
function prend(i){if(!G.choix||performance.now()<garde||i>=G.choix.cartes.length||(i<0&&G.choix.type==='niveau'))return;if(cad)repond(i);else choisir(G,i);ferme();cle=''}
// à deux, un choix part comme une commande : les deux ordinateurs l'appliquent au même instant
function repond(c){choixD={c,n:G.nc};fait=G.nc;ferme()}
const reglages=()=>`<div><h3>Son</h3><label>Effets <input id="r-v" type="range" min="0" max="1" step=".05" value="${son.reg.v}"></label><label>Musique <input id="r-m" type="range" min="0" max="1" step=".05" value="${son.reg.m}"></label></div><div><h3>Affichage</h3><label>Force de mes effets <input id="r-e" type="range" min=".25" max="1.1" step=".05" value="${lit('moisson-effets',.7)}"></label><label>Secousses <input id="r-s" type="range" min="0" max="1.4" step=".1" value="${lit('moisson-secousses',1)}"></label></div>`;
function lieReg(){for(const[i,k]of[['r-v','v'],['r-m','m']])if($(i))$(i).oninput=e=>{son.reg[k]=+e.target.value;son.garde()};if($('r-s'))$('r-s').oninput=e=>{ecrit('moisson-secousses',+e.target.value);vue.secousses(+e.target.value)};if($('r-e'))$('r-e').oninput=e=>{ecrit('moisson-effets',+e.target.value);vue.intensite(+e.target.value)}}
const grimoire=()=>`<div><h3>Les dix pouvoirs</h3><div class="li">${Object.entries(FUSIONS).map(([k,F])=>{const[a,b]=k.split('+');return`<div>${ico(F.ic,F.c,38)}<b>${F.n}</b><span>${ELEMENTS[a].n} + ${ELEMENTS[b].n.toLowerCase()}. ${F.d}.</span></div>`}).join('')}</div></div>
 <div><h3>Le sort de chaque esprit</h3><div class="li">${Object.values(ELEMENTS).map(e=>`<div>${ico(e.ic,e.c,38)}<b>${e.sort}</b><span>${e.d}.</span></div>`).join('')}</div></div>`;
const regle='<div><h3>Comment jouer</h3><p>Tu te déplaces avec ZQSD ou les flèches, et tu esquives avec Espace. Tu ne frappes pas : tes deux esprits s’en chargent, dans tous les sens.</p><p style="margin-top:8px">Ils volent vers ta souris, sans cliquer. Près de toi, ils te protègent. Envoyés vite à travers la horde, ils tranchent ce qu’ils touchent. Ils ramassent aussi l’expérience.</p><p style="margin-top:8px">L’anneau autour de ta souris montre leur charge. Quand les esprits fusionnent en une boule de lumière, un clic lance leur pouvoir commun. Attends encore et il se surcharge, jusqu’au double.</p><p style="margin-top:8px">Tout ce qui est rouge te vise, toi : écarte-toi ou roule. Une roulade au bon moment recharge tes esprits.</p><p style="margin-top:8px">En montant de rang, tes esprits et leur pouvoir évoluent : à toi de choisir leur forme.</p><p style="margin-top:8px">Passe tes esprits sur les bulles pour les attraper : gel, explosion, furie, aimant ou soin. Seul le pouvoir commun ferme les failles rouges. Marche sur une pierre d’élément pour changer un de tes esprits. Sur téléphone, un pouce te déplace et un autre doigt guide les esprits.</p></div>';
const monBuild=()=>`<div><h3>Tes esprits</h3><div class="sl">${G.mains.map((m,i)=>{const E=ELEMENTS[m.el];return`<div style="--k:${E.c}">${ico(E.ic,E.c,40)}<b>${E.sort}</b><small>${cote[i]}, rang ${m.rang} sur 6</small><span>${m.f.length?m.f.map(f=>`<b class="fo">${FORMES[m.el][f].n}</b> ${FORMES[m.el][f].d}`).join('<br>'):E.d+'.'}</span></div>`}).join('')}${(F=>`<div style="--k:${F.c}">${ico(F.ic,F.c,40)}<b>${F.n}</b><small>Pouvoir commun</small><span>${G.pf?`<b class="fo">${POUVOIRS[G.pf].n}</b> ${POUVOIRS[G.pf].d}`:F.d+'.'}</span></div>`)(FUSIONS[cleF(G)])}</div></div>
 <div><h3>Ton équipement</h3><div class="sl">${Object.keys(EQUIP).map(k=>{const p=G.eq[k],c=p?RARETES[p.rar].c:'#6a5868';return`<div style="--k:${c}">${ico(EQUIP[k].ic,c,34)}<b>${p?p.n:EQUIP[k].n}</b><small>${p?RARETES[p.rar].n:'Vide'}</small>${p?`<span>${effets(p)}</span>`:''}${p&&p.pouv?`<span style="color:#ffe2a8">${p.pouv}</span>`:''}</div>`}).join('')}</div></div>
 ${Object.keys(G.obj).length+Object.keys(G.pas).length?`<div><h3>Objets et talents</h3><div class="li">${[...Object.entries(G.obj).map(([k,n])=>[OBJETS[k],n]),...Object.entries(G.pas).map(([k,n])=>[PASSIFS[k],n])].map(([o,n])=>`<div>${ico(o.ic,'#d9b98c',32)}<b>${o.n}, rang ${n}</b><span>${o.d}</span></div>`).join('')}</div></div>`:''}`;
const chances=()=>`<div><h3>Chances des coffres</h3><div class="st">${Object.values(RARETES).map(r=>`<p style="color:${r.c}"><b class="t">${r.p.coffre} %</b>${r.n}</p>`).join('')}</div><p>Les Veuves d’ocre donnent un meilleur butin. Grondecorne donne toujours de l’épique ou du légendaire.</p></div>`;
function pause(){if(etat!=='jeu'||G.fin||ouvert)return;ouvre('pause',`<h2>Pause</h2><div class="r"><button class="go" id="rep">Reprendre</button><button id="aba">Quitter la partie</button></div><div class="pn">${monBuild()}${reglages()}${regle}${grimoire()}${chances()}</div>`);$('dlg').onclick=null;$('rep').onclick=reprend;$('aba').onclick=()=>{ferme();if(cad){duo.ferme();duo=null}retour()};lieReg()}
function reprend(){ferme()}
$('pau').onclick=pause;$('jouer').onclick=()=>duo?duoPret():commence();$('gri1').onclick=()=>{ouvre('gri',`<h2>Grimoire</h2><div class="pn">${regle}${grimoire()}${chances()}${reglages()}</div><button class="go" id="fer">Fermer</button>`);$('dlg').onclick=null;$('fer').onclick=ferme;lieReg()};
function fin(){const V0=duosV(),v=G.fin==='victoire',D2=!!cad,R=lit('moisson-record3',{}),cl=D2?'duo':paire(...mains),a=R[cl],bat=!a||(v&&!a.v)||(v===!!a.v&&(v?G.t<a.t:G.t>a.t));if(bat){R[cl]={t:G.t,tues:G.tues,v};ecrit('moisson-record3',R)}
  const D=Object.entries(G.degats).sort((a,b)=>b[1]-a[1]).slice(0,7),mx=D[0]?.[1]||1;son.reg.joue=false;son.reg.boss=false;son.reg.peril=0;if(v)son.ui('butin3',1);
  const cg=cleF(G),F=FUSIONS[cg],neuf=v&&!V0[cg],V=lit('moisson-duos',{});if(v){V[cg]=1;ecrit('moisson-duos',V)}const n=Object.keys(duosV()).length,rest=DUREE-G.t;
  const sous=v?(neuf?(n>=10?'Les dix duos ont vaincu. Tu as tout moissonné !':`Nouveau duo vainqueur : ${n} sur 10`):'Encore une belle moisson'):G.phase==='final'?`Grondecorne avait encore ${Math.max(1,Math.round(100*(G.boss?G.boss.pv/G.boss.pvm:1)))} % de sa vie`:rest<90?'Tu y étais presque !':`Grondecorne arrivait dans ${mn(rest)}`;
  ouvre('fin',`<h2>${v?'Grondecorne est tombé':D2?'Vous êtes tombés':'Tu es tombé'}</h2><p class="sous">${sous}</p><div class="pn bilan" style="--k:${F.c}"><div class="heros">${G.mains.map(m=>`<figure style="--k:${ELEMENTS[m.el].c}"><img src="${vue.portraits[m.el].buste}" alt="Esprit de ${ELEMENTS[m.el].n.toLowerCase()}"><figcaption>${m.f.length?m.f.map(f=>FORMES[m.el][f].n).join('<br>'):ELEMENTS[m.el].sort}</figcaption></figure>`).join('')}<b class="t">${F.n}</b>${G.pf?`<span>${POUVOIRS[G.pf].n}</span>`:''}</div><div class="cote"><div class="st"><p><b class="t">${mn(G.t)}</b>${bat?'Nouveau record':'de survie'}</p><p><b class="t">${G.tues.toLocaleString('fr-FR')}</b>ennemis</p><p><b class="t">${G.niv}</b>niveau</p><p><b class="t">${G.fermees}</b>faille${G.fermees>1?'s fermées':' fermée'}</p></div><div class="dg">${D.slice(0,5).map(([k,d])=>`<div><span>${SORTS[k].n}</span><i style="width:${Math.max(2,d/mx*100)}%;--k:${SORTS[k].c}"></i></div>`).join('')}</div></div></div><div class="r"><button class="go" id="enc">Rejouer</button><button id="ret">Changer d’esprits</button><button id="par">Défier un ami</button></div>`);
  $('par').onclick=()=>{const u='https://moisson-dos.onrender.com/',t=v?`J’ai vaincu Grondecorne en ${mn(G.t)} avec ${F.n} dans Moisson d’os. À toi !`:`J’ai tenu ${mn(G.t)} et abattu ${G.tues} ennemis avec ${F.n} dans Moisson d’os. Tu fais mieux ?`,b=$('par');if(tactile&&navigator.share){navigator.share({title:'Moisson d’os',text:t,url:u}).catch(()=>{});return}(navigator.clipboard?navigator.clipboard.writeText(t+' '+u):Promise.reject()).then(()=>b.textContent='Message copié',()=>prompt('Message à envoyer',t+' '+u))};
  $('dlg').onclick=null;if(D2){$('enc').remove();$('ret').textContent='Retour au salon';$('ret').className='go'}else $('enc').onclick=commence;$('ret').onclick=retour}

/* ---------- conseils des premières parties ---------- */
let guide=null,vuG=0;const su=lit('moisson-su',{}),proche=(L,r)=>L.some(o=>Math.hypot(o.x-G.p.x,o.z-G.p.z)<r);
const CONSEILS=[
 ['rouge',()=>G.dg.some(d=>Math.hypot(d.x-G.p.x,d.z-G.p.z)<d.r+.6),()=>vuG>2.5,()=>`<b style="color:#ff6a78">Rouge = danger.</b> ${tactile?'Sors de là':'Sors de là ou roule avec <kbd>Espace</kbd>'}`],
 ['clic',()=>pret(G)>=1,()=>G.fusions>0,()=>`${tactile?'Le bouton rond':'<kbd>Clic</kbd>'} <b>lance le pouvoir de tes deux esprits</b>`],
 ['faille',()=>proche(G.failles,16)&&pret(G)>=1,()=>G.fermees>0,()=>`<b style="color:#ff6a78">Une faille !</b> Lance ton pouvoir dessus pour la fermer`],
 ['bulle',()=>proche(G.bul,14),()=>vuG>4,()=>'Passe tes esprits sur <b>la bulle</b> pour l’attraper'],
 ['pierre',()=>proche(G.lieux.filter(l=>l.k==='pierre'&&!l.pris),9),()=>vuG>4,()=>'Marche sur <b>la pierre</b> pour changer un de tes esprits']];
function conseils(dt){const a=$('aide');if(guide){vuG+=dt;if(guide[2]()||vuG>14){su[guide[0]]=(su[guide[0]]||0)+(vuG>14?.5:1);ecrit('moisson-su',su);guide=null;a.hidden=true;vuG=-1.2}return}
  if(vuG<0){vuG+=dt;return}if(G.t<4||G.fin||G.p.mort||$('msg').querySelector('.aid'))return;guide=CONSEILS.find(c=>!((su[c[0]]||0)>=1)&&c[1]())||null;if(guide){vuG=0;a.innerHTML=guide[3]();a.hidden=false}}

/* ---------- interface de jeu ---------- */
function dit(...L){L.forEach((t,i)=>setTimeout(()=>{const d=document.createElement('div');d.textContent=t;$('msg').append(d);while($('msg').children.length>3)$('msg').firstChild.remove();setTimeout(()=>d.style.opacity=0,2600);setTimeout(()=>d.remove(),3200)},i*900))}
function annonces(){for(const e of G.ev){const[k,a]=e;if(e.J&&e.J!==G.J&&(k==='blesse'||k==='releve'))continue;if(k==='tombe'&&G.js.length>1&&!G.fin)dit(e.J===G.J?'Tu es à terre':`${vue.noms[e.J.i]} est à terre`);if(k==='releve')dit('Orvane te relève');
  if(k==='faille'&&!G.fermees&&G.failles.length<2)dit('Une faille s’ouvre');if(k==='final')dit('Grondecorne vient te chercher');if(k==='reveil')dit('Grondecorne se réveille');if(k==='blesse')mal=Math.min(1,mal+.45)}}
let mal=0,hT=0;const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const NL={coffre:['#ffd257','Coffre'],pierre:['#c9a6ff','Pierre'],source:['#5fe0c8','Source'],repaire:['#ff7a4a','Repaire']};
function hud(dt){const p=G.p,S=G.S;mal=Math.max(0,mal-dt*2);$('mal').style.opacity=Math.max(mal*.8,p.pv/S.pv<.3?.35+.15*Math.sin(performance.now()/180):0);
  $('pv').firstChild.style.transform=`scaleX(${p.pv/S.pv})`;txt($('pv').lastChild,`${Math.ceil(p.pv)} / ${S.pv}`);
  const q=pret(G),u=$('ul'),F=FUSIONS[cleF(G)];u.style.setProperty('--k',F.c);u.style.setProperty('--p',Math.min(1,q)*100);u.classList.toggle('ok',q>=1);
  $('ru').style.setProperty('--p',p.charges>=2?100:p.charges*50+50*(1-Math.max(0,p.rech)/S.rech));
  fleches();conseils(dt);hT-=dt;if(hT>0)return;hT=.12;
  txt($('tps').firstChild,G.phase==='final'?mn(G.t):mn(DUREE-G.t));txt($('tps').lastChild,G.phase==='final'?'Abats Grondecorne':`${G.tues} ennemis`);
  const b=G.boss;$('bs').hidden=!b||b.dort;if(b){txt($('bs').firstChild,b.final?'Grondecorne enragé':'Grondecorne');$('bs').lastChild.firstChild.style.transform=`scaleX(${Math.max(0,b.pv/b.pvm)})`}
  son.reg.boss=G.phase==='final'||!!(b&&!b.dort);son.reg.peril=!p.mort&&p.pv/S.pv<.28?1:0;son.reg.force=G.phase==='final'||(b&&!b.dort)?1:Math.min(.95,G.t/DUREE+G.encercle*.012);
  const k=JSON.stringify([G.mains.map(m=>[m.el,m.rang]),G.obj,G.pas,Object.values(G.eq).map(p=>p.n)]);if(k!==cle){cle=k;
    $('eq').innerHTML=Object.keys(EQUIP).map(caseE).join('');}
  carte()}
function carte(){const g=$('carte').getContext('2d'),p=G.p,Z=164,e=Z/46;g.clearRect(0,0,328,328);g.save();g.beginPath();g.arc(Z,Z,Z-3,0,7);g.fillStyle='#1c1420c8';g.fill();g.clip();g.strokeStyle='#8a7458';g.lineWidth=5;g.beginPath();g.arc(Z-p.x*e,Z-p.z*e,RAYON*e,0,7);g.stroke();g.fillStyle='#ff8f7a90';for(const n of G.en){if(n.boss||n.elite)continue;g.fillRect(Z+(n.x-p.x)*e-2,Z+(n.z-p.z)*e-2,4,4)}
  const pt=(x,z,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(Z+(x-p.x)*e,Z+(z-p.z)*e,r,0,7);g.fill()};for(const L of G.lieux)if(!L.pris)pt(L.x,L.z,L.el?ELEMENTS[L.el].c:NL[L.k][0],L.k==='repaire'?13:8);for(const f of G.failles)pt(f.x,f.z,'#ff1f45',15);for(const n of G.en)if(n.boss||n.elite)pt(n.x,n.z,'#ff4a2a',11);for(const j of G.js)if(j!==G.J)pt(j.p.x,j.p.z,j.p.mort?'#9be88a':'#7fc4ff',10);pt(p.x,p.z,'#fff',7);g.restore();g.strokeStyle='#5a4358';g.lineWidth=5;g.beginPath();g.arc(Z,Z,Z-3,0,7);g.stroke()}
// flèches vers les lieux les plus utiles
function fleches(){const p=G.p,C=[];const pl=k=>G.lieux.filter(l=>l.k===k&&!l.pris).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];for(const f of G.failles)C.push([f.x,f.z,'#ff4a66','Faille']);for(const j of G.js)if(j!==G.J)C.push([j.p.x,j.p.z,j.p.mort?'#9be88a':'#7fc4ff',vue.noms[j.i]]);for(const k of['pierre','coffre','repaire'])if((k!=='repaire'||(G.t>150&&!G.boss))&&(k!=='pierre'||G.failles.length<2)){const l=pl(k);l&&C.push([l.x,l.z,l.el?ELEMENTS[l.el].c:NL[k][0],l.el?ELEMENTS[l.el].n:NL[k][1]])}if(p.pv<G.S.pv*.5){const l=pl('source');l&&C.push([l.x,l.z,...NL.source])}const b=G.boss;if(b)C.push([b.x,b.z,'#ff4a2a',b.dort?'Repaire':'Grondecorne']);
  const f=$('fl');while(f.children.length<C.length)f.insertAdjacentHTML('beforeend','<b><svg viewBox="0 0 26 26" width="26"><path d="M13 2l9 20-9-5-9 5z" stroke="#1c1420" stroke-width="2"/></svg><span></span></b>');
  [...f.children].forEach((n,i)=>{const c=C[i];if(!c){n.hidden=true;return}const s=vue.ecran(c[0],c[1]),W=innerWidth,H=innerHeight,m=46;let x=s.x,y=s.y;const dedans=!s.d&&x>m&&x<W-m&&y>90&&y<H-90;n.hidden=dedans;if(dedans)return;const dx=c[0]-p.x,dz=c[1]-p.z,d=Math.hypot(dx,dz),k=Math.min((W/2-m)/Math.abs(dx/d||1e-6),(H/2-165)/Math.abs(dz/d||1e-6));x=W/2+dx/d*k;y=H/2+dz/d*k;n.style.transform=`translate(${x}px,${y}px)`;n.style.color=c[2];n.firstChild.style.transform=`rotate(${Math.atan2(dx,-dz)}rad)`;n.firstChild.firstChild.setAttribute('fill',c[2]);txt(n.lastChild,c[3]+' '+Math.round(d))})}

/* ---------- boucle ---------- */
let image=0;
function boucle(t){requestAnimationFrame(boucle);image=performance.now();const dt=Math.min(.05,(t-der)/1000||0);der=t;if(!G)return;
  if(etat==='titre'){for(const e of G.en)e.ph+=dt*.5;vue.dessine(G,dt,'titre');return}
  if(ouvert==='choix'&&!G.choix)ferme();
  if(cad){avance(dt);if(!cad)return;if(G.ev.length)annonces();vue.lisse(G,acc*60,()=>vue.dessine(G,dt,'jeu'));vue.mesure(dt);hud(dt);etatDuo();
    if(G.choix&&G.nc!==fait&&ouvert!=='choix'&&!G.fin){garde=performance.now()+450;choixH()}if(G.fin&&G.finT<=0&&ouvert!=='fin')fin();return}
  if(!ouvert){acc+=dt*vue.ralenti();const I=entree();let n=0;while(acc>=1/60&&n<4){vue.marque(G);step(G,I,1/60);I.roule=I.fus=false;roule=fus=false;acc-=1/60;n++}if(n>=4)acc=0;
    if(G.ev.length)annonces();vue.lisse(G,acc*60,()=>vue.dessine(G,dt*vue.ralenti(),'jeu'));vue.mesure(dt);hud(dt);
    if(G.choix){garde=performance.now()+450;choixH()}
    if(G.fin&&G.finT<=0)fin()}}

/* ---------- à deux ---------- */
let duo=null,cad=null,choixD=null,fait=-1,tardif=0,dernierPas=0;
const EMBARQUE=/claude/.test(location.hostname)||location.hostname.endsWith('usercontent.com'),moiD=()=>({nom:lit('moisson-nom','')||'Joueur',els:mains}),arr=v=>Math.round(v*100)/100;
function commande(){const I=entree(),o={x:arr(I.x),z:arr(I.z),vx:I.vx==null?null:arr(I.vx),vz:I.vz==null?null:arr(I.vz),roule:I.roule&&!ouvert,fus:I.fus&&!ouvert};if(ouvert)o.x=o.z=0;roule=fus=false;if(choixD){o.c=choixD.c;o.n=choixD.n;choixD=null}return o}
const seulement=i=>({...i,roule:false,fus:false,c:null});
function avance(dt){const T1=1/60;acc=Math.min(acc+dt*cad.rythme(),.12);
  for(let n=0;acc>=T1&&n<7;n++){if(cad.k===0){if(cad.aPoser())cad.pose(commande());if(!cad.pret()){cad.manque();acc=Math.min(acc,T1);break}cad.note()}
    const m=duo.hote?0:1,A=cad.moi[cad.g],B=cad.lui[cad.g],a=m?B:A,b=m?A:B;vue.marque(G);step(G,cad.k?[seulement(a),seulement(b)]:[a,b],T1);acc-=T1;
    if(++cad.k>=cad.N){cad.k=0;cad.moi[cad.g-120]=cad.lui[cad.g-120]=undefined;cad.g++;if(cad.g%60===0)cad.controle(cad.g,empreinte(G));tardif=0}}
  G.J=G.js.find(j=>j.i===(duo.hote?0:1))||G.js[0];if(cad.k===0&&!cad.pret()){tardif+=dt;if(performance.now()-cad.der>60)cad.expedie()}
  if(cad.divergence){finDuo('Vos deux parties ne sont plus d’accord. La partie s’arrête là.');}}
function etatDuo(){const a=$('attd'),o=G.js.find(j=>j!==G.J),nom=o?vue.noms[o.i]:'';let t='';if(tardif>1.2)t=`Connexion avec ${nom} perdue, on attend…`;else if(o&&o.choix&&!(G.choix&&G.nc!==fait)&&!G.fin)t=o.choix.type==='coffre'?`${nom} ouvre son coffre`:`${nom} choisit`;a.hidden=!t;if(t)txt(a,t)}
function finDuo(m){ferme();cad=null;$('attd').hidden=true;retour();salonH(m)}
// l'ami est parti : on finit la partie seul
function seulEnJeu(a){const moi=G.js.find(j=>j.i===(duo.hote?0:1));for(const j of G.js)if(j!==moi)j.p.mort=true;G.js=[moi];G.J=moi;if(moi.p.mort){moi.p.mort=false;moi.p.pv=moi.S.pv*.5;moi.p.inv=2}vue.partis(moi.i);cad=null;fait=-1;choixD=null;acc=0;$('attd').hidden=true;duo.ferme(false);duo=null;history.replaceState(null,'',location.pathname);dit(`${a.nom} est parti, tu continues seul`)}
function surDuo(e,x){
  if(e==='jeu'){cad&&cad.recoit(x);return}
  if(e==='parti'){if(etat==='jeu'&&cad){if(G.fin){finDuo(`${x.nom} est parti`)}else seulEnJeu(x);return}decorTitre();salonH(`${x.nom} est parti`);return}
  if(e==='go'&&!duo.hote&&etat==='titre'){pars(x);return}
  if(e==='ami'&&etat==='titre'){decorTitre();son.ui('niveau',.7)}
  if(e==='etat')duo.etat=x;if(etat==='titre'){salonH();if(duo&&duo.hote&&duo.pretM&&duo.pretA&&duo.mode)depart()}}
function depart(){const d=duo.mode==='direct',N=d?2:4,D=Math.max(d?2:2,Math.min(d?6:5,Math.ceil((duo.ping/2+12)/(N*1000/60)))),x={g:Math.floor(Math.random()*1e9),N,D,els:[mains,duo.ami.els]};
  // l'annonce peut se perdre : on la répète tant que l'autre n'a pas commencé à jouer
  let n=0;const D0=duo,t=setInterval(()=>{if(D0!==duo||!cad||cad.acq>=D||n++>12)clearInterval(t);else D0.dire('go',x)},500);duo.dire('go',x);pars(x)}
function pars(x){const ok=e=>Array.isArray(e)&&e.length===2&&e.every(k=>ELEMENTS[k]);if(!Array.isArray(x.els)||!x.els.every(ok)||x.els.length!==2)return;const N=x.N===4?4:2,D=Math.max(1,Math.min(8,x.D|0));vue.noms[duo.hote?0:1]=moiD().nom;vue.noms[duo.hote?1:0]=duo.ami.nom;$('voile').hidden=true;duo.enJeu=true;choixD=null;fait=-1;tardif=0;lance(x.els,x.g|0,duo.hote?0:1);cad=new Cadence(duo,N,D)}
function duoPret(){if(!duo.ami)return;duo.pretM=!duo.pretM;duo.change(moiD(),duo.pretM);salonH();if(duo.hote&&duo.pretM&&duo.pretA&&duo.mode)depart()}
function ouvreSalon(code,hote){son.eveille();if(duo)duo.ferme();duo=new Duo(code,hote,moiD(),surDuo);duo.etat='connexion';history.replaceState(null,'','?salon='+code+(new URLSearchParams(location.search).get('relais')?'&relais='+encodeURIComponent(new URLSearchParams(location.search).get('relais')):''));salonH()}
function quitteSalon(){if(duo)duo.ferme();duo=null;history.replaceState(null,'',location.pathname);decorTitre();salonH()}
const TX={connexion:'Connexion…',attente:'Envoie le lien à ton ami',cherche:'Recherche de la partie…',plein:'Cette partie est déjà complète',refus:'Le serveur refuse la connexion',perdu:'Connexion au serveur perdue'};
// le salon, sous le choix des elfes
function salonH(msg){const S=$('salon'),J=$('jouer');if(etat!=='titre')return;S.hidden=false;if(EMBARQUE){S.innerHTML='<p>À deux : <a href="https://moisson-dos.onrender.com" target="_blank" rel="noopener">moisson-dos.onrender.com</a></p>';return}
  if(!duo){J.textContent='Jouer seul';J.classList.remove('att');S.innerHTML=`<div class="r"><button id="s-c">Jouer à deux</button><input id="s-k" maxlength="6" placeholder="Code" aria-label="Code de la partie" autocomplete="off" spellcheck="false"><button id="s-r">Rejoindre</button></div>${msg?`<p></p>`:''}`;if(msg)S.lastChild.textContent=msg;
    $('s-c').onclick=()=>ouvreSalon(nouveauCode(),true);const r=()=>{const c=$('s-k').value.toUpperCase().trim();if(codeOk(c))ouvreSalon(c,false);else{$('s-k').focus();$('s-k').classList.add('faux')}};$('s-r').onclick=r;$('s-k').oninput=()=>$('s-k').classList.remove('faux');$('s-k').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')r()};return}
  const A=duo.ami,actif=document.activeElement?.id==='s-n';if(actif)return majSalon(msg);
  J.disabled=!A;S.innerHTML=`<div class="duos"><div class="jo"><input id="s-n" maxlength="14" aria-label="Ton nom" autocomplete="off" spellcheck="false"><span class="pe"></span><b></b></div><div class="jo"><span class="no"></span><span class="pe"></span><b></b></div></div><div class="r"><button id="s-l">Copier le lien</button><span class="code"></span><button id="s-q">Quitter</button></div><p></p>`;
  $('s-n').value=lit('moisson-nom','');$('s-n').placeholder='Ton nom';$('s-n').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()};$('s-n').onchange=e=>{ecrit('moisson-nom',nomPropre(e.target.value)==='Ton ami'?'':nomPropre(e.target.value));duo.change(moiD(),duo.pretM)};
  $('s-q').onclick=quitteSalon;$('s-l').onclick=()=>{const u=location.origin+location.pathname+'?salon='+duo.code,b=$('s-l');(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>b.textContent='Lien copié',()=>{prompt('Lien de la partie',u)})};majSalon(msg)}
function majSalon(msg){const S=$('salon'),A=duo.ami,J=$('jouer'),[a,b]=S.querySelectorAll('.jo'),pe=e=>e.map(k=>ico(ELEMENTS[k].ic,ELEMENTS[k].c,26)).join('');J.disabled=!A||!duo.mode;J.textContent=!A?'En attente':!duo.mode?'Connexion…':duo.pretM?'Annuler':'Prêt';J.classList.toggle('att',duo.pretM);
  a.querySelector('.pe').innerHTML=pe(mains);a.querySelector('b').textContent=duo.pretM?'Prêt':'';b.classList.toggle('vide',!A);b.querySelector('.no').textContent=A?A.nom:'…';b.querySelector('.pe').innerHTML=A&&A.els.every(k=>ELEMENTS[k])?pe(A.els):'';b.querySelector('b').textContent=A&&duo.pretA?'Prêt':'';S.querySelector('.code').textContent=duo.code;S.lastElementChild.textContent=msg||(A?(duo.mode==='relais'?'Liaison par le serveur : un peu plus de délai':''):TX[duo.etat]||'')}
// l'écran n'est plus dessiné (autre fenêtre, autre onglet) : la partie continue pour l'autre joueur
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));w.onmessage=()=>{const t=performance.now(),dt=Math.min(.2,(t-dernierPas)/1000);dernierPas=t;if(cad&&etat==='jeu'&&t-image>180){avance(dt);if(G.ev.length>400)G.ev.length=0}}}catch{}
addEventListener('pagehide',()=>duo&&duo.ferme());
vue.charge($('c'),$('n'),k=>$('bar').firstChild.style.width=k*100+'%').then(()=>{vue.intensite(lit('moisson-effets',.7));if(lit('moisson-secousses',null)!==null)vue.secousses(lit('moisson-secousses',1));decorTitre();choixMains();$('jouer').disabled=false;$('jouer').textContent='Jouer';{const c=(new URLSearchParams(location.search).get('salon')||'').toUpperCase();if(!EMBARQUE&&codeOk(c))ouvreSalon(c,false);else salonH()}$('bar').hidden=true;requestAnimationFrame(boucle);window.jeu={get G(){return G},get duo(){return duo},get cad(){return cad},vue,commence,pret:true}}).catch(e=>{console.error(e);$('jouer').textContent='Chargement impossible';$('bar').hidden=true;$('rec').hidden=false;$('rec').textContent='Une partie du jeu n’est pas arrivée. Recharge la page pour réessayer.'});
