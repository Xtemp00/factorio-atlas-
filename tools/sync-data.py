"""Compare l'Atlas aux données officielles, ou l'aligne dessus avec --write.

    python3 tools/extract.py CHEMIN/factorio-data
    python3 tools/sync-data.py build/data-2.1.28.json           # contrôle, code 1 si écart
    python3 tools/sync-data.py build/data-2.1.28.json --write   # mise à jour

Contrôle les recettes (durées, quantités, machines, productivité), le fret par
fusée, les machines et leur chauffage, la variante courte et les technologies.
"""
from pathlib import Path
import csv
import json
import math
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / 'dist/dataset.js'
FIELDS = ['core', 'legendary', 'fr', 'db', 'mach', 'en', 'cargo', 'books', 'sources', 'sprites']
# Recettes renommées par la 2.1, et ajouts avec leurs libellés.
RENAMED = {'molten-iron': 'iron-ore-melting', 'molten-copper': 'copper-ore-melting',
           'wood-processing': 'tree-seed'}
ADDED = {'landing-pad-unloading-bay': 'Landing pad unloading bay',
         'landing-pad-unloading-bay-recycling': 'Landing pad unloading bay recycling'}
FRENCH = {'iron-ore-melting': 'Fonte du minerai de fer', 'copper-ore-melting': 'Fonte du minerai de cuivre',
          'landing-pad-unloading-bay': 'Baie de déchargement de l’aire de réception'}
# Notations internes du calculateur, sans recette équivalente dans le jeu.
VIRTUAL = {'coal-liquefaction-steam-165', 'steam-condensation-steam-165', 'depleted-uranium-fuel-cell'}


def rows(value):
    return value if isinstance(value, list) else []


def average(p):
    n = p['amount'] if 'amount' in p else (p['amount_min'] + p['amount_max']) / 2
    if 'shared_probability' in p:
        n *= p['shared_probability']['max'] - p['shared_probability']['min']
    n *= p.get('independent_probability', p.get('probability', 1))
    return round(n + p.get('extra_count_fraction', 0), 9)


def tidy(n):
    return int(n) if n == int(n) else n


class Game:
    def __init__(self, path):
        self.raw = json.loads(Path(path).read_text(encoding='utf-8'))
        self.version = self.raw['version']
        self.machines = {k: m for t in ('assembling-machine', 'furnace', 'rocket-silo')
                         for k, m in self.raw[t].items()}
        self.items = {k: v for t, group in self.raw.items()
                      if t not in ('version', 'recipe', 'technology', 'fluid')
                      for k, v in group.items() if isinstance(v, dict) and v.get('stack_size')}
        self.memo = {}

    def recipe(self, k):
        r = self.raw['recipe'][k]
        inputs, outputs, catalyst = {}, {}, {}
        for p in rows(r.get('ingredients')):
            inputs[p['name']] = tidy(inputs.get(p['name'], 0) + p['amount'])
        for p in rows(r.get('results')):
            n = average(p)
            if n:
                outputs[p['name']] = tidy(round(outputs.get(p['name'], 0) + n, 9))
            # Sans valeur propre, la part exclue du bonus reprend celle des statistiques.
            skip = p.get('ignored_by_productivity', p.get('ignored_by_stats', 0))
            if skip and r.get('allow_productivity'):
                catalyst[p['name']] = tidy(min(skip, n))
        kinds = set(r.get('categories') or [r.get('category', 'crafting')])
        made_in = sorted(m for m, e in self.machines.items() if kinds & set(e['crafting_categories']))
        return dict(seconds=r.get('energy_required', .5), inputs=inputs, outputs=outputs,
                    catalyst=catalyst, machines=made_in, productivity=bool(r.get('allow_productivity')))

    def weight(self, k):
        """Poids en grammes, selon la règle par défaut documentée par Wube."""
        if k in self.memo:
            return self.memo[k]
        self.memo[k] = 100
        item = self.items.get(k)
        if not item:
            return 100
        if item.get('weight'):
            self.memo[k] = item['weight']
        elif k in self.raw['recipe'] and k in self.recipe(k)['outputs']:
            r = self.recipe(k)
            mass = sum(n * self.weight(i) for i, n in r['inputs'].items())
            if mass:
                w = mass / r['outputs'][k] * item.get('ingredient_to_weight_coefficient', .5)
                full = 1e6 / item['stack_size']
                stacks = 1e6 / w / item['stack_size']
                if not r['productivity'] and full >= w:
                    w = full
                elif stacks > 1:
                    w = 1e6 / math.floor(stacks) / item['stack_size']
                self.memo[k] = w
        return self.memo[k]


def close(a, b, eps=1e-3):
    return set(a) == set(b) and all(abs(a[k] - b[k]) <= eps for k in a)


def power(text):
    n, unit = re.fullmatch(r'([\d.]+)([kM]?)W', text).groups()
    return tidy(float(n) * {'': .001, 'k': 1, 'M': 1000}[unit])


def main():
    write = '--write' in sys.argv
    game = Game(next(a for a in sys.argv[1:] if not a.startswith('--')))
    head, body = DATASET.read_text(encoding='utf-8').split('=', 1)
    data = dict(zip(FIELDS, json.loads(body.strip().rstrip(';'))))
    db, issues = data['db'], []

    if write:
        data['db'] = db = {RENAMED.get(k, k): v for k, v in db.items()}
        for k, label in ADDED.items():
            db.setdefault(k, [label, 0, {}, {}, [], [], {}, []])
            data['en'].setdefault(k, label)
        data['fr'].update(FRENCH)

    checked = 0
    for k, row in db.items():
        if k not in game.raw['recipe']:
            is_operation = not row[4] or k in VIRTUAL or not set(row[4]) <= set(game.machines)
            if k in RENAMED or not is_operation:
                issues.append(f'{k} : recette absente du jeu')
            continue
        checked += 1
        r = game.recipe(k)
        found = []
        if abs(row[1] - r['seconds']) > 1e-3:
            found.append(f"durée {row[1]} -> {r['seconds']}")
        if not close(row[2], r['inputs']):
            found.append(f"entrées {row[2]} -> {r['inputs']}")
        if not close(row[3], r['outputs']):
            found.append(f"sorties {row[3]} -> {r['outputs']}")
        if set(row[4]) != set(r['machines']):
            found.append(f"machines {row[4]} -> {r['machines']}")
        if row[6] != r['catalyst']:
            found.append(f"catalyseur {row[6]} -> {r['catalyst']}")
        if ('productivity' in row[7]) == r['productivity']:
            found.append('productivité')
        if not found:
            continue
        if write:
            row[1:4] = [r['seconds'], r['inputs'], r['outputs']]
            row[4] = [m for m in row[4] if m in r['machines']] + [m for m in r['machines'] if m not in row[4]]
            row[6] = r['catalyst']
            row[7] = [x for x in row[7] if x != 'productivity'] + ([] if r['productivity'] else ['productivity'])
        else:
            issues.append(f"{k} : {', '.join(found)}")

    # Les bilans de broyage dépendent du taux de retour des fragments.
    for stage in data['core'] + data['legendary']:
        for row in stage[6]:
            key, _, _, flows, modules = row
            if not key.endswith('-asteroid-crushing'):
                continue
            inputs, outputs = db[key][2:4]
            assert not modules, 'Broyage avec modules : bilan à revoir'
            chunk = next(iter(inputs))
            product = next(k for k in outputs if k != chunk)
            net = (outputs[chunk] - inputs[chunk]) * flows[product] / outputs[product]
            if abs(net - flows[chunk]) < 1e-9:
                continue
            if write:
                stage[7][chunk] += flows[chunk] - net
                flows[chunk] = net
            else:
                issues.append(f'Jalon « {stage[2]} » : {chunk} {flows[chunk]:.4f} -> {net:.4f}/s')

    for k, n in data['cargo'].items():
        if k in game.items:
            real = int(1e6 / game.weight(k) + .01)
            if real != n:
                if write:
                    data['cargo'][k] = real
                else:
                    issues.append(f'{k} : {n} par fusée -> {real}')
    if write:
        for k in ADDED:
            if k in game.items:
                data['cargo'][k] = int(1e6 / game.weight(k) + .01)

    everything = {k: e for t in ('assembling-machine', 'furnace', 'rocket-silo', 'mining-drill', 'lab')
                  for k, e in game.raw[t].items()}
    for k, m in data['mach'].items():
        e = everything.get(k)
        if not e:
            continue
        speed = e.get('crafting_speed', e.get('mining_speed'))
        if speed and speed != m['speed']:
            issues.append(f"{k} : vitesse {m['speed']} -> {speed}")
        if m.get('usage') and power(e['energy_usage']) != m['usage']:
            issues.append(f"{k} : puissance {m['usage']} -> {e['energy_usage']}")
        if (m.get('modules') or 0) != (e.get('module_slots') or 0):
            issues.append(f"{k} : {m.get('modules')} emplacements de module -> {e.get('module_slots')}")
        native = (e.get('effect_receiver') or {}).get('base_effect') or {}
        if (m.get('baseEffect') or {}) != native:
            issues.append(f'{k} : bonus natif différent')
        heat = power(e.get('heating_energy') or '0W')
        if m.get('heating', 0) != heat:
            if write:
                m['heating'] = heat
            else:
                issues.append(f"{k} : chauffage {m.get('heating', 0)} -> {heat} kW")

    # Variante courte, avec ses propres recettes.
    short = ROOT / 'dist/recipes.js'
    text = short.read_text(encoding='utf-8')
    for line in re.findall(r'^  (".*\]),?$', text, re.M):
        (k, row), = json.loads('{' + line + '}').items()
        if k not in game.raw['recipe']:
            continue
        r = game.recipe(k)
        if abs(row[1] - r['seconds']) > 1e-3 or not close(row[2], r['inputs']) or not close(row[3], r['outputs']):
            if write:
                row[1:4] = [r['seconds'], r['inputs'], r['outputs']]
                text = text.replace(line, f'{json.dumps(k)}: {json.dumps(row)}')
            else:
                issues.append(f'recipes.js, {k} : quantités différentes')
    text = re.sub(r'factorio-data [\d.]+', 'factorio-data ' + game.version, text, count=1)

    book = json.JSONDecoder().raw_decode((ROOT / 'dist/tech-data.js').read_text(encoding='utf-8').split(']=', 1)[1])[0][0]
    for k, t in book.items():
        real = game.raw['technology'].get(k)
        unit = (real or {}).get('unit')
        if not real:
            issues.append(f'{k} : technologie absente')
        elif set(t['needs']) != set(rows(real.get('prerequisites'))):
            issues.append(f"{k} : prérequis {t['needs']} -> {real.get('prerequisites')}")
        elif unit and (t.get('count'), t.get('seconds'), set(t.get('packs', []))) != (
                unit['count'], unit['time'], {p[0] for p in unit['ingredients']}):
            issues.append(f"{k} : coût {t.get('count')} -> {unit['count']}")

    if write:
        DATASET.write_text(head + '=' + json.dumps([data[k] for k in FIELDS], ensure_ascii=False,
                                                   separators=(',', ':')) + ';', encoding='utf-8')
        short.write_text(text, encoding='utf-8')
        sheet = ROOT / 'dist/Controle-recettes.csv'
        table = list(csv.reader(sheet.read_text(encoding='utf-8-sig').splitlines(), delimiter=';'))
        table[0][3] = 'Wube ' + game.version
        for row in table[1:]:
            if row[0].endswith('-asteroid-crushing'):
                row[4] = 'Modifiée en 2.1'
        with sheet.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f, delimiter=';', lineterminator='\n').writerows(table)
    if issues:
        print('\n'.join(issues))
        print(f'{len(issues)} écart(s) avec Factorio {game.version}.')
        sys.exit(1)
    print(f'{checked} recettes, {len(data["cargo"])} capacités de fret et {len(book)} technologies '
          f'{"alignées" if write else "conformes"} · Factorio {game.version}')


if __name__ == '__main__':
    main()
