"""Recrée les classeurs et prépare les mods de contrôle dans build/."""
from pathlib import Path
import base64
import json
import shutil
import subprocess
import sys
import zlib

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
OUT = ROOT / 'build'
SITE = ROOT / 'dist'


def unpack(code):
    if not code.startswith('0'):
        raise ValueError("Format de blueprint inconnu")
    return json.loads(zlib.decompress(base64.b64decode(code[1:])))


def read_data(path):
    raw = path.read_text(encoding="utf-8").split("=", 1)[1]
    return json.JSONDecoder().raw_decode(raw)[0]


def check(data):
    previous, cables = [], set()
    pages = unpack(data["book"])["blueprint_book"]["blueprints"]
    assert len(pages) == len(data["codes"]) == len(data["titles"]) == 6
    assert len(data["data"]) == 1117
    for phase, page in enumerate(pages, 1):
        plan = page["blueprint"]
        assert plan == unpack(data["codes"][phase - 1])["blueprint"]
        objs = plan["entities"]
        assert objs[:len(previous)] == previous
        assert plan["absolute-snapping"] and plan["snap-to-grid"] == {"x": 256, "y": 256}
        assert len(objs) == sum(row[0] <= phase for row in data["data"])
        poles = {}
        for j, obj in enumerate(objs):
            start, key, x, y, direction, hint = data["data"][j]
            assert start <= phase and obj["name"] == data["keys"][key]
            assert obj["position"] == {"x": x, "y": y}
            assert obj["direction"] == direction
            if obj["name"] == "underground-belt":
                assert hint == obj["type"]
            if obj["name"] == "small-electric-pole":
                poles[x,y] = obj["entity_number"]
        links = {tuple(sorted((poles[x,y], poles[a,b])))
                 for x,y,a,b in data["wires"][phase - 1]}
        assert cables <= links
        assert links == {tuple(sorted((u,v))) for u,t,v,s in plan["wires"] if s == t == 5}
        previous, cables = objs, links
    assert len(cables) == 163


def prepare_mod(name, payload):
    source = TOOLS / "bench" / (name + "_1.0.0")
    dest = OUT / name / source.name
    dest.mkdir(parents=True, exist_ok=True)
    for filename in ["control.lua", "info.json"]:
        shutil.copyfile(source / filename, dest / filename)
    if payload is not None:
        text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        assert "]==]" not in text
        (dest / "tests.lua").write_text("return [==[" + text + "]==]", encoding="utf-8")


def main():
    for script in ("ateliers.py", "nauvis.py"):
        subprocess.run([sys.executable, "-X", "utf8", TOOLS / script], cwd=ROOT, check=True)
    data = read_data(OUT / "nauvis-data.js")
    check(data)
    lines = json.loads((OUT / "lines.json").read_text(encoding="utf-8"))
    book = (OUT / "Atlas-39-plans.txt").read_text()
    assert len(lines) == len(unpack(book)["blueprint_book"]["blueprints"]) == 39
    published_lines = read_data(SITE / "ateliers.js")
    assert len(published_lines) == len(lines)
    for published, generated in zip(published_lines, lines):
        for field in ("id", "stages", "key", "n", "rate", "name", "m"):
            assert published[field] == generated[field], (generated["id"], field)
        assert unpack(published["str"]) == unpack(generated["str"])
    for filename in ["Atlas-39-plans.txt", "nauvis-plans.txt"]:
        assert unpack((OUT / filename).read_text().strip()) == unpack((SITE / filename).read_text().strip()), filename
    existing = read_data(SITE / "nauvis-data.js")
    check(existing)
    for k in ("book", "codes"):
        if k == "codes":
            assert list(map(unpack, data[k])) == list(map(unpack, existing[k]))
        else:
            assert unpack(data[k]) == unpack(existing[k])
    assert all(v == existing[k] for k,v in data.items() if k not in ("book","codes"))
    tests = [{key: row[key] for key in ("id", "inputs", "output")} | {"code":row["str"]} for row in lines]
    prepare_mod("atlas-audit", {"tests": tests, "extra": {"book": book}})
    prepare_mod("atlas-layout", {k:data[k] for k in ("book","codes")})
    prepare_mod("atlas-check", None)
    print("39 ateliers, 6 phases, 1 117 entités et 163 liaisons vérifiés.")


if __name__ == "__main__":
    main()
