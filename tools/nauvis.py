from pathlib import Path
import math,base64,json,zlib,collections
V=2*2**48+77*2**16
def code(d):return '0'+base64.b64encode(zlib.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),9)).decode()
root=Path(__file__).resolve().parents[1]
out=root/'build'
with (out/'lines.json').open() as f:
 records=json.load(f)
previous=json.JSONDecoder().raw_decode((root/'dist/nauvis-data.js').read_text(encoding='utf8').split('=',1)[1])[0]
lines={l['id']:l['bp']['entities'] for l in records}
titles=['La rive et le labo','Le charbon','La ligne de fer','La ligne de cuivre','Le réseau de combustible','La grande fonderie']
size={'boiler':(3,2),'steam-engine':(3,5),'electric-mining-drill':(3,3),'stone-furnace':(2,2),'lab':(3,3),'splitter':(2,1)}
occ={}; ev=[]; stages=[]; hints=[]
def add(k,x,y,d=0,h='',**extra):
 w,t=size.get(k,(1,1)); a,b=x-w/2,y-t/2
 assert a==int(a) and b==int(b)
 e=dict(name=k,position=dict(x=x,y=y),direction=d,**extra)
 for c in range(int(a),int(a+w)):
  for r in range(int(b),int(b+t)):
   if (c,r) in occ:
    if occ[c,r]==e:return
    raise ValueError((c,r,occ[c,r],e))
   occ[c,r]=e
 ev.append(e); stages.append(phase); hints.append(h)
def one(k,x,y,d=0,h='',**extra):add(k,x+.5,y+.5,d,h,**extra)
def pole(x,y):one('small-electric-pole',x,y)
def belt(x,y,d):one('transport-belt',x,y,d)
def turn(x,y,x1,y1):
 assert (x==x1)^(y==y1)
 return (4 if x1>x else 12) if x!=x1 else (8 if y1>y else 0)
def path(*pts,d=None):
 for (x,y),(xx,yy) in zip(pts,pts[1:]):
  di=turn(x,y,xx,yy)
  while (x,y)!=(xx,yy):
   belt(x,y,di); x+=(xx>x)-(xx<x);y+=(yy>y)-(yy<y)
 if d!=None:belt(*pts[-1],d)
def group(id,x,y,h=''):
 for e in lines[id]:
  add(e['name'],x+e['position']['x'],y+e['position']['y'],e['direction'],h if e['name']=='stone-furnace' else '')
def mine(x,y,d,h):one('electric-mining-drill',x,y,d,h)
def found(t,n,y,h):
 group(t+str(n),70,y,h)
 one('inserter',71,y+5,8);one('wooden-chest',71,y+6,h='Charbon · '+h)
 pole(72,y+5)
 for j in range(n):
  x=76+j*3
  one('inserter',x,y+8,0); one('wooden-chest',x,y+9,h='Sortie · '+h)
  if j%2:pole(x-1,y+8)
phase=1
one('offshore-pump',11,-40,0)
for y in [-39,-38]:one('pipe',11,y)
for x in range(11,19):one('pipe',x,-37)
group('vapeur',17,-48)
for y in [-35,-28]:pole(24,y)
one('lab',26,-26)
phase=2
for y in list(range(-21,64,7))+[70,77,84,90]:pole(28 if y>=70 else 26,y)
mine(30,93,4,'Charbon')
path((32,93),(32,89))
one('inserter',33,90,12);one('wooden-chest',34,90,h='Réserve de charbon')
pole(34,91)
phase=3
for x in [33,40,47,54,61,67]:pole(x,32)
pole(40,35);pole(48,35);pole(30,32)
for x in [42,46]:mine(x,35,4 if x==42 else 12,'Fer')
path((44,35),(44,26),(71,26),(71,28))
found('iron-plate',4,28,'Fer')
phase=4
mine(20,73,4,'Cuivre');pole(18,73);pole(23,70)
path((22,73),(22,65),(65,65),(65,54),(71,54),(71,56))
for x in [33,40,47,54,61,67]:pole(x,61)
found('copper-plate',2,56,'Cuivre')
phase=5
one('wooden-chest',71,76,h='Charbon · Briques')
group('vapeur',23,-48)
for x in [22,23]:one('pipe',x,-37)
for x in [20,26]:
 one('inserter',x,-34,8);pole(x+1,-34)
for x,y in [(34,93),(30,96),(34,96)]:mine(x,y,4 if x==30 else 12,'Charbon')
pole(30,98);pole(34,98);pole(28,94)
path((32,96),(32,89),(68,89),(68,79))
pole(66,67);pole(69,73)
for y in [70,56,28]:
 add('splitter',69,y+9.5)
 path((69,y+8),(71,y+8),d=0);one('inserter',71,y+7,8);pole(72,y+5)
 path((68,y+8),(68,y-1))
 for d,t in [(-1,'input'),(-3,'output')]:one('underground-belt',68,y+d,0,type=t)
 path((68,y-4),(68,{70:65,56:37,28:-33}[y]))
path((68,-33),(20,-33),d=12)
phase=6
for y in range(38,57,3):
 for x in [42,46]:
  if x==46 and y==56:continue
  mine(x,y,4 if x==42 else 12,'Fer')
path((44,56),(44,35))
for y in [41,47,53,56]:
 for x in [40,48]:pole(x,y)
pole(48,35);pole(40,35)
for y in [73,76,79,82]:
 for x in [20,24]:mine(x,y,4 if x==20 else 12,'Cuivre')
path((22,82),(22,73))
for y in [73,79,83]:
 for x in [18,26]:pole(x,y)
for y in [52,55]:
 for x in [12,16]:mine(x,y,4 if x==12 else 12,'Pierre')
for x in [10,18]:pole(x,54)
pole(22,54);pole(14,49)
path((14,52),(14,68),(21,68));one("underground-belt",21,68,4,type="input");one("underground-belt",23,68,4,type="output");path((24,68),(71,68),(71,70))
for x in [34,41,48,55,62,69]:pole(x,73)
found('iron-plate',24,28,'Fer')
found('copper-plate',12,56,'Cuivre')
found('stone-brick',4,70,'Briques')
blue=[]; data=[]; keys=[]
for i,(e,s,h) in enumerate(zip(ev,stages,hints)):
 if e["name"]=="wooden-chest" and e["position"]["x"]<73:e["bar"]=1 if e["position"]["x"]==34.5 else 3
 e['entity_number']=i+1
 if e['name'] not in keys:keys.append(e['name'])
 data.append([s,keys.index(e['name']),e['position']['x'],e['position']['y'],e['direction'],e.get('type',h)])
for i,title in enumerate(titles,1):
 b=dict(version=V,item='blueprint',label=f'Nauvis {i}/6 · '+title,entities=[e for s,e in zip(stages,ev) if s<=i])
 b['snap-to-grid']={'x':256,'y':256};b['absolute-snapping']=True;b['position-relative-to-grid']={'x':0,'y':0}
 loc={(e['position']['x'],e['position']['y']):e['entity_number'] for e in b['entities'] if e['name']=='small-electric-pole'}
 links=previous['wires'][i-1]
 b['wires']=[[loc[x,y],5,loc[a,c],5] for x,y,a,c in links]
 blue.append(dict(index=i-1,blueprint=b))
 print(i,len(b['entities']),collections.Counter(e['name'] for s,e in zip(stages,ev) if s==i))
book=code(dict(blueprint_book=dict(item='blueprint-book',version=V,label='Nauvis · 14400056 · Jalons 1 et 2',active_index=0,blueprints=blue)))
codes=[code(dict(blueprint=p['blueprint'])) for p in blue]
(out/'nauvis-plans.txt').write_text(book)
previous.update(keys=keys,data=data,size=size,book=book,codes=codes,titles=titles)
(out/'nauvis-data.js').write_text('const D='+json.dumps(previous,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
