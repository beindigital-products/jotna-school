/**
 * LES HISTOIRES DE PIO — la bibliothèque du module « Anglais » (CI-CP).
 *
 * Une histoire par thème de la première étape, lue par Lamin et Pio
 * (docs/module-anglais.md, section 13, point 3 : la meilleure source de temps
 * d'écoute en plus). Chaque page a une phrase courte, sa traduction, et les
 * images des choses qu'elle nomme, prises dans le dictionnaire (`words.ts`) :
 * l'image porte le sens, l'enfant de CI ne lit pas. Une question à la fin, avec
 * trois images comme réponses.
 *
 * LES RÈGLES, tenues par `lib/english/__tests__/stories.test.ts` :
 *   - une histoire n'emploie que des structures déjà vues dans le thème, et
 *     au plus une poignée de mots nouveaux, tous montrés en image ;
 *   - toute chose nommée à une réponse a son image (règle du CI) ;
 *   - une histoire s'ouvre quand la première leçon de son thème est finie.
 *
 * Un catalogue FERMÉ, comme `coach.ts` : `voice.speak` ne lit que ce qui est
 * ici. Aucune image d'histoire n'est neuve : le décor du pays, Pio, Lamin, et
 * les images du dictionnaire.
 */

/** Qui dit la page : Pio, ou l'ami du pays (`speakers.ts` lui donne sa voix). */
export type StorySpeaker = "P" | "F";

export interface StoryPage {
  speaker: StorySpeaker;
  en: string;
  fr: string;
  /** Les mots du dictionnaire montrés en image sur la page (ce que la phrase nomme). */
  pictures: readonly string[];
}

export interface EnglishStory {
  key: string;
  /** Le thème du programme (`curriculum.ts`) : la couleur et le « I can » du passeport. */
  themeKey: string;
  title: string;
  titleFr: string;
  /** La leçon dont la fin ouvre l'histoire. */
  unlockAfter: string;
  pages: readonly StoryPage[];
  question: {
    en: string;
    fr: string;
    /** La bonne réponse, puis deux autres : trois mots du dictionnaire, chacun avec son image. */
    answer: string;
    others: readonly [string, string];
  };
}

export const ENGLISH_STORIES: readonly EnglishStory[] = [
  {
    key: "story-hello-lamin",
    themeKey: "contact",
    title: "Hello, Lamin!",
    titleFr: "Bonjour, Lamin !",
    unlockAfter: "en1-1-hello",
    pages: [
      { speaker: "P", en: "Good morning, Lamin!", fr: "Bonjour, Lamin !", pictures: ["morning"] },
      { speaker: "F", en: "Good morning, Pio! How are you?", fr: "Bonjour, Pio ! Comment vas-tu ?", pictures: [] },
      { speaker: "P", en: "I'm fine, thank you!", fr: "Je vais bien, merci !", pictures: [] },
      { speaker: "F", en: "Goodbye, Pio! See you!", fr: "Au revoir, Pio ! À bientôt !", pictures: [] },
    ],
    question: {
      en: "When do they say hello?",
      fr: "Quand se disent-ils bonjour ?",
      answer: "morning",
      others: ["afternoon", "night"],
    },
  },
  {
    key: "story-listen-class",
    themeKey: "consignes",
    title: "Listen, class!",
    titleFr: "Écoutez, les enfants !",
    unlockAfter: "en1-1-listen",
    pages: [
      { speaker: "F", en: "Listen! The teacher says: stand up!", fr: "Écoute ! Le maître dit : levez-vous !", pictures: [] },
      { speaker: "F", en: "Sit down, please!", fr: "Asseyez-vous, s'il vous plaît !", pictures: [] },
      { speaker: "P", en: "Lamin, open the door!", fr: "Lamin, ouvre la porte !", pictures: ["door"] },
      { speaker: "F", en: "Close the window! Be quiet!", fr: "Ferme la fenêtre ! Silence !", pictures: ["window"] },
    ],
    question: {
      en: "What does Lamin open?",
      fr: "Qu'est-ce que Lamin ouvre ?",
      answer: "door",
      others: ["window", "table"],
    },
  },
  {
    key: "story-where-pen",
    themeKey: "ecole",
    title: "Where is my pen?",
    titleFr: "Où est mon stylo ?",
    unlockAfter: "en1-1-classroom",
    pages: [
      { speaker: "F", en: "This is my classroom. Look, a door and a window!", fr: "Voici ma classe. Regarde, une porte et une fenêtre !", pictures: ["door", "window"] },
      { speaker: "P", en: "This is my chair and my table.", fr: "Voici ma chaise et ma table.", pictures: ["chair", "table"] },
      { speaker: "F", en: "Oh no! Where is my pen?", fr: "Oh non ! Où est mon stylo ?", pictures: ["pen"] },
      { speaker: "P", en: "Here is your pen, Lamin!", fr: "Voici ton stylo, Lamin !", pictures: ["pen"] },
      { speaker: "F", en: "Thank you, Pio!", fr: "Merci, Pio !", pictures: [] },
    ],
    question: {
      en: "What does Lamin look for?",
      fr: "Que cherche Lamin ?",
      answer: "pen",
      others: ["chair", "door"],
    },
  },
  {
    key: "story-lamin-house",
    themeKey: "maison",
    title: "Lamin's house",
    titleFr: "La maison de Lamin",
    unlockAfter: "en1-1-house",
    pages: [
      { speaker: "F", en: "Hello, Pio! This is my house.", fr: "Bonjour, Pio ! Voici ma maison.", pictures: ["house"] },
      { speaker: "F", en: "This is the kitchen.", fr: "Voici la cuisine.", pictures: ["kitchen"] },
      { speaker: "F", en: "This is my bedroom.", fr: "Voici ma chambre.", pictures: ["bedroom"] },
      { speaker: "P", en: "Wow! Thank you, Lamin!", fr: "Waouh ! Merci, Lamin !", pictures: [] },
    ],
    question: {
      en: "Where does Lamin sleep?",
      fr: "Où dort Lamin ?",
      answer: "bedroom",
      others: ["kitchen", "toilets"],
    },
  },
  {
    key: "story-touch-head",
    themeKey: "corps",
    title: "Touch your head!",
    titleFr: "Touche ta tête !",
    unlockAfter: "en1-1-body",
    pages: [
      { speaker: "F", en: "Let's play, Pio! Touch your head!", fr: "On joue, Pio ! Touche ta tête !", pictures: ["head"] },
      { speaker: "F", en: "Touch your nose!", fr: "Touche ton nez !", pictures: ["nose"] },
      { speaker: "F", en: "Touch your ears!", fr: "Touche tes oreilles !", pictures: ["ears"] },
      { speaker: "P", en: "Ha ha! Hands up!", fr: "Ha ha ! Les mains en l'air !", pictures: ["hands"] },
    ],
    question: {
      en: "What do they touch first?",
      fr: "Qu'est-ce qu'ils touchent en premier ?",
      answer: "head",
      others: ["nose", "legs"],
    },
  },
  {
    key: "story-lamin-family",
    themeKey: "famille",
    title: "Lamin's family",
    titleFr: "La famille de Lamin",
    unlockAfter: "en1-1-how-old",
    pages: [
      { speaker: "F", en: "Pio, this is my mother.", fr: "Pio, voici ma mère.", pictures: ["mother"] },
      { speaker: "F", en: "This is my father.", fr: "Voici mon père.", pictures: ["father"] },
      { speaker: "F", en: "This is my sister and this is my brother.", fr: "Voici ma sœur et voici mon frère.", pictures: ["sister", "brother"] },
      { speaker: "P", en: "Hello, everybody!", fr: "Bonjour, tout le monde !", pictures: [] },
    ],
    question: {
      en: "Who is first?",
      fr: "Qui Lamin présente-t-il en premier ?",
      answer: "mother",
      others: ["father", "brother"],
    },
  },
  {
    key: "story-hot-day",
    themeKey: "temps",
    title: "A hot day",
    titleFr: "Une journée chaude",
    unlockAfter: "en1-1-days",
    pages: [
      { speaker: "F", en: "Good morning! Today is Monday.", fr: "Bonjour ! Aujourd'hui, c'est lundi.", pictures: ["morning", "monday"] },
      { speaker: "F", en: "It's hot! It's sunny.", fr: "Il fait chaud ! Il fait soleil.", pictures: ["hot", "sunny"] },
      { speaker: "P", en: "In the afternoon, it's windy.", fr: "L'après-midi, il y a du vent.", pictures: ["afternoon", "windy"] },
      { speaker: "F", en: "At night, it's cold.", fr: "La nuit, il fait froid.", pictures: ["night", "cold"] },
    ],
    question: {
      en: "When is it cold?",
      fr: "Quand fait-il froid ?",
      answer: "night",
      others: ["morning", "afternoon"],
    },
  },
  {
    key: "story-boat-race",
    themeKey: "couleurs",
    title: "The boat race",
    titleFr: "La course de pirogues",
    unlockAfter: "en1-1-colours",
    pages: [
      { speaker: "F", en: "Look, Pio! A red boat and a blue boat!", fr: "Regarde, Pio ! Une pirogue rouge et une pirogue bleue !", pictures: ["red", "blue"] },
      { speaker: "F", en: "My boat is green!", fr: "Ma pirogue est verte !", pictures: ["green"] },
      { speaker: "P", en: "Go, green boat, go!", fr: "Vas-y, pirogue verte, vas-y !", pictures: ["green"] },
      { speaker: "F", en: "Hooray! I'm happy!", fr: "Hourra ! Je suis content !", pictures: [] },
    ],
    question: {
      en: "What colour is Lamin's boat?",
      fr: "De quelle couleur est la pirogue de Lamin ?",
      answer: "green",
      others: ["red", "blue"],
    },
  },
  {
    key: "story-hungry-lamin",
    themeKey: "sentiments",
    title: "I'm hungry!",
    titleFr: "J'ai faim !",
    unlockAfter: "en1-1-happy",
    pages: [
      { speaker: "F", en: "Mum, I'm hungry!", fr: "Maman, j'ai faim !", pictures: ["mum", "hungry"] },
      { speaker: "F", en: "And I'm thirsty!", fr: "Et j'ai soif !", pictures: ["thirsty"] },
      { speaker: "F", en: "Thank you, Mum! I love my mum!", fr: "Merci, maman ! J'aime ma maman !", pictures: ["mum"] },
      { speaker: "P", en: "Now Lamin is happy!", fr: "Maintenant, Lamin est content !", pictures: ["happy"] },
    ],
    question: {
      en: "Who helps Lamin?",
      fr: "Qui aide Lamin ?",
      answer: "mum",
      others: ["dad", "brother"],
    },
  },
  {
    key: "story-breakfast",
    themeKey: "nourriture",
    title: "Breakfast time",
    titleFr: "L'heure du petit déjeuner",
    unlockAfter: "en1-1-meals",
    pages: [
      { speaker: "F", en: "Good morning, Pio! It's breakfast time.", fr: "Bonjour, Pio ! C'est l'heure du petit déjeuner.", pictures: ["breakfast"] },
      { speaker: "F", en: "I like bananas!", fr: "J'aime les bananes !", pictures: ["bananas"] },
      { speaker: "P", en: "I like mangoes!", fr: "J'aime les mangues !", pictures: ["mangoes"] },
      { speaker: "F", en: "And milk! Yum!", fr: "Et du lait ! Miam !", pictures: ["milk"] },
    ],
    question: {
      en: "What does Pio like?",
      fr: "Qu'est-ce que Pio aime ?",
      answer: "mangoes",
      others: ["bananas", "oranges"],
    },
  },
];

const BY_KEY = new Map(ENGLISH_STORIES.map((story) => [story.key, story]));

export function getStory(key: string): EnglishStory | null {
  return BY_KEY.get(key) ?? null;
}

/**
 * Ce qu'une référence de son d'histoire fait dire : une page, ou la question
 * (l'indice qui suit la dernière page). `null` : inconnue.
 */
export function storyLine(storyKey: string, index: number): { text: string; speaker: StorySpeaker } | null {
  const story = getStory(storyKey);
  if (!story || !Number.isInteger(index) || index < 0) return null;
  if (index < story.pages.length) return { text: story.pages[index].en, speaker: story.pages[index].speaker };
  if (index === story.pages.length) return { text: story.question.en, speaker: "P" };
  return null;
}

/** L'histoire est-elle ouverte ? Sa leçon est finie (ou un adulte parcourt). */
export function storyOpen(story: EnglishStory, completed: ReadonlySet<string>): boolean {
  return completed.has(story.unlockAfter);
}
