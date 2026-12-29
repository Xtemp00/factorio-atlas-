# Atlas Factorio

Guide interactif en français pour une partie de **Factorio Space Age 2.1.28**. Le parcours comprend 49 jalons jusqu’à la victoire et 65 paliers facultatifs pour développer une mégabase. Le site conserve les cases cochées et les mesures dans le navigateur. Le journal permet de sauvegarder sa progression.

## Ouvrir le site

1. Dans GitHub, sélectionne **Code → Download ZIP** et extrais le dossier complet.
2. Ouvre **dist/index.html** dans un navigateur. Pour accéder directement à la carte, ouvre **dist/nauvis.html**.
3. Dans l’onglet **Plans de base**, choisis **Plan 2D de Nauvis** pour parcourir les six phases. Sélectionne une machine pour lire ses coordonnées.

Sur téléphone, un hébergement statique facilite l’ouverture. Le dossier à publier est `dist/`. Pour utiliser un serveur local, exécute la commande suivante à la racine du dépôt puis ouvre [l’Atlas](http://localhost:8000/) ou [le plan](http://localhost:8000/nauvis.html).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Le site fonctionne avec du HTML, du CSS et du JavaScript. Aucun compte, serveur de données ou paquet npm n’est nécessaire. Un changement de navigateur ou d’adresse peut séparer les sauvegardes locales. Exporte le journal avant de changer d’appareil.

![Plan 2D de la fonderie de Nauvis au deuxième jalon](dist/nauvis-apercu.png)

## Plans et carte de départ

Le plan à l’échelle couvre les **deux premiers jalons de Nauvis**. Les six versions conservent les positions des phases précédentes. L’orange indique les ajouts et le vert les installations conservées. La dernière version contient 1 117 entités et 163 liaisons électriques.

| Fichier | Utilisation |
| --- | --- |
| [Sauvegarde initiale](dist/Nauvis-14400056.zip) | Place ce ZIP intact dans le dossier `saves` de Factorio. Passage obligé pour utiliser le plan. |
| [Réglages de génération](extras/nauvis.json) | Graine 14400056, taille des gisements 200 %, richesse 300 %, sans falaises et en mode sans ennemis. Donne une autre carte en 2.1. |
| [Carte des ressources](extras/Nauvis-14400056.html) | Repérer les gisements autour du point de départ. |
| [Plan autonome](extras/Nauvis-plan-2D.html) | Version transportable qui intègre les données et les icônes dans un fichier. |
| [Classeur de Nauvis](dist/nauvis-plans.txt) | Six plans cumulatifs, de la centrale à la grande fonderie. |
| [Livre des 39 ateliers](dist/Atlas-39-plans.txt) | Blocs de fabrication à raccorder à tes lignes. |

Dans Factorio, copie tout le contenu du fichier texte choisi et utilise **Importer une chaîne**. Pour le classeur de Nauvis, conserve l’orientation nord et la grille absolue de 256 × 256 cases. Pointe près de l’origine et vérifie que la pompe est en (11, −40) avant de valider. 

> **Factorio 2.1 a changé le placement des gisements de départ.** La graine 14400056 ne redonne plus la carte du plan. Charge la sauvegarde fournie au lieu de créer une nouvelle partie.

## Partie avancée et mégabase

Dans **Préparer la partie**, le bouton **Partie avancée** commence au prométhium. Le calculateur de l’onglet Mégabase accepte une cadence libre, la qualité des machines, les modules P3, les diffuseurs et tes niveaux de recherche de productivité.

L’onglet **Légendaire** rassemble des tutos pas à pas, les rendements des boucles de recyclage selon tes modules et une liste de courses par machine.

## Vérifier le projet

Utilise Node.js 22 ou 24 et Python 3.10 ou plus récent. Les trois commandes emploient uniquement les bibliothèques standard.

```sh
node verify.cjs
node test.cjs
python3 tools/rebuild.py
```

- `verify.cjs` contrôle les 114 jalons, les technologies, les recettes, les graphiques et les plans.
- `test.cjs` contrôle la variante compacte de l’Atlas disponible dans `dist/express.html`.
- `tools/rebuild.py` reproduit les plans des ateliers et de Nauvis dans `build/`, les confronte à la version distribuée et prépare les mods de test. Le terrain et le câblage de référence proviennent de `dist/nauvis-data.js`.

## Suivre une mise à jour du jeu

Les données viennent du dépôt public de Wube, sans installation du jeu.

```sh
pip install lupa
git clone --depth 1 --branch 2.1.28 https://github.com/wube/factorio-data
python3 tools/extract.py factorio-data
python3 tools/sync-data.py build/data-2.1.28.json
```

La dernière commande liste les écarts de recettes, de fret, de machines et de technologies. L’option `--write` aligne les recettes, le fret et le chauffage. `python3 build-research.py build/data-2.1.28.json` reconstruit ensuite la route technologique. Relis les conseils des jalons concernés avant de publier.

## Mesures en jeu

Tous les essais ont été faits en 2.0.77. Les recettes et les machines des 39 ateliers sont identiques en 2.1.28, mais les débits n’ont pas été mesurés à nouveau.

Les [mesures de production de Nauvis](extras/Mesures-Nauvis.csv) sont cumulées minute par minute. Les fours ont produit 301 plaques de fer et 150 de cuivre entre la quatrième et la neuvième minute. Entre la 31ᵉ et la 41ᵉ minute, ils ont produit 4 498 plaques de fer, 2 250 de cuivre et 598 briques. Ces essais utilisent des réserves initiales de charbon et un laboratoire au repos. Les résultats d’une partie dépendent de la charge, du ravitaillement et du stockage.

Les [essais des 39 ateliers](dist/Essais-39-ateliers.csv) et le [contrôle des recettes](dist/Controle-recettes.csv) donnent le détail des autres mesures. Voir aussi les [instructions des bancs d’essai](tools/bench/README.md).

## Crédits

Projet indépendant consacré à Factorio, jeu de Wube Software. Les icônes, illustrations et plans de référence restent soumis aux droits de leurs auteurs respectifs. Les sources et liens des plans sont disponibles dans l’Atlas. Les polices Barlow et Barlow Condensed sont distribuées avec leurs licences [OFL](dist/OFL.txt) et [OFL Condensed](dist/OFLcondensed.txt).
