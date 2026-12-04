# Module « Code avec Pio » : programme et intégration

Proposition du 3 décembre 2026. Les écrans du niveau 1 sont construits (§12) ;
le reste est à faire. Ce document fixe le programme complet, du CI au CM2, puis la façon de l'intégrer à Jotna School.
Les points marqués **à trancher** attendent une décision du propriétaire.

La maquette des écrans est ici : https://claude.ai/artifact/66R4uZ4tbniXSzpCtnyPpJ
(canevas privé, 26 écrans). L'histoire de Bitou, ses étapes de réparation et les
cinématiques sont au §11, écrit après les retours du propriétaire le même jour.

---

## 1. L'idée en une page

Un soir, une étoile tombe près du camp. Au matin, Pio trouve dans un cratère un
petit robot cassé : **Bitou** (nom à trancher). Il vient de la station des
étoiles. Bitou ne comprend que des instructions simples, données dans l'ordre.
L'enfant apprend à lui parler pour le réparer. Chaque leçon réussie lui rend une
pièce, chaque niveau le répare un peu plus, et le sixième le ramène chez lui, à
la station des étoiles (§11).

Ce que l'enfant apprend, dans l'ordre :

1. une instruction, puis une suite d'instructions ;
2. répéter (les boucles) ;
3. trouver et corriger une erreur (le débogage) ;
4. réagir à un événement (« quand on touche… ») ;
5. décider (« si… alors… sinon ») ;
6. retenir une valeur (les variables) ;
7. inventer ses propres blocs (les fonctions) ;
8. passer des blocs au texte, et comprendre les données et l'IA.

Trois principes tiennent tout le module :

- **On programme un personnage qui bouge tout de suite.** Pas de cours magistral
  avant de jouer : chaque notion se découvre en faisant bouger Bitou.
- **Une erreur n'est jamais une faute.** Bitou se cogne, fait « oups », et
  l'enfant corrige. Corriger un programme, c'est la compétence qu'on apprend.
- **Le contenu suit l'âge de l'enfant autant que son niveau.** Un élève de CM1 qui
  découvre le code ne refait pas les leçons de CI dessinées pour un enfant de
  six ans : il prend une passerelle rapide écrite pour son âge (§4).

---

## 2. Ce qui change avec l'âge

| Classe | Âge | Ce que l'enfant sait faire | Ce que l'écran en tire |
| --- | --- | --- | --- |
| CI | 6 ans | Ne lit pas. Repère haut, bas, gauche, droite sur une image. Mémoire courte. | Aucun texte à lire : tout est dit par Pio. Flèches absolues (↑ ↓ ← →). Grille de 3 × 3 à 5 × 5. Programmes de 6 flèches au plus ; 8 cartes quand la carte « ramasse » s'ajoute. Grosses cartes à toucher, pas de glisser. |
| CP | 7 ans | Lit des mots simples. Compte jusqu'à 100. | Programmes jusqu'à 10 cartes. Le nombre de répétitions s'affiche en points, puis en chiffre. |
| CE1 | 8 ans | Lit des consignes courtes. Commence à se mettre à la place d'un autre. | Le robot a un avant : « avance », « tourne à gauche », « tourne à droite ». Premières créations interactives. |
| CE2 | 9 ans | Raisonne sur « si… alors ». Aime inventer des histoires. | Conditions, « répète jusqu'à », boucles dans les boucles. Projets en plusieurs scènes. |
| CM1 | 10 ans | Coordonnées et angles en mathématiques. Plus d'autonomie. | Variables, si/sinon, fonctions, tortue qui dessine. Liens explicites avec les maths. |
| CM2 | 11 ans | Prêt pour l'abstraction. Curieux du monde numérique. | Fonctions à réglage, listes, algorithmes, passage au texte, données et IA. Projet final. |

Deux règles du dépôt s'appliquent ici comme ailleurs :

- **En CI, une chose nommée a son image** (`AGENTS.md`, `lib/item-images.ts`).
  La pierre, le baobab, la graine, le poisson, la pirogue, l'étoile sont déjà
  au catalogue. La pile et le boulon ont été dessinés pour la maquette
  (`docs/module-code-assets/`) et restent à y faire entrer. Le tambour, le
  panier et la brosse à dents n'existent pas encore : il faudra les fabriquer
  avant d'écrire une leçon qui les nomme.
- **Pas de compte à rebours, pas de classement entre enfants, rien ne
  s'achète avec de l'argent** (`docs/economie-du-jeu.md`).

---

## 3. Le programme, niveau par niveau

Six niveaux, un par classe. Chaque niveau compte **huit leçons**, un
**Gardien** (le défi de fin de niveau), un **atelier libre** et une **capsule
« Citoyen du numérique »**. Soit 60 étapes sur le chemin, 6 projets et 6
capsules. À deux séances par semaine, un niveau tient dans une année scolaire,
avec le temps de réviser.

### Niveau 1 · CI · « Bitou se réveille » (le camp)

But : comprendre qu'une instruction fait une action, et qu'on les donne dans
l'ordre.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | Bitou écoute | Pio dit « monte », l'enfant touche la flèche ↑ : Bitou avance d'une case. Contrôle direct, une flèche à la fois. |
| 2 | Le chemin de la pile | Guider Bitou jusqu'à la pile sur une grille de 3 × 3, toujours en contrôle direct. |
| 3 | Les cartes-flèches | Poser deux ou trois flèches **avant** d'appuyer sur ▶. L'enfant prépare, puis la machine exécute : c'est la notion centrale du niveau. |
| 4 | Le matin de Bitou | Remettre dans l'ordre les images d'une routine (se lever, se laver, s'habiller, manger). Un ordre d'instructions dans la vie de tous les jours. |
| 5 | Plus loin | Programmes de quatre à six cartes, avec des pierres à contourner. |
| 6 | Oups ! | Bitou se cogne : une carte est fausse. La toucher pour la changer. Premier débogage. |
| 7 | Tout ramasser | Nouvelle carte « ramasse » : récolter trois boulons sur le chemin. |
| 8 | Les motifs | Continuer une suite de couleurs et de sons (le type `pattern` existe déjà). Elle prépare les boucles. |
| ★ | Gardien du camp | Une grille de 5 × 5 qui demande tout ce qui précède. |
| ✎ | Atelier | Poser des objets sur la grille et faire danser Bitou. Rien n'est noté. |
| ☺ | Citoyen du numérique | « Un écran, et un adulte pas loin. » |

### Niveau 2 · CP · « Le marché de Bitou »

But : des programmes plus longs, la répétition, chercher l'erreur.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | Les grandes courses | Programmes jusqu'à huit cartes, entre les étals. |
| 2 | Encore et encore | Repérer que la même carte revient : compter les flèches identiques. |
| 3 | La carte « répète » | Répéter une carte de 2 à 5 fois. Le nombre s'affiche en points. |
| 4 | Un pas de danse | Répéter un groupe de deux cartes. |
| 5 | La chasse aux bugs | Deux erreurs à trouver dans le même programme. |
| 6 | Le chemin le plus court | Réussir avec le moins de cartes possible : c'est la troisième étoile. |
| 7 | Les dessins secrets | Colorier une grille en suivant des symboles (décoder), puis coder un petit dessin pour Pio. S'appuie sur le type `pixel-art`. |
| 8 | Planter une graine | Remettre dans l'ordre les étapes : creuser, planter, arroser, attendre. Un algorithme, c'est une recette. |
| ★ | Gardien du marché | Un parcours long où « répète » fait gagner beaucoup de cartes. |
| ✎ | Atelier | Composer une danse pour Bitou, avec des sons. |
| ☺ | Citoyen du numérique | « Mon nom et mon adresse sont à moi : je ne les donne pas. » |

### Niveau 3 · CE1 · « Le fleuve »

But : se mettre à la place du robot, répéter avec un nombre, réagir à un
événement.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | Bitou tourne | Bitou a un avant : « avance », « tourne à gauche », « tourne à droite ». Une flèche montre où il regarde. |
| 2 | Où va-t-il arriver ? | Lire un programme et toucher la case d'arrivée. Lire du code avant d'en écrire. |
| 3 | Répète 4 fois | La boucle avec un nombre écrit. |
| 4 | Le carré de la pirogue | Une boucle qui fait faire un carré à la pirogue. |
| 5 | Quand je touche… | Premier événement : quand on touche Bitou, il saute ; quand on touche le poisson, il plonge. |
| 6 | Chacun son programme | Deux personnages, chacun avec son propre programme. |
| 7 | Bitou fait ce qu'on dit | Pio suit des instructions floues et dessine n'importe quoi. Un ordinateur ne devine pas : il faut être précis. |
| 8 | Lire, prédire, corriger | Débogage avec des virages. |
| ★ | Gardien du fleuve | Traverser le fleuve de pirogue en pirogue. |
| ✎ | Projet | Une scène du fleuve où chaque chose réagit quand on la touche. |
| ☺ | Citoyen du numérique | « Le temps d'écran : jouer, puis faire autre chose. » |

### Niveau 4 · CE2 · « La forêt des baobabs »

But : décider, répéter sans savoir combien de fois, écrire un programme qui
marche partout.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | Si… alors | « Si une pierre est devant, saute. » |
| 2 | Répète jusqu'à | « Avance jusqu'au baobab » : le chemin change de longueur, le programme ne change pas. |
| 3 | Bitou regarde | Bitou lit la couleur de sa case et agit selon elle. |
| 4 | Des boucles dans les boucles | Planter des rangées d'arbres : une boucle dans une autre. |
| 5 | Un programme pour toutes les forêts | Le même programme doit réussir sur trois forêts différentes. C'est généraliser. |
| 6 | La condition cassée | Déboguer un « si » qui teste la mauvaise chose. |
| 7 | Vrai ou faux ? | « La chèvre est blanche ET petite » : relier ET et OU à des images. |
| 8 | Mon premier jeu | Des boulons tombent ; si un boulon touche le panier, il disparaît et un son joue. |
| ★ | Gardien de la forêt | Un labyrinthe qui change à chaque partie : seul un programme général passe. |
| ✎ | Projet | Une histoire interactive en trois scènes. |
| ☺ | Citoyen du numérique | « En ligne aussi, on est gentil. Et on parle à un adulte quand quelque chose fait peur. » |

### Niveau 5 · CM1 · « La ville »

But : retenir une valeur, inventer ses blocs, relier le code aux mathématiques.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | La boîte à nombre | Une variable compte les cauris ramassés. |
| 2 | Si… sinon | Deux chemins possibles selon une condition. |
| 3 | Mes propres blocs | Créer le bloc « contourne » et le réutiliser. Une fonction, c'est un raccourci qu'on nomme. |
| 4 | Le plan de la ville | Coordonnées (x, y) : « va en (3, 2) ». Lien direct avec le repérage en mathématiques. |
| 5 | La tortue dessine | « avance 50, tourne 90 » : carrés, triangles, étoiles. Les angles vus en mathématiques servent à dessiner. |
| 6 | Le langage des 0 et des 1 | Une image en noir et blanc écrite en 0 et 1 ; compter en binaire avec des cartes à points. |
| 7 | Ranger les sacs | Trier des sacs du plus léger au plus lourd avec une balance qui ne compare que deux sacs à la fois. Un algorithme de tri, sans écran de code. |
| 8 | Un jeu avec un score | Variable, condition et événement réunis. |
| ★ | Gardien de la ville | Livrer des colis à des adresses (x, y) avec le moins de blocs possible. |
| ✎ | Projet | Un jeu avec un score. |
| ☺ | Citoyen du numérique | « Un bon mot de passe, et je ne le prête pas. » |

### Niveau 6 · CM2 · « La station des étoiles »

But : abstraire, passer au texte, comprendre les données et l'IA.

| # | Leçon | Ce que fait l'enfant |
| --- | --- | --- |
| 1 | Des blocs avec un réglage | `polygone(côtés)` : un seul bloc pour tous les polygones. |
| 2 | Les listes | L'inventaire de la fusée : ajouter, retirer, parcourir. |
| 3 | Devine le nombre | Trouver un nombre entre 1 et 100 en coupant en deux à chaque essai. Comparer avec la stratégie au hasard. |
| 4 | Le plus court chemin | Relier des villages par le chemin le plus court sur un réseau. |
| 5 | Des blocs au texte | Le même programme en blocs à gauche, en texte à droite. L'enfant change une ligne et voit le bloc changer. |
| 6 | Mes premières lignes | Écrire `avance(3)` avec un clavier de mots (pas de saisie libre, pour éviter les fautes de frappe qui découragent). |
| 7 | Apprendre à une machine | Trier des photos pour « apprendre » à une machine à reconnaître un chat. Si les exemples sont mal choisis, elle se trompe : l'IA apprend de ce qu'on lui montre. |
| 8 | Vrai ou faux sur Internet | Repérer une fausse information, savoir à qui demander. |
| ★ | Gardien final | Une mission qui demande fonctions, listes et conditions. |
| ✎ | Chef-d'œuvre | Un projet libre, présenté au maître, puis le diplôme « Codeur de Pio ». |

---

## 4. Entrer dans le module à tout âge

Une école peut allumer le module en milieu de cycle : un élève de CM1 n'a
jamais fait les niveaux 1 à 4. Il ne doit pas pour autant jouer aux flèches
pour enfants de six ans. Trois portes d'entrée :

| Classe de l'élève | Porte d'entrée | Ce qu'il fait |
| --- | --- | --- |
| CI, CP | Niveau 1 | Le parcours tel quel. |
| CE1, CE2 | **Passerelle 1-2**, puis niveau 3 | Quatre leçons qui condensent séquences, boucles et débogage, présentées pour un enfant de 8-9 ans. |
| CM1, CM2 | **Passerelle 1-4**, puis niveau 5 | Six leçons qui condensent séquences, boucles, événements et conditions, présentées pour un enfant de 10-11 ans. |

Le placement suit les mêmes règles que le module Arabe
(`docs/module-arabe-coran.md`, §1) :

- le professeur (ses élèves), le directeur (son école) ou un admin peuvent
  placer un élève plus haut ;
- **placer ouvre des leçons, ça n'en valide aucune** ;
- **c'est un plancher, jamais un plafond** : tout ce qui précède reste ouvert,
  et un élève placé trop haut redescend seul ;
- ni l'élève ni le parent ne placent.

---

## 5. Une séance type (8 à 12 minutes)

| Moment | Durée | Ce qui se passe |
| --- | --- | --- |
| L'histoire | 30 s | Pio et Bitou rencontrent un problème (le pont est cassé, la pile est loin). Scène animée, voix de Pio. |
| Je montre | 1 min | Pio résout le premier défi pendant que l'enfant regarde, puis le refait avec lui. |
| À toi | 5 à 8 min | Trois à cinq défis, du plus simple au plus dur. |
| Défi bonus | facultatif | Plus difficile. Il rapporte des cauris en plus, jamais une note en moins. |
| La récolte | 30 s | Étoiles, cauris, et la pièce de Bitou gagnée. |

### Les étoiles

| Étoiles | CI | Du CP au CM2 |
| --- | --- | --- |
| ★ | Défi réussi | Défi réussi |
| ★★ | Réussi sans aide | Réussi sans aide |
| ★★★ | Réussi sans aide, en trois essais au plus | Réussi sans aide, avec le programme le plus court |

En CI, la troisième étoile ne dépend pas du nombre de cartes : à six ans, on
récompense d'arriver au bout, pas d'optimiser. Un défi terminé, même avec la
solution montrée, rapporte toujours au moins une étoile.

### L'aide monte d'un cran à chaque blocage

Même logique que « Répète après Pio » dans le module Arabe :

1. Pio redit le but et montre la case d'arrivée ;
2. Pio pose la première carte ;
3. Pio joue la solution pas à pas, puis l'enfant la refait.

Aucune phrase ne dit « faux ». Bitou se cogne, rit, et Pio demande « Où est-ce
qu'il s'est trompé ? ». L'enfant peut aussi faire avancer le programme **pas à
pas** pour voir la carte qui pose problème.

### La difficulté s'ajuste seule

Deux échecs sur un défi : le suivant est une variante plus simple. Une réussite
rapide du premier coup : le défi bonus est proposé. Les grilles sont fabriquées
par le code avec un solveur, qui garantit qu'une solution existe et calcule le
programme le plus court (§8).

---

## 6. Donner envie de revenir chaque jour

Les ressorts, du plus court au plus long :

**Tout de suite.** Bitou bouge à la seconde où l'enfant appuie sur ▶. Sons,
petites danses, chutes drôles quand il se cogne. Le plaisir vient de voir son
programme marcher.

**Chaque jour.**

- **Le défi du jour** : une grille de deux minutes, la même pour toute la
  classe. Il compte pour les missions du jour et ouvre le coffre du jour comme
  un palier fini.
- **Les réparations** : un ancien défi revient « en panne » 1, 3, 7, puis 16
  jours plus tard. C'est la révision espacée, déguisée en dépannage. L'échelle
  reprend celle des sourates (`convex/arabic/hifz.ts`), et un échec ne fait
  redescendre que d'un cran.
- **Les missions du jour** peuvent demander une leçon de code.

**Chaque semaine.**

- **Bitou se répare sous les yeux de l'enfant** : chaque leçon lui rend un
  boulon. Au huitième, l'enfant affronte le Gardien, et une cinématique montre
  Bitou qui change : il retrouve ses pieds, son bras, sa peinture. Chaque
  réparation lui donne un pouvoir (sauter, porter, nager, voler) dont le pays
  suivant a besoin (§11).
- **On joue avec Bitou au camp** : on le touche, il saute, danse ou penche la
  tête ; on lui donne une pile gagnée en leçon. Son énergie ne baisse jamais
  toute seule : l'enfant n'a rien à surveiller.
- **Bitou change de couleur au marché**, contre des cauris. Une couleur se fait
  par un filtre sur ses images, sans rien redessiner. Un accessoire, lui,
  demanderait de refaire ses clips, comme une tenue de Pio
  (`docs/pio-animations.md`).
- **Une série de cartes « Les machines de l'atelier »** dans l'album, gagnée
  dans le coffre.

**Sur l'année.**

- Six pays à traverser sur la carte du module, chacun avec son Gardien.
- **Mon atelier** : chaque projet est sauvegardé. L'enfant le rejoue, le
  montre au maître et à ses parents.
- Le **diplôme « Codeur de Pio »** en fin de CM2, imprimable.

**Ensemble, sans se comparer.** Pas de classement. À la place, un compteur de
classe : « La classe a réparé 47 robots cette semaine. » Chacun y ajoute sa
part, personne n'y est dernier.

**Libre.** L'atelier est ouvert dès la première leçon. Un enfant qui veut juste
faire danser Bitou le peut, sans note.

---

## 7. Les adultes

**Le professeur.**

- Il place ses élèves (§4).
- Il voit sa classe d'un coup d'œil : qui maîtrise les boucles, qui bute sur
  les conditions. Le module Arabe n'a pas encore cet écran ; ce serait le
  premier, et il pourrait servir aux deux modules.
- **Une fiche débranchée par leçon**, en PDF : la même notion à faire en classe
  sans écran. Un quadrillage à la craie au sol, un élève joue le robot, les
  autres écrivent le programme avec des flèches en carton. Beaucoup d'écoles
  n'ont pas un appareil par enfant ; avec la fiche, la classe entière fait la
  leçon.

**Le parent.**

- Il voit les projets de son enfant dans Mon atelier, et peut les lancer.
- Il reçoit un mot quand un niveau est franchi : ce que l'enfant sait faire, en
  une phrase (« Il sait faire répéter une action à un robot »).
- Il peut couper le défi du jour, comme il coupe déjà la série et les missions.

---

## 8. Comment l'intégrer dans Jotna School

Le module Arabe a déjà posé le chemin : un module optionnel par école, un
contenu écrit en code, une carte de jeu, une progression à part. Le module Code
le suit, avec une différence de taille : **un moteur qui exécute les
programmes de l'enfant**.

### 8.1 L'allumage

- Ajouter `"code"` à `moduleKeyValidator` dans `convex/moduleCatalog.ts`.
  L'union s'élargit sans migration.
- Un descripteur dans `MODULES` : titre, résumé, `studentHref: "/student/code"`,
  médaillon.
- Sur le camp, le médaillon de Bitou à côté de Pio, comme celui du Coran.

**À trancher :** module optionnel que chaque école allume (proposition pour le
lancement, le temps d'un pilote), ou matière du tronc commun pour tous ?

**À trancher :** les familles inscrites sans école y ont-elles accès ?
Aujourd'hui, un module ne s'allume que par école.

### 8.2 Le moteur : un seul interprète, au client et au serveur

C'est la pièce nouvelle, et elle se construit en premier.

- `lib/coding/engine.ts` : un interprète **pur**. Il prend une grille et un
  programme (un arbre de blocs en JSON), et rend la suite des états de Bitou,
  case par case. Pas de `eval`, pas de JavaScript exécuté : seulement des blocs
  d'un catalogue fermé.
- Le **même** fichier sert à l'écran, qui anime les états, et au serveur, qui
  rejoue le programme pour vérifier la réussite. L'écran ne dit jamais au
  serveur « j'ai gagné » : il envoie le programme, et le serveur juge. C'est
  la même règle que pour le prix au marché, lu dans le catalogue et jamais dans
  ce que l'écran envoie.
- `lib/coding/solver.ts` : cherche le programme le plus court d'une grille.
  Il sert à fabriquer les variantes, à garantir qu'elles ont une solution, et
  à fixer la troisième étoile.
- Des bornes dures : 200 blocs au plus par programme, profondeur 6, 2 000 pas
  d'exécution. Une boucle infinie s'arrête, et Bitou s'endort en ronflant.
- Les tests d'abord (`lib/__tests__/codingEngine.test.ts`), avec chaque bloc,
  chaque borne et chaque défi du programme passé au solveur.

### 8.3 Le contenu est du code

Comme pour l'arabe, rien à ensemencer, rien à migrer :

| Fichier | Contenu |
| --- | --- |
| `convex/coding/curriculum.ts` | Les 6 niveaux, les passerelles, les leçons et leur enchaînement. |
| `convex/coding/blocks.ts` | Le catalogue fermé des blocs, avec le niveau où chacun apparaît. |
| `convex/coding/puzzles.ts` | Les grilles écrites à la main, et les règles des variantes fabriquées. |
| `convex/coding/consignes.ts` | Les phrases de Pio, dites par sa voix et mises en cache (`convex/voice/elevenlabs.ts`). |
| `convex/coding/progressRules.ts` | Ouverture des leçons, plancher de placement, étoiles. Pur et testé. |
| `convex/coding/lessons.ts` | Requêtes et mutations : parcours, tentative, fin de leçon. |
| `convex/coding/placement.ts` | Le placement, sur le modèle de `convex/arabic/placementRules.ts`. |
| `convex/coding/projects.ts` | Mon atelier : enregistrer, relire, supprimer un projet. |

Les blocs ne sont **jamais** écrits par le modèle d'IA. Ils rejoignent la
famille des jeux fabriqués par le code (`convex/exerciseTypes.ts`) : le code
vérifie qu'un programme marche, alors qu'un modèle se tromperait une fois sur
deux, comme pour les symétries et les sons.

### 8.4 Les tables

| Table | Contenu |
| --- | --- |
| `codingLessonProgress` | Une ligne par élève et leçon : statut, étoiles, meilleur programme. |
| `codingAttempts` | Chaque programme lancé sur un défi : réussite, nombre de blocs, aides prises. |
| `codingReviews` | L'échelon de révision de chaque défi à réparer, et sa date de retour. |
| `codingProjects` | Les projets de Mon atelier : arbre de blocs en JSON, titre choisi dans une liste. |
| `codingPlacement` | Le placement posé par l'école. |

### 8.5 Ce qui se branche sur l'existant

| Existant | Branchement |
| --- | --- |
| Carte de jeu (`GameMap`) | Le chemin du module sur `/student/code`, six pays peints au `studio`, Bitou qui marche à côté de Pio. |
| Fin de palier (`palier-result.tsx`) | Même écran de récolte, avec la pièce de Bitou en plus. |
| Cauris (`economyRules.ts`) | Une source de plus : `caurisForCodingLesson`, clé `code:<tentative>`. La même règle que les paliers : rien n'est payé deux fois, et le plafond du jour s'applique. Le module Arabe ne paie pas encore ; c'est l'occasion de décider pour les deux. |
| Coffre du jour | Une leçon de code finie l'ouvre, comme un palier. |
| Marché (`gameCatalog.ts`) | Des objets pour Bitou à côté des objets du camp. |
| Trophées (`badgeRules.ts`) | Nouvelles conditions : leçons de code finies, Gardiens battus, projets créés. |
| Missions du jour (`questRules.ts`) | Une mission « Fais une leçon avec Bitou ». |
| Hors ligne (`lib/offline/`) | Le module y est fait pour : contenu en code, moteur pur, voix en cache. Tout se joue sans réseau dans l'application, et le serveur rejoue les programmes à la synchronisation. |
| Images des tuiles (`lib/item-images.ts`) | Les objets posés sur les grilles de CI viennent du catalogue. |

### 8.6 Les écrans à créer

| Composant | Rôle |
| --- | --- |
| `components/coding/grid-stage.tsx` | La grille en SVG, Bitou, les objets, l'animation pas à pas. |
| `components/coding/block-tray.tsx` | Les cartes de blocs. **On touche pour ajouter**, on ne glisse pas : à six ans, sur un petit téléphone, glisser échoue une fois sur deux. Le glisser vient en option à partir du CE2. |
| `components/coding/program-strip.tsx` | Le programme en cours, avec la carte qui s'allume pendant l'exécution. |
| `components/coding/turtle-canvas.tsx` | La tortue qui dessine (CM1, CM2). |
| `components/coding/text-view.tsx` | Le texte en face des blocs, et le clavier de mots (CM2). |
| `components/coding/bitou.tsx` | Bitou : une image et un clip par pose et par étape de réparation, sur le modèle de Pio (`docs/pio-animations.md`). |
| `components/coding/cinematic.tsx` | Le lecteur des cinématiques : vidéo plein écran, sous-titres dits par Pio, bouton « Passer ». |
| `app/(student)/student/code/*` | Le chemin, la leçon (`/student/code/lecon?key=…`, sans segment dynamique pour l'export statique), Mon atelier. |

**À trancher :** la langue du texte en CM2. Proposition : la vraie syntaxe de
Python (`for`, `if`) avec des noms de blocs en français (`avance(3)`,
`tourne_gauche()`). L'enfant apprend une syntaxe qui lui servira au collège,
sans buter sur l'anglais pour les verbes.

### 8.7 La sécurité et la vie privée

- Un projet est un arbre de blocs validé par le serveur : taille, profondeur,
  blocs du catalogue seulement. Rien d'autre ne s'enregistre.
- **Pas de texte libre pour les élèves.** Le titre d'un projet se choisit dans
  une liste (« La danse de Bitou », « La pluie de boulons »). Un enfant ne peut
  donc pas y écrire son nom, son adresse ou un mot blessant.
- **Pas de partage entre élèves au lancement.** Un projet se montre au maître et
  aux parents. Un mur de classe viendra plus tard, avec la validation du maître
  avant toute publication.
- La capsule « Apprendre à une machine » trie des images du catalogue. Elle
  n'appelle aucun service d'IA et n'envoie aucune photo.

---

## 9. Les étapes de construction

| Étape | Contenu | Résultat |
| --- | --- | --- |
| 1 | Moteur, solveur, tests ; blocs de déplacement, « ramasse », « répète ». | Un défi jouable sur `/dev/code`, sans compte. |
| 2 | Allumage, chemin, niveaux 1 et 2, placement, étoiles, cauris, coffre. | Les CI et CP jouent en classe. Pilote dans une école. |
| 3 | Niveaux 3 et 4 : virages, événements, conditions ; passerelle 1-2 ; Mon atelier. | Les CE1 et CE2 entrent. |
| 4 | Niveaux 5 et 6 : variables, fonctions, tortue, texte ; passerelle 1-4. | Tout le cycle est couvert. |
| 5 | Tableau de classe, fiches débranchées, défi du jour, réparations. | Le maître pilote le module. |

Ce module touche au modèle de données et aux données d'enfants. Il suit donc
le flux complet du dépôt avant la première ligne de code : séance de conception,
spécification, puis tickets.

---

## 10. Les décisions à prendre

1. Le nom du robot et du module (proposition : Bitou, « Code avec Pio »).
2. Module optionnel par école ou matière du tronc commun.
3. L'accès des familles inscrites sans école.
4. La syntaxe du texte en CM2.
5. Les cauris : le module Code en rapporte-t-il, et le module Arabe aussi ?
6. Les fiches débranchées : faites par nous, ou par un enseignant relecteur ?
7. La voix et la musique des cinématiques : elles sont muettes dans la maquette.
8. Le nombre de poses de Bitou à produire pour chaque étape de réparation (§11).

Le programme s'inspire des repères habituels de l'enseignement de
l'informatique à l'école primaire : déplacements codés au cycle 2, Scratch et
algorithmique au cycle 3 dans le programme français, progression de Code.org.
Il doit être relu par un enseignant de primaire avant toute mise en classe,
comme le contenu des autres matières.

---

## 11. Bitou : son histoire, sa réparation, ses cinématiques

Écrit le 3 décembre 2026, après trois demandes du propriétaire : un Bitou en 3D
comme Pio, cassé au début et réparé au fil des niveaux ; des objets de robot à
la place des mangues ; des cinématiques et des interactions pour que le module
se vive comme un jeu.

### L'histoire

Bitou vient de la station des étoiles. Il en est tombé un soir, sous les yeux de
Pio, et s'est écrasé près du camp. Il a perdu ses pièces et sa pile est vide.
Pio et l'enfant le réparent pays après pays. Au sixième niveau, Bitou vole
jusqu'à sa station : il retrouve sa maison et reste l'ami de Pio.

Dans les défis, Bitou cherche ce qu'un robot cherche : des **piles** pour son
énergie et des **boulons** pour ses réparations. Il n'y a plus de mangue.

### Huit états, huit cinématiques

| Moment | Cinématique | Ce qui change | Nouveau pouvoir | Image |
| --- | --- | --- | --- | --- |
| Le début | « L'étoile tombée » | Trouvé cassé, presque éteint | | `bitou-0.webp` |
| Début du niveau 1 | « La première pile » | Ses yeux se rallument, son antenne se redresse | Il avance, case par case | `bitou-1.webp` |
| Gardien du camp battu | « Debout ! » | Ses pieds sont réparés | Il saute | `bitou-2.webp` |
| Gardien du marché battu | « Le bras retrouvé » | Un bras neuf | Il ramasse et il porte | `bitou-3.webp` |
| Gardien du fleuve battu | « Plus une bosse » | Sa coque est redressée et étanche | Il nage | `bitou-4.webp` |
| Gardien de la forêt battu | « Les couleurs » | Peinture neuve, capteurs réparés | Il reconnaît les couleurs | `bitou-5.webp` |
| Gardien de la ville battu | « Prêt à décoller » | Ses propulseurs | Il vole jusqu'à la station | `bitou-6.webp` |
| Gardien des étoiles battu | « Le cœur d'étoile » | Son cœur se rallume : il est complet | | `bitou-7.webp` |

Pendant un niveau, Bitou garde l'état gagné au Gardien précédent. Chaque leçon
donne un boulon, et le huitième ouvre le défi du Gardien.

Deux cinématiques sont tournées pour la maquette : « L'étoile tombée » (trois
plans, 15 secondes) et « La première pile » (5 secondes). Une troisième,
« Debout ! », a été tournée avec le code (§12). Les trois ont la voix de Pio,
une musique et des bruitages. Les cinq autres restent à produire.

### Les interactions

- **Au camp** : toucher Bitou le fait réagir (joie, curiosité, danse). On peut
  lui donner une pile, lui demander d'où il vient, ou partir le réparer.
- **Dans un défi** : il saute de joie quand le programme marche. Quand il se
  cogne, il est surpris, jamais triste, et cherche l'erreur avec l'enfant.
- **Sur le chemin** : il suit Pio d'une étape à l'autre.
- **La nuit** : il se met en veille à côté de Pio, quand le camp passe sous la
  lune.

Son énergie ne baisse jamais toute seule. Un enfant qui ne joue pas pendant une
semaine retrouve Bitou comme il l'a laissé.

### Comment les images ont été faites

Tout est dans `docs/module-code-assets/` : les huit états, trois poses
(`bitou-joie`, `bitou-curieux`, `bitou-danse`), la pile, le boulon, quatre
images de cinématique et les deux vidéos.

- Les images viennent du serveur `studio`, modèle `bfl/flux-3-image` (0,048 $
  l'image). L'état réparé a été fait d'abord, avec une pose de Pio en référence
  de style. Chaque autre état reprend cette image en référence et ne change que
  les dégâts.
- Bitou est rendu sur un fond rose uni, puis détouré par un script. Le rose est
  loin de ses couleurs (turquoise, jaune, rouille), alors que le fond bleu de Pio
  aurait mangé sa coque.
- Les clips viennent de `klingai/kling-v2.6-i2v` (0,21 $ les 5 secondes), à
  partir d'une image fixe où Pio et Bitou sont déjà dans le décor.
- Le modèle d'image refuse une consigne qui contient « young children ». Il
  faut décrire le personnage sans ces mots.
- La maquette a coûté 1,75 $ en tout : 19 images et 4 clips.

### Ce qui reste à produire

- Les six autres cinématiques, avec la voix de Pio et une musique.
- Pour chaque état de Bitou, ses poses en clips avec canal alpha, comme Pio.
  Trois poses par état font 24 clips ; la veille et la marche s'y ajoutent.
- L'entrée de la pile et du boulon dans le catalogue des tuiles.
- Les décors peints des six pays.

---

## 12. Ce qui est construit (3 décembre 2026)

La partie « écrans » du niveau 1 est codée et jouable sur `/dev/code/`, sans
compte ni serveur. Le module n'est pas encore dans l'espace élève : il lui
manque l'allumage par école et la progression au serveur (§8.1, §8.4).

### Ce qui marche

- Le parcours complet d'un enfant : le camp, la cinématique « L'étoile
  tombée », « La première pile », le chemin, l'histoire d'une leçon, ses défis,
  la récolte, puis le Gardien et la cinématique « Debout ! ».
- Six leçons jouables (1, 2, 3, 5, 6, 7) et le Gardien du camp : 21 défis. Les
  leçons 4 et 8 (routine du matin, motifs) attendent d'être branchées sur les
  types d'exercice existants ; le chemin les montre « Bientôt » et les saute.
- La fiche de Bitou : on le touche, il réagit, on lui donne une pile.
- La progression se garde sur l'appareil (`localStorage`).

### La voix : aucun énoncé sans son

Chaque énoncé et chaque retour de Pio est dit. Les 54 phrases sont dans
`lib/coding/consignes.ts`, et chacune a son fichier dans `public/voix-code/`.
`lib/__tests__/codingAssets.test.ts` casse si un fichier manque.

- La voix de Pio est celle de l'application : Steve (`jfEwztGDkpbpy89xeku6`),
  modèle `elevenlabs/eleven-v4`, par le serveur `studio`.
- Chaque phrase est JOUÉE, pas lue. Le texte envoyé au modèle commence par une
  indication de jeu entre crochets, que le modèle ne prononce pas :
  `[joyeux, fier, chaleureux] Bravo ! Bitou a sa pile.` Sans indication, la
  voix est claire mais plate. Les indications enjouées marchent (« joyeux »,
  « enthousiaste », « fier », « émerveillé », « espiègle ») ; les indications
  douces (« doux », « posé », « voix de conteur ») rendent la voix soufflée et
  monocorde : ne pas s'en servir.
- Tous les fichiers sont ramenés au même niveau (autour de −19 LUFS, crête
  sous −1,5 dB), en mono.
- Steve a été choisi par le propriétaire pour sa douceur (« Soft and Calm »,
  `convex/voice/elevenlabs.ts`). Les prises jouées sont plus vives que cette
  voix au naturel. Les prises d'avant, plus calmes, sont gardées dans
  `docs/module-code-assets/voix-calmes/` (sauf trois phrases de Bitou, dont le
  texte a changé : ce dossier en porte la prise actuelle). Pour y revenir :
  `cp docs/module-code-assets/voix-calmes/*.mp3 public/voix-code/`, puis
  `bash scripts/mix-code-cinematics.sh` pour les cinématiques.
- Bitou parle avec la même voix, passée dans un filtre de robot (ffmpeg :
  un peu plus aiguë et un peu plus lente, sans écho). Ce sont les clés
  `bitou.*` de `BITOU_LINES`. Un premier filtre avec écho mangeait la dernière
  syllabe (« pile », « leçon ») : ne pas le remettre.
- La voix joue toujours, même quand les bruitages sont coupés.
- Si le navigateur refuse la lecture automatique, la phrase part au premier
  toucher. Le bouton haut-parleur la redit.

Un enfant de CI ne lit pas le mot écrit sur un bouton. Après la phrase de
l'écran, Pio dit donc quel bouton toucher, par sa couleur : « Touche le bouton
vert pour continuer », « Touche le bouton orange pour réparer Bitou ». Sur le
chemin il dit ce que montre le bouton blanc, et sur la fiche de Bitou il nomme
les trois boutons par leur image (la pile, la note, l'étoile).
`useSpoken(clé, nonce, suite)` enchaîne les deux phrases. La suite ne part que
si la première est allée au bout : un enfant qui a déjà touché n'entend pas
l'ancien bouton. Si le navigateur avait bloqué la première, les deux partent
au premier toucher.

Restent sans voix : les titres de leçon et les nombres affichés.

Pour ajouter une phrase : l'écrire dans le catalogue, fabriquer le fichier
`public/voix-code/<clé>.mp3` avec la même voix et une indication de jeu, le
ramener à −19 LUFS, le faire transcrire deux fois pour vérifier les mots, puis
lancer les tests.

Le mot « pile » en fin de phrase sort mal articulé (entendu « pièce »,
« rive », « pipe »). Deux parades : une virgule ou des points de suspension
juste avant (« … jusqu'à la pile »), et une double transcription avant
d'installer le fichier.

### Les cinématiques : voix, musique, bruitages

Trois vidéos dans `public/videos/code/` : `decouverte.mp4` (15 s),
`premiere-pile.mp4` et `debout.mp4` (6,5 s chacune). Chacune porte dans sa
bande-son la voix de Pio, une musique (`elevenlabs/music-v2.5`) et des
bruitages (`elevenlabs/sound-effects-v2`). L'image est une vraie animation
(`klingai/kling-v2.6-i2v`) : les personnages bougent pendant cinq secondes,
puis la dernière image tient une seconde et fond au noir. C'est le seul
`<video>` de l'application qui joue avec le son. Le lecteur
(`components/coding/cinematic.tsx`) affiche les sous-titres, un bouton
« Passer » et un bouton pour couper le son. Après une réparation, il montre
Bitou avant et après, et Pio dit le nouveau pouvoir.

Le son se refait sans toucher à l'image : `bash scripts/mix-code-cinematics.sh`
(pistes dans `docs/module-code-assets/audio/`). La musique se baisse sous la
voix, aucun bruitage ne tombe sur un mot, et le son entre et sort en fondu. Le
niveau d'une vidéo (−17 à −19 LUFS) est celui des voix du jeu : l'enfant ne
touche pas au volume entre un défi et une cinématique.

### La réussite se fête

Le module prend l'éclat de récompense du reste de l'application (`Reward`,
`components/student/game-kit/reward.tsx`) : un anneau de lumière, des étoiles
en roue, des pièces qui montent, puis des confettis, plafonnés par le niveau
de l'appareil et coupés en « mouvement réduit ». Il jaillit sur la grille à
chaque défi réussi, sur l'écran de récolte et sur le nouveau Bitou après une
réparation. À la récolte, les étoiles gagnées se posent une à une.

### Comment le son et le mouvement ont été vérifiés

Les tests unitaires ne voient ni le son réel ni le mouvement. Trois contrôles
les complètent.

**Le parcours rejoué dans Chrome.** `scripts/verify-code-module.mjs` ouvre
`/dev/code/` dans un vrai Chrome, touche les boutons comme un enfant et relève
ce que le navigateur joue, dans l'ordre. Il faut que `pnpm dev` tourne :

```bash
node scripts/verify-code-module.mjs --base http://localhost:3000
```

Il fait 21 contrôles : chaque écran dit sa phrase puis son bouton, les trois
cinématiques jouent avec le son et leurs sous-titres se suivent, Bitou glisse
d'une case à l'autre (17 positions intermédiaires relevées sur un programme),
une réussite fait jaillir l'éclat et ses confettis, les étoiles de la récolte
se posent une à une, la carte fausse de la leçon « Oups ! » se remplace à sa
place, le « Pas à pas » avance d'une case par toucher, le Gardien se bat, et
« Debout ! » répare Bitou, et l'écran de fin d'une cinématique tient sur une
image claire. Le 4 décembre 2026 les 21 passent, sans erreur de
fichier ni de console. C'est ce script qui a trouvé le défaut du bouton non
annoncé après une lecture bloquée.

**Les mots, par double transcription.** Chaque fichier de `public/voix-code/`
et la bande-son des trois vidéos sont donnés deux fois à un modèle qui
transcrit l'audio (`google/gemini-2.5-flash`, par le Vercel AI Gateway, textes
fictifs seulement), et la transcription est comparée au catalogue. Les 54
phrases ressortent justes. Seuls le nom « Bitou » et les « bip » trompent
parfois le modèle, sans changer le sens.

**Le jeu de la voix et le mixage, par un juge sévère.** Un second modèle
(`google/gemini-2.5-pro`), dans le rôle d'un directeur de casting puis d'un
ingénieur du son, note chaque phrase et chaque bande-son sur 10. Ce juge a
fait refaire les voix et le mixage :

| Sur 10, moyenne des 54 phrases | Avant | Après |
| --- | --- | --- |
| Beauté du timbre | 6,8 | 6,8 |
| Chaleur | 5,2 | 6,8 |
| Expressivité | 4,3 | 6,1 |
| Clarté pour un enfant | 9,0 | 8,9 |

Un second juge, un autre modèle (`google/gemini-3-flash`), a noté les mêmes
fichiers. Il est plus dur et voit un gain plus petit : expressivité de 4,1 à
5,6, chaleur de 5,0 à 5,5, timbre 6,2, clarté autour de 8. Les deux
s'accordent sur trois points : les mots sont clairs, le jeu a progressé, et le
timbre de cette voix plafonne vers 6 ou 7 sur 10. Monter plus haut demande une
autre voix ou une personne au micro : c'est un choix du propriétaire, parce
que cette voix est celle de toute l'application.

Trois phrases de Bitou restaient plates (l'attente, « je suis plein »,
« plus de pile »). Leur texte a été réécrit pour donner du jeu à la voix
(« Bip bip ! », « Youpi ! », « Oh non… ») et pour sortir le mot « pile » de la
fin de phrase. Ses huit phrases sont maintenant à 6 ou plus en expressivité,
en moyenne des deux juges. Sa chaleur reste autour de 5 : le filtre de robot
refroidit le timbre.

Huit phrases de Pio restent sous 5 sur un des deux critères, surtout des
consignes courtes (« Le bouton blanc te montre Bitou »).

Pour les bandes-son des cinématiques, l'équilibre entre la voix et la musique
est passé de 3 ou 4 à 6 et plus, et l'effet « jeu vidéo » est noté 8 à 9. Ce juge avait
aussi entendu, avec raison, qu'un premier mixage coupait le son à 3,5 s d'une
vidéo de 6,5 s.

Deux limites à connaître. Ce juge ne regarde qu'une image par seconde : il
prend une vidéo animée pour un diaporama, et l'animation se vérifie donc en
comparant les images voisines (aucune paire identique pendant l'action). Et
ses notes bougent d'un point ou deux d'une écoute à l'autre : elles servent à
comparer deux prises, pas à certifier une voix. Le timbre et le plaisir
d'écoute restent à juger par une personne.

**L'effet de jeu à l'écran, par deux juges.** Neuf captures du parcours
(cinématique, carte, défis, réussite, récolte, fiche de Bitou, réparation) ont
été données aux deux mêmes modèles, dans le rôle d'un directeur artistique de
jeux pour enfants. L'effet « jeu vidéo » est noté 8 et 9 sur 10, les
personnages 9 et 9. Les écrans jugés les plus réussis sont la cinématique
d'ouverture, sa fin et la réussite d'un défi avec son éclat. Leur reproche
commun vise l'écran d'un défi : son fond en dégradé et sa grille unie
tranchent avec les décors de savane des autres écrans. Ce fond est celui de
la maquette validée ; il n'a donc pas été changé. Mettre le défi dans le décor
(un fond de savane, des cases texturées comme un sol) est la première
amélioration à proposer au propriétaire.

**Un essai sur iPhone, en simulateur.** Le 4 décembre 2026, la page a été
ouverte dans Safari sur un simulateur d'iPhone (iOS 27.2) et jouée au doigt :
le camp, « L'étoile tombée » et « La première pile », la réparation, le
chemin, l'histoire de la leçon 1 et son premier défi. Les deux cinématiques
démarrent seules avec le son après le toucher, sans passer par le bouton de
secours, et vont au bout ; l'éclat de la réussite et ses confettis s'affichent.
Cet essai a montré un défaut, corrigé depuis : l'écran de fin restait sur le
noir du fondu. Ce n'est pas un vrai téléphone (ni le son réel dans la main
d'un enfant, ni un Android), et ce n'est pas l'application Capacitor.

**L'écoute par une personne.** Rien de ce qui précède ne dit si la voix plaît.
La page `/dev/code/ecoute/` aligne les trois cinématiques et les 54 phrases,
chacune avec son bouton, et un « Tout écouter » qui les enchaîne. Pour essayer
le jeu sur un vrai téléphone, `pnpm dev` répond aussi sur le réseau local :
ouvrir `http://<adresse du poste>:<port>/dev/code/` depuis un téléphone sur le
même Wi-Fi.

### Où vit le code

| Fichier | Ce qu'il porte |
| --- | --- |
| `lib/coding/engine.ts` | Le moteur : un niveau et un programme donnent les pas de Bitou et le verdict. Pur. |
| `lib/coding/curriculum.ts` | Les leçons et les défis du niveau 1. |
| `lib/coding/progress.ts` | Ce qui s'ouvre, ce qu'on gagne, l'état de réparation de Bitou. Pur. |
| `lib/coding/consignes.ts` | Tout ce qui se dit à voix haute. |
| `lib/coding/assets.ts` | Les images de Bitou, les bruitages, les cinématiques. |
| `components/coding/audio.ts` | La voix (`useSpoken`) et les bruitages (`playSfx`). |
| `components/coding/challenge-player.tsx` | Un défi : la grille, les cartes, l'aide de Pio. |
| `components/coding/cinematic.tsx` | Le lecteur de cinématiques. |
| `components/coding/screens.tsx` | Le camp, le chemin, l'histoire, la récolte, la fiche de Bitou. |
| `components/coding/code-module.tsx` | Le parcours d'un écran à l'autre, et la progression gardée sur l'appareil. |
| `app/dev/code/` | La page de démonstration. |
| `components/coding/voice-audition.tsx`, `app/dev/code/ecoute/` | La page d'écoute des voix. |
| `scripts/verify-code-module.mjs` | Le parcours rejoué dans Chrome, son compris. |
| `scripts/mix-code-cinematics.sh` | La bande-son des trois cinématiques. |

Les tests : `lib/__tests__/codingEngine.test.ts`, `codingCurriculum.test.ts`,
`codingAssets.test.ts`, et `components/coding/__tests__/`.

### Deux relectures, le 3 décembre 2026

Une relecture sur le cahier des charges et une sur les normes du dépôt ont
fait corriger, entre autres :

- la leçon « Oups ! » : la carte fausse est maintenant celle où Bitou se cogne,
  et elle se remplace sur place (l'enlever laisse un trou que la carte suivante
  comble) ;
- toucher l'étape qui brille lance la leçon, comme Pio le dit ;
- plus aucun bruitage d'échec, et un seul volume (décisions D9 et D34 de
  `docs/direction-jeu-exercices.md`) : un choc se dit par la voix et une
  vibration ;
- les animations se coupent en « mouvement réduit » (`gk-motion`) ;
- Bitou n'est réparé qu'une fois la cinématique « Debout ! » vue. Un enfant
  qui quitte sur l'écran de récolte la retrouve à son retour.

### Ce qui reste

- Les bruitages passent par un petit lecteur du module, pas par `lib/sounds`,
  que la charte désigne comme le seul. À y brancher.
- « Je montre » (Pio résout le premier défi), le défi bonus et la difficulté
  qui s'ajuste (§5) ne sont pas faits.
- Les poses de joie, de surprise et de danse n'existent que pour l'état 1 de
  Bitou. Après le Gardien, il garde son image debout.
- Les cauris affichés sont comptés sur l'appareil, pas par `economy.ts`.
- Quelques textes font 13 px, sous les tailles de la charte.
- L'allumage par école, la progression au serveur, le serveur qui rejoue les
  programmes, les cauris versés par `economy.ts`.
- Les leçons 4 et 8 du niveau 1, puis les niveaux 2 à 6.
- Les poses de Bitou en clips animés, comme Pio. Aujourd'hui ce sont des
  images fixes.
- Les bruitages suivent le réglage des sons de l'élève, coupé par défaut. La
  page de démonstration les allume d'office.
- L'entrée de la pile et du boulon dans le catalogue des tuiles
  (`lib/item-images.ts`) : leurs images sont pour l'instant dans
  `public/images/code/`.
- Le défi du jour, les réparations espacées, l'atelier libre, les couleurs de
  Bitou au marché, les écrans du professeur et du parent.
- Aucun essai sur un vrai téléphone, sur Android, ni dans l'application
  Capacitor : seulement Chrome sur ordinateur et Safari en simulateur d'iPhone.
- L'écran d'un défi garde le fond en dégradé de la maquette. Deux juges le
  trouvent moins immersif que le reste : à décider par le propriétaire.
- Aucune écoute par une personne : les voix et les cinématiques ont été
  contrôlées par transcription et par un modèle qui les note, pas à l'oreille.
- Les consignes de défi restent les phrases les moins jouées (expressivité
  autour de 5 sur 10). Une vraie comédienne ou un vrai comédien ferait mieux
  que des indications de jeu.
- Les voix du module sont plus jouées que celles du reste de l'application,
  enregistrées sans indication. À harmoniser si la différence s'entend.

