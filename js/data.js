// Toutes les valeurs du jeu. On peut régler l'équilibrage ici sans toucher aux règles (sim.js).
export const DUREE=600;            // secondes avant le retour de Grondecorne
export const RAYON=88;             // rayon de la carte, en mètres

// un esprit, un élément : chacun a un petit sort automatique
export const ELEMENTS={
  feu:{n:'Feu',c:'#ffa21e',ic:'feu',sort:'Boule de feu',d:'Vole vers les ennemis proches, explose et brûle',cd:.8,dmg:13},
  givre:{n:'Givre',c:'#8fdcff',ic:'givre',sort:'Éclats de givre',d:'Jaillissent en cercle, ralentissent, puis gèlent',cd:.95,dmg:8},
  foudre:{n:'Foudre',c:'#c79bff',ic:'foudre',sort:'Arc de foudre',d:'Rebondit d’ennemi en ennemi',cd:.75,dmg:11},
  vent:{n:'Vent',c:'#7dffbe',ic:'souffle',sort:'Lame de vent',d:'Tournoie autour de l’esprit et repousse la horde',cd:.85,dmg:12},
};
export const ESSENCES=ELEMENTS;
export const paire=(a,b)=>[a,b].sort().join('+');
// vis : où part la fusion (point visé, ligne vers le viseur, autour de toi, suit le viseur)
export const FUSIONS={
  'feu+feu':{n:'Météore',c:'#ffa21e',ic:'comete',vis:'point',r:5.2,d:'Un rocher en feu s’écrase où tu cliques'},
  'feu+foudre':{n:'Lance de plasma',c:'#ffb8e0',ic:'lame',vis:'point',r:1.2,rv:9,d:'Un long rayon tourne autour de tes esprits'},
  'feu+givre':{n:'Chaudière',c:'#ffe3c2',ic:'forge',vis:'point',r:5,d:'Une vapeur aveugle la horde, puis tout explose'},
  'feu+vent':{n:'Tornade de flammes',c:'#ffc04a',ic:'ressort',vis:'suit',r:3.8,d:'Une tornade aspire et brûle, elle suit ta souris'},
  'foudre+foudre':{n:'Colère du ciel',c:'#c79bff',ic:'foudre',vis:'point',r:6,d:'L’éclair saute sur plus de vingt ennemis'},
  'foudre+givre':{n:'Cage d’orage',c:'#b3c4ff',ic:'oeil',vis:'point',r:5.2,d:'La horde gèle et se relaie l’éclair'},
  'foudre+vent':{n:'Œil du cyclone',c:'#a6e0ff',ic:'courroux',vis:'point',r:8,d:'Un cyclone rassemble la horde sous la foudre'},
  'givre+givre':{n:'Glaciation',c:'#8fdcff',ic:'givre',vis:'point',r:1.7,rv:8,d:'Des pics de glace jaillissent en étoile'},
  'givre+vent':{n:'Blizzard',c:'#c4fff0',ic:'cri',vis:'point',r:9.5,d:'Une onde glaciale part de tes esprits et fige tout'},
  'vent+vent':{n:'Trombe',c:'#7dffbe',ic:'entrave',vis:'point',r:7,d:'Tout est aspiré, puis projeté au loin'},
};
// couleurs et noms par identifiant de dégâts
export const SORTS={union:{n:'Sorts à deux',c:'#fff1c0',ic:'prisme'},bulle:{n:'Bulles de pouvoir',c:'#ff9af0',ic:'comete'},roulade:{n:'Roulade',c:'#f6ead2',ic:'roulade'},bombe:{n:'Porteurs de braise',c:'#ffd34a',ic:'forge'},combo:{n:'Combos',c:'#ffe9a0',ic:'prisme'},heros:{n:'Sort de héros',c:'#ffe2a8',ic:'courroux'},monture:{n:'Chevauchée',c:'#ffd87a',ic:'bond'},colosse:{n:'Le Colosse',c:'#ffd87a',ic:'force'},machine:{n:'Machines',c:'#f2d8a0',ic:'forge'},arme:{n:'Ton arme',c:'#e8d6b0',ic:'lame'},avalanche:{n:'Avalanches',c:'#cfeeff',ic:'cri'},...Object.fromEntries(Object.entries(ELEMENTS).map(([k,e])=>[k,{n:e.sort,c:e.c,ic:e.ic}])),...FUSIONS};

// bulles à attraper avec les elfes
export const BULLES={
  gel:{n:'Tout gelé',ic:'givre',c:'#8fdcff',p:1},boum:{n:'Boum',ic:'comete',c:'#ffa21e',p:1.2},furie:{n:'Esprits en furie',ic:'courroux',c:'#ff9af0',p:1.1},
  aimant:{n:'Aimant',ic:'aimant',c:'#ffd257',p:.8},soin:{n:'Soin',ic:'soin',c:'#9be88a',p:.7},
};
// améliorations : peu nombreuses, chacune se voit en jeu. n : légende de l'image, d : détail pour la pause
export const OBJETS={
  puiss:{n:'Puissance',ic:'comete',max:4,d:'Ton pouvoir fait plus de dégâts'},
  ressort:{n:'Cadence',ic:'ressort',max:4,d:'Tes esprits se chargent plus vite'},
  loupe:{n:'Ampleur',ic:'loupe',max:4,d:'Tous tes sorts touchent plus large'},
  echo:{n:'Écho',ic:'cri',max:2,d:'Ton pouvoir se répète, à la moitié de sa force'},
  bulles:{n:'Bulles de pouvoir',ic:'oeil',max:3,d:'Les bulles apparaissent plus souvent, et plus de bulles à la fois'},
};
export const PASSIFS={
  coeur:{n:'Vitalité',ic:'coeur',max:4,d:'Plus de vie, et elle remonte plus vite'},
  bottes:{n:'Célérité',ic:'bottes',max:3,d:'Tu cours plus vite, et ta roulade revient plus tôt'},
  roulade:{n:'Roulade explosive',ic:'roulade',max:3,d:'Ta roulade explose derrière toi'},
};
export const RANGMAX=6;
// évolutions : aux rangs 2 et 5, l'elfe prend une des formes de son élément. Le pouvoir en prend une au rang 2.
export const PALIERS=[2,5];
export const FORMES={
  feu:{frag:{n:'Fragmentation',ic:'comete',d:'Chaque boule éclate en trois autres'},bras:{n:'Brasier',ic:'forge',d:'Le sol reste en feu'},cour:{n:'Couronne de feu',ic:'ressort',d:'Des flammes tournent autour de l’esprit'},phen:{n:'Phénix',ic:'courroux',d:'Un oiseau de feu traverse toute la horde',os:1}},
  givre:{lanc:{n:'Lances de glace',ic:'lame',d:'De grandes lances transpercent la horde'},bris:{n:'Brise-glace',ic:'prisme',d:'Un ennemi gelé qui meurt gèle ses voisins'},gard:{n:'Garde de givre',ic:'cape',d:'Une onde gèle tout autour de toi'},banq:{n:'Banquise',ic:'oeil',d:'Le sol gèle sous la horde',os:1}},
  foudre:{orag:{n:'Orage',ic:'courroux',d:'La foudre tombe du ciel'},ramu:{n:'Ramure',ic:'souffle',d:'L’éclair se divise'},surt:{n:'Surtension',ic:'foudre',d:'Les ennemis foudroyés explosent'},fil:{n:'Fil d’orage',ic:'ressort',d:'Un éclair relie l’esprit à toi et coupe tout ce qui passe',os:1}},
  vent:{reto:{n:'Boomerang',ic:'roulade',d:'Les lames reviennent vers l’esprit'},siph:{n:'Siphon',ic:'entrave',d:'L’esprit attire les ennemis'},faux:{n:'Grande faux',ic:'cri',d:'Un coup circulaire fauche tout autour'},trmb:{n:'Mini-tornades',ic:'comete',d:'De petites tornades partent chasser la horde',os:1}},
};
export const POUVOIRS={gean:{n:'Démesure',ic:'loupe',d:'Un pouvoir gigantesque'},rafa:{n:'Rafale',ic:'souffle',d:'Le pouvoir frappe à trois endroits'},sill:{n:'Sillage',ic:'forge',d:'Le sol reste dangereux après le pouvoir'}};
// Raretés du butin. m : puissance · p : chances selon la source, en %
export const RARETES={
  commun:{n:'Commun',c:'#d8d2c4',m:1,p:{coffre:62,veuve:38,boss:0}},
  rare:{n:'Rare',c:'#4fb0ff',m:1.8,p:{coffre:27,veuve:39,boss:0}},
  epique:{n:'Épique',c:'#c77bff',m:2.8,p:{coffre:9,veuve:18,boss:65}},
  legendaire:{n:'Légendaire',c:'#ffb52e',m:3.6,p:{coffre:2,veuve:5,boss:35}},
};
export const STATS={crit:['de coups critiques',1],arm:['aux dégâts reçus',0],regen:['PV par seconde',0],dmg:['de dégâts',1],pv:['PV max',0],vit:['de vitesse',1],zone:['de zone',1],cad:['de vitesse de charge',1]};
export const direStat=(k,v)=>k==='arm'?`−${String(v).replace('.',',')} ${STATS[k][0]}`:`+${STATS[k][1]?Math.round(v*100)+'\u00a0%':String(Math.round(v*10)/10).replace('.',',')} ${STATS[k][0]}`;
// six emplacements ; une pièce légendaire a en plus un pouvoir unique
export const EQUIP={
  coiffe:{n:'Coiffe',ic:'coiffe',st:'crit',v:.05,noms:['Coiffe de moissonneur','Heaume du veilleur','Heaume cornu'],leg:'Couronne de Grondecorne',pouv:'Chaque esprit lance un projectile de plus'},
  cape:{n:'Cape',ic:'cape',st:'arm',v:1,noms:['Cape de brume','Cape cloutée','Manteau d’écailles'],leg:'Cape du passeur',pouv:'Ta roulade laisse une explosion derrière toi'},
  amulette:{n:'Amulette',ic:'amulette',st:'regen',v:.5,noms:['Amulette de sève','Cœur d’ambre','Larme d’Ombelle'],leg:'Dernier souffle d’Orvane',pouv:'Une fois par partie, tu te relèves avec la moitié de tes PV'},
  anneau:{n:'Anneau',ic:'anneau',st:'dmg',v:.09,noms:['Anneau d’ocre','Anneau gravé','Sceau de la Faille'],leg:'Anneau des jumeaux',pouv:'Un pouvoir sur quatre part deux fois'},
  ceinture:{n:'Ceinture',ic:'ceinture',st:'pv',v:22,noms:['Ceinture de cuir','Ceinture ferrée','Ceinture du colosse'],leg:'Ceinture du géant',pouv:'Quand tu es touché, une onde de choc repousse la horde'},
  bottes:{n:'Bottes',ic:'bottes',st:'vit',v:.045,noms:['Bottes de marcheur','Bottes d’éclaireur','Bottes du vent'],leg:'Bottes de braise',pouv:'Tu laisses une traînée brûlante en marchant'},
};
// combos : le petit sort d'un esprit déclenche ce que l'autre a laissé sur l'ennemi. Entre joueurs aussi.
export const COMBOS={
  'feu+givre':{n:'Choc thermique',d:'Le feu fait éclater les ennemis givrés'},
  'feu+vent':{n:'Embrasement',d:'Le vent emporte les flammes sur les voisins'},
  'feu+foudre':{n:'Surcharge',d:'La foudre fait exploser les ennemis en feu'},
  'foudre+givre':{n:'Conduction',d:'La foudre court entre les ennemis givrés'},
  'givre+vent':{n:'Grêle',d:'Le vent arrache des éclats aux ennemis givrés'},
  'foudre+vent':{n:'Attraction',d:'Le vent colle ensemble les ennemis foudroyés'},
  'feu+feu':{n:'Résonance',d:'Le petit sort part parfois deux fois'},'givre+givre':{n:'Résonance',d:'Le petit sort part parfois deux fois'},
  'foudre+foudre':{n:'Résonance',d:'Le petit sort part parfois deux fois'},'vent+vent':{n:'Résonance',d:'Le petit sort part parfois deux fois'},
};
// difficulté d'une carte : battre le boss ouvre le niveau suivant
export const NIVEAUX=['I','II','III','IV','V'];
// ce qui reste d'une partie à l'autre, payé en os. h : héros · t : force d'âme, par rangs
export const HEROS={
  rodeur:{n:'Orvane',mod:'ranger',c:'#f2b84b',pv:125,vit:6.6,arm:1,prix:0,d:'Équilibré',sn:'Flèche de chasse',sic:'lame',cd:8,sd:'Traverse tout. Les ennemis touchés encaissent bien plus de dégâts'},
  chevalier:{n:'Aldric',mod:'knight',c:'#7fc4ff',pv:155,vit:6.1,arm:1,prix:0,d:'Son bouclier arrête un coup toutes les 8 secondes',sn:'Charge',sic:'cape',cd:9,sd:'Fonce derrière son bouclier, emporte la horde et l’assomme'},
  mage:{n:'Malo',mod:'hmage',c:'#d19bff',pv:105,vit:6.5,arm:0,prix:0,d:'Son pouvoir se charge bien plus vite',sn:'Arrêt du temps',sic:'sablier',cd:15,sd:'Tout se fige dans une bulle, même les tirs'},
  ombre:{n:'Nox',mod:'hombre',c:'#7be0a8',pv:110,vit:7.1,arm:0,prix:120,d:'Trois roulades au lieu de deux, et des critiques',sn:'Pas de l’ombre',sic:'cape',cd:10,sd:'Se téléporte et laisse un double que la horde attaque'},
  barbare:{n:'Brann',mod:'squelette',piece:'brann',c:'#ff8f5a',pv:145,vit:6.4,arm:1,prix:0,d:'Plus il est encerclé, plus il frappe fort',sn:'Hache tournoyante',sic:'ressort',cd:9,sd:'Part, revient et ramène la horde. Rattrape-la pour la relancer plus tôt'},
};
export const TALENTS={
  vie:{n:'Vie',ic:'coeur',d:'Tu encaisses plus'},force:{n:'Force',ic:'comete',d:'Tous tes sorts font plus mal'},vit:{n:'Vitesse',ic:'bottes',d:'Tu cours plus vite'},
  aim:{n:'Ramassage',ic:'aimant',d:'L’expérience vient de plus loin'},rel:{n:'Relance',ic:'ressort',d:'Une relance de plus par partie'},
};
export const PRIXT=[40,100,200],PRIXF=150,PRIXC=80;
// tenues : une couleur et un accessoire
export const TENUES={or:{n:'Dorée'},nuit:{n:'Nocturne'}};
export const CLASSES={tisseur:{n:'Tisseur',mod:'ranger',c:'#f2b84b',pv:125,vit:6.6,arm:1},allie:{n:'Allié',mod:'knight',c:'#7fc4ff',pv:125,vit:6.6,arm:1}};
// el : élan avant le coup, en secondes · al : allonge au-delà du corps · pas : longueur d'une foulée
export const ENNEMIS={
  araignee:{n:'Tisseuse naine',pv:9,v:3.8,atk:6,xp:1,r:.5,h:.95,el:.42,al:1.15,pas:1.6},
  rodeur:{n:'Rôdeur d’os',pv:17,v:2.75,atk:9,xp:1,r:.5,h:1.75,el:.55,al:1.4,pas:1.9},
  guerrier:{n:'Guerrier d’os',pv:58,v:2.35,atk:16,xp:3,r:.62,h:2.1,el:.7,al:1.9,pas:2.1},
  mage:{n:'Mage d’os',pv:26,v:2.3,atk:10,xp:2,r:.5,h:1.9,el:.7,tir:9.5,pas:1.9},
  veuve:{n:'Veuve d’ocre',pv:520,v:3.3,atk:24,xp:25,r:1.5,h:2.2,elite:1,el:.75,al:2.7,pas:3.4},
  // vol : hauteur de vol · zig : approche en zigzag · saut : avance par bonds · spore : explose en mourant · fend : se coupe en deux · pique : fond sur le joueur
  corbeau:{n:'Corbeau',pv:11,v:4.3,atk:8,xp:1,r:.42,h:.7,el:.5,al:1.1,pas:1.5,vol:1.15,pique:7},
  epouvantail:{n:'Épouvantail',pv:70,v:2,atk:18,xp:3,r:.6,h:2.3,el:.8,al:2.4,pas:1.7},
  bourdon:{n:'Bourdon',pv:8,v:4.2,atk:6,xp:1,r:.42,h:.72,el:.4,al:1.1,pas:1.6,vol:.9,zig:.85},
  fleur:{n:'Croqueuse',pv:19,v:2.7,atk:10,xp:1,r:.5,h:1.7,el:.55,al:1.5,pas:1.7},
  scarabe:{n:'Scarabée cornu',pv:66,v:2.4,atk:16,xp:3,r:.78,h:1.15,el:.7,al:1.7,pas:1.9,lourd:1},
  papillon:{n:'Papillon de nuit',pv:25,v:2.7,atk:10,xp:2,r:.5,h:1.6,el:.7,tir:10,pas:1.7,vol:.45,zig:.4},
  scarabor:{n:'Grand scarabée',mesh:'scarabe',pv:560,v:3.1,atk:24,xp:25,r:1.55,h:2.3,elite:1,el:.75,al:2.7,pas:3.4},
  grenouille:{n:'Grenouille',pv:10,v:4.1,atk:7,xp:1,r:.48,h:.74,el:.42,al:1.2,pas:1.6,saut:1},
  bolet:{n:'Bolet nerveux',pv:18,v:2.6,atk:9,xp:1,r:.55,h:1.45,el:.55,al:1.4,pas:1.6,spore:1.9},
  vase:{n:'Golem de vase',pv:50,v:2.1,atk:16,xp:2,r:.72,h:2.1,el:.7,al:1.9,pas:2,fend:'gout'},
  gout:{n:'Petit golem',mesh:'vase',pv:13,v:3,atk:8,xp:1,r:.42,h:1.05,el:.5,al:1.2,pas:1.2},
  follet:{n:'Feu follet',pv:24,v:2.7,atk:10,xp:2,r:.48,h:1.55,el:.7,tir:9.5,pas:1.7,vol:.25,zig:.5},
  vasegeant:{n:'Colosse de vase',mesh:'vase',pv:620,v:2.8,atk:24,xp:25,r:1.4,h:3.8,elite:1,el:.8,al:2.8,pas:3.2},
  lutin:{n:'Chapardeur',pv:48,v:6.9,atk:1,xp:6,r:.5,h:1.3,el:.5,al:1,pas:1.7},
  nid:{n:'Ruche',pv:230,v:0,atk:10,xp:8,r:1.25,h:2.7,fixe:1},
  // mini-boss : un nom, une attaque à lui
  courge:{n:'Maître Courge',pv:1150,v:2.5,atk:22,xp:60,r:1.35,h:3.9,elite:1,mini:1,pas:3},
  tortue:{n:'Vieille Carapace',pv:1350,v:2,atk:24,xp:60,r:1.7,h:2.7,elite:1,mini:1,pas:3},
  corbac:{n:'Corbac le Sinistre',pv:1050,v:3.4,atk:22,xp:60,r:1.3,h:3.6,elite:1,mini:1,pas:3},
  // la montagne
  manchot:{n:'Manchot fou',pv:10,v:4.2,atk:7,xp:1,r:.45,h:1.05,el:.42,al:1.15,pas:1.4,pique:6},
  bonhomme:{n:'Bonhomme de neige',pv:19,v:2.6,atk:10,xp:1,r:.58,h:1.75,el:.55,al:1.45,pas:1.6},
  yeti:{n:'Yéti',pv:66,v:2.5,atk:17,xp:3,r:.78,h:2.2,el:.7,al:1.9,pas:2.1,lourd:1},
  flocon:{n:'Flocon hurleur',pv:25,v:2.7,atk:10,xp:2,r:.5,h:1.6,el:.7,tir:10,pas:1.7,vol:.5,zig:.4},
  grandyeti:{n:'Grand yéti',mesh:'yeti',pv:600,v:3,atk:24,xp:25,r:1.5,h:3.9,elite:1,el:.78,al:2.8,pas:3.4},
  mammouth:{n:'Vieux-Givre',pv:2750,v:3,atk:25,xp:120,r:2.1,h:4.4,boss:1,pas:4},
  reine:{n:'La Reine des frelons',pv:2350,v:3.8,atk:23,xp:120,r:1.5,h:4.6,boss:1,pas:4},
  crapaud:{n:'Le Crapaud-roi',pv:2850,v:2.5,atk:25,xp:120,r:1.9,h:4.2,boss:1,pas:4},
  boss:{n:'Grondecorne',pv:2600,v:3.5,atk:24,xp:120,r:1.7,h:4.6,boss:1,pas:4},
};
// horde : [début en s, nombre visé, mélange]
// trois cartes, un boss chacune. m : qui tient chaque rôle de la horde · plus : renforts [à partir de, qui, poids]
export const CARTES=[
  {id:'bles',n:'Les blés de Fauchelande',c:'#f2c04b',boss:'boss',bn:'Grondecorne',mort:'Grondecorne est tombé',m:{},elite:'veuve',plus:[[55,'corbeau',2],[190,'epouvantail',1.1]]},
  {id:'lavandes',n:'Les lavandes d’Ombelle',c:'#b48cff',boss:'reine',bn:'La Reine des frelons',mort:'La Reine est tombée',m:{araignee:'bourdon',rodeur:'fleur',guerrier:'scarabe',mage:'papillon'},elite:'scarabor',plus:[]},
  {id:'marais',n:'Le marais bleu',c:'#4fd0dc',boss:'crapaud',bn:'Le Crapaud-roi',mort:'Le Crapaud-roi est tombé',m:{araignee:'grenouille',rodeur:'bolet',guerrier:'vase',mage:'follet'},elite:'vasegeant',plus:[]},
  {id:'cimes',n:'Les cimes de Givrebrume',c:'#a8dcff',boss:'mammouth',bn:'Vieux-Givre',mort:'Vieux-Givre est tombé',m:{araignee:'manchot',rodeur:'bonhomme',guerrier:'yeti',mage:'flocon'},elite:'grandyeti',plus:[]}];
// événements de la partie, un toutes les 90 secondes environ
export const EVTS={
  voleur:{n:'Voleur !',d:'Rattrape le chapardeur avant qu’il ne file',t:22},maudit:{n:'Coffre maudit',d:'Ouvre-le, puis survis à ses gardiens',t:45},
  cercle:{n:'Cercle ancien',d:'Reste dans le cercle pour l’éveiller',t:42},ruee:{n:'Ruée !',d:'Écarte-toi de leur chemin',t:9},
  bulles:{n:'Pluie de bulles',d:'Attrapes-en le plus possible',t:12},eclipse:{n:'Éclipse',d:'L’expérience compte double',t:24}};
export const VAGUES=[
  [0,28,{araignee:3,rodeur:1}],[25,44,{araignee:3,rodeur:2}],[70,68,{araignee:3,rodeur:4}],[130,100,{araignee:3,rodeur:5,mage:.5}],
  [200,138,{araignee:4,rodeur:5,guerrier:1,mage:.7}],[290,185,{araignee:5,rodeur:5,guerrier:2,mage:1}],
  [380,235,{araignee:5,rodeur:6,guerrier:3,mage:1.2}],[480,285,{araignee:6,rodeur:5,guerrier:5,mage:1.5}],[570,325,{araignee:6,rodeur:4,guerrier:7,mage:2}],
];
// failles : [à partir de, secondes entre deux, ouvertes au plus, fusions pour fermer]
// attaques qui visent le joueur : [à partir de, secondes entre deux, zones à la fois]
export const PLUIES=[[45,7,1],[110,5.2,2],[200,4.2,3],[320,3.5,4],[450,2.9,6],[600,3.2,5]];
export const BELIERS=[[30,13,1],[120,9,2],[240,7,4],[380,5.5,5],[520,4.5,7]];
export const FAILLES=[[40,40,1,1],[150,36,2,1],[300,34,3,2],[430,27,4,2],[540,22,5,3]];
// un niveau toutes les 20 secondes environ, du début à la fin
export const xpPour=n=>49*n-22;

// ce que chaque monstre craint, et ce à quoi il résiste
export const CRAINT={manchot:'foudre',bonhomme:'feu',yeti:'vent',flocon:'feu',grandyeti:'feu',mammouth:'feu',nid:'feu',courge:'feu',tortue:'givre',corbac:'vent',araignee:'givre',rodeur:'feu',guerrier:'foudre',mage:'vent',veuve:'feu',corbeau:'vent',epouvantail:'feu',bourdon:'vent',fleur:'feu',scarabe:'foudre',papillon:'givre',scarabor:'foudre',grenouille:'foudre',bolet:'feu',vase:'givre',gout:'givre',follet:'vent',vasegeant:'givre',reine:'givre',crapaud:'foudre',boss:'foudre'};
export const RESISTE={manchot:'vent',bonhomme:'givre',yeti:'givre',flocon:'foudre',grandyeti:'givre',mammouth:'givre',nid:'vent',courge:'foudre',tortue:'feu',corbac:'givre',araignee:'vent',rodeur:'givre',guerrier:'feu',mage:'foudre',veuve:'vent',corbeau:'givre',epouvantail:'foudre',bourdon:'foudre',fleur:'vent',scarabe:'feu',papillon:'vent',scarabor:'feu',grenouille:'givre',bolet:'foudre',vase:'feu',gout:'feu',follet:'feu',vasegeant:'foudre',reine:'vent',crapaud:'givre',boss:'feu'};
export const FORCE={craint:1.6,resiste:.6,bossC:1.35,bossR:.75};
// le rôle de chaque élément, actif tant que l'esprit combat ; plus fort avec deux esprits du même élément
export const ROLES={
  feu:{n:'Nettoie les foules',d:'Un ennemi qui meurt en brûlant enflamme ses voisins'},
  givre:{n:'Te protège',d:'Tu encaisses mieux, et qui te touche gèle'},
  foudre:{n:'Tue les gros',d:'Frappe bien plus fort les boss et les élites'},
  vent:{n:'Te rend rapide',d:'Tu cours plus vite, tes roulades reviennent plus tôt'},
};
// une seule espèce déferle : l'annonce laisse le temps de changer d'esprit. avant, durée, repos entre deux
export const ASSAUTS={debut:58,avant:9,t:22,repos:34};
export const RELAIS=2.5; // secondes entre deux échanges avec la réserve
export const PLURIEL={manchot:'Les manchots fous',bonhomme:'Les bonshommes de neige',yeti:'Les yétis',flocon:'Les flocons hurleurs',araignee:'Les tisseuses',rodeur:'Les rôdeurs d’os',guerrier:'Les guerriers d’os',mage:'Les mages d’os',corbeau:'Les corbeaux',epouvantail:'Les épouvantails',bourdon:'Les bourdons',fleur:'Les croqueuses',scarabe:'Les scarabées',papillon:'Les papillons',grenouille:'Les grenouilles',bolet:'Les bolets',vase:'Les golems de vase',follet:'Les feux follets'};
export const LE={feu:'le feu',givre:'le givre',foudre:'la foudre',vent:'le vent'};

// les pactes : un grand avantage, un vrai défaut. Quatre au plus par partie. non : incompatible · duo : seulement à deux
export const PACTES={
  colere:{n:'Colère',ic:'courroux',c:'#ff7a4a',p:'Tes esprits frappent bien plus fort',m:'Tu ne peux plus rouler',non:['comete']},
  verre:{n:'Cœur de verre',ic:'prisme',c:'#8fdcff',p:'Tous tes dégâts sont doublés',m:'Ta vie est divisée par deux',non:['sang']},
  geant:{n:'Esprits géants',ic:'loupe',c:'#ffd257',p:'Tes esprits grandissent et touchent bien plus large',m:'Ils volent moins loin de toi'},
  echo:{n:'Double éclat',ic:'cri',c:'#ff9af0',p:'Ton pouvoir part deux fois',m:'Il se charge bien plus lentement'},
  comete:{n:'Comète',ic:'roulade',c:'#ffa21e',p:'Ta roulade devient une énorme explosion',m:'Tu n’en as plus qu’une',non:['colere']},
  sang:{n:'Soif de sang',ic:'coeur',c:'#ff5a6e',p:'Chaque ennemi tué te soigne',m:'Ta vie descend toute seule',non:['verre','rage']},
  rage:{n:'Dernier souffle',ic:'force',c:'#ff8a5a',p:'Plus tu es blessé, plus tu frappes fort',m:'Tu te soignes deux fois moins',non:['sang']},
  maree:{n:'Marée d’os',ic:'souffle',c:'#d9c8a6',p:'Tu gagnes beaucoup plus d’expérience',m:'La horde est bien plus nombreuse'},
  poudre:{n:'Os explosifs',ic:'comete',c:'#ffd34a',p:'Des ennemis explosent en mourant',m:'L’explosion te blesse aussi'},
  course:{n:'Course folle',ic:'bottes',c:'#7dffbe',p:'Tu frappes bien plus fort en courant',m:'Bien moins fort à l’arrêt',non:['ancre']},
  ancre:{n:'Statue',ic:'amulette',c:'#c9b8ff',p:'Immobile, tu frappes plus fort et tu ne crains presque rien',m:'Tu cours plus lentement',non:['course']},
  lien:{n:'Frères d’armes',ic:'anneau',c:'#7fc4ff',p:'Près d’un ami, tu frappes bien plus fort',m:'Loin des autres, moins fort',duo:1},
};
export const PACTESMAX=4;
// la chevauchée : une lumière sur la carte, dix secondes à dos d'esprit géant, pour toute l'équipe
export const MONTURE={debut:115,repos:135,attend:30,t:10,v:13.5};
// le Colosse : la jauge monte à chaque pouvoir lancé ; pleine, les esprits prêts fusionnent en géant
export const COLOSSE={ulti:.095,duo:.116,t:13,v:8.5};

// à plusieurs : solidité des monstres, taille de la horde, plafond des pouvoirs contre un boss, selon le nombre de joueurs
export const FOULE={pv:[1,1,1.75,2.45,3.1],vise:[1,1,1.25,1.4,1.5],boss:[1,1,1.3,1.5,1.65]};
// une couleur par place, la même sur tous les écrans
export const COULJ=['#ffd257','#7fc4ff','#ff9af0','#b6f08a'];

// pendant l'événement : quoi faire, en trois mots, et sa couleur
export const BUTS={voleur:['Rattrape-le','#ffd34a'],maudit:['Va l’ouvrir','#d58bff'],gardiens:['Abats les monstres marqués','#d58bff'],cercle:['Reste dedans','#ffe08a'],ruee:['Écarte-toi','#ff5a6e'],bulles:['Attrape les bulles','#ff9af0'],eclipse:['Expérience doublée','#9fb0ff']};

// mini-boss : premier passage, écart, nombre par partie
export const MINIS={L:['courge','tortue','corbac'],debut:205,jeu:55,repos:165,max:2,
  d:{courge:'Ses citrouilles explosent en file',tortue:'Esquive sa toupie, puis frappe',corbac:'Il plonge trois fois sur son ombre'}};
// une machine par carte : elle se lance en restant dans son cercle
export const MACHINES=[{k:'moulin',n:'Moulin',c:'#ffd87a',t:7.5,d:'Ses ailes fauchent tout autour'},{k:'ruche',n:'Ruche',c:'#ffc23a',t:9,d:'L’essaim se bat pour toi'},{k:'vanne',n:'Vanne',c:'#6fd0ff',t:9,d:'L’eau emporte la horde'},{k:'boule',n:'Boule de neige',c:'#cfeeff',t:11,d:'Elle grossit et roule vers ta souris'}],MACREP=48,MACR=3.7;
// ce qui change quand un boss passe sous la moitié de sa vie
export const PHASE2={boss:['Grondecorne perd une corne','Il charge trois fois de suite'],reine:['La Reine appelle sa ruche','Détruis les ruches qui la protègent'],mammouth:['Vieux-Givre réveille la montagne','Sors des bandes rouges, la neige dévale'],crapaud:['Le Crapaud-roi a faim','Évite sa langue, il avale']};

// sorts à deux : les esprits de deux joueurs, prêts en même temps au même endroit. Un sort par paire d'éléments. t : durée
export const UNIONS={
  'feu+feu':{n:'Volcan',c:'#ff8a2a',t:4.6,d:'La terre s’ouvre et crache des rochers en feu'},
  'feu+foudre':{n:'Étoile de plasma',c:'#ff9ad8',t:4.6,d:'Une étoile à trois rayons balaie la horde'},
  'feu+givre':{n:'Geysers',c:'#ffe3c2',t:3.4,d:'La vapeur jaillit sous les groupes'},
  'feu+vent':{n:'Dragon de feu',c:'#ffb02e',t:3.3,d:'Un dragon traverse trois fois l’écran'},
  'foudre+foudre':{n:'Jugement du ciel',c:'#c79bff',t:3.2,d:'La foudre tombe en spirale'},
  'foudre+givre':{n:'Cristal d’orage',c:'#b3c4ff',t:5,d:'Un cristal géant foudroie tout autour'},
  'foudre+vent':{n:'Tempête',c:'#a6e0ff',t:5,d:'Un nuage d’orage suit la souris'},
  'givre+givre':{n:'Ère glaciaire',c:'#8fdcff',t:2.8,d:'Tout gèle, puis tout éclate'},
  'givre+vent':{n:'Avalanche',c:'#dff6ff',t:2.6,d:'Un mur de neige emporte la horde'},
  'vent+vent':{n:'Ouragan',c:'#7dffbe',t:5,d:'Un ouragan géant suit la souris'}};
// chemins : à trois et six minutes, deux portes ; l'équipe passe l'une ou l'autre. p : ce qu'on gagne, m : ce que ça coûte
export const CHEMT=[180,360],CHEMD=28;
export const CHEMINS={
  marchand:{n:'Route des marchands',ic:'ceinture',c:'#ffd257',p:'Un grand coffre tout de suite',m:''},
  os:{n:'Chemin des os',ic:'courroux',c:'#d58bff',p:'Un pacte',m:'La horde grossit'},
  esprits:{n:'Sentier des esprits',ic:'comete',c:'#ff9a5a',p:'Tes esprits gagnent un rang',m:'Monstres plus solides'},
  source:{n:'Val des sources',ic:'coeur',c:'#7fe0a0',p:'Vie pleine, et plus de vie',m:''},
  arene:{n:'Arène',ic:'force',c:'#ffb04a',p:'Un grand coffre de plus',m:'Un mini-boss t’attend'},
  bulles:{n:'Pré aux bulles',ic:'oeil',c:'#ff9af0',p:'Deux fois plus de bulles',m:''},
  savoir:{n:'Route du savoir',ic:'prisme',c:'#9fb0ff',p:'Bien plus d’expérience',m:'Monstres plus rapides'},
  geant:{n:'Pas du géant',ic:'bond',c:'#ffd87a',p:'Le Colosse est prêt',m:'Plus d’attaques rouges'}};
// armes : une seule par partie, choisie avant de partir
export const ARMES={
  miroir:{n:'Bouclier miroir',ic:'cape',c:'#8fc8ff',prix:0,d:'Renvoie les tirs et repousse ce qui te touche'},
  braise:{n:'Bottes de braise',ic:'bottes',c:'#ff9a3a',prix:0,d:'Tu laisses du feu derrière toi'},
  faux:{n:'Grande faux',ic:'cri',c:'#9df0c0',prix:80,d:'Elle fauche tout autour de toi'},
  boulet:{n:'Boulet',ic:'anneau',c:'#c0b4d8',prix:80,d:'Il traîne derrière toi et écrase la horde'},
  cor:{n:'Cor de guerre',ic:'souffle',c:'#ffd87a',prix:120,d:'Ton sort de héros revient deux fois plus vite'},
  lanterne:{n:'Lanterne',ic:'amulette',c:'#ffe9a0',prix:120,d:'Près de toi, tes esprits frappent plus vite'}};
// talents d'un héros : 1, puis 2, puis une des deux formes de son sort (A ou B), puis 3
export const PRIXH={1:50,2:90,A:140,B:140,3:220};
export const TALH={
  rodeur:{1:['Carquois','lame','Trois flèches au lieu d’une'],2:['Œil vif','oeil','Plus de coups critiques'],A:['Pluie de flèches','souffle','Les flèches tombent du ciel'],B:['Flèche-comète','comete','La flèche explose au bout'],3:['Chasse sans fin','sablier','Ton sort revient plus vite']},
  chevalier:{1:['Rempart','cape','Le bouclier revient plus vite'],2:['Armure lourde','coeur','Plus de vie, moins de dégâts'],A:['Charge ardente','forge','La charge laisse du feu'],B:['Bond du lion','bond','Il saute et écrase tout'],3:['Sans répit','sablier','Ton sort revient plus vite']},
  mage:{1:['Grande bulle','loupe','La bulle est plus large'],2:['Esprit clair','ressort','Le pouvoir se charge plus vite'],A:['Trou noir','entrave','La bulle aspire, puis implose'],B:['Bulle fidèle','anneau','La bulle te suit'],3:['Hors du temps','sablier','Ton sort revient plus vite']},
  ombre:{1:['Double tenace','cape','Le double tient plus longtemps'],2:['Pied léger','bottes','Plus rapide, plus de critiques'],A:['Lame d’ombre','lame','Tu tranches tout sur ton passage'],B:['Trois doubles','prisme','Trois doubles au lieu d’un'],3:['Insaisissable','sablier','Ton sort revient plus vite']},
  barbare:{1:['Grande hache','loupe','La hache est plus large'],2:['Peau dure','coeur','Plus de vie, elle remonte plus vite'],A:['Deux haches','lame','Il en lance une de chaque côté'],B:['Tourbillon','ressort','La hache tourne autour de toi'],3:['Fureur','sablier','Ton sort revient plus vite']}};
