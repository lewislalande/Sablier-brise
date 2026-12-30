// Sons : quelques échantillons du Sablier Brisé, le reste et la musique en synthèse.
const F=['hit','hurt','impact','land','boss','sw0','sw1','sw2','ch0','ch1','ch2','gl0','gl1','sp0','bt0','vb0','vb1'];
let C=null,out,sfx,mus,B={},der={},iv=null,pas=0,suiv=0;export const reg={v:.8,m:.6,muet:false,force:0,joue:false};
try{Object.assign(reg,JSON.parse(localStorage.getItem('survivor-son')||'{}'),{force:0,joue:false})}catch{}
export function garde(){try{localStorage.setItem('survivor-son',JSON.stringify({v:reg.v,m:reg.m,muet:reg.muet}))}catch{}volume()}
export function eveille(){if(C){C.state==='suspended'&&C.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();const k=C.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=5;out=C.createGain();out.connect(k).connect(C.destination);sfx=C.createGain();sfx.connect(out);mus=C.createGain();mus.connect(out);volume();
  F.forEach(f=>fetch('audio/'+f+'.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)).then(b=>B[f]=b).catch(()=>{}));iv=setInterval(musique,90)}
function volume(){if(!C)return;out.gain.value=reg.muet?0:.9;sfx.gain.value=reg.v;mus.gain.value=reg.m*.7}
// ecart : délai minimum entre deux mêmes sons, pour que la horde ne sature pas
export function joue(n,vol=.5,ecart=.05,ton=1){if(!C||!B[n])return;const t=C.currentTime;if(t-(der[n]||-1)<ecart)return;der[n]=t;const s=C.createBufferSource(),g=C.createGain();s.buffer=B[n];s.playbackRate.value=ton*(.92+Math.random()*.16);g.gain.value=vol;s.connect(g).connect(sfx);s.start()}
export function note(f,d=.2,o={}){if(!C)return;const t=C.currentTime+(o.dans||0),s=C.createOscillator(),g=C.createGain(),l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp||3000;s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.vers)s.frequency.exponentialRampToValueAtTime(o.vers,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol||.1,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(l).connect(g).connect(o.mus?mus:sfx);s.start(t);s.stop(t+d+.05)}
let ng=0,ngt=0;export function gemme(){if(!C)return;const t=C.currentTime;if(t-ngt<.045)return;ng=t-ngt<.5?Math.min(ng+1,14):0;ngt=t;note(620*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,24,26,28,28][ng]/12),.1,{type:'sine',vol:.045})}
export function accord(L,d=.5,vol=.09){L.forEach((n,i)=>note(262*Math.pow(2,n/12),d,{dans:i*.07,vol}))}
// musique : ré mineur, trois couches qui entrent avec la tension
const M=[0,3,7,10,12,10,7,3],BAS=[0,0,-4,-2];
function musique(){if(!C||!reg.joue||reg.muet){suiv=0;return}const t=C.currentTime,b=.2-.035*reg.force;if(!suiv||suiv<t)suiv=t+.05;while(suiv<t+.25){const d=suiv-t,m=Math.floor(pas/16)%4,r=73.4*Math.pow(2,BAS[m]/12),k=pas%16;
    if(k===0)[1,1.5,2].forEach(x=>note(r*x,b*17,{type:'sawtooth',vol:.028,lp:420,a:.5,dans:d,mus:1}));
    if(k%4===0||(reg.force>.6&&k%4===3))note(r,b*2,{type:'triangle',vol:.13,vers:r*.5,lp:300,dans:d,mus:1});
    if(reg.force>.2&&k%2===0)note(r*4*Math.pow(2,M[(k/2+m)%8]/12),b*2.2,{type:'triangle',vol:.03+.02*reg.force,lp:1500,dans:d,mus:1});
    if(reg.force>.45&&k%8===4)note(190,.12,{type:'square',vol:.035,vers:70,lp:900,dans:d,mus:1});
    if(reg.force>.75&&k%2===1)note(r*8*Math.pow(2,M[(k+m)%8]/12),b*1.3,{type:'square',vol:.014,lp:2200,dans:d,mus:1});
    pas++;suiv+=b}}
