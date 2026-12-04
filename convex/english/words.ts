/**
 * LES MOTS DU MODULE « ANGLAIS » — un dictionnaire fermé.
 *
 * Une leçon ne nomme que des mots d'ici (`curriculum.ts`, tenu par
 * `convex/__tests__/englishCurriculum.test.ts`). Chaque mot porte ce qu'il faut
 * pour le MONTRER à un enfant qui ne lit pas encore :
 *   - `pic` : l'identifiant d'une image du catalogue des tuiles
 *     (`lib/item-images.ts`, fichiers `public/objets/`). RÈGLE DU PROJET
 *     (AGENTS.md) : en CI, une chose nommée a son image. Tout mot de l'étape 1
 *     de sorte « thing » en a une ; le test le vérifie ;
 *   - `color` : la couleur à peindre, pour les mots de couleur ;
 *   - `digit` : le nombre en chiffres, pour les nombres ;
 *   - `symbol` : un pictogramme pour ce qui n'est pas une chose (un geste, un
 *     temps qu'il fait, un sentiment).
 *
 * `fr` est ce que lit l'adulte (et l'enfant, au bouton « En français ? »).
 */

import { numberToWords } from "./matching";

export type WordKind = "thing" | "color" | "number" | "letter" | "greeting" | "action" | "feeling" | "time" | "weather" | "word";

export interface EnglishWord {
  key: string;
  en: string;
  fr: string;
  kind: WordKind;
  pic?: string;
  color?: string;
  digit?: number;
  symbol?: string;
}

const w = (key: string, en: string, fr: string, kind: WordKind, extra: Partial<EnglishWord> = {}): EnglishWord => ({
  key,
  en,
  fr,
  kind,
  ...extra,
});

/** Les nombres de 0 à 100 en français, pour l'adulte. */
function numberFr(n: number): string {
  const units = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix",
    "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  const tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];
  if (n < 20) return units[n];
  if (n === 100) return "cent";
  if (n < 70) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? tens[t] : u === 1 ? `${tens[t]} et un` : `${tens[t]}-${units[u]}`;
  }
  if (n < 80) return n === 71 ? "soixante et onze" : `soixante-${units[n - 60]}`;
  if (n === 80) return "quatre-vingts";
  return `quatre-vingt-${units[n - 80]}`;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const ALL: EnglishWord[] = [
  // Le contact social
  w("hello", "hello", "bonjour, salut", "greeting", { symbol: "👋" }),
  w("hi", "hi", "salut", "greeting", { symbol: "🙋" }),
  w("good-morning", "good morning", "bonjour (le matin)", "greeting", { symbol: "🌅" }),
  w("good-afternoon", "good afternoon", "bonjour (l'après-midi)", "greeting", { symbol: "🌞" }),
  w("good-evening", "good evening", "bonsoir", "greeting", { symbol: "🌇" }),
  w("good-night", "good night", "bonne nuit", "greeting", { symbol: "🌙" }),
  w("goodbye", "goodbye", "au revoir", "greeting", { symbol: "🚶" }),
  w("bye", "bye", "salut (au revoir)", "greeting", { symbol: "🏃" }),
  w("see-you", "see you", "à bientôt", "greeting", { symbol: "🙌" }),
  w("fine", "fine", "bien", "feeling", { symbol: "🙂" }),
  w("thank-you", "thank you", "merci", "greeting", { symbol: "🙏" }),
  w("please", "please", "s'il te plaît", "greeting", { symbol: "🤲" }),
  w("sorry", "sorry", "pardon", "greeting", { symbol: "🙇" }),
  w("welcome", "you're welcome", "de rien", "greeting", { symbol: "😊" }),
  w("friend", "friend", "ami, amie", "word", { symbol: "🤝" }),
  w("name", "name", "prénom, nom", "word", { symbol: "🏷️" }),

  // Les consignes
  w("listen", "listen", "écoute", "action", { symbol: "👂" }),
  w("stand-up", "stand up", "lève-toi", "action", { symbol: "🧍" }),
  w("sit-down", "sit down", "assieds-toi", "action", { symbol: "🪑" }),
  w("come-here", "come here", "viens ici", "action", { symbol: "👉" }),
  w("open", "open", "ouvre", "action", { symbol: "📖" }),
  w("close", "close", "ferme", "action", { symbol: "📕" }),
  w("be-quiet", "be quiet", "silence", "action", { symbol: "🤫" }),
  w("repeat", "repeat", "répète", "action", { symbol: "🔁" }),
  w("raise-your-hand", "raise your hand", "lève la main", "action", { symbol: "✋" }),
  w("look", "look", "regarde", "action", { symbol: "👀" }),
  w("clean", "clean", "nettoie", "action", { symbol: "🧽" }),
  w("go", "go", "va", "action", { symbol: "🚶" }),

  // L'école et la classe
  w("school", "school", "l'école", "thing", { pic: "ecole" }),
  w("classroom", "classroom", "la classe", "thing", { pic: "salle-de-classe" }),
  w("door", "door", "la porte", "thing", { pic: "porte" }),
  w("window", "window", "la fenêtre", "thing", { pic: "fenetre" }),
  w("chair", "chair", "la chaise", "thing", { pic: "chaise" }),
  w("table", "table", "la table", "thing", { pic: "table" }),
  w("pen", "pen", "le stylo", "thing", { pic: "stylo" }),
  w("pencil", "pencil", "le crayon", "thing", { pic: "crayon" }),
  w("board", "board", "le tableau", "thing", { pic: "tableau" }),
  w("desk", "desk", "le pupitre", "thing", { pic: "pupitre" }),
  w("book", "book", "le livre", "thing", { pic: "livre" }),
  w("notebook", "notebook", "le cahier", "thing", { pic: "cahier" }),
  w("bag", "bag", "le cartable", "thing", { pic: "cartable" }),
  w("ruler", "ruler", "la règle", "thing", { pic: "regle" }),
  w("bucket", "bucket", "le seau", "thing", { pic: "seau" }),
  w("chalk", "chalk", "la craie", "thing", { symbol: "🖍️" }),
  w("sponge", "sponge", "l'éponge", "thing", { symbol: "🧽" }),
  w("eraser", "eraser", "la gomme", "thing", { symbol: "🧼" }),
  w("pencil-sharpener", "pencil sharpener", "le taille-crayon", "thing", { symbol: "✏️" }),
  w("schoolyard", "schoolyard", "la cour de l'école", "thing", { symbol: "🏫" }),
  w("computer", "computer", "l'ordinateur", "thing", { pic: "ordinateur" }),
  w("smartphone", "smartphone", "le téléphone", "thing", { symbol: "📱" }),
  w("tablet", "tablet", "la tablette", "thing", { symbol: "📲" }),

  // La maison
  w("house", "house", "la maison", "thing", { pic: "maison" }),
  w("bedroom", "bedroom", "la chambre", "thing", { pic: "chambre" }),
  w("kitchen", "kitchen", "la cuisine", "thing", { pic: "cuisine" }),
  w("toilets", "toilets", "les toilettes", "thing", { pic: "toilettes" }),
  w("living-room", "living room", "le salon", "thing", { pic: "salon" }),
  w("bathroom", "bathroom", "la salle de bain", "thing", { symbol: "🛁" }),
  w("home", "home", "la maison (chez soi)", "word", { symbol: "🏠" }),
  w("in", "in", "dans", "word", { symbol: "📥" }),
  w("on", "on", "sur", "word", { symbol: "⬆️" }),
  w("under", "under", "sous", "word", { symbol: "⬇️" }),
  w("behind", "behind", "derrière", "word", { symbol: "🔙" }),
  w("next-to", "next to", "à côté de", "word", { symbol: "↔️" }),
  w("between", "between", "entre", "word", { symbol: "⏸️" }),
  w("in-front-of", "in front of", "devant", "word", { symbol: "⏩" }),

  // Le corps
  w("head", "head", "la tête", "thing", { pic: "tete" }),
  w("arms", "arms", "les bras", "thing", { pic: "bras" }),
  w("legs", "legs", "les jambes", "thing", { pic: "jambes" }),
  w("eyes", "eyes", "les yeux", "thing", { pic: "yeux" }),
  w("ears", "ears", "les oreilles", "thing", { pic: "oreille" }),
  w("nose", "nose", "le nez", "thing", { pic: "nez" }),
  w("hands", "hands", "les mains", "thing", { pic: "mains" }),
  w("fingers", "fingers", "les doigts", "thing", { pic: "doigts" }),
  w("mouth", "mouth", "la bouche", "thing", { pic: "bouche" }),
  w("feet", "feet", "les pieds", "thing", { pic: "pieds" }),

  // La famille
  w("mother", "mother", "la mère", "thing", { pic: "mere" }),
  w("father", "father", "le père", "thing", { pic: "pere" }),
  w("sister", "sister", "la sœur", "thing", { pic: "soeur" }),
  w("brother", "brother", "le frère", "thing", { pic: "frere" }),
  w("mum", "mum", "maman", "thing", { pic: "mere" }),
  w("dad", "dad", "papa", "thing", { pic: "pere" }),
  w("boy", "boy", "le garçon", "thing", { symbol: "👦🏾" }),
  w("girl", "girl", "la fille", "thing", { symbol: "👧🏾" }),
  w("man", "man", "l'homme", "thing", { symbol: "👨🏾" }),
  w("woman", "woman", "la femme", "thing", { symbol: "👩🏾" }),
  w("cousin", "cousin", "le cousin, la cousine", "thing", { symbol: "🧒🏾" }),
  w("aunt", "aunt", "la tante", "thing", { symbol: "👩🏾" }),
  w("uncle", "uncle", "l'oncle", "thing", { symbol: "👨🏾" }),
  w("parents", "parents", "les parents", "thing", { symbol: "👪" }),
  w("son", "son", "le fils", "thing", { symbol: "👦🏾" }),
  w("daughter", "daughter", "la fille (l'enfant)", "thing", { symbol: "👧🏾" }),

  // Le temps
  w("monday", "Monday", "lundi", "time", { symbol: "1️⃣" }),
  w("tuesday", "Tuesday", "mardi", "time", { symbol: "2️⃣" }),
  w("wednesday", "Wednesday", "mercredi", "time", { symbol: "3️⃣" }),
  w("thursday", "Thursday", "jeudi", "time", { symbol: "4️⃣" }),
  w("friday", "Friday", "vendredi", "time", { symbol: "5️⃣" }),
  w("saturday", "Saturday", "samedi", "time", { symbol: "6️⃣" }),
  w("sunday", "Sunday", "dimanche", "time", { symbol: "7️⃣" }),
  w("morning", "morning", "le matin", "thing", { pic: "matin" }),
  w("afternoon", "afternoon", "l'après-midi", "thing", { pic: "apres-midi" }),
  w("evening", "evening", "le soir", "thing", { pic: "soir" }),
  w("night", "night", "la nuit", "thing", { pic: "nuit" }),
  w("midday", "midday", "midi", "thing", { pic: "midi" }),
  w("today", "today", "aujourd'hui", "time", { symbol: "📍" }),
  w("yesterday", "yesterday", "hier", "time", { symbol: "⏪" }),
  w("tomorrow", "tomorrow", "demain", "time", { symbol: "⏩" }),
  w("weekend", "weekend", "le week-end", "time", { symbol: "🎉" }),
  w("oclock", "o'clock", "heure(s) pile", "time", { symbol: "🕛" }),
  w("hot", "hot", "chaud", "weather", { symbol: "🥵" }),
  w("cold", "cold", "froid", "weather", { symbol: "🥶" }),
  w("sunny", "sunny", "ensoleillé", "weather", { symbol: "☀️" }),
  w("windy", "windy", "venteux", "weather", { symbol: "🌬️" }),
  w("cloudy", "cloudy", "nuageux", "weather", { symbol: "☁️" }),
  w("rainy", "rainy", "pluvieux", "weather", { symbol: "🌧️" }),

  // Les couleurs
  w("black", "black", "noir", "color", { color: "#1f2937" }),
  w("white", "white", "blanc", "color", { color: "#ffffff" }),
  w("green", "green", "vert", "color", { color: "#16a34a" }),
  w("yellow", "yellow", "jaune", "color", { color: "#facc15" }),
  w("red", "red", "rouge", "color", { color: "#dc2626" }),
  w("blue", "blue", "bleu", "color", { color: "#2563eb" }),
  w("pink", "pink", "rose", "color", { color: "#f472b6" }),
  w("brown", "brown", "marron", "color", { color: "#92400e" }),
  w("orange-colour", "orange", "orange (la couleur)", "color", { color: "#f97316" }),
  w("purple", "purple", "violet", "color", { color: "#7c3aed" }),
  w("grey", "grey", "gris", "color", { color: "#9ca3af" }),

  // Les sentiments
  w("happy", "happy", "content", "feeling", { symbol: "😀" }),
  w("sad", "sad", "triste", "feeling", { symbol: "😢" }),
  w("angry", "angry", "en colère", "feeling", { symbol: "😠" }),
  w("glad", "glad", "ravi", "feeling", { symbol: "😊" }),
  w("tired", "tired", "fatigué", "feeling", { symbol: "🥱" }),
  w("sick", "sick", "malade", "feeling", { symbol: "🤒" }),
  w("hungry", "hungry", "affamé (j'ai faim)", "feeling", { symbol: "🍽️" }),
  w("thirsty", "thirsty", "assoiffé (j'ai soif)", "feeling", { symbol: "🥤" }),
  w("love", "love", "aimer (d'amour)", "feeling", { symbol: "❤️" }),
  w("kind", "kind", "gentil", "feeling", { symbol: "🤗" }),
  w("nice", "nice", "sympa", "feeling", { symbol: "😊" }),
  w("smart", "smart", "malin, intelligent", "feeling", { symbol: "🧠" }),
  w("beautiful", "beautiful", "beau, belle", "feeling", { symbol: "🌸" }),
  w("handsome", "handsome", "beau", "feeling", { symbol: "😎" }),
  w("pretty", "pretty", "jolie", "feeling", { symbol: "🌺" }),
  w("intelligent", "intelligent", "intelligent", "feeling", { symbol: "💡" }),

  // La nourriture
  w("breakfast", "breakfast", "le petit-déjeuner", "thing", { pic: "petit-dejeuner" }),
  w("lunch", "lunch", "le déjeuner", "thing", { pic: "dejeuner" }),
  w("dinner", "dinner", "le dîner", "thing", { pic: "diner" }),
  w("rice", "rice", "le riz", "thing", { pic: "riz" }),
  w("corn", "corn", "le maïs", "thing", { pic: "mais" }),
  w("maize", "maize", "le maïs", "thing", { pic: "mais" }),
  w("couscous", "couscous", "le couscous", "thing", { pic: "couscous" }),
  w("millet", "millet", "le mil", "thing", { pic: "mil" }),
  w("fish", "fish", "le poisson", "thing", { pic: "poisson" }),
  w("meat", "meat", "la viande", "thing", { pic: "viande" }),
  w("chicken", "chicken", "le poulet", "thing", { pic: "poule" }),
  w("eggs", "eggs", "les œufs", "thing", { pic: "oeuf" }),
  w("bread", "bread", "le pain", "thing", { symbol: "🍞" }),
  w("peanuts", "peanuts", "les arachides", "thing", { pic: "arachide" }),
  w("porridge", "porridge", "la bouillie", "thing", { symbol: "🥣" }),
  w("cookies", "cookies", "les biscuits", "thing", { symbol: "🍪" }),
  w("water", "water", "l'eau", "thing", { pic: "eau" }),
  w("milk", "milk", "le lait", "thing", { pic: "lait" }),
  w("juice", "juice", "le jus", "thing", { pic: "jus" }),
  w("coffee", "coffee", "le café", "thing", { pic: "cafe" }),
  w("tea", "tea", "le thé", "thing", { symbol: "🍵" }),
  w("bananas", "bananas", "les bananes", "thing", { pic: "banane" }),
  w("oranges", "oranges", "les oranges", "thing", { pic: "orange" }),
  w("mangoes", "mangoes", "les mangues", "thing", { pic: "mangue" }),
  w("lemons", "lemons", "les citrons", "thing", { pic: "citron" }),
  w("food", "food", "la nourriture", "word", { symbol: "🍲" }),
  w("drink", "drink", "la boisson", "word", { symbol: "🥤" }),
  w("smoothie", "smoothie", "le jus mixé", "thing", { pic: "jus" }),

  // Les nombres de 0 à 20, puis les dizaines
  ...Array.from({ length: 101 }, (_, n) => {
    const spoken = numberToWords(n) ?? String(n);
    const en = n > 20 && n < 100 ? spoken.replace(" ", "-") : spoken;
    return w(spoken.replace(/ /g, "-"), en, numberFr(n), "number", { digit: n });
  }),

  // Les lettres
  ...LETTERS.map((letter) => w(`letter-${letter}`, letter, `la lettre ${letter}`, "letter")),
  w("letters", "letters", "les lettres", "word", { symbol: "🔤" }),
  w("alphabet", "alphabet", "l'alphabet", "word", { symbol: "🔠" }),
  w("vowels", "vowels", "les voyelles", "word", { symbol: "🅰️" }),
  w("consonants", "consonants", "les consonnes", "word", { symbol: "🅱️" }),
];

const BY_KEY: ReadonlyMap<string, EnglishWord> = new Map(ALL.map((word) => [word.key, word]));

export const ENGLISH_WORDS: readonly EnglishWord[] = ALL;

export function getWord(key: string): EnglishWord | null {
  return BY_KEY.get(key) ?? null;
}

/** La clé d'un nombre : « 23 » → « twenty-three » n'existe pas, on garde les nombres du dictionnaire. */
export function numberKey(n: number): string | null {
  const found = ALL.find((word) => word.kind === "number" && word.digit === n);
  return found ? found.key : null;
}
