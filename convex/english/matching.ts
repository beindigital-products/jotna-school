/**
 * LE JUGE DU MODULE « ANGLAIS » : ce que l'enfant a dit, comparé à ce qu'il
 * devait dire.
 *
 * FONCTIONS PURES, sans base ni réseau : l'action de transcription
 * (`voice.ts`) les appelle après ElevenLabs, et les tests les exercent seules.
 *
 * LA RÈGLE (docs/module-anglais.md, section 7) :
 *   - on juge ce qui change le sens, jamais l'accent ;
 *   - trois verdicts, « ok », « close » (presque), « retry » (pas encore) ;
 *   - plus l'étape monte, plus on regarde de mots dans la phrase ;
 *   - un mot presque juste (« ello » pour « hello ») vaut « presque », avec au
 *     plus UN conseil.
 */

export type Verdict = "ok" | "close" | "retry";

/** L'étape du module : 1 = CI-CP, 2 = CE1-CE2, 3 = CM1-CM2. */
export type Stage = 1 | 2 | 3;

/** Les conseils de prononciation, catalogue fermé (`lib/english/copy.ts` les dit). */
export type TipKey = "h" | "th" | "plural_s";

export interface WordMark {
  word: string;
  status: "ok" | "close" | "missing";
}

export interface SpeechJudgement {
  verdict: Verdict;
  /** De 0 à 1 : la part des mots jugés qui ont été entendus. */
  score: number;
  /** La transcription normalisée, rendue à l'écran pour que l'enfant voie ce qui a été entendu. */
  heard: string;
  /** Un repère par mot attendu (les petits mots inclus), dans l'ordre de la phrase. */
  marks: WordMark[];
  tip: TipKey | null;
}

// ---------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------

const CONTRACTIONS: Readonly<Record<string, string>> = {
  "i'm": "i am",
  "you're": "you are",
  "we're": "we are",
  "they're": "they are",
  "he's": "he is",
  "she's": "she is",
  "it's": "it is",
  "that's": "that is",
  "what's": "what is",
  "where's": "where is",
  "who's": "who is",
  "there's": "there is",
  "let's": "let us",
  "don't": "do not",
  "doesn't": "does not",
  "isn't": "is not",
  "aren't": "are not",
  "can't": "can not",
  "cannot": "can not",
  "i've": "i have",
  "you've": "you have",
  "i'll": "i will",
  "o'clock": "oclock",
  "mother's": "mother is",
  "father's": "father is",
  "sister's": "sister is",
  "brother's": "brother is",
  "name's": "name is",
};

/** Des orthographes qui disent la même chose : on ne juge pas l'américain contre le britannique. */
const SAME_WORD: Readonly<Record<string, string>> = {
  mom: "mum",
  mommy: "mummy",
  color: "colour",
  colors: "colours",
  favorite: "favourite",
  gray: "grey",
  ok: "okay",
  hi: "hi",
};

const UNITS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** 0 à 100 en lettres, sans trait d'union (« twenty one ») : la transcription écrit l'un ou l'autre. */
export function numberToWords(n: number): string | null {
  if (!Number.isInteger(n) || n < 0 || n > 100) return null;
  if (n === 100) return "one hundred";
  if (n < 20) return UNITS[n];
  const unit = n % 10;
  return unit === 0 ? TENS[Math.floor(n / 10)] : `${TENS[Math.floor(n / 10)]} ${UNITS[unit]}`;
}

/** Le nombre écrit en lettres, ou `null`. */
export function wordsToNumber(tokens: readonly string[]): number | null {
  for (let n = 0; n <= 100; n += 1) {
    if (numberToWords(n) === tokens.join(" ")) return n;
  }
  return null;
}

/**
 * Minuscules, ponctuation retirée, contractions dépliées, chiffres en lettres,
 * orthographes équivalentes ramenées à une seule. Rend les mots.
 */
export function normalizeEnglish(text: string): string[] {
  // Les accents tombent : la transcription écrit parfois en français ce qu'un
  // enfant francophone dit en anglais (« Très » pour « three »).
  const lowered = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/-/g, " ");
  const words: string[] = [];
  for (const raw of lowered.split(/\s+/)) {
    const cleaned = raw.replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
    if (!cleaned) continue;
    const expanded = CONTRACTIONS[cleaned] ?? cleaned;
    for (const part of expanded.split(" ")) {
      if (/^\d+$/.test(part)) {
        const spelled = numberToWords(Number(part));
        if (spelled) words.push(...spelled.split(" "));
        else words.push(part);
        continue;
      }
      const bare = part.replace(/'/g, "");
      if (bare) words.push(SAME_WORD[bare] ?? bare);
    }
  }
  return words;
}

// ---------------------------------------------------------------------------
// Ressemblance entre deux mots
// ---------------------------------------------------------------------------

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** Le h avalé, le th dit t, d, f ou s : les deux pièges des francophones. */
function trapOf(expected: string, heard: string): TipKey | null {
  if (expected.startsWith("h") && heard === expected.slice(1)) return "h";
  if (expected.includes("th")) {
    for (const sub of ["t", "d", "f", "s", "z"]) {
      if (expected.replace(/th/g, sub) === heard) return "th";
    }
  }
  if (expected.length > 3 && expected.endsWith("s") && heard === expected.slice(0, -1)) return "plural_s";
  return null;
}

type WordMatch = "ok" | "close" | "none";

function compareWord(expected: string, heard: string): { match: WordMatch; trap: TipKey | null } {
  if (expected === heard) return { match: "ok", trap: null };
  const trap = trapOf(expected, heard);
  if (trap) return { match: "close", trap };
  // Un mot court ne se « ressemble » pas : « my » et « me » disent autre chose.
  if (expected.length <= 3) return { match: "none", trap: null };
  const similarity = 1 - levenshtein(expected, heard) / Math.max(expected.length, heard.length);
  return { match: similarity >= 0.6 ? "close" : "none", trap: null };
}

// ---------------------------------------------------------------------------
// Le jugement d'une phrase
// ---------------------------------------------------------------------------

/**
 * Les petits mots qu'on ne juge pas aux deux premières étapes : un enfant qui
 * avale « the » a quand même dit la phrase.
 */
const SMALL_WORDS = new Set([
  "a", "an", "the", "is", "am", "are", "to", "of", "and", "at", "in", "on", "it", "do", "does",
]);

/**
 * Les mots qui portent la grammaire plutôt que le sens. Les AUTRES mots d'une
 * phrase sont ses mots clés : « brother » dans « This is my brother ». Un mot
 * clé manquant change le sens, et la réponse n'est plus « presque » mais « pas
 * encore » (section 7 : « Sister » pour « brother »).
 */
const FUNCTION_WORDS = new Set([
  ...SMALL_WORDS, "this", "that", "my", "your", "his", "her", "our", "their", "i", "you", "he",
  "she", "we", "they", "me", "what", "where", "who", "how", "when", "can", "have", "has",
  "got", "not", "too", "very", "please", "yes", "no", "there", "here", "with", "for",
]);

/**
 * Les prénoms des personnages et des scènes. Ils ne se notent pas : la
 * transcription les écrit mal (« la main », « Lemon » pour Lamin, essai au
 * micro du 4 décembre 2026), et un enfant n'apprend pas l'anglais en
 * prononçant « Lamin ». Ils restent affichés, jamais comptés.
 */
const CHARACTER_NAMES = new Set([
  "pio", "lamin", "ama", "tunde", "kofi", "chika", "awa", "fatou", "moussa",
  "aminata", "ibou", "ibrahima", "coumba",
]);

/** Les cases libres d'une phrase attendue : « My name is {name} ». */
const SLOT = /^\{(name|age|place|number|word)\}$/;

/** Les seuils par étape : la part des mots jugés qu'il faut avoir dits. */
const THRESHOLDS: Readonly<Record<Stage, { ok: number; close: number }>> = {
  1: { ok: 0.5, close: 0.25 },
  2: { ok: 0.75, close: 0.4 },
  3: { ok: 0.85, close: 0.5 },
};

interface ExpectedToken {
  word: string;
  slot: string | null;
  judged: boolean;
  /** Le prénom d'un personnage : affiché, jamais compté. */
  name?: boolean;
}

function expectedTokens(expected: string, stage: Stage): ExpectedToken[] {
  const tokens: ExpectedToken[] = [];
  for (const raw of expected.split(/\s+/)) {
    const bare = raw.replace(/[.,!?;:]+$/g, "");
    const slot = SLOT.exec(bare);
    if (slot) {
      tokens.push({ word: bare, slot: slot[1], judged: true });
      continue;
    }
    for (const word of normalizeEnglish(raw)) {
      const name = CHARACTER_NAMES.has(word);
      tokens.push({ word, slot: null, judged: !name && (stage === 3 || !SMALL_WORDS.has(word)), name });
    }
  }
  // Un petit mot répété seul (« in », « on ») est TOUT ce qu'on attend : il
  // compte, sinon rien ne serait noté et l'enfant ne pourrait jamais réussir.
  if (!tokens.some((token) => token.judged)) {
    for (const token of tokens) if (!token.name) token.judged = true;
  }
  return tokens;
}

/** L'âge qu'accepte la case « {age} » : un âge d'enfant (les mots-indices s'y règlent aussi). */
export const CHILD_AGE = { min: 3, max: 16 } as const;

/** Une case libre prend un ou deux mots entendus ; l'âge doit être un âge d'enfant. */
function fillSlot(slot: string, heard: readonly string[], from: number): number {
  if (from >= heard.length) return 0;
  if (slot === "age" || slot === "number") {
    for (const size of [2, 1]) {
      const n = wordsToNumber(heard.slice(from, from + size));
      if (n !== null && (slot === "number" || (n >= CHILD_AGE.min && n <= CHILD_AGE.max))) return size;
    }
    return 0;
  }
  if (SMALL_WORDS.has(heard[from])) return 0;
  return slot === "place" && from + 1 < heard.length && !SMALL_WORDS.has(heard[from + 1]) ? 2 : 1;
}

export function judgeSpeech(args: { expected: string; transcript: string; stage: Stage }): SpeechJudgement {
  const heard = normalizeEnglish(args.transcript);
  const tokens = expectedTokens(args.expected, args.stage);
  const marks: WordMark[] = [];
  let tip: TipKey | null = null;
  let cursor = 0;
  let points = 0;
  let judged = 0;
  let anyClose = false;
  let keys = 0;
  let keysMissing = 0;

  for (const token of tokens) {
    let status: WordMark["status"] = "missing";

    if (token.slot) {
      // La case se cherche juste après le dernier mot reconnu.
      const size = fillSlot(token.slot, heard, cursor);
      if (size > 0) {
        status = "ok";
        cursor += size;
      }
    } else {
      // Le mot attendu se cherche dans ce qui reste à lire, un petit écart
      // permis : un « euh » ou un mot redit ne fait pas tout échouer.
      let best: { index: number; match: WordMatch; trap: TipKey | null } | null = null;
      for (let i = cursor; i < Math.min(heard.length, cursor + 4); i += 1) {
        const cmp = compareWord(token.word, heard[i]);
        if (cmp.match === "ok") {
          best = { index: i, ...cmp };
          break;
        }
        if (cmp.match === "close" && !best) best = { index: i, ...cmp };
      }
      if (best) {
        cursor = best.index + 1;
        status = best.match === "ok" ? "ok" : "close";
        // Le th n'est corrigé qu'en CM ; avant, « tree » pour « three » reste un
        // « presque » sans commentaire.
        if (best.trap && !tip && (best.trap !== "th" || args.stage === 3)) tip = best.trap;
      }
    }

    marks.push({ word: token.word, status });
    if (!token.slot && !token.name && !FUNCTION_WORDS.has(token.word)) {
      keys += 1;
      if (status === "missing") keysMissing += 1;
    }
    if (!token.judged) continue;
    judged += 1;
    if (status === "ok") points += 1;
    if (status === "close") {
      points += 0.5;
      anyClose = true;
    }
  }

  const score = judged === 0 ? 0 : points / judged;
  const { ok, close } = THRESHOLDS[args.stage];
  let verdict: Verdict = score >= ok ? "ok" : score >= close ? "close" : "retry";
  // Un mot presque juste n'est jamais « ok » : l'enfant mérite d'entendre le conseil.
  if (verdict === "ok" && anyClose) verdict = "close";
  // Le sens a changé : en CI-CP tous les mots clés manquent, en CE plus de la
  // moitié, en CM un seul suffit.
  const lostMeaning =
    keys > 0 &&
    (args.stage === 1 ? keysMissing === keys : args.stage === 2 ? keysMissing * 2 > keys : keysMissing > 0);
  if (lostMeaning) verdict = "retry";

  return { verdict, score, heard: heard.join(" "), marks, tip };
}

// ---------------------------------------------------------------------------
// L'épellation
// ---------------------------------------------------------------------------

/**
 * Ce que la transcription écrit quand un enfant dit une lettre anglaise. Les
 * lettres seules (« L ») passent sans table ; celle-ci lit les noms écrits en
 * toutes lettres (« el », « why »).
 */
const LETTER_WORDS: Readonly<Record<string, string>> = {
  ay: "A", eh: "A", ei: "A",
  bee: "B", be: "B",
  see: "C", sea: "C", si: "C", cee: "C",
  dee: "D",
  ee: "E",
  ef: "F", eff: "F",
  gee: "G", jee: "G",
  // « Age » : ce que la transcription d'ElevenLabs écrit pour H dit seul (essai du 4 décembre 2026).
  aitch: "H", haitch: "H", age: "H", eich: "H",
  eye: "I", aye: "I",
  jay: "J",
  kay: "K",
  el: "L", ell: "L",
  em: "M",
  en: "N",
  oh: "O",
  pee: "P", pea: "P",
  queue: "Q", cue: "Q", kew: "Q",
  are: "R", ar: "R",
  es: "S", ess: "S",
  tee: "T", tea: "T",
  you: "U", yu: "U",
  vee: "V",
  ex: "X",
  why: "Y", wy: "Y",
  zed: "Z", zee: "Z",
};

/** Des mots qui accompagnent une épellation sans en faire partie. */
const SPELLING_FILLERS = new Set(["capital", "big", "small", "letter", "the", "and", "uh", "um", "euh"]);

/** Les lettres que la transcription a rendues, dans l'ordre. */
export function parseSpelledLetters(transcript: string): string[] {
  const tokens = transcript
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .split(/[\s,.;:!?\-_/]+/)
    .map((t) => t.replace(/[^a-z]/g, ""))
    .filter(Boolean);

  const letters: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "double" && (tokens[i + 1] === "you" || tokens[i + 1] === "u")) {
      letters.push("W");
      i += 1;
      continue;
    }
    if (token === "w" || token === "doubleyou" || token === "doubleu") {
      letters.push("W");
      continue;
    }
    if (SPELLING_FILLERS.has(token)) continue;
    if (token.length === 1) {
      letters.push(token.toUpperCase());
      continue;
    }
    const letter = LETTER_WORDS[token];
    if (letter) letters.push(letter);
  }
  return letters;
}

export interface LetterMark {
  expected: string;
  heard: string | null;
  status: "ok" | "wrong" | "missing";
}

export interface SpellingJudgement {
  verdict: Verdict;
  score: number;
  letters: LetterMark[];
  /** L'indice de la première lettre à reprendre, `null` si tout est juste. */
  firstWrong: number | null;
  /**
   * Lettres dites en trop, où qu'elles soient (`alignLetters`), sauf une lettre
   * redite tout de suite. Seules en faute, `firstWrong` montre la lettre qui
   * aurait dû venir à leur place (la longueur du mot si elles sont à la fin).
   */
  extra: number;
  /** L'enfant a dit le mot au lieu de l'épeler. */
  saidWord: boolean;
}

/**
 * LES LETTRES ENTENDUES ALIGNÉES SUR LES LETTRES ATTENDUES (distance
 * d'édition). Comparées place par place, une lettre perdue au milieu faisait
 * tomber toute la suite : essai du 5 décembre 2026, « M. O. R. N. I. N. G. »
 * transcrit « M-O-N-I-N-G » jugé 2 lettres sur 7. Aligné : 6 sur 7, le R
 * manque. À coût égal, une lettre changée l'emporte sur un trou plus un ajout.
 *
 * Une lettre redite tout de suite (« R, R ») est un enfant qui se reprend : elle
 * ne compte pas en trop (section 7 du programme). `extraAt` : la place, dans le
 * mot, de la lettre qui aurait dû suivre la première lettre en trop.
 */
function alignLetters(
  expected: readonly string[],
  heard: readonly string[],
): { letters: LetterMark[]; extra: number; extraAt: number | null } {
  const rows = expected.length;
  const cols = heard.length;
  const cost: number[][] = Array.from({ length: rows + 1 }, (_, i) =>
    Array.from({ length: cols + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= rows; i += 1) {
    for (let j = 1; j <= cols; j += 1) {
      const change = cost[i - 1][j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1);
      cost[i][j] = Math.min(change, cost[i - 1][j] + 1, cost[i][j - 1] + 1);
    }
  }

  const letters: LetterMark[] = new Array(rows);
  let extra = 0;
  let extraAt: number | null = null;
  let i = rows;
  let j = cols;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i][j] === cost[i - 1][j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1)) {
      const got = heard[j - 1];
      letters[i - 1] = { expected: expected[i - 1], heard: got, status: got === expected[i - 1] ? "ok" : "wrong" };
      i -= 1;
      j -= 1;
    } else if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) {
      letters[i - 1] = { expected: expected[i - 1], heard: null, status: "missing" };
      i -= 1;
    } else {
      const repeated = heard[j - 1] === heard[j - 2] || heard[j - 1] === heard[j];
      if (!repeated) {
        extra += 1;
        extraAt = i;
      }
      j -= 1;
    }
  }
  return { letters, extra, extraAt };
}

export function judgeSpelling(args: { word: string; transcript: string }): SpellingJudgement {
  const expected = args.word.toUpperCase().replace(/[^A-Z]/g, "").split("");
  const heard = parseSpelledLetters(args.transcript);
  // L'enfant a dit LE MOT au lieu de ses lettres : aucune lettre reconnue, et
  // un mot de trois lettres au moins (la transcription l'écrit parfois mal :
  // « Lemon » pour « Lamin »). Une lettre seule bien dite n'en est jamais un.
  const spoken = normalizeEnglish(args.transcript);
  const saidWord =
    expected.length > 1 &&
    heard.length <= 1 &&
    (spoken.includes(args.word.toLowerCase()) || (heard.length === 0 && spoken.some((w) => w.length >= 3)));

  const { letters, extra, extraAt } = saidWord
    ? { letters: expected.map((letter): LetterMark => ({ expected: letter, heard: null, status: "missing" })), extra: 0, extraAt: null }
    : alignLetters(expected, heard);

  const right = letters.filter((l) => l.status === "ok").length;
  const firstIndex = letters.findIndex((l) => l.status !== "ok");
  const score = expected.length === 0 ? 0 : right / expected.length;

  let verdict: Verdict;
  if (saidWord) verdict = "retry";
  else if (right === expected.length && extra === 0) verdict = "ok";
  // « Presque » : la moitié des lettres au moins, et pas noyées dans des lettres
  // parasites (sinon réciter l'alphabet donnerait « presque » pour BOY).
  else if (right * 2 >= expected.length && extra * 2 <= expected.length) verdict = "close";
  else verdict = "retry";

  return {
    verdict,
    score: extra > 0 ? Math.max(0, score - 0.1) : score,
    letters,
    firstWrong: firstIndex !== -1 ? firstIndex : extraAt,
    extra,
    saidWord,
  };
}
