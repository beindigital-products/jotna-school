/**
 * CE QUE PIO DIT DANS LE MODULE « ANGLAIS » — un catalogue fermé.
 *
 * Le même texte à l'écran (la bulle) et à l'oreille (`voice.speak`, qui ne
 * synthétise que ce qui est ici ou dans le programme : jamais un texte libre).
 *
 * L'IMMERSION (section 6 du programme) : chaque consigne a sa version
 * française et, quand l'enfant l'a apprise (thème « Les consignes »), sa
 * version anglaise. L'écran choisit selon l'étape : français en CI-CP,
 * anglais ensuite, avec le bouton « En français ? ».
 */

export interface CoachLine {
  fr: string;
  /** La même chose en anglais simple, quand l'enfant peut l'entendre. */
  en?: string;
}

export const COACH = {
  hello: { fr: "Dis bonjour à Pio !", en: "Say hello to Pio!" },
  scene: { fr: "Écoute bien la scène. Touche une bulle pour la réentendre.", en: "Listen! Touch a bubble to hear it again." },
  words: { fr: "Voici les mots du jour. Touche-les pour les entendre.", en: "Look! Touch the words to hear them." },
  balloons: { fr: "Écoute, et éclate le bon ballon !", en: "Listen and pop the right balloon!" },
  repeat: { fr: "Répète après Pio !", en: "Listen and repeat!" },
  answer: { fr: "À toi de répondre !", en: "Your turn!" },
  spell: { fr: "Épelle le mot, lettre par lettre.", en: "Can you spell it?" },
  pioSays: { fr: "Touche seulement si Pio dit « Pio says ».", en: "Listen! Pio says…" },
  challenge: { fr: "Petit défi : trois questions !", en: "Challenge time!" },
  album: { fr: "Bravo ! Tes mots du jour vont dans ton album.", en: "Well done! New stickers for your word book!" },
  bravo1: { fr: "Bravo, c'est ça !", en: "Great!" },
  bravo2: { fr: "Super !", en: "Well done!" },
  bravo3: { fr: "Excellent !", en: "Excellent!" },
  bravo4: { fr: "Bien joué !", en: "Good job!" },
  almost: { fr: "Presque ! Encore une fois.", en: "Almost! Again!" },
  retry: { fr: "On réessaie ensemble. Écoute d'abord Pio.", en: "Let's try again. Listen!" },
  louder: { fr: "Parle un peu plus fort, tout près du micro." },
  later: { fr: "Tu progresses ! On le redira plus tard." },
  silence: { fr: "Je n'entends rien du tout. Un adulte peut vérifier que le micro est autorisé." },
  tip_h: { fr: "Le h se souffle, comme sur une vitre : hhh." },
  tip_th: { fr: "Pour th, mets le bout de ta langue entre tes dents." },
  tip_plural_s: { fr: "On entend le s à la fin du mot." },
  letter_tip: { fr: "En anglais, cette lettre se dit :" },
  said_word: { fr: "Tu as dit le mot ! Maintenant, dis ses lettres une par une." },
  done: { fr: "La leçon est finie ! Tu as gagné des étoiles.", en: "Hooray! Lesson complete!" },
  review: { fr: "Tes mots reviennent : éclate le bon ballon !", en: "Word review! Pop the right balloon!" },
  listenSpell: { fr: "Écoute Pio épeler le mot, puis touche le bon !", en: "Listen to the letters. Which word is it?" },
  tapSpell: { fr: "Écoute Pio épeler, puis touche les lettres dans l'ordre.", en: "Listen and touch the letters!" },
  whatIsIt: { fr: "Qu'est-ce que c'est ? Dis-le en anglais !", en: "What is it?" },
  whatColour: { fr: "C'est quelle couleur ? Dis-le en anglais !", en: "What colour is it?" },
  story: { fr: "Écoute bien, puis remets l'histoire dans l'ordre !", en: "Listen! Put the story in order: first, after, last." },
  sort: { fr: "Écoute le mot et range-le dans le bon panier !", en: "Listen and put the word in the right basket!" },
  rolePlay: { fr: "À toi de jouer l'ami ! Pio te donne la réplique.", en: "Your turn! You are my friend now." },
  chant: { fr: "On dit la comptine ensemble, en rythme !", en: "Let's say it together!" },
  // Le camp d'anglais : Pio y parle anglais, la bulle donne le français dessous.
  camp_welcome: { fr: "Bienvenue dans mon camp d'anglais !", en: "Hello! Welcome to my English camp!" },
  camp_back: { fr: "Te revoilà ! On continue le voyage ?", en: "Welcome back! Shall we go on?" },
  camp_tap_1: { fr: "Salut, toi !", en: "Hi there!" },
  camp_tap_2: { fr: "J'adore l'anglais !", en: "I love English!" },
  camp_tap_3: { fr: "Prêt pour l'aventure ?", en: "Ready for an adventure?" },
  camp_tap_4: { fr: "Parlons anglais ensemble !", en: "Let's speak English together!" },
  camp_secret: { fr: "Tu me chatouilles ! Ha ha !", en: "That tickles! Ha ha!" },
  friend_lamin: { fr: "Bonjour ! Je m'appelle Lamin. J'habite en Gambie.", en: "Hello! My name is Lamin. I live in The Gambia." },
  friend_ama: { fr: "Salut ! Je m'appelle Ama. J'habite au Ghana.", en: "Hi! My name is Ama. I live in Ghana." },
  friend_tunde: { fr: "Bonjour ! Je m'appelle Tunde. J'habite au Nigeria.", en: "Hello! My name is Tunde. I live in Nigeria." },
  welcome_gambia: { fr: "Bienvenue en Gambie !", en: "Welcome to The Gambia!" },
  welcome_ghana: { fr: "Bienvenue au Ghana !", en: "Welcome to Ghana!" },
  welcome_nigeria: { fr: "Bienvenue au Nigeria !", en: "Welcome to Nigeria!" },
  welcome_london: { fr: "Bienvenue à Londres !", en: "Welcome to London!" },
  stamp: { fr: "Un nouveau tampon dans ton passeport !", en: "A new stamp in your passport!" },
  goal_london: { fr: "Au bout du voyage, il y a Londres !", en: "London is at the end of the journey!" },
  // Revenir chaque jour (`dailyRules.ts`) : le défi du jour et l'entraînement.
  daily_intro: { fr: "Le défi du jour ! Écoute et éclate le bon ballon.", en: "Daily challenge! Listen and pop the right balloon!" },
  practice_intro: { fr: "On s'entraîne avec tes mots ! Éclate le bon ballon.", en: "Practice time! Pop the right balloon!" },
  daily_done: { fr: "Défi du jour réussi ! Reviens demain pour un nouveau défi.", en: "Daily challenge done! See you tomorrow!" },
  practice_done: { fr: "Bravo ! Tes mots restent bien dans ta tête.", en: "Well done! You remember your words!" },
  camp_fire: { fr: "Chaque jour où tu joues, le feu de camp grandit !", en: "Play every day and the campfire grows!" },
  // « Talk with Pio » (`talks.ts`) : la conversation du CM.
  talk_intro: { fr: "Parlons ensemble ! Je pose une question, tu réponds comme tu veux.", en: "Let's talk! I ask a question, you answer." },
  talk_sorry: { fr: "Pardon ? Tu peux dire, par exemple :", en: "Sorry? You can say:" },
  talk_next: { fr: "Pas grave, on continue !", en: "That's okay, let's go on!" },
  talk_done: { fr: "Super conversation ! Ton anglais grandit.", en: "Great talk! Your English is growing!" },
  goal_london_reached: { fr: "Tu es arrivé à Londres ! Bravo, grand voyageur !", en: "You made it to London! Well done!" },
} as const satisfies Record<string, CoachLine>;

export type CoachKey = keyof typeof COACH;

export function isCoachKey(key: string): key is CoachKey {
  return Object.prototype.hasOwnProperty.call(COACH, key);
}

/** Le texte d'une consigne dans la langue voulue (le français si l'anglais n'existe pas). */
export function coachText(key: CoachKey, lang: "fr" | "en"): { text: string; lang: "fr" | "en" } {
  const line: CoachLine = COACH[key];
  if (lang === "en" && line.en) return { text: line.en, lang: "en" };
  return { text: line.fr, lang: "fr" };
}
