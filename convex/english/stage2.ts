/**
 * ÉTAPE 2 : CE1-CE2, au Ghana avec Ama (docs/module-anglais.md, section 9).
 *
 * L'écrit arrive avec l'épellation : l'enfant voit les mots qu'il sait déjà
 * dire, et il les épelle à voix haute. Contenu du guide pédagogique de la
 * deuxième étape du ministère.
 */

import type { StageSpec } from "./curriculum";

export const STAGE_2: StageSpec = {
  stage: 2,
  country: "Ghana",
  friend: "Ama",
  tourClasses: ["CE1", "CE2"],
  tours: [
    // ---------------------------------------------------------------- CE1
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "greetings",
            title: "Saluer et se présenter",
            words: ["good-afternoon", "good-evening", "name"],
            scene: [
              ["F", "Good afternoon! My name is Ama.", "Bonjour ! Je m'appelle Ama."],
              ["P", "Good afternoon, Ama! I'm Pio. How are you?", "Bonjour, Ama ! Je suis Pio. Comment vas-tu ?"],
              ["F", "I'm fine, thank you!", "Je vais bien, merci !"],
              ["Y", "My name is Awa. I'm fine.", "Je m'appelle Awa. Je vais bien.", "My name is {name}. I am fine."],
            ],
          },
          {
            slug: "my-friend",
            title: "Mon ami, ma ville",
            words: ["friend", "home"],
            scene: [
              ["F", "This is Kofi. He is my friend.", "Voici Kofi. C'est mon ami."],
              ["P", "Nice to meet you, Kofi! Where do you live?", "Enchanté, Kofi ! Où habites-tu ?"],
              ["F", "I live in Accra.", "J'habite à Accra."],
              ["Y", "I live in Thiès.", "J'habite à Thiès.", "I live in {place}."],
            ],
          },
        ],
      },
      {
        key: "courtoisie",
        title: "La courtoisie",
        lessons: [
          {
            slug: "thank-you",
            title: "Merci, pardon, s'il te plaît",
            words: ["thank-you", "welcome", "sorry", "please"],
            scene: [
              ["F", "Here is your pen.", "Voici ton stylo."],
              ["P", "Thank you, Ama!", "Merci, Ama !"],
              ["F", "You're welcome!", "De rien !"],
              ["P", "Oh, sorry!", "Oh, pardon !"],
              ["Y", "Thank you!", "Merci !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ecole",
        title: "Ama arrive à l'école",
        scene: [
          ["F", "Good morning! I'm Ama. I live in Accra.", "Bonjour ! Je suis Ama. J'habite à Accra."],
          ["P", "Nice to meet you, Ama! This is my friend Awa.", "Enchanté, Ama ! Voici mon amie Awa."],
          ["F", "Nice to meet you, Awa! Where do you live?", "Enchantée, Awa ! Où habites-tu ?"],
          ["Y", "Nice to meet you! I live in Mbour.", "Enchantée ! J'habite à Mbour.", "Nice to meet you! I live in {place}."],
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet et l'épellation",
        lessons: [
          {
            slug: "letters",
            title: "Les 26 lettres",
            letters: "A-Z",
            spell: "Pio",
            scene: [
              ["F", "How do you spell Pio?", "Comment épelles-tu Pio ?"],
              ["P", "P, I, O. Pio!", "P, I, O. Pio !"],
              ["Y", "P, I, O!", "P, I, O !"],
            ],
          },
          {
            slug: "spell-names",
            title: "Épeler un prénom",
            words: ["name", "letters"],
            spell: "Ama",
            scene: [
              ["P", "What's your name?", "Comment tu t'appelles ?"],
              ["F", "My name is Ama. A, M, A.", "Je m'appelle Ama. A, M, A."],
              ["P", "Can you spell Ama?", "Tu peux épeler Ama ?"],
              ["Y", "A, M, A!", "A, M, A !"],
            ],
          },
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "instructions",
            title: "Ouvre ton livre, lève la main",
            words: ["open", "close", "repeat", "raise-your-hand", "be-quiet"],
            game: "pioSays",
            scene: [
              ["P", "Open your book!", "Ouvre ton livre !"],
              ["F", "Raise your hand!", "Lève la main !"],
              ["P", "Repeat, please!", "Répète, s'il te plaît !"],
              ["Y", "Close the door, please!", "Ferme la porte, s'il te plaît !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ama-says",
        title: "« Ama says », le grand jeu des consignes",
        scene: [
          ["F", "Ama says: stand up!", "Ama dit : lève-toi !"],
          ["P", "Ama says: raise your hand!", "Ama dit : lève la main !"],
          ["F", "Sit down! Oh, I didn't say Ama says!", "Assieds-toi ! Oh, je n'ai pas dit Ama dit !"],
          ["Y", "Open your book, please!", "Ouvre ton livre, s'il te plaît !"],
        ],
      },
      {
        key: "cadre",
        title: "Le cadre scolaire et familial",
        lessons: [
          {
            slug: "school-things",
            title: "Les objets de l'école",
            words: ["schoolyard", "book", "notebook", "bag", "bucket"],
            scene: [
              ["F", "This is my classroom. And this is the schoolyard.", "Voici ma classe. Et voici la cour."],
              ["P", "Where is your bag?", "Où est ton cartable ?"],
              ["F", "It's next to the door.", "Il est à côté de la porte."],
              ["Y", "It's a notebook.", "C'est un cahier.", "It is a {word}."],
            ],
          },
          {
            slug: "where-is",
            title: "Derrière, à côté, entre, dans",
            words: ["behind", "next-to", "between", "chalk", "sponge"],
            scene: [
              ["F", "Where is the chalk?", "Où est la craie ?"],
              ["P", "It's behind the board!", "Elle est derrière le tableau !"],
              ["F", "And the sponge? It's next to the bucket.", "Et l'éponge ? Elle est à côté du seau."],
              ["Y", "It's behind the door.", "C'est derrière la porte.", "It is behind the {word}."],
            ],
          },
          {
            slug: "my-house",
            title: "Les pièces de la maison",
            words: ["house", "bedroom", "living-room", "kitchen"],
            scene: [
              ["F", "This is my house. This is the living room.", "Voici ma maison. Voici le salon."],
              ["P", "Is it a kitchen?", "C'est une cuisine ?"],
              ["F", "Yes, it's a kitchen!", "Oui, c'est une cuisine !"],
              ["Y", "This is a bedroom.", "Voici une chambre.", "This is a {word}."],
            ],
          },
        ],
      },
      {
        key: "nombres",
        title: "Les nombres",
        lessons: [
          {
            slug: "how-many",
            title: "Combien y en a-t-il ?",
            numbers: [21, 30],
            scene: [
              ["F", "How many pencils are there?", "Combien de crayons y a-t-il ?"],
              ["P", "There are twenty-five!", "Il y en a vingt-cinq !"],
              ["Y", "There are twenty-one.", "Il y en a vingt et un.", "There are {number}."],
            ],
          },
          {
            slug: "number-23",
            title: "Le numéro 23",
            numbers: [21, 30],
            scene: [
              ["F", "What is number twenty-three?", "Qu'est-ce que le numéro vingt-trois ?"],
              ["P", "It's a book!", "C'est un livre !"],
              ["F", "And number thirty?", "Et le numéro trente ?"],
              ["Y", "It's a pencil!", "C'est un crayon !", "It is a {word}!"],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "boy-girl",
            title: "Garçon, fille, homme, femme",
            words: ["boy", "girl", "man", "woman"],
            scene: [
              ["F", "I'm a girl. Pio is a boy.", "Je suis une fille. Pio est un garçon."],
              ["P", "Yes! And this is a man and a woman.", "Oui ! Et voici un homme et une femme."],
              ["Y", "I'm a girl.", "Je suis une fille.", "I am a {word}."],
            ],
          },
          {
            slug: "brothers",
            title: "Combien de frères as-tu ?",
            words: ["father", "mother", "sister", "brother"],
            scene: [
              ["F", "How many brothers do you have?", "Combien de frères as-tu ?"],
              ["P", "I have two brothers.", "J'ai deux frères."],
              ["F", "How many sisters do you have?", "Combien de sœurs as-tu ?"],
              ["Y", "I have one sister.", "J'ai une sœur.", "I have {number} {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-famille",
        title: "La famille d'Ama",
        scene: [
          ["F", "This is my family. This is my mother and my father.", "Voici ma famille. Voici ma mère et mon père."],
          ["P", "How many sisters do you have?", "Combien de sœurs as-tu ?"],
          ["F", "I have two sisters. They are in the schoolyard.", "J'ai deux sœurs. Elles sont dans la cour."],
          ["Y", "I'm eight. I have one brother.", "J'ai huit ans. J'ai un frère.", "I am {age}. I have {number} {word}."],
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "week",
            title: "Les sept jours",
            words: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
            scene: [
              ["F", "How many days are there in a week?", "Combien de jours y a-t-il dans une semaine ?"],
              ["P", "There are seven days!", "Il y a sept jours !"],
              ["Y", "Seven!", "Sept !"],
            ],
          },
          {
            slug: "moments",
            title: "Le matin, l'après-midi, le soir, la nuit",
            words: ["morning", "afternoon", "evening", "night"],
            scene: [
              ["F", "I go to school in the morning.", "Je vais à l'école le matin."],
              ["P", "I sleep at night.", "Je dors la nuit."],
              ["F", "When do you play?", "Quand est-ce que tu joues ?"],
              ["Y", "In the afternoon!", "L'après-midi !", "In the {word}."],
            ],
          },
          {
            slug: "today-tomorrow",
            title: "Hier, aujourd'hui, demain",
            words: ["yesterday", "today", "tomorrow", "weekend", "hot"],
            scene: [
              ["F", "What day is it today?", "Quel jour sommes-nous ?"],
              ["P", "Today is Friday. Tomorrow is the weekend!", "Aujourd'hui, c'est vendredi. Demain, c'est le week-end !"],
              ["F", "And it's hot!", "Et il fait chaud !"],
              ["Y", "Today is Tuesday.", "Aujourd'hui, c'est mardi.", "Today is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-semaine",
        title: "La semaine d'Ama",
        scene: [
          ["F", "On Monday I go to school in the morning.", "Le lundi, je vais à l'école le matin."],
          ["P", "Tomorrow is Saturday. It's the weekend!", "Demain, c'est samedi. C'est le week-end !"],
          ["F", "What day is it today?", "Quel jour sommes-nous ?"],
          ["Y", "Today is Friday. I'm happy!", "Aujourd'hui, c'est vendredi. Je suis content !", "Today is {word}. I am happy!"],
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments et états",
        lessons: [
          {
            slug: "how-do-you-feel",
            title: "Comment te sens-tu ?",
            words: ["fine", "sick", "tired"],
            scene: [
              ["F", "How do you feel?", "Comment te sens-tu ?"],
              ["P", "I'm not very well. I'm sick.", "Je ne vais pas très bien. Je suis malade."],
              ["Y", "I'm tired.", "Je suis fatigué.", "I am {word}."],
            ],
          },
          {
            slug: "glad",
            title: "Content, triste, ravi, en colère",
            words: ["happy", "sad", "glad", "angry"],
            scene: [
              ["F", "Are you angry, Pio?", "Tu es en colère, Pio ?"],
              ["P", "No! I'm glad!", "Non ! Je suis ravi !"],
              ["Y", "I'm happy!", "Je suis content !", "I am {word}!"],
            ],
          },
          {
            slug: "compliments",
            title: "Faire un compliment",
            words: ["kind", "nice", "smart", "love"],
            scene: [
              ["F", "You are kind, Pio!", "Tu es gentil, Pio !"],
              ["P", "Thank you! You are smart!", "Merci ! Tu es malin !"],
              ["F", "I love my brother.", "J'aime mon frère."],
              ["Y", "I love my mother.", "J'aime ma mère.", "I love my {word}."],
            ],
          },
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "what-colour",
            title: "De quelle couleur ?",
            words: ["pink", "brown", "white", "green"],
            scene: [
              ["F", "What colour is your bag?", "De quelle couleur est ton cartable ?"],
              ["P", "It's green. I have a blue pen.", "Il est vert. J'ai un stylo bleu."],
              ["Y", "I have a red pen.", "J'ai un stylo rouge.", "I have a {word} pen."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-couleurs",
        title: "La fête des couleurs",
        scene: [
          ["F", "Look! A pink dress and a brown bag!", "Regarde ! Une robe rose et un sac marron !"],
          ["P", "You are beautiful, Ama!", "Tu es belle, Ama !"],
          ["F", "Thank you! How do you feel?", "Merci ! Comment te sens-tu ?"],
          ["Y", "I'm glad! I have a green pen.", "Je suis ravi ! J'ai un stylo vert.", "I am {word}! I have a {word} pen."],
        ],
      },
      {
        key: "aliments",
        title: "Les aliments",
        lessons: [
          {
            slug: "whats-this",
            title: "Qu'est-ce que c'est ?",
            words: ["bread", "peanuts", "chicken", "eggs", "porridge"],
            scene: [
              ["F", "What's this?", "Qu'est-ce que c'est ?"],
              ["P", "It's porridge!", "C'est de la bouillie !"],
              ["F", "And this? It's bread.", "Et ça ? C'est du pain."],
              ["Y", "It's chicken.", "C'est du poulet.", "It is {word}."],
            ],
          },
          {
            slug: "breakfast",
            title: "Qu'est-ce que tu prends au petit-déjeuner ?",
            words: ["tea", "milk", "coffee", "water", "breakfast"],
            scene: [
              ["F", "What do you have for breakfast?", "Qu'est-ce que tu prends au petit-déjeuner ?"],
              ["P", "I have porridge and milk.", "Je prends de la bouillie et du lait."],
              ["Y", "I have tea.", "Je prends du thé.", "I have {word}."],
            ],
          },
          {
            slug: "what-food",
            title: "Quelle nourriture aimes-tu ?",
            words: ["food", "drink", "rice"],
            scene: [
              ["F", "What food do you like?", "Quelle nourriture aimes-tu ?"],
              ["P", "I like chicken and rice!", "J'aime le poulet et le riz !"],
              ["F", "I don't like coffee.", "Je n'aime pas le café."],
              ["Y", "I like peanuts!", "J'aime les arachides !", "I like {word}!"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-marche",
        title: "Le marché d'Accra",
        scene: [
          ["F", "Welcome to the market! What's this?", "Bienvenue au marché ! Qu'est-ce que c'est ?"],
          ["P", "It's bread! And peanuts! I'm hungry.", "C'est du pain ! Et des arachides ! J'ai faim."],
          ["F", "What do you have for breakfast, Pio?", "Qu'est-ce que tu prends au petit-déjeuner, Pio ?"],
          ["Y", "I have porridge. I like eggs!", "Je prends de la bouillie. J'aime les œufs !", "I have {word}. I like {word}!"],
        ],
      },
    ],

    // ---------------------------------------------------------------- CE2
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "meet-kofi",
            title: "Faire connaissance",
            words: ["name", "friend", "home"],
            scene: [
              ["F", "Hi! I'm Kofi. What's your name?", "Salut ! Je suis Kofi. Comment tu t'appelles ?"],
              ["P", "My name is Pio. Nice to meet you, Kofi!", "Je m'appelle Pio. Enchanté, Kofi !"],
              ["F", "Nice to meet you too! Where do you live?", "Enchanté aussi ! Où habites-tu ?"],
              ["Y", "I live in Saint-Louis.", "J'habite à Saint-Louis.", "I live in {place}."],
            ],
          },
          {
            slug: "good-night",
            title: "Prendre congé",
            words: ["good-night", "see-you", "goodbye"],
            scene: [
              ["F", "It's late. Good night, Pio!", "Il est tard. Bonne nuit, Pio !"],
              ["P", "Good night! See you tomorrow!", "Bonne nuit ! À demain !"],
              ["Y", "Goodbye! See you!", "Au revoir ! À bientôt !"],
            ],
          },
        ],
      },
      {
        key: "courtoisie",
        title: "La courtoisie",
        lessons: [
          {
            slug: "thank-you-too",
            title: "Merci à toi aussi",
            words: ["thank-you", "welcome", "please"],
            scene: [
              ["F", "Here is a mango for you. Thank you for the juice!", "Voici une mangue pour toi. Merci pour le jus !"],
              ["P", "Thank you too!", "Merci à toi aussi !"],
              ["F", "Can I have water, please?", "Je peux avoir de l'eau, s'il te plaît ?"],
              ["Y", "No problem!", "Pas de problème !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ecole",
        title: "Ama arrive à l'école",
        scene: [
          ["F", "Hi, Pio! This is my friend Kofi.", "Salut, Pio ! Voici mon ami Kofi."],
          ["P", "Nice to meet you, Kofi! Where do you live?", "Enchanté, Kofi ! Où habites-tu ?"],
          ["F", "I live in Accra. Thank you for the pen!", "J'habite à Accra. Merci pour le stylo !"],
          ["Y", "You're welcome! I live in Ziguinchor.", "De rien ! J'habite à Ziguinchor.", "You are welcome! I live in {place}."],
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet et l'épellation",
        lessons: [
          {
            slug: "spell-words",
            title: "Épeler des mots connus",
            words: ["red", "letters"],
            spell: "red",
            scene: [
              ["F", "How do you spell red?", "Comment épelles-tu red ?"],
              ["P", "R, E, D. Red!", "R, E, D. Red !"],
              ["Y", "R, E, D!", "R, E, D !"],
            ],
          },
          {
            slug: "how-do-you-spell",
            title: "Comment ça s'écrit ?",
            words: ["milk", "alphabet"],
            spell: "milk",
            scene: [
              ["F", "How do you spell milk?", "Comment épelles-tu milk ?"],
              ["P", "M, I, L, K!", "M, I, L, K !"],
              ["F", "Well done!", "Bravo !"],
              ["Y", "M, I, L, K!", "M, I, L, K !"],
            ],
          },
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "give-instructions",
            title: "Donner une consigne",
            words: ["stand-up", "sit-down", "open", "close", "raise-your-hand"],
            game: "pioSays",
            scene: [
              ["F", "Now you give the instructions, Pio!", "Maintenant, c'est toi qui donnes les consignes, Pio !"],
              ["P", "Stand up! Raise your hand!", "Lève-toi ! Lève la main !"],
              ["F", "Your turn!", "À toi !"],
              ["Y", "Sit down, please!", "Assieds-toi, s'il te plaît !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ama-says",
        title: "« Ama says », le grand jeu des consignes",
        scene: [
          ["F", "Ama says: open your book!", "Ama dit : ouvre ton livre !"],
          ["P", "How do you spell book? B, O, O, K!", "Comment épelles-tu book ? B, O, O, K !"],
          ["F", "Ama says: close the window!", "Ama dit : ferme la fenêtre !"],
          ["Y", "Stand up and raise your hand!", "Lève-toi et lève la main !"],
        ],
      },
      {
        key: "cadre",
        title: "Le cadre scolaire et familial",
        lessons: [
          {
            slug: "ruler-eraser",
            title: "La règle, la gomme, le taille-crayon",
            words: ["eraser", "ruler", "pencil-sharpener"],
            scene: [
              ["F", "Can I have your ruler, please?", "Je peux avoir ta règle, s'il te plaît ?"],
              ["P", "Here you are! And my eraser.", "Tiens ! Et ma gomme."],
              ["Y", "This is my pencil sharpener.", "Voici mon taille-crayon."],
            ],
          },
          {
            slug: "on-under",
            title: "Sur, sous",
            words: ["on", "under", "desk", "chair"],
            scene: [
              ["F", "The pen is on the desk.", "Le stylo est sur le pupitre."],
              ["P", "The bag is under the chair!", "Le cartable est sous la chaise !"],
              ["F", "Where is the ball?", "Où est le ballon ?"],
              ["Y", "It's under the table.", "Il est sous la table.", "It is under the {word}."],
            ],
          },
          {
            slug: "where-are-you",
            title: "Où es-tu ?",
            words: ["classroom", "schoolyard", "in"],
            spell: "school",
            scene: [
              ["F", "Where are you, Pio?", "Où es-tu, Pio ?"],
              ["P", "I'm in the classroom!", "Je suis dans la classe !"],
              ["F", "And you?", "Et toi ?"],
              ["Y", "I'm in the schoolyard.", "Je suis dans la cour.", "I am in the {word}."],
            ],
          },
        ],
      },
      {
        key: "nombres",
        title: "Les nombres",
        lessons: [
          {
            slug: "count-40",
            title: "De 31 à 40",
            numbers: [31, 40],
            scene: [
              ["F", "Thirty-one, thirty-two, thirty-three!", "Trente et un, trente-deux, trente-trois !"],
              ["P", "How many books are there? There are thirty-five.", "Combien de livres y a-t-il ? Il y en a trente-cinq."],
              ["Y", "There are forty.", "Il y en a quarante.", "There are {number}."],
            ],
          },
          {
            slug: "count-50",
            title: "De 41 à 50",
            numbers: [41, 50],
            scene: [
              ["F", "What is number forty-five?", "Qu'est-ce que le numéro quarante-cinq ?"],
              ["P", "It's a pencil!", "C'est un crayon !"],
              ["Y", "Fifty!", "Cinquante !", "{number}"],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "cousins",
            title: "Le cousin, la tante, l'oncle",
            words: ["cousin", "aunt", "uncle"],
            scene: [
              ["F", "This is my aunt and my uncle.", "Voici ma tante et mon oncle."],
              ["P", "And who is this?", "Et qui est-ce ?"],
              ["F", "He's my cousin!", "C'est mon cousin !"],
              ["Y", "This is my cousin.", "Voici mon cousin.", "This is my {word}."],
            ],
          },
          {
            slug: "he-is",
            title: "Il a dix ans",
            words: ["boy", "girl", "sister", "brother"],
            scene: [
              ["F", "How old is your cousin?", "Quel âge a ton cousin ?"],
              ["P", "He is ten.", "Il a dix ans."],
              ["Y", "She is eight.", "Elle a huit ans.", "{word} is {age}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-famille",
        title: "La famille d'Ama",
        scene: [
          ["F", "Look! My uncle and my aunt are in the living room.", "Regarde ! Mon oncle et ma tante sont dans le salon."],
          ["P", "How many cousins do you have?", "Combien de cousins as-tu ?"],
          ["F", "I have forty cousins!", "J'ai quarante cousins !"],
          ["Y", "I have three cousins. I'm nine.", "J'ai trois cousins. J'ai neuf ans.", "I have {number} cousins. I am {age}."],
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "cloudy",
            title: "Nuageux, pluvieux",
            words: ["cloudy", "rainy", "sunny", "windy"],
            scene: [
              ["F", "What's the weather like today?", "Quel temps fait-il aujourd'hui ?"],
              ["P", "It's cloudy. Maybe it's rainy tomorrow.", "Il fait nuageux. Il pleuvra peut-être demain."],
              ["Y", "It's rainy.", "Il pleut.", "It is {word}."],
            ],
          },
          {
            slug: "yesterday",
            title: "Hier",
            words: ["yesterday", "sunday", "monday"],
            scene: [
              ["F", "What day was it yesterday?", "Quel jour étions-nous hier ?"],
              ["P", "It was Sunday!", "C'était dimanche !"],
              ["Y", "It was Monday.", "C'était lundi.", "It was {word}."],
            ],
          },
          {
            slug: "school-days",
            title: "Les jours d'école",
            words: ["weekend", "saturday", "friday"],
            scene: [
              ["F", "What days do you go to school?", "Quels jours vas-tu à l'école ?"],
              ["P", "Monday, Tuesday, Wednesday, Thursday and Friday!", "Lundi, mardi, mercredi, jeudi et vendredi !"],
              ["F", "What days are the weekend?", "Quels jours sont le week-end ?"],
              ["Y", "Saturday and Sunday!", "Samedi et dimanche !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-semaine",
        title: "La semaine d'Ama",
        scene: [
          ["F", "Yesterday it was rainy. Today it's sunny!", "Hier, il pleuvait. Aujourd'hui, il fait beau !"],
          ["P", "It's Saturday. No school! It's the weekend.", "C'est samedi. Pas d'école ! C'est le week-end."],
          ["F", "What day was it yesterday?", "Quel jour étions-nous hier ?"],
          ["Y", "It was Friday. It was rainy.", "C'était vendredi. Il pleuvait.", "It was {word}. It was {word}."],
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments et états",
        lessons: [
          {
            slug: "you-are-beautiful",
            title: "Tu es belle, tu es beau",
            words: ["beautiful", "handsome", "pretty"],
            scene: [
              ["F", "You are handsome, Pio!", "Tu es beau, Pio !"],
              ["P", "Thank you! You are pretty!", "Merci ! Tu es jolie !"],
              ["Y", "You are beautiful!", "Tu es belle !", "You are {word}!"],
            ],
          },
          {
            slug: "intelligent",
            title: "Tu es intelligent",
            words: ["intelligent", "nice", "kind"],
            scene: [
              ["F", "You are intelligent, Ama!", "Tu es intelligente, Ama !"],
              ["P", "Thank you, Pio! You are nice.", "Merci, Pio ! Tu es sympa."],
              ["Y", "You are kind.", "Tu es gentil.", "You are {word}."],
            ],
          },
          {
            slug: "not-fine",
            title: "Je ne vais pas bien aujourd'hui",
            words: ["sick", "tired", "fine"],
            scene: [
              ["F", "How do you feel today?", "Comment te sens-tu aujourd'hui ?"],
              ["P", "I'm not very well today. I'm tired.", "Je ne vais pas très bien aujourd'hui. Je suis fatigué."],
              ["Y", "I'm fine, thank you.", "Je vais bien, merci."],
            ],
          },
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "favourite-colour",
            title: "Ma couleur préférée",
            words: ["purple", "grey", "blue"],
            scene: [
              ["F", "What's your favourite colour?", "Quelle est ta couleur préférée ?"],
              ["P", "My favourite colour is purple!", "Ma couleur préférée, c'est le violet !"],
              ["Y", "My favourite colour is blue.", "Ma couleur préférée, c'est le bleu.", "My favourite colour is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-couleurs",
        title: "La fête des couleurs",
        scene: [
          ["F", "My favourite colour is grey. And you?", "Ma couleur préférée, c'est le gris. Et toi ?"],
          ["P", "Purple! You are kind, Ama.", "Le violet ! Tu es gentille, Ama."],
          ["F", "Thank you! How do you feel?", "Merci ! Comment te sens-tu ?"],
          ["Y", "I'm happy! My favourite colour is red.", "Je suis content ! Ma couleur préférée, c'est le rouge.", "I am {word}! My favourite colour is {word}."],
        ],
      },
      {
        key: "aliments",
        title: "Les aliments",
        lessons: [
          {
            slug: "favourite-food",
            title: "Mon plat préféré",
            words: ["cookies", "chicken", "food"],
            scene: [
              ["F", "What's your favourite food?", "Quel est ton plat préféré ?"],
              ["P", "My favourite food is chicken!", "Mon plat préféré, c'est le poulet !"],
              ["Y", "My favourite food is rice.", "Mon plat préféré, c'est le riz.", "My favourite food is {word}."],
            ],
          },
          {
            slug: "favourite-drink",
            title: "Ma boisson préférée",
            words: ["drink", "juice", "milk"],
            scene: [
              ["F", "What's your favourite drink?", "Quelle est ta boisson préférée ?"],
              ["P", "My favourite drink is juice!", "Ma boisson préférée, c'est le jus !"],
              ["Y", "My favourite drink is milk.", "Ma boisson préférée, c'est le lait.", "My favourite drink is {word}."],
            ],
          },
          {
            slug: "meals",
            title: "Le matin, le midi, le soir",
            words: ["breakfast", "lunch", "dinner"],
            scene: [
              ["F", "What do you have in the morning?", "Qu'est-ce que tu prends le matin ?"],
              ["P", "I have breakfast!", "Je prends le petit-déjeuner !"],
              ["F", "And at night?", "Et le soir ?"],
              ["Y", "I have dinner at night.", "Je dîne le soir."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-marche",
        title: "Le marché d'Accra",
        scene: [
          ["F", "What's your favourite food, Pio?", "Quel est ton plat préféré, Pio ?"],
          ["P", "Chicken and rice! And cookies!", "Le poulet et le riz ! Et les biscuits !"],
          ["F", "What's your favourite drink?", "Quelle est ta boisson préférée ?"],
          ["Y", "My favourite food is fish. I like juice!", "Mon plat préféré, c'est le poisson. J'aime le jus !", "My favourite food is {word}. I like {word}!"],
        ],
      },
    ],
  ],
};
