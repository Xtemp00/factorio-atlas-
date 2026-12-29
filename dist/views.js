function nauvisEntry(i){
 const path=i<2?'nauvis.html?jalon='+(i+1):'nauvis.html';
 return `<a class="nauvisEntry" href="${path}">${ico('plan',24)}<span><strong>Plan 2D de Nauvis</strong><small>Jalons 1 et 2 · 6 phases de construction · Graine 14400056</small></span><b>Ouvrir ${ico('right',17)}</b></a>`
}
function nav(){
 $('head').innerHTML=`<button class="icon mobile" onclick="drawer(true)" aria-label="Choisir un jalon">${ico('menu',24)}</button>
 <button class="brand" onclick="choose(state.i,0)"><img src="logo.svg" alt="">FACTORIO<span>ATLAS</span></button>
 <nav>${['Parcours','Production','Plans de base'].map((l,i)=>`<button class="${tab===i?'selected':''}" onclick="choose(state.i,${i})">${ico(['route','graph','plan'][i])}${l}</button>`).join('')}<button class="chartTab ${tab===5?'selected':''}" onclick="choose(state.i,5)">${ico('trend')}Graphiques</button><button class="${tab===3?'selected':''}" onclick="choose(state.i,3)">${ico('layers')}Mégabase</button><button class="${tab===6?'selected':''}" onclick="choose(state.i,6)">${ico('target')}Légendaire</button></nav>
 <div class="access"><button class="save" onclick="choose(state.i,4)">${ico('book',19)}<span>Journal</span></button><button class="toolbtn" onclick="toolsMenu()">${ico('gear',21)}<span>Outils</span></button></div>`;
}
function fold(i){expanded=expanded===i?-1:i;side();const el=$('chap'+i);if(el && el.getBoundingClientRect().top<$('side').getBoundingClientRect().top)el.scrollIntoView({block:'nearest'})}
function side(){
 const i=state.i,won=core.slice(0,victory).filter((_,k)=>finished(k)).length,extra=core.slice(victory).filter((_,k)=>finished(victory+k)).length;
 const late=core.length-expertFrom,lateDone=core.slice(expertFrom).filter((_,k)=>finished(expertFrom+k)).length;
 const percent=state.expert?Math.floor(lateDone*100/late):Math.floor(won*100/victory);
 $('side').innerHTML=`<div class="summary"><div class="row"><strong>${state.expert?'Partie avancée':'Vers la victoire'}</strong><b>${percent} %</b><button class="mobile icon" onclick="drawer(false)" aria-label="Fermer">${ico('close')}</button></div>
 <div class="progress"><div style="width:${percent}%"></div></div><div class="muted">${state.expert?lateDone+' / '+late+' jalons depuis le prométhium':won+' / '+victory+' jalons · '+extra+' / '+(114-victory)+' facultatifs'}</div></div>
 <div class="journey"><button class="navGuide" onclick="startGuide()">${ico('book',18)} Préparer la partie</button><a class="navGuide nauvisJump" href="nauvis.html">${ico('plan',18)} Plan 2D de Nauvis</a><button class="navGuide" onclick="choose(state.i,6)">${ico('target',18)} Tout en légendaire</button>
 ${chapterNames.map((name,c)=>{
 const ids=chapterIds(c);return `${c===12?'<div class="milestone">Mégabase · 7 paliers</div>':''}<section class="world ${chapter(i)===c?'here':''}">
 <button class="worldname" id="chap${c}" aria-expanded="${expanded===c}" onclick="fold(${c})">${c<12?planet(core[ids[0]][1]):pic('promethium-science-pack')}<strong>${name}</strong><span>${ids.filter(finished).length}/${ids.length}</span>${ico(expanded===c?'down':'right',16)}</button>
 ${expanded===c?'<div class="steps">'+ids.map(n=>`<button onclick="choose(${n},${tab===5?5:tab>2?0:tab})" class="step ${n===i?'active':''} ${finished(n)?'complete':''}" ${n===i?'aria-current="step"':''}><i>${finished(n)?ico('check',11):''}</i><span>${pad(n+1)}</span>${core[n][2].split(' • ')[0]}</button>`).join('')+'</div>':''}</section>`
 }).join('')}</div>
 <button class="guide" onclick="choose(state.i,4)">${ico('save',19)}<span id="saved">${local?'Journal enregistré':'Export nécessaire'}</span></button>`;
}
function profile(){
 return '<div class="scales"><button class="'+(!state.legend?'on':'')+'" onclick="changeLegend(false)">Standard</button><button class="'+(state.legend?'on':'')+'" onclick="changeLegend(true)">Légendaire</button></div>';
}
const arrows=i=>`<div class="arrows"><button aria-label="Jalon précédent" onclick="choose(${i-1})" ${i?'':'disabled'}>${ico('left')}</button><button aria-label="Jalon suivant" onclick="choose(${i+1})" ${i===113?'disabled':''}>${ico('right')}</button></div>`;
const eyebrow=(s,i)=>`<div class="eyebrow"><span>Jalon ${pad(i+1)} / 114</span><em></em>${planet(s[1])}${worlds[s[1]]}</div>`;
function subtitle(i){const s=getStage(i);return `<div class="sub"><div>${eyebrow(s,i)}<h1>${s[2]}</h1></div>${arrows(i)}</div>`}
const heroDesc={
 1:'Démarre au charbon. Construis ton premier laboratoire, recherche la foreuse électrique, puis mesure la production.',
 2:'Sépare les lignes de fonte et prépare les matériaux pour l’automatisation.',
 3:'Automatise les fioles rouges pour alimenter les premiers laboratoires.',
 4:'Produis les convoyeurs, les bras et les circuits de tes prochaines extensions.',
 5:'Maintiens les deux couleurs de science en parallèle pour débloquer le rail.',
 17:'Fabrique ta science blanche en orbite et fais-la descendre sur Nauvis.',
 21:'Installe un premier centre de recyclage sur une île protégée de la foudre.',
 25:'Fais démarrer la production locale avec deux fruits et une boucle de nutriments.',
 34:'Prépare les matériaux et la grande foreuse nécessaires à la métallurgie.',
 39:'Installe le chauffage et commence à séparer la solution ammoniacale.',
 49:'Atteins la limite du système solaire à bord de ton vaisseau pour gagner la partie.',
 51:'Collecte des fragments de prométhium au-delà de la frontière du système.'
};
function hero(i,m){
 const s=m.s;
 const desc=heroDesc[i+1]||(i>=51?'Palier de '+fmt(levels[chapter(i)-12])+' fioles par minute et par couleur.':tasks(i)[0]);
 return `<section class="hero" style="--image:url('${scene(s[1])}.webp')">${eyebrow(s,i)}
 <h1>${s[2].split(' • ')[0]}</h1><p>${desc}</p>
 <div class="heroControls"><button class="primary" onclick="choose(state.i,2)">${ico('plan',19)}Voir le plan de base</button><span>Repère H ${s[0]} <em>·</em> ${s[5]} min de mesure une fois prêt</span></div>${arrows(i)}</section>`;
}
const context={
 1:'À plein régime, la chaudière brûle 0,45 charbon/s en plus des 0,108 charbon/s des fours. Prévois donc deux foreuses électriques sur le charbon pour tenir la pleine charge, contre une pour les seuls fours. Une chaudière alimente deux machines à vapeur, soit 1,8 MW.',
 2:'Les machines électriques du jalon exigent déjà plus de 1,8 MW à pleine charge. Renforce la centrale avant le test. Une voie de convoyeur jaune transporte 7,5 objets/s, exactement la cible de fer.',
 7:'Trois assembleurs de câbles peuvent alimenter deux assembleurs de circuits à vitesse égale. La cible de 30 circuits/s remplit deux convoyeurs jaunes ou un rouge sans marge.',
 15:'Le test représente 250 pièces en quinze minutes. Un silo sans bonus demande 150 secondes d’assemblage pour une fusée de 50 pièces, hors contraintes de lancement.',
 21:'Le minerai d’holmium représente en moyenne 1 % des débris. Le débit fluctue, même quand les recycleurs fonctionnent à plein régime.',
 28:'La fraîcheur à destination influe sur la recherche. À 85 % de fraîcheur, il faut environ 17,65 % de production supplémentaire pour compenser la perte.',
 38:'Organise les défenses et les recherches de la traversée maintenant. Le jalon 46 dimensionne ensuite une série supplémentaire de tourelles.',
 48:'Lance la recherche de la limite du système pendant les essais en vol. À vitesse 1, elle occupe un laboratoire pendant 16 h 40, soit 50 minutes avec vingt laboratoires.',
 49:'La victoire termine le parcours principal. Les 65 jalons suivants prolongent la partie jusqu’à 14 400 fioles par minute et par couleur.'
};
function deviation(i,u){
 const s=getStage(i),key=Object.keys(s[3])[u],goal=lot(s,key),n=num(record(i,u));
 if(!Number.isFinite(n))return '<span class="muted">À mesurer</span>';
 if(n<0)return '<span class="bad">Valeur invalide</span>';
 const d=n-goal;return '<span class="'+(d>=0?'good':'bad')+'">'+(d>=0?'Atteint · +':'Manque ')+fmt(Math.abs(d))+'</span><span class="miniProgress"><i style="width:'+Math.min(100,n*100/goal)+'%"></i></span>';
}
function measurements(i,s){
 return `<section class="card tests"><div class="cap">${ico('target',22)}<h2>Mesures en jeu</h2><span class="pill">Test · ${s[5]} min</span></div>
 <p class="fine">Après stabilisation, saisis la quantité totale produite sur ${s[5]} minutes, hors stocks antérieurs.</p>
 ${Object.keys(s[3]).map((k,u)=>`<div class="measure">${pic(k)}<label><strong>${names(k)}</strong><small>Objectif · ${fmt(lot(s,k))}${liquids.has(k)?' u':''}</small>
 <input aria-label="Total mesuré pour ${names(k)}" placeholder="Total mesuré" inputmode="decimal" autocomplete="off" value="${esc(record(i,u))}" oninput="measure(${u},this)" onchange="commitMeasure(this)" onkeydown="if(event.key==='Enter')this.blur()"></label><div id="delta${u}">${deviation(i,u)}</div></div>`).join('')}
 <button class="textAction how" onclick="startGuide()">Comment mesurer le débit ?</button></section>`
}
function journey(i,m){
 const s=m.s,items=tasks(i),v=Object.keys(s[3]);
 const output=Object.fromEntries(Object.entries(s[3]));
 const generic=i>=51?'Compare ton installation au nouveau palier. Les chiffres remplacent le palier précédent. Additionne seulement les lignes qui tournent en même temps.':'Les arrivages couvrent le test de cet atelier. Ajoute les prélèvements des lignes qui continuent de fonctionner et réserve 15 % de marge sur les transports et la puissance.';
 return hero(i,m)+(i<2?nauvisEntry(i):'')+(i>=51?`<section class="card toolbar"><h2>Profil de production</h2>${profile()}<small>Mesures séparées</small></section>`:'')+newsPanel(i)+studyPanel(i)+buildNote(i,m)+`<div class="dash">
 <div class="stack"><section class="card tasks"><div class="cap">${ico('list',23)}<h2>Validation du jalon</h2><span class="pill" id="checks">${progress(i)} / ${required(i)}</span></div>
 ${items.map((t,j)=>`<button class="task ${check(i,j)?'checked':''}" role="checkbox" aria-checked="${check(i,j)}" onclick="tick(${j})"><span class="box">${check(i,j)?ico('check',16):''}</span>${pic(taskIcon(t,m,j))}<strong>${t}</strong></button>`).join('')}
 <div class="checkstatus"><span id="badge">${finished(i)?'Validé':'En cours'}</span><small>${state.auto?'Passage automatique après les technologies, les objectifs et les mesures':'Passage manuel'}</small></div>
 ${finished(i)&&i<113?'<button class="primary next" onclick="choose(state.i+1)">Jalon suivant</button>':''}</section>
 ${measurements(i,s)}
 <section class="card content noteCard"><label class="field">Notes du jalon<textarea placeholder="Heure réelle, réserve, correction…" oninput="state.notes[state.i]=this.value;persist()">${esc(state.notes[i])}</textarea></label></section>
 </div>
 <div class="stack"><section class="card chart"><div class="cap">${ico('graph',22)}<h2>Production cible</h2>${unitSelect()}</div>
 <div class="bars">${bars(output)}</div>
 <button class="calc" onclick="choose(state.i,1)">${ico('calc',18)}Détail des calculs</button></section>
 ${panel('Ressources à fournir',s[7])}${inventory(m)}</div></div>
 <section class="tip">${ico('bulb',23)}<div><strong>Conseil de construction</strong><p>${context[i+1]||generic}</p></div></section>
 <div class="inline"><button class="secondary" onclick="auditBench()">${ico('plan',18)} Résultats des essais</button><button class="secondary" onclick="audit()">${ico('book',18)} Vérifications et sources</button><button class="secondary" onclick="calculator()">${ico('calc',18)} Calculateur</button></div>`;
}
// Changements de la 2.1 qui touchent directement un jalon.
const news21={
 15:'Une fusée peut transporter plusieurs objets différents. Les petites demandes d’une plateforme sont regroupées et la soute est limitée par le poids seul.',
 16:'La plateforme peut demander un objet depuis n’importe quelle planète ou depuis une autre plateforme. Le réseau de circuits peut aussi régler ces demandes.',
 17:'Le broyage simple rend un fragment dans 30 % des cas, contre 20 % en 2.0. Il faut 12,5 % de fragments en moins pour la même production.',
 18:'Ton personnage peut rejoindre une plateforme seulement après la recherche d’une première planète. Fulgora suffit.',
 19:'La traînée dépend du poids de la plateforme et plus de sa largeur. Les astéroïdes subissent des dégâts à l’impact et ne ralentissent plus. Refais tes essais avec un vaisseau dessiné en 2.0.',
 20:'Laisse l’origine d’une demande vide pour accepter toutes les planètes. C’est pratique pour les munitions et le carburant.',
 21:'Le recycleur a son propre mod officiel, à garder actif. Qualité est devenue facultative. Le béton se recycle dix fois plus vite.',
 35:'La neutralisation de l’acide utilise dix fois moins de fluide par cycle, avec un cycle dix fois plus court. Le débit et le rendement restent identiques.',
 46:'La tourelle lance-roquettes passe de 400 à 1 500 points de vie, et le noyau de plateforme de 1 000 à 5 000.',
 48:'La limite du système a sa propre recherche. Capturer un nid ou étudier le prométhium ne conditionne plus la victoire.',
 51:'La recherche du prométhium coûte 1 000 cycles, contre 2 000 en 2.0.',
 52:'La baie de déchargement se colle à l’aire de réception ou à une soute déjà reliée, dans un rayon de 59 cases. Des bras y vident tout le stock, ce qui aide à absorber un gros trafic de fusées.',
 106:'Pour charger quatre objets par pile sur les tapis, Capacité des convoyeurs 2 exige maintenant Bonus de capacité des bras 7.'
};
function newsPanel(i){
 const text=news21[i+1];
 return text?`<section class="card news21"><div class="cap">${ico('info',22)}<h2>Nouveau en 2.1</h2></div><p>${text}</p></section>`:'';
}
function taskIcon(t,m,j){
 const match=[[ /reprise/i,'transport-belt'],[/sans ennemis/i,'radar'],[/thermiques|foreuses thermiques/i,'burner-mining-drill'],[/chaudière/i,'steam-engine'],[/électriques|extraction/i,'electric-mining-drill'],[/charbon/i,'coal'],[/silo/i,'rocket-silo'],[/fusée|lancement/i,'rocket-part'],[/laboratoires|labos/i,'lab'],[/nutriment/i,'nutrients'],[/cuivre/i,'copper-plate'],[/tourelle/i,'gun-turret'],[/acier/i,'steel-plate'],[/œuf/i,'pentapod-egg'],[/foudre/i,'lightning-rod'],[/convoyeur|tapis/i,'transport-belt'],[/chauffage/i,'heating-tower'],[/vaisseau|voyage/i,'space-platform-hub']];
 return match.find(([a])=>a.test(t))?.[1]||Object.keys(m.s[3])[j]||m.rows[j%m.rows.length].m
}
function render(){
 const i=state.i,m=inspect();
 nav();side();$('page').innerHTML=[journey,production,plans,mega,journal,trendPage,legendPage][tab](i,m);
 $('head').querySelector?.('nav .selected')?.scrollIntoView?.({block:'nearest',inline:'center'});
 document.title=m.s[2]+' · Atlas Factorio';
 if(tab===2)bindPlan();if(tab===3)freight();if(tab===4)journalRows();if(tab===5)bindTrends()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
loadJournal();
if(window.location?.hash==='#plans'){tab=2}
if(window.location?.hash==='#graphiques'){tab=5;trendFocus(state.i)}
function openAtlasPanel(){
 if(window.location?.hash==='#ateliers')benchList();
 if(window.location?.hash==='#audit')auditBench();
}
window.addEventListener?.('hashchange',()=>{
 if(window.location.hash==='#graphiques')choose(state.i,5);
 if(window.location.hash==='#technologies')studyAt(state.i);
 if(window.location.hash==='#plans')choose(state.i,2);
 openAtlasPanel();
});
persist();render();
openAtlasPanel();
if(window.location?.hash==='#technologies')$('technologies')?.scrollIntoView?.({block:'start'});
