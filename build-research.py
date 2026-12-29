"""Rebuild the campaign's unlock index for Space Age 2.1.28.

    python3 tools/extract.py PATH_TO/factorio-data
    python3 build-research.py build/data-2.1.28.json [PATH_TO_FACTORIO]

With a local installation, technology titles come from the French locale files.
Without it, the titles already published in dist/tech-data.js are reused.
"""
from pathlib import Path
import json
import math
import subprocess
import sys

VERSION = '2.1.28'
root = Path(__file__).parent
raw = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
assert raw.get('version', VERSION) == VERSION
T, R = raw['technology'], raw['recipe']
published = (root/'dist/tech-data.js').read_text(encoding='utf-8').split(']=',1)[1]
fr = {k:t['title'] for k,t in json.JSONDecoder().raw_decode(published)[0][0].items()}
# Added in 2.1. Its French title is ours until the script runs with a local installation.
fr.setdefault('stellar-discovery-solar-system-edge','Limite du système solaire')
if len(sys.argv)>2:
    home = Path(sys.argv[2])
    fr = {}
    for mod in ['base','quality','elevated-rails','space-age']:
        assert json.loads((home/'data'/mod/'info.json').read_text())['version']==VERSION
        for file in (home/'data'/mod/'locale/fr').glob('*.cfg'):
            section=''
            for line in file.read_text(encoding='utf-8').splitlines():
                if line.startswith('['):
                    section=line.strip()[1:-1]
                elif '=' in line and section=='technology-name':
                    key,name=line.split('=',1)
                    fr[key]=name
    fr['electric-energy-accumulators']=fr['electric-energy-accumulators-1']
def title(k):
    if k in fr: return fr[k]
    base,n=k.rsplit('-',1)
    return fr[base]+' '+n

stages=json.loads(subprocess.check_output(['node','-e',"""
const fs=require('node:fs');
eval(fs.readFileSync('dist/dataset.js','utf8')+
 '\\nconsole.log(JSON.stringify([core,core.slice(0,51).concat(legendary)]))');
"""],cwd=root))
# These objectives supplement the recipes and machines already present in each test.
# 'after' technologies become possible as the first batches/outputs become available.
before={
    1:'steam-power electronics automation-science-pack electric-mining-drill',
    2:'logistics',3:'automation',5:'logistic-science-pack',
    6:'advanced-material-processing automated-rail-transportation',
    7:'logistics-2',8:'oil-processing',11:'fluid-handling circuit-network',
    12:'construction-robotics logistic-robotics',14:'rocket-silo',
    15:'rocket-silo',16:'space-platform solar-energy advanced-material-processing-2',
    17:'space-science-pack',18:'gun-turret',19:'planet-discovery-fulgora gun-turret circuit-network solar-energy',
    20:'rocket-silo planet-discovery-fulgora',21:'recycling electric-energy-accumulators',
    22:'space-platform-thruster holmium-processing electromagnetic-plant',
    23:'recycling',24:'electromagnetic-science-pack',
    25:'agriculture yumako jellynut biochamber bioflux',
    26:'bioflux',27:'biochamber',28:'agricultural-science-pack',29:'carbon-fiber',
    30:'military-science-pack',31:'production-science-pack',32:'utility-science-pack',
    33:'automation-3',34:'calcite-processing tungsten-carbide foundry big-mining-drill',
    35:'foundry',36:'tungsten-steel',37:'metallurgic-science-pack',
    38:'heating-tower rocket-turret advanced-asteroid-processing asteroid-reprocessing planet-discovery-aquilo',
    39:'heating-tower planet-discovery-aquilo',40:'heating-tower lithium-processing',
    41:'heating-tower cryogenic-plant',42:'heating-tower',43:'heating-tower cryogenic-science-pack',
    44:'heating-tower quantum-processor',45:'heating-tower railgun',
    48:'rocket-turret railgun planet-discovery-aquilo',
    49:'rocket-turret railgun space-platform-thruster stellar-discovery-solar-system-edge',
    50:'uranium-mining uranium-processing captivity biter-egg-handling biolab',51:'promethium-science-pack quantum-processor',
    53:'space-platform',54:'recycling',55:'agriculture',56:'foundry',57:'heating-tower',58:'heating-tower',
    59:'promethium-science-pack quantum-processor',60:'rocket-silo',
}
after={
    5:'steel-processing automation-2 electric-energy-distribution-1 railway',
    10:'advanced-oil-processing lubricant robotics',15:'space-platform',
    18:'space-platform-thruster electric-energy-accumulators planet-discovery-fulgora',
    21:'holmium-processing',23:'electromagnetic-science-pack',
    24:'landfill planet-discovery-gleba',25:'heating-tower',
    26:'artificial-soil bacteria-cultivation bioflux-processing',30:'physical-projectile-damage-3 stronger-explosives-2',
    32:'automation-3',33:'planet-discovery-vulcanus',
    36:'metallurgic-science-pack',37:'turbo-transport-belt',
    40:'cryogenic-plant',41:'cryogenic-science-pack',43:'quantum-processor',44:'fusion-reactor',
    48:'stellar-discovery-solar-system-edge',
}
# Unlock alternatives are OR, e.g. choose the early power-distribution unlock for iron sticks.
unlocks={}
for k,t in T.items():
    for effect in t.get('effects',[]):
        if effect['type']=='unlock-recipe':
            unlocks.setdefault(effect['recipe'],k)
unlocks.update({'iron-stick':'electric-energy-distribution-1','heat-pipe':'heating-tower','steam-turbine':'heating-tower','heat-exchanger':'heating-tower'})
# Mining operations are not recipes. Their drills are independently checked.
mining={'iron-ore-mining','copper-ore-mining','coal','stone','tungsten-ore','calcite','scrap'}
def unique(ids):
    return list(dict.fromkeys(ids))
def needs(k):
    t=T[k]
    return unique(t.get('prerequisites',[])+[s for s,n in t.get('unit',{}).get('ingredients',[])])
def closure(ids):
    out=[]
    def visit(k):
        if k not in out:
            for prev in needs(k): visit(prev)
            out.append(k)
    for k in ids: visit(k)
    return out

book={}
index={}
plans=[]
for legendary,route in enumerate(stages):
    compiled=[]
    past=set()
    for i,stage in enumerate(route,1):
        template=i if i<52 else 52+(i-52)%9
        first=before.get(template,'').split()
        if legendary and i>=52: first+=['legendary-quality','productivity-module-3']
        for recipe,machine,*rest in stage[6]:
            for k in [machine,recipe]:
                if k in mining: continue
                assert k in R,k
                if k in unlocks: first.append(unlocks[k])
                else: assert R[k].get('enabled',True),k
                index[k]=unlocks.get(k)
        first=unique(first)
        later=after.get(template,'').split()
        earlier=closure(first)
        all_ids=closure(first+later)
        new=[k for k in all_ids if k not in past]
        for k in new:
            t=T[k]
            entry={'title':title(k),'needs':t.get('prerequisites',[])}
            if 'unit' in t:
                u=t['unit']
                assert all(n==1 for s,n in u['ingredients'])
                entry.update(count=u['count'],seconds=u['time'],packs=[s for s,n in u['ingredients']])
            else:entry['trigger']=t['research_trigger']
            book[k]=entry
        compiled.append(dict(first=[k for k in new if k in earlier],later=[k for k in new if k not in earlier],direct=unique(first+later)))
        past.update(all_ids)
        if (not legendary and i<=51) or (legendary and i==52): print(i,' '.join(k for k in new if k in earlier),'|',' '.join(k for k in new if k not in earlier))
    plans.append(compiled)
assert plans[0][:51]==plans[1][:51] and len(stages[0])==114
# Expand the recipes for the initial build, keeping all spare parts within each batch.
def starter_cost(parts):
    remaining = dict(parts)
    raw_keys = ['iron-plate','copper-plate','stone','wood']
    while True:
        key = next((k for k,n in remaining.items() if n>0 and k not in raw_keys), None)
        if not key: return [remaining.get(k,0) for k in raw_keys]
        r = R[key]
        count = r['results'][0]['amount']
        batches = math.ceil(remaining[key]/count)
        remaining[key] -= batches*count
        for item in r['ingredients']:
            k=item['name']
            remaining[k]=remaining.get(k,0)+item['amount']*batches

starter = [starter_cost(items) for items in [
    {'offshore-pump':1,'boiler':1,'steam-engine':2,'small-electric-pole':20},
    {'lab':1},{'automation-science-pack':25},{'electric-mining-drill':4},{'stone-furnace':6}
]]
assert list(map(sum,zip(*starter)))==[251,68,35,10]
data=[book,index,plans[0],plans[1][51:],starter]
header='// Space Age '+VERSION+' · generated by build-research.py\nconst [techBook,recipeUnlock,routeTech,qualityTech,starterCosts]='
(root/'dist/tech-data.js').write_text(header+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print(len(book),'research entries')
