const fs=require('node:fs'),vm=require('node:vm');
const files=['dataset','tech-data','campaign','factory','blueprints','tools','trends','research','ateliers','references','building','megabase','legendary','views'];
process.chdir(__dirname+'/dist');
const main=files.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n');
const elements={};const localStorage={getItem:k=>localStorage[k],setItem:(k,v)=>localStorage[k]=v};
const document={getElementById:id=>elements[id]??={style:{},focus(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}},querySelectorAll:()=>[],querySelector:()=>null,body:{classList:{toggle(){}}},addEventListener(){}};
vm.runInNewContext(main+'\n;('+verify.toString()+')()', {console,document,window:{scrollTo(){}},localStorage,Blob,Response,btoa,CompressionStream,Buffer,setTimeout(){},clearTimeout(){},require});
async function verify(){
 const assert=require('node:assert'),fs=require('node:fs'),z=require('node:zlib');
 const nearly=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
 assert.equal(core.length,114);assert.equal(legendary.length,63);
 const decode=code=>JSON.parse(z.inflateSync(Buffer.from(code.trim().slice(1),'base64')));
 const book=decode(fs.readFileSync('Atlas-39-plans.txt','utf8')).blueprint_book;
 assert.equal(book.blueprints.length,39);
 assert.equal(builtLines.length,39);
 assert.equal(new Set(builtLines.map(l=>l.id)).size,39);
 const listed=new Set(core.flatMap((_,i)=>[...suggestions(i),...extraRefs(i)]));
 assert.equal(listed.size,90);
 for(const key of listed)assert(planIndex[key][0]>0 && (bpTitles[key]||planIndex[key][2]));
 builtLines.forEach((l,j)=>{
  const bp=decode(l.str).blueprint;
  assert.equal(JSON.stringify(bp),JSON.stringify(book.blueprints[j].blueprint));
  assert.equal(bp.entities.length,l.tiles.length);
  assert(l.five>0&&l.twenty>l.five);
  assert(lineSupply(l).every(x=>Number.isFinite(x)&&x>0));
  for(const n of l.stages){
   state.i=n-1;
   const m=inspect();
   assert(l.key==='power'?m.power>0:m.supplies[l.key]>0,l.id+' at '+n);
   assert(!/NaN|undefined|Infinity/.test(lineContent(l,m)));
  }
 });
 assert.equal(laneCounts(30,15,1,0,false).lines,2);
 assert.equal(laneCounts(240,60,4,15,false).lines,2);
 assert.equal(laneCounts(1200,15,1,15,true).lines,2);
 assert.equal(lineById('verts').twenty,3600);
 assert.equal(lineById('chemical').n,17);
 assert.equal(lineById('chemical').twenty,1260);
 console.log('Verified 39 import strings against the book, construction costs, 90 referenced plans and transport capacities.');
 assert.equal(Object.keys(techBook).length,110);
 assert.deepEqual(studySteps(0),['steam-power','electronics','automation-science-pack','electric-mining-drill']);
 assert.equal(studyTime(studyBudget(studySteps(0)).seconds),'4 min 10 s');
 assert.equal(studyBudget(studySteps(0)).packs['automation-science-pack'],25);
 assert.deepEqual(starterCosts[0].map((_,j)=>total(starterCosts.map(x=>x[j]))),[251,68,35,10]);
 assert(!validStudies({'rogue-tech':true}));
 for(const profile of [false,true]){
  const seen=new Set(),usablePacks=new Set();
  for(let i=0;i<114;i++){
   const plan=studyPlan(i,profile),s=originStage(i,profile);
   const unlock=k=>{
    const t=techBook[k];assert(t&&!seen.has(k)&&studyOwner[k]===i,k);
    for(const p of t.needs)assert(seen.has(p),k+' requires '+p);
    if(t.trigger)assert(studyActions[k],k);
    else {
     assert(t.seconds>0&&t.count>0);
     for(const p of t.packs)assert(usablePacks.has(p)&&seen.has(p),'Pack unavailable for '+k+' at '+(i+1));
    }
    seen.add(k);
    if(k==='automation-science-pack')usablePacks.add(k); // Hand-crafted in milestone 1.
   };
   plan.first.forEach(unlock);
   for(const stage of [s,oilOption(s,profile&&i>=51)]){
    for(const [recipe,machine,,flows,p] of stage[6]){
     for(const key of [recipe,machine]){
      if(!Object.hasOwn(recipeUnlock,key))assert(machine.endsWith('mining-drill')&&key===recipe,key);
      else if(recipeUnlock[key])assert(seen.has(recipeUnlock[key]),'Missing '+key+' at '+(i+1));
     }
     if(p)assert(seen.has('productivity-module-3')&&seen.has('legendary-quality'));
    }
   }
   for(const k of Object.keys(s[3]))if(k.endsWith('-science-pack'))usablePacks.add(k);
   plan.later.forEach(unlock);
   assert(plan.direct.length&&studyClosure(plan.direct).every(k=>seen.has(k)));
  }
  assert.equal(seen.size,profile?110:105);
 }
 console.log('All 114 technology routes, science pack availability, and unlocks checked in both profiles.');
 assert.equal(Object.keys(db).length,661);assert.equal(Object.keys(books).length,31);
 let n=0,checks=0,prints=0;
 for(let l of [false,true]){
  state.legend=l;
  for(let i=l?51:0;i<114;i++){
   state.i=i;
   let m=inspect(),s=m.s;
   nearly(m.drain,total(m.rows.map(r=>r.idle)));
   nearly(m.power,total(m.rows.map(r=>r.draw)));
   assert(m.drain<=m.power);
   checks+=l?0:required(i);
   assert.equal(s[0],core[i][0]);
   const balance={...s[7]};
   for(let r of m.rows){
    assert(r.x>0&&r.count>0);
    assert(r.rec[4].includes(r.m));
    assert(!r.p||!r.rec[7].includes('productivity')&&r.p<=mach[r.m].modules);
    let calc={};const add=(k,x)=>calc[k]=(calc[k]||0)+x;
    const [,t,inputs,outputs,,,ignored]=r.rec;
    const a=mach[r.m],v=(l?a.qualityRecord?.legendary?.speed||a.speed:a.speed)*(1-r.p*.15);
    const prod=(a.baseEffect?.productivity||0)+.25*r.p;
    for(let [k,x] of Object.entries(outputs))add(k,(x+(x-(ignored[k]||0))*prod)*r.x*v/t);
    for(let [k,x] of Object.entries(inputs))add(k,-x*r.x*v/t);
    if(['stone-furnace','steel-furnace'].includes(r.m))add('coal',-90/4000*r.x);
    if(r.m==='biochamber')add('nutrients',-r.x*.25*(1+r.p*.8));
    for(let k in {...calc,...r.f}){
     nearly(calc[k]||0,r.f[k]||0);
     if(!r.m.endsWith('mining-drill'))balance[k]=(balance[k]||0)+(r.f[k]||0);
    }
    for(let tail of [false,true]){
     if(tail&&(r.count<=48||!(r.count%48)))continue;
     const bp=rackBlueprint(r,tail,l),code=await encodePlan(bp);
     const test=JSON.parse(z.inflateSync(Buffer.from(code.slice(1),'base64')));
     assert.equal(JSON.stringify(test),JSON.stringify(bp));
     const cells=new Set();for(let obj of bp.blueprint.entities){
      assert.equal(obj.quality,l?'legendary':undefined);
      if(r.p){
       const request=obj.items[0];
       assert.equal(request.id.name,'productivity-module-3');
       assert.equal(request.id.quality,'legendary');
       assert.equal(request.items.in_inventory.length,r.p);
       request.items.in_inventory.forEach((slot,index)=>assert(slot.inventory===4&&slot.stack===index));
      }else assert(!obj.items);
      const [w,h]=mach[obj.name].size;
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
       const X=obj.position.x-w/2+x,Y=obj.position.y-h/2+y;
       const pos=X+' '+Y;assert(!cells.has(pos));cells.add(pos);
      }
     }
     prints++;
    }
    n++;
   }
   for(let k in {...balance,...s[8],...s[3]})nearly(balance[k]||0,(s[8][k]||0)+(s[3][k]||0));
   for(let ref of suggestions(i)){assert(bpCounts[ref]);assert(bpTitles[ref]);if(ref!=='gr2lqs-4')assert(fs.existsSync('refs/'+ref+'.jpg'))}
   for(let html of [journey(i,m),production(i,m),plans(i,m)]){
    assert(!/undefined|NaN|Infinity/.test(html),i+' '+html.match(/.{0,30}(?:undefined|NaN|Infinity).{0,30}/)?.[0]);
    for(let [,file] of html.matchAll(/(?:src|href)="(i\/[^"]+)"/g))assert(fs.existsSync(file),file);
   }
  }
 }
 let variants=0;
 for(let l of [false,true])for(let i=l?51:0;i<114;i++){
  const s=originStage(i,l),alt=oilOption(s,l);
  if(s===alt)continue;
  const bal={...alt[7]};
  for(let [key,m,x,flows,p] of alt[6]){
   assert(x>0);if(!m.endsWith('mining-drill'))for(let [k,v] of Object.entries(flows))bal[k]=(bal[k]||0)+v;
  }
  for(const k in {...bal,...s[3],...alt[8]})nearly(bal[k]||0,(s[3][k]||0)+(alt[8][k]||0));
  assert(alt[7]['crude-oil']<s[7]['crude-oil']);variants++;
 }
 console.log(variants,'oil variants balanced');
 // Règles propres à la 2.1.
 assert.equal(db['metallic-asteroid-crushing'][3]['metallic-asteroid-chunk'],.3);
 assert(db['iron-ore-melting']&&!db['molten-iron']);
 assert(studyOwner[edgeTech]===47&&studyOwner.captivity===49&&studyOwner['promethium-science-pack']===50);
 assert(!studyClosure([edgeTech]).includes('captivity'));
 for(const i of Object.keys(news21))assert(core[i-1]&&newsPanel(i-1).includes('2.1'));
 // Un journal de la 2.0 qui avait débloqué la limite par le prométhium garde sa victoire.
 const from20=empty();from20.research={'promethium-science-pack':true};
 assert.equal(migrateStudies(from20).research[edgeTech],'legacy');
 assert(!migrateStudies(empty()).research[edgeTech]);
 // Aquilo : 100 kW de chauffage par usine cryogénique.
 // Calculateur de mégabase : sans module, il retrouve les fiches. Avec le reste, chaque bilan tient.
 const plain={...megaDefault(),...megaPresets.standard[1]};
 for(const [t,q] of levels.entries())for(let j=0;j<9;j++){
  const r=megaStage(j,{...plain,rate:q},false),ref=core[51+9*t+j];
  for(const [k,n] of Object.entries(ref[7]))assert(Math.abs((r.need[k]||0)-n)<=1e-6*n,ref[2]+' '+k+' '+r.need[k]+' '+n);
  for(const [key,,x] of ref[6])assert(Math.abs((r.rows.find(z=>z.key===key)?.x||0)-x)<=1e-6*x,ref[2]+' '+key);
 }
 const maxed={...megaDefault(),beacons:12,levels:Object.fromEntries(Object.keys(megaResearch).map(k=>[k,30]))};
 for(const cfg of [plain,megaDefault(),{...megaDefault(),beacons:8},maxed])for(let j=0;j<9;j++){
  const r=megaStage(j,cfg);assert(r&&r.count>0);
  for(const z of r.rows)assert(z.prod<=3+1e-9||z.m.endsWith('mining-drill'));
  for(const n of [...Object.values(r.need),...Object.values(r.surplus)])assert(Number.isFinite(n)&&n>=-1e-7,JSON.stringify([cfg,r.name,r.need,r.surplus]));
  const bal={};
  for(const z of r.rows){if(z.m.endsWith('mining-drill'))continue;
   const [,t,a,b,,,skip]=db[z.key],c=z.x*z.speed/t;
   for(const [k,n] of Object.entries(b))bal[k]=(bal[k]||0)+c*(n+(n-(skip[k]||0))*z.prod);
   for(const [k,n] of Object.entries(a))bal[k]=(bal[k]||0)-c*n;
   if(z.m==='biochamber')bal.nutrients-=.25*z.x*megaMachine(z.m,z.key,cfg).use;
  }
  for(const k in bal)assert(Math.abs(bal[k]-((core[51+j][3][k]||0)*cfg.rate/120+(r.surplus[k]||0)-(r.need[k]||0)))<1e-5*Math.max(1,Math.abs(r.need[k]||0)),k+' '+bal[k]);
 }
 // Assembleur 3 légendaire, 4 P3 et 8 diffuseurs légendaires : 3,125 × (1 − 0,6 + 8 × 0,3535 × 2,5 × 2,5).
 const am3=megaMachine('assembling-machine-3','processing-unit',{...megaDefault(),beacons:8});
 nearly(am3.speed,3.125*(.4+8*.3535*2.5*2.5));nearly(am3.prod,1);
 assert.equal(megaMachine('cryogenic-plant','cryogenic-science-pack',megaDefault()).p,8);
 nearly(realResearch({...megaDefault(),rate:950}),950/.475*2);
 assert(!/undefined|NaN|Infinity/.test(mega(51)));
 // Filière spécialisée : jamais plus de minerai que la filière classique.
 for(const cfg of [{...plain,advanced:true},megaDefault()])for(const j of [0,8]){
  const old=megaStage(j,{...cfg,advanced:false}),neu=megaStage(j,cfg);
  assert(neu.rows.some(r=>r.key==='iron-ore-melting'&&r.m==='foundry')&&neu.need.calcite>0);
  assert(neu.need['iron-ore']<old.need['iron-ore']&&neu.count<old.count,neu.name);
 }
 // Qualité : valeurs de référence.
 nearly(total(rollQuality(0,.1)),1);nearly(rollQuality(0,.1)[4],.0001);nearly(qualityChance(4,{tier:3,quality:4}),.25);
 const q0={tier:3,quality:0,prod:-1},q4={tier:3,quality:4,prod:4},none=noResearch(),lots=(id,c,l=none)=>1/loopYield(id,c,l).yield;
 assert(Math.abs(lots('q3',q0)-245.76)<.1);assert(Math.abs(lots('q3',q4)-29.57)<.01);
 assert.equal(capLevel('electromagnetic-plant',4),13);assert.equal(capLevel('foundry',4),15);
 const top=loopYield('blue',q4,{...none,blue:13});assert(Math.abs(top.yield-4)<1e-4);assert.equal(top.first.p,5);
 assert(Math.abs(loopYield('lds',q4,{...none,lds:15}).yield-4)<1e-4);
 assert(loopYield('blue',q4,{...none,blue:12}).yield<4);
 for(const [id,recipe,m] of legendLoops){
  assert(db[recipe][4].includes(m),id);const y=loopYield(id,q0,none).yield;assert(y>0&&y<1,id);
  const back=db[(recipe==='casting-low-density-structure'?'low-density-structure':recipe==='concrete-from-molten-iron'?'concrete':recipe)+'-recycling'];
  for(const [k,n] of Object.entries(db[recipe][2]))if(!liquids.has(k)){const made=Object.values(db[recipe][3])[0];assert(Math.abs((back[3][k]||0)*made-n/4)<.02,id+' '+k)}
 }
 const ids=tutorials().flatMap(g=>g[1].map(t=>t[0]));assert.equal(new Set(ids).size,ids.length);
 for(const p of [q0,q4])for(const lv of [0,13,20]){legendPlan=p;megaPlan.levels.blue=megaPlan.levels.lds=lv;assert(ids.includes(legendAdvice()[2]));assert(!/undefined|NaN|Infinity/.test(legendPage()))}
 for(const k of legendTargets){assert(db[k],k);for(const [id,n] of Object.entries(shopping(k,3)))assert(n>0&&names(id),k)}
 assert.equal(shopping('electromagnetic-plant',2)['holmium-plate'],300);
 console.log('Megabase solver and',ids.length,'legendary tutorials checked.');
 state=empty();state.expert=true;
 assert(finished(0)&&finished(49)&&!finished(50)&&studied('captivity')&&!studied('promethium-science-pack')&&validData(state));
 state=empty();
 for(const k of Object.keys(db)){assert(names(k));assert(!/undefined/.test(names(k)))}
 for(const s of core)for(const r of s[6])assert(fr[r[0]]||r[0].endsWith('-recycling')||['Bioflux','Yumako','Grenade','Lithium'].includes(names(r[0])),r[0]);
 assert(fs.existsSync('Nauvis-14400056.zip'));
 state=empty();state.i=42;
 const m43=inspect();
 assert(siteSpecific(42,m43).includes(fmt(total(Object.entries(m43.inventory).map(([k,n])=>n*mach[k].heating/1000)))));
 assert.equal(mach['cryogenic-plant'].heating,100);
 console.log('Factorio 2.1 rules, 2.0 journals and Aquilo heating checked.');
 state=empty();choose(0,0);
 for(let i=0;i<114;i++){
  assert.equal(state.i,i);const s=getStage(i);
  for(let u=0;u<Object.keys(s[3]).length;u++){
   const k=Object.keys(s[3])[u],value=lot(s,k);
   measure(u,{value:String(value-1)});assert(!atGoal(i,u));
   measure(u,{value:String(value)});assert(atGoal(i,u));
  }
  assert(!finished(i));
  for(const k of studySteps(i))toggleStudy(k);
  for(let j=0;j<tasks(i).length;j++)tick(j);
  assert(finished(i));
  if(!i){revert();assert(!finished(0));tick(tasks(0).length-1)}
 }
 assert(core.every((_,j)=>finished(j)));
 const legacy=JSON.parse(JSON.stringify(state));delete legacy.research;
 state=migrateStudies(legacy);
 assert(core.every((_,j)=>finished(j)));
 assert.equal(state.research['electric-mining-drill'],'legacy');
 assert(validData(JSON.parse(localStorage.getItem(tag))));
 state.legend=true;assert(!finished(57));assert.equal(lot(getStage(57),'quantum-processor'),180);
 assert.equal(lot(getStage(57,false),'quantum-processor'),360);
 assert.equal(lot(getStage(111,true),'quantum-processor'),43200);assert.equal(lot(getStage(111,false),'quantum-processor'),86400);
 assert(validData(fromOld({seed:'42',ok0:true,m0x00:'300',m0x01:'150'})));
 state=empty();state.i=5;trendFocus(5);tc=chartDefault();
 const hist=timeline();
 assert.equal(hist.shown.length,6);
 const end=(key,id)=>seriesOf(hist,key).find(s=>s.k===id).points.at(-1);
 nearly(end('output','iron-plate').value,765);
 nearly(end('energy','full').value,4.305);
 nearly(end('energy','full').raw,2.92);
 assert.equal(end('energy','full').at,4);
 tc.mode='each';
 nearly(end('energy','margin').value,2.92*1.15);
 nearly(end('use','iron-plate').value,465);
 const [prod,use]=seriesOf(hist,'balance');
 nearly(prod.points.at(-1).value,765);
 nearly(use.points.at(-1).value,465);
 state.sec=true;
 nearly(end('output','iron-plate').value,12.75);
 nearly(end('energy','full').value,2.92);
 tc=chartDefault();rangeView.scope='all';
 for(const profile of [false,true]){
  state.legend=profile;
  const all=timeline();
  assert.equal(all.shown.length,114);
  assert.equal(all.shown.at(-1).h,510);
  for(const axis of ['hour','index']){
   tc.axis=axis;
   const xs=xPositions(all.shown,25,475);
   assert(xs.every((x,j)=>Number.isFinite(x)&&(!j||x>xs[j-1])));
   nearly(xs[5],25+450*5/(axis==='hour'?509:113));
  }
  for(const kind of Object.keys(seriesKinds)){
   const series=seriesOf(all,kind),scale=graphScale(series);
   if(kind==='measured'){assert.equal(series.length,0);continue}
   assert(series.length);
   for(const s of series){
    let peak=0;
    for(const p of s.points){
     assert(Number.isFinite(p.raw)&&p.raw>=0);
     peak=Math.max(peak,p.raw);nearly(p.value,peak);
     assert(scale.ratio(p.value)>=0&&scale.ratio(p.value)<=1+1e-8);
    }
   }
  }
  for(const r of all.shown){
   nearly(r.energy.margin,1.15*r.energy.full);
   assert(r.energy.running<=r.energy.full+1e-7);
  }
 }
 console.log('Progression graphs passed for both profiles and both horizontal axes.');
 console.log('Verified',n,'recipes,',prints,'blueprint blocks,',checks,'controls. All 114 milestones pass.');
}
