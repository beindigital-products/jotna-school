# Le moteur de robotique : ce qu'il sait, ce qu'il lui faudra

Note de conception du 13 décembre 2026, issue de la revue pédagogique (point P0-6).
Elle décrit ce que le moteur (`lib/robotics/engine.ts`) fait aujourd'hui, ce que
les niveaux 3 à 6 demandent, et dans quel ordre le faire. Les points 1 à 3 et 5
(événements et règles, seuils, variables et fonctions, engrenages) et la chaîne
d'énergie du CE2 sont construits depuis le 14 décembre 2026 ; le bruit et
l'apprentissage (niveau 6) ne le sont pas.

## Ce qu'il fait aujourd'hui

- Un monde : une grille de cases (départ, but, pierres, objets, panier, trou, plantes,
  étoile dorée, dalles de couleur).
- Un robot : des pièces (roues, pile, pince, arrosoir, lampe, capteurs), une position, un cap.
- Un programme : une liste de blocs d'un catalogue fermé (déplacements absolus ou
  relatifs, prendre, poser, arroser, allumer, répéter, jusqu'à, si).
- Des conditions lues à chaque tour de boucle : obstacle devant, couleur sous le robot.
- Un verdict à la fin : réussi, cogné, endormi, pièce manquante, trop long, inachevé,
  ou « il a continué » (le but a été touché puis quitté).
- Il est pur et déterministe : mêmes entrées, mêmes pas. Le solveur s'appuie dessus.

## Ce que les niveaux 3 à 6 demandent

| Besoin | Niveaux | Pourquoi le moteur actuel ne suffit pas |
| --- | --- | --- |
| **Événements** : « quand je touche le bouton », « quand il y a un obstacle » | 3 | Un programme est une suite qui s'exécute une fois ; un événement attend et peut arriver à tout moment. |
| **Plusieurs règles à la fois**, avec un ordre de priorité | 3 | Deux règles qui se déclenchent ensemble doivent être arbitrées, et le rejeu doit montrer laquelle a joué. |
| **Valeurs continues et seuils** : distance en centimètres, luminosité | 5 | Les capteurs actuels répondent vrai ou faux. |
| **Variables** (un compteur) et **fonctions** (« mes blocs ») | 5 | Aucun état ne survit d'un bloc à l'autre, aucun bloc ne se nomme. |
| **Bruit des capteurs** | 6 | Le moteur est parfait : un seuil mal réglé ne se trompe jamais. |
| **Force, vitesse, engrenages** | 5 | Le robot n'a ni masse, ni pente, ni moteur. |
| **Apprentissage par exemples** | 6 | Il faut un petit modèle (ses données, ses erreurs), pas un programme. |

## Ordre proposé

1. **Événements et règles** (niveau 3, construit). Ce qui a été fait :
   `Block` « when » (un déclencheur et des cartes), « go » et « stop » ; le
   bouton et la nuit sont des moments (la règle joue une fois, à la tique où ils
   arrivent : `World.taps`, `World.darkFrom`), l'obstacle et le vert sont des
   états (la règle joue à chaque tique où ils sont vrais). Le programme finit
   quand le moteur est arrêté et que plus rien ne change ; au-delà de 40 tiques,
   verdict « endless ». Tests : `lib/robotics/__tests__/rules.test.ts`.
   Prévu au départ : un second mode de programme, « règles » :
   une liste de paires « quand… alors… » évaluée à chaque instant du monde (une
   « tique »), avec priorité par l'ordre de la liste. Le monde avance d'une tique
   à la fois ; les blocs actuels deviennent une règle qui s'exécute à chaque tique.
2. **Valeurs et seuils** (niveau 5, construit). La condition `near` : moins de
   N cases libres jusqu'au premier obstacle (le capteur de distance) ; cartes
   « jusqu'à distance < 1, 2, 3 » et « si distance < 2 », avec « sinon ».
3. **Variables et fonctions** (niveau 5, construit). Un seul compteur (blocs
   `count` et `repeatCount`, `Step.counter` pour l'écran) et un seul « mon bloc »
   (`define`, au premier rang ; `call` le joue, et ne fait rien dans lui-même : pas
   de récursion). Le moteur compte aussi les cartes jouées (`MAX_PLAYED`) : des
   « répète compteur fois » vides imbriqués tournaient sans faire un pas.
4. **Bruit** (niveau 6). Une graine fixe par monde : le bruit est faux mais
   rejouable, donc testable. Jamais d'aléatoire pur.
   Construit aussi pour le CE2 (hors plan de départ) : la chaîne d'énergie.
   `World.energy` (une batterie qui tient N cases, `Step.energy` pour la jauge,
   verdict « empty »), le bloc « charge » (panneau solaire, rien si
   `World.night`), et `World.chain` (rouler demande moteur et courroie ; prendre
   le seau, le cadre en triangle). Tests : `lib/robotics/__tests__/energy.test.ts`.
5. **Mécanismes** (niveau 5, construit dans le moteur, plus simple que prévu).
   `World.gears` : rouler demande un engrenage (fort, rapide, ou la boîte de
   vitesses et ses cartes « vitesse lente / rapide ») ; une case coûte deux tops
   en lente, un en rapide (`Step.time`) ; une rampe `h` fait caler la vitesse
   rapide (« stall ») ; `World.timeLimit` est le feu rouge (« late »). Les feux
   `x` : obstacles ; arriver juste à côté d'un feu qui brûle, c'est « burn » ; la
   lance éteint le premier feu à trois cases ou moins (but « extinguish »).
   Tests : `lib/robotics/__tests__/cm1.test.ts`.
6. **Apprentissage** (niveau 6). Un classifieur à plus proches voisins sur quelques
   exemples, simulé, comme dans « Code avec Pio » : aucun micro, aucune donnée de l'enfant.

## Règles qui ne bougent pas

- Aucun code d'enfant n'est exécuté : le catalogue de blocs reste fermé.
- Le moteur reste pur, sans horloge ni hasard sans graine fixe, pour que les tests et le solveur le rejouent.
- Chaque ajout apporte son test de solveur : la notion doit être nécessaire, le « par » doit être le minimum.
- Pas de mot qui n'est pas dans le catalogue d'images en CI.
