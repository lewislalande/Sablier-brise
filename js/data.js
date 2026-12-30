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
export const SORTS={union:{n:'Grande fusion',c:'#fff1c0',ic:'prisme'},bulle:{n:'Bulles de pouvoir',c:'#ff9af0',ic:'comete'},roulade:{n:'Roulade',c:'#f6ead2',ic:'roulade'},bombe:{n:'Porteurs de braise',c:'#ffd34a',ic:'forge'},...Object.fromEntries(Object.entries(ELEMENTS).map(([k,e])=>[k,{n:e.sort,c:e.c,ic:e.ic}])),...FUSIONS};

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
  feu:{frag:{n:'Fragmentation',ic:'comete',d:'Chaque boule éclate en trois autres'},bras:{n:'Brasier',ic:'forge',d:'Le sol reste en feu'},cour:{n:'Couronne de feu',ic:'ressort',d:'Des flammes tournent autour de l’esprit'}},
  givre:{lanc:{n:'Lances de glace',ic:'lame',d:'De grandes lances transpercent la horde'},bris:{n:'Brise-glace',ic:'prisme',d:'Un ennemi gelé qui meurt gèle ses voisins'},gard:{n:'Garde de givre',ic:'cape',d:'Une onde gèle tout autour de toi'}},
  foudre:{orag:{n:'Orage',ic:'courroux',d:'La foudre tombe du ciel'},ramu:{n:'Ramure',ic:'souffle',d:'L’éclair se divise'},surt:{n:'Surtension',ic:'foudre',d:'Les ennemis foudroyés explosent'}},
  vent:{reto:{n:'Boomerang',ic:'roulade',d:'Les lames reviennent vers l’esprit'},siph:{n:'Siphon',ic:'entrave',d:'L’esprit attire les ennemis'},faux:{n:'Grande faux',ic:'cri',d:'Un coup circulaire fauche tout autour'}},
};
export const POUVOIRS={gean:{n:'Colosse',ic:'loupe',d:'Un pouvoir gigantesque'},rafa:{n:'Rafale',ic:'souffle',d:'Le pouvoir frappe à trois endroits'},sill:{n:'Sillage',ic:'forge',d:'Le sol reste dangereux après le pouvoir'}};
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
export const CLASSES={tisseur:{n:'Tisseur',mod:'ranger',c:'#f2b84b',pv:125,vit:6.6,arm:1},allie:{n:'Allié',mod:'knight',c:'#7fc4ff',pv:125,vit:6.6,arm:1}};
// el : élan avant le coup, en secondes · al : allonge au-delà du corps · pas : longueur d'une foulée
export const ENNEMIS={
  araignee:{n:'Tisseuse naine',pv:9,v:3.8,atk:6,xp:1,r:.5,h:.95,el:.42,al:1.15,pas:1.6},
  rodeur:{n:'Rôdeur d’os',pv:17,v:2.75,atk:9,xp:1,r:.5,h:1.75,el:.55,al:1.4,pas:1.9},
  guerrier:{n:'Guerrier d’os',pv:58,v:2.35,atk:16,xp:3,r:.62,h:2.1,el:.7,al:1.9,pas:2.1},
  mage:{n:'Mage d’os',pv:26,v:2.3,atk:10,xp:2,r:.5,h:1.9,el:.7,tir:9.5,pas:1.9},
  veuve:{n:'Veuve d’ocre',pv:520,v:3.3,atk:24,xp:25,r:1.5,h:2.2,elite:1,el:.75,al:2.7,pas:3.4},
  boss:{n:'Grondecorne',pv:2600,v:3.5,atk:24,xp:120,r:1.7,h:4.6,boss:1,pas:4},
};
// horde : [début en s, nombre visé, mélange]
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
