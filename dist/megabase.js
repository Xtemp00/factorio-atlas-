// Calculateur de mégabase : qualité, modules, diffuseurs et recherches de productivité (Space Age 2.1.28).
const megaStore='atlas-114-megabase',megaQualities=['normal','uncommon','rare','epic','legendary'];
const qualityNames=['Normale','Inhabituelle','Rare','Épique','Légendaire'];
const qualityLevel=[0,1,2,3,5],labDrain=[1,.99,.98,.97,.95];
// Rendement décroissant de 1 à 12 diffuseurs sur une même machine.
const beaconProfile=[1,.7071,.5773,.5,.4472,.4082,.3779,.3535,.3333,.3162,.3015,.2886];
const crushing=['metallic','carbonic','oxide'].map(k=>k+'-asteroid-crushing');
const megaResearch={
 mining:['Extraction',[]],scrap:['Tri des débris',['scrap-recycling']],asteroid:['Broyage d’astéroïdes',crushing],
 steel:['Acier',['steel-plate','casting-steel']],plastic:['Plastique',['plastic-bar']],lds:['Structures légères',['low-density-structure','casting-low-density-structure']],
 blue:['Circuits bleus',['processing-unit']],fuel:['Carburant de fusée',['rocket-fuel']],part:['Pièces de fusée',['rocket-part']],labs:['Recherche',[]]
};
const noResearch=()=>Object.fromEntries(Object.keys(megaResearch).map(k=>[k,0]));
const megaDefault=()=>({rate:1000,machines:4,modules:4,beacons:0,beaconQuality:4,advanced:true,levels:noResearch()});
const megaPresets={
 standard:['Sans module',{machines:0,modules:-1,beacons:0,beaconQuality:0,advanced:false}],
 legendary:['Légendaire',{machines:4,modules:4,beacons:0,beaconQuality:4,advanced:true}],
 beacons:['Légendaire + 8 diffuseurs',{machines:4,modules:4,beacons:8,beaconQuality:4,advanced:true}]
};
const whole=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const validMega=c=>!!c&&typeof c.rate==='number'&&c.rate>=1&&c.rate<=100000&&whole(c.machines,0,4)&&whole(c.modules,-1,4)&&
 whole(c.beacons,0,12)&&whole(c.beaconQuality,0,4)&&typeof c.advanced==='boolean'&&!!c.levels&&Object.keys(megaResearch).every(k=>whole(c.levels[k],0,300));
let megaPlan=megaDefault(),megaOpen=-1;
try{const c={...megaDefault(),...JSON.parse(localStorage.getItem(megaStore))};if(validMega(c))megaPlan=c}catch{}

// Filière spécialisée : métal fondu, et machines à bonus natif ou à huit modules quand la recette le permet.
const casting=['iron-ore-melting','copper-ore-melting','casting-iron','casting-copper','casting-steel','casting-iron-gear-wheel','casting-iron-stick','casting-copper-cable','casting-pipe','casting-low-density-structure','concrete-from-molten-iron'];
function bestMachine(key,m){
 const made=db[key][4];
 for(const k of ['electromagnetic-plant','foundry'])if(made.includes(k))return k;
 return made.includes('cryogenic-plant')&&!db[key][7].includes('productivity')?'cryogenic-plant':m;
}
function megaMachine(m,key,cfg){
 const a=mach[m],power=q=>1+.3*qualityLevel[q];
 const p=cfg.modules>=0&&!db[key][7].includes('productivity')?a.modules||0:0;
 const n=cfg.beacons,link=n?n*beaconProfile[n-1]*(1.5+.2*qualityLevel[cfg.beaconQuality])*2:0;
 const speed=(a.qualityRecord?.[megaQualities[cfg.machines]]?.speed||a.speed)*Math.max(.2,1-.15*p+link*.5*power(cfg.beaconQuality));
 const level=Object.entries(megaResearch).find(([,r])=>r[1].includes(key))?.[0];
 // Le jeu plafonne la productivité d'une recette à +300 %.
 const prod=Math.min(3,(a.baseEffect?.productivity||0)+(p?p*.1*power(cfg.modules):0)+(level?.1*cfg.levels[level]:0));
 return {p,speed,prod,use:1+.8*p+.7*link};
}
// Minimise les ressources brutes sous contrainte de production, par le dual et la règle de Bland.
function leastRaw(A,b,cost){
 const rows=cost.length,n=b.length,wide=n+rows,T=[];
 for(let j=0;j<rows;j++)T.push([...A.map(r=>r[j]),...cost.map((_,k)=>Number(k===j)),cost[j]]);
 const z=[...b.map(x=>-x),...cost.map(()=>0),0],basis=cost.map((_,j)=>n+j);
 for(let step=0;step<5000;step++){
  const enter=z.findIndex((v,j)=>j<wide&&v<-1e-10);
  if(enter<0)return z.slice(n,wide);
  let out=-1,best=Infinity;
  for(let r=0;r<rows;r++)if(T[r][enter]>1e-10){
   const q=T[r][wide]/T[r][enter];
   if(q<best-1e-12||(q<=best+1e-12&&basis[r]<basis[out])){best=q;out=r}
  }
  if(out<0)return null;
  const pivot=T[out][enter];T[out]=T[out].map(v=>v/pivot);
  for(const row of [...T.filter((_,r)=>r!==out),z]){
   const f=row[enter];if(f)for(let j=0;j<=wide;j++)row[j]-=f*T[out][j];
  }
  basis[out]=enter;
 }
 return null;
}
function megaStage(j,cfg,crack=true){
 const s=core[51+j],k=cfg.rate/levels[0],drills=s[6].filter(r=>r[1].endsWith('mining-drill'));
 const list=s[6].filter(r=>!drills.includes(r)).map(r=>[r[0],cfg.advanced?bestMachine(r[0],r[1]):r[1]]);
 if(crack&&list.some(r=>r[0]==='advanced-oil-processing')&&!list.some(r=>r[0]==='heavy-oil-cracking'))list.push(['heavy-oil-cracking','chemical-plant']);
 const raw=new Set(Object.keys(s[7]));
 if(cfg.advanced&&(raw.has('iron-ore')||raw.has('copper-ore'))){
  const used=new Set(list.flatMap(([key])=>[...Object.keys(db[key][2]),...Object.keys(db[key][3])]));
  for(const key of casting)if(key.endsWith('-melting')||Object.keys(db[key][3]).some(k=>used.has(k)))list.push([key,'foundry']);
  raw.add('calcite');
 }
 const recipes=list.map(([key,m])=>{
  const e=megaMachine(m,key,cfg),[,t,inputs,outputs,,,skip]=db[key],net={};
  const add=(id,x)=>net[id]=(net[id]||0)+x;
  for(const [id,x] of Object.entries(outputs))add(id,x+(x-(skip[id]||0))*e.prod);
  for(const [id,x] of Object.entries(inputs))add(id,-x);
  if(m==='biochamber')add('nutrients',-.25*e.use*t/e.speed);
  return {key,m,t,net,...e};
 });
 const items=[...new Set(recipes.flatMap(r=>Object.keys(r.net)))].filter(id=>!raw.has(id));
 const goal=id=>(s[3][id]||0)*k;
 // Un fluide compte dix fois moins qu'un objet. Le temps machine départage les solutions équivalentes.
 const cost=recipes.map(r=>total([...raw].map(id=>Math.max(0,-(r.net[id]||0))*(liquids.has(id)?.1:1)))+1e-4*r.t);
 const cycles=leastRaw(items.map(id=>recipes.map(r=>r.net[id]||0)),items.map(goal),cost);
 if(!cycles)return null;
 const need={},rows=[];
 recipes.forEach((r,i)=>{
  const c=cycles[i];if(c<1e-9)return;
  const x=c*r.t/r.speed,count=up(x),a=mach[r.m];
  for(const id of raw)if(r.net[id])need[id]=(need[id]||0)-r.net[id]*c;
  rows.push({key:r.key,m:r.m,x,count,p:r.p*count,prod:r.prod,speed:r.speed,power:count*((a.drain||0)+(a.usage||0)*r.use)/1000});
 });
 for(const [key,m,x,flows] of drills){
  const id=Object.keys(flows).find(f=>flows[f]>0),n=need[id]||0;if(!n)continue;
  const prod=.1*cfg.levels.mining,y=n/(flows[id]/x)/(1+prod),count=up(y);
  rows.push({key,m,x:y,count,p:0,prod,speed:mach[m].speed,power:count*mach[m].usage/1000});
 }
 const surplus=Object.fromEntries(items.map(id=>[id,total(recipes.map((r,i)=>(r.net[id]||0)*cycles[i]))-goal(id)]).filter(([,n])=>n>1e-7));
 return {i:51+j,name:s[2].split(' • ')[0],rows,need,surplus,count:total(rows.map(r=>r.count)),modules:total(rows.map(r=>r.p)),power:total(rows.map(r=>r.power))};
}
// Biolaboratoires remplis de P3 de la même qualité que les ateliers.
const realResearch=cfg=>cfg.rate/(.5*labDrain[cfg.machines])*(1+(cfg.modules>=0?.4*(1+.3*qualityLevel[cfg.modules]):0)+.1*cfg.levels.labs);

function megaResult(){
 const stages=core.slice(51,60).map((_,j)=>megaStage(j,megaPlan));
 if(stages.some(s=>!s))return '<p class="content">Cette combinaison ne peut pas être équilibrée. Change un réglage.</p>';
 return `<div class="stats">${metric('Recherche réelle /min',fmt(Math.round(realResearch(megaPlan))))}${metric('Machines',fmt(total(stages.map(s=>s.count))))}${metric('Modules P3',fmt(total(stages.map(s=>s.modules))))}${metric('Puissance hors diffuseurs',fmt(Math.round(total(stages.map(s=>s.power))))+' MW')}</div>
 <div class="megaList">${stages.map((s,j)=>`<details ${megaOpen===j?'open':''} ontoggle="if(this.open)megaOpen=${j}"><summary><strong>${s.name}</strong><span>${fmt(s.count)} machine${s.count>1?'s':''} · ${fmt(Math.round(s.power*10)/10)} MW</span>${ico('down',18)}</summary>
  <div class="megaBody"><p><b>Arrivages</b> ${Object.entries(s.need).sort((a,b)=>b[1]-a[1]).map(([k,n])=>names(k)+' '+rate(k,n)).join(' · ')}</p>
  ${Object.keys(s.surplus).length?`<p><b>À évacuer</b> ${Object.entries(s.surplus).sort((a,b)=>b[1]-a[1]).map(([k,n])=>names(k)+' '+rate(k,n)).join(' · ')}</p>`:''}
  ${table(['Recette','Machine','Nombre','Productivité','Vitesse'],s.rows.sort((a,b)=>b.count-a.count).map(r=>[names(r.key),names(r.m),fmt(r.count),'+'+fmt(100*r.prod)+' %',fmt(r.speed)]))}</div></details>`).join('')}</div>
 <p class="content fine">${megaPlan.advanced?'La filière spécialisée fond le minerai de Nauvis avec de la calcite et utilise fonderies, usines électromagnétiques et cryogéniques. ':''}Les foreuses restent sans module ni diffuseur. Chaque atelier est calculé séparément, avec les ressources brutes les plus basses possibles. La ligne « ${stages[8].name} » vaut pour une planète exportatrice de fioles. Les composants importés d’une autre planète apparaissent dans les arrivages, sans leur fabrication. La recherche réelle suppose des biolaboratoires remplis de P3 et des fioles fraîches. Un diffuseur sert plusieurs machines, donc sa consommation dépend de ton implantation.</p>`;
}
function saveMega(){try{localStorage.setItem(megaStore,JSON.stringify(megaPlan))}catch{}}
function setMega(field,value){
 const next={...megaPlan,levels:{...megaPlan.levels}},v=field==='advanced'?value==='1':num(value);
 if(field in megaResearch)next.levels[field]=v;else next[field]=v;
 if(!validMega(next)){$('megaResult').innerHTML='<p class="content">Vérifie la valeur saisie. La cadence va de 1 à 100 000 et les niveaux de 0 à 300.</p>';return}
 megaPlan=next;saveMega();$('megaResult').innerHTML=megaResult();
}
function megaPreset(k){megaPlan={...megaPlan,...megaPresets[k][1]};saveMega();render()}
function megaCard(){
 const c=megaPlan,pickQ=(field,label,none='')=>`<label>${label}<select onchange="setMega('${field}',this.value)">${none?`<option value="-1" ${c[field]<0?'selected':''}>${none}</option>`:''}${qualityNames.map((n,q)=>`<option value="${q}" ${c[field]===q?'selected':''}>${n}</option>`).join('')}</select></label>`;
 const number=(field,label,v,max)=>`<label>${label}<input type="number" inputmode="numeric" min="0" max="${max}" value="${v}" oninput="setMega('${field}',this.value)"></label>`;
 return `<section class="card megaCalc" id="megaCalc"><div class="cap">${ico('calc')}<h2>Calculateur de mégabase</h2></div>
 <div class="content"><div class="inline">${Object.entries(megaPresets).map(([k,[label]])=>`<button class="block" onclick="megaPreset('${k}')">${label}</button>`).join('')}</div>
 <div class="fields">${number('rate','Fioles/min par couleur',c.rate,100000)}<label>Filière<select onchange="setMega('advanced',this.value)"><option value="0" ${c.advanced?'':'selected'}>Classique</option><option value="1" ${c.advanced?'selected':''}>Fonderies et usines spécialisées</option></select></label>${pickQ('machines','Qualité des machines')}${pickQ('modules','Modules P3','Aucun')}${number('beacons','Diffuseurs par machine',c.beacons,12)}${pickQ('beaconQuality','Qualité diffuseurs + V3')}</div>
 <details class="megaLevels"><summary>Tes recherches de productivité</summary><p>Entre les niveaux atteints en jeu. Chacun ajoute 10 %, avec un plafond de 300 % par recette.</p><div class="fields">${Object.entries(megaResearch).map(([k,[label]])=>number(k,label,c.levels[k],300)).join('')}</div></details></div>
 <div id="megaResult">${megaResult()}</div></section>`;
}
