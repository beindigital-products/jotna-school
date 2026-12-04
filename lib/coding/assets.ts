/**
 * LES IMAGES, LES BRUITAGES ET LES CINÉMATIQUES DE « CODE AVEC PIO ».
 *
 * Tout est un fichier du site (`public/…`), donc tout part dans l'application
 * et se joue sans réseau. `lib/__tests__/codingAssets.test.ts` casse si un
 * fichier nommé ici manque.
 *
 * BITOU A HUIT ÉTATS DE RÉPARATION (`docs/module-code.md`, §11), de 0 (trouvé
 * cassé) à 7 (complet). Ses poses de jeu (joie, curieux, danse) n'existent
 * aujourd'hui que pour l'état 1, celui du niveau 1 : un autre état retombe sur
 * son image debout.
 */

import type { PioConsigneKey } from "./consignes";

export type BitouStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type BitouPose = "idle" | "joie" | "curieux" | "danse";

export const BITOU_STAGES: readonly BitouStage[] = [0, 1, 2, 3, 4, 5, 6, 7];

/** Les poses fabriquées, par état. */
const POSES: Partial<Record<BitouStage, readonly BitouPose[]>> = {
  1: ["joie", "curieux", "danse"],
};

export function bitouSrc(stage: BitouStage, pose: BitouPose = "idle"): string {
  if (pose !== "idle" && POSES[stage]?.includes(pose)) {
    return `/images/code/bitou-${pose}.webp`;
  }
  return `/images/code/bitou-${stage}.webp`;
}

/** Ce que l'image montre, pour un lecteur d'écran. */
export const BITOU_ALT: Record<BitouStage, string> = {
  0: "Bitou, un petit robot cassé et presque éteint",
  1: "Bitou, rallumé, encore rouillé, sans son bras gauche",
  2: "Bitou, debout sur ses pieds réparés",
  3: "Bitou avec un bras tout neuf",
  4: "Bitou, la coque redressée",
  5: "Bitou repeint à neuf",
  6: "Bitou avec ses propulseurs",
  7: "Bitou complet, qui vole",
};

export const PILE_SRC = "/images/code/pile.webp";
export const BOLT_SRC = "/images/code/boulon.webp";
export const STONE_SRC = "/objets/pierre.webp";

/** Les bruitages du module. */
export const SFX_NAMES = [
  "pas",
  "carte",
  "ramasse",
  "lancer",
  "bip",
  "reussite",
  // Les notes de la frise (leçon « Les motifs ») : une par couleur de perle.
  "note-r",
  "note-b",
  "note-y",
  "note-g",
] as const;

export type SfxName = (typeof SFX_NAMES)[number];

export const sfxSrc = (name: SfxName): string => `/sounds/code/${name}.mp3`;

export type CinematicId = "decouverte" | "premiere-pile" | "debout" | "bras" | "bosse" | "couleurs" | "decollage" | "coeur";

export interface Cinematic {
  id: CinematicId;
  title: string;
  video: string;
  poster: string;
  /**
   * Les sous-titres : la phrase que dit Pio dans la bande-son, à partir de
   * quelle seconde. La voix est DANS la vidéo ; ces textes la doublent à
   * l'écran, pour l'adulte et pour un appareil sans son.
   */
  captions: readonly { at: number; key: PioConsigneKey }[];
  /** Ce que la réparation change, montré après la vidéo. */
  reveal?: {
    headline: string;
    before: BitouStage;
    after: BitouStage;
    /** Le nouveau pouvoir, dit à voix haute. */
    power: PioConsigneKey;
  };
}

export const CINEMATICS: Record<CinematicId, Cinematic> = {
  decouverte: {
    id: "decouverte",
    title: "L'étoile tombée",
    video: "/videos/code/decouverte.mp4",
    poster: "/videos/code/decouverte.jpg",
    captions: [
      { at: 0, key: "cine.decouverte.1" },
      { at: 5, key: "cine.decouverte.2" },
      { at: 10, key: "cine.decouverte.3" },
    ],
  },
  "premiere-pile": {
    id: "premiere-pile",
    title: "La première pile",
    video: "/videos/code/premiere-pile.mp4",
    poster: "/videos/code/premiere-pile.jpg",
    captions: [{ at: 0, key: "cine.pile.1" }],
    reveal: {
      headline: "Bitou se rallume !",
      before: 0,
      after: 1,
      power: "cine.pile.pouvoir",
    },
  },
  debout: {
    id: "debout",
    title: "Debout !",
    video: "/videos/code/debout.mp4",
    poster: "/videos/code/debout.jpg",
    captions: [{ at: 0, key: "cine.debout.1" }],
    reveal: {
      headline: "Bitou tient debout !",
      before: 1,
      after: 2,
      power: "cine.debout.pouvoir",
    },
  },
  bras: {
    id: "bras",
    title: "Le bras retrouvé",
    video: "/videos/code/bras.mp4",
    poster: "/videos/code/bras.jpg",
    captions: [{ at: 0, key: "cine.bras.1" }],
    reveal: {
      headline: "Bitou a un bras tout neuf !",
      before: 2,
      after: 3,
      power: "cine.bras.pouvoir",
    },
  },
  bosse: {
    id: "bosse",
    title: "Plus une bosse",
    video: "/videos/code/bosse.mp4",
    poster: "/videos/code/bosse.jpg",
    captions: [{ at: 0, key: "cine.bosse.1" }],
    reveal: {
      headline: "Bitou est tout neuf et étanche !",
      before: 3,
      after: 4,
      power: "cine.bosse.pouvoir",
    },
  },
  couleurs: {
    id: "couleurs",
    title: "Les couleurs",
    video: "/videos/code/couleurs.mp4",
    poster: "/videos/code/couleurs.jpg",
    captions: [{ at: 0, key: "cine.couleurs.1" }],
    reveal: {
      headline: "Bitou est repeint à neuf !",
      before: 4,
      after: 5,
      power: "cine.couleurs.pouvoir",
    },
  },
  decollage: {
    id: "decollage",
    title: "Prêt à décoller",
    video: "/videos/code/decollage.mp4",
    poster: "/videos/code/decollage.jpg",
    captions: [{ at: 0, key: "cine.decollage.1" }],
    reveal: {
      headline: "Bitou a ses propulseurs !",
      before: 5,
      after: 6,
      power: "cine.decollage.pouvoir",
    },
  },
  coeur: {
    id: "coeur",
    title: "Le cœur d'étoile",
    video: "/videos/code/coeur.mp4",
    poster: "/videos/code/coeur.jpg",
    captions: [{ at: 0, key: "cine.coeur.1" }],
    reveal: {
      headline: "Bitou est complet !",
      before: 6,
      after: 7,
      power: "cine.coeur.pouvoir",
    },
  },
};

/**
 * LES OBSTACLES DE CHAQUE PAYS. Le moteur ne connaît que « une case
 * fermée » (`S`) ; l'écran la dessine avec l'objet du pays, pris au
 * catalogue des images (`public/objets/`).
 */
export const COUNTRY_OBSTACLE: Record<number, { src: string; alt: string }> = {
  1: { src: "/objets/pierre.webp", alt: "La pierre" },
  2: { src: "/objets/charrette.webp", alt: "La charrette" },
  3: { src: "/objets/crocodile.webp", alt: "Le crocodile" },
  4: { src: "/objets/baobab.webp", alt: "Le baobab" },
  5: { src: "/objets/maison.webp", alt: "La maison" },
  6: { src: "/objets/pierre.webp", alt: "La pierre" },
};

/** Le sous-titre à afficher à cet instant de la vidéo. */
export function captionAt(cinematic: Cinematic, seconds: number): PioConsigneKey {
  let current = cinematic.captions[0].key;
  for (const caption of cinematic.captions) {
    if (seconds >= caption.at) current = caption.key;
  }
  return current;
}
