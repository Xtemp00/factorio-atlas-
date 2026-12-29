const labels={
'iron-plate':'Plaques de fer','copper-plate':'Plaques de cuivre','iron-ore':'Minerai de fer','copper-ore':'Minerai de cuivre',coal:'Charbon',stone:'Pierre','stone-furnace':'Four en pierre','steel-furnace':'Four en acier','electric-furnace':'Four électrique','burner-mining-drill':'Foreuse thermique','electric-mining-drill':'Foreuse électrique','steel-plate':'Acier','stone-brick':'Briques','wooden-chest':'Coffre en bois',boiler:'Chaudière','steam-engine':'Machine à vapeur',steam:'Vapeur',water:'Eau','offshore-pump':'Pompe côtière',power:'Électricité',
'assembling-machine-1':'Assembleur 1','assembling-machine-2':'Assembleur 2','assembling-machine-3':'Assembleur 3','iron-gear-wheel':'Engrenages','copper-cable':'Câbles en cuivre','electronic-circuit':'Circuits verts','transport-belt':'Convoyeurs',inserter:'Bras robotisés',lab:'Laboratoire','automation-science-pack':'Science rouge','logistic-science-pack':'Science verte','military-science-pack':'Science militaire','chemical-science-pack':'Science bleue','production-science-pack':'Science violette','utility-science-pack':'Science jaune','space-science-pack':'Science spatiale','metallurgic-science-pack':'Science métallurgique','agricultural-science-pack':'Science agricole','electromagnetic-science-pack':'Science électromagnétique','cryogenic-science-pack':'Science cryogénique','promethium-science-pack':'Science au prométhium',
'firearm-magazine':'Chargeurs','piercing-rounds-magazine':'Munitions perforantes','stone-wall':'Murs',grenade:'Grenades','chemical-plant':'Usine de produits chimiques','oil-refinery':'Raffinerie','heavy-oil':'Pétrole lourd','light-oil':'Pétrole léger','petroleum-gas':'Gaz de pétrole','crude-oil':'Pétrole brut',sulfur:'Soufre','sulfuric-acid':'Acide sulfurique','plastic-bar':'Plastique','advanced-circuit':'Circuits rouges','processing-unit':'Processeurs',battery:'Batteries',lubricant:'Lubrifiant','engine-unit':'Moteurs','electric-engine-unit':'Moteurs électriques',pipe:'Tuyaux',rail:'Rails','iron-stick':'Barres de fer','productivity-module':'Modules de productivité','low-density-structure':'Structures de faible densité','flying-robot-frame':'Châssis de robot','rocket-silo':'Silo à fusée','rocket-part':'Pièces de fusée','rocket-fuel':'Carburant pour fusée','solid-fuel':'Combustible solide',
'metallic-asteroid-chunk':'Fragments métalliques','carbonic-asteroid-chunk':'Fragments carbonés','oxide-asteroid-chunk':'Fragments oxydés',carbon:'Carbone',ice:'Glace',crusher:'Concasseur','thruster-fuel':'Carburant propulseur','thruster-oxidizer':'Comburant',foundry:'Fonderie',calcite:'Calcite',lava:'Lave','molten-iron':'Fer fondu','molten-copper':'Cuivre fondu','tungsten-ore':'Minerai de tungstène','tungsten-carbide':'Carbure de tungstène','tungsten-plate':'Plaques de tungstène',scrap:'Débris',concrete:'Béton',recycler:'Recycleur','holmium-ore':'Minerai d’holmium','holmium-solution':'Solution d’holmium','holmium-plate':'Plaques d’holmium',superconductor:'Supraconducteurs',supercapacitor:'Supercondensateurs',electrolyte:'Électrolyte','electromagnetic-plant':'Usine électromagnétique',accumulator:'Accumulateurs',yumako:'Yumako',jellynut:'Noix gélatineuses','yumako-mash':'Purée de yumako',jelly:'Gelée','yumako-seed':'Graines de yumako','jellynut-seed':'Graines gélatineuses',biochamber:'Biochambre',bioflux:'Bioflux',nutrients:'Nutriments','pentapod-egg':'Œufs de pentapode','carbon-fiber':'Fibre de carbone',
'ammoniacal-solution':'Solution ammoniacale',ammonia:'Ammoniac','ice-platform':'Plateformes de glace','lithium-brine':'Saumure de lithium',lithium:'Lithium','lithium-plate':'Plaques de lithium',fluorine:'Fluor','fluoroketone-cold':'Fluorocétone froide','fluoroketone-hot':'Fluorocétone chaude','cryogenic-plant':'Usine cryogénique','quantum-processor':'Processeurs quantiques',explosives:'Explosifs',rocket:'Roquettes','railgun-ammo':'Munitions de canon électrique','promethium-asteroid-chunk':'Fragments de prométhium','biter-egg':'Œufs de déchiqueteur'
};
const names=k=>labels[k]||k;
const speed={'burner-mining-drill':.25,'electric-mining-drill':.5,'steel-furnace':2,'electric-furnace':2,'assembling-machine-1':.5,'assembling-machine-2':.75,'assembling-machine-3':1.25,foundry:4,biochamber:2,'electromagnetic-plant':2,'cryogenic-plant':2,recycler:.5};
const size={'stone-furnace':2,'burner-mining-drill':2,'steel-furnace':2,'oil-refinery':5,'rocket-silo':9,foundry:5,'electromagnetic-plant':4,'cryogenic-plant':5,crusher:3,'wooden-chest':1};
const bonus=m=>['biochamber','foundry','electromagnetic-plant'].includes(m)?1.5:1;
const fluid=new Set('water steam crude-oil petroleum-gas heavy-oil light-oil lubricant sulfuric-acid thruster-fuel thruster-oxidizer molten-iron molten-copper lava electrolyte holmium-solution ammonia ammoniacal-solution lithium-brine fluorine fluoroketone-hot fluoroketone-cold'.split(' '));
for(let k of ['coal','stone','iron-ore','copper-ore'])recipes['mine-'+k]=['burner-mining-drill',1,{}, {[k]:1}];
recipes.boiler=['boiler',1,{water:6,coal:.45},{steam:60}];
recipes.power=['steam-engine',1,{steam:30},{power:.9/60}];
const sum=(o,k,n)=>o[k]=(o[k]||0)+n;
const units=(k,sec)=>k==='power'?'MW':(fluid.has(k)?'u':'')+(sec?'/s':'/min');
function model(step,factor=1){
 const rows={},needs={},source={},outputs={};
 const keys=step.keys.split(' ');
 for(const key of keys){
  let [machine,t,input,output]=recipes[key];
  machine=step.m?.[key]||machine;
  const production=bonus(machine),v=speed[machine]||1;
  let result={};
  for(let [k,n] of Object.entries(output)){
   // The starter egg is a catalyst. Only the new egg receives productivity.
   result[k]=k==='pentapod-egg'?(n-1)*production:k==='fluoroketone-hot'?n:n*production;
   if(!(key==='ammoniacal-solution-separation'&&k==='ice') && !(k==='fluoroketone-hot'&&key!=='fluoroketone') && !source[k] && !(k in input && k!=='pentapod-egg'))source[k]=key;
  }
  rows[key]={key,machine,t,input,result,production,v,cycles:0};
 }
 function requireFlow(k,rate){
  const row=rows[source[k]];
  if(!row){sum(needs,k,rate);return}
  sum(outputs,k,rate);
  const c=rate/row.result[k];
  row.cycles+=c;
  for(let [id,n] of Object.entries(row.input)) if(id!==k)requireFlow(id,n*c);
 }
 for(let [k,n] of Object.entries(step.goals))requireFlow(k,n*factor);
 const extra={};
 for(let row of Object.values(rows)){
  row.count=Math.ceil(row.cycles*row.t/60/row.v-1e-9);
  row.load=row.cycles*row.t/60/row.v/row.count;
  for(let [k,n] of Object.entries(row.result))sum(extra,k,n*row.cycles);
 }
 for(let [k,n] of Object.entries(outputs))sum(extra,k,-n);
 const reused={};for(const k of Object.keys(needs)){if(extra[k]>0){let take=Math.min(needs[k],extra[k]);reused[k]=take;needs[k]-=take;extra[k]-=take;if(needs[k]<1e-8)delete needs[k];}}
 // Materials returned by space and cold cycles are shown separately in the ledger.
 const machines={};
 for(let r of Object.values(rows))sum(machines,r.machine,r.count);
 return {reused,rows:Object.values(rows),needs,outputs,extra:Object.fromEntries(Object.entries(extra).filter(([k,n])=>n>1e-7)),machines};
}
