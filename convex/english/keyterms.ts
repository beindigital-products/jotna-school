/**
 * LES MOTS-INDICES DE LA TRANSCRIPTION — pour entendre un enfant francophone.
 *
 * Un mot dit seul, avec l'accent d'un enfant de Dakar, est souvent mal
 * transcrit (« door » devient « No »). La transcription d'ElevenLabs accepte
 * des mots-indices (`keyterms`) qui l'orientent vers un vocabulaire. Essai du
 * 4 décembre 2026 : avec « door » en indice, la même voix donne « door ».
 *
 * TOUT LE VOCABULAIRE DE LA LEÇON, PAS SEULEMENT LA RÉPONSE. Si l'enfant dit
 * un autre mot de la leçon, la transcription doit pouvoir l'écrire : sinon un
 * indice unique transformerait une erreur en bonne réponse. Les leurres des
 * ballons sont pris dans la leçon, donc ils sont aussi dans les indices.
 *
 * Rien pour une épellation : ce sont des lettres, et le juge lit les noms des
 * lettres lui-même (`judgeSpelling`).
 */

import type { EnglishLesson, LessonItem } from "./curriculum";
import { CHILD_AGE, normalizeEnglish, type SpeechJudgement } from "./matching";

const MAX_TERMS = 50;
const MAX_LENGTH = 20;

/**
 * LES CASES LIBRES ONT LEURS INDICES. Une réponse « {number} » ou « I live in
 * {place} » accepte n'importe quel nombre, n'importe quel lieu : les donner en
 * indice n'ouvre donc aucune erreur. Essai du 5 décembre 2026, voix d'enfant
 * francophone simulée : « fifteen » seul, sans indice, transcrit « Fifth song ».
 */
const NUMBER_TERMS = [
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
  "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred",
];
/** Les villes du Sénégal que diront les enfants, et les étapes du voyage de Pio. */
const PLACE_TERMS = [
  "dakar", "thies", "saint-louis", "ziguinchor", "kaolack", "touba", "mbour", "rufisque", "louga", "tambacounda",
  "kolda", "fatick", "diourbel", "matam", "kedougou", "sedhiou", "kaffrine", "pikine", "guediawaye",
  "senegal", "gambia", "ghana", "nigeria", "london",
];
const SLOT_TERMS: Readonly<Record<string, readonly string[]>> = {
  "{number}": NUMBER_TERMS,
  "{age}": NUMBER_TERMS.slice(CHILD_AGE.min - 1, CHILD_AGE.max),
  "{place}": PLACE_TERMS,
};

export function sttKeyterms(lesson: EnglishLesson, item: LessonItem | null): string[] {
  if (!item || item.kind === "spell" || item.kind === "letter") return [];
  const terms: string[] = [];
  const add = (text: string) => {
    const term = text.trim().toLowerCase();
    if (term.length < 2 || term.length > MAX_LENGTH || terms.includes(term) || terms.length >= MAX_TERMS) return;
    terms.push(term);
  };
  // La réponse attendue d'abord : ses mots comptent le plus.
  for (const word of normalizeEnglish(item.expected.replace(/\{\w+\}/g, " "))) add(word);
  // Le vocabulaire de la leçon passe avant les cases libres : la limite de 50
  // ne doit jamais en retirer un mot (un autre mot dit doit rester écrit).
  for (const word of lesson.words) add(word.en);
  for (const slot of item.expected.match(/\{\w+\}/g) ?? []) for (const term of SLOT_TERMS[slot] ?? []) add(term);
  return terms;
}

/**
 * DEUX ÉCOUTES DU MÊME ENREGISTREMENT, sans indices et avec (`voice.ts`).
 *
 * Les indices aident un accent, mais ils peuvent aussi tirer un son flou vers
 * le mot attendu (essai du 4 décembre 2026 : un « pineapple » mâché transcrit
 * « beautiful »). Donc :
 *   - l'écoute sans indices a entendu juste : « bravo » ;
 *   - seuls les indices ont trouvé le mot : « presque », jamais plus. L'enfant
 *     passe (en CI-CE), Pio redit le modèle, et un son flou ne vaut pas un
 *     bravo entier ;
 *   - aucune ne réussit : la meilleure des deux.
 */
export function combineHearings(plain: SpeechJudgement, biased: SpeechJudgement): SpeechJudgement {
  if (plain.verdict === "ok") return plain;
  if (biased.verdict === "ok") return { ...biased, verdict: "close", score: Math.min(biased.score, 0.8), tip: null };
  return biased.score > plain.score ? biased : plain;
}
