/**
 * ÉTAPE 3 : CM1-CM2, au Nigeria avec Tunde, puis à Londres (section 9).
 *
 * Le programme du ministère vise le passage en 6e. L'enfant parle plus
 * longtemps : au deuxième tour, il a souvent deux répliques à dire (deux « Y »).
 * Le ministère ne sépare pas le CM1 du CM2 : les deux tours suivent les mêmes
 * thèmes, le second avec des scènes plus longues.
 */

import type { StageSpec } from "./curriculum";

export const STAGE_3: StageSpec = {
  stage: 3,
  country: "Nigeria",
  friend: "Tunde",
  tourClasses: ["CM1", "CM2"],
  tours: [
    // ---------------------------------------------------------------- CM1
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "im-tunde",
            title: "Se présenter, dire comment on va",
            words: ["hello", "fine", "name"],
            scene: [
              ["F", "Hello! I'm Tunde. How are you?", "Bonjour ! Je suis Tunde. Comment vas-tu ?"],
              ["P", "I'm good, thanks! Nice to meet you, Tunde.", "Je vais bien, merci ! Enchanté, Tunde."],
              ["F", "Nice to meet you too. And you?", "Enchanté aussi. Et toi ?"],
              ["Y", "I'm fine, thank you. And you?", "Je vais bien, merci. Et toi ?"],
            ],
          },
          {
            slug: "where-do-you-live",
            title: "Où habites-tu ?",
            words: ["home", "friend"],
            scene: [
              ["F", "Where do you live, Pio?", "Où habites-tu, Pio ?"],
              ["P", "I live in Thiès. And you?", "J'habite à Thiès. Et toi ?"],
              ["F", "I live in Lagos.", "J'habite à Lagos."],
              ["Y", "I live in Kaolack.", "J'habite à Kaolack.", "I live in {place}."],
            ],
          },
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet",
        lessons: [
          {
            slug: "vowels",
            title: "Voyelles et consonnes",
            words: ["letters", "vowels", "consonants"],
            letters: "A-Z",
            spell: "Tunde",
            scene: [
              ["F", "A, E, I, O, U are vowels.", "A, E, I, O, U sont des voyelles."],
              ["P", "B, C, D are consonants!", "B, C, D sont des consonnes !"],
              ["Y", "A is a vowel.", "A est une voyelle."],
            ],
          },
          {
            slug: "spell-cities",
            title: "Épeler le nom d'une ville",
            words: ["alphabet"],
            spell: "Lagos",
            scene: [
              ["F", "How do you spell Lagos?", "Comment épelles-tu Lagos ?"],
              ["P", "L, A, G, O, S!", "L, A, G, O, S !"],
              ["F", "And Dakar? D, A, K, A, R.", "Et Dakar ? D, A, K, A, R."],
              ["Y", "L, A, G, O, S.", "L, A, G, O, S."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-club",
        title: "La carte de membre du club de Tunde",
        scene: [
          ["F", "Welcome to the English club! What's your name?", "Bienvenue au club d'anglais ! Comment tu t'appelles ?"],
          ["P", "My name is Pio. P, I, O. I live in Thiès.", "Je m'appelle Pio. P, I, O. J'habite à Thiès."],
          ["F", "How old are you?", "Quel âge as-tu ?"],
          ["Y", "My name is Awa. I'm ten.", "Je m'appelle Awa. J'ai dix ans.", "My name is {name}. I am {age}."],
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "classroom-language",
            title: "Ce que je fais en classe",
            words: ["clean", "go", "look", "listen"],
            game: "pioSays",
            scene: [
              ["F", "Clean the board, please!", "Nettoie le tableau, s'il te plaît !"],
              ["P", "Go to the door! Look at the window!", "Va à la porte ! Regarde la fenêtre !"],
              ["F", "What do you do?", "Qu'est-ce que tu fais ?"],
              ["Y", "I stand up. I sit down.", "Je me lève. Je m'assieds."],
            ],
          },
        ],
      },
      {
        key: "cadre",
        title: "Le cadre scolaire et familial",
        lessons: [
          {
            slug: "in-front-of",
            title: "Devant, entre, derrière",
            words: ["in-front-of", "between", "behind", "computer"],
            scene: [
              ["F", "Where is the computer?", "Où est l'ordinateur ?"],
              ["P", "It's between the window and the door.", "Il est entre la fenêtre et la porte."],
              ["Y", "It's in front of the board.", "Il est devant le tableau.", "It is in front of the {word}."],
            ],
          },
          {
            slug: "my-room",
            title: "Où est ta chambre ?",
            words: ["bathroom", "living-room", "bedroom", "next-to"],
            scene: [
              ["F", "Where is your room?", "Où est ta chambre ?"],
              ["P", "My room is next to the bathroom.", "Ma chambre est à côté de la salle de bain."],
              ["F", "And the kitchen?", "Et la cuisine ?"],
              ["Y", "The kitchen is next to the living room.", "La cuisine est à côté du salon.", "The kitchen is next to the {word}."],
            ],
          },
          {
            slug: "have-got",
            title: "Qui a une tablette ?",
            words: ["smartphone", "tablet", "computer"],
            scene: [
              ["F", "Who has got a tablet?", "Qui a une tablette ?"],
              ["P", "I've got a smartphone. And you?", "J'ai un téléphone. Et toi ?"],
              ["Y", "I have got a tablet.", "J'ai une tablette.", "I have got a {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-cartable",
        title: "Chercher le cartable perdu de Tunde",
        scene: [
          ["F", "Oh no! Where is my bag?", "Oh non ! Où est mon cartable ?"],
          ["P", "Is it behind the door? Is it under the desk?", "Il est derrière la porte ? Sous le pupitre ?"],
          ["F", "No! It's not in the classroom.", "Non ! Il n'est pas dans la classe."],
          ["Y", "It's in the living room, next to the computer.", "Il est dans le salon, à côté de l'ordinateur.", "It is in the {word}, next to the {word}."],
        ],
      },
      {
        key: "nombres",
        title: "Les nombres",
        lessons: [
          {
            slug: "count-100",
            title: "Compter jusqu'à 100",
            numbers: [0, 100],
            scene: [
              ["F", "Count with me: ten, twenty, thirty!", "Compte avec moi : dix, vingt, trente !"],
              ["P", "Forty, fifty, sixty!", "Quarante, cinquante, soixante !"],
              ["Y", "Seventy, eighty, ninety, one hundred!", "Soixante-dix, quatre-vingts, quatre-vingt-dix, cent !"],
            ],
          },
          {
            slug: "there-are",
            title: "Il y en a combien ?",
            numbers: [30, 100],
            scene: [
              ["F", "How many students are there?", "Combien d'élèves y a-t-il ?"],
              ["P", "There are thirty-five students.", "Il y a trente-cinq élèves."],
              ["F", "Count down: one hundred, ninety-nine, ninety-eight!", "Compte à rebours : cent, quatre-vingt-dix-neuf, quatre-vingt-dix-huit !"],
              ["Y", "There are forty students.", "Il y a quarante élèves.", "There are {number} students."],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "parents",
            title: "Les parents, le fils, la fille",
            words: ["parents", "son", "daughter"],
            scene: [
              ["F", "My parents have a son and a daughter.", "Mes parents ont un fils et une fille."],
              ["P", "That's you and your sister!", "C'est toi et ta sœur !"],
              ["Y", "My parents have two sons.", "Mes parents ont deux fils.", "My parents have {number} {word}."],
            ],
          },
          {
            slug: "fathers-name",
            title: "Comment s'appelle ton père ?",
            words: ["father", "mother"],
            scene: [
              ["F", "What's your father's name?", "Comment s'appelle ton père ?"],
              ["P", "My father's name is Ibrahima.", "Mon père s'appelle Ibrahima."],
              ["F", "And you? What's your father's name?", "Et toi ? Comment s'appelle ton père ?"],
              ["Y", "My father's name is Moussa.", "Mon père s'appelle Moussa.", "My father's name is {name}."],
            ],
          },
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "days",
            title: "Quel jour sommes-nous ?",
            words: ["monday", "wednesday", "thursday", "today"],
            scene: [
              ["F", "What's the day today?", "Quel jour sommes-nous ?"],
              ["P", "It's Wednesday.", "C'est mercredi."],
              ["Y", "It's Thursday.", "C'est jeudi.", "It is {word}."],
            ],
          },
          {
            slug: "my-day",
            title: "Les moments de ma journée",
            words: ["morning", "afternoon", "evening", "night"],
            scene: [
              ["F", "I go to school in the morning.", "Je vais à l'école le matin."],
              ["P", "I read in the evening.", "Je lis le soir."],
              ["Y", "I sleep at night.", "Je dors la nuit."],
            ],
          },
          {
            slug: "what-time",
            title: "Quelle heure est-il ?",
            words: ["oclock", "midday"],
            numbers: [1, 12],
            scene: [
              ["F", "What time is it?", "Quelle heure est-il ?"],
              ["P", "It's twelve o'clock.", "Il est midi."],
              ["Y", "It's three o'clock.", "Il est trois heures.", "It is {number} o'clock."],
            ],
          },
          {
            slug: "weather",
            title: "Le temps qu'il fait à Lagos",
            words: ["hot", "cold", "rainy", "windy", "cloudy"],
            scene: [
              ["F", "What's the weather like in Lagos?", "Quel temps fait-il à Lagos ?"],
              ["P", "It's hot and sunny!", "Il fait chaud et beau !"],
              ["Y", "It's rainy and cold.", "Il pleut et il fait froid.", "It is {word} and {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-semaine",
        title: "Le programme de la semaine de Tunde",
        scene: [
          ["F", "On Monday at eight o'clock, I go to school.", "Le lundi à huit heures, je vais à l'école."],
          ["P", "On Saturday it's the weekend! What's the weather like?", "Le samedi, c'est le week-end ! Quel temps fait-il ?"],
          ["F", "It's sunny. What time is it now?", "Il fait beau. Quelle heure est-il maintenant ?"],
          ["Y", "It's four o'clock. It's hot.", "Il est quatre heures. Il fait chaud.", "It is {number} o'clock. It is {word}."],
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "colours",
            title: "De quelle couleur est ton cartable ?",
            words: ["black", "blue", "green", "yellow"],
            scene: [
              ["F", "What colour is your bag?", "De quelle couleur est ton cartable ?"],
              ["P", "It's black. I have a blue pen.", "Il est noir. J'ai un stylo bleu."],
              ["Y", "I have a green pen.", "J'ai un stylo vert.", "I have a {word} pen."],
            ],
          },
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments et états",
        lessons: [
          {
            slug: "glad",
            title: "Content de te voir",
            words: ["happy", "sad", "glad", "angry"],
            scene: [
              ["F", "Are you angry, Tunde?", "Tu es en colère, Tunde ?"],
              ["P", "No, I'm glad to see you!", "Non, je suis content de te voir !"],
              ["Y", "I am happy today.", "Je suis content aujourd'hui.", "I am {word} today."],
            ],
          },
          {
            slug: "compliments",
            title: "Les compliments",
            words: ["beautiful", "smart", "welcome", "love"],
            scene: [
              ["F", "You are smart, Pio!", "Tu es malin, Pio !"],
              ["P", "Thank you!", "Merci !"],
              ["F", "You're welcome!", "De rien !"],
              ["Y", "I love my mum.", "J'aime ma maman.", "I love my {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-lettre",
        title: "La lettre d'amitié",
        scene: [
          ["F", "Let's write to our friends in London!", "Écrivons à nos amis de Londres !"],
          ["P", "Dear friends, I'm Pio. I live in Thiès. I'm happy!", "Chers amis, je suis Pio. J'habite à Thiès. Je suis content !"],
          ["F", "Now you! Three sentences.", "À toi ! Trois phrases."],
          ["Y", "My name is Awa. I live in Dakar. I love my family.", "Je m'appelle Awa. J'habite à Dakar. J'aime ma famille.", "My name is {name}. I live in {place}. I love my {word}."],
        ],
      },
      {
        key: "aliments",
        title: "Les aliments",
        lessons: [
          {
            slug: "cereals",
            title: "Le mil, le maïs, le pain",
            words: ["millet", "maize", "bread", "rice"],
            scene: [
              ["F", "What's this? It's millet.", "Qu'est-ce que c'est ? C'est du mil."],
              ["P", "And this is maize!", "Et ça, c'est du maïs !"],
              ["Y", "It's rice.", "C'est du riz.", "It is {word}."],
            ],
          },
          {
            slug: "meals",
            title: "Les repas de la journée",
            words: ["breakfast", "lunch", "dinner", "midday"],
            scene: [
              ["F", "What do you have for breakfast?", "Qu'est-ce que tu prends au petit-déjeuner ?"],
              ["P", "I have bread and tea. I have lunch at midday.", "Je prends du pain et du thé. Je déjeune à midi."],
              ["Y", "I have rice for lunch.", "Je mange du riz au déjeuner.", "I have {word} for lunch."],
            ],
          },
          {
            slug: "favourite",
            title: "Mes préférés",
            words: ["food", "drink", "smoothie", "juice"],
            scene: [
              ["F", "What's your favourite food?", "Quel est ton plat préféré ?"],
              ["P", "My favourite food is fish!", "Mon plat préféré, c'est le poisson !"],
              ["F", "And your favourite drink?", "Et ta boisson préférée ?"],
              ["Y", "My favourite drink is juice.", "Ma boisson préférée, c'est le jus.", "My favourite drink is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-londres",
        title: "Le voyage à Londres",
        scene: [
          ["F", "Welcome to London! It's cloudy and cold.", "Bienvenue à Londres ! Il fait nuageux et froid."],
          ["P", "What time is it? It's twelve o'clock. Lunch time!", "Quelle heure est-il ? Il est midi. C'est l'heure du déjeuner !"],
          ["F", "What's your favourite food?", "Quel est ton plat préféré ?"],
          ["Y", "My favourite food is rice. I'm hungry!", "Mon plat préféré, c'est le riz. J'ai faim !", "My favourite food is {word}. I am hungry!"],
        ],
      },
    ],

    // ---------------------------------------------------------------- CM2
    [
      {
        key: "contact",
        title: "Le contact social",
        lessons: [
          {
            slug: "new-friend",
            title: "Un nouvel ami à Lagos",
            words: ["hello", "friend", "fine"],
            scene: [
              ["F", "Good evening! This is my friend Chika.", "Bonsoir ! Voici mon amie Chika."],
              ["P", "Nice to meet you, Chika! How are you?", "Enchanté, Chika ! Comment vas-tu ?"],
              ["F", "I'm very well, thank you. What's your name?", "Je vais très bien, merci. Comment tu t'appelles ?"],
              ["Y", "My name is Awa.", "Je m'appelle Awa.", "My name is {name}."],
              ["F", "How are you today?", "Comment vas-tu aujourd'hui ?"],
              ["Y", "I'm fine, thank you. And you?", "Je vais bien, merci. Et toi ?"],
            ],
          },
          {
            slug: "my-town",
            title: "Ma ville, mon école",
            words: ["home", "school"],
            scene: [
              ["F", "Where do you live?", "Où habites-tu ?"],
              ["Y", "I live in Kolda.", "J'habite à Kolda.", "I live in {place}."],
              ["F", "Where is your school?", "Où est ton école ?"],
              ["Y", "My school is in Kolda.", "Mon école est à Kolda.", "My school is in {place}."],
              ["P", "See you, Chika!", "À bientôt, Chika !"],
            ],
          },
        ],
      },
      {
        key: "alphabet",
        title: "L'alphabet",
        lessons: [
          {
            slug: "alphabetical-order",
            title: "L'ordre alphabétique",
            words: ["alphabet", "letters"],
            letters: "A-Z",
            spell: "London",
            scene: [
              ["F", "Apple, banana, cat: A, B, C!", "Apple, banana, cat : A, B, C !"],
              ["P", "How do you spell London?", "Comment épelles-tu London ?"],
              ["F", "L, O, N, D, O, N.", "L, O, N, D, O, N."],
              ["Y", "L, O, N, D, O, N!", "L, O, N, D, O, N !"],
            ],
          },
          {
            slug: "spell-your-name",
            title: "Épeler son prénom et sa ville",
            words: ["name", "vowels"],
            spell: "Dakar",
            scene: [
              ["F", "Can you spell your name?", "Tu peux épeler ton prénom ?"],
              ["P", "P, I, O. Two vowels: I and O!", "P, I, O. Deux voyelles : I et O !"],
              ["F", "How do you spell Dakar?", "Comment épelles-tu Dakar ?"],
              ["Y", "D, A, K, A, R!", "D, A, K, A, R !"],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-club",
        title: "La carte de membre du club de Tunde",
        scene: [
          ["F", "Your club card! Name, town, age.", "Ta carte du club ! Prénom, ville, âge."],
          ["P", "What's your name? Where do you live?", "Comment tu t'appelles ? Où habites-tu ?"],
          ["Y", "My name is Awa. I live in Dakar.", "Je m'appelle Awa. J'habite à Dakar.", "My name is {name}. I live in {place}."],
          ["F", "How old are you?", "Quel âge as-tu ?"],
          ["Y", "I'm eleven.", "J'ai onze ans.", "I am {age}."],
        ],
      },
      {
        key: "consignes",
        title: "Les consignes",
        lessons: [
          {
            slug: "lead-the-game",
            title: "Je mène le jeu « Pio says »",
            words: ["listen", "look", "go", "clean", "raise-your-hand"],
            game: "pioSays",
            scene: [
              ["F", "Today you are the teacher!", "Aujourd'hui, c'est toi le maître !"],
              ["P", "Pio says: look at the board!", "Pio dit : regarde le tableau !"],
              ["Y", "Raise your hand, please!", "Lève la main, s'il te plaît !"],
              ["Y", "Go to the door!", "Va à la porte !"],
            ],
          },
        ],
      },
      {
        key: "cadre",
        title: "Le cadre scolaire et familial",
        lessons: [
          {
            slug: "where-are",
            title: "Où sont-ils ?",
            words: ["between", "in-front-of", "under", "on"],
            scene: [
              ["F", "Where are the books?", "Où sont les livres ?"],
              ["P", "They are on the desk, between the computer and the bag.", "Ils sont sur le pupitre, entre l'ordinateur et le cartable."],
              ["Y", "They are under the table.", "Ils sont sous la table.", "They are under the {word}."],
            ],
          },
          {
            slug: "at-home",
            title: "À la maison, à l'école",
            words: ["home", "bathroom", "kitchen"],
            scene: [
              ["F", "Are you at home?", "Tu es à la maison ?"],
              ["P", "Yes, I'm at home. I'm in the kitchen.", "Oui, je suis à la maison. Je suis dans la cuisine."],
              ["Y", "I'm at school.", "Je suis à l'école."],
              ["F", "Where is the bathroom?", "Où est la salle de bain ?"],
              ["Y", "It's next to the bedroom.", "Elle est à côté de la chambre.", "It is next to the {word}."],
            ],
          },
          {
            slug: "who-has-got",
            title: "Qui a… ?",
            words: ["tablet", "smartphone", "notebook"],
            scene: [
              ["F", "Who's got a notebook?", "Qui a un cahier ?"],
              ["P", "I've got a notebook and a tablet.", "J'ai un cahier et une tablette."],
              ["Y", "I have got a smartphone.", "J'ai un téléphone.", "I have got a {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-cartable",
        title: "Chercher le cartable perdu de Tunde",
        scene: [
          ["F", "Help! My bag is not here!", "Au secours ! Mon cartable n'est pas là !"],
          ["P", "Is it in the bathroom? Is it in front of the door?", "Il est dans la salle de bain ? Devant la porte ?"],
          ["Y", "Is it under the bed?", "Il est sous le lit ?", "Is it under the {word}?"],
          ["F", "Yes! Thank you!", "Oui ! Merci !"],
          ["Y", "You're welcome!", "De rien !"],
        ],
      },
      {
        key: "nombres",
        title: "Les nombres",
        lessons: [
          {
            slug: "count-down",
            title: "Compter à rebours",
            numbers: [0, 100],
            scene: [
              ["F", "Count down from one hundred!", "Compte à rebours depuis cent !"],
              ["P", "One hundred, ninety, eighty, seventy!", "Cent, quatre-vingt-dix, quatre-vingts, soixante-dix !"],
              ["Y", "Sixty, fifty, forty, thirty!", "Soixante, cinquante, quarante, trente !"],
            ],
          },
          {
            slug: "how-many",
            title: "Combien y a-t-il de… ?",
            numbers: [40, 100],
            scene: [
              ["F", "How many mangoes are there?", "Combien de mangues y a-t-il ?"],
              ["Y", "There are fifty mangoes.", "Il y a cinquante mangues.", "There are {number} mangoes."],
              ["F", "What is number seventy-two?", "Qu'est-ce que le numéro soixante-douze ?"],
              ["Y", "It's a book.", "C'est un livre.", "It is a {word}."],
            ],
          },
        ],
      },
      {
        key: "famille",
        title: "La famille",
        lessons: [
          {
            slug: "my-family",
            title: "Parler de ma famille",
            words: ["parents", "brother", "sister"],
            scene: [
              ["F", "How many brothers and sisters do you have?", "Combien de frères et sœurs as-tu ?"],
              ["Y", "I have two brothers and one sister.", "J'ai deux frères et une sœur.", "I have {number} brothers and {number} sister."],
              ["F", "How old is your brother?", "Quel âge a ton frère ?"],
              ["Y", "He is fourteen.", "Il a quatorze ans.", "He is {age}."],
            ],
          },
          {
            slug: "names",
            title: "Comment s'appellent-ils ?",
            words: ["son", "daughter", "mother"],
            scene: [
              ["F", "What's your mother's name?", "Comment s'appelle ta mère ?"],
              ["Y", "My mother's name is Coumba.", "Ma mère s'appelle Coumba.", "My mother's name is {name}."],
              ["P", "My parents have one son: me!", "Mes parents ont un fils : moi !"],
            ],
          },
        ],
      },
      {
        key: "temps",
        title: "Le temps",
        lessons: [
          {
            slug: "yesterday-tomorrow",
            title: "Hier et demain",
            words: ["yesterday", "tomorrow", "today"],
            scene: [
              ["F", "What day is it today?", "Quel jour sommes-nous ?"],
              ["Y", "Today is Tuesday.", "Aujourd'hui, c'est mardi.", "Today is {word}."],
              ["F", "And tomorrow?", "Et demain ?"],
              ["Y", "Tomorrow is Wednesday.", "Demain, c'est mercredi.", "Tomorrow is {word}."],
            ],
          },
          {
            slug: "my-routine",
            title: "Ma journée",
            words: ["morning", "afternoon", "evening", "night"],
            scene: [
              ["F", "What do you do in the morning?", "Qu'est-ce que tu fais le matin ?"],
              ["P", "I go to school in the morning and I play in the afternoon.", "Je vais à l'école le matin et je joue l'après-midi."],
              ["Y", "I go to school in the morning.", "Je vais à l'école le matin."],
            ],
          },
          {
            slug: "time",
            title: "L'heure",
            words: ["oclock", "midday"],
            numbers: [1, 12],
            scene: [
              ["F", "What time is it?", "Quelle heure est-il ?"],
              ["Y", "It's seven o'clock.", "Il est sept heures.", "It is {number} o'clock."],
              ["F", "What time is lunch?", "À quelle heure est le déjeuner ?"],
              ["Y", "At one o'clock.", "À une heure.", "At {number} o'clock."],
            ],
          },
          {
            slug: "weather-report",
            title: "Le bulletin météo",
            words: ["sunny", "cloudy", "rainy", "windy"],
            scene: [
              ["F", "Today, in Lagos, it's rainy and windy.", "Aujourd'hui, à Lagos, il pleut et il y a du vent."],
              ["P", "In Dakar, it's sunny and hot!", "À Dakar, il fait beau et chaud !"],
              ["Y", "In London, it's cloudy and cold.", "À Londres, il fait nuageux et froid.", "In {place}, it is {word} and {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-semaine",
        title: "Le programme de la semaine de Tunde",
        scene: [
          ["F", "What time do you go to school?", "À quelle heure vas-tu à l'école ?"],
          ["Y", "I go to school at eight o'clock.", "Je vais à l'école à huit heures.", "I go to school at {number} o'clock."],
          ["F", "What's the weather like today?", "Quel temps fait-il aujourd'hui ?"],
          ["Y", "It's sunny and hot.", "Il fait beau et chaud.", "It is {word} and {word}."],
        ],
      },
      {
        key: "couleurs",
        title: "Les couleurs",
        lessons: [
          {
            slug: "describe",
            title: "Décrire avec les couleurs",
            words: ["purple", "grey", "pink", "brown"],
            scene: [
              ["F", "My bag is grey and my pen is purple.", "Mon cartable est gris et mon stylo est violet."],
              ["P", "What colour is your notebook?", "De quelle couleur est ton cahier ?"],
              ["Y", "My notebook is pink.", "Mon cahier est rose.", "My notebook is {word}."],
            ],
          },
        ],
      },
      {
        key: "sentiments",
        title: "Les sentiments et états",
        lessons: [
          {
            slug: "feelings",
            title: "Dire ce que je ressens",
            words: ["tired", "sick", "glad", "happy"],
            scene: [
              ["F", "How do you feel today?", "Comment te sens-tu aujourd'hui ?"],
              ["Y", "I'm a bit tired.", "Je suis un peu fatigué.", "I am a bit {word}."],
              ["P", "Me too! But I'm glad to see you.", "Moi aussi ! Mais je suis content de te voir."],
              ["Y", "I'm happy too!", "Moi aussi, je suis content !", "I am {word} too!"],
            ],
          },
          {
            slug: "kind-words",
            title: "Les mots gentils",
            words: ["kind", "intelligent", "love", "welcome"],
            scene: [
              ["F", "You are very kind, Pio.", "Tu es très gentil, Pio."],
              ["P", "Thank you! You are intelligent.", "Merci ! Tu es intelligente."],
              ["Y", "I love my family.", "J'aime ma famille.", "I love my {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-lettre",
        title: "La lettre d'amitié",
        scene: [
          ["F", "Our letter to London! Tell them about you.", "Notre lettre pour Londres ! Parle-leur de toi."],
          ["Y", "Hello! My name is Awa and I'm eleven.", "Bonjour ! Je m'appelle Awa et j'ai onze ans.", "Hello! My name is {name} and I am {age}."],
          ["Y", "I have two brothers. My favourite colour is blue.", "J'ai deux frères. Ma couleur préférée, c'est le bleu.", "I have {number} brothers. My favourite colour is {word}."],
          ["P", "Great letter!", "Très belle lettre !"],
        ],
      },
      {
        key: "aliments",
        title: "Les aliments",
        lessons: [
          {
            slug: "market",
            title: "Au marché de Lagos",
            words: ["millet", "maize", "peanuts", "eggs"],
            scene: [
              ["F", "Do you like maize?", "Tu aimes le maïs ?"],
              ["Y", "Yes, I like maize.", "Oui, j'aime le maïs.", "Yes, I like {word}."],
              ["F", "And peanuts?", "Et les arachides ?"],
              ["Y", "No, I don't like peanuts.", "Non, je n'aime pas les arachides.", "No, I do not like {word}."],
            ],
          },
          {
            slug: "daily-meals",
            title: "Ce que je mange dans la journée",
            words: ["breakfast", "lunch", "dinner", "porridge"],
            scene: [
              ["F", "What do you have for breakfast?", "Qu'est-ce que tu prends au petit-déjeuner ?"],
              ["Y", "I have porridge for breakfast.", "Je prends de la bouillie au petit-déjeuner.", "I have {word} for breakfast."],
              ["F", "And for dinner?", "Et au dîner ?"],
              ["Y", "I have fish for dinner.", "Je mange du poisson au dîner.", "I have {word} for dinner."],
            ],
          },
          {
            slug: "my-favourites",
            title: "Mes préférés",
            words: ["food", "drink", "cookies", "tea"],
            scene: [
              ["F", "What's your favourite food and drink?", "Quels sont ton plat et ta boisson préférés ?"],
              ["Y", "My favourite food is chicken.", "Mon plat préféré, c'est le poulet.", "My favourite food is {word}."],
              ["Y", "My favourite drink is tea.", "Ma boisson préférée, c'est le thé.", "My favourite drink is {word}."],
            ],
          },
        ],
      },
      {
        party: true,
        slug: "fete-londres",
        title: "Le voyage à Londres",
        scene: [
          ["F", "We are in London! It's rainy today.", "Nous sommes à Londres ! Il pleut aujourd'hui."],
          ["P", "Look! A red bus! What time is it?", "Regarde ! Un bus rouge ! Quelle heure est-il ?"],
          ["Y", "It's one o'clock. I'm hungry!", "Il est une heure. J'ai faim !", "It is {number} o'clock. I am {word}!"],
          ["F", "What do you want for lunch?", "Qu'est-ce que tu veux pour le déjeuner ?"],
          ["Y", "Fish and rice, please!", "Du poisson et du riz, s'il te plaît !", "{word} and {word}, please!"],
        ],
      },
    ],
  ],
};
