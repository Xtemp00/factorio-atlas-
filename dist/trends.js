// Courbes de progression. Une observation correspond à un essai du parcours.
const seriesKinds={
 output:'Production des ateliers',balance:'Production et consommation',target:'Objectifs nets',surplus:'Surplus', measured:'Mesures du journal',
 use:'Consommation des ateliers',raw:'Extraction et arrivages',imports:'Apports hors mines',
 energy:'Puissance électrique',machines:'Machines et modules',science:'Fioles de science'
};
const trendPanels=[
 {name:'Production',icon:'trend',modes:['output','balance','target','surplus','measured'],hint:'Inclut les intermédiaires fabriqués puis consommés dans la chaîne.'},
 {name:'Électricité',icon:'power',modes:['energy'],hint:'Machines électriques listées, veille comprise, hors bras, chauffage et lancement.'},
 {name:'Consommation',icon:'layers',modes:['use','raw','imports'],hint:'Ingrédients consommés par les ateliers, combustible des fours et nutriments compris.'},
 {name:'Équipement',icon:'gear',modes:['machines'],hint:'Quantités à poser après arrondi de chaque atelier, hors équipements auxiliaires.'},
 {name:'Sciences',icon:'lab',modes:['science'],hint:'Objectifs de fabrication par couleur, avant transport et perte de fraîcheur.'}
];
paths.lab='M8 3h8M10 3v6l-7 11q0 1 1 1h16q1 0 1-1L14 9V3M7 14h10';
const trendUnits={energy:'MW',machines:'unités'};
const defaultSeries={
 output:['iron-plate','copper-plate','steel-plate','electronic-circuit'], target:['iron-plate','copper-plate','steel-plate','rail'],
 use:['iron-plate','copper-plate','coal','stone'],raw:['iron-ore','copper-ore','coal','stone'],imports:['yumako','jellynut','holmium-plate','quantum-processor'],
 science:['automation-science-pack','logistic-science-pack','chemical-science-pack','military-science-pack'],
 machines:['all','electric-mining-drill','furnaces','assembly'],energy:['margin','full','running']
};
const statNames={margin:'Avec 15 % de marge',full:'Pleine charge',running:'Activité estimée',idle:'Consommation permanente',all:'Total machines',furnaces:'Tous les fours',assembly:'Tous les assembleurs',p3:'Modules P3 légendaires'};
const seriesName=k=>statNames[k]||names(k);
const trendColors=['#ff9b43','#71c6f4','#85d8ac','#cf9dff','#f37281','#e6d260'];
const itemColors={'iron-plate':'#a6c8ed','copper-plate':'#ff9646','steel-plate':'#e6d7a1','electronic-circuit':'#76d8a1',
 'automation-science-pack':'#ff7676','logistic-science-pack':'#7add92','chemical-science-pack':'#66baff','military-science-pack':'#bcbdd0',
 'production-science-pack':'#ca8dff','utility-science-pack':'#ffd74d','space-science-pack':'#e4f0ff',
 'iron-ore':'#86baf0','copper-ore':'#f18a49',coal:'#b19add',stone:'#e5ce8a',margin:'#f5d477',full:'#ff9b43',running:'#64d5bc'};
const trendStore='atlas-114-graphiques-v1';
const chartDefault=()=>({axis:'index',mode:'peak',scale:'auto',kinds:trendPanels.map(p=>p.modes[0]),pick:{}});
let tc=chartDefault();
try{
 const s=JSON.parse(localStorage.getItem(trendStore));
 if(s&&['index','hour'].includes(s.axis)&&['peak','each'].includes(s.mode)&&['auto','linear','log'].includes(s.scale)
  &&trendPanels.every((p,j)=>p.modes.includes(s.kinds[j]))&&s.pick&&Object.values(s.pick).every(a=>Array.isArray(a)&&a.length<=6&&a.every(k=>typeof k==='string'&&/^[a-z0-9-]+$/.test(k))))tc=s;
}catch{}
let rangeView={world:'',scope:'here',from:0},trendPin=null,seriesDraft=null,trendData=null,trendPlots=[];
function trendFocus(i){
 // A new step always follows the campaign. Show the projection at the start, where only one point exists.
 rangeView={world:'',scope:i===0?'all':'here',from:0};trendPin=null;
}
function timelineRow(i){
 const m=inspect(i),s=m.s,energy={full:m.power,margin:m.power*1.15,running:0,idle:m.drain};
 for(const r of m.rows){
  energy.running+=r.idle+(r.draw-r.idle)*r.x/r.count;
  if(r.draw>0)energy[r.m]=(energy[r.m]||0)+r.draw;
 }
 const measured={},science={};
 for(const [u,k] of Object.keys(s[3]).entries()){
  const value=num(record(i,u));
  if(Number.isFinite(value)&&value>=0)measured[k]=value/(s[5]*60);
  if(k.endsWith('-science-pack'))science[k]=s[3][k];
 }
 const groupSum=word=>total(Object.entries(m.inventory).filter(([k])=>k.includes(word)).map(([,n])=>n));
 return {i,h:s[0],world:s[1],name:s[2],valid:finished(i),
  output:m.supplies,target:s[3],use:m.needs,surplus:s[8],raw:s[7],imports:m.external,energy,
  machines:{all:m.total,furnaces:groupSum('furnace'),assembly:groupSum('assembling-machine'),p3:m.modules,...m.inventory},science,measured};
}
function timeline(){
 const whole=core.map((_,i)=>timelineRow(i));
 let domain=whole.filter(r=>rangeView.scope==='all'||(rangeView.scope==='done'?r.valid:r.i<=state.i));
 if(rangeView.world)domain=domain.filter(r=>r.world===rangeView.world);
 const shown=domain.filter(r=>r.i>=rangeView.from);
 return {whole,domain,shown};
}
function keysFor(rows,kind){
 return [...new Set(rows.flatMap(r=>Object.keys(r[kind])))].sort((a,b)=>seriesName(a).localeCompare(seriesName(b),'fr'));
}
function autoPick(rows,kind){
 const available=keysFor(rows,kind);
 const favorites=defaultSeries[kind]||[],limit=favorites.length||4;
 const ranked=available.map(k=>[k,total(rows.map(r=>r[kind][k]!==undefined?1:0)),Math.max(...rows.map(r=>r[kind][k]||0))])
  .sort((a,b)=>b[1]-a[1]||b[2]-a[2]).map(([k])=>k);
 const choices=[...new Set([...favorites.filter(k=>available.includes(k)),...ranked])];
 return choices.filter(k=>liquids.has(k)===liquids.has(choices[0])).slice(0,limit);
}
function balanceKeys(data){
 return Array.from(new Set([...keysFor(data.domain,'output'),...keysFor(data.domain,'use')])).sort((a,b)=>names(a).localeCompare(names(b),'fr'));
}
function balanceItem(data){
 const ks=balanceKeys(data);
 return [tc.pick.balance?.[0],'iron-plate','copper-plate'].find(k=>ks.includes(k))||ks[0];
}
function seriesOf(data,kind){
 const balance=kind==='balance';
 const chosen=balance?['output','use']:(tc.pick[kind]||autoPick(data.domain,kind));
 const item=balance?balanceItem(data):null;
 const mult=(trendUnits[kind]||state.sec)?1:60;
 const peak=tc.mode==='peak'&&kind!=='measured';
 const used=new Set();
 return chosen.map((k,j)=>{
  let recordValue=null,at=null;
  const points=[];
  for(const r of data.domain){
   const value=balance?r[k][item]:r[kind][k];
   const raw=value===undefined?(kind==='measured'?null:0):value*mult;
   if(raw!==null&&(recordValue===null||raw>recordValue+1e-10)){recordValue=raw;at=r.i}
   if(r.i>=rangeView.from)points.push({value:peak?recordValue:raw,raw,at:peak?at:r.i});
  }
  let color=itemColors[k]||trendColors[j];
  if(used.has(color))color=trendColors.find(c=>!used.has(c));
  used.add(color);
  if(balance)return {k:item,points,color,name:(k==='output'?'Production':'Consommation')+' · '+names(item),unit:unit(item)};
  return {k,points,color,name:seriesName(k),unit:trendUnits[kind]||unit(k)};
 });
}
function trendPref(key,v){
 tc[key]=v;redrawTrends();
}
function updateRange(key,value){
 rangeView[key]=value;if(key!=='from')rangeView.from=0;trendPin=null;redrawTrends();
}
function redrawTrends(){
 try{localStorage.setItem(trendStore,JSON.stringify(tc))}catch{}
 $('page').innerHTML=trendPage();bindTrends();
}
function chartReset(){
 tc=chartDefault();trendFocus(state.i);redrawTrends()
}
function seg(key,values,current=tc[key],callback='trendPref'){
 return `<div class="graphSwitch">${Object.entries(values).map(([v,t])=>`<button aria-pressed="${current===v}" onclick="${callback}('${key}','${v}')">${t}</button>`).join('')}</div>`
}
const chartOption=(v,label,active)=>`<option value="${v}" ${v===active?'selected':''}>${esc(label)}</option>`;
function trendPage(){
 trendData=timeline();
 const {domain,shown}=trendData,i=state.i;
 const horizon={here:'Jusqu’au jalon '+pad(i+1),all:'Les 114 jalons',done:'Jalons validés'};
 const last=shown.at(-1),first=shown[0];
 const range=last?`Jalon ${pad(first.i+1)}${first!==last?' – '+pad(last.i+1):''} <em>·</em> H ${first.h}${first!==last?' – '+last.h:''}`:'Aucune donnée';
 return `<div class="trendTitle"><div><div class="eyebrow">${range}</div><h1>Évolution de la base</h1></div>
 <div class="inline"><button class="block" onclick="trendHelp()">${ico('info',17)} Lire les courbes</button><button class="icon" aria-label="Rétablir les courbes par défaut" title="Rétablir les courbes" onclick="chartReset()">${ico('reset')}</button></div></div>
 <section class="card filters">
 <div class="filterTop">
 <label>Période<select id="graphPeriod" onchange="updateRange('scope',this.value)">${Object.entries(horizon).map(([k,v])=>chartOption(k,v,rangeView.scope)).join('')}</select></label>
 <label>Afficher depuis<select id="graphFrom" onchange="updateRange('from',+this.value)">${chartOption(0,'Le début',rangeView.from)}${domain.slice(1).map(r=>chartOption(r.i,pad(r.i+1)+' · H '+r.h+' · '+r.name,rangeView.from)).join('')}</select></label>
 <label>Surface<select id="graphWorld" onchange="updateRange('world',this.value)">${chartOption('','Toutes les surfaces',rangeView.world)}${Object.entries(worlds).map(([k,t])=>chartOption(k,t,rangeView.world)).join('')}</select></label>
 <label>Échelle verticale<select aria-label="Échelle verticale" onchange="trendPref('scale',this.value)">${Object.entries({auto:'Automatique',linear:'Linéaire',log:'Logarithmique'}).map(([k,t])=>chartOption(k,t,tc.scale)).join('')}</select></label>
 </div>
 <div class="filterBottom">${seg('axis',{index:'Jalons',hour:'Heures'})}${seg('mode',{peak:'Pics atteints',each:'Par jalon'})}${unitSelect()}${last?.i>=51?profile():''}</div></section>
 ${!last?`<section class="card noGraph"><h2>${rangeView.scope==='done'?'Aucun jalon validé sur cette sélection':'Cette surface n’apparaît pas encore'}</h2><p>Consulte la projection complète ou choisis une autre surface.</p><button class="primary" onclick="updateRange('scope','all')">Voir les 114 jalons</button></section>`:`<div class="trendNote">${ico('info',16)}<span>${tc.mode==='peak'?'Chaque courbe conserve le plus haut besoin calculé depuis le premier jalon retenu, sans additionner les essais.':'Chaque point correspond au seul atelier testé. Zéro indique une ressource absente de ce test.'} ${rangeView.scope==='all'?'Projection complète, jalons futurs inclus.':''}${state.crack?' Craquage du surplus activé.':''}</span></div>
 <div class="trendGrid">${trendPanels.map((p,j)=>trendCard(j)).join('')}</div>
 <div class="inline"><button class="secondary" onclick="saveTrends()">${ico('save',18)}Exporter les données CSV</button><button class="secondary" onclick="trendHelp()">${ico('book',18)}Méthode de calcul</button></div>`}`
}
function trendCard(j){
 const p=trendPanels[j],kind=tc.kinds[j];
 const hint={balance:tc.mode==='peak'?'Les deux pics peuvent dater de jalons différents. Choisis « Par jalon » pour comparer un même essai.':'Débits produits et consommés dans les ateliers de chaque fiche, hors apports extérieurs.',target:'Quantités nettes à livrer en sortie de chaque test.',surplus:'Coproduits à évacuer ou à réutiliser, après consommation interne.',
 measured:'Débits relevés dans le journal, calculés sur la durée du test. Les observations absentes restent vides.',
 raw:'Apports totaux, y compris les ressources extraites par les foreuses du jalon.',imports:'Ressources à fournir en dehors des mines déjà dimensionnées.'}[kind]||p.hint;
 const balanceKey=kind==='balance'?balanceItem(trendData):null;
 return `<section class="card timelineCard"  id="chart${j}"><div class="plotHead">
 <div>${ico(p.icon,22)}<h2>${p.name}</h2></div>
 <div>${p.modes.length>1?`<select aria-label="Indicateur de ${p.name}" onchange="tc.kinds[${j}]=this.value;redrawTrends()">${p.modes.map(t=>chartOption(t,seriesKinds[t],kind)).join('')}</select>`:''}
 ${kind==='balance'?`<select aria-label="Ressource à comparer" id="balanceSelect" onchange="tc.pick.balance=[this.value];redrawTrends()">${balanceKeys(trendData).map(k=>chartOption(k,names(k),balanceKey)).join('')}</select>`:`<button class="block" onclick="pickSeries(${j})">${ico('filter',17)} Séries</button>`}</div></div>
 <div class="plotFrame" id="frame${j}"></div>
 <div class="trendMeta" id="meta${j}"></div><div id="legend${j}" class="curveLegend"></div>
 <div class="plotFoot"><small>${hint}</small><button class="textAction" onclick="dataTable(${j})">Tableau</button></div></section>`;
}
function trendHelp(){
 popup('Lire les courbes',`<p>Par défaut, le graphique suit le jalon ouvert dans le parcours. Au tout premier jalon, la projection complète donne un aperçu des étapes suivantes. « Jalons validés » utilise uniquement les étapes terminées dans le profil sélectionné.</p>
 <h3>Comparer les étapes</h3><p>Survole une courbe ou touche-la pour lire les valeurs de toutes les cartes au même instant. Clique pour garder le repère, clique encore pour le libérer. Au clavier, utilise les flèches et Échap.</p>
 <p>Les heures sont les repères prévus par l’atlas, de H 1 à H 510. Les mesures saisies dans le journal sont accessibles dans le menu Production. Les autres courbes sont théoriques.</p>
 <h3>Pics et essais individuels</h3><p>« Pics atteints » garde séparément le maximum de chaque série parmi les jalons retenus, y compris les essais antérieurs au zoom. Ces pics ne sont pas forcément simultanés. « Par jalon » donne le besoin du test à cet instant. Pour les débits relevés dans le journal, seuls les points mesurés apparaissent.</p>
 <p>Les bilans de production et de consommation incluent les étapes intermédiaires et déduisent les retours internes d’une même recette. Une ressource absente de la fiche vaut zéro. Une valeur de zéro sur une fiche ne signifie pas que tes autres ateliers s’arrêtent.</p>
 <h3>Puissance électrique</h3><p>La pleine charge est la puissance de toutes les machines arrondies au supérieur, avec le coût des modules et la consommation permanente. L’activité estimée pondère la seule puissance de travail par le taux d’utilisation. La marge de 15 % s’ajoute à la pleine charge. Ces estimations ne couvrent pas les auxiliaires. Pour un réseau partagé, additionne uniquement les ateliers qui fonctionnent ensemble.</p>
 <h3>Échelle</h3><p>L’échelle automatique passe en logarithmique quand les valeurs positives varient d’un facteur supérieur à 200. Une ligne distincte sous le premier niveau positif repère le zéro. L’échelle linéaire reste disponible. Les séries d’objets et de fluides se sélectionnent séparément.</p>`);
}


// Scientific notation is avoided on the axes even for the 14 400 SPM blocks.
function shortStat(x){
 if(x===0)return '0';
 const [n,suffix]=Math.abs(x)>=1e6?[1e6,' M']:Math.abs(x)>=1000?[1000,' k']:[1,''];
 return (x/n).toLocaleString('fr-FR',{maximumSignificantDigits:3})+suffix;
}
function graphScale(series){
 const values=series.flatMap(s=>s.points.map(p=>p.value)).filter(v=>v>0);
 const max=Math.max(...values,0),min=Math.min(...values);
 if(max>0&&min<max&&(tc.scale==='log'||tc.scale==='auto'&&max/min>200)){
  const a=Math.floor(Math.log10(min)),b=Math.ceil(Math.log10(max)),step=Math.max(1,Math.ceil((b-a)/4));
  const ticks=[0];for(let n=b;n>=a;n-=step)ticks.push(10**n);
  return {log:true,ticks,ratio:x=>x>0?(Math.log10(x)-a+1)/(b-a+1):0};
 }
 const exp=10**Math.floor(Math.log10((max||1)/4));
 const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*exp*4>=max-1e-10)||10)*exp;
 return {log:false,ticks:[0,1,2,3,4].map(v=>v*step),ratio:x=>x/(step*4)};
}
function xPositions(rows,left,right){
 const key=r=>tc.axis==='index'?r.i:r.h;
 const lo=key(rows[0]),hi=key(rows.at(-1));
 return rows.map(r=>lo===hi?(left+right)/2:left+(key(r)-lo)*(right-left)/(hi-lo));
}
function xLabels(rows,xs){
 const last=rows.length-1,span=xs[last]-xs[0],n=Math.max(1,Math.min(last,Math.floor(span/62),10));
 const keep=[0];
 for(let j=1;j<n;j++){
  const ideal=xs[0]+span*j/n;
  let k=xs.reduce((best,v,i)=>Math.abs(v-ideal)<Math.abs(xs[best]-ideal)?i:best,0);
  if(xs[k]-xs[keep.at(-1)]>=44&&xs[last]-xs[k]>=44)keep.push(k);
 }
 if(last)keep.push(last);
 return keep;
}
const xy=(x,y)=>x.toFixed(2)+' '+y.toFixed(2);
function plotPaths(s,xs,y,kind,j,k,width){
 const pts=s.points.map((p,i)=>p.value===null?null:[xs[i],y(p.value)]);
 const continuous=pts.every(Boolean),stepped=tc.mode==='peak'&&kind!=='measured';
 let d='',dots='';
 pts.forEach((v,i)=>{
  if(!v)return;
  const [a,b]=v;
  d+=!pts[i-1]?'M'+xy(a,b):stepped?'H'+a.toFixed(2)+'V'+b.toFixed(2):'L'+xy(a,b);
  if(pts.length<width/23||!continuous||i===0||i===pts.length-1) dots+=`<circle cx="${a}" cy="${b}" r="${pts.length<18?3.5:2.5}" stroke="#161a1f" stroke-width="1.2" fill="${s.color}"/>`;
 });
 if(!d)return '';
 const area=continuous&&k===0?`<defs><linearGradient id="tint${j}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${s.color}" stop-opacity=".14"/><stop offset="1" stop-color="${s.color}" stop-opacity=".005"/></linearGradient></defs><path d="${d}L${xy(xs.at(-1),y(0))}L${xy(xs[0],y(0))}Z" fill="url(#tint${j})"/>`:'';
 return `<g class="curveLine" data-series="${k}">`+area+`<path fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ${s.k==='margin'?'stroke-dasharray="6 5"':''} d="${d}"/>`+dots+'</g>';
}
function buildPlot(j){
 const frame=$('frame'+j),rows=trendData.shown;
 const kind=tc.kinds[j],series=seriesOf(trendData,kind);
 if(!series.length||!series.some(s=>s.points.some(p=>p.value!==null))){
  frame.innerHTML=`<div class="blankSeries">${ico('trend',28)}<b>${kind==='measured'?'Aucune mesure saisie sur cette période':'Aucune série disponible sur cette période'}</b><button class="textAction" onclick="${kind==='measured'?'choose(state.i,0)':'pickSeries('+j+')'}">${kind==='measured'?'Saisir une mesure':'Choisir les séries'}</button></div>`;
  $('legend'+j).innerHTML='';$('meta'+j).innerHTML='';return null;
 }
 const scale=graphScale(series);
 const w=Math.max(230,frame.clientWidth||720),h=j===0&&w>630?286:228;
 const labels=scale.ticks.map(shortStat),left=Math.max(34,Math.max(...labels.map(x=>x.length))*7.5+14),right=w-21,top=39,bottom=h-32;
 const xs=xPositions(rows,left,right),y=x=>bottom-scale.ratio(x)*(bottom-top);
 const axisUnit=series[0].unit;
 const name=axisUnit.startsWith('/')?(kind==='science'?'Fioles':'Objets')+axisUnit:axisUnit;
 const grid=scale.ticks.map((v,k)=>`<path d="M${xy(left,y(v))}H${right}" stroke="${v===0?'#525a63':'#333941'}" ${v===0?'':'stroke-dasharray="4 5"'}/><text x="${left-9}" y="${y(v)+4}" text-anchor="end">${labels[k]}</text>`).join('');
 const xticks=xLabels(rows,xs).map(n=>`<path d="M${xy(xs[n],top)}V${bottom}" stroke="#2b3036"/><text x="${xs[n]}" y="${bottom+22}" text-anchor="middle">${tc.axis==='index'?pad(rows[n].i+1):'H '+rows[n].h}</text>`).join('');
 const onStage=rows.findIndex(r=>r.i===state.i);
 const peak=tc.mode==='peak'&&kind!=='measured';
 frame.innerHTML=`<svg role="slider" tabindex="0" aria-label="${seriesKinds[kind]} par ${tc.axis==='hour'?'heure':'jalon'}" aria-valuemin="1" aria-valuemax="${rows.length}" viewBox="0 0 ${w} ${h}" style="height:${h}px">
 <text x="${left}" y="16">${name}${scale.log?' · log':''}</text><text x="${right}" y="16" text-anchor="end">${tc.axis==='index'?'Jalons':'Heures prévues'}</text>
 ${xticks}${grid}
 ${onStage>=0&&onStage!==rows.length-1?`<path stroke="#ff9e4a" stroke-dasharray="2 4" opacity=".8" d="M${xy(xs[onStage],top)}V${bottom}"/>`:''}
 ${series.map((s,k)=>plotPaths(s,xs,y,kind,j,k,w)).join('')}
 <g id="guide${j}" class="plotGuide"></g></svg>`;
 $('legend'+j).innerHTML=series.map((s,k)=>`<div class="curveItem" onpointerenter="focusLine(${j},${k})" onpointerleave="focusLine(${j},-1)"><span class="curveKey" style="--key:${s.color}">${sprites.includes(s.k)?pic(s.k):''}${s.name}</span><b id="val${j}-${k}"></b></div>`).join('');
 const root=frame.querySelector('svg');
 const plot={root,series,xs,y,top,bottom,kind,peak,right,left};
 const index=e=>{
  const box=root.getBoundingClientRect(),pos=(e.clientX-box.left)*w/(box.width||w);
  return xs.reduce((a,x,n)=>Math.abs(x-pos)<Math.abs(xs[a]-pos)?n:a,0);
 };
 root.onpointermove=e=>{if(trendPin===null&&e.pointerType!=='touch')pointAt(index(e))};
 root.onpointerleave=()=>{if(trendPin===null)pointAt(rows.length-1)};
 root.onclick=e=>{const n=index(e);trendPin=trendPin===n?null:n;pointAt(trendPin??rows.length-1)};
 root.onkeydown=e=>{
  let p=trendPin??rows.length-1;
  if(e.key==='ArrowRight'||e.key==='ArrowUp')p++;
  else if(e.key==='ArrowLeft'||e.key==='ArrowDown')p--;
  else if(e.key==='Home')p=0;
  else if(e.key==='End')p=rows.length-1;
  else if(e.key==='Escape')p=null;
  else return;
  e.preventDefault();trendPin=p===null?null:Math.min(rows.length-1,Math.max(0,p));pointAt(trendPin??rows.length-1);
 };
 return plot;
}
function focusLine(j,k){
 const frame=$('frame'+j);
 frame.querySelectorAll('.curveLine').forEach(line=>line.style.opacity=k===-1||Number(line.dataset.series)===k?1:.13);
}
function pointAt(n){
 const r=trendData.shown[n];if(!r)return;
 trendPlots.forEach((p,j)=>{
  if(!p)return;
  const x=p.xs[n];
  let marks=`<path d="M${x} ${p.top-5}V${p.bottom}" stroke="#c3cdd7" opacity=".72" stroke-dasharray="4 3"/>`;
  if(trendPin!==null||n!==trendData.shown.length-1){
   const label=tc.axis==='hour'?'H '+r.h:'J '+pad(r.i+1);
   const cx=Math.max(p.left+24,Math.min(p.right-24,x));
   marks+=`<rect x="${cx-23}" y="${p.top-14}" width="46" height="22" rx="4" fill="#ffad54"/><text x="${cx}" y="${p.top+1}" text-anchor="middle" style="fill:#171615;font-weight:700">${label}</text>`;
  }
  let info=`Jalon ${r.i+1}, H ${r.h}`;
  p.series.forEach((s,k)=>{
   const {value:v,raw,at}=s.points[n],label=v===null?'—':fmt(v)+' '+s.unit;
   if(v!==null)marks+=`<circle cx="${x}" cy="${p.y(v)}" r="4.3" stroke="#181c20" stroke-width="1.7" fill="${s.color}"/>`;
   const val=$('val'+j+'-'+k);
   val.textContent=label;
   val.title=p.peak&&v>0?`Pic au jalon ${at+1} · Valeur de cette fiche · ${fmt(raw)} ${s.unit}`:'';
   info+=', '+s.name+' '+label;
  });
  $('guide'+j).innerHTML=marks;
  p.root.setAttribute('aria-valuenow',n+1);p.root.setAttribute('aria-valuetext',info);
  $('meta'+j).innerHTML=`<button title="Ouvrir cette fiche" onclick="choose(${r.i},0)"><b>${trendPin===null?'':'● '}Jalon ${pad(r.i+1)} · H ${r.h}</b> <span>${worlds[r.world]} · ${esc(r.name)}</span></button>${trendPin===null?'':'<button class="unpin" aria-label="Libérer le repère" onclick="trendPin=null;pointAt(trendData.shown.length-1)">'+ico('close',16)+'</button>'}`;
 });
}
function bindTrends(){
 if(!trendData?.shown.length)return;
 if(trendPin>=trendData.shown.length)trendPin=null;
 trendPlots=trendPanels.map((_,j)=>buildPlot(j));
 pointAt(trendPin??trendData.shown.length-1);
}
let trendResize;
if(typeof window.addEventListener==='function')window.addEventListener('resize',()=>{
 clearTimeout(trendResize);if(tab===5)trendResize=setTimeout(()=>{if(tab===5)bindTrends()},90);
});
function pickSeries(j){
 const kind=tc.kinds[j],keys=keysFor(trendData.whole,kind),shown=keysFor(trendData.domain,kind);
 const selected=tc.pick[kind]||autoPick(trendData.domain,kind);
 seriesDraft={kind,keys,shown,initial:selected,selected:[...selected]};
 popup('Séries · '+seriesKinds[kind],`<p>Choisis jusqu’à six séries de même unité. Les courbes partagent le même axe vertical.</p>
 <input id="seriesQuery" type="search" aria-label="Rechercher une série" placeholder="Rechercher une série…" oninput="seriesList()">
 <div class="pickActions"><button class="textAction" onclick="seriesDraft.selected=[];seriesList()">Tout retirer</button>
 <button class="textAction" onclick="delete tc.pick[seriesDraft.kind];closeModal();redrawTrends()">Sélection automatique</button></div>
 <div id="seriesList"></div><div class="row"><span id="pickMessage"></span><button class="primary" id="seriesSave" onclick="applySeries()">Afficher</button></div>`);
 seriesList()
}
function seriesList(){
 const {keys,shown,selected}=seriesDraft;
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const q=clean($('seriesQuery').value);
 const rank=k=>seriesDraft.initial.includes(k)?0:shown.includes(k)?1:2;
 const list=keys.filter(k=>clean(k+' '+seriesName(k)).includes(q)).sort((a,b)=>rank(a)-rank(b));
 $('seriesList').innerHTML=list.map(k=>{
  const checked=selected.includes(k),mismatch=selected.length>0&&liquids.has(k)!==liquids.has(selected[0]);
  return `<label><input type="checkbox" ${checked?'checked':''} ${!checked&&(selected.length>=6||mismatch||!shown.includes(k))?'disabled':''} onchange="selectKey('${k}',this.checked)">${sprites.includes(k)?pic(k):''}<span>${seriesName(k)}</span><small>${!shown.includes(k)?'Hors période':liquids.has(k)?'Fluide':''}</small></label>`;
 }).join('')||'<p>Aucun résultat</p>';
 $('seriesSave').disabled=!selected.length;
 $('pickMessage').textContent=selected.length?'Sélection · '+selected.length+' / 6':'Aucune série sélectionnée';
}
function selectKey(k,on){
 const d=seriesDraft;
 if(on)d.selected.push(k);else d.selected=d.selected.filter(a=>a!==k);
 const top=$('seriesList').scrollTop;
 seriesList();
 $('seriesList').scrollTop=top;
}
function applySeries(){
 const {kind,selected}=seriesDraft;
 if(!selected.length)return;
 tc.pick[kind]=[...selected];closeModal();redrawTrends()
}
function dataTable(j){
 const s=seriesOf(trendData,tc.kinds[j]);
 const rows=trendData.shown;
 const desc=tc.mode==='peak'&&tc.kinds[j]!=='measured'?'Pics atteints':'Par jalon';
 popup(seriesKinds[tc.kinds[j]],`<p>${desc} · ${s[0]?.unit||'Aucune série'}</p>${table(['Jalon','Heure','Surface',...s.map(l=>l.name)],rows.map((r,n)=>[
  '<button class="textAction" onclick="choose('+r.i+',0)">'+pad(r.i+1)+' · '+esc(r.name)+'</button>',r.h,worlds[r.world],...s.map(l=>l.points[n].value===null?'—':fmt(l.points[n].value))
 ]))}`);$('modal').className='wide trendTable'
}
function saveTrends(){
 const fields=tc.kinds.flatMap(k=>seriesOf(trendData,k).map(s=>({...s,kind:k})));
 const asCell=v=>'"'+String(v).replaceAll('"','""')+'"';
 const records=[['Jalon','Heure prévue','Surface','Nom','Validation','Profil',...fields.map(s=>seriesKinds[s.kind]+' · '+s.name+' ('+s.unit+') · '+(tc.mode==='peak'&&s.kind!=='measured'?'pic':'jalon'))],
 ...trendData.shown.map((r,n)=>[r.i+1,r.h,worlds[r.world],r.name,r.valid?'Validé':'À faire',isLegend(r.i)?'Légendaire':'Standard',...fields.map(s=>s.points[n].value===null?'':String(+s.points[n].value.toPrecision(12)).replace('.',','))])];
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff',records.map(row=>row.map(asCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 a.download='Atlas-Graphiques-'+(trendData.shown.at(-1).i+1)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
