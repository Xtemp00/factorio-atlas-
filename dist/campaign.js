const paths={
 trend:'M3 3v17h18M6 14l5-6 4 3 6-7',
 power:'M14 2 4 14h7l-1 8 10-13h-7z',
 filter:'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h11m4 0h3M10 4v4M9 10v4M14 16v4',
 route:'M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 5h8.5a3.5 3.5 0 0 1 0 7h-9a3.5 3.5 0 0 0 0 7H16',
 graph:'M4 3v17h17M9 15V9m5 6V5m5 10v-4',
 plan:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17',
 menu:'M3 5h18M3 12h18M3 19h18',
 save:'M5 3h12l4 4v14H3V3ZM8 3v6h8V3M7 21v-8h10v8',
 cloud:'M7 18H6a4 4 0 0 1-.7-7.94 7 7 0 0 1 13.45-1.22A4.6 4.6 0 0 1 19 18h-1M9 17l2 2 5-6',
 gear:'M9 4l1-2h4l1 2 2 1 2.4-.2 2 3.4L20 10v4l1.4 1.8-2 3.4L17 19l-2 1-1 2h-4l-1-2-2-1-2.4.2-2-3.4L4 14v-4L2.6 8.2l2-3.4L7 5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
 check:'m4 12 5 5L20 6',close:'M5 5l14 14M19 5 5 19',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 list:'m3 6 1.5 1.5L7 4m3 2h11M3 12l1.5 1.5L7 10m3 2h11M3 18l1.5 1.5L7 16m3 2h11',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4',
 calc:'M5 2h14v20H5zM9 6h6M9 10h.2M12 10h.2M15 10h.2M9 14h.2M12 14h.2M15 14v4M9 18h.2M12 18h.2',
 planet:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM4 11Q-6 23 14 15 29 8 19 7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7v.2',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16', reset:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 1v4M12 19v4M1 12h4M19 12h4',
};
function ico(name,w=20){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
const $=id=>document.getElementById(id);
const worlds={N:'Nauvis',F:'Fulgora',V:'Vulcanus',G:'Gléba',A:'Aquilo',O:'Orbite',P:'Espace profond'};
const levels=[120,300,900,1800,3600,7200,14400];
const splits=[0,5,11,16,20,24,29,33,37,38,45,49,...levels.map((_,j)=>51+9*j),114];
const chapterNames=['Premières usines','Industrie et pétrole','Vers l’espace','Premiers vols','Fulgora','Gléba','Retour sur Nauvis','Vulcanus','Fret des colonies','Aquilo','Vers la victoire','Après la victoire',...levels.map(x=>x.toLocaleString('fr-FR')+' fioles/min')];
const chapter=i=>splits.findIndex(n=>n>i)-1;
const chapterIds=c=>Array.from({length:splits[c+1]-splits[c]},(_,j)=>splits[c]+j);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number(x).toLocaleString('fr-FR',{maximumFractionDigits:Math.abs(x)<.01?7:Math.abs(x)<1?4:2});
const pad=n=>String(n).padStart(2,'0'),up=n=>Math.ceil(n-1e-8),total=a=>a.reduce((x,y)=>x+y,0);
const names=k=>{
 if(fr[k])return fr[k];
 if(k.endsWith('-recycling'))return 'Recyclage · '+names(k.slice(0,-10));
 if(k.startsWith('empty-')&&k.endsWith('-barrel'))return 'Vidange de baril · '+names(k.slice(6,-7));
 if(k.endsWith('-barrel'))return 'Baril · '+names(k.slice(0,-7));
 return en[k]||db[k]?.[0]||k;
};
Object.assign(fr,{'capture-robot-rocket':'Fusée de capture','uranium-235':'Uranium 235','iron-ore-mining':'Extraction de fer','copper-ore-mining':'Extraction de cuivre','iron-gear-wheel-recycling':'Recyclage des engrenages','advanced-circuit-recycling':'Recyclage des circuits rouges','low-density-structure-recycling':'Recyclage des structures','rocket-launcher':'Lance-roquettes','rail':'Rail','roboport':'Roboport','ice-platform':'Plateforme de glace','iron-gear-wheel':'Engrenage','big-mining-drill':'Grande foreuse','metallic-asteroid-crushing':'Broyage métallique','oxide-asteroid-crushing':'Broyage des oxydes','carbonic-asteroid-crushing':'Broyage carboné','solid-fuel-from-petroleum-gas':'Combustible à partir de gaz','solid-fuel-from-ammonia':'Combustible à partir d’ammoniac','nutrients-from-bioflux':'Nutriments de bioflux','jellynut-processing':'Traitement des noix','yumako-processing':'Traitement du yumako','boiler':'Chaudière','steam-engine':'Machine à vapeur','small-electric-pole':'Petit poteau','offshore-pump':'Pompe côtière'});
const pic=k=>sprites.includes(k)?'<img alt="" class="item" src="i/'+k+'.png">':ico('gear',22);
const planet=z=>['O','P'].includes(z)?pic(z==='O'?'space-platform-hub':'promethium-asteroid-chunk'):'<img class="planet" alt="" src="i/'+scene(z)+'.webp">';
const scene=z=>({O:'Orbite',P:'Orbite',G:'Gleba'}[z]||worlds[z]);
const tag='factorio-atlas77-campagne';
const empty=()=>({version:77,crack:false,i:0,legend:false,sec:false,auto:true,seed:'',notes:{},measures:{},checks:{},research:{},freight:[14400,240,20000,15,180]});
const num=t=>String(t).trim()===''?NaN:Number(String(t).replace(',','.'));
const validData=a=>a&&a.version===77&&(a.expert===undefined||typeof a.expert==='boolean')&&validStudies(a.research)&&Number.isInteger(a.i)&&!!core[a.i]&&['legend','sec','auto'].every(k=>typeof a[k]==='boolean')&&typeof a.seed==='string'&&['notes','measures','checks'].every(k=>a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])&&Object.entries(a[k]).every(([id,val])=>/^\d+(-\d+){0,2}$/.test(id)&&typeof val===(k==='checks'?'boolean':'string')))&&Array.isArray(a.freight)&&a.freight.length===5&&a.freight.every(x=>typeof x==='number'&&Number.isFinite(x));
let state=empty(),local=true,tab=0,expanded,undo,noticeTimer;
const isLegend=(i=state.i)=>state.legend&&i>=51;
const originStage=(i,l)=>l&&i>=51?legendary[i-51]:core[i];
const getStage=(i=state.i,l=isLegend(i))=>state.crack&&typeof oilOption!=='undefined'?oilOption(originStage(i,l),l):originStage(i,l);
const prefix=i=>i+'-'+Number(isLegend(i))+'-';
const lot=(s,k)=>up(s[3][k]*60*s[5]);
const record=(i,u)=>state.measures[prefix(i)+u]||'';
const atGoal=(i,u)=>{const s=getStage(i),n=num(record(i,u));return Number.isFinite(n)&&n>=lot(s,Object.keys(s[3])[u])};
const measured=i=>Object.keys(getStage(i)[3]).every((_,u)=>atGoal(i,u));
const check=(i,j)=>state.checks[prefix(i)+j]===true;
const instructions={
 1:'Alimente les premiers fours au charbon avec des foreuses thermiques. Installe une pompe côtière, une chaudière, deux machines à vapeur et 20 poteaux pour alimenter le laboratoire. Après la recherche, pose 2 foreuses électriques sur le fer, 1 sur le cuivre et 1 sur le charbon pour les fours. Réserve du charbon pour la centrale et répartis les six fours en deux groupes de 4 pour le fer et 2 pour le cuivre.',
 3:'Alimente le laboratoire existant avec les fioles rouges puis automatise-les avec des assembleurs 1. Passe à quatre laboratoires et vérifie leur alimentation.',
 5:'Lance les fioles rouges et vertes en assembleurs 1. Alimente les laboratoires en continu pour préparer les rails et les nouvelles machines. Isole les prélèvements de l’atelier et teste les deux couleurs simultanément.',
 8:'Pose une pompe sur un puits pour ouvrir le raffinage et prépare le plastique et le soufre. Mesure le débit des puits après stabilisation. Stocke 2 000 plastiques et 400 soufres.',
 10:'Livre les premières fioles bleues aux laboratoires pour préparer le raffinage avancé. Vérifie la production continue. Coupe les livraisons de secours.',
 14:'Prépare les composants du silo et réserve un emplacement desservi par les convoyeurs. Vérifie la livraison du béton et des moteurs électriques. Mesure la fabrication d’un silo sur vingt minutes après stabilisation.',
 15:'Prépare les charges pour cinq lancements de 50 pièces. Mesure séparément 250 pièces assemblées et cinq départs en quinze minutes, sans puiser dans un stock de fusées. Prévois un silo de plus si le temps de cycle dépasse trois minutes.',
 16:'Sur la plateforme créée au jalon 15, prépare les panneaux et les fours électriques selon Starter White. Relève les demandes réelles du plan avant envoi.',
 18:'Prépare 12 tourelles et 600 chargeurs en complément du plan choisi. Recherche les propulseurs, les accumulateurs et la découverte de Fulgora.',
 21:'Couvre les ateliers de paratonnerres et pose les accumulateurs avant le tri. Récupère le premier minerai d’holmium pour amorcer la recherche. Évacue toutes les sorties, y compris le béton, et observe deux nuits.',
 24:'Livre 1 000 fioles à Nauvis et conserve la pierre pour la solution. Sature puis redémarre la ligne de tri. Recherche le remblai et la découverte de Gléba.',
 27:'Récupère un nouvel œuf sur un radeau pour amorcer la boucle. Renvoie le premier œuf à la machine avant toute autre sortie. Conserve une solution de redémarrage même sans ennemis.',
 29:'Livre ou fabrique le carbone, puis réserve 600 fibres pour le spatial. Garde assez de bioflux local pour les nutriments. Prépare aussi la liaison de bioflux vers Nauvis, utile aux nids captifs après la victoire.',
 33:'Remplace les six tests isolés par un essai simultané, avec des sorties libres. Ajoute séparément les besoins de l’atelier et des départs. Débloque Vulcanus et teste le retour automatique du cargo.',
 38:'Organise les composants pour dix départs en dix minutes, par tranches de 50 pièces, puis mesure les départs réels. Emporte des tours de chauffage débloquées sur Gléba et vérifie les stocks de missiles. Équipe le vaisseau de tourelles lance-missiles avant la traversée.',
 43:'Recycle le fluide chaud et exporte 1 000 fioles. Vérifie le redémarrage après arrêt du cargo. Livre aux laboratoires les premières fioles pour débloquer les processeurs quantiques.',
 45:'Vérifie que la recherche du canon électromagnétique est terminée. Construis quatre tourelles en vingt minutes puis complète selon le plan. Vérifie le recouvrement des arcs de tir avant le vol.',
 46:'Importe la fibre de Gléba. Affecte dix tourelles supplémentaires au vaisseau de fin de partie et complète sa couverture. Conserve les défenses de la route d’Aquilo.',
 48:'Effectue deux voyages intérieurs et un trajet vers Aquilo. Relève les minima des réservoirs et munitions puis augmente la cadence si nécessaire. Vérifie les réserves de carburant et de munitions du vaisseau. Vérifie que la limite du système est disponible comme destination après sa recherche.',
 49:'Équipe le vaisseau contre les énormes astéroïdes. Embarque le personnage et pars d’Aquilo vers la limite du système. Confirme l’écran de victoire avant de valider le jalon.',
 50:'Capture tes premiers nids sur Nauvis avec les fusées de capture et importe du bioflux régulièrement. Réserve séparément les œufs et les fusées de capture. Construis dix biolaboratoires.',
 51:'Après la victoire, recherche le prométhium, puis engage la route vers la planète brisée et collecte des fragments. Fabrique les fioles en orbite avec des œufs frais et des processeurs quantiques. Vérifie le retour du vaisseau.'
};
function tasks(i){
 const s=getStage(i),tip=instructions[i+1]||s[4];
 const steps=tip.split(/(?<=[.!?])\s+(?=[A-ZÉÀÂÇÎŒ])/u);
 if(i===0)steps.unshift('Choisis Space Age sans ennemis et conserve les nids pour les œufs.');
 steps.push('Tester l’arrêt et la reprise avec des sorties libres.');
 return steps;
}
const victory=49; // Dernier jalon du parcours principal.
// Une partie avancée tient les 50 premiers jalons pour acquis, sans cocher à la place du joueur.
const expertFrom=50,expertDone=i=>state.expert===true&&i<expertFrom;
const finished=i=>expertDone(i)||measured(i)&&studySteps(i).every(studied)&&tasks(i).every((_,j)=>check(i,j));
const progress=i=>studySteps(i).filter(studied).length+tasks(i).filter((_,j)=>check(i,j)).length+Object.keys(getStage(i)[3]).filter((_,u)=>atGoal(i,u)).length;
const required=i=>studySteps(i).length+tasks(i).length+Object.keys(getStage(i)[3]).length;
function persist(){try{localStorage.setItem(tag,JSON.stringify(state));local=true}catch{local=false;if($('saved'))$('saved').textContent='Export nécessaire'}}
function notify(msg,link=''){clearTimeout(noticeTimer);$('toast').innerHTML=msg+link;$('toast').className='visible';noticeTimer=setTimeout(()=>$('toast').className='',5800)}
function drawer(on){document.body.classList.toggle('drawer',on)}
function popup(title,body){$('modal').innerHTML='<div class="row"><h2>'+title+'</h2><button class="icon" aria-label="Fermer" onclick="closeModal()">'+ico('close')+'</button></div>'+body;$('modal').className='';if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
function closeModal(){
 $('modal').close();
 if(['#audit','#ateliers'].includes(window.location?.hash)){
  try{window.history.replaceState(null,'',window.location.href.split('#')[0])}catch{}
 }
}
function choose(i,t=tab){
 if(!core[i])return;
 if(t===5)trendFocus(i);
 if(window.location?.hash==='#technologies'||(t!==2&&window.location?.hash==='#plans')||(t!==5&&window.location?.hash==='#graphiques')){
  try{window.history.replaceState(null,'',window.location.href.split('#')[0])}catch{}
 }
 state.i=i;tab=t;expanded=chapter(i);drawer(false);closeModal();persist();render();window.scrollTo(0,0);
 const sel=document.querySelector('.step.active');if(sel&&sel.offsetParent&&innerWidth>1060)sel.scrollIntoView({block:'nearest'});
}
function changeLegend(yes){state.legend=yes;undo=null;if($('modal').open)settings();$('toast').className='';persist();render()}
function setExpert(yes){state.expert=yes;undo=null;if(yes&&state.i<expertFrom)state.i=expertFrom;choose(state.i,yes?3:tab)}
function toggleUnit(){state.sec=!state.sec;persist();render()}
function tick(j){
 const i=state.i,k=prefix(i)+j;
 state.checks[k]=!check(i,j);
 persist();if(!advance({i,k,field:'checks',prev:!state.checks[k]})){render();document.querySelectorAll('.task')[j]?.focus({preventScroll:true})}
}
function advance(change){
 if(expertDone(state.i)||!finished(state.i))return false;
 const next=core.findIndex((_,j)=>j>state.i&&!finished(j)),left=core.findIndex((_,j)=>!finished(j));
 undo=change;
 if(left<0){render();popup('114 jalons validés','<p>Tu as atteint le dernier palier de 14 400 fioles par minute. Conserve tes mesures et tes notes pour la suite.</p><button class="primary" onclick="download()">Exporter le journal</button>');return true}
 if(!state.auto)return false;
 const i=state.i;choose(next<0?left:next,0);notify(i===48?'Victoire atteinte ! Suite facultative.':'Jalon '+pad(i+1)+' validé','<button onclick="revert()">Annuler</button>');return true;
}
function revert(){if(!undo)return;state[undo.field][undo.k]=undo.prev;choose(undo.i,0);undo=null;$('toast').className=''}
function measure(u,input){
 const i=state.i,k=prefix(i)+u,prev=state.measures[k]||'',before=finished(i);
 state.measures[k]=input.value;
 persist();$('delta'+u).innerHTML=deviation(i,u);$('checks').textContent=progress(i)+' / '+required(i);
 const now=finished(i);if(now!==before){side();if($('badge'))$('badge').textContent=now?'Validé':'En cours'}
 if(now&&!before){input.pending={i,k,field:'measures',prev}}else if(!now)input.pending=null;
}
function commitMeasure(input){
 if(!input.pending||!input.isConnected||input.pending.i!==state.i)return;
 const item=input.pending;input.pending=null;
 if(finished(state.i)&&!advance(item))render();
}
function fromOld(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).some(k=>!/^(seed|n\d+|ok\d+|m\d+x[01]\d+)$/.test(k)))throw Error();
 const a=empty();a.seed=String(obj.seed||'');
 a.legend=Object.keys(obj).some(k=>/^m[0-9]+x1[0-9]+$/.test(k))&&!Object.keys(obj).some(k=>/^m[0-9]+x0[0-9]+$/.test(k)&&+k.split('x')[0].slice(1)>=51);
 core.forEach((s,i)=>{
  a.notes[i]=String(obj['n'+i]||'');
  for(const p of (i<51?[0]:[0,1])){
   const vals=Object.keys(s[3]).map((_,u)=>String(obj['m'+i+'x'+p+u]??''));
   vals.forEach((v,u)=>a.measures[i+'-'+p+'-'+u]=v);
   if(obj['ok'+i]===true&&vals.every((v,u)=>num(v)>=lot(getStage(i,p),Object.keys(s[3])[u])))tasks(i).forEach((_,j)=>a.checks[i+'-'+p+'-'+j]=true);
  }
 });
 const open=core.findIndex((_,i)=>!a.checks[i+'-'+Number(i>=51&&a.legend)+'-0']);a.i=open<0?113:open;delete a.research;return migrateStudies(a);
}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Journal-Atlas-114.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function upload(el){try{
 const original=JSON.parse(await el.files[0].text()),v=original.version?original:fromOld(original);
 if(!validData(v))throw Error();
 popup('Charger le journal ?','<p>Le journal remplacera la progression de cet appareil. Les mesures sont conservées par profil. Les anciennes validations sans mesure suffisante sont à revoir.</p><button class="primary" id="load">Charger le journal</button>');
 $('load').onclick=()=>restore(v);
 }catch{$('error').textContent='Journal invalide. Importe le JSON de l’atlas à 114 jalons.'}}
function restore(v){undo=null;state=migrateStudies(v);choose(state.i,0);notify('Progression mise à jour')}
function resetGame(){popup('Recommencer la partie ?','<p>Les mesures, les notes et les validations des 114 jalons seront effacées sur ce navigateur.</p><div class="inline"><button class="secondary" onclick="closeModal()">Annuler</button><button class="danger" onclick="restore(empty())">Tout effacer</button></div>')}

function loadJournal(){
try{const data=JSON.parse(localStorage.getItem(tag));if(validData(data))state=migrateStudies(data);else if(!data&&localStorage.getItem('atlas77'))state=fromOld(JSON.parse(localStorage.getItem('atlas77')))}catch{local=false}
expanded=chapter(state.i);
}
