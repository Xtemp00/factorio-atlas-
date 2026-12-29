from pathlib import Path
import math,base64,json,zlib,collections
root=Path(__file__).resolve().parents[1]
source=(root/'dist/dataset.js').read_text(encoding='utf8').split('=',1)[1]
datasets=json.JSONDecoder().raw_decode(source)[0]
db,mach=datasets[3:5]
out=root/'build'
out.mkdir(exist_ok=True)
def code(data):
 return '0'+base64.b64encode(zlib.compress(json.dumps(data,separators=(',',':'),ensure_ascii=False).encode(),9)).decode()
version=2*2**48+77*2**16
items=[]
def line(id,stages,key,m,n,name,fast=False):
 e=[];inputs=[]
 def add(k,x,y,d=0,**params):
  e.append(dict(entity_number=len(e)+1,name=k,position=dict(x=x,y=y),direction=d,**params))
 def belt(x,y,d=4):add('transport-belt',x+.5,y+.5,d)
 def port(key,x,y):inputs.append([key,x,y])
 r=db[key]
 furnace=m in ['stone-furnace','steel-furnace']
 fluids='electric-furnace'==m
 if key=='power':
  add('boiler',3.5,11)
  add('steam-engine',3.5,7.5);add('steam-engine',3.5,2.5)
  add('pipe',1.5,11.5);add('burner-inserter',3.5,12.5,8);add('wooden-chest',3.5,13.5)
  add('small-electric-pole',5.5,2.5);add('small-electric-pole',5.5,7.5)
  port('water',1,11);port('coal',3,13)
  output=['electricity',5,7]
  rate=1.8
 else:
  feeds=list(r[2])+(['coal'] if furnace else [])
  if len(feeds)==3: feeds.sort(key=lambda k:-r[2][k])
  w=2 if furnace else 3;gap=w+1
  end=5+n*gap
  for x in range(end+1):belt(x,2)
  if len(feeds)>1:
   for y in [0,1]:belt(1,y,8)
   for y in [4,3]:belt(1,y,0)
   port(feeds[0],1,0);port(feeds[1],1,4)
  else:port(feeds[0],0,2)
  if len(feeds)>2:
   for x in range(4,end+1):belt(x,1)
   port(feeds[2],4,1)
  for x in range(4,end+1):belt(x,5+w)
  for i in range(n):
   x=5+i*gap
   add(m,x+w/2,4+w/2,**({} if furnace or fluids else dict(recipe=key)))
   add('inserter' if not fast else 'fast-inserter',x+.5,3.5)
   if furnace and key=="stone-brick":add("inserter",x+1.5,3.5)
   if len(feeds)>2:add('long-handed-inserter',x+1.5,3.5)
   if m.startswith('assembling') and key in ['iron-gear-wheel','advanced-circuit','copper-cable','electronic-circuit','firearm-magazine','low-density-structure','transport-belt','inserter','rail','rocket']:add('inserter' if not fast else 'fast-inserter',x+2.5,3.5)
   if m.startswith('assembling') and len(feeds)<3 and key in ['iron-gear-wheel','electronic-circuit','firearm-magazine']:add('inserter',x+1.5,3.5)
   add('inserter' if not fast else 'fast-inserter',x+.5,4.5+w)
   if key in ['iron-gear-wheel','copper-cable','electronic-circuit','transport-belt','rail','inserter']:add('inserter',x+1.5,4.5+w)
   if key in ['copper-cable','transport-belt','rail']:add('inserter',x+2.5,4.5+w)
  for i in range(n+1):add('small-electric-pole',4.5+i*gap,4.5 if furnace else 5.5)
  output=[key,end,5+w]
  rate=n*mach[m]['speed']/r[1]*r[3][key]
 b=dict(item='blueprint',version=version,label='Atlas · '+name,entities=e)
 items.append(dict(id=id,stages=stages,key=key,m=m,n=n,name=name,inputs=inputs,output=output,rate=rate,bp=b,str=code(dict(blueprint=b))))
stone='stone-furnace';steel='steel-furnace';am1='assembling-machine-1';am2='assembling-machine-2';am3='assembling-machine-3'
db['power']=[]
line('vapeur',[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20],'power','boiler',1,'Vapeur · 1 chaudière et 2 moteurs')
for k,label,l in [('iron-plate','Fer',[4,24]),('copper-plate','Cuivre',[2,12]),('stone-brick','Briques',[4])]:
 for n in l:line(k+str(n),([2] if k=='stone-brick' else [1,3,4,5] if n<5 else [2,4,5]),k,stone,n,label+' · '+str(n)+' fours en pierre')
line('acier',[9,10,12,13,14,15,16,20,30,31,32],'steel-plate',steel,8,'Acier · 8 fours en acier')
line('fonte',[6,7,9,10,12,13,14,15,16,18,20,30,31,32],'iron-plate',steel,12,'Fer · 12 fours en acier')
line('cuivre',[7,9,10,12,13,14,15,16,18,20,30,31,32],'copper-plate',steel,12,'Cuivre · 12 fours en acier')
line('rouge',[3],'automation-science-pack',am1,5,'Rouge · 5 assembleurs 1')
line('gear',[3,4,5],'iron-gear-wheel',am1,1,'Engrenages · 1 assembleur 1')
line('cable',[4,5],'copper-cable',am1,2,'Câbles · 2 assembleurs 1')
line('tapis',[4,5],'transport-belt',am1,1,'Convoyeurs · 1 assembleur 1')
line('bras',[4,5],'inserter',am1,1,'Bras · 1 assembleur 1')
line('r1',[5],'automation-science-pack',am1,10,'Rouge · 10 assembleurs 1')
line('v1',[5],'logistic-science-pack',am1,12,'Verte · 12 assembleurs 1')
line('rail',[6,31],'rail',am2,1,'Rails · 1 assembleur 2')
line('moteurs',[9,10,12,14,16,32],'engine-unit',am2,14,'Moteurs · 14 assembleurs 2')
line('rouges',[9,10,12,13,14,15,16,20,31,32],'advanced-circuit',am2,12,'Circuits rouges · 12 assembleurs 2')
for k,n,lab,s in [('automation',7,'Rouge',10),('logistic',8,'Verte',10),('chemical',17,'Bleue',10),('space',4,'Spatiale',17),('military',7,'Militaire',30),('utility',10,'Jaune',32)]:
 line(k,[s],k+'-science-pack',am2,n,lab+' · '+str(n)+' assembleurs 2')
line('munitions',[18,19,30,47,48,49],'firearm-magazine',am2,2,'Chargeurs · 2 assembleurs 2',True)
line('nuances',[31],'productivity-module',am2,7,'Modules P1 · 7 assembleurs 2')
line('ciment',[30,31,14],'stone-brick',steel,6,'Briques · 6 fours en acier')
for k,n,lab in [('automation',4,'Rouge'),('logistic',5,'Verte'),('chemical',10,'Bleue'),('military',4,'Militaire'),('utility',6,'Jaune'),('space',5,'Spatiale')]:
 line(k+'3',([33,52] if k!='space' else [53]),k+'-science-pack',am3,n,lab+' · '+str(n)+' assembleurs 3')
line('ferfour',[33,38,46,47,50,52,53],'iron-plate','electric-furnace',12,'Fer · 12 fours électriques')
line('cuivrefour',[33,38,46,47,50,52],'copper-plate','electric-furnace',12,'Cuivre · 12 fours électriques')
line('acier12',[6],'steel-plate',steel,12,'Acier · 12 fours en acier')
line('circuits1',[4,5],'electronic-circuit',am1,2,'Circuits verts · 2 assembleurs 1',True)
def green():
 e=[]
 def add(k,x,y,d=0,**params):
  e.append(dict(entity_number=len(e)+1,name=k,position=dict(x=x+.5,y=y+.5),direction=d,**params))
 for x in range(2,15):
  for y in [2,12,13]:add('transport-belt',x,y,4)
 for x in [5,8,11]:
  add('assembling-machine-2',x,5,recipe='copper-cable')
  add('fast-inserter',x if x!=8 else 7,3)
 for x in [6,10]:
  add('assembling-machine-2',x,9,recipe='electronic-circuit')
  for dx in [-1,0,1]:
   add('fast-inserter',x+dx,7)
   add('fast-inserter' if not dx else 'long-handed-inserter',x+dx,11,0 if not dx else 8)
 for x in [4,8,12]:
  for y in [3,7,11]:add('small-electric-pole',x,y)
 name='Circuits verts · 3 câbles vers 2 circuits'
 b=dict(item='blueprint',version=version,label='Atlas · '+name,entities=e)
 items.append(dict(id='verts',stages=[7,9,10,12,13,14,15,16,20,31,32],key='electronic-circuit',m=am2,n=2,name=name,inputs=[['copper-plate',2,2],['iron-plate',2,13]],output=['electronic-circuit',14,12],rate=3,bp=b,str=code(dict(blueprint=b))))
green()

book=dict(item='blueprint-book',label='Atlas · Ateliers de départ',version=version,active_index=0,blueprints=[dict(index=i,blueprint=v['bp']) for i,v in enumerate(items)])
(out/'Atlas-39-plans.txt').write_text(code(dict(blueprint_book=book)))
(out/'lines.json').write_text(json.dumps(items))
print(len(items),len(book['blueprints']))
