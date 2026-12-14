# Module « Les robots de Bitou » : programme de robotique CI–CM2

Proposition du 13 décembre 2026, écrite après deux études (les meilleurs
programmes de robotique pour enfants, et ce qu'attendent les programmes
scolaires en France, au Sénégal et ailleurs ; résumé au §9), puis corrigée le
même jour après une revue pédagogique (rapport et notes dans
`/mnt/project-files/robotique/revue-2026-12-13/`). Le premier chantier (CI)
est construit et jouable (§8) ; le reste suit ce document. Le code et ce
document disent la même chose : quand ils diffèrent, c'est un bogue de l'un des deux.

**Décisions prises le 13 décembre 2026**, sur la recommandation de la revue
(le propriétaire peut les changer) :

1. **Commander le robot.** Flèches absolues (« en haut », « à droite ») au niveau 1 ;
   « avance » et « pivote » dès le niveau 2, ce que font vraiment les robots d'école.
2. **Monter de niveau.** « Défi d'abord » : les défis sont ouverts d'emblée, et
   réussir les trois défis d'un niveau fait monter l'enfant tout seul. Le choix
   de l'adulte est un plancher, jamais un plafond.
3. **Une mission, plusieurs mondes.** Chaque mission se joue dans trois ou quatre
   mondes différents (un seul dessin ne prouve rien).
4. **Relecture par une enseignante ou une école pilote** : à faire, elle ne peut
   pas se faire depuis ce dépôt.
5. **Kit conseillé aux écoles** : micro:bit avec une voiture (Cutebot ou Maqueen)
   au-delà de Blue-Bot, plutôt qu'un kit LEGO dont la gamme change.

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

- **Un robot vrai, mais simple.** Le robot virtuel se rapproche des robots des
  écoles (Bee-Bot, Thymio, mBot, micro:bit) sans les copier : les différences
  sont dites (§6). Ce qu'on apprend à l'écran se refait en classe, et chaque
  mission le dit, avec les vraies touches du Bee-Bot quand c'est possible.
- **Une seule idée nouvelle par mission.** On ne choisit jamais entre plus de
  quatre pièces ; un essai raté n'enlève rien ; après deux essais, Pio propose
  son aide à voix haute, puis Bitou montre, et l'enfant refait seul (une seule
  étoile après l'aide).
- **Les robots servent à quelque chose.** Chaque mission part d'un besoin
  d'une personne du village. Le robot réussi reste dans le monde et y
  travaille : le jardin pousse, le marché s'anime.

---

## 2. Ce qui change avec l'âge

| Classe | Robot de l'année | Comment on le commande | Ce qu'il sent | Ce qu'on construit |
| --- | --- | --- | --- | --- |
| CI | Le petit rover du jardin | Flèches absolues (en haut, en bas, à gauche, à droite), 4 à 10 cartes | Rien : il obéit | On monte les pièces : roues, pile, pince, arrosoir, lampe (au plus quatre choix) |
| CP | Le porteur du marché | « avance » et « pivote », carte « répète », jusqu'à 10 cartes | Le capteur d'obstacle, déjà monté | On choisit une pièce : la pince ou le panier |
| CE1 | La pirogue-robot (un robot qui tourne sur place, comme Blue-Bot ou Thymio) | « avance », « tourne », événements « quand… » | Bouton, obstacle, lumière | Deux emplacements : avant et dessus |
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

Chaque année compte **trois étapes**. Une étape, ce sont **six missions et un
défi** qui les réunit : 21 missions par année, **126 en tout**, plus le garage
libre et la panne du jour (§5). Le défi est ouvert dès le début (« défi
d'abord ») et couvre toutes les notions de son étape.

Règles de construction, vérifiées par des tests (`lib/robotics/__tests__/`) :

- **Une notion par mission**, la carte ou la pièce qui s'y rapporte sans laquelle
  aucun programme de la boîte ne réussit au plus court (champ `needs`).
- **Le « par » est le minimum.** Un solveur (`lib/robotics/solver.ts`) essaie
  tous les programmes de la boîte dans le vrai moteur ; la deuxième étoile est
  donnée pour ce minimum, jamais pour moins.
- **Plusieurs mondes** par mission (champ `more`) ; l'étoile dorée n'est jamais
  sur le plus court chemin, donc on peut gagner la deuxième étoile sans elle.
- **Chaque étape a un jeu de prédire ou de réparer**, et un défi en dernier.

Les sept axes (repris des études, §9) : **A** qu'est-ce qu'un robot (sentir,
décider, agir) ; **B** mouvement et programmation ; **C** capteurs et
rétroaction ; **D** mécanismes et structures ; **E** énergie et électricité ;
**F** démarche de projet ; **G** robots, société et IA.

Types : *programme* (poser des cartes), *monter* (choisir des pièces),
*réparer* (une carte est fausse), *prédire* (où va-t-il arriver ?), *raccourcir*
(un programme qui marche mais est trop long), *sans écran* (jeu débranché,
jamais bloquant), *atelier* (libre), *défi*.

### CI · « Le jardin de Mame » (construit, §8)

Robot : le petit rover du jardin, une coccinelle à roues. Une case par pas.
Flèches absolues : « en haut » va vers le haut de l'écran, sans que le rover ait
à tourner. (Ce n'est pas ce que fait un Bee-Bot, dont ← et → pivotent : la carte
« En vrai » traduit chaque programme en vraies touches.)

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. Le rover se réveille | Bonjour rover (direct : une flèche, un pas ; trois jardins) · Les parties du rover (monter) · Le drapeau du jardin (programme) · Le rover a faim (monter : sans pile, rien) · Le grand détour (programme) · Le rover se trompe (réparer) · **Défi : la première récolte** (monter + deux jardins) | A B E |
| 2. Porter et déposer | La pince (programme) · Au panier (prendre puis déposer) · La mangue cachée (programme) · Le seau d'eau (programme) · Quelle pièce ? (monter) · Le moins de cartes (raccourcir) · **Défi : le marché du samedi** | A B D |
| 3. Le jardin grandit | La graine du jardin (planter) · Arroser · La lampe du soir (allumer) · Le rover ne voit pas (prédire, trois mondes) · Joue au robot (sans écran, jamais bloquant) · Le rover danse (atelier) · **Défi : le jardin de Mame** | B E G |

### CP · « Le porteur du marché de Sandaga » (construit le 14 décembre 2026)

Robot : un chariot à six roues qui porte des paniers. Il a un avant : « avance » ;
« tourne à gauche » ; « tourne à droite » (il pivote sur place, comme un Bee-Bot).
Missions : `lib/robotics/missions-cp.ts`.

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. Les courses de Sandaga | Avance et pivote (programme) · Le programme d'un ami (prédire, trois mondes) · La carte répète (programme) · Répéter un pas de deux (programme, escaliers) · L'erreur cachée (réparer) · Le plus court (raccourcir) · **Défi : la tournée de Sandaga** | A B |
| 2. Le robot s'arrête tout seul | L'œil du chariot (monter le capteur) · Jusqu'à l'obstacle (programme, trois distances) · Le bout du couloir (programme) · Que voit le chariot ? (prédire) · La lampe du soir (monter : pile et lampe) · Le marché de nuit (programme) · **Défi : le couloir de nuit** | A B C E |
| 3. Le bon robot pour le bon travail | Pince ou lampe ? (monter) · Robot ou personne ? (sans écran, jamais bloquant) · Réparer une roue (réparer) · Deux courses d'un coup (programme) · Un robot pour ma famille (atelier) · La grande tournée (programme, « mains précises ») · **Défi : le marché au complet** | B D F G |

Ce que la construction a appris (et que les tests gardent) : le solveur a trouvé
des programmes plus courts que prévu, par exemple deux boucles « jusqu'à
l'obstacle » imbriquées qui longent tout un couloir en L, ou une boucle
« avance, prends, pose » qui marche sur n'importe quelle longueur. Les mondes ont
été changés pour que la notion visée reste nécessaire ; pour la dernière, le
monde a des « mains précises » : une pince qui se ferme sur rien arrête le
programme (`strictHands`, verdict « miss »).

### CE1 · « La pirogue-robot de Joal » (construit le 14 décembre 2026)

Robot : une petite pirogue autonome qui rapporte les filets. Elle a un avant :
« avance », « tourne à gauche », « tourne à droite ». Missions :
`lib/robotics/missions-ce1.ts`.

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. La pirogue a un avant | Sa gauche, ma gauche (programme) · Où va-t-elle arriver ? (prédire, trois mondes) · Sa gauche, sur le papier (prédire : la pirogue regarde vers l'enfant) · Le long chenal (programme de 10 cartes) · Le plus court chemin (raccourcir) · La pirogue perdue (réparer) · **Défi : la remontée du fleuve** | B C |
| 2. Quand… alors | Quand je touche le bouton (règles, trois distances) · Quand il y a un obstacle, tourne (règles) · Quand il fait nuit, allume (règles : on part à la nuit tombée, lampe éteinte le jour) · Deux règles qui se gênent (réparer : seule la première règle joue) · Quelle règle d'abord ? (prédire) · Les bouées vertes (règles : le vert fait tourner, l'obstacle arrête) · **Défi : la pêche de nuit** | C |
| 3. Le levier et le circuit | Le levier soulève le filet (monter) · Conducteur ou isolant (monter : fil de cuivre ou ficelle) · L'interrupteur (monter) · Ma pirogue-robot (atelier) · Tester, dire ce qui marche (sans écran, jamais bloquant) · Le filet qui n'arrive pas (réparer) · **Défi : la pêche du soir** (monter puis programmer) | C D E F G |

Le mode règles du moteur (voir `docs/module-robotique-moteur.md`) : une carte
« quand » ouvre une règle et la suivante la ferme, sans carte « fin ». À chaque
tique, la première règle vraie joue, puis le moteur avance si on l'a démarré ;
au rejeu, la carte « quand » de la règle qui joue s'allume. L'écran montre une
règle par ligne. Ce que le solveur a trouvé : « quand obstacle, arrête et
allume » allumait la lampe le soir en arrivant ; les mondes de nuit font arriver
la pirogue avant la nuit, et le but « lampe de nuit » refuse une lampe allumée
le jour. Une seule carte « tourne à gauche » au départ menait au but par un
raccourci : un rocher le bouche.

### CE2 · « L'arroseur des champs des Niayes » (construit le 14 décembre 2026)

Robot : un robot arroseur qui suit les rangées d'oignons. Missions :
`lib/robotics/missions-ce2.ts`.

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. Sentir, décider, agir | Les trois verbes du robot (prédire) · Jusqu'à la dalle verte (programme) · Si… alors (programme : « si rouge, tourne » dans une boucle) · Répète jusqu'à (programme, trois rangées) · Suivre un chemin coloré (programme) · La dalle qui ne vient pas (réparer) · **Défi : la rangée d'oignons** | A B C |
| 2. Le soleil fait rouler | Le panneau solaire (monter) · Le moteur dans le circuit (monter) · Poulie et courroie (monter : la courroie ou l'élastique qui glisse) · Le triangle tient mieux (monter : le cadre qui porte le seau plein) · Nuit sans soleil (prédire) · La batterie à plat (réparer) · **Défi : le tour du champ au soleil** (monter puis programmer) | B C D E |
| 3. Le concours du village | Le règlement du concours (monter : trois contraintes) · Le carnet de bord (sans écran) · Robots et métiers au Sénégal (sans écran) · Le plan avant de construire (atelier) · Un robot, trois champs (un seul programme pour trois mondes) · Le test qui échoue (réparer : sentir au lieu de compter) · **Défi : le grand concours** | C D E F G |

Le moteur a appris la chaîne d'énergie : une batterie qui tient quelques cases
(`World.energy`, jauge à l'écran) et la carte « recharge au soleil » (le panneau
solaire, rien la nuit) ; dans un monde `chain`, rouler demande le moteur et la
courroie, et porter le seau plein le cadre en triangle. La « poulie qui glisse »
du plan est devenue « La batterie à plat » (une carte à changer dans un
programme) ; la poulie est à l'étape 2 (monter). Ce que le solveur a trouvé :
une boucle « répète 3 fois » double qui suit une rangée régulière sans regarder
la couleur (les virages ne tombent plus à intervalles réguliers), et
« jusqu'à l'obstacle » qui s'arrêtait sur le vert collé au bord (la case après
le vert est libre).

### CM1 · « Le robot pompier de la ville » (construit le 14 décembre 2026)

Robot : un robot pompier à engrenages (reprend le scénario Éduscol « La
robotique au service de l'humain », 2025). Missions : `lib/robotics/missions-cm1.ts`.

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. Mesurer la distance | Le capteur de distance et son seuil (programme, trois rues) · Si… sinon (prédire, trois rues) · Compter avec une variable (programme : compter ses pas jusqu'au feu, en refaire autant vers la borne) · Comparer deux programmes (raccourcir) · Quel seuil ? (prédire) · Le seuil trop petit (réparer : le robot brûle) · **Défi : le premier incendie** | B C |
| 2. Vite ou fort ? | Petite roue, grande roue (monter : l'engrenage transmet le mouvement) · Monter la rampe (monter : l'engrenage fort) · Traverser la rue (monter : l'engrenage rapide avant le feu rouge) · La chaîne d'énergie (prédire : où le camion cale) · Énergies du Sénégal (sans écran) · L'engrenage qui saute (réparer : la vitesse lente oubliée) · **Défi : le feu en haut de la colline** (monter la boîte de vitesses, puis programmer) | C D E |
| 3. La démarche de l'ingénieur | Besoin, contraintes, solutions (sans écran) · L'algorithme en mots, puis en blocs (programme) · Mon bloc : une fonction (programme) · Tester, améliorer (raccourcir avec « mon bloc ») · Le feu qui revient (prédire : « mon bloc » avec un « si… sinon ») · Le bloc qui se trompe (réparer dans la fonction) · **Défi : le grand feu** | C F G |

Le moteur a appris : le capteur de distance (cases libres jusqu'au premier
obstacle, cartes « jusqu'à distance < 1, 2, 3 » et « si distance < 2… sinon »),
les feux (`x` : s'en approcher à côté brûle ; la lance éteint le premier feu
jusqu'à trois cases devant ; arroser dans le vide vide la citerne), le compteur
(« compteur + 1 », « répète compteur fois »), « mon bloc » (une fonction
définie une fois, appelée ailleurs, sans appel dans elle-même), et les
engrenages (`World.gears` : rouler demande un engrenage ; une rampe `h` fait
caler la vitesse rapide ; `World.timeLimit` : le feu rouge, deux tops par case
en lente, un en rapide ; la boîte de vitesses et ses cartes). Ce que le solveur
a trouvé : arroser à chaque pas dans une boucle éteignait tous les feux sans
mesurer la distance (arroser dans le vide arrête maintenant le robot) ; un
« si… sinon » se remplaçait toujours par un « si » plus court (la mission est
devenue « prédire ») ; « mon bloc » appelé trois fois rendait le solveur trop
lent (deux appels, et le geste commence par tourner, pour que la fonction soit
plus courte que deux copies). Le solveur a appris à ignorer les débuts de
programme qui mènent au même état, et le moteur arrête les boucles vides
imbriquées (`MAX_PLAYED`).

### CM2 · « Mission recyclage » (construit le 14 décembre 2026)

Robot : un robot autonome qui suit une ligne, fait marcher les machines du
centre de tri et trie les déchets. Missions : `lib/robotics/missions-cm2.ts`.

| Étape | Missions (type) | Axes |
| --- | --- | --- |
| 1. Le robot autonome | Deux capteurs ensemble (programme : la ligne et la dalle verte) · Calibrer un seuil (programme : le capteur voit une ou deux cases de trop) · Suivre une ligne en zigzag (programme) · Éviter les obstacles (programme : tourner quand un obstacle est à une case) · Le bruit du capteur (prédire : un faux écho) · Le robot qui hésite (réparer : mesurer deux fois) · **Défi : le robot autonome** (suivre la ligne jusqu'à la presse, capteur mal réglé) | B C |
| 2. Mécanismes | Bielle, came, crémaillère : tourner devient pousser (monter) · Solide ou fragile ? (monter : renfort ou ruban) · Blocs à réglage (programme : « avance 3 ») · Du bloc au texte (programme, cartes en texte : « avance(3) ») · Quel mécanisme ? (prédire : où le robot sans bielle s'arrête) · La came qui coince (réparer : le robot ne regarde pas la presse) · **Défi : le centre de tri tourne** (monter, puis programmer) | B D |
| 3. Un robot qui apprend | Apprendre au trieur avec des exemples (programme) · Quand les exemples sont mauvais, il se trompe (prédire) · Le tri qui dérape (réparer) · Robots, emploi et déchets électroniques (sans écran) · Mon robot : le plan (atelier) · Mon robot : l'essai (atelier) · **Chef-d'œuvre : le trieur du quartier** (quatre bacs, le moins d'exemples), présenté à la classe | F G |

Le moteur a appris : le capteur de ligne, le capteur mal réglé (`offset`), le
faux écho (`noise`) et la mesure en double, les machines et leurs mécanismes,
la charge lourde, les cartes à réglage, l'affichage en texte (`Mission.text`),
et le trieur qui apprend par l'exemple (`docs/module-robotique-moteur.md`,
points 4 à 6). Ce que le solveur a trouvé : un robot qui tourne sur place
jusqu'à voir la ligne à sa droite suivait l'escalier sans la carte « ligne à
gauche » (la ligne est maintenant bordée de balles de déchets) ; un escalier
régulier se suivait par une boucle sans capteur (les marches n'ont plus la même
longueur) ; « jusqu'à distance < 2 » imbriqué suivait les murs sans regarder la
ligne (la ligne tourne là où la voie reste libre devant) ; dans le défi, suivre
la ligne jusqu'à la presse se fait en une seule boucle, plus courte que « ligne,
puis dalle verte, puis presse ». Le chef-d'œuvre a une astuce : à égalité, le
trieur suit le premier exemple, donc « le sac va au plastique » posé en premier
range aussi la bouteille.

Ce que le moteur a dû apprendre pour les niveaux 3 à 6 :
`docs/module-robotique-moteur.md`.

### Équivalences avec « Code avec Pio »

Les deux modules enseignent les mêmes idées ; les mots de l'enfant ne doivent
pas se contredire d'un écran à l'autre.

| Robotique | Code avec Pio | Remarque |
| --- | --- | --- |
| « prends » / « pose » | carte « Ramasse » | même geste, la pince en plus ici |
| « avance », « pivote » | flèches relatives | le rover de CI utilise des flèches absolues |
| « répète 3 fois » | « Répète » | identique |
| « Le rover se trompe » | « Oups ! » (réparer) | titres distincts exprès |
| « La graine du jardin » | « Planter une graine » | autre monde, autre robot |
| « Les courses de Sandaga » | « Les grandes courses » | autre classe, autre titre |

### Six niveaux qui ne dépendent pas de la classe

Demande du propriétaire (13 décembre 2026) : un enfant de CM2 qui découvre la
robotique doit pouvoir commencer au début. Chaque chantier est donc aussi un
**niveau** (1 : le jardin de Mame … 6 : mission recyclage), et c'est le niveau,
pas la classe, qui ouvre les missions.

- **Sans choix, niveau 1** pour tout le monde. La classe ne fait que conseiller :
  l'écran de choix dit « conseillé s'il a fait les niveaux précédents », jamais
  « conseillé pour sa classe », pour ne pas pousser un débutant de CM2 au niveau 6.
- **Le niveau monte tout seul** (`effectiveLevel`, `lib/robotics/levels.ts`) :
  l'enfant peut tenter les défis dès le début ; quand il a réussi les trois défis
  d'un niveau, le suivant s'ouvre. Le choix de l'adulte est un plancher : l'enfant
  ne descend jamais dessous.
- **Qui choisit** (`lib/robotics/levels.ts`, `mayChooseLevel`) : pour un enfant
  inscrit dans une école, l'école (directeur, professeur de l'enfant) ; le parent
  voit le niveau sans le changer. Pour un enfant sans école, sa famille (parent,
  tuteur ou professeur rattaché). L'admin peut toujours.
- **Où** : `/parent/children/robotique?id=` (le parent), la page Élèves du
  professeur, les réglages de l'école. Chaque niveau y montre son programme
  complet : ce que l'enfant apprend, les trois étapes, le robot, ce qu'il faut
  savoir avant, les robots de classe avec lesquels refaire les missions.
- **Serveur** : table `roboticsPlacement` (une ligne par enfant, qui le suit
  d'une école à l'autre), `convex/robotics/placement.ts`. Les étoiles sont dans
  `roboticsProgress` (`convex/robotics/progress.ts`). Un niveau dont les missions
  ne sont pas construites est décrit mais pas choisissable : les niveaux 1 et 2 le sont aujourd'hui.
- Aperçu sans compte : `/dev/robotique-niveaux`.

## 5. Pourquoi l'enfant veut revenir (sans piège)

- **Le garage.** Chaque robot réussi y reste. L'enfant le peint et lui colle des
  autocollants gagnés en jouant (jamais achetés).
- **Le monde qui change.** Les robots réussis travaillent dans le monde : le
  jardin de Mame pousse, le marché s'anime. Revenir, c'est voir son village
  mieux qu'hier.
- **La panne du jour.** Chaque jour, un robot du garage tombe en panne : un
  programme cassé à réparer en deux minutes. Pas de série à perdre.

Construits le 14 décembre 2026 (`lib/robotics/garage.ts`,
`components/robotics/garage-screen.tsx`) : un robot entre au garage quand le
premier défi de son niveau est réussi ; l'enfant le peint (huit couleurs) et
lui pose jusqu'à trois autocollants, un par défi réussi et trois pour les
pannes réparées (1, 5, 15). La panne du jour est fixée par la date : un robot
du garage, une mission de programme qu'il a réussie, une carte changée pour la
même forme qui fait échouer le programme. L'appareil compte les pannes
réparées (une par jour au plus), jamais les jours manqués. Les goûts et le
compte vivent sur l'appareil ; les autocollants se déduisent des étoiles.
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
| Bee-Bot, Blue-Bot | Pas de 15 cm. ↑ avance, ↓ recule, ← et → pivotent sur place d'un quart de tour. Ni pince, ni arrosoir, ni capteur : on traduit « prends » par « Pause » (un enfant fait le geste). | CI–CE1 |
| Thymio | « quand… alors » (événements), capteurs de proximité et de sol qui lisent **clair et sombre** (pas le vert ou le rouge), couleurs des LED | CE1–CM2 |
| mBot, micro:bit (Cutebot, Maqueen) | Ultrasons, suivi de ligne, écran de LED | CE2–CM2 |
| LEGO Education (CS & AI ; WeDo 2.0 ; SPIKE n'est plus vendu depuis le 30 juin 2026) | Moteur en degrés, capteur de couleur, engrenages | CE1–CM2 |
| Sans robot | Un enfant joue le robot sur un quadrillage, cartes imprimées | Toutes |

**Kit conseillé** (décision du 13 décembre 2026) : Blue-Bot jusqu'au CE1, puis
micro:bit avec une voiture (Cutebot ou Maqueen), moins cher qu'un kit LEGO et
programmable par blocs puis en texte. Un réglage de l'école choisit le kit.

Chaque mission porte une fiche pour le maître : objectif, attendu officiel
cité, durée, matériel (avec ou sans robot), déroulé, trace écrite, vocabulaire.
Les attendus cités :

- **France.** Mathématiques cycle 2 (2024) : coder et décoder des déplacements
  avec des repères relatifs au robot (« avance », « tourne à gauche »), sur
  quadrillage dès le CP, logiciel dès le CE1. Sciences et technologie, nouveaux
  programmes (BO n° 24 du 11 juin 2026), **en application à la rentrée 2026
  pour le cycle 2 et la rentrée 2027 pour les cycles 3 et 4** (dates à
  vérifier avant de les citer à une école) : objets techniques et besoins,
  algorithmes et programmation, essai-erreur en CM2. Le programme « Questionner
  le monde » de 2020 est remplacé : ne plus le citer. Ressource Éduscol « La
  robotique au service de l'humain » (2025).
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
- **La DA** (décision du 14 décembre 2026) : la 3D est repeinte à la DA de
  l'application. Derrière le plateau, le décor du camp (`StageBackdrop`) ; le
  sol est un disque de sable qui s'efface dans ce décor ; toutes les matières
  passent par `Paint` (`components/robotics/toon.tsx`, aplats à trois tons) ;
  les couleurs des thèmes et des robots sont dans
  `components/robotics/palette.ts`. Avec « mouvement réduit », le plateau ne
  tourne plus, l'étoile non plus, et robot et caméra se posent d'un coup
  (prop `still`).
- **Le plateau 2D** (`components/robotics/scene2d.tsx`) sert sur les
  téléphones modestes (`useDeviceTier()` = `lite`) et quand le WebGL manque :
  dalles des couleurs du thème dans un cadre en bois, choses du monde en
  images du catalogue (`lib/item-images.ts`) ou en jetons crème, robot vu de
  dessus avec sa flèche. Il garde la peinture du garage.
- **Si le WebGL manque**, Pio le dit à voix haute et le monde s'affiche en 2D
  (`components/robotics/scene2d.tsx`) : les cartes, les voix et les étoiles
  fonctionnent pareil. La 3D se met en veille quand rien ne bouge
  (`frameloop="demand"`), pour la batterie des tablettes.
- **Les buts se jugent à la fin du programme**, pas à chaque pas : un robot qui
  passe sur le drapeau mais continue n'a pas réussi (verdict « il a continué »).
  C'est ce qui permet aux capteurs d'être lus vraiment (`lib/robotics/engine.ts`).
- **La progression** est gardée sur l'appareil, par élève
  (`lib/robotics/progress.ts`), et sur le serveur (`roboticsProgress`). Le
  serveur vérifie la forme (mission connue, 0 à 3 étoiles) et garde le meilleur ;
  il ne rejoue pas les programmes, car aucune étoile ne vaut de l'argent ni un rang.
- **Une mission a plusieurs mondes** : l'écran les enchaîne (« Bien joué ! Un autre
  jardin t'attend »). Les étoiles de la mission sont la moyenne des mondes.
- **L'aide est graduée** : après deux essais ratés, Pio propose de l'aide ; Bitou
  montre une solution ; le plateau se vide et l'enfant refait seul (une étoile
  au plus après l'aide). En prédire, un bouton « Regarde » montre où le rover va
  vraiment.

---

## 8. Ce qui est construit, et la suite

Construit le 13 décembre 2026 :

- le moteur (déplacements absolus et relatifs, pince, dépôt, arrosage, lampe,
  capteur d'obstacle, capteur de couleur, répète, si, répète jusqu'à), avec
  buts jugés à la fin et le verdict « il a continué » ;
- un solveur qui sert aux tests (`lib/robotics/solver.ts`) : le « par » est le
  minimum, chaque notion enseignée est nécessaire, une carte fausse se corrige
  en une carte ;
- le chantier CI complet (21 missions, trois mondes pour les missions-clés), les
  chantiers CP, CE1, CE2, CM1 et CM2 complets (21 missions chacun, le 14 décembre 2026) ;
- le mode règles « quand… alors » (bouton, obstacle, nuit, vert ; priorité par
  l'ordre), le levier, le circuit de la lampe (fil de cuivre ou ficelle,
  interrupteur) et le capteur de lumière, pour le CE1 ; la chaîne d'énergie
  (batterie, panneau solaire, moteur, courroie, cadre en triangle) pour le CE2 ;
  le capteur de distance et ses seuils, « si… sinon », le compteur, « mon
  bloc », les feux et les engrenages (rampe, feu rouge, boîte de vitesses) pour
  le CM1 ; le capteur de ligne, le bruit et le calibrage, les mécanismes
  (bielle, came, crémaillère), les cartes en texte et le trieur qui apprend par
  l'exemple pour le CM2 ;
- l'écran 3D (et 2D sans WebGL) : le monde, le robot construit de ses pièces,
  l'établi, les cartes qui passent à la ligne, les trois caméras, le pas à pas,
  l'aide graduée, les étoiles, la carte « En vrai » avec les touches du Bee-Bot ;
- les phrases de Pio (consignes, bravos, messages, étapes du jeu débranché, noms
  des emplacements) avec sa voix, dans `public/voix-robotique/`
  (`scripts/build-voix-robotique.mjs`) ;
- la progression par élève, sur l'appareil et sur le serveur, et le niveau qui
  monte avec les défis ;
- la route élève `/student/robotique` (plein écran ; pas encore liée depuis
  l'accueil) et la démo `/dev/robotique`, toutes missions ouvertes.

À faire, dans l'ordre proposé :

1. Allumer le module par école, puis le lier depuis l'accueil.
2. Le monde qui change (§5) : le garage et la panne du jour sont construits.
3. Une feuille de flèches à imprimer pour le jeu sans écran, les fiches du
   maître et le réglage du kit de l'école.
4. Le mode classe et le tableau de bord du maître.
5. Un essai avec de vrais enfants et une enseignante sénégalaise.

**À trancher :** qui allume le module (l'école, comme pour le code ?) ; le kit
par école ou par classe ; la date de l'essai avec une enseignante ou une école
pilote ; les noms (« Les robots de Bitou », les personnes du village).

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
- **Le marché.** LEGO a arrêté SPIKE (ventes jusqu'au 30 juin 2026) pour son kit
  « Computer Science & AI ». En France, Bee-Bot et Blue-Bot sont les robots les
  plus demandés au primaire, Thymio ensuite. Au Sénégal, les programmes publics
  (Xam ak Jang Tech, Écoles numériques de la Fondation Sonatel, Vacances
  technologiques de l'ARTP, projet pilote de Saint-Louis) ne disent pas quel
  matériel ils achètent : à demander sur place. La plupart des écoles n'auront
  pas de robot : le simulateur est le robot.
- **Les contraintes.** Un seul appareil par classe, souvent ; classes de plus
  de 50 élèves ; courant et réseau intermittents. D'où le mode classe, le
  hors-ligne et une activité débranchée par mission.
