function settings(){popup('Partie et sauvegarde',`<label class="toggle"><input type="checkbox" ${state.auto?'checked':''} onchange="state.auto=this.checked;persist()"> Passer au prochain jalon dès validation</label>
 <label class="toggle"><input type="checkbox" ${state.crack?"checked":""} onchange="switchOil()"> Craquer le surplus d’huile lourde</label><h3>Profil dès le jalon 52</h3>${profile()}<p>Les deux profils ont leurs propres mesures et cases. Le profil légendaire utilise les vitesses de qualité et jusqu’à quatre modules Productivité 3 légendaires par machine admissible, sans diffuseurs.</p>
 <label class="field">Graine et paramètres<input value="${esc(state.seed)}" oninput="state.seed=this.value;persist()" placeholder="Graine de la carte…"></label>
 <p>${local?'Journal enregistré dans ce navigateur.':'Stockage bloqué. Exporte régulièrement le journal.'} Tu peux importer le journal JSON de ton ancien atlas de 114 jalons ou celui de cette version.</p>
 <div class="inline"><button class="primary" onclick="download()">Exporter</button><button class="secondary" onclick="$('file').click()">Importer</button></div><input hidden id="file" type="file" accept=".json" onchange="upload(this)"><p id="error"></p>
 <button class="danger" onclick="resetGame()">Réinitialiser la partie</button><a href="express.html">Retrouver le parcours court de 27 étapes</a>`)}
function toolsMenu(){
 popup('Outils de l’atlas',`<div class="menuList">${[
 ['planet','Départ et réglages de la carte','startGuide()'],['lab','Technologies et prérequis','studyGuide()'],['plan','39 ateliers testés','benchList()'],['layers','Dimensionner les lignes','openFlows()'],['target','Résultats des essais','auditBench()'],['list','Journal de partie','choose(state.i,4)'],['trend','Graphiques de progression','choose(state.i,5)'],['graph','Mégabase et navettes','choose(state.i,3)'],['calc','Calculateur des '+Object.keys(db).length+' recettes','calculator()'],['plan','Livres de blueprints','library()'],['book','Vérifications et sources','audit()'],['save','Sauvegarde et profil','settings()']
 ].map(([icon,label,action])=>'<button onclick="'+action+'">'+ico(icon)+label+'</button>').join('')}</div>`)
}
function startGuide(){popup('Préparer la partie',`<h3>Space Age · 2.1.28</h3>
 <p><b>Pour utiliser le plan de Nauvis</b>, charge la sauvegarde 14400056 fournie avec le projet. La 2.1 place autrement les gisements de départ. La même graine dans une nouvelle partie donne une autre carte.</p>
 <div class="inline"><a class="secondary" href="Nauvis-14400056.zip" download>${ico('save',17)} Télécharger la sauvegarde</a></div>
 <p>Place le ZIP sans l’extraire dans le dossier « saves » de Factorio, puis charge la partie. Il s’agit d’une sauvegarde de la 2.0.77.</p>
 <p><b>Pour créer ta propre carte</b>, choisis « Sans ennemis », en conservant la génération des nids. Tu pourras récupérer les œufs sur les nids et les radeaux. Les démolisseurs sont absents, mais les astéroïdes exigent des défenses. Certains succès seront désactivés. Le mode pacifique conserve les créatures.</p>
 <p>Coût technologique ×1, recettes de base, sans mod de production. Propositions pour les ressources disponibles : fréquence 100 %, taille 200 %, richesse 300 %. Eau par défaut, falaises désactivées. Réserve une zone pour les gares, l’atelier, la recherche et la réception du fret.</p>
 <label class="field">Graine et paramètres<input value="${esc(state.seed)}" oninput="state.seed=this.value;persist()" placeholder="Note ta graine ici"></label>
 <h3>Parcours de Benjamin</h3><p>Nauvis et orbite jusqu’à H 33, puis Fulgora, Gléba, retour sur Nauvis, Vulcanus et Aquilo. La victoire se joue au jalon 49. Les étapes 50 à 114 sont facultatives. Les heures cumulées servent de repères personnels.</p>
 <h3>Technologies et durée</h3><p>Dans Parcours, coche les nouvelles technologies du jalon à mesure que tu les obtiens en jeu. Certaines s’activent par une action. Les autres demandent des fioles au laboratoire. Les déblocages des jalons précédents sont rappelés pour vérification. La durée du test commence après la préparation et la stabilisation.</p>
 <h3>Valider un jalon</h3><p>Ouvre les statistiques avec P. Désactive la vue universelle, choisis la bonne surface et mesure après stabilisation. Sur une durée sans fenêtre adaptée, utilise deux relevés de compteurs à impulsions et saisis la différence. Écarte les stocks antérieurs et garde les sorties libres.</p>
 <p>Mesure toutes les couleurs sur la même durée. Vérifie le redémarrage après un arrêt. Pour une production aléatoire, répète l’essai sur une durée plus longue et ramène le résultat à la fenêtre demandée. Termine les cases et les mesures pour avancer.</p>
 <button class="primary" onclick="closeModal()">Reprendre le parcours</button>`)}
function link(href,text){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+esc(text)+'</a>'}
function audit(){
 popup('Contrôle des calculs',`<div class="inline"><button class="secondary" onclick="auditBench()">39 essais dans Factorio</button><button class="textAction" onclick="benchList()">Plans des ateliers</button></div><h3>Ce qui a été vérifié</h3>
 <p>Les 2 072 lignes des 114 jalons standard et des 63 variantes légendaires ont été recalculées avec le catalogue fourni. Chaque bilan retrouve ses sorties cibles et ses excédents. Le parcours emploie 102 recettes distinctes et 7 extractions. Leurs durées et leurs flux sont conformes aux données 2.1.28 de Wube. Les 102 recettes ont aussi été croisées avec les données Space Age 2.0.55 du calculateur de Kirk McDonald.</p>
 <p>Le calculateur contient ${Object.keys(db).length} recettes, alignées sur la 2.1.28. Le contrôle détaillé porte sur les opérations effectivement utilisées dans le parcours. Les essais en jeu datent de la 2.0.77, sur une carte indépendante. Aucun ingrédient, durée ou machine des 39 ateliers n’a changé depuis.</p>
 <div class="inline"><a href="Controle-recettes.csv" download>Télécharger les 109 contrôles de recettes et d’extraction</a></div><h3>Technologies de Space Age</h3>
 <p>Les prérequis, coûts à ×1, cycles et actions proviennent des données de Factorio 2.1.28 avec Space Age, Qualité et Rails surélevés. Le parcours ordonne les déblocages des machines et recettes puis ajoute les objectifs de transport, de défense et de progression. Ces choix peuvent dépasser le minimum nécessaire pour une recette isolée. Les plans de référence complets peuvent employer d’autres technologies.</p>
 <p>Les heures sont indicatives. La durée de recherche suppose des laboratoires standard alimentés à pleine vitesse. Les jalons déjà validés avec un ancien journal conservent leurs validations et leurs technologies sont signalées comme reprises.</p>
 <h3>Du débit aux machines</h3>
 <p>Cycles/s = débit net ÷ rendement net. La productivité ne s’applique pas aux catalyseurs exclus. Pour les œufs, on récupère un œuf de départ. Le bonus porte sur l’œuf nouveau. Les retours de fluide chaud sont aussi déduits.</p>
 <p>Machines = cycles/s × durée de recette ÷ vitesse finale, arrondi au supérieur pour chaque atelier. Les bilans utilisent les quantités avant arrondi. Un P3 légendaire ajoute 25 points de productivité et retire 15 points de vitesse. Les mines et le broyage restent sans modules dans ce scénario.</p>
 <p>Les fours thermiques consomment 0,0225 charbon/s à plein régime. Les biochambres consomment 0,25 nutriment/s en activité, multiplié par 1 + 0,8 × nombre de P3. La puissance à pleine charge inclut la consommation permanente de chaque machine posée, relevée dans le moteur. Seule la partie active est affectée par les modules.</p>
 <h3>Points à contrôler en jeu</h3>
 <p>Une fiche mesure un atelier indépendant. Déduis les machines existantes qui réalisent déjà le même travail. Additionne les chaînes actives ensemble et les exportations. La marge de 15 % couvre les transports et la puissance sur le papier. Les puits, la collecte spatiale, le chauffage, les bras, les stocks d’amorçage, l’attente au silo et la péremption dépendent de la partie.</p>
 <p>À 14 400 fioles/min, un tapis turbo avec piles de quatre est saturé à 240 objets/s. Prévois une seconde ligne pour la marge. À 85 % de fraîcheur, il faut environ 16 942 fioles agricoles/min pour une valeur équivalente à 14 400 fraîches.</p>
 <h3>Corrections du parcours</h3>
 <p>Les mesures, lots et validations utilisent le profil actif. Les tourelles lance-roquettes sont à rechercher avant Aquilo. En version 2.1, la fusion et le canon électromagnétique ouvrent la recherche de la limite du système. La capture d’un nid et le prométhium sont passés après la victoire, aux jalons 50 et 51.</p>
 ${auditSources()}<h3>Sources du jeu</h3>
 ${['base/prototypes/technology','base/prototypes/recipe','space-age/prototypes/recipe','space-age/base-data-updates','space-age/prototypes/technology'].map(k=>link('https://github.com/wube/factorio-data/blob/2.1.28/'+k+'.lua','Wube 2.1.28 · '+k)).join('')}
 ${Object.entries(sources).map(([k,v])=>link('https://'+k,v)).join('')}
 <p>Atlas indépendant, adapté du fichier Atlas_Factorio_Leger.html. Icônes de Factorio © Wube Software via le wiki. Plans et aperçus des auteurs cités via FactorioBin. Paysages illustratifs générés pour l’atlas. Polices Barlow sous licence OFL.</p>`);$('modal').className='wide'
}
function library(){popup('31 plans et livres',`<div class="inline">${planBook()}<button class="textAction" onclick="benchList()">Voir les 39 ateliers testés</button></div><p>Ouvre la fiche, utilise Copy puis importe la chaîne dans Factorio. Choisis les sections actives, vérifie les fluides, les modules et la qualité sur une copie isolée. Les quantités de chaque plan sont indépendantes des cibles de l’atlas.</p>
 ${Object.entries(books).map(([k,v])=>link('https://factoriobin.com/post/'+k,v)).join('')}<button class="secondary" onclick="audit()">Sources et méthode</button>`)}
function tierRow(j){
 const i=51+9*j,q=levels[j],m=inspect(i);
 return ['<button class="textAction" onclick="choose('+i+',0)">'+fmt(q)+'</button>',fmt(q/60),fmt(q/14400),fmt(q/1000),fmt(q/250),fmt(m.s[7]['iron-ore']),fmt(m.total)];
}
function freight(){
 const f=[0,1,2,3,4].map(k=>num($('f'+k).value)),[q,d,c,r,t]=f;
 if(!f.every(n=>Number.isFinite(n))||q<=0||d<=0||c<=0||r<0||t<=0){$('res').textContent='Vérifie les valeurs positives et la marge.';return}
 state.freight=f;persist();
 const demand=q*d/60,margin=1+r/100;
 const minCycle=state.legend?75:150,cycle=Math.max(t,minCycle);
 const notice=t<=minCycle?`<p class="warnBench">Le cycle de ${fmt(t)} s ne laisse aucune marge de lancement. Les pièces seules demandent ${minCycle} s avec ce profil. Le résultat utilise ce minimum. Entre un cycle complet pour dimensionner les lancements.</p>`:'';
 $('res').innerHTML=`<div class="stats">${metric('Fioles par cycle',fmt(demand))}${metric('Navettes avec marge',fmt(up(demand*margin/c)))}${metric('Silos minimum avec marge',fmt(up(cycle*q/60000*margin)))}${metric('Fusées/min',fmt(q/1000))}</div>${notice}<p class="fine">Pour une seule liaison à 1 000 fioles par fusée. Le profil ${state.legend?'légendaire avec 4 P3 légendaires':'standard'} demande ${minCycle} s pour assembler 50 pièces, sans diffuseurs ni recherches de productivité. Intervalle cible de ${fmt(60000/q)} s par départ. Mesure le cycle complet entre deux lancements du même silo. Les 180 s par défaut servent d’exemple. Les fusées/min sont indiquées avant marge.</p>`
}
function metric(l,v){return '<div><b>'+v+'</b><small>'+l+'</small></div>'}
// Dimensionne les neuf ateliers d'un palier pour une cadence libre.
let freeRate=1000;
try{const v=Number(localStorage.getItem('atlas-114-cadence'));if(v>=1&&v<=100000)freeRate=v}catch{}
function customTier(q){
 return core.slice(51,60).map((_,j)=>{
  const i=51+j,m=inspect(i),k=q/levels[0];let count=0,power=0;
  for(const r of m.rows){
   const n=up(r.x*k),a=mach[r.m];
   count+=n;power+=n*((a.drain||0)+(a.usage||0)*(1+.8*r.p))/1000;
  }
  return {i,name:m.s[2].split(' • ')[0],count,power,raw:Object.entries(m.s[7]).map(([id,n])=>[id,n*k]).sort((a,b)=>b[1]-a[1])};
 });
}
function setFreeRate(input){
 const q=num(input.value),ok=q>=1&&q<=100000;
 if(!ok){$('freeTier').innerHTML='<p class="content">Choisis une cadence entre 1 et 100 000 fioles/min.</p>';return}
 freeRate=q;try{localStorage.setItem('atlas-114-cadence',q)}catch{}
 $('freeTier').innerHTML=freeTable();
}
function freeTable(){
 const list=customTier(freeRate);
 return table(['Atelier','Machines','Puissance MW','Principaux arrivages'],list.map(r=>['<button class="textAction" onclick="choose('+r.i+',1)">'+r.name+'</button>',fmt(r.count),fmt(r.power),
  r.raw.slice(0,3).map(([k,n])=>names(k)+' <b>'+rate(k,n)+'</b>').join('<br>')]))+
  `<p class="content fine">Total sans mutualisation : ${fmt(total(list.map(r=>r.count)))} machines et ${fmt(total(list.map(r=>r.power)))} MW pour une planète exportatrice de fioles. Les biochambres de Gléba consomment des nutriments au lieu d’électricité. Ajoute les autres silos, les bras, le chauffage et 15 % de marge.</p>`;
}
function mega(i){
 const tier=i>=51?Math.floor((i-51)/9):6,base=51+tier*9;
 const a=getStage(base+5),b=getStage(base+6);
 const quantities=Object.keys({...a[7],...b[7]});
 return `<div class="sub"><div><div class="eyebrow">Après la victoire</div><h1>Mégabase</h1></div>${profile()}</div>
 <section class="card"><div class="cap">${ico('graph')}<h2>Sept paliers de production</h2></div>
 ${table(['Fioles/min','Fioles/s','Équiv. tapis turbo ×4','Fusées/min par planète','Total des quatre/min','Fer/s sur Nauvis','Machines sur Nauvis'],levels.map((_,j)=>tierRow(j)))}
 <p class="content fine">Le ratio de tapis est théorique, avec quatre objets par pile. Arrondis au supérieur et prévois une seconde ligne à 14 400 fioles/min pour garder une marge. Un palier regroupe neuf jalons. Les six sciences de Nauvis excluent le fret et les ateliers annexes. Une recherche ne consomme pas forcément les douze couleurs ensemble. Mesure les fioles réellement consommées sur une même technologie pour dimensionner tes laboratoires.</p></section>
 <section class="card"><div class="cap">${ico('calc')}<h2>Ta propre cadence</h2></div>
 <div class="content"><label class="field">Fioles par minute et par couleur<input type="number" inputmode="decimal" min="1" max="100000" value="${freeRate}" oninput="setFreeRate(this)"></label></div><div id="freeTier">${freeTable()}</div></section>
 <section class="card"><div class="cap">${ico('layers')}<h2>Impact du profil légendaire à 14 400 fioles/min</h2></div>
 <div class="content">${[[0,'iron-ore'],[0,'copper-ore'],[2,'scrap'],[3,'yumako'],[4,'tungsten-ore'],[5,'lithium-brine'],[7,'promethium-asteroid-chunk']].map(([n,k])=>{
  const x=core[105+n][7][k],y=legendary[54+n][7][k];return `<div class="comparison">${pic(k)}<div><div class="row"><strong>${names(k)}</strong><small>−${fmt(100*(1-y/x))} %</small></div><div class="pair"><span style="width:100%"></span><span style="width:${100*y/x}%"></span></div><div class="row"><small>Standard · ${fmt(x)}/s</small><small>Légendaire · ${fmt(y)}/s</small></div></div></div>`
 }).join('')}</div></section>
 <section class="card"><div class="cap">${ico('route')}<h2>Navettes et silos</h2></div>
 <div class="content"><div class="fields">${['Fioles/min expédiées','Rotation totale (s)','Places utiles en fioles','Marge (%)','Cycle mesuré du silo (s)'].map((l,u)=>'<label>'+l+'<input type="number" step="any" min="0" id="f'+u+'" value="'+state.freight[u]+'" oninput="freight()"></label>').join('')}</div><div id="res"></div></div></section>
 <section class="card"><div class="cap">${ico('planet')}<h2>Aquilo · ${fmt(levels[tier])} fioles/min</h2></div>
 ${table(['Ressource /s','Froid','Processeurs','Total brut'],quantities.map(k=>[names(k),fmt(a[7][k]||0),fmt(b[7][k]||0),fmt((a[7][k]||0)+(b[7][k]||0))]))}
 <p class="content fine">Sommes des deux fiches avant mutualisation. Réemploie les surplus de glace et d’ammoniac si les réseaux le permettent. Les processeurs pour le prométhium sont déjà inclus.</p></section>
 <section class="card"><div class="cap">${ico('route')}<h2>Filières à raccorder</h2></div>
 ${table(['Départ','Destination','Fret'],[['Fulgora','Aquilo','Holmium et supraconducteurs'],['Gléba','Aquilo et Nauvis','Fibre et bioflux'],['Vulcanus','Aquilo','Carbure et tungstène'],['Nauvis','Aquilo et orbite','Circuits bleus et œufs frais'],['Aquilo','Orbite','Processeurs quantiques'],['Orbite','Nauvis','Science blanche et prométhium, sans fusée de surface']])}
 <p class="content fine">Ajoute chaque import à la production de sa planète d’origine. Pour obtenir les fusées par minute, divise la quantité par minute par la capacité indiquée dans le calculateur. Le budget de lancement de chaque palier est par planète exportatrice de fioles.</p></section>`
}
function journal(){
 return `<div class="sub"><h1>Journal de partie</h1><button class="secondary" onclick="settings()">${ico('save')} Sauvegarde</button></div>
 <section class="card content"><label class="field">Graine et paramètres<input value="${esc(state.seed)}" placeholder="Graine de la carte" oninput="state.seed=this.value;persist()"></label>
 <div class="inline"><button class="primary" onclick="download()">Exporter le journal</button><button class="secondary" onclick="$('journalfile').click()">Importer un journal</button><input id="journalfile" hidden type="file" accept=".json" onchange="upload(this)"></div><p id="error"></p></section>
 <section class="card"><div class="cap">${ico('list')}<h2>114 jalons</h2>${profile()}</div>
 <div class="content fields"><label>Filtre<input id="filter" placeholder="Planète, nom ou numéro" oninput="journalRows()"></label><label>État<select id="statusFilter" onchange="journalRows()"><option value="">Tous</option><option value="open">À faire</option><option value="done">Validés</option><option value="notes">Avec notes</option></select></label></div>
 <div id="log"></div></section>`
}
function journalRows(){
 const term=$('filter').value.toLowerCase(),q=$('statusFilter').value,rows=[];
 core.forEach((s,i)=>{
  const ok=finished(i),note=state.notes[i]||'';
  if(q==='open'&&ok||q==='done'&&!ok||q==='notes'&&!note||!(pad(i+1)+' '+worlds[s[1]]+' '+s[2]+' '+note).toLowerCase().includes(term))return;
  rows.push([pad(i+1),'H '+s[0],worlds[s[1]],'<button class="textAction" onclick="choose('+i+',0)">'+esc(s[2])+'</button>',ok?'Validé':progress(i)+' / '+required(i),esc(note)]);
 });
 $('log').innerHTML=rows.length?table(['N°','Repère','Surface','Jalon','État','Notes'],rows):'<p class="content">Aucun jalon pour ce filtre.</p>'
}
