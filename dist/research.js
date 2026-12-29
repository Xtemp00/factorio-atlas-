// Une technologie possède un seul jalon de validation dans chaque parcours.
const studyPlan=(i,l=isLegend(i))=>l&&i>=51?qualityTech[i-51]:routeTech[i];
const studySteps=(i,l=isLegend(i))=>{const p=studyPlan(i,l);return [...p.first,...p.later]};
const studied=id=>state.research[id]===true||state.research[id]==='legacy'||(state.expert===true&&studyOwner[id]<expertFrom);
const studyOwner=Object.fromEntries(core.flatMap((_,i)=>studySteps(i,true).map(k=>[k,i])));
function studyClosure(keys){
 const seen=new Set();
 function visit(id){
  if(seen.has(id))return;
  const t=techBook[id];
  t.needs.forEach(visit);t.packs?.forEach(visit);seen.add(id);
 }
 keys.forEach(visit);
 return [...seen].sort((a,b)=>studyOwner[a]-studyOwner[b]);
}
function validStudies(v){
 return v===undefined||!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,n])=>
 Object.hasOwn(techBook,k)&&(typeof n==='boolean'||n==='legacy'));
}
const edgeTech='stellar-discovery-solar-system-edge';
function migrateStudies(v){
 if(v.research){
  // En 2.0, la recherche du prométhium ouvrait aussi la limite du système. Le jeu l'accorde de la même façon.
  if(v.research['promethium-science-pack']&&v.research[edgeTech]===undefined)v.research[edgeTech]='legacy';
  return v;
 }
 v.research={};
 // An old completed milestone must stay complete. Label inferred unlocks explicitly.
 for(let i=0;i<core.length;i++){
  for(const l of (i<51?[false]:[false,true])){
   const pre=i+'-'+Number(l)+'-',s=originStage(i,l);
   if(tasks(i).every((_,j)=>v.checks[pre+j]===true)&&
     Object.keys(s[3]).every((k,j)=>num(v.measures[pre+j])>=lot(s,k))){
    for(const k of studySteps(i,l))v.research[k]='legacy';
   }
  }
 }
 return v;
}
function toggleStudy(k){
 const i=state.i;
 if(!studySteps(i).includes(k))return;
 const prev=state.research[k]||false;
 state.research[k]=!studied(k);persist();
 if(!advance({i,field:'research',k,prev})){
  render();
  $('research-'+k)?.focus({preventScroll:true});
 }
}
const studyActions={
 'steam-power':'Produis 50 plaques de fer au four en pierre. Tu débloques les tuyaux, la pompe côtière, la chaudière et la machine à vapeur.',
 electronics:'Produis 10 plaques de cuivre. Tu peux alors fabriquer les câbles, les circuits verts, les poteaux et le laboratoire.',
 'automation-science-pack':'Après les deux déblocages, fabrique 1 laboratoire avec 10 circuits verts, 10 engrenages et 4 convoyeurs jaunes. Branche-le sur le réseau à vapeur.',
 'electric-mining-drill':'Fabrique 25 fioles rouges à la main avec 25 plaques de cuivre et 25 engrenages. Sélectionne « Foreuse électrique » et alimente le laboratoire.',
 logistics:'Débloque les répartiteurs et les convoyeurs souterrains pour distribuer minerai et combustible.',
 automation:'Débloque la machine d’assemblage 1 et le bras long. Les 10 fioles rouges peuvent être fabriquées à la main.',
 'logistic-science-pack':'Utilise les fioles rouges pour débloquer la recette verte. Fournis ensuite des bras et des convoyeurs à la ligne.',
 'steel-processing':'Fais passer les plaques de fer dans une deuxième rangée de fours.',
 'automation-2':'Prépare les assembleurs 2 pour les recettes à fluide.',
 'electric-energy-distribution-1':'Débloque les poteaux électriques moyens et les grands pylônes.',
 'logistics-2':'Débloque les convoyeurs rouges et prépare le chemin de fer.',
 engine:'Automatise les moteurs pour les locomotives et la science bleue.',
 railway:'Débloque les rails, locomotives et wagons de marchandises.',
 'advanced-material-processing':'Débloque le four en acier avant de remplacer les fours en pierre.',
 'automated-rail-transportation':'Débloque les arrêts de train pour ta première gare.',
 'fluid-handling':'Installe réservoirs et pompes pour les circuits de fluides.',
 'oil-gathering':'Fabrique une pompe à pétrole et pose-la sur un puits.',
 'oil-processing':'Extrais du pétrole brut avec une pompe alimentée. Cette action débloque la raffinerie et l’usine chimique.',
 'chemical-science-pack':'La recette bleue se débloque avec les sciences rouge et verte.',
 'circuit-network':'Relie les pompes aux réservoirs et règle les seuils de craquage.',
 'rocket-silo':'Débloque le silo, les pièces de fusée, le pack de démarrage et les fondations spatiales.',
 'space-platform':'Crée ta première plateforme en orbite de Nauvis en lançant le pack de démarrage. Tu débloques les collecteurs et broyeurs.',
 'space-science-pack':'Construis un collecteur d’astéroïdes sur la plateforme. Collecte et broie les trois types de fragments.',
 'planet-discovery-fulgora':'Ouvre la route de Fulgora et débloque le paratonnerre.',
 recycling:'Sur Fulgora, mine une ruine de voûte fulgorienne. Tu débloques le recycleur et le tri des débris.',
 'holmium-processing':'Obtiens 1 minerai d’holmium en recyclant des débris sur Fulgora.',
 'electromagnetic-plant':'Produis 50 plaques d’holmium. Utilise un assembleur 2 pour les premières plaques. Prévois 150 plaques pour construire la première usine.',
 'electromagnetic-science-pack':'Fabrique 1 supercondensateur sur Fulgora.',
 agriculture:'Mine un stromatolite de fer sur Gléba. Tu débloques la tour agricole et les nutriments à partir de pourriture.',
 yumako:'Récolte un arbre à yumako sur Gléba pour débloquer le traitement du fruit.',
 jellynut:'Récolte un arbre gélatineux sur Gléba pour débloquer le traitement des noix.',
 biochamber:'Produis 10 nutriments après les deux récoltes. Utilise la pourriture dans un assembleur 2 pour démarrer.',
 bioflux:'Fabrique 1 chambre biologique. Il faut notamment 1 œuf de pentapode pris sur un radeau et 5 nutriments.',
 'heating-tower':'Mine un stromatolite de cuivre sur Gléba avant de repartir. Tu débloques la tour de chauffage, les conduites, les échangeurs et les turbines.',
 'artificial-soil':'Fabrique 500 nutriments après les deux récoltes. Garde la boucle en marche.',
 'bacteria-cultivation':'Produis 1 bioflux après avoir débloqué sa recette.',
 'bioflux-processing':'Produis 25 bioflux pour débloquer les procédés biologiques.',
 'agricultural-science-pack':'Une fois les trois prérequis acquis, laisse la ligne produire les 100 bioflux demandés.',
 'calcite-processing':'Extrais de la calcite sur Vulcanus.',
 'tungsten-carbide':'Mine un grand rocher volcanique. Récupère le tungstène des rochers pour commencer sans grande foreuse.',
 foundry:'Fabrique 1 carbure de tungstène pour débloquer la fonderie. Accumule ensuite 50 carbures pour la construire.',
 'big-mining-drill':'Fabrique 1 fonderie. À partir de lave et de calcite, prépare 200 unités de fer fondu. Réserve aussi 20 carbures pour la première grande foreuse.',
 'tungsten-steel':'Fabrique 1 grande foreuse minière pour débloquer les plaques de tungstène.',
 'metallurgic-science-pack':'Produis 1 plaque de tungstène en fonderie.',
 'planet-discovery-aquilo':'Ouvre la route et les recettes de séparation de la solution ammoniacale et de plateforme de glace.',
 'lithium-processing':'Mine une grande formation de glace de lithium sur Aquilo avant de traiter la saumure.',
 'cryogenic-plant':'Produis 1 plaque de lithium. Réserve 20 plaques pour la première usine cryogénique.',
 'cryogenic-science-pack':'Fabrique 1 usine cryogénique sur Aquilo.',
 'railgun':'Débloque le canon, sa tourelle et les munitions pour les énormes astéroïdes.',
 'captivity':'Fabrique les fusées de capture. Prépare une livraison de bioflux frais sur Nauvis.',
 'biter-egg-handling':'Capture un nid de déchiqueteurs sur Nauvis avec une fusée de capture. Nourris-le au bioflux. Les recettes liées aux œufs se débloquent ici.',
 'stellar-discovery-solar-system-edge':'Débloque la limite du système solaire, la destination de la victoire. Il faut la fusion et le canon électromagnétique. Aucun nid capturé n’est nécessaire.',
 'promethium-science-pack':'Débloque la recette du prométhium et la planète brisée. Cette recherche est facultative et vient après la victoire.',
 'uranium-mining':'Prépare des foreuses électriques et une alimentation en acide sulfurique.',
 'uranium-processing':'Extrais du minerai d’uranium. Lance ensuite les centrifugeuses pour obtenir de l’uranium 235.',
 biolab:'Réserve 3 unités d’uranium 235 et 10 œufs pour chaque laboratoire biologique.',
 'legendary-quality':'Débloque le niveau de qualité légendaire. Les machines et modules de cette qualité restent à fabriquer ou à trier.',
 'productivity-module-3':'Prépare les œufs et les modules requis pour les P3. Le calcul du profil suppose des P3 de qualité légendaire.'
};
const studyTips={
 1:'Commence avec une foreuse thermique et un four en pierre. Alimente-les au charbon, puis fais fondre le fer et le cuivre en parallèle. Garde la production thermique jusqu’à la fin de la recherche électrique.',
 2:'Les foreuses électriques viennent du jalon 1. Renforce la centrale avant de doubler la fusion.',
 3:'La foreuse et les premières fioles sont déjà débloquées. Tu vas maintenant automatiser la fabrication des fioles rouges.',
 5:'Commence avec les assembleurs 1. Produis les premières fioles vertes avant de financer les recherches à deux couleurs.',
 10:'Fabrique les premières fioles bleues avant de lancer les recherches de raffinage avancé et de robotique.',
 12:'Les coffres de stockage et de fourniture passive suffisent pour ce test. Les coffres de demande exigent Système logistique, accessible après la science spatiale.',
 15:'Réserve le premier départ au pack de démarrage. Compte ce lancement dans le test seulement s’il a lieu pendant la mesure.',
 16:'Les collecteurs et les broyeurs deviennent disponibles après la création de la première plateforme.',
 18:'Rapatrie les fioles blanches sur Nauvis. La découverte de Fulgora doit être terminée avant le vol.',
 21:'Commence à la main sur les ruines, puis alimente le recycleur. Le premier minerai d’holmium débloque la suite.',
 25:'Prévois un assembleur 2, du remblai et des circuits. Récolte un premier œuf sur un radeau dès ce jalon pour construire la chambre biologique.',
 26:'Poursuis la production jusqu’au déclenchement de chaque technologie. Le jeu compte les fabrications une fois ses prérequis remplis.',
 29:'Le carbone peut venir du broyage des astéroïdes en orbite ou de la recette de combustion de la pourriture déverrouillée avec la chambre biologique.',
 30:'Les dégâts des projectiles préparent les combats spatiaux. Explosifs avancés 2 est nécessaire pour les tourelles lance-missiles.',
 34:'Les rochers fournissent le premier tungstène. La grande foreuse du calcul correspond au régime continu, après construction de la fonderie.',
 38:'La tour de chauffage se débloque sur Gléba. Vérifie ce déblocage avant la recherche d’Aquilo et le départ du vaisseau.',
 43:'Livre les premières fioles cryogéniques pour financer les processeurs quantiques.',
 48:'Cette recherche consomme 1 000 fioles de chacune des dix sciences affichées. Constitue le stock avant de lancer les derniers essais en vol.',
 50:'La capture d’un nid précède la recherche des biolaboratoires. Commence le traitement de l’uranium le plus tôt possible. Les 10 laboratoires consomment 30 unités d’uranium 235 au total.'
};
const studyPhases={
 5:'Dès les premières fioles vertes',10:'Dès les premières fioles bleues',15:'Au premier lancement',18:'Avant le départ pour Fulgora',
 21:'Au démarrage du tri',23:'À la première production',24:'Avant le départ pour Gléba',25:'Avant de quitter Gléba',26:'Pendant la production',
 30:'Avec la ligne militaire en service',32:'Pour la série suivante',33:'Avant le départ pour Vulcanus',36:'À la première plaque',37:'Après livraison des fioles',
 40:'À la première plaque',41:'À la première usine',43:'Après livraison des fioles',44:'Pour préparer la fin de partie',48:'Avant le vol de victoire'
};
const packOrder=['automation','logistic','military','chemical','production','utility','space','metallurgic','agricultural','electromagnetic','cryogenic','promethium'].map(n=>n+'-science-pack');
const packNames=['rouge','verte','militaire','bleue','violette','jaune','spatiale','métallurgique','agricole','électromagnétique','cryogénique','prométhium'];
const packName=k=>packNames[packOrder.indexOf(k)]||techBook[k].title;
function studyTime(s){
 const time=Math.ceil(s);
 return [[Math.floor(time/3600),'h'],[Math.floor(time/60)%60,'min'],[time%60,'s']].filter(v=>v[0]).map(([v,u])=>fmt(v)+' '+u).join(' ')||'0 s';
}
const packIcons=keys=>keys.map(k=>`<img src="i/${k}.png" alt="${packName(k)}" title="${esc(techBook[k].title)}">`).join('');
function studyCost(k){
 const t=techBook[k];
 if(t.trigger)return `<span class="byAction">${ico('power',15)} Déblocage par action</span>`;
 return `<span class="costLine"><span class="scienceCost">${packIcons(t.packs)}<strong>${fmt(t.count)} ${t.packs.length>1?'de chaque':'fioles '+packName(t.packs[0])+'s'}</strong></span>
 <span class="timeCost" title="${fmt(t.count)} cycles × ${t.seconds} s">${studyTime(t.count*t.seconds)} · 1 labo</span></span>`;
}
function studyItem(k,pos){
 const t=techBook[k],ok=studied(k);
 return `<button type="button" class="researchItem ${ok?'checked':''}" role="checkbox" aria-checked="${ok}" id="research-${k}" onclick="toggleStudy('${k}')">
 <span class="box">${ok?ico('check',16):''}</span>
 <span class="techCopy"><span class="techTitle"><small>${pad(pos)}</small> ${esc(t.title)}</span>
 ${studyCost(k)}${studyActions[k]?`<span class="techAction">${studyActions[k]}</span>`:''}
 ${state.research[k]==='legacy'?'<span class="techAction">Repris de ton ancien journal.</span>':''}</span></button>`
}
function studyBudget(keys){
 const packs={},seconds=keys.reduce((sum,k)=>{
  const t=techBook[k];if(t.trigger)return sum;
  for(const p of t.packs)packs[p]=(packs[p]||0)+t.count;
  return sum+t.seconds*t.count;
 },0);
 return {seconds,packs};
}
function studyTotals(keys){
 const {packs,seconds}=studyBudget(keys);
 if(!seconds||keys.filter(k=>techBook[k].count).length<2)return '';
 return `<div class="studyTotal"><b>Coût du jalon</b>${packOrder.filter(k=>packs[k]).map(k=>`<span>${packIcons([k])} ${fmt(packs[k])}</span>`).join('')}</div>`
}
function studyJump(k){
 const owner=studyOwner[k],status=studied(k)?'Cochée':'À vérifier';
 return `<button class="studyJump ${studied(k)?'known':''}" title="${status} · Ouvrir le jalon ${owner+1}" onclick="studyAt(${owner})">${studied(k)?ico('check',14):''}${esc(techBook[k].title)}<small>J${pad(owner+1)}</small></button>`;
}
function studyAt(i){
 choose(i,0);
 $('technologies').scrollIntoView({block:'start'});
}
function studyPanel(i){
 const p=studyPlan(i),fresh=studySteps(i);
 const old=[...new Set([...p.direct,...fresh.flatMap(k=>techBook[k].needs)])].filter(k=>!fresh.includes(k));
 const group=(title,keys,offset)=>keys.length?`<div class="phaseHead">${title}</div><div class="studyGrid">${keys.map((k,j)=>studyItem(k,offset+j+1)).join('')}</div>`:'';
 const tip=studyTips[i+1]||(i>=51&&isLegend(i)?'Le profil légendaire suppose des machines de qualité légendaire et des modules de productivité 3 légendaires aux emplacements indiqués.':'');
 const intro=fresh.length?tip:('Aucune nouvelle technologie à rechercher. '+(tip||(i>=51?'Le débit augmente en dupliquant les ateliers du palier.':'Vérifie les déblocages des jalons précédents.')));
 const oldList=old.map(studyJump).join('');
 return `<section class="card studies" id="technologies"><div class="cap">${ico('lab',23)}<h2>Technologies</h2>
 ${fresh.length?`<span class="studyProgress">${fresh.filter(studied).length} / ${fresh.length}</span>`:''}
 <button class="textAction studyOpen" onclick="studyGuide()">${ico('route',17)} Tous les prérequis</button></div>
 ${intro?`<p class="studyIntro">${intro}</p>`:''}
 ${group(i===0?'Du charbon à la première foreuse électrique':'Avant le test',p.first,0)}
 ${group(studyPhases[i+1]||'Pour préparer la suite',p.later,p.first.length)}
 ${studyTotals(fresh)}
 ${old.length?`<details class="priorTech" ${!fresh.length&&old.length<9?'open':''}><summary>Déjà demandées · ${old.length} <span>${old.every(studied)?'Toutes cochées':(old.length-old.filter(studied).length)+' à vérifier'}</span></summary>
 <div>${oldList}</div></details>`:''}
 ${i===0?starterPanel():''}
 ${i===0?'<p class="studyFoot">Une fois les foreuses en marche, stabilise la fusion. Mesure ensuite 300 plaques de fer et 150 de cuivre sur les mêmes 5 minutes, sans compter la préparation.</p>':''}</section>`
}
function studyShortcut(i){
 const fresh=studySteps(i);
 return `<section class="card studyBar"><div>${ico('lab',21)}<b>Technologies</b>
 <small>${fresh.length?fresh.filter(studied).length+' / '+fresh.length+' cochées':'Déblocages des jalons précédents'}</small></div>
 <button class="textAction" onclick="studyAt(${i})">Voir la liste ${ico('right',16)}</button></section>`
}
function studyGuide(){
 const i=state.i;
 popup('Technologies · Jalon '+pad(i+1),`<p class="fine">Space Age 2.1.28 · Coût ×1. Les recherches sont classées dans l’ordre du parcours. Les coches viennent de ton journal. Les déblocages par action se font en jeu, sans fioles. Sélectionne un jalon pour y valider une technologie.</p>
 <div class="studyTools"><label>Afficher<select id="studyMode" onchange="fillStudies()"><option value="stage">Ce jalon et ses prérequis</option><option value="fresh">Nouveautés du jalon</option><option value="all">Tout le parcours</option></select></label>
 <label>Rechercher<input type="search" id="findStudy" placeholder="Foreuse, pétrole, science…" oninput="fillStudies()"></label></div>
 <div id="studyResults"></div>`);
 $('modal').className='wide studyModal';fillStudies();
}
function fillStudies(){
 const mode=$('studyMode').value,i=state.i,p=studyPlan(i);
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replaceAll('’',"'");
 const query=fold($('findStudy').value.trim());
 const route=core.flatMap((_,j)=>studySteps(j));
 const stage=new Set(studyClosure(p.direct));
 const keys=route.filter(k=>(mode==='all'||(mode==='fresh'?studySteps(i).includes(k):stage.has(k)))&&
  fold([techBook[k].title,k,studyActions[k]||''].join(' ')).includes(query));
 const count=keys.filter(studied).length;
 const rows=keys.map(k=>{
  const t=techBook[k],j=studyOwner[k],pr=t.needs.map(s=>esc(techBook[s].title));
  const tag=j===i?(p.later.includes(k)?'Suite':'Préparation'):'Jalon '+pad(j+1);
  return `<div class="treeRow"><button class="studyLink ${studied(k)?'known':''}" onclick="studyAt(${j})">${studied(k)?ico('check',16):ico('right',16)} ${tag}</button>
  <div><strong>${esc(t.title)}</strong>${studyCost(k)}
  ${pr.length?`<small>Requiert · ${pr.join(' · ')}</small>`:''}
  ${studyActions[k]?`<small>${studyActions[k]}</small>`:''}</div></div>`;
 }).join('');
 const pending=keys.filter(k=>!studied(k)),budget=studyBudget(pending);
 $('studyResults').innerHTML=`<div class="labSummary"><b>${count} / ${keys.length} cochées</b>
 ${budget.seconds?`<label>Labos <input id="labCount" type="number" min="1" max="10000" value="${labCount}" oninput="updateLabCount(this,${budget.seconds})"></label>
 <span id="labTime">Temps restant · ${studyTime(budget.seconds/labCount)}</span>`:''}</div>
 ${budget.seconds?'<small class="labHint">Durée théorique des recherches visibles non cochées à vitesse 1, en parallèle, hors fabrication des fioles, transport et actions. Les coûts sont sans bonus de productivité.</small>':''}
 ${rows||'<p>Aucune technologie pour cette sélection.</p>'}`;
}
let labCount=1;
function updateLabCount(input,seconds){
 const x=Number(input.value),ok=Number.isInteger(x)&&x>=1&&x<=10000;
 if(ok)labCount=x;
 $('labTime').textContent=ok?'Temps restant · '+studyTime(seconds/x):'Entre 1 et 10 000 labos';
}

function starterPanel(){
 const labels=['1 pompe, 1 chaudière, 2 machines à vapeur, 20 poteaux','1 laboratoire','25 fioles rouges','4 foreuses électriques','6 fours en pierre'];
 const sum=starterCosts[0].map((_,j)=>total(starterCosts.map(x=>x[j])));
 return `<details class="priorTech starterPanel"><summary>Matériaux à préparer avant le test <span>${sum[0]} fer · ${sum[1]} cuivre</span></summary>
 <p>Les 50 premières plaques de fer et les 10 de cuivre peuvent servir à la construction. Elles sont incluses dans ce budget. Déduis les objets déjà disponibles.</p>
 ${table(['Équipement','Fer','Cuivre','Pierre','Bois'],[...starterCosts.map((row,j)=>[labels[j],...row]),['Total',...sum]])}
 <p>Le budget inclut le four utilisé pour fabriquer la chaudière. Chaque foreuse électrique demande 3 circuits verts, 5 engrenages et 10 plaques de fer. Ajoute les tapis, les bras, les tuyaux de raccordement et le combustible selon ton implantation. Chaque foreuse thermique supplémentaire coûte 9 plaques de fer et 5 pierres. Une cinquième foreuse électrique pour sécuriser le charbon demande 23 plaques de fer et 5 de cuivre sans câbles en réserve.</p></details>`;
}
function workshopStudies(r){
 const keys=[...new Set([recipeUnlock[r.m],recipeUnlock[r.key],r.p?'productivity-module-3':null,isLegend()?'legendary-quality':null].filter(Boolean))];
 return `<div class="workshopStudy"><b>Déblocages</b>${keys.length?keys.map(studyJump).join(''):'Disponibles dès le départ'}</div>`
}
