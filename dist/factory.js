const liquids=new Set('water steam crude-oil petroleum-gas heavy-oil light-oil lubricant sulfuric-acid thruster-fuel thruster-oxidizer molten-iron molten-copper lava electrolyte holmium-solution ammonia ammoniacal-solution lithium-brine fluorine fluoroketone-hot fluoroketone-cold'.split(' '));
const palette=['#a3b8cd','#f49355','#7c8b9b','#d4c195','#6cb9ab','#ce8496','#bea2d9'];
const unit=k=>(liquids.has(k)?'u':'')+(state.sec?'/s':'/min');
const rate=(k,x)=>fmt(state.sec?x:60*x)+' <small>'+unit(k)+'</small>';
const unitSelect=()=>`<button class="unit" title="Changer d’unité" onclick="toggleUnit()">${state.sec?'Par seconde':'Par minute'}${ico('down',15)}</button>`;
const fromFlows=(flows,dir)=>Object.fromEntries(Object.entries(flows).filter(([k,n])=>n*dir>1e-10).map(([k,n])=>[k,n*dir]));
const speedOf=(m,l,p)=>((l?mach[m].qualityRecord?.legendary?.speed:0)||mach[m].speed)*(1-.15*p);
const prodOf=(m,p)=>(mach[m].baseEffect?.productivity||0)+.25*p;
function inspect(i=state.i,l=isLegend(i)){
 const s=getStage(i,l),inventory={},needs={},supplies={},external={...s[7]};
 let power=0,modules=0,drain=0;
 const rows=s[6].map(([key,m,x,f,p])=>{
  const count=up(x),v=speedOf(m,l,p),prod=prodOf(m,p),rec=db[key],cycles=x*v/rec[1];
  const idle=count*(mach[m].drain||0)/1000;
  const draw=idle+count*(mach[m].usage||0)*(1+.8*p)/1000;
  drain+=idle;
  power+=draw;modules+=p*count;inventory[m]=(inventory[m]||0)+count;
  for(let [k,n] of Object.entries(f)){
   const a=n>0?supplies:needs;a[k]=(a[k]||0)+Math.abs(n);
   if(m.endsWith('mining-drill'))delete external[k];
  }
  return {key,m,count,v,prod,cycles,draw,idle,x,p,f,rec,input:fromFlows(f,-1),output:fromFlows(f,1)};
 });
 return {s,rows,modules,power,drain,inventory,needs,supplies,external,total:total(Object.values(inventory))};
}
function bars(values){
 const entries=Object.entries(values);
 return entries.map(([k,n],i)=>{
  const max=Math.max(...entries.filter(([a])=>unit(a)===unit(k)).map(e=>e[1]));
  return `<div class="bar">${pic(k)}<div><div class="row"><span>${names(k)}</span><b>${rate(k,n)}</b></div><div class="track"><div style="width:${100*n/max}%;background:${palette[i%7]}"></div></div></div></div>`
 }).join('');
}
function panel(title,vals,button='',icon='graph'){
 return Object.keys(vals).length?`<section class="card chart"><div class="cap">${ico(icon,22)}<h2>${title}</h2>${button}</div><div class="bars">${bars(vals)}</div></section>`:'';
}
function inventory(m){
 return `<section class="card kit"><div class="cap">${ico('gear',22)}<h2>Machines du test</h2><span class="pill">${fmt(m.total)}</span></div>
 ${Object.entries(m.inventory).map(([k,n])=>`<button class="part" onclick="openRack(${m.rows.findIndex(r=>r.m===k)},true)">${pic(k)}${names(k)} <b>× ${fmt(n)}</b></button>`).join('')}
 ${m.modules?'<div class="part">'+pic('productivity-module')+'Productivité 3 légendaire <b>× '+fmt(m.modules)+'</b></div>':''}
 <div class="power"><div class="row">Pleine charge <b>${fmt(m.power)} MW</b></div>${m.drain?`<div class="row">Dont consommation permanente <b>${fmt(m.drain*1000)} kW</b></div>`:''}<div class="row">Avec 15 % de marge <b>${fmt(1.15*m.power)} MW</b></div><small>Ateliers listés, veille comprise, hors auxiliaires, chauffage et lancement.</small>${m.inventory['rocket-silo']?'<small>Le silo passe à environ 4 MW pendant la phase active du lancement. Évite de synchroniser les pointes.</small>':''}</div></section>`;
}
const table=(heads,rows)=>'<div class="scroller"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const pretty=(data,factor=1)=>Object.entries(data).map(([k,v])=>'<span>'+pic(k)+names(k)+' <b>× '+fmt(v*factor)+'</b></span>').join('')||'Aucune';
function flowList(data){return Object.entries(data).map(([k,n])=>'<span>'+pic(k)+names(k)+' <b>'+rate(k,n)+'</b></span>').join('')||'Gisement local'}
function workshops(m){
 return `<section class="card details"><div class="cap">${ico('calc')}<h2>Atelier par atelier</h2><span class="pill">${m.rows.length} recettes</span></div>
 <p class="fine">La jauge indique le temps de fonctionnement moyen. Ouvre une ligne pour voir les calculs, les entrées et les sorties nettes.</p>
 ${m.rows.map((r,j)=>`<details><summary>${pic(r.m)}<div><strong>${names(r.key)}</strong><small>${names(r.m)}${r.p?' · '+r.p+' P3':''}</small></div><div class="load">${fmt(r.x/r.count*100)} %<div class="track"><div style="width:${r.x/r.count*100}%"></div></div></div><b>× ${fmt(r.count)}</b>${ico('down',18)}</summary>
 <div class="explain"><div class="flow"><div>Entrées${flowList(r.input)}</div><div class="station">${pic(r.m)}<b>${fmt(r.count)} × ${names(r.m)}</b></div><div>Sorties${flowList(r.output)}</div></div>
 ${workshopStudies(r)}
 <p>Vitesse ${fmt(r.v)} · Productivité +${fmt(100*r.prod)} % · Pleine charge ${fmt(r.draw)} MW</p>
 <p>${fmt(r.cycles)} cycles/s × ${fmt(r.rec[1])} s ÷ ${fmt(r.v)} = ${fmt(r.x)} machine(s) en charge. Pose ${fmt(r.count)} unité(s).</p>
 ${r.m==='rocket-silo'?'<p>La cadence d’assemblage doit aussi laisser le temps aux fusées de partir. Mesure le cycle en jeu.</p>':''}
 <div class="inline"><button class="secondary" onclick="calculator('${r.key}',${j})">Recette et calcul</button><button class="secondary" onclick="openRack(${j},true)">Voir le bloc</button></div></div></details>`).join('')}</section>`
}
function production(i,m){
 const s=m.s;
 return subtitle(i)+studyShortcut(i)+`<section class="card toolbar"><h2>Débits et besoins</h2><button class="block" onclick="openFlows()">${ico('layers',17)} Lignes</button><button class="block" onclick="choose(state.i,5)">${ico('trend',17)} Graphiques</button>${profile()}${unitSelect()}</section>
 <div class="double"><div class="stack">${panel('Objectifs nets',s[3])}${inventory(m)}</div><div class="stack">${panel('Extraction et arrivages',s[7])}${panel('Surplus à évacuer',s[8])}</div></div>
 <p class="fine">${state.crack?"Craquage du surplus activé. ":""}Barres proportionnelles au maximum de chaque graphique, séparément pour les objets et les fluides. Les extractions figurent déjà dans les arrivages. Les foreuses listées les couvrent.</p>
 <section class="card"><div class="cap">${ico('layers')}<h2>Approvisionnement sur ${s[5]} min</h2></div>
 ${table(['Ressource','Origine','/s','/min','Lot du test','Débit +15 % /s'],Object.entries(s[7]).map(([k,n])=>[pic(k)+' '+names(k),k in m.external?'À fournir':'Mine',fmt(n),fmt(60*n),fmt(n*60*s[5]),fmt(n*1.15)]))}</section>
 ${oilPanel(i)}${workshops(m)}
 <div class="double">${panel('Consommation interne',m.needs)}${panel('Production des ateliers',m.supplies)}</div>
 <p class="fine">Flux cumulés entre ateliers, nets des retours d’une même recette. Ces quantités incluent les transformations intermédiaires. Ne les ajoute pas aux arrivages.</p>
 <div class="inline"><button class="secondary" onclick="calculator()">${ico('calc')} Calculateur des ${Object.keys(db).length} recettes</button><button class="secondary" onclick="audit()">Méthode et contrôles</button></div>`
}
function calculator(key='',index=-1){
 popup('Calculateur · '+Object.keys(db).length+' recettes',`<label class="field">Rechercher une recette<input id="query" placeholder="Nom français, anglais ou identifiant" oninput="findRecipe()"></label><select aria-label="Recette" id="recipe" onchange="initRecipe()"></select><div id="recipeBody"></div>`);
 $('modal').className='wide';findRecipe(key,index)
}
function findRecipe(key='',index=-1){
 const q=$('query').value.toLowerCase(),ks=Object.keys(db).filter(k=>(k+' '+names(k)+' '+db[k][0]).toLowerCase().includes(q));
 $('recipe').innerHTML=ks.map(k=>'<option value="'+esc(k)+'">'+esc(names(k))+' · '+esc(k)+'</option>').join('');
 if(key&&ks.includes(key))$('recipe').value=key;
 initRecipe(index);
}
function initRecipe(index=-1){
 const k=$('recipe').value,r=db[k];
 if(!r){$('recipeBody').innerHTML='<p>Aucun résultat</p>';return}
 const row=inspect().rows[index],s=getStage();
 $('recipeBody').innerHTML=`<p>${esc(names(k))} · ${fmt(r[1])} s par cycle · ${r[5].join(', ')||'Surface à vérifier en jeu'}</p>
 <div>Ingrédients</div><div class="ingredients">${pretty(r[2])}</div><div>Produits par cycle de base</div><div class="ingredients">${pretty(r[3])}</div>
 <div class="fields"><label>Machine<select id="machine" onchange="resetRecipe()">${r[4].map(m=>'<option value="'+m+'">'+names(m)+'</option>').join('')||'<option value="">Flux théorique</option>'}</select></label>
 <label>Produit<select id="out" onchange="solve()">${Object.keys(r[3]).map(o=>'<option value="'+o+'">'+names(o)+'</option>').join('')}</select></label>
 ${['Objectif net /s','Vitesse finale','Productivité totale (%)','Durée (min)'].map((l,i)=>'<label>'+l+'<input type="number" step="any" min="0" id="c'+i+'" value="'+(i===3?s[5]:1)+'" oninput="solve()"></label>').join('')}</div>
 <div id="answer"></div><p class="fine">Entre la vitesse finale du jeu et la productivité totale, bonus natif inclus. Le calcul déduit le retour du produit choisi. Les flux sont bruts, hors combustible. Pour les puits, vérifie le rendement local.</p>`;
 if(row){$('machine').value=row.m;const target=Object.keys(r[3]).find(t=>row.output[t]&&t in s[3])||Object.keys(r[3]).find(t=>row.output[t]);if(target){$('out').value=target;$('c0').value=row.output[target]}}
 resetRecipe(row)
}
function resetRecipe(row){
 const a=mach[$('machine').value];$('c1').value=row?.v??a?.speed??1;$('c2').value=(row?.prod??a?.baseEffect?.productivity??0)*100;solve();
}
function solve(){
 const r=db[$('recipe').value],a=mach[$('machine').value],k=$('out').value,[t,v,p,d]=[0,1,2,3].map(i=>num($('c'+i).value));
 const yieldPer=Object.fromEntries(Object.entries(r[3]).map(([id,y])=>[id,y+(y-(r[6][id]||0))*p/100]));
 const net=yieldPer[k]-(r[2][k]||0),n=t/net,count=n*r[1]/v;
 if(!([t,v,d,p].every(Number.isFinite)&&t>0&&v>0&&d>0&&p>=0&&net>0&&Number.isFinite(count))||((r[7].includes('productivity')||a?.disallowedEffects?.includes('productivity'))&&p>(a?.baseEffect?.productivity||0)*100+.00001)){
 $('answer').innerHTML='<p>Vérifie les valeurs, le rendement net et la productivité autorisée.</p>';return}
 $('answer').innerHTML=`<h3>${fmt(n)} cycles/s · ${a?fmt(up(count))+' machine(s)':'Flux théorique'}</h3>
 <p>${fmt(count)} en charge · ${fmt(net)} net par cycle · ${cargo[k]?fmt(cargo[k])+' par fusée':'Fret non renseigné'}</p>
 ${table(['Flux brut','Ressource','/s','Lot'],[r[2],yieldPer].flatMap((data,i)=>Object.entries(data).map(([id,x])=>[i?'Sortie':'Entrée',names(id),fmt(n*x),fmt(n*x*d*60)])))}`;
}
const oilMemo=new WeakMap();
function oilOption(s,l){
 const spare=s[8]['heavy-oil'];
 if(!spare||!s[6].some(r=>r[0]==='advanced-oil-processing'))return s;
 if(oilMemo.has(s))return oilMemo.get(s);
 const p=l?3:0,y=1+.25*p;
 // Preserve net gas and light oil while converting the unused heavy fraction.
 const dr=-0.5*y*spare/(55+30*y+12.5*y*y);
 const dh=(spare+25*y*dr)/40;
 const dl=(45*y*dr+30*y*dh)/30;
 const rows=s[6].slice(),raw={...s[7]},extra={...s[8]};
 for(const [k,m,delta] of [['advanced-oil-processing','oil-refinery',dr],['heavy-oil-cracking','chemical-plant',dh],['light-oil-cracking','chemical-plant',dl]]){
  const pos=rows.findIndex(a=>a[0]===k),[,t,inputs,outputs]=db[k],v=speedOf(m,l,p);
  const x=(rows[pos]?.[2]||0)+delta*t/v;
  const f={};for(const [id,q] of Object.entries(inputs))f[id]=-q*x*v/t;
  for(const [id,q] of Object.entries(outputs))f[id]=q*y*x*v/t;
  const row=[k,m,x,f,p];if(pos<0)rows.push(row);else rows[pos]=row;
 }
 raw.water+=50*dr+30*(dh+dl);raw['crude-oil']+=100*dr;delete extra['heavy-oil'];
 const adjusted=[...s.slice(0,6),rows,raw,extra];oilMemo.set(s,adjusted);return adjusted;
}
function oilPanel(i){
 const l=isLegend(i),s=originStage(i,l),alt=oilOption(s,l);
 if(s===alt)return '';
 const saved=s[7]['crude-oil']-alt[7]['crude-oil'];
 return `<section class="card balance"><div class="cap">${ico('route')}<h2>Éviter la saturation des raffineries</h2></div>
 <div class="content"><p>Le calcul d’origine laisse ${fmt(s[8]['heavy-oil'])} d’huile lourde/s. Sans consommateur, un réservoir vide de 25 000 unités se remplit en ${fmt(25000/s[8]['heavy-oil']/60)} min. Donne priorité au lubrifiant puis craque le surplus.</p>
 ${table(['Par seconde','Origine','Avec craquage'],['crude-oil','water'].map(k=>[names(k),fmt(s[7][k]),fmt(alt[7][k])]))}
 <p>Économie de ${fmt(saved)} de brut/s à objectifs identiques. Ce réglage actualise les ateliers, les plans calculés et les bilans de toutes les étapes concernées.</p>
 <button class="secondary" onclick="switchOil()">${state.crack?'Revenir aux recettes d’origine':'Appliquer le craquage du surplus'}</button></div></section>`
}
function switchOil(){state.crack=!state.crack;persist();render()}
