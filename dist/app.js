const paths={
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
const pic=k=>'<img alt="" class="item" src="i/'+({power:'steam-engine','yumako-seed':'yumako','jellynut-seed':'jellynut'}[k]||k)+'.png">';
const worldPic=w=>w==='Orbite'?pic('space-platform-hub'):'<img class="planet" alt="" src="i/'+w+'.webp">';
const pad=n=>String(n).padStart(2,'0'), fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:n>0&&n<1?4:2});
const $=id=>document.getElementById(id);
const db='atlas-sa-2.0-v1',blank=()=>({version:1,id:0,done:{},scale:1,sec:false,auto:true});
const valid=v=>v?.version===1&&Number.isInteger(v.id)&&stages[v.id]&&[.5,1,1.5,2,3].includes(v.scale)&&typeof v.sec==='boolean'&&typeof v.auto==='boolean'&&v.done&&Object.entries(v.done).every(([k,b])=>/^[0-9]+-[0-9]+$/.test(k)&&typeof b==='boolean'&&stages[k.split('-')[0]]?.tasks[k.split('-')[1]]);
let state=blank(),local=true;
try{let v=JSON.parse(localStorage.getItem(db));if(valid(v))state=v}catch{local=false}
let tab=0,expanded=new Set([stages[state.id].group]),noticeTimer,undo;
const current=()=>stages[state.id],done=(s,i)=>!!state.done[s.id+'-'+i],count=s=>s.tasks.filter((_,i)=>done(s,i)).length,finished=s=>count(s)===s.tasks.length;
function persist(){try{localStorage.setItem(db,JSON.stringify(state));local=true}catch{local=false}}
function notify(msg,link=''){clearTimeout(noticeTimer);$('toast').innerHTML=msg+link;$('toast').className='visible';noticeTimer=setTimeout(()=>$('toast').className='',5200)}
function drawer(on){document.body.classList.toggle('drawer',on)}
function choose(i,t=tab){
 if(!stages[i])return;
 if(current().group!==stages[i].group)expanded.clear();
 state.id=i;expanded.add(current().group);tab=t;drawer(false);persist();render();window.scrollTo(0,0);
}
function tick(i){
 const s=current(),key=s.id+'-'+i;
 state.done[key]=!state.done[key];persist();
 if(finished(s)){
  undo={id:s.id,key};
  const next=stages.slice(s.id+1).find(x=>!finished(x))||stages.find(x=>!finished(x));
  if(next&&state.auto){choose(next.id,0);notify('Étape '+pad(s.id+1)+' validée','<button onclick="revert()">Annuler</button>');return}
  if(!next){popup('Parcours terminé','<p>Tu as validé tous les objectifs, jusqu’au prométhium. Pense à exporter ta progression pour conserver cette partie.</p><button class="primary" onclick="download()">Exporter la sauvegarde</button>')}
 }
 render();document.querySelectorAll('.task')[i]?.focus({preventScroll:true});
}
function revert(){if(undo){state.done[undo.key]=false;choose(undo.id,0);$('toast').className=''}}
function fold(i){let g=groups[i];if(expanded.has(g))expanded.delete(g);else expanded.add(g);side()}
function side(){
 let total=stages.filter(finished).length,percent=Math.round(100*total/stages.length);
 $('side').innerHTML=`<div class="summary"><div class="row"><strong>Progression globale</strong><b>${percent} %</b><button class="mobile icon" onclick="drawer(false)" aria-label="Fermer">${ico('close')}</button></div>
 <div class="progress"><div style="width:${percent}%"></div></div><div class="muted">${total} / ${stages.length} étapes validées</div></div>
 <div class="journey">${groups.map((g,i)=>`<section class="world ${g===current().group?'here':''}">
 <button class="worldname" aria-expanded="${expanded.has(g)}" onclick="fold(${i})">${worldPic(g.world)}<strong>${g.title}</strong><span>${g.ids.filter(n=>finished(stages[n])).length}/${g.ids.length}</span>${ico(expanded.has(g)?'down':'right',16)}</button>
 ${expanded.has(g)?'<div class="steps">'+g.ids.map(n=>`<button onclick="choose(${n})" class="step ${n===state.id?'active':''} ${finished(stages[n])?'complete':''}" ${n===state.id?'aria-current="step"':''}><i>${finished(stages[n])?ico('check',11):''}</i><span>${pad(n+1)}</span>${stages[n].title}</button>`).join('')+'</div>':''}</section>`).join('')}</div>
 <button class="guide" onclick="about()">${ico('book',19)} Guide &amp; sources</button>`;
}
function nav(){
 $('head').innerHTML=`<button class="icon mobile" onclick="drawer(true)" aria-label="Parcours des planètes">${ico('menu',24)}</button>
 <button class="brand" onclick="choose(state.id,0)"><img src="logo.svg" alt="">FACTORIO<span>ATLAS</span></button>
 <nav>${['Parcours','Production','Plans de base'].map((l,i)=>`<button class="${tab===i?'selected':''}" onclick="choose(state.id,${i})">${ico(['route','graph','plan'][i])}${l}</button>`).join('')}</nav>
 <div class="access"><button class="save" onclick="settings()" title="Sauvegarde de la partie">${ico(local?'save':'info',18)}<span>${local?'Sauvegardé':'Stockage indisponible'}</span></button><button class="icon" aria-label="Paramètres" onclick="settings()">${ico('gear',22)}</button></div>`;
}
function arrows(){return `<div class="arrows"><button aria-label="Étape précédente" onclick="choose(state.id-1)" ${state.id?'':'disabled'}>${ico('left')}</button><button aria-label="Étape suivante" onclick="choose(state.id+1)" ${state.id===stages.length-1?'disabled':''}>${ico('right')}</button></div>`}
const rate=(k,n)=>fmt(n/(state.sec&&k!=='power'?60:1))+' <small>'+units(k,state.sec)+'</small>';
function toggleUnit(){state.sec=!state.sec;persist();render()}
const unitSelect=()=>`<button class="unit" title="Changer d’unité" onclick="toggleUnit()">${state.sec?'Par seconde':'Par minute'}${ico('down',15)}</button>`;
const palette=['#a3b8cd','#f49355','#7c8b9b','#d4c195','#6cb9ab','#ce8496','#bea2d9'];
function bars(entries){
 const max=k=>Math.max(...entries.filter(([a])=>units(a,state.sec)===units(k,state.sec)).map(e=>e[1]));
 return entries.map(([k,n],i)=>`<div class="bar">${pic(k)}<div><div class="row"><span>${names(k)}</span><b>${rate(k,n)}</b></div><div class="track"><div style="width:${100*n/max(k)}%;background:${palette[i%7]}"></div></div></div></div>`).join('');
}
function hero(s){return `<section class="hero" style="--image:url('${s.world}.webp')">
 <div class="eyebrow"><span>${finished(s)?ico('check',16):''} Étape ${pad(s.id+1)}</span><em></em>${worldPic(s.world)}${s.group.title}</div>
 <h1>${s.title}</h1><p>${s.desc}</p>
 <button class="primary" onclick="choose(state.id,2)">${ico('plan',19)}Voir le plan de base</button>${arrows()}</section>`}
function subtitle(s){return `<div class="sub"><div><div class="eyebrow">${worldPic(s.world)}${s.group.title}<em></em>Étape ${pad(s.id+1)}</div><h1>${s.title}</h1></div>${arrows()}</div>`}
function taskText(desc,m){return desc.replace(/\{([^}]+)\}/g,(_,k)=>'<b>'+m.rows.find(r=>r.key===k).count+'</b>').replace(/(\d+)<\/b> ([^ ]+?)\(s\)/g,(_,n,w)=>n+'</b> '+w+(n==1?'':'s'))}
function journey(s,m){
 const data=Object.fromEntries(Object.entries(s.goals).map(([k,v])=>[k,v*state.scale]));
 const chosen=s.chart||[...new Set([...Object.keys(data),...Object.keys(m.outputs).reverse(),...Object.keys(m.needs)])].slice(0,4);
 const vals={...m.needs,...m.extra,...m.outputs,...data};
 return hero(s)+`<div class="dash">
 <section class="card tasks"><div class="cap">${ico('list',23)}<h2>Objectifs</h2><span class="pill">${count(s)} / ${s.tasks.length}</span></div>
 ${s.tasks.map(([k,t,d],i)=>`<button class="task ${done(s,i)?'checked':''}" role="checkbox" aria-checked="${done(s,i)}" onclick="tick(${i})"><span class="box">${done(s,i)?ico('check',16):''}</span>${pic(k)}<span><strong>${t}</strong><span>${taskText(d,m)}</span></span></button>`).join('')}
 ${finished(s)&&s.id<stages.length-1?'<button class="next primary" onclick="choose(state.id+1)">Étape suivante</button>':''}</section>
 <div class="stack"><section class="card chart"><div class="cap">${ico('graph',22)}<h2>Production cible</h2>${unitSelect()}</div>
 <div class="bars">${bars(chosen.map(k=>[k,vals[k]]))}</div>
 <button class="calc" onclick="choose(state.id,1)">${ico('calc',18)}Détail des calculs</button></section>
 <section class="card kit"><div class="cap">${ico('gear',22)}<h2>Machines requises</h2></div>
 ${Object.entries(m.machines).map(([k,n])=>`<div class="part">${pic(k)}${names(k)} <b>× ${n}</b></div>`).join('')}</section></div></div>`+tip(s)
}
function tip(s){return `<section class="tip">${ico('bulb',23)}<div><strong>Conseil de construction</strong><p>${s.note}</p></div></section>`}
function popup(title,body){$('modal').innerHTML='<div class="row"><h2>'+title+'</h2><button class="icon" aria-label="Fermer" onclick="$(\'modal\').close()">'+ico('close')+'</button></div>'+body;$('modal').showModal()}
function scales(){return '<div class="scales">'+[.5,1,1.5,2,3].map(n=>`<button class="${state.scale===n?'on':''}" onclick="scaleTo(${n})">× ${fmt(n)}</button>`).join('')+'</div>'}
function scaleTo(n){state.scale=n;persist();render();if($('modal').open)settings()}
function settings(){popup('Paramètres',`<h3>Cadence de la partie</h3><p>Le multiplicateur ajuste toutes les cibles et les plans. La base × 1 vise 30 fioles/min par science, sauf le prométhium.</p>${scales()}
<label><input type="checkbox" ${state.auto?'checked':''} onchange="state.auto=this.checked;persist()"> Passer automatiquement à l’étape suivante</label>
<h3>Sauvegarde</h3><p>${local?'Progression enregistrée sur ce navigateur.':'Stockage indisponible sur ce navigateur.'} Exporte un fichier pour changer d’appareil ou garder une autre partie.</p>
<div class="inline"><button class="primary" onclick="download()">Exporter</button><button class="secondary" onclick="$('file').click()">Importer</button></div>
<input hidden id="file" type="file" accept=".json" onchange="upload(this)"><p id="error"></p>
<button class="danger" onclick="resetGame()">Réinitialiser la partie</button>`)}
function resetGame(){popup('Recommencer la partie ?','<p>Cette action effacera tes validations et tes réglages sur ce navigateur.</p><div class="inline"><button class="secondary" onclick="$(\'modal\').close()">Annuler</button><button class="danger" onclick="restore(blank())">Tout effacer</button></div>')}
function restore(v){undo=null;state=v;expanded.clear();$('modal').close();choose(state.id,0);notify('Progression mise à jour')}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='atlas-factorio.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function upload(el){try{let v=JSON.parse(await el.files[0].text());if(!valid(v))throw Error();popup('Charger cette partie ?','<p>La sauvegarde de l’étape '+pad(v.id+1)+' remplacera ta progression locale.</p><button class="primary" id="load">Charger la partie</button>');$('load').onclick=()=>restore(v)}catch{$('error').textContent='Fichier de sauvegarde invalide.'}}
function about(){popup('Guide & sources',`<p>Ce parcours pour Factorio 2.1 avec Space Age propose un ordre de visite. Tu peux consulter librement les étapes. La dernière case cochée ouvre la prochaine étape incomplète. Les confins du système marquent la victoire, le prométhium est facultatif.</p>
<h3>Hypothèses de calcul</h3><p>Qualité normale, sans modules, diffuseurs ni bonus de recherche. Les objectifs sont des choix de conception. Chaque atelier est calculé séparément, à régime stable, avec les bonus natifs. Les débits supposent énergie, combustible et approvisionnement suffisants. Les bras, pompes, convoyeurs, défenses, pertes biologiques et voyages sont à vérifier en jeu.</p>
<h3>Références</h3>
<p>Recettes de Wube, version 2.1.28. Les fiches Production montrent comment chaque quantité est obtenue.</p>
${[['Recettes de base','base/prototypes/recipe.lua'],['Recettes Space Age','space-age/prototypes/recipe.lua'],['Modifications de Space Age','space-age/base-data-updates.lua'],['Technologies','space-age/prototypes/technology.lua']].map(([l,p])=>'<a target="_blank" rel="noopener" href="https://github.com/wube/factorio-data/blob/2.1.28/'+p+'">'+l+'</a>').join('')}
${[['Fours et vitesse','Stone_furnace'],['Énergie vapeur','Boiler'],['Logistique','Belt_transport_system'],['Plateformes','Space_platform'],['Planètes','Planets'],['Plans de construction','Blueprint'],['Format des blueprints','Blueprint_string_format']].map(([l,p])=>'<a target="_blank" rel="noopener" href="https://wiki.factorio.com/'+p+'">'+l+' · Wiki Factorio</a>').join('')}
<p>Atlas indépendant. Factorio et icônes du jeu © Wube Software, via le wiki officiel. Paysages illustratifs générés pour l’atlas. Polices Barlow et Barlow Condensed sous licence OFL.</p>`)}
function render(){
 const s=current(),m=model(s,state.scale);
 nav();side();$('page').innerHTML=[journey,production,plans][tab](s,m);
 document.title=s.title+' · Atlas Factorio';
 if(tab===2)bindPlan();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
$('modal').addEventListener('click',e=>{if(e.target===$('modal')&&e.offsetX<0)$('modal').close()});
function production(s,m){
 const pack=(title,vals)=>Object.keys(vals).length?`<section class="card chart"><div class="cap">${ico('graph')}<h2>${title}</h2></div><div class="bars">${bars(Object.entries(vals))}</div></section>`:'';
 let net=Object.fromEntries(Object.entries(s.goals).map(([k,n])=>[k,n*state.scale]));
 const total=m.rows.reduce((a,r)=>a+r.count,0);
 return subtitle(s)+`<section class="card toolbar"><h2>Cadence</h2>${scales()}${unitSelect()}</section>
 <div class="double"><div class="stack">${pack('Sorties visées',net)}${pack('Apports extérieurs',m.needs)}${pack('Flux réutilisés',m.reused)}${pack('Coproduits et surplus',m.extra)}</div>${pack('Flux de production bruts',m.outputs)}</div>
 <p class="fine">Barres relatives au maximum de chaque groupe d’unités. Flux bruts = sorties visées + consommation interne, hors coproduits. Les apports sont à fournir depuis le reste de la base.</p>
 ${bottlenecks(s,m)}${streams(s,m)}<section class="card details"><div class="cap">${ico('calc')}<h2>Dimensionnement</h2><span class="pill">${total} machines</span></div>
 <p class="fine">Ouvre une ligne pour voir la recette. La jauge indique le temps d’utilisation moyen des machines à la cadence choisie.</p>
 ${m.rows.map(r=>{
 let k=Object.keys(r.result).find(k=>m.outputs[k])||Object.keys(r.result)[0];
 let lines=vals=>Object.entries(vals).map(([x,n])=>'<span>'+pic(x)+fmt(n)+' × '+names(x)+'</span>').join('');
 return `<details><summary>${pic(r.machine)}<div><strong>${names(k)}</strong><small>${names(r.machine)}</small></div><div class="load">${fmt(r.load*100)} %<div class="track"><div style="width:${r.load*100}%"></div></div></div><b>× ${r.count}</b>${ico('down',18)}</summary>
 <div class="explain"><div>${r.key==='power'?'30 vapeur par seconde pour 0,9 MW':r.key==='pentapod-egg'?'Œuf de départ réinjecté à chaque cycle. Entrées nettes par cycle':r.key.startsWith('mine-')?'Extraction sur gisement':'Entrées par cycle'}</div>
 <div class="ingredients">${lines(Object.fromEntries(Object.entries(r.input).filter(([a])=>a!==k)))}</div>
 ${k!=='power'?'<div>Sorties moyennes par cycle · bonus natif '+(r.production===1?'0':50)+' %</div><div class="ingredients">'+lines(r.result)+'</div>':''}
 <p>${k==='power'?fmt(m.outputs[k])+' MW ÷ 0,9 MW × 60':fmt(m.outputs[k])+' par minute ÷ '+fmt(r.result[k])} = ${fmt(r.cycles)} cycles/min</p>
 <p>${fmt(r.cycles)} cycles/min × ${fmt(r.t)} s ÷ (60 × vitesse ${fmt(r.v)}) = ${fmt(r.count*r.load)} machine(s), arrondi supérieur à <b>${r.count}</b>.</p>
 <a href="https://wiki.factorio.com/${r.machine[0].toUpperCase()+r.machine.slice(1).replaceAll('-','_')}" target="_blank" rel="noopener">Fiche de la machine sur le wiki</a></div></details>`
 }).join('')}</section>${tip(s)}
 <button class="secondary" onclick="about()">${ico('book')} Méthode et sources</button>`
}
render();
