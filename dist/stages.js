const stages=[], groups=[];
function zone(title,world=title){groups.push({title,world,ids:[]})}
function stage(title,desc,goals,keys,tasks,note,m,chart){
 const group=groups.at(-1),id=stages.length;
 group.ids.push(id);
 stages.push({id,title,desc,goals,keys,tasks:tasks.map(t=>t.split('|')),note,m,chart,group,world:group.world});
}
zone('Nauvis');
stage('Premières fonderies','Extrais les ressources de base et lance la production de fer et de cuivre.',{'iron-plate':60,'copper-plate':30,coal:30,stone:15},'mine-iron-ore iron-plate mine-copper-ore copper-plate mine-coal mine-stone',[
'coal|Sécuriser le charbon|Place {mine-coal} foreuse(s) sur le charbon. Remplis les brûleurs à la main pour démarrer.',
'burner-mining-drill|Installer les foreuses|Couvre les gisements avec {mine-iron-ore} foreuse(s) sur le fer et {mine-copper-ore} sur le cuivre.',
'iron-plate|Fondre le fer|Aligne {iron-plate} four(s) en pierre devant les sorties des foreuses de fer.',
'copper-plate|Fondre le cuivre|Alimente {copper-plate} four(s) en pierre avec le cuivre et du charbon.',
'stone|Constituer un stock de pierre|Installe {mine-stone} foreuse(s) et récupère la pierre dans un coffre pour construire les prochains fours.'
],'Oriente la sortie de chaque foreuse vers un four pour supprimer le bras intermédiaire. Une foreuse fournit 15 minerais/min, contre 18,75 consommés par un four en continu. Le charbon affiché est brut. Ouvre Production pour connaître le solde après consommation des brûleurs.',{'iron-plate':'stone-furnace','copper-plate':'stone-furnace'});
stage('Énergie à vapeur','Installe ta première centrale et passe à l’extraction électrique.',{power:3.6},'mine-coal boiler power',[
'offshore-pump|Capter l’eau|Place une pompe côtière et laisse une berge libre pour agrandir la centrale.',
'boiler|Produire la vapeur|Relie {boiler} chaudière(s) côté eau. Un tuyau de vapeur alimente deux machines par chaudière.',
'steam-engine|Créer le réseau|Pose {power} machine(s) à vapeur et relie-les aux poteaux.',
'electric-mining-drill|Automatiser le charbon|Alimente les chaudières avec {mine-coal} foreuse(s) électriques. Garde des bras thermiques et du charbon pour le redémarrage.'
],'À pleine charge, une chaudière transforme 6 unités d’eau/s en 60 de vapeur/s et brûle 0,45 charbon/s. Chaque machine délivre 0,9 MW. Consulte le graphe électrique en jeu avant chaque extension.',{'mine-coal':'electric-mining-drill'},['power','steam','water','coal']);
stage('Science rouge','Automatise les engrenages et alimente tes premiers laboratoires.',{'automation-science-pack':30},'iron-gear-wheel automation-science-pack',[
'lab|Lancer la recherche|Fabrique les premières fioles à la main, alimente un laboratoire et recherche Automatisation.',
'iron-gear-wheel|Préparer les engrenages|Pose {iron-gear-wheel} assembleur(s) de niveau 1 sur la ligne de fer.',
'automation-science-pack|Assembler les fioles rouges|Installe {automation-science-pack} assembleur(s) 1 et ajoute le cuivre sur la seconde voie.',
'transport-belt|Raccorder les laboratoires|Amène les fioles par convoyeur. Vérifie le débit sur une recherche continue.'
],'Le calcul commence aux plaques. Accrois la fusion si le fer s’épuise. Les laboratoires consomment à un rythme variable selon la technologie et les bonus de recherche.',{'iron-gear-wheel':'assembling-machine-1','automation-science-pack':'assembling-machine-1'});
stage('Science verte','Crée une ligne logistique et réserve de la place pour les futurs ateliers.',{'logistic-science-pack':30},'copper-cable electronic-circuit iron-gear-wheel inserter transport-belt logistic-science-pack',[
'assembling-machine-2|Débloquer les assembleurs 2|Recherche la science verte et l’acier. Produis 40 fioles vertes à la main ou en assembleur 1 pour rechercher Automatisation 2.',
'electronic-circuit|Câbler les circuits verts|Associe {copper-cable} machine(s) à câbles à {electronic-circuit} machine(s) à circuits.',
'inserter|Produire les composants|Prévois {iron-gear-wheel} machine(s) à engrenages, {inserter} à bras et {transport-belt} à convoyeurs.',
'logistic-science-pack|Alimenter la science verte|Raccorde {logistic-science-pack} assembleur(s) 2 aux laboratoires.'
],'Une fabrication de convoyeurs donne deux unités. Un convoyeur jaune transporte 15 objets/s au total, soit 7,5 par côté. Réserve des couloirs rectilignes pour le fer et le cuivre.');
stage('Défense et acier','Protège les mines et prépare les recherches militaires.',{'military-science-pack':30},'steel-plate stone-brick stone-wall grenade firearm-magazine piercing-rounds-magazine military-science-pack',[
'gun-turret|Couvrir les points sensibles|Protège centrales, mines et approches du nuage de pollution avec des tourelles approvisionnées.',
'steel-furnace|Renforcer la fusion|Recherche les fours en acier. Réserve {steel-plate} four(s) à l’acier et {stone-brick} aux briques.',
'grenade|Produire grenades et munitions|Organise les chargeurs de base, puis les perforants. Dévie un stock séparé vers la défense.',
'military-science-pack|Assembler la science militaire|Fournis murs, grenades et chargeurs à {military-science-pack} assembleur(s) 2.'
],'Chaque unité d’acier absorbe cinq plaques de fer. Les besoins calculés couvrent la science. Rajoute une réserve pour les attaques et le remplacement des murs.');
stage('Raffinage du pétrole','Distribue le gaz de pétrole entre plastique et soufre.',{'plastic-bar':90,sulfur:15},'basic-oil-processing sulfur plastic-bar',[
'pumpjack|Exploiter les puits|Relie les chevalets de pompage et vérifie le débit réel après stabilisation.',
'oil-refinery|Installer le raffinage de base|Raccorde {basic-oil-processing} raffinerie(s) au brut et prévois de la place pour deux autres sorties.',
'plastic-bar|Produire le plastique|Alimente {plastic-bar} usine(s) chimiques en gaz et en charbon.',
'sulfur|Réserver le soufre|Amène de l’eau à {sulfur} usine(s) de soufre. Garde une dérivation pour l’acide.'
],'Le débit des puits diminue. Contrôle le remplissage des réservoirs sur plusieurs minutes. Les raffineries sont dimensionnées pour le gaz cumulé du plastique et du soufre.');
stage('Science bleue','Réunis moteurs, circuits avancés et soufre pour débloquer la chimie avancée.',{'chemical-science-pack':30},'pipe iron-gear-wheel engine-unit copper-cable electronic-circuit advanced-circuit chemical-science-pack',[
'engine-unit|Assembler les moteurs|Raccorde acier, tuyaux et engrenages à {engine-unit} assembleur(s).',
'advanced-circuit|Fabriquer les circuits rouges|Distribue le plastique et sépare les câbles des circuits verts pour éviter les pénuries.',
'chemical-science-pack|Lancer la science bleue|Pose {chemical-science-pack} assembleur(s) 2. Ajoute le soufre à la ligne finale.',
'lab|Tester les laboratoires|Recherche le raffinage avancé. Observe le débit tant que les laboratoires travaillent.'
],'Une fournée dure 24 secondes et donne deux fioles. Vérifie le réseau électrique et augmente la production de plaques avant de lancer simultanément les autres couleurs.');
stage('Circuits et robotique','Passe au raffinage avancé et prépare les robots de construction.',{'processing-unit':20,'flying-robot-frame':10},'sulfuric-acid battery lubricant electric-engine-unit processing-unit flying-robot-frame',[
'oil-refinery|Passer au raffinage avancé|Raccorde eau et pétrole brut. Sépare les trois sorties et craque les surplus lourds puis légers.',
'sulfuric-acid|Fabriquer l’acide et les batteries|Relie soufre, fer et eau. Réserve de l’acide pour les processeurs.',
'processing-unit|Produire les circuits bleus|Approvisionne {processing-unit} assembleur(s) avec circuits verts, rouges et acide.',
'roboport|Tester les robots|Transforme le pétrole lourd en lubrifiant pour les moteurs. Fabrique des robots et couvre l’usine de roboports.'
],'Les circuits verts, rouges et les moteurs simples sont pris sur le réseau existant. Priorise le lubrifiant avant le craquage du pétrole lourd. Limite les coffres de construction.');
stage('Science violette','Développe le rail et produis la science de production.',{'production-science-pack':30},'iron-stick rail productivity-module electric-furnace production-science-pack',[
'rail|Préparer le rail|Fournis pierre, acier et barres de fer à {rail} assembleur(s) de rails.',
'productivity-module|Assembler les modules|Consacre {productivity-module} assembleur(s) aux modules de productivité 1.',
'electric-furnace|Produire les fours|Dirige briques, acier et circuits rouges vers {electric-furnace} assembleur(s).',
'production-science-pack|Livrer les fioles violettes|Raccorde {production-science-pack} assembleur(s) aux laboratoires. Teste les apports de pierre.'
],'Trente rails par lot de trois fioles. Les fours électriques sont ici un ingrédient consommé par la recette. Les modules produits ne sont pas installés dans les machines.');
stage('Science jaune','Industrialise les structures légères et prépare la logistique à grande échelle.',{'utility-science-pack':30},'low-density-structure utility-science-pack',[
'copper-plate|Dédier une ligne au cuivre|Vérifie la capacité des fourneaux en tenant compte des autres sciences.',
'low-density-structure|Assembler les structures|Relie plastique, acier et cuivre à {low-density-structure} assembleur(s).',
'flying-robot-frame|Répartir la robotique|Réserve les châssis et processeurs nécessaires avant de constituer des stocks de robots.',
'utility-science-pack|Alimenter les laboratoires|Raccorde {utility-science-pack} assembleur(s) de fioles jaunes et contrôle les manques.'
],'Le violet et le jaune sont placés avant le départ pour sécuriser Nauvis. Space Age permet d’accéder à l’espace plus tôt. Une structure légère exige à elle seule vingt plaques de cuivre.');
stage('Première fusée','Construis le silo et envoie un kit de démarrage en orbite de Nauvis.',{'rocket-part':10},'solid-fuel-from-light-oil rocket-fuel low-density-structure processing-unit rocket-part',[
'rocket-silo|Construire le silo|Recherche le silo, dégage un carré de 9 × 9 et vérifie ta réserve électrique.',
'rocket-fuel|Automatiser le carburant|Affecte {solid-fuel-from-light-oil} usine(s) au solide et {rocket-fuel} assembleur(s) au carburant.',
'rocket-part|Fournir 50 pièces|Livre 50 processeurs, 50 structures et 50 carburants par fusée sans bonus.',
'space-platform-starter-pack|Lancer le premier kit|Construis un kit de démarrage et crée une plateforme en orbite. Prépare le ravitaillement automatique.',
'cargo-landing-pad|Préparer le retour|Pose une aire d’atterrissage et paramètre la demande de science spatiale.'
],'Le silo assemble une pièce en 3 s. Le débit exclut le lancement, les animations, la cargaison et les temps de remplissage. Garde de la capacité pour les fusées de fret.');
zone('Orbite de Nauvis','Orbite');
stage('Science spatiale','Fabrique les fioles blanches directement sur ta plateforme.',{'space-science-pack':30},'metallic-asteroid-crushing carbonic-asteroid-crushing oxide-asteroid-crushing iron-plate space-science-pack',[
'space-platform-foundation|Agrandir la plateforme|Expédie des fondations, des panneaux solaires, des bras, des convoyeurs et des machines électriques.',
'asteroid-collector|Collecter les astéroïdes|Place les collecteurs en bordure, filtre les trois familles et limite les stocks.',
'crusher|Concasser et fondre|Installe un concasseur par type au minimum et fonds le minerai dans {iron-plate} four(s) électrique(s).',
'space-science-pack|Expédier la science blanche|Oriente {space-science-pack} assembleur(s) vers le hub. Confirme la livraison sur Nauvis.'
],'La collecte varie selon l’orbite et la couverture. Les besoins en fragments sont bruts. Chaque concassage standard a 30 % de chance de restituer un fragment, à réinjecter en priorité.',{'iron-plate':'electric-furnace'});
stage('Vaisseau interplanétaire','Rends le vaisseau autonome avant la traversée vers Vulcanus.',{'thruster-fuel':900,'thruster-oxidizer':900,'firearm-magazine':15},'ice-melting thruster-fuel thruster-oxidizer iron-plate firearm-magazine',[
'thruster|Installer la propulsion|Place les propulseurs à l’arrière et laisse leur échappement dégagé.',
'ice|Séparer les fluides|Fais fondre la glace puis réserve des circuits indépendants au carburant et au comburant.',
'gun-turret|Défendre la proue|Couvre les angles morts et alimente les tourelles depuis la ligne de chargeurs.',
'space-platform-hub|Tester un aller-retour|Recherche Vulcanus. Fixe des seuils de départ sur les réserves et teste la route à vide avant d’embarquer.'
],'Ces objectifs sont des points de départ. Le nombre de propulseurs, la masse, la largeur et la vitesse modifient la consommation et les impacts. Ajuste après un trajet complet.',{'iron-plate':'electric-furnace'});
zone('Vulcanus');
stage('Forges de lave','Exploite la calcite et transforme la lave en plaques.',{'iron-plate':180,'copper-plate':90},'molten-iron-from-lava molten-copper-from-lava casting-iron casting-copper',[
'calcite|Reconnaître le territoire|Reste en zone sûre. Extrais calcite, charbon et acide. Récupère du tungstène dans les rochers volcaniques.',
'solar-panel|Amorcer la centrale|Déploie du solaire. Neutralise l’acide avec la calcite pour la vapeur, puis condense une partie en eau.',
'foundry|Construire les fonderies|Fabrique le premier carbure et les fonderies. Pompe la lave et sépare les conduites de métal.',
'stone|Évacuer la pierre|Priorise les briques, puis rejette l’excédent dans la lave avec des bras pour éviter un arrêt.'
],'La fonderie donne +50 % sur la fonte puis +50 % sur le moulage. Le bonus est inclus à chaque transformation. Prévois les turbines si la technologie correspondante est débloquée.');
stage('Tungstène','Sécurise un gisement et traite le tungstène sur place.',{'tungsten-carbide':60,'tungsten-plate':40},'carbon tungsten-carbide tungsten-plate',[
'big-mining-drill|Installer la grande foreuse|Fabrique la première avec les ressources de départ. Ne traverse un territoire de démolisseur qu’après l’avoir sécurisé.',
'carbon|Synthétiser le carbone|Combine charbon et acide dans {carbon} usine(s) chimiques.',
'tungsten-carbide|Réserver le carbure|Alimente {tungsten-carbide} assembleur(s) avec minerai, carbone et acide.',
'tungsten-plate|Couler les plaques|Ajoute une conduite de fer fondu à {tungsten-plate} fonderie(s).'
],'Le minerai va à deux ateliers. Répartis-le selon les besoins calculés et garde du carbure pour les extensions et les futurs processeurs quantiques.');
stage('Science métallurgique','Transforme le tungstène et le cuivre fondu en science pour Nauvis.',{'metallurgic-science-pack':30},'molten-copper-from-lava metallurgic-science-pack',[
'molten-copper|Dédier le cuivre fondu|Affecte {molten-copper-from-lava} fonderie(s) à la lave. Évacue la pierre en continu.',
'metallurgic-science-pack|Assembler les fioles|Relie plaques, carbure et cuivre fondu à {metallurgic-science-pack} fonderie(s).',
'rocket-silo|Ouvrir la ligne de fret|Déploie un silo et importe les composants de fusée avant d’automatiser la production locale.',
'lab|Confirmer la livraison|Demande les fioles sur Nauvis et recherche le retraitement des astéroïdes. Débloque Fulgora.'
],'Pour les plastiques locaux, démarre avec la liquéfaction simple du charbon puis le craquage. Réserve aussi une place aux fonderies exportées.');
zone('Fulgora');
stage('Recyclage des débris','Protège les îles de la foudre et trie les matériaux récupérés.',{'holmium-ore':36},'scrap-recycling',[
'lightning-rod|Sécuriser une île|Reste sous la protection des ruines puis couvre les bâtiments de paratonnerres.',
'accumulator|Stocker les éclairs|Relie les accumulateurs et contrôle la charge juste avant le prochain orage.',
'recycler|Trier les débris|Installe {scrap-recycling} recycleur(s) en parallèle et sépare les douze sorties possibles.',
'holmium-ore|Prioriser l’holmium|Conserve le minerai. Recycle en cascade les excédents pour dégager toutes les sorties.'
],'Un débris a 1 % de chance de donner un minerai d’holmium. Les résultats représentent une moyenne sur longue durée. Dimensionne les convoyeurs pour le débit de débris et ajoute un stock tampon.',null,['scrap','iron-gear-wheel','solid-fuel','holmium-ore']);
stage('Traitement de l’holmium','Sépare la solution, les plaques et les composants électromagnétiques.',{'holmium-plate':12,superconductor:12},'ice-melting holmium-solution holmium-plate superconductor',[
'ice|Récupérer l’eau|Fais fondre la glace issue des débris et préserve un stock de pierre.',
'holmium-solution|Dissoudre le minerai|Utilise {holmium-solution} usine(s) chimiques. Garde une dérivation de solution pour la science.',
'holmium-plate|Former les plaques|Démarre avec {holmium-plate} assembleur(s) 2 et construis la première usine électromagnétique.',
'superconductor|Produire les supraconducteurs|Craque du pétrole lourd des océans en pétrole léger. Récupère cuivre et plastique par recyclage.'
],'Une partie des plaques alimente déjà les supraconducteurs. La cible de plaques correspond au surplus souhaité en sortie. Le calcul retient des assembleurs 2 pour les plaques.');
stage('Science électromagnétique','Synchronise électrolyte, supercondensateurs et accumulateurs.',{'electromagnetic-science-pack':30},'holmium-solution holmium-plate electrolyte superconductor supercapacitor accumulator electromagnetic-science-pack',[
'electrolyte|Produire l’électrolyte|Raccorde pétrole lourd, pierre et solution à {electrolyte} usine(s) électromagnétiques.',
'supercapacitor|Assembler les supercondensateurs|Priorise les supraconducteurs et les circuits verts. Surveille la réserve de batteries.',
'accumulator|Répartir les accumulateurs|Utilise {accumulator} usine(s) électromagnétiques pour la science et garde une marge pour le réseau.',
'electromagnetic-science-pack|Exporter les fioles|Raccorde {electromagnetic-science-pack} usine(s), ravitaille le silo et confirme la livraison. Recherche Gleba.'
],'Les accumulateurs profitent du bonus natif de l’usine électromagnétique. Ajuste le recyclage selon les besoins d’holmium. Si les îles sont éloignées, débloque et utilise les rails surélevés.',{accumulator:'electromagnetic-plant'});
zone('Gleba');
stage('Cultures et bioflux','Crée une boucle courte entre les plantations et les biochambres.',{bioflux:60},'yumako-processing jellynut-processing bioflux',[
'agricultural-tower|Cultiver les deux fruits|Repère les sols compatibles, place les tours agricoles puis renvoie les graines à la plantation.',
'biochamber|Démarrer les biochambres|Récolte les premiers œufs et fabrique des nutriments à partir de pourriture pour amorcer la production.',
'yumako-mash|Transformer à la demande|Garde les fruits entiers jusqu’aux biochambres et rapproche la purée de la gelée.',
'bioflux|Assembler le bioflux|Alimente {bioflux} biochambre(s) et filtre la pourriture sur chaque sortie.'
],'Le calcul suppose des fruits frais et une alimentation continue en nutriments. La durée de vie des ingrédients influence la fraîcheur du produit. Privilégie des trajets courts et limite les stocks.');
stage('Cycle des œufs','Entretiens la reproduction et élimine les excédents avant éclosion.',{'pentapod-egg':20,nutrients:120},'nutrients-from-bioflux pentapod-egg',[
'nutrients|Stabiliser les nutriments|Alimente {nutrients-from-bioflux} biochambre(s) de nutriments en bioflux. Garde une ligne de secours à partir de pourriture.',
'pentapod-egg|Amorcer la boucle|Dépose un œuf par machine. Réinjecte toujours un œuf par cycle en priorité.',
'heating-tower|Éliminer les œufs en trop|Brûle les excédents avant éclosion et couvre les ateliers par des défenses.',
'spoilage|Tester le redémarrage|Interromps la demande, vérifie les évacuations puis relance avec des ingrédients frais.'
],'Un cycle rend deux œufs, dont un catalyseur sans bonus. Après réinjection, il reste en moyenne 1,5 œuf avec la biochambre. La réserve de nutriments sert au fonctionnement et reste à ajuster selon la charge.');
stage('Science agricole','Expédie des fioles fraîches et prépare la route vers Aquilo.',{'agricultural-science-pack':30,'carbon-fiber':10},'agricultural-science-pack carbon-fiber',[
'agricultural-science-pack|Limiter le stock de fioles|Affecte {agricultural-science-pack} biochambre(s) à la science en flux tendu.',
'carbon-fiber|Exporter la fibre|Produis la fibre avec du carbone et de la purée pour les technologies d’Aquilo.',
'rocket-silo|Accélérer le fret|Décale le lancement au plus près de l’arrivée du vaisseau et autorise des chargements partiels.',
'rocket-turret|Préparer le voyage polaire|Recherche tourelles lance-roquettes, traitement avancé des astéroïdes et tour de chauffage. Réunis les sciences des trois planètes et recherche Aquilo.'
],'Les fioles perdent en valeur avec l’âge. Contrôle leur fraîcheur à l’arrivée au laboratoire. Les débits calculés sont ceux de la fabrication, avant péremption.');
zone('Aquilo');
stage('Avant-poste polaire','Chauffe les installations et crée du terrain sur l’océan d’ammoniac.',{'ice-platform':3,'solid-fuel':60},'ammoniacal-solution-separation ice-platform solid-fuel-from-ammonia',[
'rocket-turret|Protéger le convoi|Teste les lance-roquettes sur les gros astéroïdes. Emporte combustible, centrale, tuyaux de chaleur, béton, machines et composants de silo.',
'heating-tower|Dégeler le site|Amorce le chauffage avec du carburant importé. Pose les conduites de chaleur à côté des bâtiments exposés.',
'ammonia|Séparer la solution|Pompe l’océan et alimente {ammoniacal-solution-separation} usine(s) chimiques. Évacue la glace en surplus.',
'ice-platform|Étendre la banquise|Pose les plateformes puis le béton sous les bâtiments. Alimente le chauffage avec le combustible produit à partir du brut.'
],'Le calcul dimensionne la séparation sur l’ammoniac. Utilise la glace coproduite pour les plateformes. Le combustible cible ne garantit pas la couverture thermique. Surveille la température en bout de réseau.');
stage('Lithium et froid','Transforme la saumure et organise le circuit de fluorocétone.',{'lithium-plate':30,'fluoroketone-cold':90},'lithium lithium-plate fluoroketone fluoroketone-cooling',[
'lithium-brine|Relier la saumure|Raccorde le gisement à la zone chauffée et importe les plaques d’holmium.',
'lithium-plate|Fondre le lithium|Traite la saumure avec l’ammoniac puis alimente {lithium-plate} four(s) électrique(s).',
'cryogenic-plant|Construire les usines cryogéniques|Réserve les matériaux importés et rapproche les usines du chauffage.',
'fluoroketone-cold|Fermer la boucle froide|Sépare le chaud du froid. Priorise le retour chaud sur le fluide neuf avec une pompe commandée.'
],'La cible de fluide neuf correspond à l’amorçage. Ensuite, limite la synthèse pour éviter de bloquer les retours chauds. Conserve de l’espace libre dans les réservoirs.',{'lithium-plate':'electric-furnace'});
stage('Science cryogénique','Produis les fioles glacées et les processeurs quantiques.',{'cryogenic-science-pack':30,'quantum-processor':6},'fluoroketone-cooling cryogenic-science-pack quantum-processor',[
'cryogenic-science-pack|Assembler les fioles|Relie glace, lithium et fluorocétone froide à {cryogenic-science-pack} usine(s) cryogéniques.',
'quantum-processor|Assembler les processeurs|Importe carbure, supraconducteurs, fibres et processeurs. Chauffe les usines électromagnétiques.',
'fluoroketone-hot|Recycler le fluide chaud|Retourne les rejets vers {fluoroketone-cooling} usine(s) de refroidissement et complète seulement la perte.',
'rocket-silo|Renvoyer la science|Livre les fioles sur Nauvis. Recherche le canon électrique et la fusion.'
],'L’apport de fluide chaud affiché déduit déjà les retours de la science et des processeurs. Ces usines cryogéniques ne disposent pas de productivité native.');
zone('Espace lointain','Orbite');
stage('Aux confins du système','Prépare un vaisseau autonome et atteins la limite du système solaire.',{'railgun-ammo':6,rocket:30,'firearm-magazine':60},'explosives railgun-ammo rocket firearm-magazine',[
'railgun-turret|Débloquer la frontière|Recherche le canon électrique et la fusion, puis la limite du système solaire. La capture d’un nid n’est plus nécessaire pour gagner.',
'fusion-reactor|Sécuriser l’énergie|Renforce l’alimentation loin du Soleil. Si tu installes la fusion, charge assez de cellules et amorce le refroidissement.',
'crusher|Maintenir les ressources|Utilise le traitement avancé des astéroïdes pour produire cuivre, soufre et calcite. Prépare charbon, acier et câbles.',
'railgun-turret|Échelonner les défenses|Cible les énormes astéroïdes au canon électrique, les gros aux roquettes et les moyens aux tourelles classiques.',
'space-platform-hub|Atteindre la frontière|Teste les réserves près d’Aquilo. Déclenche le voyage et confirme l’écran de victoire à la limite du système.'
],'La victoire a lieu à la frontière du système. Ces cadences sont des seuils d’essai, à valider selon la largeur et la vitesse du vaisseau. Prévois le retour et les réparations.');
stage('Au-delà de la victoire','Rapporte les fragments de prométhium pour poursuivre les recherches infinies.',{'promethium-science-pack':10},'promethium-science-pack',[
'promethium-asteroid-chunk|Collecter les fragments|Engage la route vers la planète brisée puis fais demi-tour avant d’épuiser les réserves.',
'quantum-processor|Préparer les processeurs|Charge les processeurs quantiques d’Aquilo et installe une usine cryogénique à bord.',
'biter-egg|Charger les œufs en dernier|Capture un nid sur Nauvis, recherche la science au prométhium, puis retourne près de Nauvis pour embarquer des œufs frais issus de nids captifs nourris au bioflux.',
'promethium-science-pack|Fabriquer en orbite|Consomme rapidement les œufs, redescends les fioles et lance la recherche de productivité.'
],'Étape facultative. Une fournée exige 25 fragments et 10 œufs pour 10 fioles. La collecte est discontinue. Garde une marge sur la péremption et sur la capacité du hub.');
