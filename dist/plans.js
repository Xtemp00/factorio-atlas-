let zoom=1,selectedBlock=0,planId=-1;
const dimensions=k=>({boiler:[3,2],crusher:[2,3],recycler:[2,4],'steam-engine':[3,5]}[k]||[size[k]||3,size[k]||3]);
function layout(s,m){
 const blocks=[];
 const create=(name,key,w,h)=>{let b={name,key,w,h,entities:[]};blocks.push(b);return b};
 const place=(b,r,x,y)=>{
  const [w,h]=dimensions(r.machine);
  b.entities.push({name:r.machine,x,y,w,h,key:r.key});
 };
 if(!s.id){
  for(let resource of ['iron-ore','copper-ore','coal','stone']){
   let drill=m.rows.find(r=>r.key==='mine-'+resource);
   let furnace=m.rows.find(r=>r.key===resource.split('-')[0]+'-plate');
   let cols=Math.min(6,drill.count);
   let b=create(resource,drill.key,3*cols+2,Math.ceil(drill.count/cols)*6+2);
   for(let j=0;j<drill.count;j++){
    const x=1+(j%cols)*3,y=2+Math.floor(j/cols)*6;
    place(b,drill,x,y+2);
    if(furnace)place(b,furnace,x,y);
    else place(b,{machine:'wooden-chest'},x,y+1);
   }
  }
 }else{
  for(const r of m.rows){
   const [w,h]=dimensions(r.machine);
   const name=Object.keys(r.result).find(k=>m.outputs[k])||Object.keys(r.result)[0];
   let cols=Math.min(Math.max(2,Math.floor(26/(w+1))),r.count);
   let b=create(name,r.key,cols*(w+1)+2,Math.ceil(r.count/cols)*(h+4)+2);
   for(let i=0;i<r.count;i++)place(b,r,1+(i%cols)*(w+1),3+Math.floor(i/cols)*(h+4));
  }
 }
 const cols=blocks.length>4?3:blocks.length>1?2:1,rows=Math.ceil(blocks.length/cols);
 let widths=Array.from({length:cols},(_,i)=>Math.max(11,...blocks.filter((_,n)=>n%cols===i).map(b=>b.w)));
 let x=1,y=1;
 for(let j=0;j<rows;j++){
  const strip=blocks.slice(j*cols,(j+1)*cols);
  const height=Math.max(...strip.map(b=>b.h));
  x=1;
  strip.forEach((b,i)=>{
   b.x=x;b.y=y;
   b.entities.forEach(e=>{e.x+=Math.floor((widths[i]-b.w)/2)+x;e.y+=Math.floor((height-b.h)/2)+y});
   b.w=widths[i];b.h=height;x+=b.w+2;
  });
  y+=height+2;
 }
 return {blocks,w:widths.reduce((a,b)=>a+b+2,0),h:y-1};
}
function drawing(s,map,mini=false){
 const u=38,W=map.w*u,H=map.h*u;
 let body=map.blocks.map((b,i)=>{
  let x=b.x*u,y=b.y*u,w=b.w*u,h=b.h*u;
  let active=!mini&&i===selectedBlock;
  let caption=names(b.name);
  let title=caption.length>21?caption.slice(0,20)+'…':caption;
  let shapes=b.entities.map(e=>{
   let X=e.x*u,Y=e.y*u,a=e.w*u,d=e.h*u,f=Math.min(a,d)*.98;
   let mine=e.name.includes('mining-drill');
   let bg='';
   if(mine){
    for(let n=0;n<28;n++)bg+='<image x="'+(X-13+(n*31%91))+'" y="'+(Y-8+(n*37%73))+'" width="25" height="25" opacity=".8" href="i/'+b.name+'.png"/>';
   }else if(s.id){
    for(let j=0;j<2;j++){
     let yy=Y+(j?d+u:-2*u);
     bg+='<rect x="'+(X-19)+'" y="'+yy+'" width="'+(a+38)+'" height="'+u+'" fill="#284156" opacity=".65"/>';
     for(let l=0;l<=e.w;l++)bg+='<path d="M'+(X+l*u-5)+' '+(yy+10)+'l8 9 -8 9" stroke="#69869b" stroke-width="4" fill="none"/>';
    }
   }
   return bg+`<rect x="${X+1}" y="${Y+1}" width="${a-2}" height="${d-2}" rx="5" stroke="#7793a9" stroke-width="2" fill="#263643" fill-opacity="${mine?.3:.85}"/><image x="${X+(a-f)/2}" y="${Y+(d-f)/2}" width="${f}" height="${f}" href="i/${e.name}.png"><title>${names(e.name)} · ${e.w} × ${e.h}</title></image>`;
  }).join('');
  return `<g ${mini?'':'role="button" tabindex="0" aria-label="'+caption+'" onclick="selectBlock('+i+')" onkeydown="if(event.key===\'Enter\')selectBlock('+i+')" style="cursor:pointer"'}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" stroke="${active?'#ff9b37':'#557288'}" stroke-width="3" fill="${active?'#ff9b370a':'#28445c2b'}"/>${shapes}<rect x="${x+8}" y="${y+8}" width="46" height="42" rx="6" fill="${active?'#ff9b37':'#3e5a71'}"/><text x="${x+31}" y="${y+39}" font-size="29" text-anchor="middle" fill="${active?'#101418':'white'}">${i+1}</text><text x="${x+66}" y="${y+39}" fill="#eef5ff" font-size="29">${title}</text></g>`
 }).join('');
 return `<svg class="map" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="font:600 24px Barlow,sans-serif"><defs><pattern id="grid${s.id}${mini?'s':''}" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" stroke="#3d596d" stroke-width="2" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid${s.id}${mini?'s':''})"/>${body}</svg>`;
}
const planFor=s=>layout(s,model(s,state.scale));
function selectBlock(i){
 selectedBlock=i;const s=current(),map=planFor(s);
 $('detailMap').innerHTML=drawing(s,map);$('legend').innerHTML=legend(map);applyZoom();
}
function legend(map){
 const b=map.blocks[selectedBlock],list={};
 b.entities.forEach(e=>sum(list,e.name,1));
 return `<div class="inline">${map.blocks.map((a,i)=>'<button class="block '+(i===selectedBlock?'on':'')+'" onclick="selectBlock('+i+')">'+(i+1)+' · '+names(a.name)+'</button>').join('')}</div>
 <div class="inline">${Object.entries(list).map(([k,n])=>'<span>'+pic(k)+n+' × '+names(k)+' ('+dimensions(k).join(' × ')+')</span>').join('')}</div>
 <button class="block copyblock" onclick="copyPlan(true)">${ico('copy',16)} Copier ce bloc</button>`;
}
function plans(s,m){
 const map=layout(s,m);
 if(planId!==s.id){zoom=1;selectedBlock=0;planId=s.id}
 const earlier=stages.filter(a=>a.world===s.world&&a.id<=s.id);
 return subtitle(s)+`<section class="card plan"><div class="cap">${ico('plan')}<h2>Implantation de l’étape</h2><span class="pill">${map.w} × ${map.h} cases</span></div>
 <div class="board"><div id="viewport"><div id="detailMap">${drawing(s,map)}</div></div>
 <div class="zoom"><button aria-label="Réduire" onclick="magnify(-.5)">${ico('minus',18)}</button><button onclick="magnify(0)" id="zLabel">100 %</button><button aria-label="Agrandir" onclick="magnify(.5)">${ico('plus',18)}</button></div></div>
 <div id="legend">${legend(map)}</div></section>
 <div class="card export"><div><h2>Blueprint d’implantation</h2><p>Une case vaut une tuile. ${s.id?'Les bandes à chevrons réservent les couloirs logistiques. Le plan place les machines, sans convoyeurs, bras, tuyaux, chauffage ni alimentation.':'Les foreuses font face aux fours ou aux coffres. Sépare les blocs et déplace-les sur les bons gisements.'} Positionnement indicatif à adapter en jeu.</p></div><button class="primary" onclick="copyPlan()">${ico('copy',18)}Copier le blueprint</button></div>
 <section class="card"><div class="cap">${ico('layers')}<h2>${s.world==='Orbite'?'Installations spatiales':'Base de '+s.world} · étape ${pad(s.id+1)}</h2></div>
 <div class="baseinfo">Vue par ateliers jusqu’à cette étape. Sélectionne un atelier pour retrouver son plan. Les sites d’extraction et les vaisseaux peuvent être séparés.</div>
 <div class="campus">${earlier.map(a=>`<button class="${a.id===s.id?'now':''}" onclick="choose(${a.id},2)">${drawing(a,planFor(a),true)}<span>${pad(a.id+1)} · ${a.title}</span></button>`).join('')}</div></section>`+tip(s);
}
function applyZoom(){let el=$('detailMap');el.style.width=zoom*100+'%';el.style.height=zoom*100+'%';$('zLabel').textContent=zoom*100+' %'}
function magnify(diff){zoom=diff?Math.max(1,Math.min(5,zoom+diff)):1;applyZoom()}
function bindPlan(){applyZoom();let el=$('viewport');el.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||zoom===1)return;
 let x=e.clientX,y=e.clientY,l=el.scrollLeft,t=el.scrollTop;
 el.onpointermove=a=>{if(!a.buttons)return;if(Math.hypot(a.clientX-x,a.clientY-y)>5){el.setPointerCapture(a.pointerId);el.scrollLeft=l+x-a.clientX;el.scrollTop=t+y-a.clientY}};
 el.onpointerup=()=>el.onpointermove=null;
}}
function blueprint(s,blocks){
 const entities=[];
 for(const b of blocks)for(const e of b.entities){
  const entity={entity_number:entities.length+1,name:e.name,position:{x:e.x+e.w/2,y:e.y+e.h/2}};
  if(e.key&&!e.key.startsWith('mine-')&&!['boiler','steam-engine','rocket-silo','recycler'].includes(e.name)&&!e.name.includes('furnace'))entity.recipe=e.key;
  entities.push(entity);
 }
 return {blueprint:{item:'blueprint',label:s.title+' · Atlas × '+fmt(state.scale),version:2*2**48+72*2**16,entities}};
}
async function encodePlan(bp){
 const data=new Blob([JSON.stringify(bp)]).stream().pipeThrough(new CompressionStream('deflate'));
 const zip=new Uint8Array(await new Response(data).arrayBuffer());
 return '0'+btoa(String.fromCharCode(...zip));
}
async function copyPlan(single=false){
 const s=current(),parts=planFor(s).blocks,bp=blueprint(s,single?[parts[selectedBlock]]:parts);
 try{
  const str=await encodePlan(bp);
  try{await navigator.clipboard.writeText(str);notify('Blueprint copié · '+bp.blueprint.entities.length+' entités')}
  catch{popup('Copier le blueprint','<p>Sélectionne et copie la chaîne pour l’importer dans Factorio.</p><textarea id="code" readonly>'+str+'</textarea>');$('code').select()}
 }catch{notify('Compression indisponible sur ce navigateur.')}
}
