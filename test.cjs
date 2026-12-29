const fs=require('node:fs'),vm=require('node:vm');
const files=['recipes','engine','stages','plans','flows','app'];
process.chdir(__dirname+'/dist');
const main=files.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n');
const elements={};const localStorage={getItem:k=>localStorage[k],setItem:(k,v)=>localStorage[k]=v};
const document={getElementById:id=>elements[id]??={style:{},addEventListener(){},showModal(){this.open=true},close(){this.open=false}},querySelectorAll:()=>[],body:{classList:{toggle(){}}},addEventListener(){}};
vm.runInNewContext(main+'\n;('+verify.toString()+')()', {console,document,window:{scrollTo(){}},localStorage,Blob,Response,btoa,CompressionStream,Buffer,setTimeout(){},clearTimeout(){},require});
async function verify(){
 const assert=require('node:assert'),fs=require('node:fs'),z=require('node:zlib');
 const nearly=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
 const h=n=>model(stages[n-1]);
 nearly(h(2).outputs.steam,7200);nearly(h(2).outputs.coal,54);
 nearly(h(2).machines['steam-engine'],4);nearly(h(8).outputs.battery,20);
 nearly(h(11).outputs['rocket-fuel'],10);nearly(h(16).needs['tungsten-carbide'],60);
 nearly(h(17).needs.scrap,3600);nearly(h(21).outputs.nutrients,520);
 nearly(h(23).extra.ice,60);nearly(h(25).needs['fluoroketone-hot'],110);
 let n=0;
 for(let factor of [.5,1,1.5,2,3]){
  state.scale=factor;
  for(let s of stages){
   let m=model(s,factor);
   const name=s.title+' × '+factor;
   const balance={...m.needs};
   for(let r of m.rows){
    assert(r.load>0&&r.load<1.00001);
    assert(r.count>0);
    for(let [k,q] of Object.entries(r.result))sum(balance,k,q*r.cycles);
    for(let [k,q] of Object.entries(r.input))if(r.key!=='pentapod-egg'||k!=='pentapod-egg')sum(balance,k,-q*r.cycles);
   }
   for(let [k,v] of Object.entries(balance))nearly(v,(s.goals[k]||0)*factor+(m.extra[k]||0));
   for(let i=0;i<3;i++){
    choose(s.id,i);
    let html=$('page').innerHTML;
    assert(!/NaN|undefined|Infinity|\{[a-z-]+\}/.test(html),name+' '+i);
    for(let [,file] of html.matchAll(/(?:src|href)="(i\/[^"]+)"/g))assert(fs.existsSync(file),file);
   }
   let map=layout(s,m),b=blueprint(s,map.blocks),code=await encodePlan(b);
   let check=JSON.parse(z.inflateSync(Buffer.from(code.slice(1),'base64')));
   assert.equal(JSON.stringify(check),JSON.stringify(b));
   let coords=new Set();
   for(let e of b.blueprint.entities){
    let [w,h]=dimensions(e.name);
    for(let x=0;x<w;x++)for(let y=0;y<h;y++){
     let X=e.position.x-w/2+x,Y=e.position.y-h/2+y;
     assert(X>=0&&X<map.w&&Y>=0&&Y<map.h&&!coords.has(X+','+Y),name);
     coords.add(X+','+Y);
    }
   }
   n++;
  }
 }
 state=blank();choose(0,0);
 for(let i=0;i<5;i++)tick(i);
 assert.equal(state.id,1);revert();assert.equal(count(current()),4);tick(4);
 for(let s of stages.slice(1)){assert.equal(state.id,s.id);for(let i=0;i<s.tasks.length;i++)tick(i)}
 assert(stages.every(finished)&&valid(JSON.parse(localStorage.getItem(db))));
 console.log('OK',n,'plans, flow balances, render, coding, placement, undo and',Object.keys(state.done).length,'objectives');
}
