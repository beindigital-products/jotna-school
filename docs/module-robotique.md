# Module « Les robots de Bitou » : programme de robotique CI–CM2

Proposition du 13 décembre 2026, écrite après deux études (les meilleurs
programmes de robotique pour enfants, et ce qu'attendent les programmes
scolaires en France, au Sénégal et ailleurs ; résumé au §9). Le premier
chantier (CI) est construit et jouable (§8) ; le reste suit ce document.
Les points marqués **à trancher** attendent une décision du propriétaire.

---

## 1. L'idée en une page

Bitou est réparé : l'enfant l'a remis en marche dans « Code avec Pio ». Pour le
remercier, Bitou ouvre au camp **l'atelier des robots**. Il y apprend à l'enfant
à construire ses propres robots, puis à les programmer pour aider les gens
autour de lui : récolter les mangues du jardin, porter les paniers du marché,
arroser les champs des Niayes, éteindre un feu dans la ville, trier les
déchets.

L'enfant n'est pas un élève qui suit un cours : c'est **l'apprenti ingénieur
de Bitou**. Chaque année est un **grand chantier**, un vrai projet de robotique
découpé en missions de dix à quinze minutes. Chaque mission suit les six temps
d'un ingénieur (§3). Tout se passe dans un atelier et un monde en 3D :
l'enfant voit son robot de près, choisit ses roues et ses capteurs, le regarde
rouler, voit le faisceau de son capteur toucher un mur.

Trois principes tiennent tout le module :

- **Un robot vrai, mais simple.** Le robot virtuel se comporte comme les robots
  des écoles (Bee-Bot, Thymio, mBot, micro:bit, LEGO) : mêmes pas, mêmes
  capteurs, mêmes blocs. Ce qu'on apprend à l'écran se refait en classe, et
  chaque mission le dit (§6).
- **Une seule idée nouvelle par mission.** Le robot est déjà monté au début ;
  on ne choisit jamais entre plus de quatre pièces ; un essai raté n'enlève
  rien ; après trois essais, Bitou propose de montrer.
- **Les robots servent à quelque chose.** Chaque mission part d'un besoin
  d'une personne du village. Le robot réussi reste dans le monde et y
  travaille : le jardin pousse, le marché s'anime.

---

## 2. Ce qui change avec l'âge

| Classe | Robot de l'année | Comment on le commande | Ce qu'il sent | Ce qu'on construit |
| --- | --- | --- | --- | --- |
| CI | Le petit rover du jardin (comme un Bee-Bot) | Flèches absolues ↑ ↓ ← →, 6 à 8 cartes | Rien : il obéit | On ne construit pas : on découvre les parties (roue, pile, pince) |
| CP | Le porteur du marché | Flèches, carte « répète », jusqu'à 10 cartes | Le capteur d'obstacle, déjà monté | On choisit une pièce : la pince ou le panier |
| CE1 | La pirogue-robot (comme un Thymio, un Blue-Bot) | « avance », « tourne », événements « quand… » | Bouton, obstacle, lumière | Deux emplacements : avant et dessus |
| CE2 | L'arroseur des champs | « si… alors », « répète jusqu'à » | Couleur du sol, ligne | Trois emplacements, panneau solaire |
| CM1 | Le robot pompier de la ville | « si… sinon », variables, mes blocs | Distance réglable (seuil) | Engrenages : vite ou fort |
| CM2 | Le robot trieur (comme un mBot, un micro:bit) | Blocs à réglage, listes, passage au texte | Deux capteurs, bruit, calibrage | Robot complet, mécanismes, IA qui apprend |

Deux règles du dépôt s'appliquent ici comme ailleurs :

- **En CI, une chose nommée a son image** (`AGENTS.md`). Chaque carte, pièce ou
  objet du monde montre son dessin et garde son nom écrit. Les objets du monde
  viennent du catalogue `lib/item-images.ts` (la mangue, le seau, la graine,
  l'arrosoir, le poisson y sont déjà). Les pièces du robot (roue, pile, pince,
  capteur) ont leur dessin dans le module (`components/robotics/part-icons.tsx`).
- **Pas de compte à rebours, pas de classement entre enfants, rien ne s'achète
  avec de l'argent** (`docs/economie-du-jeu.md`).

---

## 3. Une mission : les six temps de l'ingénieur

Chaque mission dure dix à quinze minutes et suit toujours le même rythme. Les
programmes qui marchent le mieux en classe (VEX GO, LEGO SPIKE) ont tous un
rythme fixe : l'enfant sait où il en est, le maître aussi.

1. **Le besoin.** Une personne du village a un problème (« Mame n'arrive plus à
   cueillir ses mangues »). La caméra survole la scène en 3D. Pio raconte.
2. **Je construis.** Le robot est sur l'établi. L'enfant pose les pièces qui
   manquent sur des emplacements qui s'allument. Une pièce qui ne va pas est
   grisée : jamais de message d'erreur. En CI, le robot arrive tout monté.
3. **Je programme.** Des cartes-blocs à toucher (pas de glisser en CI). Le
   chemin prévu s'affiche en fantôme avant de lancer.
4. **Je teste.** Le robot roule dans le monde. Trois caméras : « au-dessus »,
   « derrière », « avec ses yeux ». La carte qui s'exécute s'allume. Un capteur
   qui détecte quelque chose s'allume aussi (la « vue rayon X »). On peut
   avancer pas à pas.
5. **J'améliore.** Trois étoiles : réussir ; réussir avec peu de cartes (ou peu
   d'énergie) ; un défi bonus (ramasser la mangue dorée, ne rien heurter).
   Rejouer pour une étoile n'est jamais obligatoire.
6. **En vrai.** Une carte « Refais-le en classe » : la même mission avec un
   Bee-Bot, un Thymio, un mBot, un micro:bit, des LEGO, ou sans robot (un
   enfant joue le robot sur un quadrillage au sol).

---

## 4. Le programme, chantier par chantier

Chaque année compte **trois étapes** (une par trimestre). Une étape, ce sont six
missions et un **défi de chantier** qui les réunit. Soit 21 missions par année,
126 en tout, plus le garage libre et la panne du jour (§5). À deux séances par
semaine, une année tient avec le temps de rejouer.

Les sept axes (repris des études, §9) : **A** qu'est-ce qu'un robot (sentir,
décider, agir) ; **B** mouvement et programmation ; **C** capteurs et
rétroaction ; **D** mécanismes et structures ; **E** énergie et électricité ;
**F** démarche de projet ; **G** robots, société et IA.

### CI · « Le jardin de Mame » (construit, §8)

Robot : le petit rover du jardin, une grosse coccinelle à roues, comme un
Bee-Bot. Pas de 15 cm (une case), virages de 90°.

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. Le rover se réveille | Bonjour rover (une flèche, un pas) · Les parties du rover (roue, pile, yeux, bouton) · Jusqu'à la mangue · Le rover a faim (sans pile, il ne bouge pas) · Le grand détour (contourner les pierres) · Oups ! (une carte fausse à changer) · **Défi : la première récolte** | A B E |
| 2. Porter et déposer | La pince (prendre la mangue) · Au panier (prendre puis déposer) · Deux mangues · Le seau d'eau · Pousser ou rouler ? (trier ce qui bouge seul) · Le chemin du plus petit nombre de cartes · **Défi : le marché du samedi** | A B D |
| 3. Le jardin grandit | Planter la graine · Arroser · La lampe du soir (allumer, éteindre) · Le robot ne voit pas comme nous · Jouer au robot (débranché, guidé par Pio) · Le rover danse (atelier libre) · **Défi : le jardin de Mame** | B E G |

### CP · « Le porteur du marché de Sandaga »

Robot : un chariot à six roues qui porte des paniers.

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. Les grandes courses | Programmes de 5 à 8 cartes · Décoder le programme d'un ami · La carte « répète » · Répéter un pas de deux · Deux erreurs à trouver · Le plus court · **Défi** | B |
| 2. Le robot s'arrête tout seul | Le capteur d'obstacle (déjà monté) · S'arrêter devant l'âne · La manivelle et l'essieu · Allumer la lampe : pile, fil, ampoule (circuit ouvert ou fermé) · Quand la pile se vide · **Défi** | C D E |
| 3. Le bon robot pour le bon travail | Pince ou panier ? · Robot ou personne ? · Réparer une roue · Un robot pour ma famille (dessin légendé) · **Défi** | F G |

### CE1 · « La pirogue-robot de Joal »

Robot : une petite pirogue autonome qui rapporte les filets. Elle a un avant :
« avance », « tourne à gauche », « tourne à droite » (comme Blue-Bot et Thymio).

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. La pirogue a un avant | Avance et tourne · Où va-t-elle arriver ? · Ma gauche, sa gauche · Programmes de 10 cartes · Plusieurs chemins, le plus court · **Défi** | B |
| 2. Quand… alors | Quand je touche le bouton · Quand il y a un obstacle, recule · Quand il fait nuit, allume · Deux règles qui se gênent (le rejeu montre quelle règle a joué) · **Défi** | C |
| 3. Le levier et la pince | Le levier soulève le filet · Conducteur ou isolant · L'interrupteur · Dessiner sa pirogue-robot · Tester, dire ce qui marche · **Défi** | D E F |

### CE2 · « L'arroseur des champs des Niayes »

Robot : un robot à trois emplacements (avant, dessus, dessous), qui suit les
rangées d'oignons.

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. Sentir, décider, agir | Les trois verbes du robot · Si… alors · Répète jusqu'à · Lire la couleur du sol · Suivre un chemin coloré · **Défi** | A B C |
| 2. Le soleil fait rouler | Le panneau solaire charge la batterie · Le moteur dans le circuit · Poulie et courroie · Une structure en triangle tient mieux · **Défi** | D E |
| 3. Le concours du village | Contraintes : taille, poids, pièces · Le carnet de bord · Robots et métiers au Sénégal (pêche, santé, champs) · **Défi en équipe** | F G |

### CM1 · « Le robot pompier de la ville »

Robot : un robot pompier à engrenages (reprend le scénario Éduscol « La
robotique au service de l'humain », 2025).

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. Mesurer la distance | Le capteur de distance et son seuil · Si… sinon · Compter avec une variable · Comparer deux programmes (vitesse, nombre de blocs) · **Défi** | B C |
| 2. Vite ou fort ? | Petite roue, grande roue : les engrenages · Monter la rampe (force) ou traverser la rue (vitesse) · La chaîne d'énergie · Énergies du Sénégal (solaire, éolien) · **Défi** | D E |
| 3. La démarche de l'ingénieur | Besoin, contraintes, solutions existantes · Algorithme en mots, puis en blocs · Mes propres blocs (fonctions) · Tester, améliorer · **Défi : le grand feu** | F G |

### CM2 · « Mission recyclage »

Robot : un robot autonome qui suit une ligne et trie les déchets.

| Étape | Missions | Axes |
| --- | --- | --- |
| 1. Le robot autonome | Deux capteurs ensemble · Calibrer un seuil · Suivre une ligne : zigzag, puis en douceur (rétroaction) · Éviter un obstacle sur la ligne · Le bruit du capteur · **Défi** | B C |
| 2. Mécanismes | Bielle, came, crémaillère : tourner devient pousser · Solide ou fragile ? · Blocs à réglage · Du bloc au texte · **Défi** | B D |
| 3. Un robot qui apprend | Apprendre au trieur avec des exemples · Quand les exemples sont mauvais, il se trompe · Robots, emploi et déchets électroniques · **Chef-d'œuvre : mon robot pour le quartier**, présenté à la classe | F G |

---

### Six niveaux qui ne dépendent pas de la classe

Demande du propriétaire (13 décembre 2026) : un enfant de CM2 qui découvre la
robotique doit pouvoir commencer au début. Chaque chantier est donc aussi un
**niveau** (1 : le jardin de Mame … 6 : mission recyclage), et c'est le niveau,
pas la classe, qui ouvre les missions.

- **Sans choix, niveau 1** pour tout le monde. La classe ne fait que conseiller
  (« conseillé pour sa classe » sur l'écran de choix).
- **Qui choisit** (`lib/robotics/levels.ts`, `mayChooseLevel`) : pour un enfant
  inscrit dans une école, l'école (directeur, professeur de l'enfant) ; le parent
  voit le niveau sans le changer. Pour un enfant sans école, sa famille (parent,
  tuteur ou professeur rattaché). L'admin peut toujours.
- **Où** : `/parent/children/robotique?id=` (le parent), la page Élèves du
  professeur, les réglages de l'école. Chaque niveau y montre son programme
  complet : ce que l'enfant apprend, les trois étapes, le robot, ce qu'il faut
  savoir avant, les robots de classe avec lesquels refaire les missions.
- **Serveur** : table `roboticsPlacement` (une ligne par enfant, qui le suit
  d'une école à l'autre), `convex/robotics/placement.ts`. Un niveau dont les 21
  missions ne sont pas construites est décrit mais pas choisissable.
- Aperçu sans compte : `/dev/robotique-niveaux`.

## 5. Pourquoi l'enfant veut revenir (sans piège)

- **Le garage.** Chaque robot réussi y reste. L'enfant le peint et lui colle des
  autocollants gagnés en jouant (jamais achetés).
- **Le monde qui change.** Les robots réussis travaillent dans le monde : le
  jardin de Mame pousse, le marché s'anime. Revenir, c'est voir son village
  mieux qu'hier.
- **La panne du jour.** Chaque jour, un robot du garage tombe en panne : un
  programme cassé à réparer en deux minutes. Pas de série à perdre.
- **Le rejeu.** L'enfant revoit son robot rouler sous trois caméras et montre
  la vidéo à ses parents.
- **Les défis de classe.** La classe répare ensemble « 30 pompes à eau ». Pas de
  classement entre enfants.
- **Bitou.** Il réagit, danse quand ça marche, dit « oups » quand ça cogne.

---

## 6. Avec les robots de l'école

Chaque robot virtuel imite un kit réel. Un réglage de l'école (**à trancher** :
par école ou par classe) choisit le kit ; les mots des blocs et la carte « En
vrai » suivent.

| Kit | Ce que le simulateur imite | Classes |
| --- | --- | --- |
| Bee-Bot, Blue-Bot | Pas de 15 cm, virages de 90°, flèches | CI–CE1 |
| Thymio | « quand… alors », capteurs de proximité et de sol, couleurs des LED | CE1–CM2 |
| mBot, micro:bit (Cutebot, Maqueen) | Ultrasons, suivi de ligne, écran de LED | CE2–CM2 |
| LEGO (WeDo, SPIKE, CS & AI) | Moteur en degrés, capteur de couleur, engrenages | CE1–CM2 |
| Sans robot | Un enfant joue le robot sur un quadrillage, cartes imprimées | Toutes |

Chaque mission porte une fiche pour le maître : objectif, attendu officiel
cité, durée, matériel (avec ou sans robot), déroulé, trace écrite, vocabulaire.
Les attendus cités :

- **France.** Mathématiques cycle 2 (2024) : coder et décoder des déplacements
  (robot sur quadrillage dès le CP, logiciel dès le CE1, algorithmes simples
  en CE2). Sciences et technologie 2026 (BO n° 24 du 11 juin 2026) : objets
  techniques et besoins, algorithmes et programmation, essai-erreur en CM2.
  Questionner le monde 2020 : circuits électriques simples. Ressource Éduscol
  « La robotique au service de l'humain » (2025).
- **Sénégal.** Curriculum de l'éducation de base, Initiation scientifique et
  technologique, par étape (CI-CP, CE1-CE2, CM1-CM2). Les études n'ont trouvé
  aucun attendu officiel de robotique : le module s'appuie sur l'IST
  (démarche scientifique) et sur les mathématiques (espace).

Le mode classe existe déjà dans l'application (`lib/class-mode.ts`) : un seul
appareil au tableau, la classe propose, le maître pilote. Le module s'y branche
(étape suivante).

---

## 7. Comment c'est construit

- **La direction artistique de l'appli s'applique ici aussi** (demande du
  propriétaire, 13 décembre 2026 ; `docs/direction-jeu-exercices.md`, §1). La
  3D est une exception assumée à « pas de WebGL », pas une sortie de la DA :
  boutons `GameButton` (le vert lance le robot ou valide, comme le dit la voix ;
  l'orange avance), cartes de programme en `Tile3D` aux couleurs d'option
  (bleu pour bouger, ambre pour agir, violet pour répéter, rose pour les
  conditions), cartes crème bordées d'ambre, Fredoka, Pio qui parle (accueil,
  encouragement, fête) à côté de Bitou. Dans la scène : ciel et soleil du camp
  (le canevas est transparent sur le dégradé de la page), sable autour, feuille,
  terre, acacias à couronne plate. Un nouvel écran ou objet 3D reprend ces
  couleurs avant d'en inventer.
- **Le moteur est pur** (`lib/robotics/engine.ts`) : un monde, un robot, un
  programme entrent ; des pas et un verdict sortent. Ni React, ni Convex, ni
  horloge, comme le moteur de « Code avec Pio ». Le serveur pourra rejouer un
  programme pour juger la réussite. Aucun code d'enfant n'est exécuté : un
  programme est une liste de blocs d'un catalogue fermé.
- **Les missions sont des données** (`lib/robotics/missions/`). Un test rejoue
  la solution de chaque mission et vérifie qu'elle réussit, en tenant dans le
  nombre de cartes permis.
- **La 3D** passe par three.js et @react-three/fiber, chargés seulement sur
  l'écran robotique (`next/dynamic`, `ssr: false`). Aucune texture ni modèle à
  télécharger : tout est construit en formes simples, donc l'application hors
  ligne n'a rien à mettre en cache. Pas d'ombres calculées (une ombre ronde
  sous le robot), résolution plafonnée à 1,5 pour les téléphones modestes,
  rendu à la demande quand rien ne bouge.
- **Les caméras** : trois boutons fixes, pas de rotation libre par défaut (un
  enfant de six ans s'y perd).
- **Si le WebGL manque**, l'écran le dit et propose la vue du dessus en 2D.
- **La progression** est gardée sur l'appareil pour ce premier chantier
  (`lib/robotics/progress.ts`). La brancher sur Convex comme le module code
  est l'étape suivante.

---

## 8. Ce qui est construit, et la suite

Construit le 13 décembre 2026 :

- le moteur (déplacements absolus et relatifs, pince, dépôt, arrosage, lampe,
  capteur d'obstacle, capteur de couleur, répète, si, répète jusqu'à) ;
- le chantier CI complet (21 missions), plus trois missions d'avant-goût
  (CP capteur d'obstacle, CE1 avant et virages, CE2 couleur du sol) pour
  montrer la montée ;
- l'écran 3D : le monde, le robot construit de ses pièces, l'établi, les cartes,
  les trois caméras, le pas à pas, les étoiles, la carte « En vrai » ;
- les 58 phrases de Pio (consignes, bravos, messages d'erreur), avec sa voix,
  dans `public/voix-robotique/` (`scripts/build-voix-robotique.mjs`), chacune
  vérifiée par une transcription automatique ;
- la route élève `/student/robotique` (pas encore liée depuis l'accueil) et la
  démo `/dev/robotique`, toutes missions ouvertes.

À faire, dans l'ordre proposé :

1. Brancher la progression sur Convex et le hors-ligne, et l'allumage par école.
2. Les chantiers CP à CM2.
3. Le garage, la panne du jour, le monde qui change.
4. Les fiches du maître et le réglage du kit de l'école.
5. Le mode classe et le tableau de bord du maître.

**À trancher :** qui allume le module (l'école, comme pour le code ?) ; le kit
par école ou par classe ; une relecture des missions par un enseignant ou une
école pilote ; les noms (« Les robots de Bitou », les personnes du village).

---

## 9. Ce que disent les études (résumé)

- **Ce qu'on copie.** Des personnages avec un problème à résoudre (LEGO SPIKE
  Essential) ; jouer avec le robot avant de le programmer (Thymio) ; un rythme
  de séance fixe (VEX GO) ; le même langage dans le simulateur et sur le vrai
  robot (VEXcode VR, Open Roberta) ; des terrains avec des buts plutôt qu'un
  bac à sable vide (VEXcode VR) ; des capteurs qu'on voit s'allumer ; le
  programme toujours visible avec la carte en cours (ce qui manque au Bee-Bot) ;
  apprendre une machine avec des exemples (LEGO CS & AI, 2026).
- **Ce qu'on évite.** Les missions toutes fermées (CoderZ) ; le cul-de-sac sans
  suite vers le vrai code (Cubetto) ; le contenu payant au milieu du parcours
  (VEX) ; la dépendance à un seul fabricant (Cozmo) ; la construction libre
  avant 10 ans, qui noie l'enfant.
- **Le marché.** LEGO arrête SPIKE (ventes jusqu'au 30 juin 2026) pour son kit
  « Computer Science & AI ». En France, Bee-Bot et Blue-Bot sont les robots les
  plus demandés au primaire, Thymio ensuite. Au Sénégal, les programmes publics
  (Xam ak Jang Tech, Écoles numériques de la Fondation Sonatel, Vacances
  technologiques de l'ARTP, projet pilote de Saint-Louis) ne disent pas quel
  matériel ils achètent : à demander sur place. La plupart des écoles n'auront
  pas de robot : le simulateur est le robot.
- **Les contraintes.** Un seul appareil par classe, souvent ; classes de plus
  de 50 élèves ; courant et réseau intermittents. D'où le mode classe, le
  hors-ligne et une activité débranchée par mission.
