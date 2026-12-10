/**
 * LE DÉROULÉ D'UNE LEÇON D'ANGLAIS — fonction pure, testée.
 *
 * Il suit la séance type du guide du ministère, en version courte
 * (docs/module-anglais.md, section 5) : bonjour, la scène, les mots, jouer en
 * écoutant, parler, le petit défi, l'album. Le hasard est TIRÉ DE LA CLÉ de la
 * leçon : la même leçon se rejoue dans le même ordre, ce qui rend les tests
 * possibles et un « réessaie » prévisible.
 */

import type { EnglishLesson, LessonItem } from "@/convex/english/curriculum";
import { ENGLISH_WORDS, getWord, type EnglishWord, type WordKind } from "@/convex/english/words";
import { ENGLISH_CURRICULUM, numberWordKey } from "@/convex/english/curriculum";
import { chantFor, type ChantKey } from "@/convex/english/chants";

/** Une chose à montrer et à faire entendre : un mot, une lettre, un nombre. */
export interface Choice {
  /** L'item noté (`w:hello`, `l:A`, `n:12`). */
  itemKey: string;
  label: string;
  word: EnglishWord | null;
  letter: string | null;
  digit: number | null;
}

export interface BalloonRound {
  target: Choice;
  options: Choice[];
}

export interface PioSaysRound {
  target: Choice;
  /** Sans « Pio says » : il ne faut pas toucher. */
  trap: boolean;
  options: Choice[];
}

export type Step =
  | { kind: "hello"; item: LessonItem }
  | { kind: "scene" }
  | { kind: "words"; choices: Choice[] }
  | { kind: "balloons"; rounds: BalloonRound[] }
  | { kind: "pioSays"; rounds: PioSaysRound[] }
  | { kind: "repeat"; items: LessonItem[] }
  | { kind: "answer"; items: LessonItem[] }
  | { kind: "spell"; item: LessonItem }
  /** Pio épelle un mot de la leçon, l'enfant touche le bon (jeu 12). */
  | { kind: "listenSpell"; rounds: BalloonRound[] }
  /** Pio épelle, l'enfant touche les lettres dans l'ordre : l'épellation sans micro (jeu 11). */
  | { kind: "tapSpell"; item: LessonItem; tiles: string[] }
  /** Trois répliques de la scène à remettre dans l'ordre, à l'oreille (jeu 4). */
  | { kind: "story"; lines: number[]; shown: number[] }
  /** Pio dit un mot, l'enfant le range dans le bon panier (jeu 3). */
  | { kind: "sort"; baskets: WordKind[]; rounds: Choice[] }
  /** L'enfant joue l'ami du pays, Pio lui donne la réplique (jeu 8). */
  | { kind: "rolePlay"; items: LessonItem[] }
  /** Une comptine dite avec Pio, en rythme, sans note (jeu 9). */
  | { kind: "chant"; chantKey: ChantKey }
  /** Les mots de l'album dont la révision tombe aujourd'hui, en ouverture de leçon. */
  | { kind: "review"; rounds: BalloonRound[] }
  /** Trois ballons, puis « What is it? » au micro sur une chose qui a son image (jeu 7). */
  | { kind: "challenge"; rounds: BalloonRound[]; speak: LessonItem | null }
  | { kind: "album"; choices: Choice[] };

/** Un générateur pseudo-aléatoire tiré d'un texte (mulberry32). */
export function seeded(text: string): () => number {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function choiceOfWord(word: EnglishWord): Choice {
  return { itemKey: `w:${word.key}`, label: word.en, word, letter: null, digit: null };
}

function choiceOfLetter(letter: string): Choice {
  return { itemKey: `l:${letter}`, label: letter, word: null, letter, digit: null };
}

function choiceOfNumber(n: number): Choice {
  const word = getWord(numberWordKey(n));
  return { itemKey: `n:${n}`, label: String(n), word, letter: null, digit: n };
}

/** Ce que la leçon fait reconnaître : ses mots, ses lettres ou ses nombres. */
export function lessonChoices(lesson: EnglishLesson): Choice[] {
  return [
    ...lesson.words.map(choiceOfWord),
    ...lesson.letters.map(choiceOfLetter),
    ...lesson.numbers.map(choiceOfNumber),
  ];
}

/**
 * Deux leurres du même genre que la cible (une couleur parmi des couleurs, un
 * nombre parmi des nombres), pris dans la leçon d'abord, puis dans le
 * dictionnaire : trois ballons, jamais deux fois le même.
 */
/** Ce que l'enfant VOIT d'un choix : deux ballons ne montrent jamais le même dessin. */
export function visualOf(c: Choice): string {
  if (c.letter) return c.letter;
  if (c.digit !== null) return `d${c.digit}`;
  return c.word?.pic ?? c.word?.color ?? c.word?.symbol ?? c.label;
}

function distractors(target: Choice, pool: readonly Choice[], rand: () => number): Choice[] {
  const sameKind = (c: Choice) =>
    target.letter ? c.letter !== null : target.digit !== null ? c.digit !== null : c.word?.kind === target.word?.kind;
  const out: Choice[] = [];
  // Un leurre au même dessin qu'un autre ballon ne se distinguerait qu'en
  // lisant : on le saute (un enfant de CI choisit à l'image).
  const fits = (c: Choice) =>
    c.itemKey !== target.itemKey && visualOf(c) !== visualOf(target) && !out.some((o) => o.itemKey === c.itemKey || visualOf(o) === visualOf(c));
  for (const c of shuffle(pool.filter(sameKind), rand)) {
    if (out.length >= 2) break;
    if (fits(c)) out.push(c);
  }
  if (out.length < 2 && target.word) {
    for (const word of shuffle(ENGLISH_WORDS.filter((w) => w.kind === target.word?.kind), rand)) {
      if (out.length >= 2) break;
      const c = choiceOfWord(word);
      if (fits(c)) out.push(c);
    }
  }
  if (out.length < 2 && target.letter) {
    for (const letter of shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), rand)) {
      if (out.length >= 2) break;
      if (letter !== target.letter && !out.some((c) => c.letter === letter)) out.push(choiceOfLetter(letter));
    }
  }
  return out;
}

export function roundsFor(targets: readonly Choice[], pool: readonly Choice[], rand: () => number): BalloonRound[] {
  return targets.map((target) => ({ target, options: shuffle([target, ...distractors(target, pool, rand)], rand) }));
}

/** Le déroulé complet d'une leçon. */
export function buildSession(lesson: EnglishLesson): Step[] {
  const rand = seeded(lesson.key);
  const choices = lessonChoices(lesson);
  const items = lesson.items;
  const steps: Step[] = [];

  const hello = items.find((i) => i.kind === "hello");
  if (hello) steps.push({ kind: "hello", item: hello });
  steps.push({ kind: "scene" });
  if (choices.length > 0) steps.push({ kind: "words", choices: choices.slice(0, lesson.party ? 6 : 26) });

  const chant = chantFor(lesson, ENGLISH_CURRICULUM[lesson.index - 1]);
  if (chant) steps.push({ kind: "chant", chantKey: chant });

  // Jouer en écoutant : un ballon par chose de la leçon, six au plus.
  const listenTargets = shuffle(choices, rand).slice(0, 6);
  if (listenTargets.length > 0) steps.push({ kind: "balloons", rounds: roundsFor(listenTargets, choices, rand) });

  if (lesson.game === "pioSays") {
    const body = choices.filter((c) => c.word);
    const targets = shuffle(body, rand).slice(0, 4);
    steps.push({
      kind: "pioSays",
      // Le troisième ordre est le piège : sans « Pio says », on ne bouge pas.
      rounds: targets.map((target, i) => ({ target, trap: i === 2 && targets.length > 2, options: shuffle(body.slice(0, 6), rand) })),
    });
  }

  // Écoute et range : deux familles de mots de la leçon, deux mots chacune.
  const families = new Map<WordKind, EnglishWord[]>();
  for (const word of lesson.words) families.set(word.kind, [...(families.get(word.kind) ?? []), word]);
  const sortable = [...families.entries()].filter(([, words]) => words.length >= 2);
  if (sortable.length >= 2) {
    const picked = shuffle(sortable, rand).slice(0, 2);
    steps.push({
      kind: "sort",
      baskets: picked.map(([kind]) => kind),
      rounds: shuffle(picked.flatMap(([, words]) => shuffle(words, rand).slice(0, 2).map(choiceOfWord)), rand),
    });
  }

  // L'histoire en ordre (fêtes, et tout le CM) : trois répliques qui ne sont
  // pas celles de l'enfant, montrées dans le désordre.
  if (lesson.party || lesson.stage === 3) {
    const told = lesson.scene.map((line, i) => ({ line, i })).filter(({ line }) => line[0] !== "Y").slice(0, 3).map(({ i }) => i);
    if (told.length === 3) {
      let shown = shuffle(told, rand);
      if (shown.every((v, k) => v === told[k])) shown = [told[1], told[2], told[0]];
      steps.push({ kind: "story", lines: told, shown });
    }
  }

  // Écouter l'épellation (à partir du CE1) : Pio dit les lettres, l'enfant
  // reconnaît le mot. Deux tours, sur des mots faits de lettres seulement.
  if (lesson.stage > 1) {
    const spellable = choices.filter((c) => c.word && /^[a-z]{2,10}$/i.test(c.word.en));
    const targets = shuffle(spellable, rand).slice(0, 2);
    if (targets.length > 0) steps.push({ kind: "listenSpell", rounds: roundsFor(targets, choices, rand) });
  }

  // Parler : répéter deux ou trois mots, puis la réplique courte de Pio.
  const sayItems = [
    ...items.filter((i) => i.kind === "word" || i.kind === "letter" || i.kind === "number").slice(0, 3),
    ...items.filter((i) => i.kind === "say"),
  ];
  if (sayItems.length > 0) steps.push({ kind: "repeat", items: sayItems });

  const answers = items.filter((i) => i.kind === "answer" && i.key.startsWith("y:"));
  if (answers.length > 0) steps.push({ kind: "answer", items: answers });
  const roles = items.filter((i) => i.key.startsWith("r:"));
  if (roles.length > 0) steps.push({ kind: "rolePlay", items: roles });

  const spell = items.find((i) => i.kind === "spell");
  if (spell) {
    steps.push({ kind: "tapSpell", item: spell, tiles: spellTiles(spell.expected, lesson.key) });
    steps.push({ kind: "spell", item: spell });
  }

  // Le petit défi : trois ballons qui donnent les étoiles, puis une chose à
  // nommer au micro, sans modèle : « What is it? ».
  const challengeTargets = shuffle(choices, rand).slice(0, 3);
  const pictured = shuffle(
    lesson.words.filter((w) => (w.kind === "thing" && w.pic) || (w.kind === "color" && w.color)),
    rand,
  )[0];
  const speak = pictured ? (items.find((i) => i.key === `w:${pictured.key}`) ?? null) : null;
  if (challengeTargets.length > 0) steps.push({ kind: "challenge", rounds: roundsFor(challengeTargets, choices, rand), speak });

  steps.push({ kind: "album", choices: choices.filter((c) => c.word).slice(0, 8) });
  return steps;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/**
 * Les lettres à toucher pour épeler un mot : les siennes et trois leurres
 * (deux pour un mot de huit lettres et plus), mélangés selon la leçon.
 */
export function spellTiles(word: string, seedKey: string): string[] {
  const letters = word.toUpperCase().replace(/[^A-Z]/g, "").split("");
  const rand = seeded(`${seedKey}:tiles`);
  const decoys = shuffle(ALPHABET.filter((letter) => !letters.includes(letter)), rand).slice(0, letters.length >= 8 ? 2 : 3);
  return shuffle([...letters, ...decoys], rand);
}

/**
 * La révision du jour, en ouverture de leçon : quatre mots dus au plus, chacun
 * parmi deux leurres du même genre pris dans le dictionnaire.
 */
export function reviewRounds(dueWordKeys: readonly string[], seedKey: string): BalloonRound[] {
  const rand = seeded(`${seedKey}:review`);
  const targets = dueWordKeys
    .map((key) => getWord(key))
    .filter((word): word is EnglishWord => word !== null && word !== undefined)
    .slice(0, 4)
    .map(choiceOfWord);
  return roundsFor(targets, [], rand);
}
