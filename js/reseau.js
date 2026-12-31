// Jouer à deux. Les deux ordinateurs font tourner la même partie et ne s'échangent que leurs commandes.
// 1. un salon public Supabase sert à se trouver ; 2. une liaison directe entre navigateurs prend le relais ;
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

// moi : {nom, els}. dit(evenement, donnée) prévient l'interface : etat, ami, pret, go, jeu, parti
export class Duo{
  constructor(code,hote,moi,dit){Object.assign(this,{code,hote,moi,dit,id:Math.random().toString(36).slice(2),ami:null,mode:null,vuA:0,ping:120,fini:false,pretM:false,pretA:false,ice:[]});
    this.salon=new Salon(code,(e,p)=>this.recoit(e,p),s=>{if(s==='ouvert'){this.salue();dit('etat',hote?'attente':'cherche')}else dit('etat',s)});
    this.tic=setInterval(()=>this.battement(),1000)}
  salue(r=false){this.salon.dit('bonjour',{id:this.id,hote:this.hote,...this.moi,pret:this.pretM,r})}
  recoit(e,p){if(this.fini)return;const t=performance.now();
    if(e==='bonjour'){if(p.id===this.id)return;if(this.ami&&this.ami.id!==p.id){if(this.hote)this.salon.dit('plein',{a:p.id});return}if(p.hote===this.hote){if(!this.hote)return;return}
      const neuf=!this.ami;this.ami={id:p.id,nom:nomPropre(p.nom),els:p.els,pe:p.pe};this.pretA=!!p.pret;this.vuA=t;this.dit('ami',this.ami);if(!p.r)this.salue(true);if(neuf){this.patiente();if(this.hote)this.direct()}return}
    if(e==='plein'){if(p.a===this.id){this.dit('etat','plein');this.ferme(false)}return}
    if(!this.ami||p.de!==this.ami.id)return;this.vuA=t;
    if(e==='choix'){this.ami.els=p.els;this.ami.pe=p.pe;this.ami.nom=nomPropre(p.nom);this.pretA=!!p.pret;this.dit('ami',this.ami)}
    else if(e==='go'){this.dit('go',p)}
    else if(e==='sdp')this.sdp(p.s);else if(e==='ice')this.glace(p.c);
    else if(e==='j')this.jeu(p.m);else if(e==='bye')this.part('bye')}
  dire(e,p={}){this.salon.dit(e,{de:this.id,...p})}
  change(moi,pret){this.moi=moi;this.pretM=pret;this.dire('choix',{...moi,pret})}
  // liaison directe ; au bout de 7 secondes sans succès, on passe par le salon
  patiente(){clearTimeout(this.secours);this.secours=setTimeout(()=>{if(!this.mode&&this.ami){this.mode='relais';this.dit('mode','relais')}},7000)}
  cree(){this.pc?.close();const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});this.ice=[];pc.onicecandidate=e=>e.candidate&&this.dire('ice',{c:e.candidate.toJSON()});pc.ondatachannel=e=>this.canal(e.channel);
    pc.onconnectionstatechange=()=>{if(pc===this.pc&&['failed','closed'].includes(pc.connectionState)&&this.mode==='direct'){this.mode='relais';this.dit('mode','relais')}};return pc}
  canal(c){this.dc=c;c.onopen=()=>{this.mode='direct';clearTimeout(this.secours);this.dit('mode','direct')};c.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}this.vuA=performance.now();this.jeu(m)}}
  async direct(){this.patiente();if(!self.RTCPeerConnection)return;try{const pc=this.cree();this.canal(pc.createDataChannel('jeu',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());this.dire('sdp',{s:pc.localDescription.toJSON()})}catch{}}
  async sdp(s){try{if(s.type==='offer'){this.patiente();const pc=this.cree();await pc.setRemoteDescription(s);await pc.setLocalDescription(await pc.createAnswer());this.dire('sdp',{s:pc.localDescription.toJSON()})}else await this.pc.setRemoteDescription(s);for(const c of this.ice.splice(0))await this.pc.addIceCandidate(c)}catch{}}
  async glace(c){try{if(this.pc?.remoteDescription)await this.pc.addIceCandidate(c);else this.ice.push(c)}catch{}}
  // messages de jeu, avec mesure du délai aller-retour
  envoie(m){if(this.mode==='direct'&&this.dc?.readyState==='open'){try{this.dc.send(JSON.stringify(m))}catch{}}else this.dire('j',{m})}
  jeu(m){if(m.p){this.envoie({q:m.p});return}if(m.q){const d=performance.now()-m.q;(this.pings=this.pings||[]).push(d);if(this.pings.length>9)this.pings.shift();this.ping=[...this.pings].sort((a,b)=>a-b)[this.pings.length>>2];return}this.dit('jeu',m)}
  battement(){if(this.ami&&this.mode)this.envoie({p:Math.round(performance.now())});if(!this.ami&&!this.hote)this.salue();
    if(this.ami&&performance.now()-this.vuA>(this.enJeu?15000:12000))this.part('silence');else if(this.ami&&!this.mode)this.dire('vif')}
  part(){const a=this.ami;if(!a)return;this.ami=null;this.mode=null;this.pretA=false;this.pc?.close();this.pc=this.dc=null;this.dit('parti',a)}
  ferme(adieu=true){if(this.fini)return;if(adieu&&this.ami)this.dire('bye');this.fini=true;clearInterval(this.tic);clearTimeout(this.secours);setTimeout(()=>{this.pc?.close();this.salon.ferme()},150)}
}

// La cadence : chaque commande vaut pour N pas de jeu, et s'applique D groupes plus tard, le temps qu'elle arrive chez l'autre.
export class Cadence{
  constructor(duo,N,D){Object.assign(this,{duo,N,D,g:0,moi:[],lui:[],recuG:-1,acq:-1,der:0,bloque:0,hash:{},divergence:false,k:0,ecart:0,minM:9,vueM:0,serie:0,marge:null,num:0,numLu:-1});const v={x:0,z:0,vx:null,vz:null};for(let i=0;i<D;i++){this.moi[i]=v;this.lui[i]=v}this.recuG=D-1;this.acq=D-1}
  // i : commande lue maintenant ; elle part pour le groupe g+D
  // Le délai D suit la connexion : chacun règle le sien d'après l'avance avec laquelle l'autre reçoit ses commandes.
  aPoser(){return this.moi.length<=this.g+this.D}
  pose(i){let j=i;while(this.moi.length<=this.g+this.D){this.moi.push(j);j={...i,roule:false,fus:false,her:false,ech:0,c:null}}this.expedie()}
  // appelé quand le groupe g commence : combien de commandes de l'autre avait-on d'avance ?
  note(){this.minM=Math.min(this.minM,this.recuG-this.g);if(++this.vueM>=Math.round(60/this.N)){this.marge=this.minM;this.num++;this.minM=9;this.vueM=0}}
  manque(){this.minM=-1}
  regle(m){if(m.n===this.numLu||typeof m.s!=='number')return;this.numLu=m.n;this.age=(this.age||0)+1;
    // un arrêt : un cran de plus. Longtemps de l'avance : un cran de moins ; si ça ne tient pas, on attendra deux fois plus avant de réessayer
    if(m.s<0){if(this.baisse&&this.age<4)this.pause=Math.min(90,(this.pause||4)*2);this.baisse=false;this.D=Math.min(9,this.D+1);this.serie=0;this.age=0}
    else if(m.s>=1){if(++this.serie>=(this.pause||4)&&this.D>1){this.D--;this.serie=0;this.age=0;this.baisse=true}}else this.serie=0}
  // vitesse d'écoulement : celui qui est en avance ralentit un peu, l'autre accélère un peu
  rythme(){return 1-Math.max(-.08,Math.min(.08,this.ecart*.04))}
  expedie(){const de=this.acq+1,a=this.moi.length,L=this.moi.slice(Math.max(de,a-90),a);this.der=performance.now();const m={d:Math.max(de,a-90),l:L.map(i=>[i.x,i.z,i.vx,i.vz,(i.roule?1:0)|(i.fus?2:0)|((i.ech&3)<<2)|(i.her?16:0),i.c??null,i.n??0]),a:this.recuG,g:this.g+this.k/this.N,s:this.marge,n:this.num};if(this.h)m.h=this.h;this.duo.envoie(m)}
  recoit(m){if(!Array.isArray(m.l))return;const nb=v=>typeof v==='number'&&Number.isFinite(v)?v:0,co=(v,b)=>Math.max(-b,Math.min(b,nb(v)));
    m.l.slice(0,90).forEach((q,k)=>{const g=m.d+k;if(g!==this.recuG+1||!Array.isArray(q))return;this.recuG=g;this.lui[g]={x:co(q[0],1),z:co(q[1],1),vx:q[2]===null?null:co(q[2],200),vz:q[2]===null?null:co(q[3],200),roule:!!(q[4]&1),fus:!!(q[4]&2),her:!!(q[4]&16),ech:Math.min(2,(q[4]>>2)&3),c:q[5]==='r'?'r':Number.isInteger(q[5])?q[5]:null,n:nb(q[6])}});
    if(m.a>this.acq&&m.a<this.moi.length)this.acq=m.a;if(typeof m.g==='number'){const e=this.g+this.k/this.N-m.g-this.duo.ping/2/(this.N*16.67);this.ecart+=(Math.max(-6,Math.min(6,e))-this.ecart)*.1}this.regle(m);if(m.h){const[g,h]=m.h;if(this.hash[g]===undefined)this.hash[g]=h;else if(this.hash[g]!==h)this.divergence=true}}
  pret(){return this.recuG>=this.g&&this.moi[this.g]!==undefined}
  controle(g,h){this.h=[g,h];if(this.hash[g]===undefined)this.hash[g]=h;else if(this.hash[g]!==h)this.divergence=true}
}
