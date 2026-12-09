/**
 * LE PROGRAMME DU MODULE « ANGLAIS » — trois étapes, deux tours chacune,
 * 165 leçons, dans l'ordre des thèmes du ministère (docs/module-anglais.md).
 *
 * LE CONTENU EST DU CODE, PAS DES LIGNES EN BASE : rien à ensemencer, une faute
 * se voit en revue, l'écran et le serveur lisent la même source. Seule la
 * progression de l'enfant vit en base (`lessons.ts`).
 *
 * UNE LEÇON S'ÉCRIT EN QUELQUES LIGNES (`stage1.ts`, `stage2.ts`, `stage3.ts`) :
 * ses mots (le dictionnaire `words.ts`), sa scène (qui dit quoi, en anglais et
 * en français), et la réplique que l'enfant dira lui-même (« Y »), avec sa
 * forme attendue quand elle a une partie libre (« My name is {name}. »).
 * Ce fichier en tire tout le reste : la clé, le rang, les exercices et la liste
 * fermée des items qu'un client peut noter.
 */

import { ENGLISH_WORDS, getWord, type EnglishWord } from "./words";
import type { Stage } from "./levels";
import { STAGE_1 } from "./stage1";
import { STAGE_2 } from "./stage2";
import { STAGE_3 } from "./stage3";

/** Qui parle dans une scène : l'ami du pays (F), Pio (P), ou l'enfant (Y). */
export type Speaker = "F" | "P" | "Y";

/** Une réplique : [qui, anglais, français, forme attendue de l'enfant (Y seulement)]. */
export type SceneLine = readonly [Speaker, string, string, string?];

export type Game = "pioSays";

export interface LessonSpec {
  slug: string;
  title: string;
  /** Les mots travaillés (nouveaux ou repris), clés de `words.ts`. */
  words?: readonly string[];
  /** Une suite de lettres (« A-M ») pour les leçons d'alphabet. */
  letters?: string;
  /** Une plage de nombres [de, à] pour les leçons de nombres. */
  numbers?: readonly [number, number];
  /** Un mot ou un prénom à épeler à voix haute (à partir de l'étape 2). */
  spell?: string;
  game?: Game;
  scene: readonly SceneLine[];
}

export interface ThemeSpec {
  key: string;
  title: string;
  lessons: readonly LessonSpec[];
}

/** Une leçon de fête : la scène d'intégration d'un bloc, sans mot nouveau. */
export interface PartySpec {
  party: true;
  slug: string;
  title: string;
  scene: readonly SceneLine[];
}

export type TourSpec = readonly (ThemeSpec | PartySpec)[];

export interface StageSpec {
  stage: Stage;
  country: string;
  friend: string;
  /** Le nom de la classe de chaque tour, pour l'adulte. */
  tourClasses: readonly [string, string];
  tours: readonly [TourSpec, TourSpec];
}

/** Une case de l'exercice : ce qu'un client a le droit de noter. */
export type ItemKind = "hello" | "word" | "letter" | "number" | "answer" | "spell" | "say";

export interface LessonItem {
  /** `w:hello`, `l:A`, `n:12`, `y:0`, `s:LAMIN`, `hello`, `say:0`. */
  key: string;
  kind: ItemKind;
  /** Ce que l'enfant doit dire ou reconnaître, en anglais. */
  en: string;
  fr: string;
  /** La forme jugée au micro, avec ses cases libres. */
  expected: string;
}

export interface EnglishLesson {
  key: string;
  /** Rang dans tout le programme, de 0 à 164. */
  index: number;
  stage: Stage;
  tour: 1 | 2;
  /** « CI », « CP »… : la classe dont le programme officiel correspond. */
  className: string;
  country: string;
  friend: string;
  themeKey: string;
  themeTitle: string;
  title: string;
  party: boolean;
  /** Les mots montrés et joués. Pour une fête : les mots de tout le bloc. */
  words: readonly EnglishWord[];
  letters: readonly string[];
  numbers: readonly number[];
  spell: string | null;
  game: Game | null;
  scene: readonly SceneLine[];
  /** Tout ce qu'un client peut noter dans cette leçon. Fermé. */
  items: readonly LessonItem[];
}

function lettersOf(range: string | undefined): string[] {
  if (!range) return [];
  const [from, to] = range.split("-");
  const out: string[] = [];
  for (let c = from.charCodeAt(0); c <= to.charCodeAt(0); c += 1) out.push(String.fromCharCode(c));
  return out;
}

function numbersOf(range: readonly [number, number] | undefined): number[] {
  if (!range) return [];
  const [from, to] = range;
  const out: number[] = [];
  // Au-delà de vingt, on travaille de dix en dix et quelques nombres en route :
  // une leçon de 50 nombres serait une liste, pas un jeu.
  const step = to - from > 20 ? 10 : 1;
  for (let n = from; n <= to; n += step) out.push(n);
  if (step > 1) {
    for (const extra of [from + 1, from + 5, to - 3]) if (extra > from && extra < to && !out.includes(extra)) out.push(extra);
    out.sort((a, b) => a - b);
  }
  return out;
}

function wordsOf(keys: readonly string[] | undefined): EnglishWord[] {
  return (keys ?? []).map((key) => {
    const word = getWord(key);
    if (!word) throw new Error(`Mot inconnu dans le programme d'anglais : ${key}`);
    return word;
  });
}

function itemsOf(args: {
  words: readonly EnglishWord[];
  letters: readonly string[];
  numbers: readonly number[];
  spell: string | null;
  scene: readonly SceneLine[];
  /** Les fêtes à partir du CE : l'enfant joue aussi l'ami (jeu 8, le jeu de rôle). */
  rolePlay: boolean;
}): LessonItem[] {
  const items: LessonItem[] = [
    { key: "hello", kind: "hello", en: "Hello, Pio!", fr: "Bonjour, Pio !", expected: "Hello, Pio!" },
  ];
  for (const word of args.words) {
    items.push({ key: `w:${word.key}`, kind: "word", en: word.en, fr: word.fr, expected: word.en });
  }
  for (const letter of args.letters) {
    items.push({ key: `l:${letter}`, kind: "letter", en: letter, fr: `la lettre ${letter}`, expected: letter });
  }
  for (const n of args.numbers) {
    const word = getWord(numberWordKey(n));
    items.push({ key: `n:${n}`, kind: "number", en: word?.en ?? String(n), fr: word?.fr ?? String(n), expected: word?.en ?? String(n) });
  }
  if (args.spell) {
    items.push({ key: `s:${args.spell.toUpperCase()}`, kind: "spell", en: args.spell, fr: `épeler ${args.spell}`, expected: args.spell });
  }
  // La réplique de Pio la plus courte de la scène se répète ; celles de
  // l'enfant (« Y ») se disent en réponse.
  args.scene.forEach((line, i) => {
    if (line[0] === "Y") {
      items.push({ key: `y:${i}`, kind: "answer", en: line[1], fr: line[2], expected: line[3] ?? line[1] });
    }
  });
  // Le jeu de rôle : chaque réplique de l'ami devient une réplique à dire.
  if (args.rolePlay) {
    args.scene.forEach((line, i) => {
      if (line[0] === "F") items.push({ key: `r:${i}`, kind: "answer", en: line[1], fr: line[2], expected: line[1] });
    });
  }
  const pioLines = args.scene
    .map((line, i) => ({ line, i }))
    .filter(({ line }) => line[0] === "P")
    .sort((a, b) => a.line[1].length - b.line[1].length);
  if (pioLines[0]) {
    const { line, i } = pioLines[0];
    items.push({ key: `say:${i}`, kind: "say", en: line[1], fr: line[2], expected: line[1] });
  }
  return items;
}

/** La clé du dictionnaire d'un nombre : 21 → « twenty-one ». */
export function numberWordKey(n: number): string {
  const word = getWordByDigit(n);
  return word ? word.key : String(n);
}

function getWordByDigit(n: number): EnglishWord | null {
  return ENGLISH_WORDS.find((word) => word.kind === "number" && word.digit === n) ?? null;
}

/** Assemble le programme d'une liste d'étapes. Exporté pour les tests. */
export function buildCurriculum(stages: readonly StageSpec[]): EnglishLesson[] {
  const lessons: EnglishLesson[] = [];
  for (const stage of stages) {
    stage.tours.forEach((tour, t) => {
      const tourNo = (t + 1) as 1 | 2;
      let blockWords: EnglishWord[][] = [];
      for (const entry of tour) {
        if ("party" in entry) {
          // La fête reprend les mots du bloc, huit au plus, pris à tour de
          // rôle dans chaque leçon : tout le bloc est révisé, pas seulement
          // sa dernière leçon. (Les mots « pas encore » de chaque enfant
          // reviennent, eux, par la révision espacée de l'album.)
          const words = partyWords(blockWords, 8);
          lessons.push(make(stage, tourNo, "fete", "La fête", entry.slug, entry.title, true, words, [], [], null, null, entry.scene));
          blockWords = [];
          continue;
        }
        for (const spec of entry.lessons) {
          const words = wordsOf(spec.words);
          blockWords.push(words);
          // À partir de l'étape 2, chaque leçon fait épeler un de ses mots : le
          // premier mot court, sans espace (un nom de lettre par lettre dite).
          const numbers = numbersOf(spec.numbers);
          const spellable = (text: string) => /^[a-z]{3,8}$/i.test(text);
          const spell =
            spec.spell ??
            (stage.stage > 1
              ? (words.find((w) => spellable(w.en))?.en ??
                numbers.map((n) => getWordByDigit(n)?.en ?? "").find(spellable) ??
                null)
              : null);
          lessons.push(
            make(stage, tourNo, entry.key, entry.title, spec.slug, spec.title, false, words, lettersOf(spec.letters), numbers, spell, spec.game ?? null, spec.scene),
          );
        }
      }
    });
  }
  return lessons.map((lesson, index) => ({ ...lesson, index }));

  function make(
    stage: StageSpec,
    tour: 1 | 2,
    themeKey: string,
    themeTitle: string,
    slug: string,
    title: string,
    party: boolean,
    words: EnglishWord[],
    letters: string[],
    numbers: number[],
    spell: string | null,
    game: Game | null,
    scene: readonly SceneLine[],
  ): EnglishLesson {
    return {
      key: `en${stage.stage}-${tour}-${slug}`,
      index: 0,
      stage: stage.stage,
      tour,
      className: stage.tourClasses[tour - 1],
      country: stage.country,
      friend: stage.friend,
      themeKey,
      themeTitle,
      title,
      party,
      words,
      letters,
      numbers,
      spell,
      game,
      scene,
      items: itemsOf({ words, letters, numbers, spell, scene, rolePlay: party && stage.stage > 1 }),
    };
  }
}

/**
 * Les mots d'une fête : un mot de chaque leçon du bloc, puis un deuxième de
 * chaque leçon, et ainsi de suite jusqu'à `max`, sans doublon. Les premiers
 * mots (ceux que l'écran de la fête montre d'abord) couvrent donc tout le bloc.
 * Exporté pour les tests.
 */
export function partyWords(lessons: readonly (readonly EnglishWord[])[], max: number): EnglishWord[] {
  const seen = new Set<string>();
  const out: EnglishWord[] = [];
  const longest = Math.max(0, ...lessons.map((words) => words.length));
  for (let rank = 0; rank < longest && out.length < max; rank++) {
    for (const words of lessons) {
      const word = words[rank];
      if (!word || seen.has(word.key)) continue;
      seen.add(word.key);
      out.push(word);
      if (out.length === max) break;
    }
  }
  return out;
}


// ---------------------------------------------------------------------------
// Le programme servi
// ---------------------------------------------------------------------------

export const ENGLISH_CURRICULUM: readonly EnglishLesson[] = buildCurriculum([STAGE_1, STAGE_2, STAGE_3]);

const BY_KEY: ReadonlyMap<string, EnglishLesson> = new Map(ENGLISH_CURRICULUM.map((lesson) => [lesson.key, lesson]));

export const LESSON_ORDER: readonly string[] = ENGLISH_CURRICULUM.map((lesson) => lesson.key);

export function getLesson(key: string): EnglishLesson | null {
  return BY_KEY.get(key) ?? null;
}

/** L'item noté appartient-il à cette leçon ? (un client ne note que ce qui existe) */
export function lessonItem(lessonKey: string, itemKey: string): LessonItem | null {
  return getLesson(lessonKey)?.items.find((item) => item.key === itemKey) ?? null;
}

/** L'indice de la première leçon d'une étape : le plancher d'un niveau. */
export function firstIndexOfStage(stage: Stage): number {
  const found = ENGLISH_CURRICULUM.find((lesson) => lesson.stage === stage);
  return found ? found.index : 0;
}
