'use strict';
const $=id=>document.getElementById(id), map=$('map'),g=map.getContext('2d'), mini=$('mini'),m=mini.getContext('2d');
const num=n=>n.toLocaleString('fr-FR'), gold='#ffb254',teal='#60dec5';
const fr=['Pompe côtière','Tuyau','Chaudière','Machine à vapeur','Bras thermique','Coffre en bois','Petit poteau électrique','Laboratoire','Foreuse électrique','Convoyeur','Bras robotisé','Four en pierre','Répartiteur','Convoyeur souterrain'];
const short=['Vapeur','Charbon','Fer','Cuivre','Réseau','Fusion'];
const notes=[
['Installe la centrale au sud du lac. Les deux machines à vapeur peuvent fournir ensemble 1,8 MW.',['Commence avec une foreuse thermique et un four mobiles. Produis 50 plaques de fer et 10 de cuivre.','Pose la pompe en (11, −40), raccorde la chaudière et les deux machines. Charge le coffre de charbon.','Fabrique et pose le laboratoire. Fabrique 25 fioles rouges et recherche la foreuse électrique.']],
['Descends vers le sud en suivant les poteaux. Une première foreuse remplit la réserve près du filon de charbon.',['Pose la liaison électrique entre le laboratoire et les mines.','Oriente la foreuse du charbon vers l’est. Limite la réserve en (34, 90) à une pile.','Récupère le charbon à la main pour la centrale et les fours jusqu’à la phase 5.']],
['Deux foreuses alimentent quatre fours. Le minerai arrive par le nord, le charbon par le sud. Les plaques sortent vers les coffres.',['Pose les foreuses face à face, avec un tapis qui part au nord entre elles.','Charge 150 charbons dans le coffre en (71, 34). Vérifie les deux côtés du tapis.','Garde le terrain libre à droite pour allonger la rangée au deuxième jalon.']],
['Ajoute une ligne de cuivre sous le fer. Les deux lignes doivent produire en même temps pendant cinq minutes.',['Relie la foreuse de cuivre aux deux fours. Charge le coffre en (71, 62).','Pour reproduire le test, commence avec 150 charbons dans chacun des trois coffres de combustible.','Laisse tourner 4 min, puis relève la production sur 5 min avec P. Vise 300 plaques de fer et 150 de cuivre.']],
['Une colonne de convoyeurs dessert les fours et la centrale. La deuxième chaudière porte la capacité à 3,6 MW.',['Recherche Logistique avec 20 fioles rouges. Prépare trois répartiteurs et trois paires de souterrains.','Ajoute trois foreuses de charbon et la deuxième paire de machines à vapeur.','Complète les cinq coffres de combustible à 150 charbons chacun. Laisse la distribution se remplir pendant 7 min.']],
['Prolonge les rangées vers l’est jusqu’à 24 fours pour le fer et 12 pour le cuivre. Ajoute quatre fours à briques.',['Libère le passage du tapis de pierre près de (17, 68) et (48, 67). Fais-le passer sous la ligne de cuivre.','Vérifie les 15 foreuses de fer, 8 de cuivre, 4 de pierre et 4 de charbon. Vide régulièrement les coffres de sortie.','Sur 10 min, vise 4 500 plaques de fer, 2 250 de cuivre et 600 briques. Garde 200 plaques de fer, 100 de cuivre et 50 briques pour la suite.']]
];
const things=D.data.map(([s,id,x,y,d,h],i)=>{const k=D.keys[id],[w,t]=D.size[k]||[1,1];return {s,id,x,y,d,h,i,k,w,t,a:x-w/2,b:y-t/2}});
const terrainNames=['Fer','Cuivre','Charbon','Pierre','Arbre','Rocher','Eau'];
const imgs={},terrain=new Map(),rocks=new Map();
const key=(x,y)=>x*10000+y;
for(const [id,x,y,q] of D.terrain){const r={id,x,y,q,res:true};(id===4||id===5?rocks:terrain).set(key(Math.floor(x),Math.floor(y)),r)}
let W,H,S=8,X=44,Y=48,phase=4,mode='focus',focusK='',wires=true,labels=true,pin=null,active=[],occupied=new Map(),tagAreas=[],miniInfo,toolTimer,frame;
function redraw(){if(!frame) frame=requestAnimationFrame(()=>{frame=0;draw()})}
for(const [k,url] of Object.entries(D.icons)){let b=new Image();b.onload=redraw;b.src=url;imgs[k]=b}
const completed=new Set();
try{for(const v of JSON.parse(localStorage.getItem('atlas14400056.v1')||'[]')) completed.add(v)}catch{}
const Xp=x=>(x-X)*S+W/2,Yp=y=>(y-Y)*S+H/2,Cx=x=>(x-W/2)/S+X,Cy=y=>(y-H/2)/S+Y;
function canvasSize(el,c){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2.5);
 el.width=Math.round(w*d);el.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);return [w,h]
}
function resize(){[W,H]=canvasSize(map,g);canvasSize(mini,m);if(mode!=='manual')view(mode);else redraw()}
function fit(box){const [l,t,r,b]=box;X=(r+l)/2;Y=(b+t)/2;S=Math.max(1.15,Math.min((W-36)/(r-l),(H-45)/(b-t),42));redraw()}
function view(v){
 mode=v;$('view').value=v;focusK='';unpin();
 const zones={all:[-5,-56,157,110],plant:[5,-53,35,-20],mines:[0,24,71,112],rows:phase===6?[63,19,154,87]:[63,19,95,85],
 focus:[[4,-53,35,-19],[14,75,47,105],[33,20,96,46],[1,19,98,105],[-5,-56,105,107],[1,16,155,105]][phase-1]};
 if(zones[v])fit(zones[v]);else redraw()
}
function free(){mode='manual';$('view').value=mode;$('tip').hidden=true}
function zoom(mult,x=W/2,y=H/2){
 const a=Cx(x),b=Cy(y);free();S=Math.max(1.1,Math.min(68,S*mult));X=a-(x-W/2)/S;Y=b-(y-H/2)/S;redraw()
}
function unpin(){pin=null;$('probe').hidden=true;$('pointer').hidden=false;$('tip').hidden=true;redraw()}
function style(k){return k.s===phase?gold:teal}
function coords(x,y){return '('+Math.floor(x)+' , '+Math.floor(y)+')'}
function card(e,full=false){
 if(!e)return '';
 if(e.res)return '<b>'+terrainNames[e.id]+'</b> '+coords(e.x,e.y)+(e.q?'<br><small>'+num(e.q)+' unités au départ</small>':'');
 const pre=e.h&&e.id!==13?' · '+e.h:'',a=['nord','est','sud','ouest'],dir=a[e.d/4],other=a[(e.d/4+2)%4];
 const more=({0:'Eau du lac au nord, sortie vers le sud.',1:'Relie la pompe aux chaudières.',2:'Eau sur les côtés, vapeur au nord.',3:'Jusqu’à 900 kW par machine.',4:'Prend au '+dir+' et dépose au '+other+'.',5:e.x<73?(e.x===34.5?'Réserve manuelle limitée à 50 charbons.':'Charge initiale conseillée de 150 charbons.'):'Vide ce coffre si les plaques ou les briques s’accumulent.',6:'Portée du fil de 7,5 cases. Zone alimentée de 5 × 5.',7:'Alimente ce laboratoire à la main.',8:'Sortie vers le '+dir+' · 0,5 unité/s sans bonus.',9:'Vers le '+dir+' · 15 objets/s sur deux voies.',10:'Prend au '+dir+' et dépose au '+other+'.',11:'Un cycle en 3,2 s à pleine charge.',12:'Distribue le charbon vers le '+dir+'.',13:(e.h==='input'?'Entrée':'Sortie')+' du souterrain vers le '+dir+'.'})[e.id];
 return (full?'<img alt="" src="'+D.icons[e.k]+'">':'')+'<b>'+fr[e.id]+pre+'</b><br><small>'+coords(e.a,e.b)+' · '+e.w+' × '+e.t+' · Phase '+e.s+'</small>'+(full?'<p>'+more+'<br>Coordonnées de la case en haut à gauche.</p>':'')
}
function inspect(e){
 if(!e){unpin();return}
 pin=e;$('pointer').hidden=true;$('tip').hidden=true;$('detail').innerHTML=card(e,true);$('probe').hidden=false;redraw()
}
function locate(k){
 const a=active.filter(e=>e.k===k&&e.s===phase);if(!a.length)return;
 if(focusK===k){view('focus');return}
 unpin();free();focusK=k;const x=a.map(e=>e.x),y=a.map(e=>e.y);fit([Math.min(...x)-6,Math.min(...y)-6,Math.max(...x)+6,Math.max(...y)+6]);if(a.length===1)inspect(a[0])
}
function setPhase(n,keep=false){
 phase=n;try{localStorage.setItem("atlas14400056.phase",String(n))}catch{} active=things.filter(e=>e.s<=n);occupied.clear();focusK='';unpin();
 for(const e of active)for(let x=e.a;x<e.a+e.w;x++)for(let y=e.b;y<e.b+e.t;y++)occupied.set(key(x,y),e);
 const fresh=active.filter(e=>e.s===n);
 $('nav').innerHTML=short.map((t,i)=>'<button data-n="'+(i+1)+'" class="'+(i+1===n?'now':i<n?'past':'')+'" '+(i+1===n?'aria-current="step"':'')+'><i>0'+(i+1)+'</i><span><small>Jalon '+(i<4?1:2)+'</small>'+t+'</span></button>').join('');
 $('step').textContent='Jalon 0'+(n<5?1:2)+'   /   Phase '+n+' sur 6';$('title').textContent=D.titles[n-1];$('summary').textContent=notes[n-1][0];
 $('prev').disabled=n===1;$('next').textContent=n===6?'Voir toute la base  ⤢':'Phase suivante  →';
 $('stats').innerHTML=[[num(fresh.length),'à ajouter'],[num(active.length),'au total'],[n<5?'1,8':'3,6','MW installés']].map(([q,t])=>'<div><strong>'+q+'</strong><small>'+t+'</small></div>').join('');
 $('toDo').innerHTML=notes[n-1][1].map((t,j)=>{let v=n+'-'+j;return '<li><input type="checkbox" id="c'+v+'" value="'+v+'" '+(completed.has(v)?'checked':'')+'><label for="c'+v+'">'+t+'</label></li>'}).join('');
 $('list').innerHTML=D.keys.map((k,j)=>[k,j,fresh.filter(e=>e.k===k).length]).filter(a=>a[2]).sort((a,b)=>b[2]-a[2]).map(([k,j,q])=>'<button class="row" data-k="'+k+'" title="Localiser sur le plan"><img alt="" src="'+D.icons[k]+'"><span>'+fr[j]+'</span><b>× '+q+'</b></button>').join('');
 $('result').hidden=n!==4&&n!==6;
 $('result').innerHTML=n===4?'<strong>Relevé des fours · 5 minutes</strong>301 plaques de fer et 150 de cuivre, après 4 minutes de mise en route.':'<strong>Relevé des fours · 10 dernières minutes</strong>4 498 plaques de fer, 2 250 de cuivre et 598 briques. Les cycles de fabrication créent de petits écarts.';
 $('panel').scrollTop=0;
 if(!keep||mode==='focus'||(mode==='manual'&&!active.some(e=>e.s===phase&&Xp(e.x)>0&&Xp(e.x)<W&&Yp(e.y)>0&&Yp(e.y)<H)))view('focus');else if(mode!=='manual')view(mode);else redraw()
}
$('nav').onclick=e=>{const el=e.target.closest('button');if(el)setPhase(+el.dataset.n,true)};
$('list').onclick=e=>{const el=e.target.closest('button');if(el)locate(el.dataset.k)};
$('prev').onclick=()=>setPhase(Math.max(1,phase-1),true);
$('next').onclick=()=>{if(phase<6)setPhase(phase+1,true);else view('all');if(innerWidth<1000)$('nav').scrollIntoView()};
$('toDo').onchange=e=>{const b=e.target;b.checked?completed.add(b.value):completed.delete(b.value);try{localStorage.setItem('atlas14400056.v1',JSON.stringify([...completed]))}catch{}
 if(b.checked&&[...$('toDo').querySelectorAll('input')].every(c=>c.checked)){if(phase<6)$('next').click();else{view('all');toast('Les deux premiers jalons sont terminés.')}}};
$('view').onchange=e=>view(e.target.value);
$('close').onclick=unpin;$('fit').onclick=()=>view('all');$('zin').onclick=()=>zoom(1.55);$('zout').onclick=()=>zoom(1/1.55);
$('labels').onclick=()=>{$('labels').setAttribute('aria-pressed',labels=!labels);redraw()};
$('wires').onclick=()=>{$('wires').setAttribute('aria-pressed',wires=!wires);redraw()};

const colors=['#76add5','#e68a5d','#67788a','#caba90','#316654','#87979a','#185177'];
function box(x,y,w,h,r,fill,line,lw=1){
 g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
 if(fill){g.fillStyle=fill;g.fill()}if(line){g.lineWidth=lw;g.strokeStyle=line;g.stroke()}
}
function line(x,y,xx,yy,col,lw){
 g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()
}
function icon(k,x,y,d){
 const b=imgs[k];if(b&&b.complete&&b.naturalWidth)g.drawImage(b,x-d/2,y-d/2,d,d)
}
function world(){
 const c=g.createLinearGradient(0,0,W,H);c.addColorStop(0,'#13242c');c.addColorStop(1,'#0c171e');g.fillStyle=c;g.fillRect(0,0,W,H);
 const l=Math.floor(Cx(0)),t=Math.floor(Cy(0)),r=Math.ceil(Cx(W)),b=Math.ceil(Cy(H));
 const special=D.obstacles.slice(0,phase).flat();
 for(const [id,x,y,q] of D.terrain){
  if(x<l-1||x>r+1||y<t-1||y>b+1)continue;
  const a=Xp(Math.floor(x)),f=Yp(Math.floor(y)),v=((x*109+y*31+q*7)%41+41)%41/41;
  if(id===4||id===5){
   if(special.some(p=>p[0]===x&&p[1]===y))continue;
   g.fillStyle=id===4?'#285444':'#526066';g.strokeStyle='#13262d';g.lineWidth=.6;
   g.beginPath();g.arc(Xp(x),Yp(y),Math.max(1,S*(id===4?.43:.7)),0,Math.PI*2);g.fill();g.stroke();
   if(S>6){g.fillStyle=id===4?'#47755e':'#788281';g.fillRect(Xp(x)-S*.16,Yp(y)-S*.26,S*.32,S*.26)}
  }else{
   g.fillStyle=colors[id];g.globalAlpha=id===6?.87+v*.1:.42+v*.26;g.fillRect(a,f,S+.4,S+.4);g.globalAlpha=1;
   if(id!==6&&S>=4){
    g.fillStyle=colors[id];g.beginPath();g.arc(a+S*(.24+.52*v),f+S*(.68-.45*v),S*(.09+.18*v),0,Math.PI*2);g.fill();
    if(S>19)icon(D.names[id],a+S*.5,f+S*.5,S*.72)
   }
   if(id===6&&S>4&&v<.18)line(a+.2*S,f+.3*S,a+.74*S,f+.3*S,'#6fbce854',1)
  }
 }
 const inc=S>=7?1:S>=3?4:8;
 for(let a=Math.ceil(l/inc)*inc;a<=r;a+=inc)line(Xp(a),0,Xp(a),H,a%16?'#91b9ce17':'#91b9ce30',a%16?.65:1);
 for(let a=Math.ceil(t/inc)*inc;a<=b;a+=inc)line(0,Yp(a),W,Yp(a),a%16?'#91b9ce17':'#91b9ce30',a%16?.65:1);
 if(S>3){
  g.font='10px monospace';g.fillStyle='#77939f';g.textAlign='left';
  const skip=S<7?16:S>20?4:8;
  for(let a=Math.ceil(l/skip)*skip;a<r;a+=skip)g.fillText(a,Xp(a)+2,12);
  for(let a=Math.ceil(t/skip)*skip;a<b;a+=skip)g.fillText(a,4,Yp(a)-2);
 }
}
function arrow(x,y,d,b,color){
 g.save();g.translate(x,y);g.rotate(d*Math.PI/8);
 g.strokeStyle=color;g.lineWidth=Math.max(.85,b*.14);g.beginPath();g.moveTo(-b*.3,b*.18);g.lineTo(0,-b*.17);g.lineTo(b*.3,b*.18);g.stroke();g.restore()
}
function item(e){
 const x=Xp(e.x),y=Yp(e.y),w=e.w*S,h=e.t*S,a=x-w/2,b=y-h/2,clr=style(e),on=e.s===phase;
 if(a>W||b>H||a+w<0||b+h<0)return;
 const hot=focusK&&e.k===focusK&&on;
 if(focusK&&!hot)g.globalAlpha=.32;
 if(e.id===9){
  g.fillStyle=on?'#e7963d':'#49aa9a';g.fillRect(a-.1,b-.1,S+.25,S+.25);
  if(S>5){g.fillStyle=on?'#533d26':'#1a4947';g.fillRect(a+.1*S,b+.1*S,.8*S,.8*S);arrow(x,y,e.d,S*.86,on?'#ffc472':'#84edcf')}
 }else if(e.id===6){
  const u=Math.max(2.4,.74*S);box(x-u/2,y-u/2,u,u,2,'#483622',clr,1.3);
  if(S>15)icon(e.k,x,y,S*.98)
 }else if(e.id===10||e.id===4){
  const d=(e.d+8)%16;
  box(a+.03*S,b+.03*S,S*.94,S*.94,1,S<6?clr:'#1a252c',clr,.75);
  if(S>17)icon(e.k,x,y,S*.83);
  if(S>4)arrow(x,y+(d===0?-1:d===8?1:0)*S*.22*S/Math.max(15,S),d,S*.9,S>17?'#fff':clr)
 }else{
  const p=Math.min(1,S*.055);
  box(a+p,b+p,w-2*p,h-2*p,Math.min(4,S*.17),on?'#48341f':'#143a39',clr,Math.min(1.7,S*.13));
  if(Math.min(w,h)>8.5)icon(e.k,x,y,Math.min(w,h)*.88);
  else if(e.id===5){g.fillStyle='#d69b58';g.fillRect(x-w*.25,y-h*.25,w*.5,h*.5)}
  if([8,12,13].includes(e.id)&&S>3){
   const dx=e.d===4?1:e.d===12?-1:0,dy=e.d===8?1:e.d===0?-1:0;
   const xx=x+w*dx*.36,yy=y+h*dy*.36;
   const u=Math.min(16,S*.85);box(xx-u/2,yy-u/2,u,u,1,'#122028');arrow(xx,yy,e.d,u,'#fff')
  }
 }
 g.globalAlpha=1;
 if(hot||pin===e){const lineCol=pin===e?'#ffffff':'#fff496';box(a-1,b-1,w+2,h+2,2,null,lineCol,2)}
}
function drawLinks(){
 for(const e of active)if(e.id===13&&e.h==='input'){
  const d=e.d===4?1:0,t=d?0:-1;
  g.setLineDash([S*.2,S*.18]);line(Xp(e.x),Yp(e.y),Xp(e.x+2*d),Yp(e.y+2*t),style(e),Math.max(1,S*.15));g.setLineDash([])
 }
 if(!wires)return;
 for(const [x,y,a,b] of D.wires[phase-1]){
  const n=occupied.get(key(Math.floor(x),Math.floor(y))),o=occupied.get(key(Math.floor(a),Math.floor(b)));
  const c=n?.s===phase||o?.s===phase?'#ffc578cb':'#78dbc897';
  line(Xp(x),Yp(y),Xp(a),Yp(b),'#0c171e9a',2.9);line(Xp(x),Yp(y),Xp(a),Yp(b),c,1.15)
 }
}
function tags(){
 tagAreas=[];if(!labels||S>26||focusK)return;
 const narrow=W<570;
 const marks=[[1,20,-42,6,-5,'Centrale','plant'],[1,26,-26,6,0,'Laboratoire','plant'],
 [3,42,36,-9,-9,'Fer','mines'],[4,20,73,-7,-7,'Cuivre','mines'],
 [2,30,94,12,4,'Charbon','mines'],[6,14,54,-7,-7,'Pierre','mines'],
 [3,81,33,7,-10,phase===6?'24 fours · fer':'4 fours · fer','rows'],
 [4,81,61,8,-11,phase===6?'12 fours · cuivre':'2 fours · cuivre','rows'],
 [6,84,75,8,11,'4 fours · briques','rows'],[5,68,0,9,0,'Charbon → centrale','all']];
 for(const [n,x,y,dx,dy,title,go] of marks){
  if(n>phase||Xp(x)<0||Xp(x)>W||Yp(y)<0||Yp(y)>H)continue;
  const v=phase===6&&go==='rows'?gold:n===phase?gold:teal;
  g.textAlign='left';g.font='600 '+(narrow?12:14)+'px Body, sans-serif';
  let w=g.measureText(title).width+27,h=narrow?23:27,
    a=Math.max(10,Math.min(W-w-12,Xp(x+dx)-w*.45)),b=Math.max(17,Math.min(H-h-20,Yp(y+dy)-h*.5));
  if((a+w>W-53&&b<136)||(a+w>W-mini.clientWidth-15&&b+h>H-mini.clientHeight-20)||tagAreas.some(p=>a<p.a+p.w+3&&a+w+3>p.a&&b<p.b+p.h+3&&b+h+3>p.b))continue;
  line(Xp(x),Yp(y),a+w*.5,b+h*.5,v+'9a',1);
  box(a,b,w,h,4,'#102029f7',v+'99');g.fillStyle=v;g.beginPath();g.arc(a+10,b+h/2,3,0,Math.PI*2);g.fill();
  g.fillStyle='#eff7f7';g.fillText(title,a+18,b+h/2+4.5);tagAreas.push({a,b,w,h,go,x,y})
 }
}
function miniMap(){
 const w=mini.clientWidth,h=mini.clientHeight,k=Math.min(w/176,h/182);
 m.fillStyle='#0a141c';m.fillRect(0,0,w,h);m.save();const a=w/2-75*k,b=h/2-25*k;
 miniInfo={k,a,b};m.translate(a,b);m.scale(k,k);
 for(const [id,x,y] of D.terrain)if(id!==4&&id!==5){m.fillStyle=colors[id];m.fillRect(x,y,1.55,1.55)}
 for(const e of active){m.fillStyle=style(e);m.fillRect(e.a,e.b,Math.max(2,e.w),Math.max(2,e.t))}
 m.restore();m.strokeStyle='#f1f6fc';m.lineWidth=1;m.fillStyle='#d0f2ff13';
 let l=Math.max(1,Cx(0)*k+a),t=Math.max(1,Cy(0)*k+b),r=Math.min(w-1,Cx(W)*k+a),z=Math.min(h-1,Cy(H)*k+b);
 if(l<r&&t<z){m.fillRect(l,t,r-l,z-t);m.strokeRect(l,t,r-l,z-t)}
}
function draw(){
 if(!W||!H)return;
 world();drawLinks();for(const e of active)item(e);tags();miniMap();$('rescue').hidden=true;
 $('pointer').textContent='X '+Math.floor(X)+'   Y '+Math.floor(Y)+'  ·  '+S.toFixed(1)+' px/case'
}
const pt=e=>{let b=map.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
const pointers=new Map();let start=null,dragged=false,prevGap=0;
function hit(x,y){const k=key(Math.floor(Cx(x)),Math.floor(Cy(y)));return occupied.get(k)||terrain.get(k)||rocks.get(k)}
function gap(){const [a,b]=[...pointers.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]}
map.onpointerdown=e=>{
 map.setPointerCapture(e.pointerId);const p=pt(e);pointers.set(e.pointerId,p);
 if(pointers.size===1){start=p;dragged=false}else{prevGap=gap()[0];dragged=true}
};
map.onpointermove=e=>{
 const p=pt(e),[x,y]=p,old=pointers.get(e.pointerId);
 if(old){
  pointers.set(e.pointerId,p);
  if(pointers.size===2){let [d,a,b]=gap();if(prevGap>0)zoom(d/prevGap,a,b);prevGap=d;return}
  if(!dragged&&Math.hypot(start[0]-x,start[1]-y)<4)return;
  dragged=true;free();X-=(x-old[0])/S;Y-=(y-old[1])/S;redraw();return
 }
 const a=hit(x,y),tt=$('tip');$('pointer').textContent='X '+Math.floor(Cx(x))+'   Y '+Math.floor(Cy(y))+'  ·  '+S.toFixed(1)+' px/case';
 if(!a||e.pointerType==='touch'||pin){tt.hidden=true;return}
 tt.innerHTML=card(a);tt.hidden=false;tt.style.left=Math.max(5,Math.min(W-tt.offsetWidth-5,x+15))+'px';tt.style.top=Math.max(5,Math.min(H-tt.offsetHeight-5,y+15))+'px'
};
map.onpointerup=e=>{
 pointers.delete(e.pointerId);if(dragged||pointers.size)return;
 const [x,y]=pt(e),tag=tagAreas.find(p=>x>=p.a&&x<p.a+p.w&&y>=p.b&&y<p.b+p.h);
 if(tag){free();unpin();fit([tag.x-12,tag.y-9,tag.x+12,tag.y+9]);return}
 const a=hit(x,y);inspect(a);if(a&&!a.res&&S<8){free();S=16;X=a.x;Y=a.y;redraw()}
};
map.onpointercancel=e=>pointers.delete(e.pointerId);map.onpointerleave=()=>$('tip').hidden=true;
map.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.min(.55,Math.max(-.55,-e.deltaY*.0025))),...pt(e))};
map.onkeydown=e=>{
 const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
 if(v){e.preventDefault();free();X+=v[0]*52/S;Y+=v[1]*52/S;redraw()}
 if(e.key==='+'||e.key==='=')zoom(1.5);if(e.key==='-')zoom(1/1.5);if(e.key==='0')view('all');if(e.key==='Escape')unpin()
};
mini.onclick=e=>{const {a,b,k}=miniInfo;unpin();free();X=(e.offsetX-a)/k;Y=(e.offsetY-b)/k;redraw()};


function toast(t){clearTimeout(toolTimer);$('toast').hidden=false;$('toast').textContent=t;toolTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function pop(title,body){$('content').innerHTML='<h2>'+title+'</h2>'+body;$('dialog').showModal()}
$('copy').onclick=async()=>{
 const code=D.codes[phase-1];
 try{await navigator.clipboard.writeText(code);toast('Plan copié · Colle-le dans « Importer une chaîne » dans Factorio.')}
 catch{pop('Copier le plan','<p>Copie la chaîne sélectionnée, puis importe-la dans Factorio.</p><textarea id="code" readonly aria-label="Chaîne du plan">'+code+'</textarea>');$('code').focus();$('code').select()}
};
$('book').onclick=()=>{
 const link=document.createElement('a'),url='nauvis-plans.txt';
 link.href=url;link.download='Nauvis-plan-2D.txt';document.body.append(link);link.click();link.remove();
 toast('Classeur de six plans · Importe tout le texte du fichier dans Factorio.')
};
$('help').onclick=()=>pop('Poser les six plans',`<p><b>1. Carte de départ.</b> Charge la sauvegarde Nauvis 14400056 de l’Atlas. Ne recrée pas la carte avec la graine. Depuis la 2.1, le jeu place autrement les gisements de départ et le plan tomberait à côté. <a href="Nauvis-14400056.zip" download>Télécharger la sauvegarde</a> Explore la rive et les minerais au sud.</p>
<p><b>2. Importation.</b> Copie un plan ou tout le contenu du fichier du classeur. Choisis « Importer une chaîne » dans la barre de raccourcis de Factorio. Sans robots, les fantômes servent de modèles à construire à la main.</p>
<p><b>3. Calage.</b> Garde le nord en haut et la grille absolue de 256 × 256 cases. Pointe près de l’origine (0, 0), sans rotation ni miroir. Avant de poser, vérifie que la pompe est au sud du lac en (11, −40) et que la première chaudière occupe les cases (19, −38) à (21, −37).</p>
<p><b>4. Extension.</b> Chaque plan reprend les phases précédentes. Superpose-le sur la même grille et vérifie que la pompe et la chaudière se recouvrent. Si elles sont décalées, annule la pose. Dégage les arbres et rochers indiqués avant de prolonger les lignes. Les coffres sont vides à la pose.</p>
<p>« Vue globale » conserve le même cadrage pour comparer les six phases. « Zone active » suit les ajouts. La mini-carte permet de changer de secteur. Les cases cochées sont enregistrées localement si le navigateur le permet.</p>`);
$('method').onclick=()=>pop('Mesures et limites',`<p><b>Space Age 2.0.77, Nauvis 14400056.</b> Ressources à 100 % de fréquence, 200 % de taille et 300 % de richesse. Falaises désactivées et mode sans ennemis. Les machines sont de qualité normale, sans modules.</p>
<p><b>Vérification géométrique.</b> Le moteur a importé le classeur et les six chaînes individuelles. Les noms, positions et orientations des pages concordent. Les 163 liaisons électriques de la dernière phase sont inscrites dans le plan. Un script a posé les machines à leurs coordonnées sur une copie de la carte, en conservant les constructions existantes. Deux obstacles ont été dégagés. La pose au curseur reste à vérifier dans ta partie.</p>
<p><b>Jalon 1.</b> Départ avec les quatre premières phases déjà bâties et 150 charbons dans chacun des trois coffres de combustible. Entre la 4ᵉ et la 9ᵉ minute, les fours ont produit 301 plaques de fer et 150 de cuivre. Les coffres ont reçu 298 et 150 plaques. Le reste est en transit.</p>
<p><b>Jalon 2.</b> À la 9ᵉ minute, extension du réseau et remplissage des cinq coffres à 150 charbons. À la 16ᵉ, ajout des derniers ateliers. Sur les fenêtres de dix minutes décalées d’une minute, entre la 20ᵉ et la 41ᵉ minute depuis le départ, les fours ont produit de 4 490 à 4 501 plaques de fer, de 2 247 à 2 253 plaques de cuivre et de 598 à 602 briques.</p>
<p><b>Portée du test.</b> Le laboratoire reste au repos pendant les relevés. 1,8 et 3,6 MW sont des capacités installées. Le test ne mesure ni le temps de construction ni la consommation d’une partie complète. Les outils thermiques mobiles du démarrage ne sont pas inclus. Les quatre foreuses de charbon couvrent ici la vapeur et les fours.</p><p>Icônes de référence de Factorio © Wube Software. Plan indépendant, sans connexion au jeu.</p>`);
let initial=1;try{const remembered=Number(localStorage.getItem("atlas14400056.phase"));if(Number.isInteger(remembered)&&remembered>=1&&remembered<=6)initial=remembered}catch{} const args=new URLSearchParams(location.search);
const pagePhase=Number(args.get('phase'));
if(Number.isInteger(pagePhase)&&pagePhase>=1&&pagePhase<=6)initial=pagePhase;
else if(args.get('jalon')==='2'&&initial<5)initial=5;
else if(args.get('jalon')==='1'&&initial>4)initial=1;
setPhase(initial);
resize();
if(window.ResizeObserver)new ResizeObserver(resize).observe($('space'));
else window.addEventListener('resize',resize);
if(document.fonts)document.fonts.ready.then(redraw);
