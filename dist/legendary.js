// Guide Légendaire : rendements calculés à partir des règles de qualité de la 2.1.28.
// Une montée réussie passe au palier suivant, puis chaque palier de plus garde 10 % de chance.
const legendStore='atlas-114-legendaire';
const qualityStep=[.01,.02,.025];
const legendDefault=()=>({tier:3,quality:0,prod:0});
const validLegend=c=>!!c&&whole(c.tier,1,3)&&whole(c.quality,0,4)&&whole(c.prod,-1,4);
let legendPlan=legendDefault(),legendOpen='',legendItem='quality-module-3',legendCount=10;
try{const c=JSON.parse(localStorage.getItem(legendStore));if(validLegend(c))legendPlan=c}catch{}
Object.assign(fr,{'toolbelt-equipment':'Extension de ceinture'});
// [identifiant, recette, machine, recherche, ce que la boucle apporte]
const legendLoops=[
 ['q3','quality-module-3','electromagnetic-plant',null,'Modules de qualité 3'],
 ['p3','productivity-module-3','electromagnetic-plant',null,'Modules de productivité 3'],
 ['s3','speed-module-3','electromagnetic-plant',null,'Modules de vitesse 3'],
 ['blue','processing-unit','electromagnetic-plant','blue','Circuits verts, rouges et bleus'],
 ['lds','casting-low-density-structure','foundry','lds','Plastique, cuivre et acier'],
 ['concrete','concrete-from-molten-iron','foundry',null,'Béton et briques'],
 ['holmium','electromagnetic-plant','electromagnetic-plant',null,'Usines électromagnétiques et holmium'],
 ['supercap','supercapacitor','electromagnetic-plant',null,'Holmium et supraconducteurs'],
 ['carbide','foundry','foundry',null,'Fonderies et carbure de tungstène'],
 ['tungsten','turbo-transport-belt','foundry',null,'Plaques de tungstène'],
 ['drill','big-mining-drill','foundry',null,'Grandes foreuses'],
 ['fiber','toolbelt-equipment','assembling-machine-3',null,'Fibre de carbone'],
 ['bio','biochamber','biochamber',null,'Biochambres'],
 ['cryo','cryogenic-plant','cryogenic-plant',null,'Usines cryogéniques et lithium'],
 ['quantum','quantum-processor','electromagnetic-plant',null,'Processeurs quantiques']
];
const loopRow=id=>legendLoops.find(l=>l[0]===id);
const qualityChance=(n,cfg)=>n*qualityStep[cfg.tier-1]*(1+.3*qualityLevel[cfg.quality]);
function rollQuality(q,chance){
 const out=[0,0,0,0,0];if(q===4){out[4]=1;return out}
 const c=Math.min(1,chance);out[q]=1-c;let left=c;
 for(let i=q+1;i<4;i++){out[i]=left*.9;left*=.1}
 out[4]=left;return out;
}
// Espérance d'objets légendaires par lot d'ingrédients, avec la meilleure répartition de modules à chaque palier.
function loopYield(id,cfg=legendPlan,levels=megaPlan.levels){
 const [,recipe,m,research]=loopRow(id),a=mach[m],slots=a.modules||0;
 const allowed=!db[recipe][7].includes('productivity')&&cfg.prod>=0;
 const base=(a.baseEffect?.productivity||0)+(research?.1*levels[research]:0),p3=cfg.prod>=0?.1*(1+.3*qualityLevel[cfg.prod]):0;
 const splits=Array.from({length:allowed?slots+1:1},(_,p)=>({p,q:slots-p,prod:Math.min(3,base+p*p3)}));
 const last=splits.at(-1),back=[0,1,2,3].map(q=>rollQuality(q,qualityChance(4,cfg)));
 const craft=splits.map(s=>[0,1,2,3].map(q=>rollQuality(q,qualityChance(s.q,cfg))));
 let v=[0,0,0,0,1+last.prod],pick=[0,0,0,0];
 for(let step=0;step<20000;step++){
  const item=back.map(row=>.25*row.reduce((n,x,q)=>n+x*v[q],0));item.push(1);
  const next=[0,0,0,0,v[4]];
  for(let q=0;q<4;q++)splits.forEach((s,j)=>{
   const n=(1+s.prod)*craft[j][q].reduce((t,x,to)=>t+x*item[to],0);
   if(n>next[q]+1e-13){next[q]=n;pick[q]=j}
  });
  const gap=Math.max(...next.map((x,q)=>Math.abs(x-v[q])/Math.max(x,1e-12)));v=next;
  if(gap<1e-10)break;
 }
 return {id,yield:v[0],first:splits[pick[0]],last,prod:base+(allowed?slots*p3:0)};
}
const ratioText=r=>r.yield>=1?'1 lot → '+fmt(r.yield)+' légendaires':fmt(Math.ceil(1/r.yield*(r.yield>.1?10:1))/(r.yield>.1?10:1))+' lots → 1 légendaire';
const lotText=id=>Object.entries(db[loopRow(id)[1]][2]).filter(([k])=>!liquids.has(k)).map(([k,n])=>fmt(n)+' '+names(k)).join(' + ');
const slotText=s=>[s.p?s.p+' P3':'',s.q?s.q+' Q'+legendPlan.tier:''].filter(Boolean).join(' + ');
// Niveau de recherche nécessaire pour ne plus rien perdre au recyclage, avec des P3 donnés.
const capLevel=(m,quality)=>up((3-(mach[m].baseEffect?.productivity||0)-mach[m].modules*.1*(1+.3*qualityLevel[quality]))/.1);

function legendAdvice(){
 const c=legendPlan,l=megaPlan.levels,blueCap=capLevel('electromagnetic-plant',Math.max(0,c.prod)),ldsCap=capLevel('foundry',Math.max(0,c.prod));
 if(!studied('legendary-quality')&&!state.expert)return ['Termine la recherche Qualité légendaire','Elle demande 5 000 cycles et les fioles cryogéniques. Sans elle, toutes les boucles s’arrêtent au palier épique.','rules'];
 if(c.tier<3||c.quality<4)return ['Fabrique d’abord des modules Qualité 3 légendaires','Ils multiplient par 2,5 la chance de toutes les autres boucles. Garde les premiers pour cette boucle, recycleurs compris.','modules'];
 if(c.prod<4)return ['Passe aux P3 légendaires','Ils rapprochent les circuits bleus et les structures légères du plafond de +300 %.','p3'];
 if(l.blue<blueCap)return ['Monte la productivité des circuits bleus au niveau '+blueCap,'Tu es au niveau '+l.blue+'. À partir de '+blueCap+', la boucle ne perd plus rien.','blue'];
 if(l.lds<ldsCap)return ['Monte la productivité des structures légères au niveau '+ldsCap,'Tu es au niveau '+l.lds+'. Tu auras alors cuivre, acier et plastique légendaires sans perte.','lds'];
 return ['Tes deux grosses boucles sont sans perte','Passe aux matériaux des planètes, puis fabrique tes machines directement en légendaire.','machines'];
}
const tutorials=()=>[
 ['Les bases',[
  ['rules','Comprendre la qualité en deux minutes','info',[
   'Tous les ingrédients solides d’une fabrication doivent avoir la même qualité. Un seul ingrédient rare bloque une recette légendaire.',
   'Les fluides n’ont pas de qualité. Le fer fondu, l’acide ou l’eau conviennent à une fabrication légendaire. C’est la clé des structures légères en fonderie.',
   'Un module de qualité donne une chance de monter d’un palier. Ensuite, chaque palier supplémentaire garde 10 % de chance.',
   'Des ingrédients légendaires donnent toujours un objet légendaire. À ce stade, remplace les modules de qualité par de la productivité si la recette l’accepte.',
   'Le recycleur rend 25 % des ingrédients et peut les améliorer. Il accepte quatre modules de qualité.'],
   'Les modules de vitesse baissent la qualité. N’en mets pas dans une machine de boucle, et contrôle sa chance affichée avant d’ajouter un diffuseur.'],
  ['method','La méthode : peu de boucles, beaucoup de machines','route',[
   'N’essaie pas de mettre des modules de qualité partout. Tu remplirais tes tapis de cinq qualités pour chaque objet.',
   'Garde ton usine principale en qualité normale. Prélève ses surplus pour alimenter des boucles séparées.',
   'Produis en masse les matériaux communs : circuits, plastique, cuivre, acier, fer et béton.',
   'Ajoute ensuite les matériaux de chaque planète : holmium, tungstène, fibre et lithium.',
   'Fabrique enfin machines, modules et diffuseurs directement avec ces matériaux.'],
   'Une boucle consomme beaucoup. Mets une limite sur les coffres d’entrée pour ne pas affamer ta science.'],
  ['build','Construire une boucle qui ne se bloque pas','layers',[
   'Pose une machine par qualité, avec la recette réglée sur cette qualité : normale, inhabituelle, rare, épique et légendaire.',
   'Envoie les produits vers les recycleurs, sauf le légendaire. Un bras filtré sur la qualité légendaire le sort vers un coffre.',
   'Renvoie les ingrédients recyclés vers la machine de même qualité, par bras filtrés ou par robots.',
   'Si tu utilises des robots, règle un coffre de demande par qualité et range tout dans des coffres de stockage filtrés.',
   'Ajoute un trop-plein : au-dessus d’un seuil, un bras commandé par circuit renvoie l’ingrédient en excès dans un recycleur.',
   'Teste avec peu d’objets, puis duplique la boucle entière.'],
   'Le blocage vient presque toujours d’un ingrédient en trop dans une qualité intermédiaire. Il faut au moins un lot complet par qualité pour relancer la machine.'],
  ['obsolete','Ce qui ne marche plus en 2.1','target',[
   'Le retraitement des astéroïdes refuse les modules de qualité. Les vaisseaux qui montaient les fragments jusqu’au légendaire ne fonctionnent plus.',
   'Le broyage simple et avancé accepte toujours ces modules, mais sans boucle sur le fragment. Le rendement est faible.',
   'Un Qualité 3 normal donne 2,5 % de chance et un légendaire 6,25 %. Les anciens tutos emploient les mêmes valeurs, car seul l’affichage interne a changé.',
   'Le recyclage du béton est dix fois plus rapide, ce qui rend sa boucle plus compacte.'],
   'Vérifie la date des tutos et des plans que tu trouves. Beaucoup reposent encore sur les astéroïdes.']]],
 ['Les modules, à faire en premier',[
  ['modules','Qualité 3 légendaire','q3',[
   'Fabrique les Qualité 1 et 2 en usine électromagnétique pour profiter du bonus de 50 %.',
   'Monte une boucle sur le Qualité 3 : cinq modules de qualité dans chaque usine et quatre dans chaque recycleur.',
   'Recycle tout Qualité 3 qui n’est pas légendaire. Tu récupères des Qualité 2, des circuits et des supraconducteurs parfois améliorés.',
   'Installe tes modules rares et épiques dans la boucle au fur et à mesure. Elle s’accélère toute seule.',
   'Une fois la boucle équipée en légendaire, garde les suivants pour les circuits bleus.'],
   'Vise d’abord neuf modules légendaires : cinq pour une usine et quatre pour un recycleur.'],
  ['p3','Productivité 3 et Vitesse 3','p3',[
   'Reprends exactement la boucle des Qualité 3 et change la recette.',
   'Le P3 demande un œuf de déchiqueteur. Le Vitesse 3 demande du carbure de tungstène.',
   'Alimente les œufs au compte-gouttes et place des tourelles : un œuf oublié éclot.',
   'Équipe d’abord les machines des boucles de circuits et de structures, puis les biolaboratoires.'],
   'Ne cherche pas à obtenir des œufs légendaires seuls. Recycle le module fini, c’est bien plus rentable.']]],
 ['Les matériaux de base',[
  ['blue','Circuits verts, rouges et bleus','blue',[
   'Installe l’usine électromagnétique avec des P3 et les recycleurs avec des modules de qualité.',
   'Fabrique des circuits bleus puis recycle-les. Les circuits verts et rouges reviennent, parfois améliorés.',
   'L’acide est perdu au recyclage. Prévois une arrivée continue.',
   'À +300 % de productivité, quatre circuits bleus rendent un lot complet : la boucle ne perd plus rien.',
   'Sors les circuits bleus légendaires, puis recycle une partie d’entre eux pour obtenir des verts et des rouges légendaires.'],
   'Avant le plafond, laisse l’Atlas choisir entre productivité et qualité dans la machine : le tableau des rendements donne la meilleure répartition.'],
  ['lds','Plastique, cuivre et acier','lds',[
   'Utilise la recette de moulage en fonderie. Le fer et le cuivre fondus n’ont pas de qualité, donc seul le plastique compte.',
   'Coule des structures légères et recycle-les. Chaque recyclage rend du plastique, du cuivre et de l’acier.',
   'Renvoie seulement le plastique dans la fonderie. Le cuivre et l’acier légendaires sont un gain net.',
   'À +300 %, cinq plastiques légendaires donnent quatre structures, qui rendent cinq plastiques, vingt cuivres et deux aciers.',
   'Évacue le cuivre et l’acier de qualité inférieure vers un trop-plein.'],
   'C’est la meilleure boucle du jeu une fois au plafond : elle fabrique du cuivre et de l’acier légendaires à partir de métal fondu normal.'],
  ['iron','Fer légendaire','iron-plate',[
   'Recycle des circuits verts légendaires. Quatre circuits rendent en moyenne une plaque de fer et trois câbles de cuivre.',
   'Prends ces circuits verts dans la boucle des circuits bleus.',
   'Garde les câbles pour refaire des circuits ou des diffuseurs.',
   'Fabrique ensuite engrenages, tiges et tuyaux directement en légendaire.'],
   'Ne recycle pas des plaques de fer seules : elles ne rendent que 25 % d’elles-mêmes.'],
  ['concrete','Béton et briques','concrete',[
   'Moule le béton en fonderie : cinq briques et du fer fondu donnent dix bétons, avec le bonus de 50 %.',
   'Recycle le béton inférieur au légendaire. Tu récupères des briques améliorées et un peu de minerai de fer.',
   'Évacue le minerai, sinon il finit par bloquer le recycleur.',
   'Transforme le béton légendaire en béton armé avec des tiges et de l’acier légendaires.'],
   'Le béton armé sert à presque toutes les grandes machines. Lance cette boucle tôt, même petite.']]],
 ['Les matériaux des planètes',[
  ['holmium','Holmium et supraconducteurs','supercap',[
   'Boucle des supercondensateurs : ils contiennent de l’holmium et des supraconducteurs, et acceptent la productivité.',
   'Sur Fulgora, tu peux aussi boucler l’usine électromagnétique elle-même si tu veux surtout des usines.',
   'Recycle une partie des supercondensateurs légendaires pour récupérer plaques d’holmium et supraconducteurs.',
   'L’électrolyte est perdu à chaque passage : réserve de la solution d’holmium normale.'],
   'La solution d’holmium est un fluide. Une plaque légendaire doit donc venir du recyclage ou d’un module de qualité.'],
  ['tungsten','Tungstène et carbure','carbide',[
   'Pour le carbure, boucle la fonderie sur Vulcanus. Elle se fabrique dans une autre fonderie avec le bonus de 50 %.',
   'Pour les plaques, boucle le convoyeur turbo. Il contient cinq plaques de tungstène et le reste revient aussi au recyclage.',
   'Une boucle de grandes foreuses donne en même temps des foreuses et du carbure.',
   'Garde les objets finis légendaires dont tu as besoin et recycle les autres.'],
   'Le bras de sortie doit filtrer la qualité avant le recycleur, sinon tu détruis tes légendaires.'],
  ['fiber','Fibre de carbone et biochambres','fiber',[
   'La fibre seule ne rend que 25 % d’elle-même. Boucle plutôt l’extension de ceinture, faite de fibre et de circuits rouges.',
   'Fais-le sur Nauvis ou Fulgora, sans produit périssable dans la boucle.',
   'Pour les biochambres, reste sur Gléba et utilise une biochambre avec des œufs frais.',
   'Brûle les œufs en trop et protège la zone.'],
   'Évite de boucler les bras empileurs : la gelée pourrit et bloque les recycleurs.'],
  ['cryo','Lithium et processeurs quantiques','cryo',[
   'Boucle l’usine cryogénique sur Aquilo. Ses huit emplacements compensent l’absence de bonus natif.',
   'Le processeur quantique se boucle en usine électromagnétique et rend carbure, fibre, lithium et supraconducteurs.',
   'Chauffe aussi les recycleurs et les bras de la boucle.',
   'Le fluorocétone chaud doit toujours pouvoir repartir vers le refroidissement.'],
   'Avec des composants déjà légendaires, passe directement à la fabrication et supprime la boucle.']]],
 ['Utiliser tes légendaires',[
  ['machines','Dans quel ordre équiper ta base','gear',[
   'Modules de qualité des boucles, recycleurs et usines des boucles.',
   'P3 des biolaboratoires, puis des machines de science.',
   'Diffuseurs et Vitesse 3 : un diffuseur légendaire est plus efficace et consomme six fois moins.',
   'Usines électromagnétiques, fonderies et usines cryogéniques de la mégabase.',
   'Grandes foreuses : en légendaire, elles épuisent six fois moins le gisement.',
   'Collecteurs, propulseurs et tourelles du vaisseau prométhium.'],
   'Utilise la liste de courses ci-dessous pour connaître les matériaux légendaires nécessaires.'],
  ['mall','Un atelier légendaire automatique','plan',[
   'Rassemble les matériaux légendaires dans un réseau logistique séparé du reste.',
   'Pose un assembleur par machine à produire, avec la recette réglée sur la qualité légendaire.',
   'Règle les coffres de demande sur des ingrédients légendaires, puis limite chaque coffre de sortie.',
   'Fabrique aussi les pièces intermédiaires en légendaire : engrenages, tuyaux, moteurs et câbles.',
   'Pour remplacer tes machines, crée un planificateur d’amélioration de la version normale vers la version légendaire.'],
   'Laisse les robots retirer les anciennes machines, puis recycle-les ou garde-les pour d’autres planètes.']]]
];
function tutorialCard([id,title,icon,steps,trap]){
 const loops=({modules:['q3'],p3:['p3','s3'],blue:['blue'],lds:['lds'],concrete:['concrete'],holmium:['supercap','holmium'],tungsten:['carbide','tungsten','drill'],fiber:['fiber','bio'],cryo:['cryo','quantum']})[id]||[];
 const image=paths[icon]?ico(icon,22):pic(loopRow(icon)?loopRow(icon)[1]==='casting-low-density-structure'?'low-density-structure':loopRow(icon)[1]==='concrete-from-molten-iron'?'concrete':loopRow(icon)[1]:icon);
 return `<details class="tuto" id="tuto-${id}" ${legendOpen===id?'open':''} ontoggle="if(this.open)legendOpen='${id}'"><summary>${image}<strong>${title}</strong>${ico('down',18)}</summary><div class="tutoBody">
 ${loops.map(k=>{const r=loopYield(k);return `<div class="tutoRate"><b>${ratioText(r)}</b><span>${loopRow(k)[4]}. Un lot : ${lotText(k)}. ${names(loopRow(k)[2])} avec ${slotText(r.first)}, puis ${slotText(r.last)} pour le palier légendaire. Recycleur avec 4 Q${legendPlan.tier}.</span></div>`}).join('')}
 <ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol><p class="tutoTrap"><b>À surveiller</b> ${trap}</p></div></details>`;
}
function openTutorial(id){legendOpen=id;$('legendGuide').innerHTML=legendGuide();$('tuto-'+id)?.scrollIntoView({block:'start',behavior:'smooth'})}
const legendGuide=()=>tutorials().map(([group,list])=>`<section class="card"><div class="cap">${ico('book',22)}<h2>${group}</h2></div><div class="megaList">${list.map(tutorialCard).join('')}</div></section>`).join('');
function legendRates(){
 const [title,text,id]=legendAdvice();
 return `<div class="legendNext"><small>Ta prochaine étape</small><strong>${title}</strong><p>${text}</p><button class="primary" onclick="openTutorial('${id}')">Voir le tuto</button></div>
 ${table(['Tu obtiens','Rendement','Machine','Modules sous le légendaire'],legendLoops.map(l=>{const r=loopYield(l[0]);return ['<b>'+l[4]+'</b>',ratioText(r),names(l[2]),slotText(r.first)]}))}
 <p class="content fine">Un lot correspond aux ingrédients solides d’une fabrication. Le calcul choisit à chaque palier la meilleure répartition entre productivité et qualité pour économiser les matériaux. C’est une moyenne sur un grand nombre d’essais, avec quatre modules de qualité par recycleur.</p>`;
}
function setLegend(field,value){
 const v=num(value);
 if(field==='blue'||field==='lds'){
  if(!whole(v,0,300)){$('legendRates').innerHTML='<p class="content">Entre un niveau de 0 à 300.</p>';return}
  megaPlan.levels[field]=v;saveMega();
 }else{
  const next={...legendPlan,[field]:v};if(!validLegend(next))return;
  legendPlan=next;try{localStorage.setItem(legendStore,JSON.stringify(legendPlan))}catch{}
 }
 $('legendRates').innerHTML=legendRates();$('legendGuide').innerHTML=legendGuide();
}
// Liste de courses : on s'arrête aux matériaux qu'une boucle fournit.
const legendStops=new Set('iron-plate copper-plate steel-plate plastic-bar stone-brick stone concrete electronic-circuit advanced-circuit processing-unit low-density-structure holmium-plate superconductor supercapacitor tungsten-carbide tungsten-plate carbon-fiber carbon lithium-plate quantum-processor biter-egg pentapod-egg bioflux nutrients jelly uranium-235 coal wood sulfur explosives'.split(' '));
const legendTargets=['quality-module-3','productivity-module-3','speed-module-3','beacon','recycler','electromagnetic-plant','foundry','cryogenic-plant','biochamber','biolab','assembling-machine-3','electric-furnace','chemical-plant','oil-refinery','big-mining-drill','pumpjack','stack-inserter','roboport','logistic-robot','construction-robot','rocket-silo','asteroid-collector','crusher','thruster','rocket-turret','railgun-turret','fusion-reactor','fusion-generator'];
function shopping(item,count){
 const need={};
 function add(k,n,root){
  const r=db[k];
  if(!root&&(legendStops.has(k)||!r||!r[3][k])){need[k]=(need[k]||0)+n;return}
  const runs=n/r[3][k];
  for(const [id,x] of Object.entries(r[2]))if(!liquids.has(id))add(id,x*runs);
 }
 add(item,count,true);return need;
}
function shoppingList(){
 return '<div class="ingredients">'+Object.entries(shopping(legendItem,legendCount)).sort((a,b)=>b[1]-a[1]).map(([k,n])=>'<span>'+pic(k)+names(k)+' <b>× '+fmt(up(n))+'</b></span>').join('')+'</div>';
}
function setShopping(field,value){
 if(field==='item'&&legendTargets.includes(value))legendItem=value;
 if(field==='count'){const v=num(value);if(!whole(v,1,100000)){$('shopping').innerHTML='<p>Entre une quantité de 1 à 100 000.</p>';return}legendCount=v}
 $('shopping').innerHTML=shoppingList();
}
function legendPage(){
 const c=legendPlan,opt=(v,label,cur)=>`<option value="${v}" ${v===cur?'selected':''}>${label}</option>`;
 return `<div class="sub"><div><div class="eyebrow">Qualité · 2.1.28</div><h1>Tout en légendaire</h1></div></div>
 <section class="card legendCalc"><div class="cap">${ico('target')}<h2>Où tu en es</h2></div><div class="content"><div class="fields">
 <label>Tes modules de qualité<select onchange="setLegend('tier',this.value)">${[1,2,3].map(n=>opt(n,'Qualité '+n,c.tier)).join('')}</select></label>
 <label>Leur qualité<select onchange="setLegend('quality',this.value)">${qualityNames.map((n,q)=>opt(q,n,c.quality)).join('')}</select></label>
 <label>Tes modules P3<select onchange="setLegend('prod',this.value)">${opt(-1,'Aucun',c.prod)}${qualityNames.map((n,q)=>opt(q,n,c.prod)).join('')}</select></label>
 <label>Productivité circuits bleus<input type="number" inputmode="numeric" min="0" max="300" value="${megaPlan.levels.blue}" oninput="setLegend('blue',this.value)"></label>
 <label>Productivité structures légères<input type="number" inputmode="numeric" min="0" max="300" value="${megaPlan.levels.lds}" oninput="setLegend('lds',this.value)"></label>
 </div></div><div id="legendRates">${legendRates()}</div></section>
 <div id="legendGuide" class="stack">${legendGuide()}</div>
 <section class="card shoppingCard"><div class="cap">${ico('list')}<h2>Liste de courses légendaire</h2></div><div class="content"><div class="fields">
 <label>Objet<select onchange="setShopping('item',this.value)">${legendTargets.map(k=>opt(k,names(k),legendItem)).join('')}</select></label>
 <label>Quantité<input type="number" inputmode="numeric" min="1" max="100000" value="${legendCount}" oninput="setShopping('count',this.value)"></label></div>
 <div id="shopping">${shoppingList()}</div><p class="fine">Matériaux légendaires pour une fabrication directe, sans productivité ni fluides.</p></div></section>`;
}
