# Essais dans Factorio

Ces trois mods servent à des mesures sur des cartes de test. Utilise une installation de test de Factorio Space Age 2.0.77 et un répertoire de mods séparé. La carte de Nauvis dépend de cette version. En 2.1, la même graine place autrement les gisements et l’essai `atlas-layout` ne correspond plus au terrain. Le banc des ateliers dégage une région et modifie le terrain. Chaque essai doit donc démarrer avec une carte neuve.

Depuis la racine, `python3 tools/rebuild.py` prépare les trois dossiers de mods et les entrées Lua dans `build/`. Les commandes suivantes utilisent Bash et supposent que la commande `factorio` est disponible. Les mesures sont écrites dans le dossier `script-output` de Factorio. Les fichiers de même nom sont remplacés à chaque exécution.

## Nauvis

```sh
factorio --mod-directory "$PWD/build/atlas-layout" --create "$PWD/build/nauvis-test.zip" --map-gen-seed 14400056 --map-gen-settings "$PWD/extras/nauvis.json"
factorio --mod-directory "$PWD/build/atlas-layout" --benchmark "$PWD/build/nauvis-test.zip" --benchmark-ticks 147601 --benchmark-runs 1
```

Les quatre premières phases sont assemblées à l’initialisation. Le réseau de combustible arrive à la neuvième minute et la fonderie étendue à la seizième. Les fichiers `layout-t*.json` indiquent les totaux de production et le contenu des coffres. Un intervalle de 3 600 ticks correspond à une minute.

## Ateliers

```sh
factorio --mod-directory "$PWD/build/atlas-audit" --create "$PWD/build/ateliers-test.zip" --map-gen-seed 1234 --map-gen-settings "$PWD/extras/nauvis.json"
factorio --mod-directory "$PWD/build/atlas-audit" --benchmark "$PWD/build/ateliers-test.zip" --benchmark-ticks 82860 --benchmark-runs 1
```

Les entrées sont alimentées en continu et les sorties vidées. Après trois minutes d’amorçage, les relevés à 28 800 et 82 800 ticks couvrent cinq et vingt minutes. La centrale est testée sous charge.

## Ressources

```sh
factorio --mod-directory "$PWD/build/atlas-check" --create "$PWD/build/scan-test.zip" --map-gen-seed 14400056 --map-gen-settings "$PWD/extras/nauvis.json"
```

Le mod produit `scan14400056.json` avec les ressources, obstacles et tuiles d’eau de la zone de départ. Les trois mods sont réservés aux essais. Le jeu et son installation restent à fournir séparément.
