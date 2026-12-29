"""Extrait les prototypes de Factorio depuis les scripts publiés par Wube.

    pip install lupa
    git clone --depth 1 --branch 2.1.28 https://github.com/wube/factorio-data
    python3 tools/extract.py CHEMIN/factorio-data

Le jeu n'est pas nécessaire. Les graphismes et les sons absents du dépôt de
Wube sont remplacés par des valeurs vides. Résultat : build/data-VERSION.json.
"""
from pathlib import Path
import json
import re
import sys

import lupa.lua52 as lupa

MODS = ['core', 'base', 'elevated-rails', 'recycler', 'quality', 'space-age']
OUT = Path(__file__).resolve().parents[1] / 'build'
KINDS = ('technology recipe item ammo module capsule gun armor rail-planner repair-tool '
         'space-platform-starter-pack item-with-entity-data item-with-inventory spidertron-remote '
         'fluid assembling-machine furnace mining-drill lab rocket-silo reactor').split()
# Modules Lua purement visuels ou sonores, absents du dépôt public.
STUBS = re.compile(r'graphics|sound|menu-sim|factoriopedia|tips-and-tricks')
VISUAL = {'icon', 'icons', 'picture', 'pictures', 'animation', 'animations', 'graphics_set',
          'graphics_set_flipped', 'corpse', 'dying_explosion', 'factoriopedia_simulation',
          'circuit_connector', 'open_sound', 'close_sound', 'working_sound'}

PRELUDE = '''
-- Factorio garantit un parcours stable, même si la table reçoit des clés entre-temps.
local raw_next = next
pairs = function(t)
  local keys, i = {}, 0
  for k in raw_next, t do keys[#keys + 1] = k end
  return function()
    while true do
      i = i + 1
      local k = keys[i]
      if k == nil then return nil end
      if t[k] ~= nil then return k, t[k] end
    end
  end
end
mods, settings, log = {}, {startup = {}}, function() end
feature_flags = setmetatable({}, {__index = function() return true end})
helpers = setmetatable({}, {__index = function() return function() return 0 end end})
table_size = function(t) local n = 0 for _ in raw_next, t do n = n + 1 end return n end
local auto = {}
auto.__index = function(t, k) local v = setmetatable({}, auto) rawset(t, k, v) return v end
defines = setmetatable({}, auto)
defines.constant.default_icon_size = 64
local names = {'north', 'northnortheast', 'northeast', 'eastnortheast', 'east', 'eastsoutheast',
  'southeast', 'southsoutheast', 'south', 'southsouthwest', 'southwest', 'westsouthwest',
  'west', 'westnorthwest', 'northwest', 'northnorthwest'}
for i, name in ipairs(names) do defines.direction[name] = i - 1 end
for _, t in ipairs{'item', 'tool', 'ammo', 'module', 'capsule', 'gun', 'armor', 'rail-planner',
  'repair-tool', 'space-platform-starter-pack', 'item-with-entity-data', 'item-with-inventory',
  'selection-tool', 'blueprint', 'blueprint-book', 'spidertron-remote'} do
  defines.prototypes.item[t] = 0
end
'''


def load(root):
    lua = lupa.LuaRuntime(unpack_returned_tuples=True)
    lua.execute(PRELUDE)
    g = lua.globals()
    version = json.loads((root / 'base/info.json').read_text())['version']
    mods = [m for m in MODS if (root / m).is_dir()]
    for m in mods:
        g.mods[m] = version
    stack, cache = [], {}
    chunk = lua.eval('function(s, n) local f, e = load(s, n) if not f then error(e) end return f() end')
    blank = lua.eval('function() return setmetatable({width=1, height=1, shift={0,0}, line_length=1, '
                     'sprites={}, layers={}}, {__index=function() return nil end}) end')
    # Certaines listes d'exemples sont lues sous la forme module.nom.
    empty = lua.eval('function() return setmetatable({}, {__index=function() return {} end}) end')

    def find(name):
        base = name.replace('\\', '/').removesuffix('.lua')
        m = re.match(r'__([\w-]+)__[/.](.*)', base)
        if m:
            tries = [root / m[1] / (m[2] + '.lua'), root / m[1] / (m[2].replace('.', '/') + '.lua')]
        else:
            rel = base.replace('.', '/') + '.lua'
            tries = [p / rel for p in (stack[-1] if stack else ())]
            tries += [root / 'core/lualib' / rel, root / 'core' / rel]
        return next((p.resolve() for p in tries if p.is_file()), None)

    def run(path):
        stack.append((root / path.relative_to(root).parts[0], path.parent))
        try:
            return chunk(path.read_text(encoding='utf-8'), '@' + str(path.relative_to(root)))
        finally:
            stack.pop()

    def require(name):
        enemies = re.search(r'entity[./]enemies$', name) and stack[-1][0].name == 'space-age'
        if enemies or 'ambient-sound' in name or re.search('factoriopedia|tips-and-tricks', name):
            return empty()
        path = find(name)
        if path is None:
            if STUBS.search(name):
                return blank()
            raise FileNotFoundError(name)
        if path not in cache:
            cache[path] = True
            value = run(path)
            cache[path] = True if value is None else value
        return cache[path]

    g.require = require
    require('dataloader')
    for step in ('data', 'data-updates', 'data-final-fixes'):
        for m in mods:
            if (root / m / (step + '.lua')).exists():
                run(root / m / (step + '.lua'))

    def plain(value):
        kind = lupa.lua_type(value)
        if kind != 'table':
            return None if kind else value
        keys = list(value.keys())
        if keys and all(isinstance(k, int) for k in keys):
            return [plain(value[k]) for k in sorted(keys)]
        return {str(k): plain(value[k]) for k in sorted(keys, key=str) if str(k) not in VISUAL}

    return version, {k: plain(g.data.raw[k]) for k in KINDS if g.data.raw[k] is not None}


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    version, data = load(Path(sys.argv[1]).resolve())
    OUT.mkdir(exist_ok=True)
    target = OUT / f'data-{version}.json'
    target.write_text(json.dumps({'version': version, **data}, ensure_ascii=False), encoding='utf-8')
    print(f"{target.name} · {len(data['recipe'])} recettes · {len(data['technology'])} technologies")
