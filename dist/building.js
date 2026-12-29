// Constructions de l'Atlas. Les lignes mesurées gardent leurs machines de qualité normale.
Object.assign(fr,{'long-handed-inserter':'Bras long','fast-inserter':'Bras rapide','burner-inserter':'Bras thermique','wooden-chest':'Coffre en bois','ash':'Cendres'});
const templateId=i=>i<51?i+1:52+(i-51)%9;
const atlasLines=i=>builtLines.filter(l=>l.stages.includes(i+1));
const extraRefs=i=>Object.keys(planIndex).filter(k=>planIndex[k][3]?.includes(templateId(i)));
const lineById=k=>builtLines.find(l=>l.id===k);
let lineView={i:-1,id:'',size:28};
const lineColor=['#f5ac60','#82d7ef','#dca3ff'];
function pickLine(id){
 const i=state.i;
 if(!atlasLines(i).some(l=>l.id===id))return;
 lineView.id=id;lineView.size=28;
 $('linePanel').innerHTML=lineContent(lineById(id),inspect());
}
function resizeLine(delta){
 lineView.size=Math.max(14,Math.min(52,lineView.size+delta));
 const el=$('tileLine'),old=el.scrollWidth,center=el.scrollLeft+el.clientWidth/2;
 el.style.setProperty('--tile',lineView.size+'px');
 el.scrollLeft=center*el.scrollWidth/old-el.clientWidth/2;
}
function copyString(str,msg){
 const manual=()=>{popup('Importer dans Factorio',`<p>Copie la chaîne puis utilise « Importer une chaîne » dans ta barre de raccourcis. Le premier caractère doit être 0.</p><textarea id="code" readonly>${esc(str)}</textarea>`);$('code').select()};
 if(!navigator.clipboard?.writeText){manual();return}
 navigator.clipboard.writeText(str).then(()=>notify(msg),manual);
}
function planBook(){
 return `<a class="secondary" href="Atlas-39-plans.txt" download="Atlas-39-plans.txt">${ico('save',17)} Livre de 39 plans</a>`
}
function lineMap(l){
 const parts=Object.keys(l.parts),power=l.key==='power',width=Math.ceil(Math.max(...l.tiles.map(t=>t[1]))+1),height=power?15:Math.ceil(l.output[2]+2);
 const inlets=l.inputs.map(([k,x,y],j)=>[x,y,String.fromCharCode(65+j),lineColor[j]]);
 if(!power)inlets.push([l.output[1],l.output[2],'S','#91e0a9']);
 const markup=l.tiles.map(([index,cx,cy,d,recipe])=>{
  const k=parts[index],belt=k==='transport-belt',arm=k.includes('inserter'),device=mach[k]||k==='steam-engine';
  const [a,b]=mach[k]?.size||(k==='steam-engine'?[3,5]:[1,1]);
  const x=cx-a/2,y=cy-b/2;
  const title=esc(names(k)+(recipe?' · '+names(recipe):''));
  const glyph=belt||arm?`<span class="lineArrow" style="transform:rotate(${(arm?180:0)+d*22.5}deg)">↑</span>`:
   (sprites.includes(k)?`<img src="i/${k}.png" alt="">`:'');
  return `<span class="tilePart ${belt?'conveyor':arm?'lift '+k:device?'device':'minor'}" title="${title}" style="--x:${x};--y:${y};--a:${a};--b:${b}">${glyph}${recipe&&sprites.includes(recipe)?`<img class="tileRecipe" src="i/${recipe}.png" alt="">`:''}</span>`;
 }).join('');
 const labels=inlets.map(([x,y,t,c])=>`<b style="--x:${x};--y:${y};--tone:${c}">${t}</b>`).join('');
 return `<div class="tileLine" id="tileLine" style="--tile:${lineView.size}px" tabindex="0" role="region" aria-label="Plan quadrillé de ${esc(l.name)}. Défilement horizontal."><div class="tilePaper" style="--cw:${width};--ch:${height}">${markup}${labels}</div></div>`
}
function lineSupply(l){
 if(l.key==='power')return [6,.45];
 if(l.id==='verts')return [4.5,3];
 const r=db[l.key],cycles=l.rate/r[3][l.key];
 return l.inputs.map(([k])=>k==='coal'&&l.m.includes('furnace') ? .0225*l.n:r[2][k]*cycles);
}
function lineContent(l,m){
 const i=state.i,power=l.key==='power',u=power?'MW':'/min',rate=power?l.rate:l.rate*60;
 const five=l.five/(power?300:5),long=l.twenty/(power?1200:20);
 const inputs=lineSupply(l),isMixed=!power&&l.inputs.length>1&&l.id!=='verts';
 const needed=power?m.power*1.15:60*(m.supplies[l.key]||0);
 const copies=up(needed/(long<rate*.97?long:rate));
 const warning=long<rate*.97?'Le transfert des objets limite le débit. Le nombre de copies proposé tient compte du débit mesuré.':'Le nombre de copies est calculé à la cadence nominale. Laisse une marge si les tapis ne restent pas pleins.';
 const note=power?'Raccorde la pompe côtière au tuyau A. Dépose du charbon dans le coffre B. Le bras thermique amorce la chaudière sans courant. Relie le réseau aux poteaux.':
  l.id==='verts'?'Les trois assembleurs du haut fabriquent les câbles. Les six bras rapides au milieu alimentent directement les deux assembleurs du bas. Laisse les circuits sortir à droite sur S.':
  l.id==='chemical'?'Le premier montage de 16 machines a livré 59,2 fioles/min sur 20 minutes. Ce plan en comporte 17 pour sécuriser la cible de 60. Prévois 155 kW de plus que le minimum du calcul, veille incluse.':
  isMixed?'Amène A par le haut et B par le bas du premier raccord en T. Garde une voie par ingrédient.'+(l.inputs.length===3?' Raccorde C au tapis parallèle, au-dessus du tapis mixte. Les bras longs y prélèvent le troisième ingrédient.':'')+' Récupère la production à droite sur S.':
  'Branche A sur le convoyeur du haut et collecte la sortie S en bas à droite.';
 return `<div class="lineTop"><label>Atelier<select id="chooseLine" onchange="pickLine(this.value)">${atlasLines(i).map(o=>chartOption(o.id,o.name,l.id)).join('')}</select></label>
 <div class="inline"><button class="block" onclick="resizeLine(-7)" aria-label="Réduire le plan">${ico('minus',16)}</button><button class="block" onclick="resizeLine(7)" aria-label="Agrandir le plan">${ico('plus',16)}</button></div></div>
 <div class="linePorts">${l.inputs.map(([k],j)=>`<span><b style="--tone:${lineColor[j]}">${String.fromCharCode(65+j)}</b>${pic(k)}${names(k)} <strong>${fmt(inputs[j])}${liquids.has(k)?' u':''}/s</strong></span>`).join('')}<span><b style="--tone:#91e0a9">${power?'⚡':'S'}</b>${power?'Réseau':pic(l.key)+names(l.key)}</span></div>
 ${lineMap(l)}
 <div class="benchKpis">${metric('Maximum théorique',fmt(rate)+' '+u)}${metric('Mesuré sur 5 min',fmt(five)+' '+u)}${metric('Mesuré sur 20 min',fmt(long)+' '+u)}${metric(power?'Pour la fiche + 15 %':'Pour le débit brut',fmt(copies)+' ×')}</div>
 <div class="lineExplain"><p>${note}</p>
 ${l.parts['fast-inserter']?'<p class="warnBench">Ce plan utilise des bras rapides. Recherche « Bras robotisé rapide » en complément avec 30 fioles rouges.</p>':''}
 ${l.key==='space-science-pack'?'<p class="warnBench">À construire sur une plateforme. Garde de la place pour les collecteurs et broyeurs en amont.</p>':''}
 <p class="fine">${power?'Base de calcul · '+fmt(needed)+' MW pour les machines de cette fiche, marge comprise. Ajoute les auxiliaires et les ateliers qui tournent en parallèle.':'Besoin brut · '+fmt(needed)+' /min, intermédiaires compris. '+warning} Les entrées indiquées valent pour une copie à pleine vitesse.</p>
 <details class="partsList"><summary>Matériel pour une copie · ${l.tiles.length} éléments</summary><div>${Object.entries(l.parts).map(([k,n])=>`<span>${pic(k)} ${names(k)} <b>× ${n}</b></span>`).join('')}</div></details>
 <div class="inline"><button class="primary" onclick="copyString(lineById('${l.id}').str,'Plan copié · ${l.tiles.length} éléments')">${ico('copy',17)} Copier ce plan</button>${planBook()}<button class="textAction" onclick="auditBench()">Conditions du test</button></div></div>`;
}
function lineCard(i,m){
 const lines=atlasLines(i);if(!lines.length)return '';
 if(i!==lineView.i||!lines.some(l=>l.id===lineView.id)){
  const preferred=lines.find(l=>l.id===({5:'v1',10:'chemical',33:'chemical3',52:'chemical3'})[i+1])||lines.find(l=>l.key in m.s[3])||lines.find(l=>l.key!=='power')||lines[0];
  lineView={i,id:i===0?'vapeur':preferred.id,size:28};
 }
 return `<section class="card built" id="built"><div class="cap">${ico('plan')}<h2>Ateliers raccordés</h2><span class="benchTag">Testés en 2.0.77</span></div>
 <div id="linePanel">${lineContent(lineById(lineView.id),m)}</div></section>`
}
function showBench(i,id){
 choose(i,2);if(id)pickLine(id);
 $('built')?.scrollIntoView({block:'start'});
}
function planGaps(id,i){
 const needs=planIndex[id][1],now=[],other=[];
 for(const k of needs){
  if(studyOwner[k]===undefined||(!isLegend(i)&&studyOwner[k]>=51))other.push(k);
  else if(studyOwner[k]>i)now.push(k);
 }
 const rows=[...now,...other].map(k=>(techBook[k]?.title||planTechNames[k])+(now.includes(k)?' · J'+pad(studyOwner[k]+1):''));
 return {now,other,rows}
}
function planCheck(id,i){
 const g=planGaps(id,i),title=g.rows.length?'À débloquer ou adapter · '+g.rows.length:'Aucun écart majeur repéré';
 return `<details class="planCheck ${g.rows.length?'caution':''}"><summary>${title} · ${fmt(planIndex[id][0])} entités</summary>
 ${g.rows.length?`<p>${esc(g.rows.join(' · '))}</p>`:''}<p class="fine">Comparaison des bâtiments, des modules et des recettes avec le parcours prévu. Vérifie en jeu le terrain, les réglages, la qualité et les recherches de bonus.</p></details>`
}
function moreBlueprints(i){
 const list=extraRefs(i);
 if(!list.length)return '';
 return `<section class="card extraRefs" id="moreRefs"><div class="cap">${ico('book')}<h2>Autres plans de la communauté</h2><span class="pill">${list.length}</span></div>
 <p class="fine">Plans liés à ta production. Certains visent une étape plus avancée. Vérifie les écarts avant de reprendre une section.</p>
 <div class="extraGrid">${list.map(k=>{
  const [count,needs,label,stages,machines]=planIndex[k];
  const source={'gr2lqs':'SFH · Jumpstart','jje5bw':'Saturated Science Turbo Belts','agby6x':'Konage · Qualité','znwrbd':'SFH · Earlygame Ships'}[k.split('-')[0]];
  return `<article><small>${source}</small><a target="_blank" rel="noopener noreferrer" href="${bpLink(k)}">${esc(label)} ↗</a>
  <div class="bpBrief">${Object.entries(machines).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([m,n])=>`<span>${pic(m)} ${fmt(n)} × ${names(m)}</span>`).join('')}</div>
  ${planCheck(k,i)}</article>`
 }).join('')}</div></section>`
}
function benchList(){
 popup('39 ateliers raccordés',`<p>Choisis un plan pour ouvrir son jalon et visualiser les raccordements. Les vitesses mesurées sont celles d’une seule copie alimentée en continu.</p>
 <div class="inline">${planBook()}<button class="textAction" onclick="auditBench()">Méthode d’essai</button></div>
 <div class="benchList">${builtLines.map(l=>`<button onclick="showBench(${l.stages[0]-1},'${l.id}')">${pic(l.key==='power'?'steam-engine':l.key)}<span>${l.name}<small>Jalon ${pad(l.stages[0])}</small></span><b>${l.key==='power'?'1,8 MW':fmt(l.twenty/20)+' /min'}</b></button>`).join('')}</div>`);
 $('modal').className='wide';
}

// Raccordements et contraintes de terrain propres à chaque essai.
const fieldNotes={
 1:'Alimente la chaudière avant de passer à l’électricité. Pose deux foreuses sur le fer, une sur le cuivre et une sur le charbon des fours. Si tu alimentes aussi la centrale à pleine charge, ajoute une seconde foreuse à charbon.',
 2:'Sépare les 40 fours en trois rangées. Pour le fer, 24 fours consomment une voie jaune entière de minerai. Ajoute une autre arrivée si tu veux de la marge.',
 3:'Alimente une machine à engrenages avec du fer. Envoie ses engrenages et les plaques de cuivre sur les deux voies du tapis des cinq assembleurs rouges. Continue à alimenter les laboratoires pendant le relevé.',
 4:'Sépare les sorties de bras et de tapis. Les circuits verts destinés aux bras sont déjà comptés. Mesure uniquement les circuits libres à la sortie du tampon.',
 5:'Raccorde les 10 machines rouges aux engrenages et au cuivre. Pour les 12 vertes, donne la priorité aux bras et tapis produits sur place. Mesure les deux sorties en même temps.',
 6:'Garde la ligne de fer indépendante du prélèvement de l’acier. Le rail prend aussi de l’acier. Il faut donc 1,5 plaque d’acier/s en sortie des fours pour en garder 1/s.',
 7:'Répète 10 fois le bloc de 3 machines à câbles et 2 à circuits. Chaque bloc reçoit 4,5 plaques de cuivre et 3 de fer par seconde. Répartis les sorties sur deux tapis jaunes en utilisant leurs deux voies.',
 8:'Pose les pompes à pétrole, puis vérifie la somme des débits réels des puits. Sépare les deux dérivations de gaz vers le plastique et le soufre. Ne déduis pas le nombre de puits du nombre de raffineries.',
 9:'Réserve deux arrivées indépendantes pour les câbles et les circuits verts. Pour les moteurs, place les tuyaux sur une voie dédiée et les engrenages et l’acier sur un tapis mixte.',
 10:'Le calcul donne 16 assembleurs 2 à 100 % pour la science bleue. Le plan proposé en ajoute un pour absorber les décalages de cycle. Garde des réserves de moteurs et de circuits rouges.',
 11:'Relie chaque réservoir à sa pompe par un fil. Laisse la sortie lubrifiant ouverte. Active la pompe de craquage lourd si l’huile lourde dépasse 15 000, puis celle du léger si l’huile légère dépasse 15 000.',
 12:'Pose un premier roboport entre l’atelier et le stockage. Vérifie que les zones logistiques orange se touchent. Place les matériaux de construction en fourniture passive avant de demander une construction distante.',
 13:'Donne aux processeurs leur propre arrivée d’acide sulfurique. Isole un coffre plafonné de structures de faible densité avant de laisser le silo en prélever.',
 14:'Prépare 1 000 plaques d’acier, 1 000 bétons, 100 tuyaux, 200 processeurs et 200 moteurs électriques. Le lot demandé est un bâtiment complet. Réserve ensuite 9 × 9 cases pour le poser.',
 15:'Sépare la fabrication des pièces et le lancement. Prépare une plateforme destinataire, une demande de fret et les charges. Relève aussi l’intervalle entre deux décollages du même silo.',
 16:'Commence par le pack de démarrage. Sur la plateforme créée, prévois un bord libre pour les collecteurs et un retour de fragments vers les broyeurs. Envoie les fondations avant les gros lots.',
 17:'Réserve une entrée de broyeur par type de fragment. Renvoie en priorité les fragments rendus par la recette. Garde une sortie pour les excès avant de charger les fioles dans le noyau.',
 18:'Couvre les angles morts du vaisseau, puis alimente les tourelles en chargeurs. Vérifie leur portée depuis les bords et garde une réserve séparée du fret commercial.',
 19:'Sépare carburant et comburant. Branche une pompe par alimentation, ajoute un réservoir témoin et teste la propulsion pendant le trajet. Ne valide pas sur la seule accumulation à quai.',
 20:'Prépare un lot de retour pour une fusée de 50 pièces et vérifie que chaque ressource peut être déchargée. Le silo local et les matériaux pour le construire sont à prévoir séparément.',
 21:'Commence sur une île protégée, puis sépare chaque sortie du tri. La probabilité du minerai d’holmium est de 1 % par débris. Garde une sortie de secours pour les engrenages, le béton et la glace.',
 22:'Fais fondre la glace pour l’eau. Mélange minerai, eau et pierre dans l’usine chimique. Produis les premières plaques en assembleur 2, puis installe l’usine électromagnétique.',
 23:'Sépare les branches de recyclage des circuits et des structures. Réserve une sortie d’holmium pour l’électrolyte avant de remplir les coffres de plaques.',
 24:'Sépare solution d’holmium et électrolyte jusqu’à l’usine. Garde une dérivation de pierre pour la solution et vérifie que les onze autres sorties du recyclage peuvent circuler.',
 25:'Commence avec des nutriments issus de pourriture dans un assembleur 2. Amorce la chambre biologique avec un œuf frais. Réserve les graines à la replantation et retire les produits avariés.',
 26:'Place la dérivation de bioflux vers les nutriments avant le chargement du cargo. Vérifie que la boucle peut repartir sans import et garde une alimentation de secours à la pourriture.',
 27:'Amorce chaque boucle active avec un œuf et renvoie le premier œuf produit vers la machine. Un cycle de base demande également 30 nutriments et 60 unités d’eau. Évacue les surplus sans créer de stock mort.',
 28:'Place la science près du silo. Réduis le temps passé en coffre puis relève la fraîcheur au laboratoire de Nauvis. La production brute et la valeur de recherche diffèrent.',
 29:'Amène le carbone orbital ou transforme la pourriture. Ne laisse pas l’export de fibre épuiser la purée de yumako nécessaire au bioflux.',
 30:'Installe des sorties distinctes pour grenades, murs et chargeurs perforants. Garde les réserves du vaisseau en dehors de la mesure de science militaire.',
 31:'La violette consomme 30 rails pour 3 fioles. Prévois 10 rails/s pour 60 fioles/min. Utilise les deux voies du tapis et plusieurs bras pour ne pas affamer les machines.',
 32:'Réserve une ligne de structures légères pour les fusées. Distribue les châssis, structures et processeurs aux assembleurs jaunes et compare la sortie nette sur toute la fenêtre.',
 33:'Teste les six couleurs sur la même demi-heure. Alimente chaque groupe avant de lancer les mesures, puis vérifie le fer et le cuivre en tête et en bout de bus.',
 34:'Mine les premiers rochers à la main. Utilise le carbure pour la première fonderie, produis le fer fondu, puis construis la grande foreuse. Le calcul de régime continu suppose cette transition terminée.',
 35:'Sépare les deux conduites de métal fondu. Donne à la pierre une voie de sortie permanente et un rejet contrôlé dans la lave si son stockage est plein.',
 36:'Produis d’abord les plaques de tungstène, puis mesure simultanément les plaques et le carbure restant. Garde les stocks de construction hors du flux mesuré.',
 37:'Rapproche la fonderie de science des arrivées de métal fondu. Évacue la pierre des autres fonderies avant d’augmenter le débit.',
 38:'Ne pars qu’après un test des missiles contre les gros astéroïdes. Vérifie les livraisons de fibre et les demandes de munitions. Le budget de pièces suppose plusieurs silos qui fonctionnent en parallèle.',
 39:'Pose les fondations nécessaires, puis la tour et les conduites. Chauffe le bras qui l’alimente avant le reste. Démarre la séparation de la solution ammoniacale et garde deux débouchés ouverts.',
 40:'Raccorde la saumure et l’ammoniac au lithium. Importe les plaques d’holmium. Vérifie le chauffage des machines, des bras et des points de jonction.',
 41:'Réserve 20 plaques de lithium, 20 supraconducteurs, 20 processeurs et 40 bétons armés par usine cryogénique. Prépare les arrivages avant de lancer la construction.',
 42:'Sépare le retour chaud du réseau froid. Produis le stock initial de fluorocétone, puis donne la priorité au refroidissement du retour avant l’appoint neuf.',
 43:'Vérifie que le fluide chaud quitte les machines même quand le cargo est arrêté. Réserve les premières fioles pour les processeurs quantiques.',
 44:'Sépare les arrivages de fibres, de carbure, de supraconducteurs et de processeurs. Priorise le lot des tourelles avant les expéditions vers le prométhium.',
 45:'Commence par un lot de quatre tourelles puis vérifie les arcs de tir sur le vaisseau. Prévois aussi les munitions électromagnétiques et l’alimentation des pics de tir.',
 46:'Cette série renforce le vaisseau final. Conserve les tourelles de la route d’Aquilo et approvisionne les deux ensembles en missiles.',
 47:'Sépare les chargeurs, missiles et munitions électromagnétiques. Dimensionne chaque réserve sur le trajet le plus défavorable, avec une marge de retour.',
 48:'Note le minimum atteint par chaque réservoir et chaque stock de munitions pendant les vols. Termine les recherches de destination avant le départ vers la limite.',
 49:'Embarque le personnage. Au-delà d’Aquilo, le canon électromagnétique traite les énormes astéroïdes, les missiles les gros et les tourelles à balles les fragments plus petits. La mesure de chargeurs seule ne valide pas la traversée.',
 50:'Capture un nid avant de lancer la recherche. Réserve 30 unités d’uranium 235, 100 œufs et 20 fusées de capture pour les 10 laboratoires. Synchronise la livraison des œufs avec le montage.',
 51:'Prépare les processeurs sur Aquilo et les œufs frais sur Nauvis. Fabrique les fioles en vol une fois le prométhium collecté. La récolte varie selon le trajet.',
 52:'Conserve les six sorties séparées. La cible vaut pour chacune des couleurs. Le débit du nouveau palier remplace le précédent. Ajoute les flux du fret et de l’atelier qui tournent en parallèle.',
 53:'Sur la plateforme, réserve la production scientifique avant les consommations de bord. Maintiens un retour prioritaire des fragments et une évacuation des surplus.',
 54:'Dimensionne le recyclage sur le débit de débris et la distribution sur les sorties brutes. Vérifie ensuite les pointes des ressources rares et l’équilibre électrique de nuit.',
 55:'Réserve une dérivation de nutriments par groupe de chambres et un retour d’œufs. Mesure la fraîcheur au laboratoire avant de décider du nombre de groupes supplémentaires.',
 56:'Duplique les fonderies avec leur circuit de lave et une évacuation de pierre par groupe. Le minerai de tungstène requiert la grande foreuse.',
 57:'Réserve une boucle de refroidissement à la science et une autre aux processeurs. Additionne les deux fiches avant de dimensionner les arrivages et le chauffage.',
 58:'Ce lot couvre les processeurs nécessaires à la science de prométhium. Ajoute le débit à celui d’Aquilo et évite de le compter une seconde fois dans le fret.',
 59:'Rapproche les réceptions des œufs et des processeurs des usines cryogéniques de bord. Mesure sur plusieurs vols en incluant les périodes sans collecte.',
 60:'Cette cible de pièces correspond à une planète exportatrice. Compte quatre exportateurs de sciences, puis ajoute séparément les fusées de composants et les trajets du personnage.'
};
function siteSpecific(i,m){
 const z=m.s[1],lines=[];
 if(z==='A'){
  const mw=total(Object.entries(m.inventory).map(([k,n])=>n*(mach[k]?.heating||0)/1000));
  lines.push(`<b>Chauffage des machines · ${fmt(mw)} MW thermiques</b> au minimum, soit ${up(mw/40)} tour(s) de 40 MW pour ces seuls bâtiments. Ajoute convoyeurs, bras et conduites à chauffer. Contrôle les extrémités du réseau au-dessus de 30 °C.`)
 }
 if(z==='F'&&m.s[7].scrap){
  const n=m.s[7].scrap*m.s[5]*60;
  lines.push(`<b>Tri aléatoire</b> · ${fmt(n)} débris sur la fenêtre donnent en moyenne ${fmt(n*.01)} minerais d’holmium bruts, avant consommation interne. Sur un essai court, le résultat peut être inférieur. Contrôle plusieurs fenêtres.`)
 }
 if(z==='G'){
  const nutrient=total(m.rows.filter(r=>r.m==='biochamber').map(r=>r.x*.25*(1+r.p*.8)));
  lines.push(`<b>Chambres biologiques</b> · ${fmt(nutrient)} nutriments/s comme combustible en activité, déjà inclus dans le bilan. Les tours agricoles et les bras demandent aussi de l’électricité.`)
 }
 if(m.s[3]['agricultural-science-pack'])lines.push(`<b>À 85 % de fraîcheur</b> · prévois ${fmt(up(60*m.s[3]['agricultural-science-pack']/.85))} fioles/min pour une valeur équivalente à ${fmt(m.s[3]['agricultural-science-pack']*60)} fioles fraîches/min, hors bonus de laboratoire.`);
 if(m.s[8].stone&&z==='V')lines.push(`<b>Pierre excédentaire</b> · évacue ${fmt(m.s[8].stone)} pierres/s, soit ${fmt(up(m.s[8].stone*60*m.s[5]))} sur le test. Un rejet saturé immobilise aussi les métaux.`);
 if(z==='O'||z==='P')lines.push('<b>En orbite</b> · les fragments sont des besoins nets moyens. Les collecteurs, les défenses et les interruptions de trajet se dimensionnent avec les relevés en vol.','<b>Plans de vaisseaux</b> · ceux de la communauté datent de la 2.0. En 2.1, le poids freine la plateforme et les impacts sont calculés autrement. Fais un aller-retour à vide avant d’embarquer du fret.');
 if(z==='N'&&i<16){
  const boilers=up(m.power*1.15/1.8);
  const fuel=boilers*.45+(m.s[7].coal||0);
  lines.push(`<b>Option vapeur</b> · ${boilers} chaudière(s) et ${2*boilers} machines à vapeur pour ${fmt(boilers*1.8)} MW. Compte jusqu’à ${fmt(fuel)} charbon/s pour l’atelier et la centrale à plein feu, soit ${up(fuel/.5)} foreuses électriques dédiées au charbon au total, sans bonus. Vérifie séparément les bras, les pompes et les labos.`)
 }
 if(m.s[7]['crude-oil'])lines.push(`<b>Puits de pétrole</b> · vise ${fmt(m.s[7]['crude-oil']*1.15)} u/s cumulées avec marge. Les rendements des puits diminuent. Vérifie le débit stabilisé.`);
 if(m.s[8]['heavy-oil'])lines.push(`<b>Risque d’arrêt</b> · l’huile lourde remplit un réservoir de 25 000 en ${studyTime(25000/m.s[8]['heavy-oil'])} sans débouché. Ouvre Production pour simuler le craquage.`);
 const r=m.rows.find(r=>r.key==='rocket-part');
 if(r){
  const delay=50*r.rec[1]/r.v/(1+r.prod),rate=m.s[3]['rocket-part']/50;
  lines.push(`<b>Silos</b> · ${fmt(rate*60)} départ(s)/min en moyenne. Par silo, ${fmt(delay)} s d’assemblage théorique pour 50 pièces, hors chargement et animation. Avec ${r.count} silo(s), l’intervalle réel moyen par silo doit rester sous ${fmt(r.count/rate)} s ou il faudra augmenter la capacité. Prévois aussi le pic de puissance au lancement.`)
 }
 return lines.map(line=>'<p>'+line+'</p>').join('')
}
function buildNote(i,m){
 const ls=atlasLines(i);
 return `<section class="card fieldNote"><div class="cap">${ico('layers',21)}<h2>Conseils de montage</h2><button class="textAction" onclick="openFlows()">Dimensionner les lignes ${ico('right',15)}</button></div>
 <div class="fieldBody"><p>${fieldNotes[templateId(i)]}</p>${siteSpecific(i,m)}
 <div class="inline">${ls.length?`<button class="block" onclick="showBench(${i})">${ico('plan',17)} ${ls.length} atelier${ls.length>1?'s':''} testé${ls.length>1?'s':''}</button>`:''}
 <button class="textAction" onclick="choose(state.i,2)">${suggestions(i).length+extraRefs(i).length} références · Voir les plans</button></div></div></section>`
}
function openFlows(){
 const i=state.i;
 const speeds=[[15,'Jaune · 15/s'],[30,'Rouge · 30/s'],[45,'Bleu · 45/s'],[60,'Turbo · 60/s']];
 const speed=i<5?15:i<36?30:60;
 popup('Dimensionner les lignes',`<p>Jalon ${pad(i+1)} · ${esc(getStage()[2])}. Estimation par ressource si le flux passe entièrement par un convoyeur ou un point de pompage.</p>
 <div class="flowTuning">
 <label>Flux<select id="flowWhich" onchange="refreshFlows()"><option value="raw">Ressources à fournir</option><option value="needs">Besoins des ateliers</option><option value="supplies">Sorties brutes</option><option value="net">Objectifs nets</option><option value="spare">Surplus</option></select></label>
 <label>Convoyeur<select id="flowSpeed" onchange="refreshFlows()">${speeds.map(([n,s])=>chartOption(n,s,speed)).join('')}</select></label>
 <label>Pile par place<select id="flowStack" onchange="refreshFlows()">${[1,2,3,4].map(v=>chartOption(v,'× '+v,1)).join('')}</select></label>
 <label>Marge (%)<input type="number" min="0" max="500" step="1" value="15" id="flowMargin" oninput="refreshFlows()"></label></div><div id="flowAnswer"></div>
 <p class="fine">Un tapis entier comprend deux voies. Pour un tapis mixte, utilise la colonne « Voies » par ingrédient. Les piles supposent des bras empileurs, les recherches de capacité et des piles complètes.</p>
 <p class="fine">Pour un fluide, la dernière colonne donne le minimum de pompes standard à 1 200 u/s si le flux est pompé. Une pompe peut ralentir la ligne. Les tronçons de conduites doivent tenir dans une zone de 320 × 320 cases. Prévois des pompes entre tronçons et contrôle le débit en charge.</p>`);
 $('modal').className='wide flowModal';refreshFlows();
}
function laneCounts(n,speed,stack,margin,isFluid){
 const target=n*(1+margin/100);
 return {target,lanes:isFluid?null:up(2*target/(speed*stack)),lines:up(target/(isFluid?1200:speed*stack))}
}
function refreshFlows(){
 const m=inspect(),k=$('flowWhich').value,margin=num($('flowMargin').value),speed=+$('flowSpeed').value,stack=+$('flowStack').value;
 if(!Number.isFinite(margin)||margin<0||margin>500){$('flowAnswer').textContent='Choisis une marge entre 0 et 500 %.';return}
 const items=Object.entries(({raw:m.s[7],net:m.s[3],spare:m.s[8],needs:m.needs,supplies:m.supplies})[k]).sort((a,b)=>b[1]-a[1]);
 const alerts=[];
 if(speed===30&&state.i<5||speed===45&&state.i<36||speed===60&&state.i<36)alerts.push('Ce convoyeur est prévu plus tard dans le parcours.');
 if(stack>1)alerts.push('Empilage choisi en supplément. Vérifie les recherches nécessaires en jeu.');
 if(m.s[3]['rocket-part'])alerts.push('Les pièces sont assemblées à l’intérieur du silo. Seuls leurs ingrédients sont transportés.');
 const rows=items.filter(([id])=>id!=='rocket-part').map(([id,n])=>{
  const fluid=liquids.has(id),r=laneCounts(n,speed,stack,margin,fluid);
  return [pic(id)+esc(names(id)),fmt(n),fmt(r.target),r.lanes===null?'—':fmt(r.lanes),fmt(r.lines)+(fluid?' pompe(s)':' tapis')];
 });
 $('flowAnswer').innerHTML=`<p class="fine">Capacité par tapis · ${fmt(speed*stack)} objets/s, soit ${fmt(speed*stack/2)} par voie.</p>${alerts.map(msg=>'<p class="warnBench">'+msg+'</p>').join('')}${rows.length?table(['Ressource','Débit /s','Avec marge /s','Voies','Tapis ou pompes'],rows):'<p>Aucun flux transportable dans cette sélection.</p>'}`;
}
function auditBench(){
 popup('Essais et limites',`<p>Les 39 plans ont été importés dans Factorio 2.0.77 avec Space Age, Qualité et Rails surélevés. Leurs recettes et leurs machines sont identiques en 2.1.28, mais les débits n’ont pas été mesurés à nouveau. Un scénario de test a reconstruit les entités à partir des plans importés, en contrôlant leur placement.</p>
 <h3>Protocole</h3><p>Les machines sont de qualité normale, sans module, diffuseur ni bonus de recherche. Les recettes sont activées pour le test. Les entrées sont alimentées en continu, l’électricité est fournie et le bout du tapis de sortie est vidé. La chaudière dispose d’eau et d’une réserve de charbon. Les mesures commencent après 3 minutes de mise en route et couvrent 5 puis 20 minutes à partir du même instant.</p>
 <p>Les cycles entiers et la synchronisation des bras expliquent qu’une fenêtre courte puisse légèrement dépasser ou manquer la cible. La vapeur est mesurée sous charge, en MW. La science spatiale a été testée sur le banc avec sa recette activée. En partie normale, place-la en orbite.</p>
 <h3>Trois types de plans</h3>
 <p><b>Ateliers raccordés</b> · tapis, bras et poteaux inclus. Ajoute les ressources et le réseau. Les plans sont autonomes pour le test de leur recette, sans chaîne amont.</p>
 <p><b>Blocs de machines</b> · 2 517 variantes, soit 1 522 chaînes distinctes importées dans le moteur. Machines, recettes configurables, qualité et demandes de modules contrôlées. Ajoute l’alimentation et l’évacuation.</p>
 <p><b>Références de la communauté</b> · 90 plans importés et indexés, dont 44 nouveaux liens. Les débits, les trajets et le fonctionnement complet de ces bases restent à tester dans ta partie.</p>
 <h3>Relevés du banc</h3><a href="Essais-39-ateliers.csv" download>Télécharger les résultats des 39 essais</a>
 ${table(['Atelier','Théorie','Sur 5 min','Sur 20 min'],builtLines.map(l=>{
  const p=l.key==='power',u=p?' MW':' /min';
  return [`<button class="textAction" onclick="showBench(${l.stages[0]-1},'${l.id}')">${l.name}</button>`,fmt(l.rate*(p?1:60))+u,fmt(l.five/(p?300:5))+u,fmt(l.twenty/(p?1200:20))+u]
 }))}
 <div class="inline">${planBook()}<button class="textAction" onclick="audit()">Calculs et sources</button></div>`);
 $('modal').className='wide flowModal'
}
function auditSources(){
 return `<h3>Recoupements externes</h3><p>L’atlas vise Space Age 2.1.28. Les données publiées par Wube priment sur le wiki et les calculateurs. Les plans externes ont été choisis comme exemples de montage.</p>
 ${[
 ['https://kirkmcdonald.github.io/calc.html','Calculateur de Kirk McDonald · comparaison des recettes'],
 ['https://kirkmcdonald.github.io/data/space-age-2.0.55.json','Catalogue indépendant utilisé pour le contrôle croisé · 2.0.55'],
 ['https://www.factorio.com/blog/post/fff-430','Wube · limites des conduites et pompes'],
 ['https://www.factorio.com/blog/post/fff-416','Wube · principe des réseaux de fluides'],
 ['https://wiki.factorio.com/Assembling_machine_1','Wiki · puissance de travail et consommation permanente'],
 ['https://wiki.factorio.com/Boiler','Wiki · puissance de la vapeur et risque de panne'],
 ['https://wiki.factorio.com/Belt_transport_system','Wiki · voies et vitesses de convoyeurs'],
 ['https://wiki.factorio.com/Inserters','Wiki · débits et contraintes des bras'],
 ['https://wiki.factorio.com/Fluid_system','Wiki · tronçons de conduites'],
 ['https://wiki.factorio.com/Agricultural_science_pack','Wiki · fraîcheur de la science agricole'],
 ['https://wiki.factorio.com/Aquilo','Wiki · gel des bâtiments et chauffage'],
 ['https://wiki.factorio.com/Asteroids','Wiki · résistances des astéroïdes'],
 ['https://wiki.factorio.com/Recycler','Wiki · cycles et probabilités de recyclage'],
 ['https://forums.factorio.com/viewtopic.php?t=119006','Forum officiel · implantation des propulseurs et tuyaux'],
 ['https://lua-api.factorio.com/2.0.77/classes/LuaItemStack.html','API 2.0.77 · contrôle de l’import des plans'],
 ['https://factoriobin.com/post/gr2lqs','SFH · bases par planète'],
 ['https://factoriobin.com/post/jje5bw','Saturated Science Turbo Belts · lignes de science'],
 ['https://factoriobin.com/post/agby6x','Konage · ateliers de qualité'],
 ['https://factoriobin.com/post/znwrbd','SFH · plateformes spatiales']
 ].map(([url,name])=>link(url,name)).join('')}`
}
