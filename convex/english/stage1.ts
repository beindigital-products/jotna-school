/**
 * ÉTAPE 1 : CI-CP, en Gambie avec Lamin (docs/module-anglais.md, section 9).
 *
 * Tout à l'oral et à l'image : les lettres se reconnaissent et se récitent,
 * elles ne s'épellent pas encore. Les mots et les structures sont ceux du guide
 * pédagogique de la première étape du ministère.
 */

import type { StageSpec } from "./curriculum";

export const STAGE_1: StageSpec = {
  stage: 1,
  country: "The Gambia",
  friend: "Lamin",
  tourClasses: ["CI", "CP"],
  tours: [
    // ---------------------------------------------------------------- CI
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "hello",
            title: "Dire bonjour et au revoir",
            words: ["hello", "hi", "goodbye", "bye"],
            scene: [
              ["F", "Hello, Pio!", "Bonjour, Pio !"],
              ["P", "Hi, Lamin!", "Salut, Lamin !"],
              ["F", "Goodbye, Pio!", "Au revoir, Pio !"],
              ["Y", "Goodbye, Lamin!", "Au revoir, Lamin !"],
            ],
          },
          {
            slug: "good-morning",
            title: "Bonjour le matin, bonjour l'après-midi",
            words: ["good-morning", "good-afternoon", "see-you"],
            scene: [
              ["F", "Good morning, Pio!", "Bonjour, Pio ! (le matin)"],
              ["P", "Good morning, Lamin!", "Bonjour, Lamin !"],
              ["F", "See you!", "À bientôt !"],
              ["Y", "See you, Lamin!", "À bientôt, Lamin !"],
            ],
          },
          {
            slug: "my-name",
            title: "Je me présente",
            words: ["name", "fine"],
            scene: [
              ["F", "What's your name?", "Comment tu t'appelles ?"],
              ["P", "My name is Pio.", "Je m'appelle Pio."],
              ["F", "How are you?", "Comment vas-tu ?"],
              ["P", "I'm fine.", "Je vais bien."],
              ["F", "And you? What's your name?", "Et toi ? Comment tu t'appelles ?"],
              ["Y", "My name is Awa.", "Je m'appelle Awa.", "My name is {name}."],
            ],
          },
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "listen",
            title: "Écoute, lève-toi, assieds-toi",
            words: ["listen", "stand-up", "sit-down"],
            game: "pioSays",
            scene: [
              ["P", "Listen!", "Écoute !"],
              ["P", "Stand up!", "Lève-toi !"],
              ["F", "Sit down, Pio!", "Assieds-toi, Pio !"],
              ["Y", "Stand up, Lamin!", "Lève-toi, Lamin !"],
            ],
          },
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet",
        lessons: [
          {
            slug: "abc-a-m",
            title: "L'alphabet de A à M",
            letters: "A-M",
            scene: [
              ["P", "A, B, C, D, E, F, G!", "A, B, C, D, E, F, G !"],
              ["F", "H, I, J, K, L, M!", "H, I, J, K, L, M !"],
              ["Y", "A, B, C!", "A, B, C !"],
            ],
          },
          {
            slug: "abc-n-z",
            title: "L'alphabet de N à Z",
            letters: "N-Z",
            scene: [
              ["P", "N, O, P, Q, R, S, T!", "N, O, P, Q, R, S, T !"],
              ["F", "U, V, W, X, Y, Z!", "U, V, W, X, Y, Z !"],
              ["Y", "X, Y, Z!", "X, Y, Z !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ecole",
        title: "La rentrée à l'école de Lamin",
        scene: [
          ["F", "Good morning, Pio! Listen!", "Bonjour, Pio ! Écoute !"],
          ["P", "Good morning! A, B, C!", "Bonjour ! A, B, C !"],
          ["F", "Sit down, please!", "Assieds-toi, s'il te plaît !"],
          ["Y", "Hello! My name is Awa.", "Bonjour ! Je m'appelle Awa.", "Hello! My name is {name}."],
        ],
      },
      {
        key: "ecole",
        title: "Le cadre scolaire",
        lessons: [
          {
            slug: "classroom",
            title: "Dans ma classe",
            words: ["door", "window", "chair", "table", "pen"],
            scene: [
              ["F", "This is my school.", "Voici mon école."],
              ["P", "Look! A door, a window, a chair!", "Regarde ! Une porte, une fenêtre, une chaise !"],
              ["F", "What is it?", "Qu'est-ce que c'est ?"],
              ["Y", "It's a pen.", "C'est un stylo."],
            ],
          },
        ],
      },
      {
        key: "maison",
        title: "Le cadre familial",
        lessons: [
          {
            slug: "house",
            title: "Ma maison",
            words: ["house", "bedroom", "kitchen", "toilets"],
            scene: [
              ["F", "This is my house.", "Voici ma maison."],
              ["P", "Is it the kitchen?", "C'est la cuisine ?"],
              ["F", "Yes! And this is my bedroom.", "Oui ! Et voici ma chambre."],
              ["Y", "This is my house.", "Voici ma maison."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-maison",
        title: "Visite chez Lamin",
        scene: [
          ["F", "Hello, Pio! This is my house.", "Bonjour, Pio ! Voici ma maison."],
          ["P", "A door, a window! Is it the kitchen?", "Une porte, une fenêtre ! C'est la cuisine ?"],
          ["F", "No, it's my bedroom.", "Non, c'est ma chambre."],
          ["Y", "This is a chair.", "Voici une chaise.", "This is a {word}."],
        ],
      },
      {
        key: "corps",
        title: "Le corps humain",
        lessons: [
          {
            slug: "body",
            title: "La tête, les bras, les jambes",
            words: ["head", "arms", "legs"],
            game: "pioSays",
            scene: [
              ["P", "Touch your head!", "Touche ta tête !"],
              ["F", "Touch your arms!", "Touche tes bras !"],
              ["P", "Touch your legs!", "Touche tes jambes !"],
              ["Y", "This is my head.", "Voici ma tête."],
            ],
          },
        ],
      },
      {
        key: "nombres",
        title: "Les nombres",
        lessons: [
          {
            slug: "count-10",
            title: "Compter de 0 à 10",
            numbers: [0, 10],
            scene: [
              ["F", "One, two, three!", "Un, deux, trois !"],
              ["P", "Four, five, six!", "Quatre, cinq, six !"],
              ["Y", "Seven, eight, nine, ten!", "Sept, huit, neuf, dix !"],
            ],
          },
          {
            slug: "count-20",
            title: "Compter de 10 à 20",
            numbers: [10, 20],
            scene: [
              ["F", "Ten, eleven, twelve!", "Dix, onze, douze !"],
              ["P", "Fifteen, sixteen!", "Quinze, seize !"],
              ["Y", "Twenty!", "Vingt !"],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "how-old",
            title: "Mon âge, mon père, ma mère",
            words: ["mother", "father"],
            scene: [
              ["F", "This is my mother and my father.", "Voici ma mère et mon père."],
              ["P", "How old are you, Lamin?", "Quel âge as-tu, Lamin ?"],
              ["F", "I'm six. How old are you?", "J'ai six ans. Quel âge as-tu ?"],
              ["Y", "I'm six.", "J'ai six ans.", "I am {age}."],
            ],
          },
          {
            slug: "family",
            title: "Mon frère, ma sœur",
            words: ["sister", "brother"],
            scene: [
              ["F", "This is my sister.", "Voici ma sœur."],
              ["P", "And this is my brother!", "Et voici mon frère !"],
              ["F", "My mother's name is Fatou.", "Ma mère s'appelle Fatou."],
              ["Y", "This is my brother.", "Voici mon frère.", "This is my {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-anniversaire",
        title: "L'anniversaire de Lamin",
        scene: [
          ["F", "Today I'm seven!", "Aujourd'hui, j'ai sept ans !"],
          ["P", "One, two, three, four, five, six, seven!", "Un, deux, trois, quatre, cinq, six, sept !"],
          ["F", "This is my mother, my father, my sister.", "Voici ma mère, mon père, ma sœur."],
          ["Y", "Hello! I'm six.", "Bonjour ! J'ai six ans.", "Hello! I am {age}."],
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "days",
            title: "Les jours de la semaine",
            words: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
            scene: [
              ["F", "Today is Monday.", "Aujourd'hui, c'est lundi."],
              ["P", "Monday, Tuesday, Wednesday!", "Lundi, mardi, mercredi !"],
              ["F", "Thursday, Friday, Saturday, Sunday!", "Jeudi, vendredi, samedi, dimanche !"],
              ["Y", "Today is Monday.", "Aujourd'hui, c'est lundi.", "Today is {word}."],
            ],
          },
          {
            slug: "hot-cold",
            title: "Le matin, la nuit, il fait chaud",
            words: ["morning", "afternoon", "night", "hot", "cold"],
            scene: [
              ["F", "Good morning! It's hot.", "Bonjour ! Il fait chaud."],
              ["P", "Good afternoon! It's hot!", "Bonjour ! Il fait chaud !"],
              ["F", "Good night! It's cold.", "Bonne nuit ! Il fait froid."],
              ["Y", "It's hot.", "Il fait chaud.", "It is {word}."],
            ],
          },
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "colours",
            title: "Rouge, bleu, vert, jaune, noir",
            words: ["red", "blue", "green", "yellow", "black"],
            scene: [
              ["F", "Look! Red and blue.", "Regarde ! Rouge et bleu."],
              ["P", "Green and yellow!", "Vert et jaune !"],
              ["F", "What colour is it?", "C'est quelle couleur ?"],
              ["Y", "It's red.", "C'est rouge.", "It is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-pirogues",
        title: "La course de pirogues",
        scene: [
          ["F", "Today is Saturday! It's hot.", "Aujourd'hui, c'est samedi ! Il fait chaud."],
          ["P", "Look! A red boat and a blue boat!", "Regarde ! Un bateau rouge et un bateau bleu !"],
          ["F", "One, two, three, go!", "Un, deux, trois, partez !"],
          ["Y", "It's green!", "C'est vert !", "It is {word}."],
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments",
        lessons: [
          {
            slug: "happy",
            title: "Je suis content, j'aime ma maman",
            words: ["happy", "love", "mum", "dad"],
            scene: [
              ["F", "I'm happy!", "Je suis content !"],
              ["P", "I love my mum and my dad.", "J'aime ma maman et mon papa."],
              ["Y", "I'm happy!", "Je suis content !"],
            ],
          },
          {
            slug: "hungry",
            title: "J'ai faim, j'ai soif",
            words: ["hungry", "thirsty"],
            scene: [
              ["F", "I'm hungry!", "J'ai faim !"],
              ["P", "I'm thirsty!", "J'ai soif !"],
              ["Y", "I'm hungry.", "J'ai faim.", "I am {word}."],
            ],
          },
        ],
      },
      {
        key: "nourriture",
        title: "La nourriture",
        lessons: [
          {
            slug: "meals",
            title: "Les repas",
            words: ["breakfast", "lunch", "dinner"],
            scene: [
              ["F", "It's breakfast!", "C'est le petit-déjeuner !"],
              ["P", "And now, lunch!", "Et maintenant, le déjeuner !"],
              ["F", "Dinner at night.", "Le dîner, la nuit."],
              ["Y", "It's lunch!", "C'est le déjeuner !", "It is {word}."],
            ],
          },
          {
            slug: "i-like",
            title: "J'aime le riz",
            words: ["rice", "corn", "couscous", "water", "milk"],
            scene: [
              ["F", "I like rice.", "J'aime le riz."],
              ["P", "I like couscous and milk.", "J'aime le couscous et le lait."],
              ["F", "And corn? And water?", "Et le maïs ? Et l'eau ?"],
              ["Y", "I like rice.", "J'aime le riz.", "I like {word}."],
            ],
          },
          {
            slug: "fruits",
            title: "Les fruits",
            words: ["bananas", "oranges", "mangoes"],
            scene: [
              ["F", "I like bananas!", "J'aime les bananes !"],
              ["P", "I like mangoes and oranges!", "J'aime les mangues et les oranges !"],
              ["F", "Do you like mangoes?", "Tu aimes les mangues ?"],
              ["Y", "I like mangoes!", "J'aime les mangues !", "I like {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-marche",
        title: "Le marché de Banjul",
        scene: [
          ["F", "Good morning! Look: bananas, mangoes, oranges!", "Bonjour ! Regarde : des bananes, des mangues, des oranges !"],
          ["P", "I'm hungry! I like mangoes.", "J'ai faim ! J'aime les mangues."],
          ["F", "Thank you, Pio! Goodbye!", "Merci, Pio ! Au revoir !"],
          ["Y", "I like bananas. Goodbye!", "J'aime les bananes. Au revoir !", "I like {word}. Goodbye!"],
        ],
      },
    ],

    // ---------------------------------------------------------------- CP
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "how-are-you",
            title: "Comment vas-tu ?",
            words: ["good-evening", "fine", "thank-you"],
            scene: [
              ["F", "Good evening, Pio! How are you?", "Bonsoir, Pio ! Comment vas-tu ?"],
              ["P", "I'm fine, thank you. And you?", "Je vais bien, merci. Et toi ?"],
              ["F", "I'm okay!", "Ça va !"],
              ["Y", "I'm fine, thank you.", "Je vais bien, merci."],
            ],
          },
          {
            slug: "nice-to-meet-you",
            title: "Présenter un ami",
            words: ["friend"],
            scene: [
              ["F", "Pio, this is Awa. She is my friend.", "Pio, voici Awa. C'est mon amie."],
              ["P", "Nice to meet you, Awa!", "Enchanté, Awa !"],
              ["F", "Nice to meet you too!", "Enchantée aussi !"],
              ["Y", "Nice to meet you!", "Enchanté !"],
            ],
          },
          {
            slug: "i-live-in",
            title: "Où j'habite",
            words: ["home", "see-you"],
            scene: [
              ["F", "Where do you live?", "Où habites-tu ?"],
              ["P", "I live in Banjul.", "J'habite à Banjul."],
              ["F", "See you later!", "À plus tard !"],
              ["Y", "I live in Dakar.", "J'habite à Dakar.", "I live in {place}."],
            ],
          },
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "open-close",
            title: "Viens, ouvre, ferme, silence",
            words: ["come-here", "open", "close", "be-quiet"],
            game: "pioSays",
            scene: [
              ["P", "Come here, Lamin!", "Viens ici, Lamin !"],
              ["F", "Open the door!", "Ouvre la porte !"],
              ["P", "Close the window!", "Ferme la fenêtre !"],
              ["Y", "Be quiet, please!", "Silence, s'il te plaît !"],
            ],
          },
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet",
        lessons: [
          {
            slug: "say-letters",
            title: "Dire les lettres de A à M",
            letters: "A-M",
            scene: [
              ["F", "What letter is it?", "Quelle lettre est-ce ?"],
              ["P", "It's B!", "C'est B !"],
              ["Y", "It's M!", "C'est M !"],
            ],
          },
          {
            slug: "first-letter",
            title: "Les lettres de N à Z et la première lettre d'un mot",
            letters: "N-Z",
            scene: [
              ["F", "Pen. P, P, pen!", "Stylo. P, P, pen !"],
              ["P", "Table. T, T, table!", "Table. T, T, table !"],
              ["Y", "Nose. N, N, nose!", "Nez. N, N, nose !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-ecole",
        title: "La rentrée à l'école de Lamin",
        scene: [
          ["F", "Good morning! How are you?", "Bonjour ! Comment vas-tu ?"],
          ["P", "I'm fine, thank you! Come here, Awa!", "Je vais bien, merci ! Viens ici, Awa !"],
          ["F", "Nice to meet you, Awa!", "Enchanté, Awa !"],
          ["Y", "Nice to meet you! I live in Dakar.", "Enchanté ! J'habite à Dakar.", "Nice to meet you! I live in {place}."],
        ],
      },
      {
        key: "ecole",
        title: "Le cadre scolaire",
        lessons: [
          {
            slug: "board-desk",
            title: "Le tableau, le pupitre, le crayon",
            words: ["board", "desk", "pencil"],
            scene: [
              ["F", "Look at the board!", "Regarde le tableau !"],
              ["P", "My pencil is on the desk.", "Mon crayon est sur le pupitre."],
              ["F", "What is it?", "Qu'est-ce que c'est ?"],
              ["Y", "It's a pencil.", "C'est un crayon.", "It is a {word}."],
            ],
          },
        ],
      },
      {
        key: "maison",
        title: "Le cadre familial",
        lessons: [
          {
            slug: "living-room",
            title: "Le salon",
            words: ["living-room"],
            scene: [
              ["F", "Where is Pio?", "Où est Pio ?"],
              ["P", "I'm in the living room!", "Je suis dans le salon !"],
              ["F", "Where are you?", "Où es-tu ?"],
              ["Y", "I'm in the kitchen.", "Je suis dans la cuisine.", "I am in the {word}."],
            ],
          },
          {
            slug: "in-the-bedroom",
            title: "Dans la chambre",
            words: ["in", "bedroom", "kitchen"],
            scene: [
              ["F", "Is Lamin in the bedroom?", "Lamin est dans la chambre ?"],
              ["P", "No, he's in the kitchen!", "Non, il est dans la cuisine !"],
              ["Y", "In the bedroom!", "Dans la chambre !", "In the {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-maison",
        title: "Visite chez Lamin",
        scene: [
          ["F", "Welcome to my house!", "Bienvenue dans ma maison !"],
          ["P", "Is your pencil on the desk?", "Ton crayon est sur le pupitre ?"],
          ["F", "No, it's in the living room.", "Non, il est dans le salon."],
          ["Y", "I'm in the bedroom.", "Je suis dans la chambre.", "I am in the {word}."],
        ],
      },
      {
        key: "corps",
        title: "Le corps humain",
        lessons: [
          {
            slug: "face",
            title: "Les yeux, les oreilles, le nez, les mains",
            words: ["eyes", "ears", "nose", "hands", "fingers"],
            game: "pioSays",
            scene: [
              ["P", "Touch your nose!", "Touche ton nez !"],
              ["F", "Touch your ears!", "Touche tes oreilles !"],
              ["P", "Show me your hands!", "Montre-moi tes mains !"],
              ["Y", "These are my eyes.", "Ce sont mes yeux.", "These are my {word}."],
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
            title: "Combien ? De 0 à 20",
            numbers: [0, 20],
            scene: [
              ["F", "How many pens?", "Combien de stylos ?"],
              ["P", "Twelve pens!", "Douze stylos !"],
              ["F", "How many chairs?", "Combien de chaises ?"],
              ["Y", "Fifteen!", "Quinze !", "{number}"],
            ],
          },
          {
            slug: "count-50",
            title: "Compter jusqu'à 50",
            numbers: [20, 50],
            scene: [
              ["F", "Twenty, thirty, forty!", "Vingt, trente, quarante !"],
              ["P", "Fifty!", "Cinquante !"],
              ["Y", "Thirty!", "Trente !", "{number}"],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "who",
            title: "Qui est ton père ?",
            words: ["father", "mother"],
            scene: [
              ["F", "Who's your father?", "Qui est ton père ?"],
              ["P", "My father is Moussa.", "Mon père s'appelle Moussa."],
              ["F", "Who's your mother?", "Qui est ta mère ?"],
              ["Y", "My mother is Aminata.", "Ma mère s'appelle Aminata.", "My mother is {name}."],
            ],
          },
          {
            slug: "how-old-sister",
            title: "Quel âge a ta sœur ?",
            words: ["sister", "brother"],
            scene: [
              ["F", "How old is your sister?", "Quel âge a ta sœur ?"],
              ["P", "She is nine.", "Elle a neuf ans."],
              ["F", "How old are you?", "Quel âge as-tu ?"],
              ["Y", "I'm seven.", "J'ai sept ans.", "I am {age}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-anniversaire",
        title: "L'anniversaire de Lamin",
        scene: [
          ["F", "This is my brother. He is eight.", "Voici mon frère. Il a huit ans."],
          ["P", "Touch your nose! Twenty, thirty, forty!", "Touche ton nez ! Vingt, trente, quarante !"],
          ["F", "How old are you, Pio?", "Quel âge as-tu, Pio ?"],
          ["Y", "I'm seven. My father is Moussa.", "J'ai sept ans. Mon père s'appelle Moussa.", "I am {age}. My father is {name}."],
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "today",
            title: "Quel jour sommes-nous ?",
            words: ["today", "saturday", "sunday"],
            scene: [
              ["F", "What's the day today?", "Quel jour sommes-nous ?"],
              ["P", "It's Saturday!", "C'est samedi !"],
              ["F", "There are seven days in the week.", "Il y a sept jours dans la semaine."],
              ["Y", "Today is Monday.", "Aujourd'hui, c'est lundi.", "Today is {word}."],
            ],
          },
          {
            slug: "weather",
            title: "Quel temps fait-il ?",
            words: ["sunny", "windy"],
            scene: [
              ["F", "What's the weather like?", "Quel temps fait-il ?"],
              ["P", "It's sunny!", "Il fait beau !"],
              ["F", "It's windy!", "Il y a du vent !"],
              ["Y", "It's sunny.", "Il fait beau.", "It is {word}."],
            ],
          },
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "more-colours",
            title: "Blanc, rose, marron, orange",
            words: ["white", "pink", "brown", "orange-colour"],
            scene: [
              ["F", "What colour is the door?", "De quelle couleur est la porte ?"],
              ["P", "It's brown.", "Elle est marron."],
              ["F", "And the chair?", "Et la chaise ?"],
              ["Y", "It's pink.", "Elle est rose.", "It is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-pirogues",
        title: "La course de pirogues",
        scene: [
          ["F", "What's the weather like today?", "Quel temps fait-il aujourd'hui ?"],
          ["P", "It's sunny and windy!", "Il fait beau et il y a du vent !"],
          ["F", "Look! A white boat and a pink boat!", "Regarde ! Un bateau blanc et un bateau rose !"],
          ["Y", "It's Sunday. It's sunny!", "C'est dimanche. Il fait beau !", "It is {word}. It is sunny!"],
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments",
        lessons: [
          {
            slug: "sad-angry",
            title: "Triste, en colère, content",
            words: ["sad", "angry", "happy"],
            scene: [
              ["F", "Are you sad, Pio?", "Tu es triste, Pio ?"],
              ["P", "No, I'm happy!", "Non, je suis content !"],
              ["F", "Are you angry?", "Tu es en colère ?"],
              ["Y", "No, I'm happy!", "Non, je suis content !", "No, I am {word}!"],
            ],
          },
          {
            slug: "eat-drink",
            title: "Je mange, je bois",
            words: ["hungry", "thirsty"],
            scene: [
              ["F", "I'm hungry. I eat.", "J'ai faim. Je mange."],
              ["P", "I'm thirsty. I drink.", "J'ai soif. Je bois."],
              ["Y", "I'm thirsty. I drink.", "J'ai soif. Je bois."],
            ],
          },
        ],
      },
      {
        key: "nourriture",
        title: "La nourriture",
        lessons: [
          {
            slug: "fish-meat",
            title: "Le poisson, la viande",
            words: ["fish", "meat", "rice"],
            scene: [
              ["F", "I have rice and fish.", "J'ai du riz et du poisson."],
              ["P", "I like meat!", "J'aime la viande !"],
              ["Y", "I like fish.", "J'aime le poisson.", "I like {word}."],
            ],
          },
          {
            slug: "drinks",
            title: "Les boissons",
            words: ["juice", "coffee", "water", "milk"],
            scene: [
              ["F", "Water or milk?", "De l'eau ou du lait ?"],
              ["P", "Juice, please!", "Du jus, s'il te plaît !"],
              ["F", "Coffee? No, thank you!", "Du café ? Non, merci !"],
              ["Y", "Water, please!", "De l'eau, s'il te plaît !", "{word}, please!"],
            ],
          },
          {
            slug: "dont-like",
            title: "Je n'aime pas les citrons",
            words: ["lemons", "breakfast"],
            scene: [
              ["F", "I have breakfast in the morning.", "Je prends le petit-déjeuner le matin."],
              ["P", "I don't like lemons!", "Je n'aime pas les citrons !"],
              ["Y", "I don't like lemons.", "Je n'aime pas les citrons.", "I do not like {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-marche",
        title: "Le marché de Banjul",
        scene: [
          ["F", "Good afternoon! Are you hungry?", "Bonjour ! Tu as faim ?"],
          ["P", "Yes! Rice and fish, please! And juice!", "Oui ! Du riz et du poisson, s'il te plaît ! Et du jus !"],
          ["F", "Do you like lemons?", "Tu aimes les citrons ?"],
          ["Y", "I don't like lemons. I like mangoes!", "Je n'aime pas les citrons. J'aime les mangues !", "I do not like {word}. I like {word}!"],
        ],
      },
    ],
  ],
};
