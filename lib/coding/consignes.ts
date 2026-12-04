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
  "chemin.fini":
    "Bravo ! Tu as fini le camp. Le marché ouvrira bientôt.",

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
