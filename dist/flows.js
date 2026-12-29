function consumption(m){
 const costs={};
 for(let r of m.rows){
  const power={'stone-furnace':90,'burner-mining-drill':150,'steel-furnace':90}[r.machine];
  if(power)sum(costs,r.machine,r.t*r.cycles*power/r.v/4000);
 }
 return costs;
}
function bottlenecks(s,m){
 const costs=consumption(m);
 if(!s.id){
  const drill=costs['burner-mining-drill'],oven=costs['stone-furnace'],total=m.outputs.coal;
  return `<section class="card balance"><div class="cap">${ico('target')}<h2>Bilan du charbon</h2></div>
  <div class="content">Pour ${rate('coal',total)} extraits, il reste <b>${rate('coal',total-drill-oven)}</b> après combustion.
  <div class="fuel"><i style="width:${100*drill/total}%"></i><i style="width:${100*oven/total}%"></i></div>
  <div class="row"><span>Foreuses · 150 kW</span><b>${rate('coal',drill)}</b></div>
  <div class="row"><span>Fours · 90 kW</span><b>${rate('coal',oven)}</b></div>
  <div class="row"><span>Réserve nette</span><b>${rate('coal',total-drill-oven)}</b></div>
  <p class="fine">Temps de marche × puissance ÷ 4 000 kJ par charbon. À débit régulé, sans bras thermiques ni autres consommateurs.</p></div></section>`
 }
 let results=[];
 let needs={...m.needs};
 if(costs['steel-furnace'])sum(needs,'coal',costs['steel-furnace']);
 for(let [k,n] of Object.entries(needs)){
  const src=stages.slice(0,s.id).reverse().find(a=>a.world===s.world&&a.goals[k]);
  if(!src)continue;
  const prev=src.goals[k]*state.scale;
  results.push(`<button class="supply" onclick="choose(${src.id},1)"><span>${pic(k)}${names(k)} · étape ${pad(src.id+1)}</span><span class="row">Besoin actuel <b>${rate(k,n)}</b></span><span class="row">Cible précédente <b>${rate(k,prev)}</b></span><span class="track"><span style="width:${Math.min(100,prev/n*100)}%"></span></span><span class="fine">${prev+1e-8<n?'À ajouter au minimum · '+rate(k,n-prev):'Cible suffisante si dédiée à cet atelier'}</span></button>`);
 }
 const extra=costs['steel-furnace']?'<p class="fine">Prévois en plus '+rate('coal',costs['steel-furnace'])+' de charbon pour les fours en acier (90 kW en fonctionnement). Ce combustible est inclus dans la comparaison.</p>':'';
 return results.length||extra?`<section class="card balance"><div class="cap">${ico('target')}<h2>Capacité en amont</h2></div>
 <div class="content"><p class="fine">Comparaison avec la dernière cible locale de chaque ressource, avant les autres prélèvements. Clique pour revoir la ligne concernée.</p>${extra}<div class="supplies">${results.join('')}</div></div></section>`:'';
}
function streams(s,m){
 const cards=m.rows.map(r=>{
  let inp=Object.entries(r.input).filter(([a])=>a!==r.key);
  let title=Object.keys(r.result).find(k=>m.outputs[k])||Object.keys(r.result)[0];
  const stream=([k,n])=>'<span>'+pic(k)+names(k)+'<b>'+rate(k,n*r.cycles)+'</b></span>';
  return `<div class="flow"><div>${inp.map(stream).join('')||'<span>'+pic(title)+'Gisement</span>'}</div>
 <div class="station">${pic(r.machine)}<b>${r.count} × ${names(r.machine)}</b></div>
 <div>${Object.entries(r.result).map(stream).join('')}</div></div>`;
 }).join('');
 return `<details class="card flows"><summary>${ico('route')}<h2>Flux par machine</h2>${ico('down')}</summary>
 <p class="fine">De gauche à droite, entrées, atelier complet et sorties moyennes. Débits cumulés pour toutes les machines d’une même recette. Les catalyseurs réinjectés sont déduits.</p>${cards}</details>`;
}
