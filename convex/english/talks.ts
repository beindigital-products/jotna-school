/**
 * « TALK WITH PIO » — la conversation du CM (docs/module-anglais.md, section 13,
 * point 5).
 *
 * Pio pose une question sur l'enfant (son âge, sa ville, ce qu'il mange…),
 * l'enfant répond comme il veut, et Pio REDIT la phrase juste dans sa réponse,
 * sans jamais signaler d'erreur : l'enfant dit « eleven », Pio répond « Oh,
 * you're eleven! Nice! » et une étiquette montre la phrase complète. C'est la
 * correction par reformulation.
 *
 * DES DIALOGUES ÉCRITS À L'AVANCE, PAS UN MODÈLE DE LANGAGE. La section 13
 * laisse le choix au propriétaire ; en attendant, ces dialogues acceptent
 * beaucoup de réponses : chaque question attend UNE information (un nombre,
 * une ville, un aliment, une couleur…), prise dans un vocabulaire fermé. Rien
 * de ce que dit l'enfant ne part ailleurs que vers la transcription déjà
 * utilisée par les leçons, et rien n'est gardé.
 *
 * Un catalogue FERMÉ, comme `stories.ts` : `voice.speak` ne lit que ce qui est
 * ici. La réponse de Pio n'insère qu'une valeur du vocabulaire de la question
 * (`isTalkValue`) ; un prénom, qui n'est pas fermé, n'est jamais dit par la
 * voix, seulement écrit sur l'étiquette.
 */

import { LESSON_ORDER } from "./curriculum";
import { judgeSpeech, normalizeEnglish, numberToWords, wordsToNumber } from "./matching";

/** Ce que la question attend. */
export type TalkSlot =
  | "name"
  | "number"
  | "count"
  | "hour"
  | "place"
  | "where"
  | "food"
  | "colour"
  | "day"
  | "feeling"
  | "weather"
  | "family"
  | "yesno";

/** Une phrase à trous : `{x}` la valeur, `{s}` le pluriel (rien quand la valeur vaut 1). */
type Template = string | Readonly<Record<string, string>>;

export interface TalkTurn {
  en: string;
  fr: string;
  slot: TalkSlot;
  /** Pour un nombre : les bornes acceptées. */
  min?: number;
  max?: number;
  /** La phrase complète que l'enfant peut dire (par valeur, pour oui/non). */
  answer: Template;
  /** Ce que Pio répond, en redisant la phrase juste. */
  reply: Template;
  /** La valeur du modèle « Tu peux dire : … ». */
  example: string;
}

export interface EnglishTalk {
  key: string;
  themeKey: string;
  title: string;
  titleFr: string;
  /** La leçon dont la fin ouvre la conversation (une leçon du CM, premier tour). */
  unlockAfter: string;
  turns: readonly TalkTurn[];
}

export const ENGLISH_TALKS: readonly EnglishTalk[] = [
  {
    key: "talk-meet",
    themeKey: "contact",
    title: "Nice to meet you!",
    titleFr: "Faisons connaissance",
    unlockAfter: "en3-1-im-tunde",
    turns: [
      {
        en: "Hello! I'm Pio. What's your name?",
        fr: "Bonjour ! Je suis Pio. Comment t'appelles-tu ?",
        slot: "name",
        answer: "My name is {x}.",
        reply: "Nice to meet you! I'm happy to talk with you.",
        example: "Awa",
      },
      {
        en: "How are you today?",
        fr: "Comment vas-tu aujourd'hui ?",
        slot: "feeling",
        answer: "I'm {x}.",
        reply: "Oh, you're {x}. Thank you for telling me!",
        example: "fine",
      },
      {
        en: "Where do you live?",
        fr: "Où habites-tu ?",
        slot: "place",
        answer: "I live in {x}.",
        reply: "Oh, you live in {x}! I love {x}!",
        example: "Thiès",
      },
      {
        en: "How old are you?",
        fr: "Quel âge as-tu ?",
        slot: "number",
        min: 6,
        max: 16,
        answer: "I'm {x}.",
        reply: "Oh, you're {x}! Nice!",
        example: "11",
      },
    ],
  },
  {
    key: "talk-family",
    themeKey: "famille",
    title: "Tell me about your family",
    titleFr: "Parle-moi de ta famille",
    unlockAfter: "en3-1-parents",
    turns: [
      {
        en: "How many brothers do you have?",
        fr: "Combien de frères as-tu ?",
        slot: "count",
        min: 0,
        max: 12,
        answer: "I have {x} brother{s}.",
        reply: "Oh, you have {x} brother{s}!",
        example: "2",
      },
      {
        en: "How many sisters do you have?",
        fr: "Combien de sœurs as-tu ?",
        slot: "count",
        min: 0,
        max: 12,
        answer: "I have {x} sister{s}.",
        reply: "Oh, you have {x} sister{s}!",
        example: "1",
      },
      {
        en: "What's your father's name?",
        fr: "Comment s'appelle ton père ?",
        slot: "name",
        answer: "My father's name is {x}.",
        reply: "What a nice name!",
        example: "Moussa",
      },
      {
        en: "What's your mother's name?",
        fr: "Comment s'appelle ta mère ?",
        slot: "name",
        answer: "My mother's name is {x}.",
        reply: "Thank you! I love your family.",
        example: "Fatou",
      },
    ],
  },
  {
    key: "talk-week",
    themeKey: "temps",
    title: "Days and weather",
    titleFr: "Les jours et le temps",
    unlockAfter: "en3-1-days",
    turns: [
      {
        en: "What day is it today?",
        fr: "Quel jour sommes-nous ?",
        slot: "day",
        answer: "Today is {x}.",
        reply: "Oh, today is {x}! Thank you!",
        example: "Monday",
      },
      {
        en: "What's the weather like today?",
        fr: "Quel temps fait-il aujourd'hui ?",
        slot: "weather",
        answer: "It's {x}.",
        reply: "Oh, it's {x} today!",
        example: "hot",
      },
      {
        en: "What time do you go to school?",
        fr: "À quelle heure vas-tu à l'école ?",
        slot: "hour",
        min: 1,
        max: 12,
        answer: "I go to school at {x} o'clock.",
        reply: "Oh, you go to school at {x} o'clock!",
        example: "8",
      },
      {
        en: "What's your favourite day?",
        fr: "Quel est ton jour préféré ?",
        slot: "day",
        answer: "My favourite day is {x}.",
        reply: "Oh, your favourite day is {x}! Mine is Saturday.",
        example: "Sunday",
      },
    ],
  },
  {
    key: "talk-food",
    themeKey: "aliments",
    title: "What do you eat?",
    titleFr: "Qu'est-ce que tu manges ?",
    unlockAfter: "en3-1-cereals",
    turns: [
      {
        en: "What do you have for breakfast?",
        fr: "Que prends-tu au petit déjeuner ?",
        slot: "food",
        answer: "I have {x} for breakfast.",
        reply: "Oh, you have {x} for breakfast! Yum!",
        example: "bread",
      },
      {
        en: "What's your favourite food?",
        fr: "Quel est ton plat préféré ?",
        slot: "food",
        answer: "My favourite food is {x}.",
        reply: "Mmm, {x}! I like {x} too!",
        example: "rice",
      },
      {
        en: "What food don't you like?",
        fr: "Quel aliment n'aimes-tu pas ?",
        slot: "food",
        answer: "I don't like {x}.",
        reply: "Oh, you don't like {x}. That's okay!",
        example: "eggs",
      },
      {
        en: "What do you drink at lunch?",
        fr: "Que bois-tu au déjeuner ?",
        slot: "food",
        answer: "I drink {x} at lunch.",
        reply: "Oh, you drink {x} at lunch!",
        example: "water",
      },
    ],
  },
  {
    key: "talk-colours",
    themeKey: "couleurs",
    title: "My favourite colour",
    titleFr: "Ma couleur préférée",
    unlockAfter: "en3-1-colours",
    turns: [
      {
        en: "What's your favourite colour?",
        fr: "Quelle est ta couleur préférée ?",
        slot: "colour",
        answer: "My favourite colour is {x}.",
        reply: "Oh, your favourite colour is {x}! Mine is yellow, like me!",
        example: "blue",
      },
      {
        en: "What colour is your bag?",
        fr: "De quelle couleur est ton sac ?",
        slot: "colour",
        answer: "My bag is {x}.",
        reply: "A {x} bag! Very nice!",
        example: "red",
      },
      {
        en: "What colour is your pen?",
        fr: "De quelle couleur est ton stylo ?",
        slot: "colour",
        answer: "My pen is {x}.",
        reply: "Oh, your pen is {x}!",
        example: "black",
      },
    ],
  },
  {
    key: "talk-feelings",
    themeKey: "sentiments",
    title: "How do you feel?",
    titleFr: "Comment te sens-tu ?",
    unlockAfter: "en3-1-glad",
    turns: [
      {
        en: "How do you feel today?",
        fr: "Comment te sens-tu aujourd'hui ?",
        slot: "feeling",
        answer: "I'm {x}.",
        reply: "Oh, you're {x} today. Thank you for telling me!",
        example: "happy",
      },
      {
        en: "Are you hungry?",
        fr: "As-tu faim ?",
        slot: "yesno",
        answer: { yes: "Yes, I am.", no: "No, I'm not." },
        reply: { yes: "Me too! Let's eat!", no: "Okay! Me neither." },
        example: "yes",
      },
      {
        en: "Who do you love?",
        fr: "Qui aimes-tu ?",
        slot: "family",
        answer: "I love my {x}.",
        reply: "Oh, you love your {x}! That's so nice!",
        example: "mother",
      },
    ],
  },
  {
    key: "talk-school",
    themeKey: "cadre",
    title: "My school",
    titleFr: "Mon école",
    unlockAfter: "en3-1-in-front-of",
    turns: [
      {
        en: "Where is your school?",
        fr: "Où est ton école ?",
        slot: "place",
        answer: "My school is in {x}.",
        reply: "Oh, your school is in {x}!",
        example: "Dakar",
      },
      {
        en: "Have you got a computer at home?",
        fr: "As-tu un ordinateur à la maison ?",
        slot: "yesno",
        answer: { yes: "Yes, I have.", no: "No, I haven't." },
        reply: { yes: "Great! I've got a tablet.", no: "That's okay! I've got a book." },
        example: "no",
      },
      {
        en: "Where are you now? At home or at school?",
        fr: "Où es-tu maintenant ? À la maison ou à l'école ?",
        slot: "where",
        answer: "I'm at {x}.",
        reply: "Oh, you're at {x}! Me too!",
        example: "home",
      },
    ],
  },
  {
    key: "talk-numbers",
    themeKey: "nombres",
    title: "Count with me",
    titleFr: "Compte avec moi",
    unlockAfter: "en3-1-count-100",
    turns: [
      {
        en: "How many children are there in your class?",
        fr: "Combien d'enfants y a-t-il dans ta classe ?",
        slot: "number",
        min: 2,
        max: 100,
        answer: "There are {x} children in my class.",
        reply: "Oh, {x} children in your class!",
        example: "40",
      },
      {
        en: "What's your favourite number?",
        fr: "Quel est ton nombre préféré ?",
        slot: "number",
        min: 0,
        max: 100,
        answer: "My favourite number is {x}.",
        reply: "{x}! That's a great number!",
        example: "7",
      },
      {
        en: "How many people are there in your family?",
        fr: "Combien de personnes y a-t-il dans ta famille ?",
        slot: "number",
        min: 2,
        max: 40,
        answer: "There are {x} people in my family.",
        reply: "Oh, {x} people in your family!",
        example: "6",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Les vocabulaires fermés : ce que l'enfant peut dire, et ce que Pio peut redire
// ---------------------------------------------------------------------------

/** Les villes que Pio sait redire : celles du Sénégal, puis des voisins et de l'étape. */
export const TALK_PLACES: readonly string[] = [
  "Dakar", "Thiès", "Saint-Louis", "Touba", "Kaolack", "Ziguinchor", "Mbour", "Rufisque", "Louga",
  "Diourbel", "Tambacounda", "Kolda", "Fatick", "Matam", "Kédougou", "Sédhiou", "Kaffrine", "Pikine",
  "Guédiawaye", "Richard-Toll", "Tivaouane", "Joal", "Saly", "Podor", "Bambey", "Mbacké", "Linguère",
  "Banjul", "Accra", "Lagos", "Bamako", "Abidjan", "Conakry", "Nouakchott", "Bissau", "Paris", "London",
];

const VOCAB: Readonly<Partial<Record<TalkSlot, readonly string[]>>> = {
  food: [
    "rice", "millet", "maize", "corn", "bread", "fish", "chicken", "meat", "eggs", "porridge", "couscous",
    "bananas", "mangoes", "oranges", "peanuts", "cookies", "milk", "juice", "water", "tea", "coffee", "salad",
    "pasta", "potatoes", "beans", "cake", "yogurt", "apples", "spaghetti",
  ],
  colour: ["green", "yellow", "red", "black", "white", "blue", "pink", "brown", "orange", "purple", "grey"],
  day: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  feeling: ["happy", "sad", "tired", "fine", "good", "great", "okay", "glad", "angry", "sick", "hungry", "thirsty", "well"],
  weather: ["hot", "cold", "sunny", "windy", "cloudy", "rainy"],
  family: ["mother", "father", "mum", "dad", "brother", "sister", "parents", "family", "friends", "grandmother", "grandfather"],
  where: ["home", "school"],
};

/** Les autres façons de dire une même valeur (la transcription écrit l'une ou l'autre). */
const ALIASES: Readonly<Record<string, string>> = {
  gray: "grey",
  mom: "mum",
  mommy: "mum",
  mummy: "mum",
  daddy: "dad",
  egg: "eggs",
  banana: "bananas",
  mango: "mangoes",
  orange: "oranges",
  cookie: "cookies",
  potato: "potatoes",
  apple: "apples",
  bean: "beans",
  yoghurt: "yogurt",
  ok: "okay",
  rain: "rainy",
  sun: "sunny",
  wind: "windy",
  friend: "friends",
  parent: "parents",
  thies: "Thiès",
  tess: "Thiès",
};

const YES = new Set(["yes", "yeah", "yep", "yup", "sure", "of course"]);
const NO = new Set(["no", "nope", "not", "haven't", "havent"]);

/** Une valeur réduite pour comparer : minuscules, sans accents, sans tirets ni espaces. */
function squash(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function canonicalOf(slot: TalkSlot, candidate: string): string | null {
  const alias = ALIASES[squash(candidate)];
  const pool = slot === "place" ? TALK_PLACES : VOCAB[slot];
  if (!pool) return null;
  const wanted = squash(alias ?? candidate);
  return pool.find((value) => squash(value) === wanted) ?? null;
}

/** La valeur est-elle de celles que la question accepte ? (Garde de la voix du serveur.) */
export function isTalkValue(turn: TalkTurn, value: string): boolean {
  switch (turn.slot) {
    case "name":
      return false; // un prénom n'est jamais dit par la voix
    case "number":
    case "count":
    case "hour": {
      if (!/^\d{1,3}$/.test(value)) return false;
      const n = Number(value);
      return n >= (turn.min ?? 0) && n <= (turn.max ?? 100);
    }
    case "yesno":
      return value === "yes" || value === "no";
    default:
      return canonicalOf(turn.slot, value) === value;
  }
}

/** La valeur telle qu'on la dit et l'écrit dans la phrase. */
function spoken(turn: TalkTurn, value: string): string {
  if (turn.slot === "number" || turn.slot === "count" || turn.slot === "hour") {
    const n = Number(value);
    if (turn.slot === "count" && n === 0) return "no";
    return (numberToWords(n) ?? value).replace(" ", "-");
  }
  return value;
}

function fill(template: Template, turn: TalkTurn, value: string): string | null {
  const text = typeof template === "string" ? template : template[value];
  if (text === undefined) return null;
  const plural = value === "1" ? "" : "s";
  return text.replaceAll("{x}", spoken(turn, value)).replaceAll("{s}", plural);
}

/** La phrase complète, pour une valeur (un prénom compris : elle s'écrit, sans voix). */
export function talkAnswer(turn: TalkTurn, value: string): string | null {
  return fill(turn.answer, turn, value);
}

/** Ce que Pio répond, pour une valeur ACCEPTÉE seulement ; un prénom ne s'insère jamais. */
export function talkReply(turn: TalkTurn, value: string | null): string | null {
  if (turn.slot === "name") return typeof turn.reply === "string" && !turn.reply.includes("{x}") ? turn.reply : null;
  if (value === null || !isTalkValue(turn, value)) return null;
  return fill(turn.reply, turn, value);
}

/** Le modèle « Tu peux dire : … », dit par Pio. */
export function talkModel(turn: TalkTurn): string {
  return talkAnswer(turn, turn.example) ?? "";
}

// ---------------------------------------------------------------------------
// Entendre une réponse
// ---------------------------------------------------------------------------

/** Les mots qui ne sont jamais un prénom (« my name is… », « I am… »). */
const NOT_A_NAME = new Set([
  "my", "name", "names", "is", "i", "am", "im", "it", "its", "the", "a", "hello", "hi", "and", "his", "her",
  "father", "fathers", "mother", "mothers", "dad", "mum", "called", "call", "me", "yes", "no", "um", "uh",
]);

function findNumber(tokens: readonly string[]): number | null {
  // La forme la plus longue d'abord : « twenty one » avant « twenty ».
  for (let i = 0; i < tokens.length; i += 1) {
    for (const size of [3, 2, 1]) {
      const n = wordsToNumber(tokens.slice(i, i + size));
      if (n !== null) return n;
    }
    if (tokens[i] === "a" && tokens[i + 1] === "hundred") return 100;
    if (tokens[i] === "no" || tokens[i] === "zero" || tokens[i] === "none") return 0;
  }
  return null;
}

function findName(transcript: string): string | null {
  const words = transcript
    .normalize("NFC")
    .split(/[\s,.!?]+/)
    .map((w) => w.replace(/[^\p{L}'-]/gu, ""))
    .filter(Boolean);
  // Après « is » ou « am » d'abord (« My name is Awa », « I am Awa »), sinon le dernier mot possible.
  const after = words.findIndex((w, i) => i > 0 && /^(is|am)$/i.test(w));
  const pool = after >= 0 ? words.slice(after + 1) : [...words].reverse();
  const found = pool.find((w) => !NOT_A_NAME.has(w.toLowerCase().replace(/'/g, "")) && w.length >= 2);
  if (!found || found.length > 20) return null;
  return found.charAt(0).toUpperCase() + found.slice(1).toLowerCase();
}

export interface TalkHearing {
  /** La valeur reconnue (un nombre en chiffres, une ville, un aliment…), ou `null`. */
  value: string | null;
  /** La phrase complète avec la valeur de l'enfant : ce que Pio « redit ». */
  sentence: string | null;
  /** L'enfant a déjà dit la phrase complète : on le félicite, sans étiquette de reprise. */
  complete: boolean;
}

/** Ce que la réponse de l'enfant contient, pour une question. Pur : testé tel quel. */
export function hearTalk(turn: TalkTurn, transcript: string): TalkHearing {
  const tokens = normalizeEnglish(transcript);
  let value: string | null = null;
  switch (turn.slot) {
    case "name":
      value = findName(transcript);
      break;
    case "number":
    case "count":
    case "hour": {
      const n = findNumber(tokens);
      if (n !== null && isTalkValue(turn, String(n))) value = String(n);
      break;
    }
    case "yesno":
      if (tokens.some((t) => YES.has(t))) value = "yes";
      else if (tokens.some((t) => NO.has(t))) value = "no";
      break;
    case "place": {
      // Une ville en deux mots (« Saint Louis ») se cherche aussi en paires.
      for (let i = 0; i < tokens.length && !value; i += 1) {
        value = canonicalOf("place", tokens[i] + (tokens[i + 1] ?? "")) ?? canonicalOf("place", tokens[i]);
      }
      break;
    }
    default:
      for (const token of tokens) {
        value = canonicalOf(turn.slot, token);
        if (value) break;
      }
  }
  const sentence = value === null ? null : talkAnswer(turn, value);
  const complete =
    sentence !== null && judgeSpeech({ expected: sentence, transcript, stage: 3 }).verdict === "ok";
  return { value, sentence, complete };
}

// ---------------------------------------------------------------------------
// Le catalogue
// ---------------------------------------------------------------------------

const BY_KEY = new Map(ENGLISH_TALKS.map((talk) => [talk.key, talk]));

export function getTalk(key: string): EnglishTalk | null {
  return BY_KEY.get(key) ?? null;
}

export function talkTurn(talkKey: string, turn: number): TalkTurn | null {
  const talk = getTalk(talkKey);
  if (!talk || !Number.isInteger(turn) || turn < 0) return null;
  return talk.turns[turn] ?? null;
}

/** Les mots qui aident la transcription à entendre une réponse (les villes surtout). */
export function talkKeyterms(turn: TalkTurn): string[] {
  if (turn.slot === "place") return [...TALK_PLACES];
  return [...(VOCAB[turn.slot] ?? [])];
}

/**
 * Ce qu'une référence de son de conversation fait dire : la question, le
 * modèle, ou la réponse de Pio pour une valeur acceptée. `null` : inconnue.
 */
export function talkLine(ref: { talkKey: string; turn: number; part: string; value?: string }): string | null {
  const turn = talkTurn(ref.talkKey, ref.turn);
  if (!turn) return null;
  if (ref.part === "ask") return turn.en;
  if (ref.part === "model") return talkModel(turn);
  if (ref.part === "reply") return talkReply(turn, ref.value ?? null);
  return null;
}

/** La conversation est-elle ouverte ? Comme une histoire : sa leçon finie, ou avant le niveau de départ. */
export function talkOpen(talk: EnglishTalk, completed: ReadonlySet<string>, floor = 0): boolean {
  if (completed.has(talk.unlockAfter)) return true;
  const index = LESSON_ORDER.indexOf(talk.unlockAfter);
  return index >= 0 && index < floor;
}
