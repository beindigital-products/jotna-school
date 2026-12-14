/**
 * LES HISTOIRES DE PIO — la bibliothèque du module « Anglais ».
 *
 * Une histoire par thème et par étape, lue par l'ami du pays (Lamin en Gambie
 * au CI-CP, Ama au Ghana au CE, Tunde au Nigeria au CM) et par Pio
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
 *   - une histoire s'ouvre quand la première leçon de son thème est finie ;
 *   - plus l'étape monte, plus la page est longue : l'enfant de CM lit et
 *     entend des phrases de deux propositions, celui de CI une seule.
 *
 * Un catalogue FERMÉ, comme `coach.ts` : `voice.speak` ne lit que ce qui est
 * ici. Aucune image d'histoire n'est neuve : le décor du pays, Pio, Lamin, et
 * les images du dictionnaire.
 */

import type { Stage } from "./levels";
import { LESSON_ORDER } from "./curriculum";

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
  /** L'étape : l'ami qui lit, son pays, son décor (et sa voix). */
  stage: Stage;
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
    key: "story-abc-lamin",
    themeKey: "alphabet",
    title: "A, B, C with Lamin",
    titleFr: "A, B, C avec Lamin",
    unlockAfter: "en1-1-abc-a-m",
    pages: [
      { speaker: "F", en: "Pio, let's sing! A, B, C!", fr: "Pio, chantons ! A, B, C !", pictures: [] },
      { speaker: "P", en: "D, E, F, G!", fr: "D, E, F, G !", pictures: [] },
      { speaker: "F", en: "B! B, B, book!", fr: "B ! B, B, book (livre) !", pictures: ["book"] },
      { speaker: "P", en: "C! C, C, chair!", fr: "C ! C, C, chair (chaise) !", pictures: ["chair"] },
    ],
    question: {
      en: "What starts with B?",
      fr: "Qu'est-ce qui commence par B ?",
      answer: "book",
      others: ["chair", "door"],
    },
  },
  {
    stage: 1,
    key: "story-count-mangoes",
    themeKey: "nombres",
    title: "One, two, three mangoes!",
    titleFr: "Une, deux, trois mangues !",
    unlockAfter: "en1-1-count-10",
    pages: [
      { speaker: "F", en: "Look, Pio! Mangoes!", fr: "Regarde, Pio ! Des mangues !", pictures: ["mangoes"] },
      { speaker: "P", en: "One, two, three mangoes!", fr: "Une, deux, trois mangues !", pictures: ["mangoes"] },
      { speaker: "F", en: "Four, five bananas!", fr: "Quatre, cinq bananes !", pictures: ["bananas"] },
      { speaker: "P", en: "Six, seven, eight, nine, ten! Yum!", fr: "Six, sept, huit, neuf, dix ! Miam !", pictures: [] },
    ],
    question: {
      en: "What does Pio count first?",
      fr: "Qu'est-ce que Pio compte en premier ?",
      answer: "mangoes",
      others: ["bananas", "oranges"],
    },
  },
  {
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
    stage: 1,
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
  // ------------------------------------------------------------------
  // ÉTAPE 2 : CE1-CE2, au Ghana avec Ama. L'écrit arrive : des phrases
  // un peu plus longues, deux idées par page au plus.
  // ------------------------------------------------------------------
  {
    stage: 2,
    key: "story-ama-meets-kofi",
    themeKey: "contact",
    title: "Ama meets Kofi",
    titleFr: "Ama rencontre Kofi",
    unlockAfter: "en2-1-greetings",
    pages: [
      { speaker: "F", en: "Good afternoon! My name is Ama. I live in Accra.", fr: "Bonjour ! Je m'appelle Ama. J'habite à Accra.", pictures: ["good-afternoon"] },
      { speaker: "P", en: "Good afternoon, Ama! I'm Pio. This is my friend Kofi.", fr: "Bonjour, Ama ! Je suis Pio. Voici mon ami Kofi.", pictures: ["friend"] },
      { speaker: "F", en: "Nice to meet you, Kofi! Where do you live?", fr: "Enchantée, Kofi ! Où habites-tu ?", pictures: [] },
      { speaker: "P", en: "Kofi lives in a big house next to the school.", fr: "Kofi habite dans une grande maison à côté de l'école.", pictures: ["house", "school"] },
      { speaker: "F", en: "Good evening, Kofi! Goodbye, Pio! See you!", fr: "Bonsoir, Kofi ! Au revoir, Pio ! À bientôt !", pictures: ["good-evening"] },
    ],
    question: { en: "Where does Kofi live?", fr: "Où habite Kofi ?", answer: "house", others: ["school", "kitchen"] },
  },
  {
    stage: 2,
    key: "story-ama-thank-you",
    themeKey: "courtoisie",
    title: "Thank you, Pio!",
    titleFr: "Merci, Pio !",
    unlockAfter: "en2-1-thank-you",
    pages: [
      { speaker: "F", en: "Pio, please give me the pen.", fr: "Pio, donne-moi le stylo, s'il te plaît.", pictures: ["please", "pen"] },
      { speaker: "P", en: "Here is the pen, Ama.", fr: "Voici le stylo, Ama.", pictures: ["pen"] },
      { speaker: "F", en: "Thank you, Pio!", fr: "Merci, Pio !", pictures: ["thank-you"] },
      { speaker: "P", en: "You're welcome! Oh no, sorry! I drop your book!", fr: "De rien ! Oh non, pardon ! Je fais tomber ton livre !", pictures: ["welcome", "book"] },
      { speaker: "F", en: "No problem, Pio! Here is my book.", fr: "Pas de problème, Pio ! Voici mon livre.", pictures: ["book"] },
    ],
    question: { en: "What does Ama ask for?", fr: "Que demande Ama ?", answer: "pen", others: ["book", "bag"] },
  },
  {
    stage: 2,
    key: "story-ama-spells",
    themeKey: "alphabet",
    title: "How do you spell it?",
    titleFr: "Comment ça s'écrit ?",
    unlockAfter: "en2-1-letters",
    pages: [
      { speaker: "P", en: "Ama, how do you spell your name?", fr: "Ama, comment s'écrit ton prénom ?", pictures: [] },
      { speaker: "F", en: "A, M, A. Ama! How do you spell rice?", fr: "A, M, A. Ama ! Comment s'écrit « rice » ?", pictures: ["rice"] },
      { speaker: "P", en: "R, I, C, E. Rice!", fr: "R, I, C, E. Rice !", pictures: ["rice"] },
      { speaker: "F", en: "And milk? M, I, L, K. Milk!", fr: "Et « milk » ? M, I, L, K. Milk !", pictures: ["milk"] },
      { speaker: "P", en: "Great! I like rice and milk.", fr: "Super ! J'aime le riz et le lait.", pictures: ["rice", "milk"] },
    ],
    question: { en: "What does Ama spell?", fr: "Quel mot Ama épelle-t-elle ?", answer: "milk", others: ["rice", "water"] },
  },
  {
    stage: 2,
    key: "story-ama-teacher",
    themeKey: "consignes",
    title: "Ama is the teacher",
    titleFr: "Ama fait la maîtresse",
    unlockAfter: "en2-1-instructions",
    pages: [
      { speaker: "F", en: "Good morning, class! Open your book, please.", fr: "Bonjour, la classe ! Ouvrez votre livre, s'il vous plaît.", pictures: ["book"] },
      { speaker: "F", en: "Listen and repeat: window!", fr: "Écoutez et répétez : fenêtre !", pictures: ["window"] },
      { speaker: "P", en: "Window!", fr: "Fenêtre !", pictures: ["window"] },
      { speaker: "F", en: "Be quiet, please. Raise your hand!", fr: "Silence, s'il vous plaît. Levez la main !", pictures: [] },
      { speaker: "P", en: "It's cold! Can I close the door?", fr: "Il fait froid ! Je peux fermer la porte ?", pictures: ["door"] },
      { speaker: "F", en: "Yes, close the door. Thank you, Pio!", fr: "Oui, ferme la porte. Merci, Pio !", pictures: ["door"] },
    ],
    question: { en: "What does Pio close?", fr: "Que ferme Pio ?", answer: "door", others: ["window", "book"] },
  },
  {
    stage: 2,
    key: "story-ama-lost-bag",
    themeKey: "cadre",
    title: "Where is my bag?",
    titleFr: "Où est mon sac ?",
    unlockAfter: "en2-1-school-things",
    pages: [
      { speaker: "F", en: "Oh no! Where is my bag?", fr: "Oh non ! Où est mon sac ?", pictures: ["bag"] },
      { speaker: "P", en: "Is it behind the desk?", fr: "Est-il derrière le bureau ?", pictures: ["desk"] },
      { speaker: "F", en: "No. My book and my notebook are here.", fr: "Non. Mon livre et mon cahier sont là.", pictures: ["book", "notebook"] },
      { speaker: "P", en: "Look! Your bag is next to the bucket!", fr: "Regarde ! Ton sac est à côté du seau !", pictures: ["bag", "bucket"] },
      { speaker: "F", en: "Yes! Thank you, Pio!", fr: "Oui ! Merci, Pio !", pictures: [] },
    ],
    question: { en: "What is next to the bag?", fr: "Qu'y a-t-il à côté du sac ?", answer: "bucket", others: ["desk", "board"] },
  },
  {
    stage: 2,
    key: "story-ama-counts",
    themeKey: "nombres",
    title: "Ama counts the fruit",
    titleFr: "Ama compte les fruits",
    unlockAfter: "en2-1-how-many",
    pages: [
      { speaker: "F", en: "Look, Pio! How many mangoes are there?", fr: "Regarde, Pio ! Combien y a-t-il de mangues ?", pictures: ["mangoes"] },
      { speaker: "P", en: "There are twenty-one mangoes!", fr: "Il y a vingt et une mangues !", pictures: ["mangoes"] },
      { speaker: "F", en: "And how many bananas are there?", fr: "Et combien y a-t-il de bananes ?", pictures: ["bananas"] },
      { speaker: "P", en: "There are twenty-five bananas!", fr: "Il y a vingt-cinq bananes !", pictures: ["bananas"] },
      { speaker: "F", en: "Great! Let's go to the market, Pio!", fr: "Super ! Allons au marché, Pio !", pictures: [] },
    ],
    question: { en: "What does Ama count first?", fr: "Qu'est-ce qu'Ama compte en premier ?", answer: "mangoes", others: ["bananas", "oranges"] },
  },
  {
    stage: 2,
    key: "story-ama-family",
    themeKey: "famille",
    title: "Ama's family",
    titleFr: "La famille d'Ama",
    unlockAfter: "en2-1-boy-girl",
    pages: [
      { speaker: "F", en: "This is my family. I'm a girl. I'm eight.", fr: "Voici ma famille. Je suis une fille. J'ai huit ans.", pictures: [] },
      { speaker: "F", en: "This is my father. He is a teacher.", fr: "Voici mon père. Il est enseignant.", pictures: ["father"] },
      { speaker: "F", en: "This is my mother. She is kind.", fr: "Voici ma mère. Elle est gentille.", pictures: ["mother"] },
      { speaker: "P", en: "And who is this boy?", fr: "Et qui est ce garçon ?", pictures: ["boy"] },
      { speaker: "F", en: "He is my brother, Kwame. I have one brother.", fr: "C'est mon frère, Kwame. J'ai un frère.", pictures: ["brother"] },
    ],
    question: { en: "Who is Kwame?", fr: "Qui est Kwame ?", answer: "brother", others: ["sister", "father"] },
  },
  {
    stage: 2,
    key: "story-ama-week",
    themeKey: "temps",
    title: "Ama's week",
    titleFr: "La semaine d'Ama",
    unlockAfter: "en2-1-week",
    pages: [
      { speaker: "F", en: "Today is Monday. I go to school in the morning.", fr: "Aujourd'hui, c'est lundi. Je vais à l'école le matin.", pictures: ["monday", "morning"] },
      { speaker: "P", en: "And on Saturday?", fr: "Et le samedi ?", pictures: ["saturday"] },
      { speaker: "F", en: "On Saturday, I help my mother in the kitchen.", fr: "Le samedi, j'aide ma mère à la cuisine.", pictures: ["mother", "kitchen"] },
      { speaker: "P", en: "And on Sunday?", fr: "Et le dimanche ?", pictures: ["sunday"] },
      { speaker: "F", en: "Sunday is the weekend! I play in the afternoon.", fr: "Dimanche, c'est le week-end ! Je joue l'après-midi.", pictures: ["afternoon"] },
    ],
    question: { en: "When does Ama go to school?", fr: "Quand Ama va-t-elle à l'école ?", answer: "morning", others: ["afternoon", "night"] },
  },
  {
    stage: 2,
    key: "story-ama-sick",
    themeKey: "sentiments",
    title: "Ama is sick",
    titleFr: "Ama est malade",
    unlockAfter: "en2-1-how-do-you-feel",
    pages: [
      { speaker: "P", en: "Good morning, Ama! How do you feel?", fr: "Bonjour, Ama ! Comment te sens-tu ?", pictures: [] },
      { speaker: "F", en: "I'm not very well. I'm sick and tired.", fr: "Je ne vais pas très bien. Je suis malade et fatiguée.", pictures: ["sick", "tired"] },
      { speaker: "P", en: "Oh no! Drink some water and go to bed.", fr: "Oh non ! Bois de l'eau et va au lit.", pictures: ["water"] },
      { speaker: "F", en: "The next day: good morning, Pio! I'm fine today!", fr: "Le lendemain : bonjour, Pio ! Je vais bien aujourd'hui !", pictures: ["fine"] },
      { speaker: "P", en: "I'm glad! Let's eat some oranges.", fr: "Je suis ravi ! Mangeons des oranges.", pictures: ["glad", "oranges"] },
    ],
    question: { en: "What does Ama drink?", fr: "Que boit Ama ?", answer: "water", others: ["milk", "juice"] },
  },
  {
    stage: 2,
    key: "story-ama-colours",
    themeKey: "couleurs",
    title: "My pink bag",
    titleFr: "Mon sac rose",
    unlockAfter: "en2-1-what-colour",
    pages: [
      { speaker: "F", en: "Pio, what colour is my bag?", fr: "Pio, de quelle couleur est mon sac ?", pictures: ["bag"] },
      { speaker: "P", en: "It's pink!", fr: "Il est rose !", pictures: ["pink"] },
      { speaker: "F", en: "Yes! And my pen is green.", fr: "Oui ! Et mon stylo est vert.", pictures: ["pen", "green"] },
      { speaker: "P", en: "I have a brown book and a white chair.", fr: "J'ai un livre marron et une chaise blanche.", pictures: ["brown", "white"] },
      { speaker: "F", en: "My favourite colour is pink!", fr: "Ma couleur préférée, c'est le rose !", pictures: ["pink"] },
    ],
    question: { en: "What colour is Ama's bag?", fr: "De quelle couleur est le sac d'Ama ?", answer: "pink", others: ["green", "brown"] },
  },
  {
    stage: 2,
    key: "story-ama-breakfast",
    themeKey: "aliments",
    title: "Breakfast in Accra",
    titleFr: "Le petit déjeuner à Accra",
    unlockAfter: "en2-1-whats-this",
    pages: [
      { speaker: "P", en: "Good morning, Ama! What do you have for breakfast?", fr: "Bonjour, Ama ! Que prends-tu au petit déjeuner ?", pictures: ["breakfast"] },
      { speaker: "F", en: "I have porridge and bread.", fr: "Je prends de la bouillie et du pain.", pictures: ["porridge", "bread"] },
      { speaker: "P", en: "Do you like eggs?", fr: "Tu aimes les œufs ?", pictures: ["eggs"] },
      { speaker: "F", en: "No, I don't like eggs. I like chicken and rice!", fr: "Non, je n'aime pas les œufs. J'aime le poulet et le riz !", pictures: ["chicken", "rice"] },
      { speaker: "P", en: "Me too! And a cup of tea, please.", fr: "Moi aussi ! Et une tasse de thé, s'il te plaît.", pictures: ["tea"] },
    ],
    question: { en: "What does Ama like?", fr: "Qu'est-ce qu'Ama aime ?", answer: "chicken", others: ["eggs", "fish"] },
  },

  // ------------------------------------------------------------------
  // ÉTAPE 3 : CM1-CM2, au Nigeria avec Tunde. Des pages plus longues,
  // des raisons et des liens (and, but, because), comme en 6e.
  // ------------------------------------------------------------------
  {
    stage: 3,
    key: "story-tunde-club",
    themeKey: "contact",
    title: "Welcome to the club!",
    titleFr: "Bienvenue au club !",
    unlockAfter: "en3-1-im-tunde",
    pages: [
      { speaker: "F", en: "Hello! I'm Tunde. I live in Lagos, in Nigeria.", fr: "Bonjour ! Je suis Tunde. J'habite à Lagos, au Nigeria.", pictures: [] },
      { speaker: "P", en: "Nice to meet you, Tunde! I'm Pio and I live in Dakar.", fr: "Enchanté, Tunde ! Je suis Pio et j'habite à Dakar.", pictures: [] },
      { speaker: "F", en: "Welcome to my English club! This is my friend Ngozi.", fr: "Bienvenue à mon club d'anglais ! Voici mon amie Ngozi.", pictures: ["friend"] },
      { speaker: "P", en: "Hello, Ngozi! How are you?", fr: "Bonjour, Ngozi ! Comment vas-tu ?", pictures: ["hello"] },
      { speaker: "F", en: "She is fine. We meet at school every evening.", fr: "Elle va bien. Nous nous retrouvons à l'école chaque soir.", pictures: ["school", "evening"] },
      { speaker: "P", en: "Great! Goodbye, Tunde! See you tomorrow!", fr: "Super ! Au revoir, Tunde ! À demain !", pictures: [] },
    ],
    question: { en: "Where does the club meet?", fr: "Où le club se retrouve-t-il ?", answer: "school", others: ["house", "kitchen"] },
  },
  {
    stage: 3,
    key: "story-tunde-spells",
    themeKey: "alphabet",
    title: "The spelling game",
    titleFr: "Le jeu d'épellation",
    unlockAfter: "en3-1-vowels",
    pages: [
      { speaker: "F", en: "Pio, let's play! Spell the name of your city.", fr: "Pio, jouons ! Épelle le nom de ta ville.", pictures: [] },
      { speaker: "P", en: "D, A, K, A, R. Dakar! A is a vowel.", fr: "D, A, K, A, R. Dakar ! A est une voyelle.", pictures: [] },
      { speaker: "F", en: "L, A, G, O, S. Lagos! O is a vowel too.", fr: "L, A, G, O, S. Lagos ! O est aussi une voyelle.", pictures: [] },
      { speaker: "P", en: "Now put three words in order: rice, fish, corn.", fr: "Maintenant, range trois mots dans l'ordre : rice, fish, corn.", pictures: ["rice", "fish", "corn"] },
      { speaker: "F", en: "Corn, fish, rice! C comes first in the alphabet.", fr: "Corn, fish, rice ! C vient en premier dans l'alphabet.", pictures: ["corn", "fish", "rice"] },
    ],
    question: { en: "Which word comes first?", fr: "Quel mot vient en premier ?", answer: "corn", others: ["fish", "rice"] },
  },
  {
    stage: 3,
    key: "story-tunde-says",
    themeKey: "consignes",
    title: "Tunde says",
    titleFr: "Tunde dit",
    unlockAfter: "en3-1-classroom-language",
    pages: [
      { speaker: "F", en: "Today I lead the game. Listen, everybody!", fr: "Aujourd'hui, c'est moi qui mène le jeu. Écoutez tous !", pictures: [] },
      { speaker: "F", en: "Tunde says: stand up! Tunde says: look at the board!", fr: "Tunde dit : levez-vous ! Tunde dit : regardez le tableau !", pictures: ["board"] },
      { speaker: "P", en: "I stand up. I look at the board.", fr: "Je me lève. Je regarde le tableau.", pictures: ["board"] },
      { speaker: "F", en: "Clean the board!", fr: "Nettoyez le tableau !", pictures: ["board"] },
      { speaker: "P", en: "No! You didn't say Tunde says!", fr: "Non ! Tu n'as pas dit « Tunde dit » !", pictures: [] },
      { speaker: "F", en: "Ha ha! Well done, Pio! Tunde says: go to the door!", fr: "Ha ha ! Bravo, Pio ! Tunde dit : allez à la porte !", pictures: ["door"] },
    ],
    question: { en: "Where does Pio go at the end?", fr: "Où va Pio à la fin ?", answer: "door", others: ["window", "board"] },
  },
  {
    stage: 3,
    key: "story-tunde-room",
    themeKey: "cadre",
    title: "Tunde's room",
    titleFr: "La chambre de Tunde",
    unlockAfter: "en3-1-in-front-of",
    pages: [
      { speaker: "F", en: "This is my bedroom. My bed is next to the window.", fr: "Voici ma chambre. Mon lit est à côté de la fenêtre.", pictures: ["bedroom", "window"] },
      { speaker: "F", en: "My desk is in front of the door.", fr: "Mon bureau est devant la porte.", pictures: ["desk", "door"] },
      { speaker: "P", en: "Where is your computer?", fr: "Où est ton ordinateur ?", pictures: ["computer"] },
      { speaker: "F", en: "It is on the desk, between my book and my notebook.", fr: "Il est sur le bureau, entre mon livre et mon cahier.", pictures: ["desk", "notebook"] },
      { speaker: "P", en: "What a nice room! I've got a desk too.", fr: "Quelle belle chambre ! Moi aussi, j'ai un bureau.", pictures: [] },
    ],
    question: { en: "Where is Tunde's computer?", fr: "Où est l'ordinateur de Tunde ?", answer: "desk", others: ["chair", "table"] },
  },
  {
    stage: 3,
    key: "story-tunde-market",
    themeKey: "nombres",
    title: "The market in Lagos",
    titleFr: "Le marché de Lagos",
    unlockAfter: "en3-1-count-100",
    pages: [
      { speaker: "F", en: "Welcome to the market in Lagos!", fr: "Bienvenue au marché de Lagos !", pictures: [] },
      { speaker: "F", en: "How many oranges are there? There are fifty oranges.", fr: "Combien y a-t-il d'oranges ? Il y a cinquante oranges.", pictures: ["oranges"] },
      { speaker: "P", en: "And there are one hundred bananas!", fr: "Et il y a cent bananes !", pictures: ["bananas"] },
      { speaker: "F", en: "There is one big fish for my mother.", fr: "Il y a un gros poisson pour ma mère.", pictures: ["fish", "mother"] },
      { speaker: "P", en: "Let's count back from ten: ten, nine, eight... zero!", fr: "Comptons à rebours depuis dix : dix, neuf, huit... zéro !", pictures: [] },
    ],
    question: { en: "What are there one hundred of?", fr: "De quoi y en a-t-il cent ?", answer: "bananas", others: ["oranges", "fish"] },
  },
  {
    stage: 3,
    key: "story-tunde-family",
    themeKey: "famille",
    title: "Tunde's family",
    titleFr: "La famille de Tunde",
    unlockAfter: "en3-1-parents",
    pages: [
      { speaker: "F", en: "These are my parents. My dad's name is Ade.", fr: "Voici mes parents. Mon papa s'appelle Ade.", pictures: ["dad"] },
      { speaker: "F", en: "My mum's name is Bisi. She is a doctor.", fr: "Ma maman s'appelle Bisi. Elle est médecin.", pictures: ["mum"] },
      { speaker: "P", en: "How many sisters do you have?", fr: "Combien de sœurs as-tu ?", pictures: ["sister"] },
      { speaker: "F", en: "I have two sisters and one brother. I'm twelve.", fr: "J'ai deux sœurs et un frère. J'ai douze ans.", pictures: ["brother"] },
      { speaker: "P", en: "So your parents have four children!", fr: "Alors tes parents ont quatre enfants !", pictures: [] },
    ],
    question: { en: "Who is Ade?", fr: "Qui est Ade ?", answer: "dad", others: ["mum", "brother"] },
  },
  {
    stage: 3,
    key: "story-tunde-week",
    themeKey: "temps",
    title: "Tunde's busy week",
    titleFr: "La semaine chargée de Tunde",
    unlockAfter: "en3-1-days",
    pages: [
      { speaker: "F", en: "What time is it? It's seven o'clock. Time for school!", fr: "Quelle heure est-il ? Il est sept heures. C'est l'heure de l'école !", pictures: [] },
      { speaker: "F", en: "On Monday and Wednesday, I play football in the afternoon.", fr: "Le lundi et le mercredi, je joue au foot l'après-midi.", pictures: ["afternoon"] },
      { speaker: "P", en: "What's the weather like today?", fr: "Quel temps fait-il aujourd'hui ?", pictures: [] },
      { speaker: "F", en: "It's hot and sunny. Yesterday it was rainy.", fr: "Il fait chaud et il y a du soleil. Hier, il pleuvait.", pictures: ["hot", "sunny"] },
      { speaker: "P", en: "Tomorrow is Thursday. Let's play together in the evening!", fr: "Demain, c'est jeudi. Jouons ensemble le soir !", pictures: ["evening"] },
    ],
    question: { en: "When does Tunde play football?", fr: "Quand Tunde joue-t-il au foot ?", answer: "afternoon", others: ["morning", "night"] },
  },
  {
    stage: 3,
    key: "story-tunde-flags",
    themeKey: "couleurs",
    title: "Two flags",
    titleFr: "Deux drapeaux",
    unlockAfter: "en3-1-colours",
    pages: [
      { speaker: "F", en: "Look at my flag! The flag of Nigeria is green and white.", fr: "Regarde mon drapeau ! Le drapeau du Nigeria est vert et blanc.", pictures: ["green", "white"] },
      { speaker: "P", en: "The flag of Senegal is green, yellow and red.", fr: "Le drapeau du Sénégal est vert, jaune et rouge.", pictures: ["yellow", "red"] },
      { speaker: "F", en: "And what colour is the star?", fr: "Et de quelle couleur est l'étoile ?", pictures: [] },
      { speaker: "P", en: "It's green! I have a blue pen. Let's draw the flags.", fr: "Elle est verte ! J'ai un stylo bleu. Dessinons les drapeaux.", pictures: ["blue", "pen"] },
    ],
    question: { en: "What colour is the star on Senegal's flag?", fr: "De quelle couleur est l'étoile du drapeau du Sénégal ?", answer: "green", others: ["yellow", "blue"] },
  },
  {
    stage: 3,
    key: "story-tunde-letter",
    themeKey: "sentiments",
    title: "A letter from Tunde",
    titleFr: "Une lettre de Tunde",
    unlockAfter: "en3-1-glad",
    pages: [
      { speaker: "F", en: "Dear Pio, I'm happy today because you are my friend.", fr: "Cher Pio, je suis content aujourd'hui parce que tu es mon ami.", pictures: ["happy", "friend"] },
      { speaker: "F", en: "Yesterday I was sad. My sister was sick.", fr: "Hier, j'étais triste. Ma sœur était malade.", pictures: ["sad", "sister"] },
      { speaker: "F", en: "Now she is fine and I'm glad!", fr: "Maintenant, elle va bien et je suis ravi !", pictures: ["fine", "glad"] },
      { speaker: "P", en: "Thank you for your letter, Tunde! You are smart and kind.", fr: "Merci pour ta lettre, Tunde ! Tu es malin et gentil.", pictures: ["smart"] },
      { speaker: "F", en: "You're welcome! I love my family and my friends.", fr: "De rien ! J'aime ma famille et mes amis.", pictures: ["love"] },
    ],
    question: { en: "Who was sick?", fr: "Qui était malade ?", answer: "sister", others: ["brother", "mother"] },
  },
  {
    stage: 3,
    key: "story-tunde-meals",
    themeKey: "aliments",
    title: "Three meals a day",
    titleFr: "Trois repas par jour",
    unlockAfter: "en3-1-cereals",
    pages: [
      { speaker: "P", en: "Tunde, what do you have for breakfast?", fr: "Tunde, que prends-tu au petit déjeuner ?", pictures: ["breakfast"] },
      { speaker: "F", en: "I have bread and milk. I have lunch at midday.", fr: "Je prends du pain et du lait. Je déjeune à midi.", pictures: ["milk", "lunch"] },
      { speaker: "F", en: "For lunch, I like rice and fish, but I don't like maize.", fr: "Au déjeuner, j'aime le riz et le poisson, mais je n'aime pas le maïs.", pictures: ["rice", "fish", "maize"] },
      { speaker: "P", en: "My favourite food is millet with milk!", fr: "Mon plat préféré, c'est le mil au lait !", pictures: ["millet"] },
      { speaker: "F", en: "And for dinner, my mum makes chicken. Yum!", fr: "Et au dîner, ma maman fait du poulet. Miam !", pictures: ["dinner", "chicken"] },
    ],
    question: { en: "What doesn't Tunde like?", fr: "Qu'est-ce que Tunde n'aime pas ?", answer: "maize", others: ["rice", "fish"] },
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

/**
 * L'histoire est-elle ouverte ? Sa leçon est finie, ou elle est avant le
 * niveau où l'enfant a commencé (un élève de CM qui part de l'étape 3 a
 * aussi les histoires des étapes 1 et 2).
 */
export function storyOpen(story: EnglishStory, completed: ReadonlySet<string>, floor = 0): boolean {
  if (completed.has(story.unlockAfter)) return true;
  const index = LESSON_ORDER.indexOf(story.unlockAfter);
  return index >= 0 && index < floor;
}

/** Les histoires d'une étape, dans l'ordre du programme. */
export function storiesOfStage(stage: Stage): EnglishStory[] {
  return ENGLISH_STORIES.filter((story) => story.stage === stage);
}
