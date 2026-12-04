/**
 * LE DÉCOR DU VOYAGE DE PIO : un pays, un ami, une scène par étape.
 *
 * Les images sont dans `public/images/anglais/` (générées au studio, sans
 * aucun texte dedans : docs/module-anglais.md, section 14).
 */

import type { EnglishLesson } from "@/convex/english/curriculum";

export interface StageWorld {
  stage: 1 | 2 | 3;
  country: string;
  countryFr: string;
  friend: string;
  friendImage: string;
  scene: string;
  /** La teinte des rubans et des boutons de l'étape. */
  color: string;
  classes: string;
  /** Le paysage peint du chemin, vu d'en haut (une tuile qui se répète). */
  zone: string;
  /** Le dégradé du même paysage sur un appareil « lite », sans peinture. */
  zoneLite: string;
  /** Ce que l'ami dit quand on le touche, au camp (`convex/english/coach.ts`). */
  friendLine: "friend_lamin" | "friend_ama" | "friend_tunde";
}

export const WORLD: Readonly<Record<1 | 2 | 3, StageWorld>> = {
  1: {
    stage: 1,
    country: "The Gambia",
    countryFr: "la Gambie",
    friend: "Lamin",
    friendImage: "/images/anglais/lamin.webp",
    scene: "/images/anglais/scene-gambia.jpg",
    color: "#0284c7",
    classes: "CI-CP",
    zone: "/images/anglais/zone-gambia.jpg",
    zoneLite: "linear-gradient(180deg,#f1c04a 0%,#e5ad35 100%)",
    friendLine: "friend_lamin",
  },
  2: {
    stage: 2,
    country: "Ghana",
    countryFr: "le Ghana",
    friend: "Ama",
    friendImage: "/images/anglais/ama.webp",
    scene: "/images/anglais/scene-ghana.jpg",
    color: "#16a34a",
    classes: "CE1-CE2",
    zone: "/images/anglais/zone-ghana.jpg",
    zoneLite: "linear-gradient(180deg,#86b04a 0%,#6f9a3c 100%)",
    friendLine: "friend_ama",
  },
  3: {
    stage: 3,
    country: "Nigeria",
    countryFr: "le Nigeria",
    friend: "Tunde",
    friendImage: "/images/anglais/tunde.webp",
    scene: "/images/anglais/scene-nigeria.jpg",
    color: "#ea580c",
    classes: "CM1-CM2",
    zone: "/images/anglais/zone-nigeria.jpg",
    zoneLite: "linear-gradient(180deg,#f3c27a 0%,#e8ad62 100%)",
    friendLine: "friend_tunde",
  },
};

export const PIO_HELLO = "/images/anglais/pio-hello.webp";
export const PIO_CHEER = "/images/anglais/pio-cheer.webp";
/** Le camp d'anglais, peint : debout pour un téléphone, couché dès la tablette. */
export const CAMP_PORTRAIT = "/images/anglais/camp-portrait.jpg";
export const CAMP_WIDE = "/images/anglais/camp-wide.jpg";
/** Londres, au bout du chemin : la place de l'horloge où Pio arrive. */
export const GOAL_LONDON = "/images/anglais/goal-london.jpg";
export const MEDALLION = "/images/anglais/medallion.jpg";

/** La scène d'une leçon : celle de son pays, et Londres pour la fête de la fin. */
export function sceneOf(lesson: EnglishLesson): string {
  if (lesson.key.endsWith("fete-londres")) return "/images/anglais/scene-london.jpg";
  return WORLD[lesson.stage].scene;
}

/** Ce que l'enfant sait faire après un thème : les « I can » du passeport. */
export const CAN_DO: Readonly<Record<string, { en: string; fr: string }>> = {
  contact: { en: "I can say hello, goodbye and my name.", fr: "Je sais saluer et dire mon prénom." },
  courtoisie: { en: "I can say thank you, sorry and please.", fr: "Je sais dire merci, pardon et s'il te plaît." },
  consignes: { en: "I can understand the teacher's instructions.", fr: "Je comprends les consignes du maître." },
  alphabet: { en: "I can say the alphabet and spell words.", fr: "Je sais l'alphabet et j'épelle des mots." },
  ecole: { en: "I can name things in my classroom.", fr: "Je nomme les objets de ma classe." },
  maison: { en: "I can talk about my house.", fr: "Je parle de ma maison." },
  cadre: { en: "I can say where things are.", fr: "Je dis où sont les choses." },
  corps: { en: "I can name parts of my body.", fr: "Je nomme les parties de mon corps." },
  nombres: { en: "I can count in English.", fr: "Je compte en anglais." },
  famille: { en: "I can talk about my family.", fr: "Je parle de ma famille." },
  temps: { en: "I can say the day, the time and the weather.", fr: "Je dis le jour, l'heure et le temps qu'il fait." },
  couleurs: { en: "I can name colours.", fr: "Je nomme les couleurs." },
  sentiments: { en: "I can say how I feel.", fr: "Je dis ce que je ressens." },
  nourriture: { en: "I can talk about food and drinks.", fr: "Je parle de nourriture et de boissons." },
  aliments: { en: "I can talk about food and drinks.", fr: "Je parle de nourriture et de boissons." },
};
