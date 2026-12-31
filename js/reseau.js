// Jouer de deux à quatre. Tous les ordinateurs font tourner la même partie et ne s'échangent que leurs commandes.
// 1. un salon public Supabase sert à se trouver ; 2. une liaison directe entre chaque paire de navigateurs prend le relais ;
// 3. si elle est impossible (réseau d'entreprise…), les commandes passent par le salon.
import {ANNUAIRE} from './annuaire.js';
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const nouveauCode=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(x=>ALPHA[x%ALPHA.length]).join('');
export const codeOk=c=>typeof c==='string'&&/^[A-HJ-NP-Z2-9]{6}$/.test(c);
export const nomPropre=n=>String(n||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14)||'Ton ami';

// annonces du salon : protocole Phoenix de Supabase Realtime
class Salon{
  constructor(code,recu,etat){this.sujet='realtime:moisson-'+code;this.ref=1;this.recu=recu;this.etat=etat;this.vif=false;this.fini=false;this.attente=[];this.ouvre()}
  ouvre(){const ws=this.ws=new WebSocket(ANNUAIRE.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(ANNUAIRE.cle)+'&vsn=1.0.0');
    ws.onopen=()=>{this.brut('phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});clearInterval(this.coeur);this.coeur=setInterval(()=>this.brut('heartbeat',{},'phoenix'),25000)};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
      if(m.event==='phx_reply'&&m.topic===this.sujet&&!this.vif){if(m.payload?.status==='ok'){this.vif=true;for(const a of this.attente.splice(0))this.dit(...a);this.etat('ouvert')}else{this.ferme();this.etat('refus')}}
      else if(m.event==='broadcast'&&m.payload)this.recu(m.payload.event,m.payload.payload||{})};
    ws.onclose=()=>{clearInterval(this.coeur);if(this.fini||ws!==this.ws)return;const v=this.vif;this.vif=false;this.essais=(this.essais||0)+1;if(this.essais>5){this.etat('perdu');return}if(!v&&this.essais>2)this.etat('perdu');setTimeout(()=>!this.fini&&this.ouvre(),800*this.essais)}}
  brut(ev,payload,sujet=this.sujet){if(this.ws.readyState===1)this.ws.send(JSON.stringify({topic:sujet,event:ev,payload,ref:String(this.ref++)}))}
  dit(ev,payload={}){if(!this.vif){if(this.attente.length<20)this.attente.push([ev,payload]);return}this.brut('broadcast',{type:'broadcast',event:ev,payload})}
  ferme(){this.fini=true;clearInterval(this.coeur);try{this.ws.close()}catch{}}
}

export const MAXJ=4;
// moi : {nom, els, pe}. dit(evenement, donnée) prévient l'interface : etat, ami, go, jeu, parti, perdu
// ordre : les places, décidées par l'hôte (le premier). Si l'hôte part, le suivant prend sa place.
export class Duo{
  constructor(code,hote,moi,dit){Object.assign(this,{code,moi,dit,id:Math.random().toString(36).slice(2),P:new Map(),ordre:[],fini:false,pretM:false,enJeu:false,file:null,n:0});if(hote)this.ordre=[this.id];
    this.salon=new Salon(code,(e,p)=>this.recoit(e,p),s=>{if(s==='ouvert'){this.salue();dit('etat',this.hote?'attente':'cherche')}else dit('etat',s)});
    this.tic=setInterval(()=>this.battement(),1000)}
  get hote(){return this.ordre[0]===this.id}
  get place(){return this.ordre.indexOf(this.id)}
  get amis(){return this.ordre.filter(i=>i!==this.id).map(i=>this.P.get(i)).filter(p=>p&&p.els)}
  // tout le monde est relié à tout le monde
  get lies(){return this.amis.filter(p=>p.mode).length}
  get complet(){const n=this.ordre.length-1;return n>0&&this.lies===n&&this.amis.every(p=>p.lia===n)}
  get mode(){return this.amis.some(p=>p.mode==='relais'||p.rel)?'relais':'direct'}
  get ping(){return Math.max(0,...this.amis.flatMap(p=>[p.ping,p.pingA||0]))}
  get prets(){return this.pretM&&this.amis.every(p=>p.pret)}
  pair(id){let p=this.P.get(id);if(!p){if(this.P.size>8)return null;p={id,nom:'Ton ami',els:null,pe:null,pret:false,mode:null,ping:120,pings:[],vuA:performance.now(),ice:[],lia:0};this.P.set(id,p)}return p}
  lit(p,q){p.nom=nomPropre(q.nom);if(Array.isArray(q.els))p.els=q.els;p.pe=q.pe;p.pret=!!q.pret;p.lia=q.lia|0;p.rel=!!q.rel;p.pingA=typeof q.ping==='number'?Math.min(900,q.ping):0}
  etat(){return{...this.moi,pret:this.pretM,lia:this.lies,rel:this.amis.some(p=>p.mode==='relais'),ping:Math.round(Math.max(0,...this.amis.map(p=>p.ping)))}}
  salue(r=false){this.salon.dit('bonjour',{id:this.id,hote:this.hote,...this.etat(),r})}
  liste(){this.dire('liste',{o:this.ordre})}
  recoit(e,p){if(this.fini)return;const t=performance.now();
    if(e==='bonjour'){if(p.id===this.id||typeof p.id!=='string')return;
      if(this.hote&&!this.ordre.includes(p.id)){if(p.hote)return;if(this.enJeu||this.ordre.length>=MAXJ){this.salon.dit('plein',{a:p.id});return}this.ordre=[...this.ordre,p.id]}
      const a=this.pair(p.id);if(!a)return;a.vuA=t;this.lit(a,p);if(!p.r)this.salue(true);if(this.hote)this.liste();this.relie();if(this.ordre.includes(p.id))this.dit('ami',a);return}
    if(e==='plein'){if(p.a===this.id&&!this.ordre.length){this.dit('etat','plein');this.ferme(false)}return}
    if(typeof p.de!=='string'||p.de===this.id)return;
    // deux groupes dans le même salon après une coupure : le plus petit se dissout et rejoint l'autre
    if(e==='liste'&&Array.isArray(p.o)&&!p.o.includes(this.id)&&!this.enJeu&&this.ordre.length&&(p.de===this.ordre[0]||this.hote&&(p.o.length>this.ordre.length||p.o.length===this.ordre.length&&p.de<this.id))&&p.o.length<MAXJ){for(const q of this.P.values()){clearTimeout(q.secours);q.pc?.close()}this.P.clear();this.ordre=[];this.salue();this.dit('ami',null);return}
    if(e==='liste'){if(!Array.isArray(p.o)||p.o.length>MAXJ||!p.o.includes(this.id)||this.enJeu||this.hote&&p.o.length<=this.ordre.length)return;const av=this.ordre.join();this.ordre=p.o.filter(i=>typeof i==='string');if(this.ordre.some(i=>i!==this.id&&!this.P.get(i)?.els))this.salue();this.relie();if(av!==this.ordre.join())this.dit('ami',null);return}
    if(p.a&&p.a!==this.id)return;const a=e==='sdp'||e==='ice'?this.pair(p.de):this.P.get(p.de);if(!a)return;a.vuA=t;
    if(e==='choix'){const av=a.els+a.nom+a.pret+JSON.stringify(a.pe);this.lit(a,p);this.dit(av===a.els+a.nom+a.pret+JSON.stringify(a.pe)?'etatami':'ami',a)}
    else if(e==='go')this.dit('go',p);else if(e==='perdu')this.dit('perdu',p);
    else if(e==='sdp')this.sdp(a,p.s);else if(e==='ice')this.glace(a,p.c);
    else if(e==='j'){const L=p.L&&p.L[this.id];if(Array.isArray(L))for(const m of L.slice(0,20))this.jeu(a,m)}else if(e==='bye')this.part(a.id)}
  dire(e,p={}){this.salon.dit(e,{de:this.id,...p})}
  change(moi,pret){this.moi=moi;this.pretM=pret;this.dire('choix',this.etat())}
  // le plus ancien des deux appelle l'autre ; au bout de 7 secondes sans succès, on passe par le salon
  relie(){const m=this.place;if(m<0)return;this.ordre.forEach((id,i)=>{const p=this.P.get(id);if(id===this.id||!p||p.lie)return;p.lie=true;this.patiente(p);if(m<i)this.direct(p)})}
  lien(p,mode){if(p.mode===mode)return;p.mode=mode;this.dire('choix',this.etat());this.dit('etatami',p)}
  patiente(p){clearTimeout(p.secours);p.secours=setTimeout(()=>{if(!p.mode&&this.P.get(p.id)===p)this.lien(p,'relais')},7000)}
  cree(p){p.pc?.close();const pc=p.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});p.ice=[];pc.onicecandidate=e=>e.candidate&&this.dire('ice',{a:p.id,c:e.candidate.toJSON()});pc.ondatachannel=e=>this.canal(p,e.channel);
    pc.onconnectionstatechange=()=>{if(pc===p.pc&&['failed','closed'].includes(pc.connectionState)&&p.mode==='direct')this.lien(p,'relais')};return pc}
  canal(p,c){p.dc=c;c.onopen=()=>{clearTimeout(p.secours);this.lien(p,'direct')};c.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}p.vuA=performance.now();this.jeu(p,m)}}
  async direct(p){if(!self.RTCPeerConnection)return;try{const pc=this.cree(p);this.canal(p,pc.createDataChannel('jeu',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());this.dire('sdp',{a:p.id,s:pc.localDescription.toJSON()})}catch{}}
  async sdp(p,s){try{if(s.type==='offer'){p.lie=true;this.patiente(p);const pc=this.cree(p);await pc.setRemoteDescription(s);await pc.setLocalDescription(await pc.createAnswer());this.dire('sdp',{a:p.id,s:pc.localDescription.toJSON()})}else await p.pc.setRemoteDescription(s);for(const c of p.ice.splice(0))await p.pc.addIceCandidate(c)}catch{}}
  async glace(p,c){try{if(p.pc?.remoteDescription)await p.pc.addIceCandidate(c);else p.ice.push(c)}catch{}}
  // messages de jeu. Par le salon, tout ce qui part au même instant voyage dans un seul message
  envoie(p,m){if(p.mode==='direct'&&p.dc?.readyState==='open'){try{p.dc.send(JSON.stringify(m))}catch{}return}
    if(!this.file){this.file={};queueMicrotask(()=>{const L=this.file;this.file=null;if(!this.fini)this.dire('j',{L})})}(this.file[p.id]=this.file[p.id]||[]).push(m)}
  jeu(p,m){if(m.p){this.envoie(p,{q:m.p});return}if(m.q){const d=performance.now()-m.q;p.pings.push(d);if(p.pings.length>9)p.pings.shift();p.ping=[...p.pings].sort((a,b)=>a-b)[p.pings.length>>2];return}this.dit('jeu',{de:p.id,m})}
  battement(){this.n++;if(!this.ordre.length){this.salue();return}const t=performance.now();
    for(const p of this.amis){if(p.mode)this.envoie(p,{p:Math.round(t)});if(t-p.vuA>(this.enJeu?10000:25000))this.part(p.id)}
    if(!this.enJeu){if(this.n%2)this.dire('choix',this.etat());if(this.hote&&this.ordre.length>1&&this.n%4===0)this.liste()}this.dit('tic')}
  part(id){const p=this.P.get(id);if(!p)return;const ici=this.ordre.includes(id);this.P.delete(id);p.mode=null;clearTimeout(p.secours);p.pc?.close();this.ordre=this.ordre.filter(i=>i!==id);if(this.hote&&!this.enJeu)this.liste();if(ici)this.dit('parti',p)}
  ferme(adieu=true){if(this.fini)return;if(adieu&&this.ordre.length>1)this.dire('bye');this.fini=true;clearInterval(this.tic);const L=[...this.P.values()];for(const p of L)clearTimeout(p.secours);setTimeout(()=>{for(const p of L)p.pc?.close();this.salon.ferme()},150)}
}

// La cadence : chaque commande vaut pour N pas de jeu, et s'applique D groupes plus tard, le temps qu'elle arrive chez les autres.
const VIDE={x:0,z:0,vx:null,vz:null},range=i=>[i.x,i.z,i.vx,i.vz,(i.roule?1:0)|(i.fus?2:0)|((i.ech&3)<<2)|(i.her?16:0),i.c??null,i.n??0],nb=v=>typeof v==='number'&&Number.isFinite(v)?v:0,co=(v,b)=>Math.max(-b,Math.min(b,nb(v))),
 lisC=q=>({x:co(q[0],1),z:co(q[1],1),vx:q[2]===null?null:co(q[2],200),vz:q[2]===null?null:co(q[3],200),roule:!!(q[4]&1),fus:!!(q[4]&2),her:!!(q[4]&16),ech:Math.min(2,(q[4]>>2)&3),c:q[5]==='r'?'r':Number.isInteger(q[5])?q[5]:null,n:nb(q[6])});
export class Cadence{
  // ordre : les joueurs dans l'ordre de leurs places, moi compris
  constructor(duo,N,D,ordre){Object.assign(this,{duo,N,D,ordre,g:0,moi:[],P:{},der:0,hash:{},divergence:false,k:0,ecart:0,serie:0});for(let i=0;i<D;i++)this.moi[i]=VIDE;
    for(const id of ordre)if(id!==duo.id)this.P[id]={id,lui:Array(D).fill(VIDE),recuG:D-1,acq:D-1,minM:9,vueM:0,marge:null,num:0,numLu:-1,ecart:0,s:null}}
  get L(){return Object.values(this.P)}
  get vifs(){return this.L.filter(p=>!p.perdu)}
  aPoser(){return this.moi.length<=this.g+this.D}
  pose(i){let j=i;while(this.moi.length<=this.g+this.D){this.moi.push(j);j={...i,roule:false,fus:false,her:false,ech:0,c:null}}this.expedie()}
  // appelé quand le groupe g commence : combien de commandes d'avance avait-on ?
  note(){for(const p of this.vifs){p.minM=Math.min(p.minM,p.recuG-this.g);if(++p.vueM>=Math.round(60/this.N)){p.marge=p.minM;p.num++;p.minM=9;p.vueM=0}}}
  manque(){for(const p of this.vifs)if(p.recuG<this.g)p.minM=-1}
  // chacun règle son délai sur celui qui le reçoit le moins bien. Un arrêt : un cran de plus. Longtemps de l'avance chez tous : un cran de moins
  regle(p,m){if(m.n===p.numLu||typeof m.s!=='number')return;p.numLu=m.n;p.s=m.s;const V=this.vifs;
    if(m.s<0){if((this.monte||0)>performance.now())return;this.monte=performance.now()+900;if(this.baisse&&this.age<4)this.pause=Math.min(90,(this.pause||4)*2);this.baisse=false;this.D=Math.min(9,this.D+1);this.serie=0;this.age=0;for(const q of V)q.s=null;return}
    if(V.some(q=>q.s===null))return;this.age=(this.age||0)+1;const s=Math.min(...V.map(q=>q.s));for(const q of V)q.s=null;
    if(s>=1){if(++this.serie>=(this.pause||4)&&this.D>1){this.D--;this.serie=0;this.age=0;this.baisse=true}}else this.serie=0}
  // vitesse d'écoulement : celui qui est en avance ralentit un peu, les autres accélèrent un peu
  rythme(){const V=this.vifs,e=V.length?V.reduce((a,p)=>a+p.ecart,0)/V.length:0;return 1-Math.max(-.08,Math.min(.08,e*.04))}
  expedie(){this.der=performance.now();for(const p of this.vifs){const a=this.duo.P.get(p.id);if(!a)continue;const de=p.acq+1,fin=this.moi.length,d=Math.max(de,fin-90),m={d,l:this.moi.slice(d,fin).map(range),a:p.recuG,g:this.g+this.k/this.N,s:p.marge,n:p.num};if(this.h)m.h=this.h;this.duo.envoie(a,m)}}
  recoit(de,m){const p=this.P[de];if(!p||p.perdu||!m||!Array.isArray(m.l))return;m.l.slice(0,90).forEach((q,k)=>{const g=m.d+k;if(g!==p.recuG+1||!Array.isArray(q))return;p.recuG=g;p.lui[g]=lisC(q)});
    if(m.a>p.acq&&m.a<this.moi.length)p.acq=m.a;if(typeof m.g==='number'){const a=this.duo.P.get(de),e=this.g+this.k/this.N-m.g-(a?a.ping:120)/2/(this.N*16.67);p.ecart+=(Math.max(-6,Math.min(6,e))-p.ecart)*.1}this.regle(p,m);if(m.h){const[g,h]=m.h;if(this.hash[g]===undefined)this.hash[g]=h;else if(this.hash[g]!==h)this.divergence=true}}
  la(p){return p.fin!==undefined&&this.g>=p.fin||p.recuG>=this.g}
  pret(){return this.moi[this.g]!==undefined&&this.L.every(p=>this.la(p))}
  toutRecu(D){return this.vifs.every(p=>p.acq>=D)}
  // les commandes du groupe g, place par place
  commandes(){return this.ordre.map(id=>id===this.duo.id?this.moi[this.g]:this.P[id].fin!==undefined&&this.g>=this.P[id].fin?null:this.P[id].lui[this.g])}
  suivant(){this.k=0;delete this.moi[this.g-120];for(const p of this.L)delete p.lui[this.g-120];this.g++}
  controle(g,h){this.h=[g,h];if(this.hash[g]===undefined)this.hash[g]=h;else if(this.hash[g]!==h)this.divergence=true}
  /* Quelqu'un disparaît : ceux qui restent n'ont pas tous reçu les mêmes dernières commandes. Chacun dit ce qu'il a,
     on complète, et tout le monde le retire au même instant. */
  perd(id){const p=this.P[id];if(!p||p.perdu)return;p.perdu={};this.annonce(p);this.tranche()}
  annonce(p){const d=Math.max(0,p.recuG-60),l=[];for(let g=d;g<=p.recuG;g++)l.push(range(p.lui[g]||VIDE));p.dits=(p.dits||0)+1;this.duo.dire('perdu',{x:p.id,r:p.recuG,d,l})}
  recoitPerdu(m){const p=this.P[m.x];if(!p||!this.P[m.de]||!Array.isArray(m.l))return;const neuf=!p.perdu;if(neuf){p.perdu={};this.annonce(p)}p.perdu[m.de]={r:nb(m.r),d:nb(m.d),l:m.l};this.tranche()}
  tranche(){for(const p of this.L){if(!p.perdu||p.fin!==undefined)continue;const S=this.vifs.map(q=>q.id);if(!S.every(i=>p.perdu[i]))continue;
    for(const i of S){const q=p.perdu[i];q.l.slice(0,90).forEach((c,k)=>{const g=q.d+k;if(g===p.recuG+1&&Array.isArray(c)){p.recuG=g;p.lui[g]=lisC(c)}})}p.fin=p.recuG+1}}
  tic(){for(const p of this.L)if(p.perdu&&(p.fin===undefined||p.dits<5))this.annonce(p);this.tranche()}
  // ceux qu'il faut retirer maintenant, avant de jouer le groupe g
  sortants(){return this.L.filter(p=>p.fin!==undefined&&this.g>=p.fin&&!p.sorti).map(p=>{p.sorti=true;return this.ordre.indexOf(p.id)})}
}
