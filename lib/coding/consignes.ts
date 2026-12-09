/**
 * TOUT CE QUI SE DIT À VOIX HAUTE DANS « CODE AVEC PIO » : UN CATALOGUE FERMÉ.
 *
 * Demande du propriétaire (3 décembre 2026) : « l'énoncé doit toujours être
 * fait de façon vocale aussi », parce que beaucoup d'enfants lisent encore mal.
 * La règle du module : AUCUNE PHRASE N'APPARAÎT À L'ÉCRAN D'UN ENFANT SANS
 * ÊTRE DITE. La bulle affiche le texte pour l'adulte ; la voix le dit pour
 * l'enfant.
 *
 * Le catalogue est fermé pour la même raison que celui du module Arabe
 * (`convex/arabic/consignes.ts`) : chaque phrase a son fichier son, fabriqué à
 * l'avance et écouté avant d'être gardé. Les fichiers sont dans
 * `public/voix-code/<clé>.mp3`, donc ils partent dans l'application et se
 * jouent sans réseau. `lib/__tests__/codingAssets.test.ts` casse si une
 * phrase n'a pas son fichier.
 *
 * DEUX VOIX. Pio raconte et explique (la voix du reste de l'application).
 * Bitou répond avec la même voix passée dans un filtre de robot : les clés
 * `bitou.*` de `BITOU_LINES`.
 *
 * Pour ajouter une phrase : l'écrire ici, fabriquer son fichier (procédure
 * dans `docs/module-code.md`, §12), puis lancer les tests.
 */

export const CONSIGNES = {
  // Le camp et le chemin
  "camp.decouverte":
    "Regarde ! Un petit robot est tombé du ciel. Il s'appelle Bitou. Tu m'aides à le réparer ?",
  "camp.retour": "Bitou t'attend ! On continue à le réparer ?",
  "chemin.accueil":
    "Voici le chemin de Bitou. Touche l'étape qui brille pour continuer.",
  "chemin.ferme":
    "Cette étape est encore fermée. Finis d'abord celle d'avant.",
  "chemin.bientot": "Cette étape arrive bientôt.",
  "chemin.fini.1": "Bravo ! Tu as fini le camp. En route pour le marché !",
  "chemin.fini.2": "Bravo ! Tu as fini le marché. En route pour le fleuve !",
  "chemin.fini.3": "Bravo ! Tu as fini le fleuve. En route pour la forêt !",
  "chemin.fini.4": "Bravo ! Tu as fini la forêt. En route pour la ville !",
  "chemin.fini.5": "Bravo ! Tu as fini la ville. En route pour la station des étoiles !",
  "chemin.fini.6": "Bravo ! Bitou est rentré chez lui. Tu es un vrai codeur !",
  "monde.accueil": "Voici les pays de Bitou. Touche un pays pour y aller.",
  "monde.ferme": "Ce pays est encore fermé. Bats d'abord le Gardien du pays d'avant.",
  "monde.bientot": "Ce pays arrive bientôt.",
  "chemin.carte": "Le bouton avec la carte te montre tous les pays.",

  // Les cinématiques
  "cine.decouverte.1": "Ce soir-là, une étoile est tombée tout près du camp.",
  "cine.decouverte.2":
    "Au matin, j'ai suivi sa trace. Et j'ai trouvé… un petit robot.",
  "cine.decouverte.3": "Il est tout cassé. Mais regarde : son œil s'allume !",
  "cine.pile.1": "Une pile… et Bitou se rallume !",
  "cine.pile.pouvoir":
    "Nouveau pouvoir : Bitou avance, une case à la fois. À toi de lui dire où aller.",
  "cine.debout.1": "Regarde ! Avec tes boulons, je répare ses pieds.",
  "cine.debout.pouvoir":
    "Nouveau pouvoir : Bitou tient debout, et il peut sauter !",
  "cine.bras.1": "Regarde ! Avec tes boulons, je lui fabrique un bras tout neuf.",
  "cine.bras.pouvoir": "Nouveau pouvoir : avec son bras, Bitou ramasse et porte des objets !",

  // L'histoire qui ouvre chaque leçon
  "histoire.l1":
    "Bitou vient de se rallumer. Il ne comprend que les flèches. Touche une flèche, et il avance d'une case.",
  "histoire.l2":
    "Bitou n'a presque plus d'énergie. Guide-le jusqu'à la pile. Attention aux pierres !",
  "histoire.l3":
    "Maintenant, on prépare tout avant. Pose les flèches, puis appuie sur le bouton vert.",
  "histoire.l5":
    "Les chemins sont plus longs. Prends ton temps : tu peux poser jusqu'à six flèches.",
  "histoire.l6":
    "Oups ! J'ai préparé des programmes, mais il y a une erreur dans chacun. Tu m'aides à la trouver ?",
  "histoire.l7":
    "Bitou a besoin de boulons pour ses réparations. Avec la carte ramasse, il les prend sur son chemin.",
  "histoire.gardien":
    "Voici le Gardien du camp. Montre-lui tout ce que tu sais, et il te laissera passer.",

  "histoire.l4":
    "Chaque matin, Bitou fait les mêmes choses, dans le même ordre. Aide-le à ranger son matin !",
  "histoire.l8":
    "Écoute la musique de Bitou. Elle se répète ! Trouve ce qui vient après.",
  "histoire.atelier":
    "Voici l'atelier. Pose des boulons et des pierres, puis fais danser Bitou. Ici, tout est permis !",
  "histoire.citoyen1":
    "Pio a une question pour toi. Les écrans, c'est bien, avec un adulte pas loin.",

  // Les mini-jeux sans grille
  "defi.ordre": "Touche les images dans l'ordre : ce qui vient d'abord, puis la suite.",
  "routine.1": "Le matin, Bitou se réveille.",
  "routine.2": "Bitou recharge sa pile.",
  "routine.3": "Il se lave.",
  "routine.4": "Il part se promener.",
  "retour.ordre": "Presque ! Écoute bien chaque image, et recommence.",
  "retour.bravo.ordre": "Bravo ! Le matin de Bitou est bien rangé.",
  "aide.ordre": "Regarde l'image qui bouge : c'est elle qui vient maintenant.",
  "defi.motif": "Quelle couleur vient après ? Touche-la.",
  "retour.motif": "Écoute encore la musique. Puis essaie une autre couleur.",
  "retour.bravo.motif": "Bravo ! La musique de Bitou continue.",
  "aide.motif": "Écoute la musique depuis le début. La perle qui bouge vient après.",
  "atelier.boutons":
    "Touche une case pour poser un objet. Puis pose des cartes et appuie sur le bouton vert.",
  "atelier.fini": "Quelle belle danse ! Touche le bouton bleu quand tu as fini.",
  "defi.citoyen1": "Quelle image est la bonne ? Touche-la.",
  "citoyen1.a": "Ici, Pio est avec sa maman.",
  "citoyen1.b": "Ici, Pio est tout seul, la nuit.",
  "retour.citoyen1.bon": "Oui ! Un écran, et un adulte pas loin.",
  "aide.choix": "Écoute les deux images, puis choisis.",
  "retour.citoyen1.non": "La nuit, on dort. Et un adulte reste pas loin. Regarde l'autre image.",

  // Niveau 2 · CP · Le marché
  "histoire.n2.l1":
    "Bienvenue au marché ! Bitou doit faire de grandes courses entre les étals. Prépare un long programme.",
  "defi.n2.long": "Pose toutes les flèches jusqu'à la pile, puis appuie sur le bouton vert.",
  "defi.n2.courses": "Ramasse les boulons sur le chemin, puis rejoins la pile.",
  "histoire.n2.l2": "Regarde bien les programmes du marché. Une même flèche revient plusieurs fois !",
  "defi.n2.compte": "Regarde le programme. Combien de flèches vont à droite ? Touche le bon nombre.",
  "defi.n2.compte.haut": "Regarde le programme. Combien de flèches montent ? Touche le bon nombre.",
  "nombre.2": "Deux.",
  "nombre.3": "Trois.",
  "nombre.4": "Quatre.",
  "nombre.5": "Cinq.",
  "retour.compte.bon": "Oui ! La même flèche revient plusieurs fois.",
  "retour.compte.non": "Compte encore, une flèche à la fois, avec ton doigt.",
  "defi.n2.ligne": "Amène Bitou tout droit jusqu'à la pile. Compte tes flèches !",
  "histoire.n2.l3": "Voici une carte magique : la carte répète. Elle fait refaire une flèche plusieurs fois.",
  "defi.n2.repete":
    "Pose la carte répète, mets une flèche dedans, puis choisis combien de fois avec les points.",
  "defi.n2.repete2": "Utilise deux cartes répète : une pour aller à droite, une pour descendre.",
  "histoire.n2.l4": "Bitou apprend un pas de danse : un pas à droite, un pas en haut. Et on recommence !",
  "defi.n2.danse": "Mets deux flèches dans la carte répète : Bitou refait les deux.",
  "defi.n2.danse2": "Dans la carte répète, mets une flèche, puis la carte ramasse.",
  "histoire.n2.l5": "Oh non ! Il y a deux erreurs dans ce programme. Tu es un chasseur de bugs ?",
  "defi.n2.bugs":
    "Lance le programme. Quand Bitou se cogne, touche la carte fausse pour l'enlever, et pose la bonne. Il y a deux erreurs !",
  "histoire.n2.l6": "Au marché, on ne perd pas de temps. Trouve le chemin avec le moins de cartes possible !",
  "defi.n2.court": "Amène Bitou à la pile avec le moins de cartes possible. Moins de cartes, plus d'étoiles !",
  "histoire.n2.l7": "Pio a dessiné des images secrètes avec un code. Tu sais les lire ?",
  "defi.pixel.symboles": "Colorie chaque case qui a un point. Laisse les autres.",
  "defi.pixel.lignes":
    "Chaque ligne a son code : le chiffre et le rond plein disent combien de cases colorier. Le rond vide, combien laisser.",
  "defi.pixel.copie": "Pio a fait un dessin. Refais le même sur ta grille.",
  "retour.pixel.trop": "Oups, cette case reste vide. Touche-la encore pour l'effacer.",
  "retour.bravo.pixel": "Bravo ! Le dessin secret apparaît.",
  "aide.pixel": "Regarde la case qui bouge : c'est elle qu'il faut toucher.",
  "histoire.n2.l8":
    "Bitou veut planter une graine au marché. Mais dans quel ordre ? Un algorithme, c'est comme une recette !",
  "defi.ordre.graine": "Touche les images dans l'ordre, pour planter la graine.",
  "graine.1": "On creuse un trou.",
  "graine.2": "On pose la graine.",
  "graine.3": "On arrose.",
  "graine.4": "On attend, et la plante pousse.",
  "retour.bravo.graine": "Bravo ! La graine va pousser.",
  "histoire.n2.gardien": "Voici le Gardien du marché ! Son chemin est très long. La carte répète va t'aider.",
  "defi.n2.gardien": "Va jusqu'à la pile. Tu n'as que dix cartes : utilise la carte répète !",
  "histoire.n2.atelier":
    "Bienvenue à l'atelier musique ! Chaque flèche joue une note. Compose une danse pour Bitou.",
  "atelier.musique": "Pose des flèches et des cartes répète, puis appuie sur le bouton vert. Écoute la musique !",
  "histoire.n2.citoyen":
    "Pio a une question. Sur un écran, quelqu'un te demande ton nom et ton adresse. Que fais-tu ?",
  "citoyen2.a": "Ici, Bitou dit non, et va chercher un adulte.",
  "citoyen2.b": "Ici, l'enfant écrit son adresse pour un inconnu.",
  "retour.citoyen2.bon": "Oui ! Mon nom et mon adresse sont à moi. Je ne les donne pas.",
  "retour.citoyen2.non": "Attention ! On ne donne pas son adresse à un inconnu. Regarde l'autre image.",

  // Niveau 3 · CE1 · Le fleuve
  "histoire.n3.l1":
    "Au bord du fleuve, Bitou a un avant, comme toi ! La carte avance le fait marcher tout droit. Avec les cartes qui tournent, il pivote.",
  "defi.n3.tourne": "Avance, tourne, puis avance encore, jusqu'à la pile.",
  "defi.n3.tourne2": "Attention aux crocodiles ! Tourne au bon moment pour les éviter.",
  "histoire.n3.l2": "Un bon codeur sait lire un programme avant de le lancer. À toi de deviner !",
  "defi.predict": "Lis le programme de Bitou. Touche la case où il va arriver.",
  "retour.predict.regarde": "Regardons s'il arrive là où tu as dit.",
  "retour.bravo.predict": "Bravo ! Tu as lu le programme comme un vrai codeur.",
  "retour.predict.non": "Il ne s'arrête pas là. Suis les cartes une à une, et essaie encore.",
  "aide.predict": "Suis le programme avec ton doigt, une carte à la fois. N'oublie pas les virages !",
  "histoire.n3.l3": "La carte répète revient, avec un vrai nombre. Choisis combien de tours avec les boutons.",
  "defi.n3.repete": "Fais avancer Bitou quatre fois, avec une seule carte répète.",
  "defi.n3.repete2": "Deux cartes répète et un virage suffisent pour arriver à la pile.",
  "histoire.n3.l4": "La pirogue fait le tour de l'île. Chaque côté, c'est la même chose : avancer, ramasser, tourner.",
  "defi.n3.carre": "Fais le tour de l'île et ramasse les trois boulons. Une seule carte répète, et tout ce qu'il faut dedans.",
  "histoire.n3.l5": "Dans un jeu, il se passe quelque chose quand on touche. C'est un événement !",
  "defi.event.1": "Quand on touche Bitou, il saute. Quand on touche le poisson, il plonge. Donne la bonne carte à chacun.",
  "defi.event.2":
    "Quand on touche l'oiseau, il chante. Quand on touche le crocodile, il plonge. Et Bitou ? Il tourne !",
  "event.choisis": "Choisis d'abord sa carte, en bas.",
  "retour.bravo.event": "Bravo ! Maintenant, touche-les pour voir ce qu'ils font.",
  "retour.event.non": "Relis bien la consigne : une carte n'est pas la bonne.",
  "reaction.jump": "Il saute.",
  "reaction.dive": "Il plonge.",
  "reaction.spin": "Il tourne.",
  "reaction.sing": "Il chante.",
  "acteur.bitou": "Bitou.",
  "acteur.poisson": "Le poisson.",
  "acteur.oiseau": "L'oiseau.",
  "acteur.crocodile": "Le crocodile.",
  "histoire.n3.l6": "Sur le fleuve, Bitou et le poisson ont chacun leur programme. Ils partent en même temps !",
  "defi.duo": "Écris un programme pour Bitou et un pour le poisson. Touche leur nom pour changer de programme.",
  "duo.vide": "Ce personnage n'a pas encore de programme.",
  "duo.pasarrive": "Un des deux n'est pas arrivé. Regarde son programme.",
  "retour.bravo.duo": "Bravo ! Les deux sont arrivés.",
  "aide.duo": "Un programme à la fois : d'abord Bitou, puis le poisson.",
  "histoire.n3.l7": "Un ordinateur ne devine pas. Si on lui dit « va là-bas », il ne sait pas où aller !",
  "defi.flou.1": "Quelle consigne Bitou peut-il suivre ? Touche-la.",
  "flou.labas": "Va là-bas.",
  "flou.precis": "Avance de trois cases.",
  "flou.joli": "Fais un joli dessin.",
  "flou.carre": "Avance de deux cases, puis tourne à droite.",
  "retour.flou.bon": "Oui ! Celle-là est précise. Bitou peut la suivre.",
  "retour.flou.non": "Là-bas, c'est où ? Bitou ne peut pas deviner. Cherche la consigne précise.",
  "histoire.n3.l8": "Lire, prédire, corriger : c'est le métier de codeur ! Ces programmes ont des virages faux.",
  "defi.n3.bug": "Lance le programme. Trouve le virage qui n'est pas le bon, et change-le.",
  "histoire.n3.gardien":
    "Voici le Gardien du fleuve ! Pour traverser, Bitou saute par-dessus les crocodiles, de pirogue en pirogue.",
  "defi.n3.gardien": "La carte saute fait bondir Bitou de deux cases. Traverse le fleuve jusqu'à la pile !",
  "histoire.n3.projet": "À toi de créer ta scène du fleuve ! Choisis ce que fait chaque personnage quand on le touche.",
  "event.libre": "Donne une carte à chaque personnage, puis touche-les pour voir ta scène.",
  "event.libre.fini": "Ta scène est prête ! Touche les personnages, puis le bouton bleu quand tu as fini.",
  "histoire.n3.citoyen": "Pio a une question. Les écrans, c'est bien. Mais toute la journée ?",
  "citoyen3.a": "Ici, l'enfant ferme l'écran, et va jouer dehors.",
  "citoyen3.b": "Ici, l'enfant joue sur l'écran toute la journée.",
  "retour.citoyen3.bon": "Oui ! On joue un peu sur l'écran, puis on fait autre chose.",
  "retour.citoyen3.non": "Toute la journée, c'est trop. Les yeux et le corps ont besoin de bouger. Regarde l'autre image.",
  "cine.bosse.1": "Tiens bon, Bitou ! Je redresse ta coque, et elle ne prendra plus l'eau.",
  "cine.bosse.pouvoir": "Nouveau pouvoir : Bitou est étanche. Il peut nager dans le fleuve !",

  // Niveau 4 · CE2 · La forêt des baobabs
  "retour.variante": "Ça marche dans la première forêt, mais pas dans celle-là. Ton programme doit marcher partout !",
  "retour.variante.suivante": "Bravo ! Et dans la forêt suivante ?",
  "retour.boucle": "Bitou tourne en rond sans s'arrêter ! Regarde bien ta condition.",
  "histoire.n4.l1":
    "Dans la forêt, les baobabs barrent le chemin. Bitou doit décider : si un baobab est devant, il saute. Sinon, il avance.",
  "defi.n4.si": "Pose la carte si, mets saute dedans, et avance dans le sinon. Ton programme doit marcher dans les trois forêts !",
  "histoire.n4.l2":
    "Le chemin n'a jamais la même longueur. Avec répète jusqu'à, Bitou avance jusqu'à ce qu'il arrive, peu importe la distance.",
  "defi.n4.jusqua": "Un seul programme pour toutes les forêts : avance jusqu'à la pile.",
  "defi.n4.jusqua2": "Avance jusqu'au baobab, tourne à droite, puis avance jusqu'à la pile.",
  "histoire.n4.l3": "Bitou a de nouveaux capteurs : il voit la couleur du tapis sous ses pieds !",
  "defi.n4.couleur":
    "Sur le tapis rouge, Bitou tourne à gauche. Sur le vert, il tourne à droite. Sinon, il avance, jusqu'à la pile.",
  "histoire.n4.l4": "On plante des rangées d'arbres : pour chaque côté, on avance trois fois. Une boucle dans une boucle !",
  "defi.n4.imbrique": "Fais le tour du bosquet et ramasse les trois boulons. Mets une carte répète dans une autre.",
  "histoire.n4.l5": "Un vrai codeur écrit un programme qui marche partout. Trois forêts, un seul programme !",
  "defi.n4.general": "Écris un programme qui traverse les trois forêts, en sautant par-dessus les baobabs.",
  "histoire.n4.l6": "Oh non ! La condition de ce programme est cassée. Elle ne regarde pas la bonne chose.",
  "defi.n4.condition": "Lance le programme. Trouve la condition fausse, enlève-la, et pose la bonne.",
  "histoire.n4.l7": "Vrai ou faux ? Avec ET, il faut que les deux soient vrais. Avec OU, un seul suffit !",
  "defi.etou.1": "Touche la chèvre qui est blanche ET petite.",
  "defi.etou.2": "Touche une chèvre qui est noire OU grande.",
  "chevre.blanche.petite": "Une chèvre blanche et petite.",
  "chevre.blanche.grande": "Une chèvre blanche et grande.",
  "chevre.noire.petite": "Une chèvre noire et petite.",
  "retour.et.bon": "Oui ! Blanche ET petite : les deux sont vrais.",
  "retour.et.non": "Avec ET, il faut les deux en même temps. Regarde encore.",
  "retour.ou.bon": "Oui ! Avec OU, un seul des deux suffit.",
  "retour.ou.non": "Celle-ci n'est ni noire, ni grande. Essaie une autre chèvre.",
  "histoire.n4.l8": "Ton premier jeu ! D'abord, on écrit les règles. Ensuite, on joue.",
  "defi.catch": "Écris la règle : quand un boulon touche Bitou, il disparaît, et on entend un son.",
  "catch.disparait": "Il disparaît.",
  "catch.rebondit": "Il fait un rebond.",
  "catch.grossit": "Il grossit.",
  "catch.son": "On entend un son.",
  "catch.rien": "On n'entend rien.",
  "catch.pret": "Ton jeu est prêt ! Déplace Bitou avec les flèches bleues, et attrape cinq boulons.",
  "retour.catch.non": "Relis la règle : le boulon disparaît, et on entend un son.",
  "retour.bravo.catch": "Bravo ! Tu as fabriqué ton premier jeu, et tu l'as gagné !",
  "histoire.n4.gardien":
    "Voici le Gardien de la forêt ! Ses chemins changent à chaque fois. Seul un programme général passera.",
  "defi.n4.gardien": "Si la voie est libre, avance. Sinon, tourne à gauche. Jusqu'à la pile, dans les trois chemins !",
  "histoire.n4.projet": "Crée ta scène de la forêt ! Que fait chaque animal quand on le touche ?",
  "acteur.singe": "Le singe.",
  "acteur.elephant": "L'éléphant.",
  "histoire.n4.citoyen": "Pio a une question. En ligne, on reçoit un message méchant qui fait peur. Que fais-tu ?",
  "citoyen4.a": "Ici, l'enfant montre le message à un adulte.",
  "citoyen4.b": "Ici, l'enfant répond par un message méchant.",
  "retour.citoyen4.bon": "Oui ! En ligne aussi, on est gentil. Et on parle à un adulte quand quelque chose fait peur.",
  "retour.citoyen4.non": "Répondre méchamment, ça blesse. On en parle plutôt à un adulte. Regarde l'autre image.",
  "cine.couleurs.1": "Un peu de peinture, et de nouveaux capteurs. Regarde comme tu brilles !",
  "cine.couleurs.pouvoir": "Nouveau pouvoir : Bitou reconnaît les couleurs !",

  // Niveau 5 · CM1 · La ville
  "histoire.n5.l1":
    "Bienvenue en ville ! Bitou a une boîte à nombre : elle compte les boulons qu'il porte. C'est une variable.",
  "defi.n5.boite": "Ramasse exactement deux boulons, pas un de plus, puis va à la pile. Regarde la boîte à nombre !",
  "histoire.n5.l2": "Au carrefour, Bitou choisit : si le tapis est vert, il tourne à droite. Sinon, il tourne à gauche.",
  "defi.n5.sinon": "Un seul programme pour les deux carrefours : si le tapis est vert, tourne à droite, sinon à gauche.",
  "histoire.n5.l3": "Un bloc à toi, c'est un raccourci qu'on nomme. Voici le bloc contourne : il fait passer Bitou autour d'un obstacle.",
  "defi.n5.bloc": "Utilise le bloc contourne pour passer les deux maisons, avec le moins de cartes possible.",
  "histoire.n5.l4": "En ville, chaque maison a une adresse : d'abord x, le long du bas, puis y, vers le haut.",
  "defi.coord": "Touche la case de chaque adresse, une après l'autre.",
  "coord.3.2": "Va à l'adresse trois, deux.",
  "coord.1.4": "Va à l'adresse un, quatre.",
  "coord.4.0": "Va à l'adresse quatre, zéro.",
  "coord.0.3": "Va à l'adresse zéro, trois.",
  "coord.2.1": "Va à l'adresse deux… un.",
  "coord.4.4": "Va à l'adresse quatre, quatre.",
  "retour.coord.non": "Pas tout à fait. D'abord x, le long du bas. Puis y, vers le haut.",
  "retour.bravo.coord": "Bravo ! Tu sais lire le plan de la ville.",
  "aide.coord": "Compte d'abord le long du bas, puis monte.",
  "histoire.n5.l5": "Voici la tortue qui dessine ! Avance, tourne d'un angle : ce sont les angles vus en maths.",
  "defi.tortue.carre": "Refais le carré de Pio. Quatre côtés, quatre angles droits : utilise la carte répète.",
  "defi.tortue.triangle": "Maintenant, le triangle. Trois côtés : de quel angle faut-il tourner ?",
  "defi.tortue.etoile": "Et l'étoile ! Cinq branches, avance cent, et un grand angle.",
  "retour.tortue.non": "Ton dessin n'est pas encore celui de Pio. Compare les deux, et change une carte.",
  "retour.bravo.tortue": "Bravo ! Ta tortue a fait le même dessin que Pio.",
  "aide.tortue": "Compte les côtés du dessin : c'est le nombre de tours de la carte répète.",
  "histoire.n5.l6": "Un ordinateur ne parle qu'avec des 0 et des 1. Avec quatre cartes à points, on écrit tous les nombres jusqu'à quinze !",
  "defi.binaire.5": "Retourne les cartes pour montrer le nombre cinq.",
  "defi.binaire.11": "Maintenant, montre le nombre onze.",
  "defi.pixel.binaire": "Chaque ligne est écrite en 0 et en 1 : 1, on colorie. 0, on laisse.",
  "retour.bravo.binaire": "Bravo ! Tu as écrit ce nombre en binaire.",
  "aide.binaire": "Commence par la plus grande carte qui rentre dans le nombre.",
  "histoire.n5.l7": "Au marché de la ville, il faut ranger les sacs du plus léger au plus lourd. La balance ne compare que deux sacs à la fois.",
  "defi.tri": "Touche deux sacs pour les peser. S'ils sont mal rangés, échange-les. Range-les tous !",
  "tri.pese": "La balance penche du côté du sac le plus lourd.",
  "retour.bravo.tri": "Bravo ! Les sacs sont rangés du plus léger au plus lourd. C'est un algorithme de tri !",
  "aide.tri": "Pèse deux sacs voisins. Si le plus lourd est à gauche, échange-les.",
  "histoire.n5.l8": "Un vrai jeu a un score : une variable qui monte. Et une règle pour gagner !",
  "defi.score": "Écris les règles : quand un boulon touche Bitou, le score monte de un. Si le score vaut cinq, on gagne.",
  "score.plus1": "Le score monte de un.",
  "score.plus2": "Le score monte de deux.",
  "score.moins1": "Le score baisse de un.",
  "score.vaut3": "Si le score vaut trois.",
  "score.vaut5": "Si le score vaut cinq.",
  "score.vaut10": "Si le score vaut dix.",
  "score.pret": "Ton jeu est prêt ! Attrape les boulons avec Bitou, et regarde le score monter.",
  "retour.score.non": "Relis les règles : le score monte de un, et on gagne à cinq.",
  "retour.score.libre": "Si le score baisse, on ne gagne jamais ! Choisis une règle qui le fait monter.",
  "retour.bravo.score": "Bravo ! Le score est arrivé au but : ton jeu marche !",
  "histoire.n5.gardien":
    "Voici le Gardien de la ville ! Bitou doit livrer deux colis, puis rentrer, avec le moins de cartes possible.",
  "defi.n5.gardien": "Ramasse les deux colis, puis va à la pile. Les cartes répète t'aideront à faire court.",
  "histoire.n5.projet": "Crée ton propre jeu à score ! Choisis tes règles, puis joue.",
  "defi.score.libre": "Choisis ce que vaut un boulon, et le score qui fait gagner. Puis joue !",
  "histoire.n5.citoyen": "Pio a une question. Ton mot de passe, c'est un secret. Que fais-tu ?",
  "citoyen5.a": "Ici, l'enfant cache son mot de passe.",
  "citoyen5.b": "Ici, l'enfant donne son mot de passe à un copain.",
  "retour.citoyen5.bon": "Oui ! Un mot de passe, ça ne se prête pas, même à un ami.",
  "retour.citoyen5.non": "Un mot de passe, c'est comme une clé : on ne la prête pas. Regarde l'autre image.",
  "defi.motdepasse": "Quel mot de passe est le plus solide ? Touche-le.",
  "mdp.faible": "Un. Deux. Trois. Quatre.",
  "mdp.fort": "Baobab, Lune, vingt-sept, avec des tirets entre les mots.",
  "retour.mdp.bon": "Oui ! Des mots et des chiffres mélangés : difficile à deviner.",
  "retour.mdp.non": "Un, deux, trois, quatre : tout le monde peut le deviner ! Choisis l'autre.",
  "cine.decollage.1": "Et voilà tes propulseurs ! Prêt pour le décollage ?",
  "cine.decollage.pouvoir": "Nouveau pouvoir : Bitou vole ! Direction la station des étoiles.",

  // L'énoncé de chaque défi
  "defi.monte": "Touche la flèche qui monte, et Bitou avance d'une case.",
  "defi.droite": "Touche deux fois la flèche qui va à droite.",
  "defi.direct": "Touche les flèches pour amener Bitou jusqu'à la pile.",
  "defi.programme": "Pose les flèches, puis appuie sur le bouton vert.",
  "defi.bug":
    "Lance le programme et regarde bien. Le bouton blanc avance une carte à la fois. Puis touche la flèche qui est fausse pour l'enlever.",
  "defi.ramasse":
    "Amène Bitou sur chaque boulon et pose la carte ramasse. Ensuite, va jusqu'à la pile.",
  "defi.gardien":
    "Ramasse les trois boulons, puis rejoins la pile. Tu as huit cartes.",

  // Ce que Pio dit pendant un défi
  "retour.lance": "Regarde Bitou suivre ton programme.",
  "retour.choc": "Oups ! Bitou s'est cogné. Change une flèche et réessaie.",
  "retour.court": "Bitou n'est pas encore arrivé. Ajoute une flèche.",
  "retour.boulons": "Il reste des boulons à ramasser.",
  "retour.plein": "Il n'y a plus de place. Enlève une flèche.",
  "retour.bravo.1": "Bravo ! Bitou a sa pile.",
  "retour.bravo.2": "Ton programme marche !",
  "retour.bravo.3": "Bien joué ! Bitou est rechargé.",

  // L'aide, qui monte d'un cran à chaque demande
  "aide.1": "Regarde bien : Bitou doit aller jusqu'à la pile, là.",
  "aide.2": "Je pose la première carte pour toi.",
  "aide.3": "Regarde, je te montre le chemin. Ensuite, c'est à toi.",

  // La récolte de fin de leçon
  "recolte.lecon": "Bravo ! Tu gagnes un boulon pour réparer Bitou.",
  "recolte.rejoue": "Bravo ! Tu as encore réussi.",
  "recolte.atelier": "Quel bel atelier ! Tu gagnes une pile pour Bitou.",
  "recolte.citoyen": "Bravo ! Tu sais bien utiliser un écran. Tu gagnes une pile pour Bitou.",
  "recolte.gardien": "Tu as battu le Gardien ! On va pouvoir réparer Bitou.",

  // Les boutons : leur mot est écrit, donc Pio dit lequel toucher. Ces
  // phrases s'enchaînent après celle de l'écran (`useSpoken`, `then`).
  "bouton.vert": "Touche le bouton vert pour continuer.",
  "bouton.orange": "Touche le bouton orange pour réparer Bitou.",
  "chemin.bitou": "Le bouton blanc te montre Bitou.",
  "fiche.boutons":
    "Touche la pile pour lui donner de l'énergie, la note pour le faire danser, ou l'étoile pour savoir d'où il vient.",

  // La fiche de Bitou
  "bitou.fiche":
    "Voici Bitou. Chaque leçon réussie lui donne un boulon. Avec tous les boulons, on répare ses pieds.",
  // La même fiche plus loin dans le voyage, puis Bitou tout réparé.
  "fiche.suite":
    "Voici Bitou. Chaque leçon réussie lui donne un boulon. Avec les boulons de ce pays et le Gardien battu, on le répare encore.",
  "fiche.complet":
    "Voici Bitou, tout réparé ! Il a retrouvé chaque pièce, pays après pays. Tu peux encore lui donner des piles et jouer avec lui.",

  // Niveau 6 · CM2 · La station des étoiles
  "histoire.n6.l1":
    "Bienvenue à la station des étoiles ! Voici un bloc avec un réglage : polygone. Tu choisis le nombre de côtés, il calcule l'angle tout seul.",
  "defi.polygone.6": "Règle le bloc polygone pour dessiner la même figure que Pio : un hexagone.",
  "defi.polygone.5": "Maintenant, un pentagone. Combien de côtés ?",
  "defi.polygone.8": "Et un octogone ! Le même bloc, un autre réglage.",
  "polygone.trace": "Regarde le bloc polygone dessiner.",
  "histoire.n6.l2": "La fusée a un inventaire : une liste. On peut ajouter un objet à la fin, ou en retirer un.",
  "defi.liste.1": "Range l'inventaire comme la liste de Pio : ajoute les objets dans le bon ordre.",
  "defi.liste.2": "L'inventaire n'est pas juste. Retire et ajoute pour qu'il soit comme la liste de Pio.",
  "liste.eau": "L'eau.",
  "liste.pomme": "La pomme.",
  "liste.lampe": "La lampe.",
  "liste.etoile": "L'étoile.",
  "liste.parcours": "La liste est juste ! Bitou la parcourt, un objet après l'autre.",
  "retour.bravo.liste": "Bravo ! L'inventaire de la fusée est prêt.",
  "liste.premier": "Je retire le premier.",
  "liste.dernier": "Je retire le dernier.",
  "reseau.recommence": "On recommence le trajet depuis le début.",
  "reseau.a": "Village A.",
  "reseau.b": "Village B.",
  "reseau.c": "Village C.",
  "reseau.d": "Village D.",
  "reseau.e": "Village E.",
  "reseau.f": "Village F.",
  "texte.avance.1": "Avance d'une case.",
  "texte.avance.2": "Avance de deux cases.",
  "texte.avance.3": "Avance de trois cases.",
  "texte.avance.4": "Avance de quatre cases.",
  "texte.gauche": "Tourne à gauche.",
  "texte.droite": "Tourne à droite.",
  "texte.saute": "Saute par-dessus l'obstacle.",
  "liste.pasjuste": "Bitou parcourt la liste : elle n'est pas encore comme celle de Pio.",
  "aide.liste": "Compare les deux listes, une case après l'autre. Commence par retirer ce qui ne va pas.",
  "histoire.n6.l3":
    "Bitou pense à un nombre entre un et cent. Touche un nombre : il te dit si c'est plus grand ou plus petit.",
  "defi.devine": "Trouve le nombre de Bitou en le moins d'essais possible. Une astuce : coupe en deux à chaque fois !",
  "devine.plus": "C'est plus grand !",
  "devine.moins": "C'est plus petit !",
  "retour.bravo.devine":
    "Bravo ! Trouvé en sept essais ou moins. Au hasard, il en faut souvent cinquante : couper en deux, c'est bien mieux !",
  "retour.devine.long": "Trouvé ! En coupant en deux à chaque fois, sept essais suffisent toujours.",
  "aide.devine": "Touche le nombre qui brille : il coupe ce qui reste en deux.",
  "histoire.n6.l4": "Bitou doit aller du village A au village E. Chaque route a sa longueur. Trouve le chemin le plus court !",
  "defi.reseau": "Touche les villages un par un, de A jusqu'à E, par le chemin le plus court.",
  "reseau.pasroute": "Il n'y a pas de route directe entre ces deux villages.",
  "retour.bravo.reseau": "Bravo ! C'est le chemin le plus court.",
  "retour.reseau.long": "Tu es arrivé ! Mais il existe un chemin plus court. Recommence le trajet.",
  "aide.reseau": "Additionne les longueurs de chaque chemin. La route la plus courte au départ n'est pas toujours la meilleure.",
  "histoire.n6.l5": "Les vrais codeurs écrivent leurs programmes en texte. Voici le même programme, en cartes et en texte !",
  "defi.texte.change": "Touche les nombres et les mots du texte pour les changer, jusqu'à ce que Bitou arrive à la pile.",
  "retour.bravo.texte": "Bravo ! Ton programme en texte marche.",
  "retour.texte.non": "Bitou n'est pas arrivé. Change une ligne du texte, et relance.",
  "aide.texte": "Compte les cases jusqu'à la pile : c'est le nombre dans avance.",
  "histoire.n6.l6": "À toi d'écrire tes premières lignes de code, avec le clavier de mots !",
  "defi.texte.ecris": "Écris le programme ligne par ligne avec le clavier de mots, puis lance-le.",
  "defi.texte.saute": "Un obstacle est sur le chemin. Écris un programme qui le saute.",
  "histoire.n6.l7":
    "Une machine peut apprendre avec des exemples. Mais elle ne sait que ce qu'on lui montre ! Apprends-lui à reconnaître un chat.",
  "defi.train": "Donne la bonne étiquette à chaque photo : chat, ou pas chat. Puis entraîne la machine.",
  "label.chat": "C'est un chat.",
  "label.paschat": "Ce n'est pas un chat.",
  "train.chat": "Un chat.",
  "train.chien": "Un chien.",
  "train.souris": "Une souris.",
  "train.poule": "Une poule.",
  "train.chaton": "Un chaton.",
  "train.mouton": "Un mouton.",
  "train.poussin": "Un poussin, un bébé poule.",
  "train.rat": "Un rat.",
  "train.tout": "Donne d'abord une étiquette à chaque photo.",
  "train.essai": "La machine regarde les nouvelles photos, toute seule.",
  "retour.bravo.train": "Bravo ! La machine a bien appris, grâce à tes bons exemples.",
  "retour.train.non": "La machine s'est trompée : elle a appris de tes exemples. Regarde ceux qui bougent, et change leur étiquette.",
  "aide.train": "Regarde bien la photo qui bouge : est-ce vraiment un chat ?",
  "histoire.n6.l8": "Sur Internet, on trouve des choses vraies et des choses fausses. Un bon codeur vérifie !",
  "defi.infox.1": "Une vidéo dit : les poissons volent jusqu'à la lune ! Que fais-tu ?",
  "infox.partage": "Je le partage vite à tout le monde.",
  "infox.verifie": "Je vérifie avec un adulte.",
  "retour.infox.bon": "Oui ! Avant de croire ou de partager, on vérifie.",
  "retour.infox.non": "Attention ! Si c'est faux, tu le répandrais. On vérifie d'abord.",
  "defi.infox.2": "Pour vérifier une information, où chercher ?",
  "infox.premier": "Le premier message que j'ai reçu.",
  "infox.sources": "Un livre, un adulte, plusieurs sites sérieux.",
  "retour.infox2.bon": "Oui ! Plusieurs sources sérieuses, c'est la bonne méthode.",
  "retour.infox2.non": "Un seul message, ce n'est pas une preuve. Cherche plusieurs sources.",
  "histoire.n6.gardien":
    "Voici le Gardien final ! Il te demande tout : un bloc à toi, une condition, une boucle. Trois chemins, un seul programme.",
  "defi.n6.gardien": "Jusqu'à la pile : si un obstacle est devant, appelle le bloc vole. Sinon, avance.",
  "defi.n6.gardien.liste": "Dernière mission : prépare l'inventaire du retour, comme la liste de Pio.",
  "histoire.n6.projet": "Ton chef-d'œuvre ! Crée une grille, une musique, une danse : montre tout ce que tu sais.",
  "atelier.chefdoeuvre": "Pose des objets, écris ton programme, et appuie sur le bouton vert. C'est ton œuvre !",
  "cine.coeur.1": "Nous voilà à la station des étoiles. Ton cœur d'étoile se rallume, Bitou !",
  "cine.coeur.pouvoir": "Bitou est complet, et il est rentré chez lui. Grâce à toi !",
  "diplome.imprimer": "Touche le bouton bleu pour imprimer ton diplôme.",
  "diplome": "Tu as réparé Bitou, pays après pays. Voici ton diplôme de Codeur de Pio. Bravo !",
  // Les passerelles (§4) : pour un élève placé plus haut, avant le pays de sa classe.
  "chemin.passerelle":
    "Avant ce pays, je te montre un raccourci : la passerelle. Quelques étapes pour apprendre ce que Bitou sait déjà faire.",
  "histoire.p12.l1":
    "Pour rattraper Bitou, on passe par le marché. Ici, un programme peut être long : pose toutes les flèches, puis lance.",
  "histoire.p12.l2":
    "Quand Bitou refait la même chose, pas besoin de poser dix flèches. La carte répète le fait pour toi.",
  "histoire.p12.l3": "Il y a souvent plusieurs chemins. Le meilleur programme est le plus court : compte bien tes cartes.",
  "histoire.p12.l4": "Un bug, c'est une erreur dans le programme. Regarde où Bitou se trompe, et répare la bonne carte.",
  "histoire.p14.l1":
    "Pour rattraper Bitou, on passe par le fleuve. Bitou a un avant, comme toi : la carte avance le fait marcher tout droit, et les cartes qui tournent le font pivoter.",
  "histoire.p14.l2": "La carte répète fait refaire les mêmes cartes plusieurs fois. Choisis combien de tours avec les boutons.",
  "histoire.p14.l3": "Lis le programme avant de le lancer. Si Bitou se trompe de virage, trouve la carte fausse et change-la.",
  "histoire.p14.l4": "Dans un jeu, il se passe quelque chose quand on touche un personnage. C'est un événement !",
  "histoire.p14.l5":
    "Voici la forêt des baobabs. Bitou regarde devant lui : si un baobab barre le chemin, il saute. Sinon, il avance.",
  "histoire.p14.l6":
    "Dernière étape de la passerelle : avec répète jusqu'à, Bitou avance jusqu'à la pile, peu importe la distance.",
  "recolte.passerelle": "Bravo ! Une étape de la passerelle de plus. Tu gagnes une pile pour Bitou.",
  // La récolte fête aussi ce que la leçon donne dans le reste du jeu.
  "recolte.mission": "Et ta mission du jour avec Bitou est réussie !",
  "recolte.trophee": "Oh ! Tu gagnes un nouveau trophée. Il t'attend dans ta salle des trophées.",

  // LES NOUVEAUX FILS (données, machines, IA), du CI au CE1
  "recolte.fil": "Bravo ! Tu as appris quelque chose de nouveau. Tu gagnes une pile pour Bitou.",
  "aide.panier": "Écoute bien, puis touche le bon panier.",
  "retour.panier.non": "Hum, pas ce panier-là. Essaie encore.",
  "aide.compte": "Touche chaque image une fois. Elle monte toute seule dans sa colonne.",
  "question.plus": "Maintenant, quelle colonne est la plus haute ? Touche-la.",
  "question.moins": "Maintenant, quelle colonne est la plus basse ? Touche-la.",
  "retour.plus.bon": "Oui ! C'est la colonne la plus haute : il y en a le plus.",
  "retour.plus.non": "Regarde bien les colonnes : laquelle monte le plus haut ?",
  "retour.moins.bon": "Oui ! C'est la colonne la plus basse : il y en a le moins.",
  "retour.moins.non": "Regarde bien les colonnes : laquelle est la plus basse ?",
  "retour.barres.non": "Une barre n'est pas à la bonne hauteur. Recompte les votes de la barre qui bouge.",
  "aide.barres": "Compte les votes d'un fruit, puis monte sa barre avec le bouton plus.",

  "objet.mangue": "Une mangue.",
  "objet.banane": "Une banane.",
  "objet.orange": "Une orange.",
  "objet.pasteque": "Une pastèque.",
  "objet.chevre": "Une chèvre.",
  "objet.vache": "Une vache.",
  "objet.oiseau": "Un oiseau.",
  "objet.lion": "Un lion.",
  "objet.radio": "Une radio.",
  "objet.ordinateur": "Un ordinateur.",
  "objet.lampe": "Une lampe.",
  "objet.voiture": "Une voiture.",
  "objet.moto": "Une moto.",
  "objet.pierre": "Une pierre.",
  "objet.arbre": "Un arbre.",
  "objet.livre": "Un livre.",
  "objet.chaise": "Une chaise.",
  "objet.ananas": "Un ananas.",
  "objet.bus": "Un bus.",
  "objet.bateau": "Un bateau.",
  "objet.cheval": "Un cheval.",
  "objet.elephant": "Un éléphant.",
  "objet.fleur": "Une fleur.",
  "objet.table": "Une table.",
  "objet.baobab": "Un baobab.",
  "objet.seau": "Un seau.",
  "objet.manguier": "Un manguier.",
  "objet.ballon": "Un ballon.",

  // CI · Les données : compter les fruits et les animaux
  "histoire.fil1.donnees":
    "Au camp, il y a des fruits partout ! On va les ranger en colonnes. Comme ça, on voit tout de suite combien il y en a.",
  "defi.fil1.fruits": "Touche chaque fruit. Il monte dans sa colonne.",
  "defi.fil1.animaux": "Touche chaque animal. Il monte dans sa colonne.",
  // CI · Les machines : machine, ou pas machine ?
  "histoire.fil1.machines":
    "Bitou est une machine. Une machine marche quand on l'allume, ou quand on la démarre. Cherchons les autres machines !",
  "defi.fil1.machines": "Machine, ou pas machine ? Touche le bon panier.",
  "panier.machine": "Le panier des machines, comme Bitou.",
  "panier.pasmachine": "Le panier de ce qui n'est pas une machine.",
  "retour.bravo.fil1.machines": "Bravo ! Une machine s'allume ou démarre. Une pierre ou un arbre, jamais.",
  "aide.fil1.machines": "Demande-toi : est-ce que ça s'allume, ou est-ce que ça démarre ?",
  // CI · L'IA : faire comme la machine
  "histoire.fil1.ia":
    "Cette machine apprend en regardant des exemples. Elle a déjà rangé une image dans chaque panier. Toi aussi, tu peux apprendre comme elle !",
  "defi.fil1.ia": "Regarde ce que la machine a déjà rangé. Puis range les autres images comme elle.",
  "panier.bleu": "Le panier bleu.",
  "panier.jaune": "Le panier jaune.",
  "retour.bravo.fil1.ia": "Bravo ! Tu as trouvé la règle : les animaux d'un côté, les fruits de l'autre.",
  "retour.bravo.fil1.ia2": "Bravo ! Les véhicules d'un côté, les animaux de l'autre. Une machine apprend comme ça, avec des exemples.",
  "aide.fil1.ia": "Regarde ce qui est déjà dans chaque panier. Qu'est-ce qui se ressemble ?",

  // CP · Les données : le tableau du marché
  "histoire.fil2.donnees":
    "Au marché, la vendeuse veut savoir quels fruits elle vend le plus. Faisons son tableau : une image pour chaque fruit vendu.",
  "defi.fil2.marche": "Voici les fruits vendus ce matin. Touche chaque fruit pour faire le tableau du marché.",
  "defi.fil2.marche2": "Et voici les fruits vendus ce soir. Fais le tableau, puis lis-le.",
  // CP · Les machines : entrées et sorties
  "histoire.fil2.machines":
    "Une machine écoute avec ses entrées, et elle répond avec ses sorties. Comme toi : tes oreilles écoutent, et ta bouche parle.",
  "defi.fil2.entrees": "Entrée ou sortie ? Range chaque partie de la machine.",
  "panier.entree": "Les entrées : la machine écoute, ou on la touche.",
  "panier.sortie": "Les sorties : la machine montre, ou elle parle.",
  "partie.bouton": "Le bouton : on appuie dessus.",
  "partie.micro": "Le micro : il entend ta voix.",
  "partie.clavier": "Le clavier : on tape des lettres.",
  "partie.ecran": "L'écran : il montre des images.",
  "partie.hautparleur": "Le haut-parleur : il fait du son.",
  "partie.lumiere": "La petite lumière : elle s'allume.",
  "retour.bravo.fil2.entrees": "Bravo ! Les entrées écoutent, les sorties répondent.",
  "aide.fil2.entrees": "Une entrée, c'est ce qu'on touche ou ce qui entend. Une sortie, c'est ce qu'on voit ou ce qu'on entend.",
  // CP · L'IA : la machine à trier suit une règle
  "histoire.fil2.ia":
    "Une machine peut trier avec une règle. Aujourd'hui, la règle, c'est : combien de pattes ? Tu es la machine !",
  "defi.fil2.pattes": "Tu es la machine à trier. Deux pattes, ou quatre pattes ?",
  "panier.deuxpattes": "Deux pattes.",
  "panier.quatrepattes": "Quatre pattes.",
  "retour.bravo.fil2.pattes": "Bravo ! Tu as suivi la règle, comme une machine.",
  "aide.fil2.pattes": "Compte les pattes de l'animal sur l'image.",

  // CE1 · Les données : le sondage de la classe
  "histoire.fil3.donnees":
    "La classe a voté pour son fruit préféré. Avec un graphique en barres, on lit le résultat d'un seul coup d'œil.",
  "defi.fil3.sondage": "Voici les votes. Monte chaque barre jusqu'au bon nombre, puis touche le bouton vert.",
  "defi.fil3.sondage2": "Un autre sondage : l'animal préféré de la classe. Monte chaque barre, puis touche le bouton vert.",
  // CE1 · Les machines : les sens du téléphone
  "histoire.fil3.machines":
    "Le téléphone a des capteurs. Comme nos sens, ils l'aident à savoir ce qui se passe autour de lui.",
  "defi.fil3.capteurs": "Quel capteur le téléphone utilise-t-il ? Range chaque geste.",
  "capteur.micro": "Le micro : il entend.",
  "capteur.ecran": "L'écran tactile : il sent le doigt.",
  "capteur.camera": "La caméra : elle voit.",
  "capteur.mouvement": "Le capteur de mouvement : il sent quand le téléphone bouge.",
  "geste.parle": "On parle au téléphone.",
  "geste.chante": "On chante une chanson.",
  "geste.touche": "On touche une image sur l'écran.",
  "geste.photo": "On prend une photo.",
  "geste.secoue": "On secoue le téléphone.",
  "geste.penche": "On penche le téléphone.",
  "retour.bravo.fil3.capteurs": "Bravo ! Le micro entend, l'écran sent le doigt, la caméra voit, et le capteur de mouvement sent quand on bouge.",
  "aide.fil3.capteurs": "Demande-toi : le téléphone doit entendre, voir, sentir le doigt, ou sentir qu'il bouge ?",
  // CE1 · L'IA : règle ou exemples
  "histoire.fil3.ia":
    "Il y a deux façons d'apprendre à une machine : lui donner une règle, ou lui montrer beaucoup d'exemples. Aujourd'hui, les exemples !",
  "defi.fil3.ia": "Cette machine a appris avec des exemples. Regarde-les, et range les autres images comme elle.",
  "retour.bravo.fil3.ia": "Bravo ! Les plantes d'un côté, les objets de l'autre. Tu as trouvé la règle cachée dans les exemples.",
  "aide.fil3.ia": "Regarde les exemples de chaque panier. Qu'est-ce qu'ils ont en commun ?",
  "defi.fil3.quiz": "Pour apprendre à une machine à reconnaître les mangues, que faut-il lui montrer ?",
  "choix.exemples.beaucoup": "Beaucoup de photos de mangues, et d'autres fruits.",
  "choix.exemples.une": "Une seule photo de mangue.",
  "choix.exemples.chats": "Des photos de chats.",
  "retour.exemples.bon": "Oui ! Plus la machine voit d'exemples variés, mieux elle apprend.",
  "retour.exemples.non": "Hum. Avec ça, la machine apprendrait mal. Écoute les autres réponses.",

  // CE2 · Les données : le tableau à deux entrées
  "histoire.fil4.donnees":
    "La vendeuse du marché note ses ventes dans un tableau. Une ligne pour chaque fruit, une colonne pour chaque jour. Pour lire une case, on croise sa ligne et sa colonne.",
  "defi.fil4.tableau1": "Combien de mangues la vendeuse a-t-elle vendues mardi ?",
  "defi.fil4.tableau2": "Quel jour a-t-elle vendu le plus de bananes ?",
  "nombre.6": "Six.",
  "jour.lundi": "Lundi.",
  "jour.mardi": "Mardi.",
  "jour.mercredi": "Mercredi.",
  "retour.tableau.bon": "Oui ! Tu as croisé la bonne ligne et la bonne colonne.",
  "retour.tableau.non": "Hum. Pose un doigt sur la ligne, un autre sur la colonne : où se croisent-ils ?",
  // CE2 · Les machines : un message voyage en morceaux
  "histoire.fil4.machines":
    "Sur Internet, un message est coupé en petits paquets. Chaque paquet porte un numéro. Les paquets voyagent chacun de leur côté, et arrivent parfois dans le désordre !",
  "defi.fil4.paquets": "Les paquets sont arrivés dans le désordre. Remets-les dans l'ordre de leurs numéros pour lire le message.",
  "retour.bravo.paquets": "Bravo ! Grâce aux numéros, l'ordinateur remet le message dans l'ordre.",
  "paquet.1a": "Paquet numéro un : Pio.",
  "paquet.2a": "Paquet numéro deux : attend.",
  "paquet.3a": "Paquet numéro trois : Bitou.",
  "paquet.4a": "Paquet numéro quatre : au marché.",
  "paquet.1b": "Paquet numéro un : Les.",
  "paquet.2b": "Paquet numéro deux : paquets.",
  "paquet.3b": "Paquet numéro trois : ont.",
  "paquet.4b": "Paquet numéro quatre : des.",
  "paquet.5b": "Paquet numéro cinq : numéros.",
  // CE2 · L'IA : entraîner une machine
  "histoire.fil4.ia":
    "Aujourd'hui, tu entraînes une machine à reconnaître les fruits et les légumes du marché. Elle apprend seulement avec les exemples que tu lui donnes.",
  "defi.fil4.train": "Donne la bonne étiquette à chaque photo : fruit, ou légume. Puis entraîne la machine.",
  "label.fruit": "C'est un fruit.",
  "label.legume": "C'est un légume.",
  "objet.carotte": "Une carotte.",
  "objet.aubergine": "Une aubergine.",
  "objet.concombre": "Un concombre.",
  "objet.brocoli": "Un brocoli.",
  "aide.fil4.train": "Regarde bien la photo qui bouge : est-ce un fruit, ou un légume ?",

  // CM1 · Les données : une image en raccourci
  "histoire.fil5.donnees":
    "Un ordinateur garde une image avec des nombres. Pour qu'elle prenne moins de place, il l'écrit en raccourci : trois cases coloriées, puis deux laissées. C'est compresser !",
  "defi.fil5.compresse": "Chaque ligne dit combien de cases colorier, puis combien laisser. Fais apparaître le dessin.",
  // CM1 · Les machines : routeurs et adresses
  "histoire.fil5.machines":
    "Sur Internet, chaque ordinateur a une adresse. Les routeurs se passent les messages, de l'un à l'autre, jusqu'à la bonne adresse, par le chemin le plus court.",
  "defi.fil5.routeurs": "Tu es le message. Touche les routeurs un par un, de A jusqu'à E, par le chemin le plus court.",
  // CM1 · L'IA : une machine injuste
  "histoire.fil5.ia":
    "Une machine apprend avec ses exemples. Si les exemples sont mal choisis, elle se trompe toujours de la même façon. On dit qu'elle a un biais.",
  "defi.fil5.biais1":
    "On a appris à une machine à reconnaître les mangues, mais avec des mangues vertes seulement. Que va-t-elle dire d'une mangue jaune ?",
  "choix.biais.reconnait": "Elle la reconnaît sans problème.",
  "choix.biais.trompe": "Elle se trompe : pour elle, ce n'est pas une mangue.",
  "retour.biais1.bon": "Oui ! Elle n'a jamais vu de mangue jaune. Ses exemples étaient mal choisis : c'est un biais.",
  "retour.biais1.non": "Hum. Elle n'a jamais vu de mangue jaune. Écoute l'autre réponse.",
  "defi.fil5.biais2": "Comment rendre cette machine plus juste ?",
  "choix.biais.varies": "Lui montrer des mangues de toutes les couleurs.",
  "choix.biais.vertes": "Lui montrer encore plus de mangues vertes.",
  "choix.biais.eteindre": "L'éteindre et la rallumer.",
  "retour.biais2.bon": "Oui ! Des exemples variés rendent la machine plus juste.",
  "retour.biais2.non": "Hum, elle ferait toujours la même erreur. Écoute les autres réponses.",

  // CM2 · Les données : enquêter, puis décider
  "histoire.fil6.donnees":
    "Pendant une semaine, la classe a noté chaque fois que le bruit était trop fort. Avec un graphique, on peut tirer une conclusion, puis décider.",
  "defi.fil6.bruit": "Voici les notes de la classe. Monte chaque barre jusqu'au bon nombre, puis touche le bouton vert.",
  "moment.matin": "Le matin.",
  "moment.midi": "À midi.",
  "moment.apresmidi": "L'après-midi.",
  "defi.fil6.decision": "D'après le graphique, que peut décider la classe ?",
  "choix.bruit.midi": "Parler plus doucement à midi.",
  "choix.bruit.matin": "Parler plus doucement le matin.",
  "choix.bruit.rien": "Ne rien changer.",
  "retour.decision.bon": "Oui ! Les données montrent que c'est à midi qu'il y a le plus de bruit.",
  "retour.decision.non": "Regarde le graphique : à quel moment la barre est-elle la plus haute ?",
  // CM2 · Les machines : le message secret
  "histoire.fil6.machines":
    "Il y a deux mille ans, Jules César envoyait des messages secrets : chaque lettre avançait de quelques places dans l'alphabet. Aujourd'hui, nos téléphones chiffrent aussi nos messages, avec des codes bien plus forts.",
  "defi.fil6.cesar1": "Chaque lettre a avancé d'une place. Retrouve le mot secret, lettre par lettre.",
  "defi.fil6.cesar2": "Cette fois, chaque lettre a avancé de trois places. Retrouve le mot secret.",
  "retour.cesar.non": "Pas cette lettre. Cherche la lettre rouge sur la roue, et lis celle qui est en dessous.",
  "aide.cesar": "Sur la roue, trouve la lettre rouge du message. La vraie lettre est juste en dessous, en bleu.",
  "retour.bravo.cesar1": "Bravo ! Tu as déchiffré le message : BITOU.",
  "retour.bravo.cesar2": "Bravo ! Le message secret était : SALUT.",
  // CM2 · L'IA : une IA qui parle
  "histoire.fil6.ia":
    "Une IA qui parle a lu énormément de textes. Elle répond vite et bien, mais elle peut aussi se tromper avec beaucoup d'assurance. Apprenons à bien nous en servir.",
  "defi.fil6.ia1": "Une IA qui parle a répondu : « La capitale du Sénégal est Thiès. » Que fais-tu ?",
  "choix.ia.crois": "Je la crois.",
  "choix.ia.verifie": "Je vérifie dans un livre ou avec un adulte.",
  "retour.ia1.bon": "Oui ! Une IA peut se tromper, même quand elle a l'air sûre d'elle. La capitale, c'est Dakar.",
  "retour.ia1.non": "Attention : une IA peut se tromper, même quand elle a l'air sûre d'elle. Écoute l'autre réponse.",
  "defi.fil6.ia2": "Quelle demande aide le mieux l'IA à bien répondre ?",
  "choix.ia.vague": "Raconte.",
  "choix.ia.precis": "Raconte une histoire courte de Leuk le lièvre, pour un enfant de dix ans.",
  "retour.ia2.bon": "Oui ! Une demande précise donne une meilleure réponse.",
  "retour.ia2.non": "Hum, c'est trop vague. Écoute l'autre demande.",
  "defi.fil6.ia3": "Que ne faut-il jamais dire à une IA qui parle ?",
  "choix.ia.motdepasse": "Mon mot de passe.",
  "choix.ia.planetes": "Une question sur les planètes.",
  "retour.ia3.bon": "Oui ! Un mot de passe reste secret, même pour une machine.",
  "retour.ia3.non": "Poser une question sur les planètes, c'est très bien. Écoute l'autre réponse.",
} as const;

/** Les phrases de Bitou : la même voix, passée dans un filtre de robot. */
export const BITOU_LINES = {
  "bitou.idle": "Bip bip ! Tu me donnes une pile ? Ou alors, touche-moi !",
  "bitou.joie": "Bip bip ! J'adore ça !",
  "bitou.curieux": "Oh ? Qu'est-ce que c'est ?",
  "bitou.danse": "Tut tut tut ! Regarde, je danse !",
  "bitou.pile": "Miam, de l'énergie ! Merci !",
  "bitou.plein": "Youpi ! Je suis plein d'énergie. Garde tes piles pour plus tard.",
  "bitou.vide": "Oh non, plus de pile ! Finis une leçon, et tu en gagnes une.",
  "bitou.origine":
    "Je viens de là-haut, de la station des étoiles. Je suis tombé !",
} as const;

export type PioConsigneKey = keyof typeof CONSIGNES;
export type BitouLineKey = keyof typeof BITOU_LINES;
export type ConsigneKey = PioConsigneKey | BitouLineKey;

const ALL: Record<string, string> = { ...CONSIGNES, ...BITOU_LINES };

/** Toutes les clés du catalogue, dans l'ordre d'écriture. */
export const CONSIGNE_KEYS = Object.keys(ALL) as ConsigneKey[];

/** Le texte affiché dans la bulle, mot pour mot celui qui est dit. */
export function consigneText(key: ConsigneKey): string {
  return ALL[key];
}

/** L'adresse du fichier son de cette phrase. */
export function consigneAudioSrc(key: ConsigneKey): string {
  return `/voix-code/${key}.mp3`;
}

/** Vrai quand c'est Bitou qui parle, pas Pio. */
export function isBitouLine(key: ConsigneKey): key is BitouLineKey {
  return key in BITOU_LINES;
}

/** Les bravos tournent d'un défi à l'autre, sans hasard : le rang choisit. */
export function bravoKey(rank: number): PioConsigneKey {
  const keys = ["retour.bravo.1", "retour.bravo.2", "retour.bravo.3"] as const;
  return keys[((rank % keys.length) + keys.length) % keys.length];
}
