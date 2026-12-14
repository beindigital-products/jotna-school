# Module « Anglais » : le programme

État : programme validé par le propriétaire le 4 décembre 2026 et codé le même
jour (section 15). Reste à faire relire par un professeur d'anglais. Ce document fixe ce
que l'enfant apprend, dans quel ordre, par quels jeux, et comment on le corrige
quand il parle ou épelle. Les décisions encore ouvertes sont à la section 11.

## 1. La demande

Le propriétaire veut un module de langues, en commençant par l'anglais :

- un programme complet, fondé sur le programme sénégalais d'anglais ;
- un vrai jeu, immersif, où l'enfant a envie de continuer ;
- un enfant qui ne se sent jamais dépassé ;
- comme pour l'arabe, l'enfant parle et on le corrige sur sa prononciation et
  sur la façon dont il épelle ;
- une correction ni trop dure ni trop souple, qui ne décourage pas.

## 2. Ce qui existe déjà, et ce que le module ajoute

**La matière « Anglais »** (`convex/programme/anglais.ts`, `docs/programme-anglais-v2.md`)
compte 51 thématiques et 145 paliers, du CI au CM2. Ce sont des exercices à
l'écran : choisir, relier, remettre dans l'ordre, écrire. La voix anglaise lit
les tuiles du CI et du CP. L'enfant n'y parle jamais.

**Le module « Arabe & Coran »** (`docs/module-arabe-coran.md`) a déjà tout ce
qu'il faut pour faire parler un enfant : la voix de Pio, le micro, la
transcription, un juge qui dit « juste », « presque » ou « pas encore », l'aide
qui monte à chaque essai (`pronounce-coach.tsx`), un chemin de jeu, un album
d'autocollants et une révision espacée.

**Le module « Anglais » prend la mécanique de l'arabe et le contenu du programme
sénégalais.** C'est un parcours oral : l'enfant écoute, répète, répond à Pio,
épelle à voix haute et joue des petites scènes. La matière reste ce qu'elle est :
les exercices écrits de l'école. Le catalogue des modules
(`convex/moduleCatalog.ts`) prévoit déjà un deuxième module ; ce sera celui-ci.

## 3. Le programme sénégalais

### Les sources

Le ministère de l'Éducation nationale a lancé l'anglais au préscolaire et à
l'élémentaire le 14 janvier 2025, d'abord dans plus de 600 classes pilotes. J'ai
lu quatre documents du ministère, sur des copies déposées par des enseignants :

- *Enseignement de l'anglais au préscolaire et à l'élémentaire : programmes et
  contenus* ([copie](https://fr.scribd.com/document/878673566/Programmes-Et-Contenus-Du-Prescolaire-Et-de-l-Elementaire)) ;
- *Guide pédagogique de la première étape*, CI-CP
  ([copie](https://fr.scribd.com/document/952591459/Guide-Elementaire-1er-Etape)) ;
- *Guide pédagogique de la deuxième étape*, CE1-CE2
  ([copie](https://fr.scribd.com/document/952591455/Guide-Elementaire-2e-Etape)) ;
- le guide de la troisième étape, CM1-CM2
  ([copie](https://fr.scribd.com/document/969242951/Ressources-Anglais-VF-1)).

Limite : ce sont des copies, pas le site du ministère. Il faut obtenir les
fichiers officiels auprès de la Direction de l'enseignement élémentaire avant de
publier le module.

### Ce que disent ces textes

1. **Trois étapes, les mêmes thèmes.** CI-CP, CE1-CE2, CM1-CM2. Chaque étape
   reprend les mêmes thèmes et va plus loin. Un élève qui commence l'anglais en
   CM1 n'est donc pas perdu : son étape repart des salutations et de l'alphabet.
2. **L'oral d'abord.** Le programme parle d'« activité langagière orale » :
   l'alphabet, les sons, le vocabulaire, des histoires et des contes.
3. **Une approche communicative et ludique.** Chants, comptines, jeux de rôle,
   « Simon says ». Le guide demande des supports courts et concrets, avec des
   gestes, des sons et des images : l'enfant apprend en faisant et en
   reproduisant.
4. **Une séance type** : rappel de ce qu'on sait, mise en situation, nouvelles
   structures, emploi en dialogue, petite évaluation. 30 minutes avec un maître.
5. **Des semaines d'intégration et de remédiation** toutes les quatre ou cinq
   semaines : on réutilise tout ce qui précède dans une situation nouvelle, et
   on reprend ce qui n'est pas acquis.
6. **Une prononciation surveillée.** Le maître veille à ce que les mots et les
   sons soient bien prononcés.

### Les thèmes, dans l'ordre du ministère

| Thème | CI-CP | CE1-CE2 | CM1-CM2 |
| --- | --- | --- | --- |
| Le contact social | saluer, se présenter, présenter quelqu'un, prendre congé | + dire où on habite, « he/she is my friend » | + dire comment on va |
| La courtoisie | | merci, pardon, s'il te plaît | |
| L'alphabet | réciter de A à M, puis de N à Z, la chanson | identifier, prononcer, épeler des prénoms et des mots | voyelles et consonnes, utiliser les lettres |
| Les consignes | les exécuter | les exécuter et les faire exécuter | les donner soi-même |
| Le cadre scolaire | objets de la classe | lieux de l'école, se situer | se situer, situer un objet |
| Le cadre familial | pièces de la maison | se situer dans la maison | « I have got », « Where is…? » |
| Le corps humain | tête, bras, jambes, puis yeux, nez, mains… | | |
| Les nombres | 0 à 20 (CI), 0 à 50 (CP) | 0 à 30 (CE1), 0 à 50 (CE2) | 0 à 100, et compter à rebours |
| La famille | l'âge, père, mère, frère, sœur | garçon, fille, cousin, tante, oncle | fils, fille, parents |
| Le temps | jours, moments de la journée, chaud ou froid | + hier, aujourd'hui, demain, la météo | + l'heure |
| Les couleurs | six, puis neuf | + violet, gris, la couleur préférée | |
| Les sentiments et états | content, triste, en colère, faim, soif | + malade, fatigué, compliments | |
| La nourriture | repas, céréales, boissons, « I like » | + arachides, œufs, bouillie, plat préféré | + mil, maïs |

Le module suit ces thèmes et leur ordre. Il n'ajoute aucune grammaire que le
programme ne demande pas : pas de temps du passé, pas de comparatifs. Ces
notions restent dans la matière « Anglais ».

## 4. Les règles du module

1. **L'enfant entend avant de parler, parle avant de lire.** Chaque mot arrive
   par la voix et l'image. L'écrit vient avec l'épellation, à partir de la
   deuxième étape.
2. **Cinq mots nouveaux au plus par leçon.** Le reste de la leçon réutilise ce
   qui est déjà connu.
3. **Une leçon dure de 5 à 8 minutes.** Un enfant seul devant un écran tient
   moins longtemps qu'en classe avec un maître. Une leçon du module correspond à
   un morceau d'une séance du ministère, pas à une séance entière.
4. **Toujours une image.** Toute tuile qui nomme une chose montre son image et
   garde son nom écrit, à toutes les étapes. La règle du projet ne l'impose
   qu'en CI ; ici, l'image porte le sens du mot, donc elle reste partout.
5. **On ne dit jamais « faux ».** Comme pour l'arabe, l'aide monte d'un cran à
   chaque essai, et l'enfant finit toujours la leçon (section 7).
6. **Pas de vie perdue, pas de chrono, pas de classement.** Ce sont les règles
   de l'économie du jeu (`docs/economie-du-jeu.md`).
7. **Ce qui n'est pas acquis revient.** Un mot raté revient dans la leçon de
   fête qui suit, puis en révision espacée (section 8).
8. **Le français recule à mesure que l'anglais avance** (section 6).

## 5. Le déroulé d'une leçon

Il suit la séance type du guide du ministère, en version courte.

| Moment | Ce que fait l'enfant | Durée |
| --- | --- | --- |
| 1. Hello! | Pio le salue en anglais, l'enfant répond au micro. C'est le rituel d'ouverture, il réemploie le premier thème. | 20 s |
| 2. La scène | Une petite scène illustrée : Pio et un ami se parlent avec la structure du jour (« What's your name? » « My name is Lamin. »). L'enfant écoute et peut toucher chaque bulle pour la réentendre. | 1 min |
| 3. Les mots | Trois à cinq mots nouveaux, chacun avec son image et sa voix. L'enfant touche pour réentendre. | 1 min |
| 4. Jouer en écoutant | Deux jeux d'écoute, sans micro (jeux 1 à 4 ci-dessous). | 2 min |
| 5. À toi de parler | Répéter après Pio, puis répondre à Pio. | 2 min |
| 6. Petit défi | Trois questions qui mélangent écoute et parole. Ce sont elles qui donnent les étoiles. | 1 min |
| 7. Mon album | Les mots du jour deviennent des autocollants. Étoiles et cauris. | 20 s |

**La leçon de fête** ferme chaque bloc de thèmes. Elle remplace la semaine
d'intégration du ministère. Pas de mot nouveau : une scène plus longue (le
marché, la cour de l'école, l'anniversaire d'un ami) où l'enfant réemploie tout
le bloc, et les mots restés « pas encore » qui reviennent. Elle rapporte un
autocollant spécial.

### Les jeux

Un catalogue fermé, comme les gabarits de la matière.

**Écouter, sans micro**

1. **Les ballons.** Pio dit un mot, l'enfant éclate le bon ballon parmi trois.
   Repris tel quel du module arabe.
2. **Pio says.** Le « Simon says » du guide. Pio dit « Pio says: touch your
   nose! », l'enfant touche le nez sur le dessin. Sans « Pio says », il ne faut
   rien toucher. Pour le corps, les consignes, les objets de la classe.
3. **Écoute et range.** Pio dit un mot, l'enfant le glisse dans la bonne pièce
   de la maison, le bon repas, la bonne couleur.
4. **L'histoire en images.** Trois images à remettre dans l'ordre pendant que
   Pio raconte (« First… After… Last… »). C'est l'objectif de compréhension à
   l'audition du programme.

**Parler, au micro**

5. **Répète après Pio.** Un mot, puis une phrase courte.
6. **Réponds à Pio.** Pio pose une question de la scène, l'enfant répond.
   La réponse a une partie libre : « My name is ___ », « I live in ___ »,
   « I'm ___ » (l'âge).
7. **Qu'est-ce que c'est ?** Une image, l'enfant la nomme : « It's a pencil. »
8. **Le jeu de rôle.** L'enfant joue un personnage de la scène, Pio joue
   l'autre. Deux à quatre répliques. Seulement en fête et à partir de la
   deuxième étape.
9. **Chante avec Pio.** La chanson de l'alphabet, les jours de la semaine,
   « Head, shoulders, knees and toes ». L'enfant chante ; rien n'est noté.

**Épeler**

10. **Épelle à voix haute.** « Can you spell it? » L'enfant dit les lettres une
    à une. Le juge les compare une à une (section 7).
11. **Les lettres à toucher.** L'enfant touche les lettres dans l'ordre pendant
    que Pio les dit. Pour ceux qui ne peuvent pas parler (pas de micro, classe
    bruyante).
12. **Écoute l'épellation.** Pio épelle, l'enfant choisit le mot parmi trois
    images.

## 6. L'immersion : le français recule

| Étape | Ce que dit Pio |
| --- | --- |
| CI-CP | La consigne en français, puis la phrase en anglais. Une fois le thème « consignes » appris, Pio dit « Listen! », « Your turn! », « Again! » en anglais, avec un pictogramme. |
| CE1-CE2 | Les consignes en anglais, avec le pictogramme. Un bouton « En français ? » redit la consigne en français. |
| CM1-CM2 | Tout en anglais. Le bouton « En français ? » reste. |

Les consignes anglaises viennent toutes du thème « Le langage des consignes ».
L'enfant les a donc apprises avant de les entendre ailleurs dans le module. La
matière « Anglais » garde ses consignes en français : cette règle ne change pas.

**Le décor.** Je propose un chemin de jeu, « Le voyage de Pio », sur la même
mécanique que le chemin du Coran (`GameMap`). Pio part de son village et voyage
dans des pays où l'on parle anglais. Chaque étape a un ami qui ne parle
qu'anglais et qui joue dans les scènes :

| Étape | Pays | Ami de Pio |
| --- | --- | --- |
| CI-CP | La Gambie, le voisin : Banjul, le fleuve, le bac | Lamin |
| CE1-CE2 | Le Ghana : Accra, le marché, la plage | Ama |
| CM1-CM2 | Le Nigeria, puis Londres pour la fin | Tunde |

La Gambie d'abord, parce qu'elle est à côté et que beaucoup d'enfants en ont
entendu parler. Les pays et les prénoms sont une proposition (section 11).
Comme pour le Coran, aucune image du décor ne porte de texte.

## 7. Corriger sans décourager

Le juge doit être assez exigeant pour que l'enfant progresse, et assez souple
pour qu'il ait envie de revenir.

### Trois verdicts, jamais « faux »

| Verdict | Quand | Ce que fait Pio |
| --- | --- | --- |
| **Bravo** | Pio a compris ce que l'enfant devait dire. | Il félicite, avec une phrase qui change à chaque fois (« Great! », « Well done! », « Super, c'est ça ! »). |
| **Presque** | Pio a compris le mot, mais un son ou une lettre est à travailler. | Il dit ce qui était bien, puis donne un seul conseil. |
| **Pas encore** | Pio n'a pas compris. | Il redit le modèle et propose de réessayer. |

### Ce qu'on juge, et ce qu'on ne juge pas

**On juge ce qui change le sens.** « Hello » sans le h reste compréhensible :
c'est « presque », jamais « pas encore ». « Sister » à la place de « brother »
change le sens : c'est « pas encore ».

**On ne juge pas l'accent.** Un accent sénégalais ou français est accepté. On ne
juge pas non plus l'intonation, ni la différence entre l'anglais britannique et
l'américain (« zed » et « zee » sont tous deux justes pour Z).

**Dans une phrase, on juge les mots clés.** Pour « This is my mother », les mots
clés sont « this », « my », « mother ». Les petits mots avalés ne comptent pas
aux deux premières étapes.

**Les formes courtes valent les formes longues.** « I'm » et « I am », « It's » et
« It is », « 7 » et « seven ».

**La partie libre d'une réponse est acceptée si elle est plausible.** N'importe
quel prénom après « My name is », n'importe quelle ville après « I live in », un
âge entre 4 et 15.

### L'épellation : stricte sur les lettres, souple sur la façon

Une lettre est juste ou elle ne l'est pas : c'est ce qu'on apprend. Mais on ne
pénalise pas les pauses, les hésitations, « capital A », ni une lettre redite
pour se corriger.

Le juge rend le mot lettre par lettre. L'écran montre les lettres justes en vert
et la première lettre à reprendre entourée, puis Pio dit : « Presque ! Écoute la
troisième lettre : W, double you. » Il ne parle que d'une lettre à la fois.

Le piège le plus fréquent est le nom français de la lettre : un enfant qui dit
« a » à la française pour A n'a pas dit la lettre anglaise. C'est « presque », avec le
conseil du nom anglais. Le juge doit savoir lire ce que la transcription renvoie
pour chaque lettre (« bee » pour B, « see » ou « sea » pour C, « why » pour Y,
« double you » pour W). Il faut le tester sur de vraies voix d'enfants avant de
s'y fier (section 10).

### Plus exigeant d'étape en étape

| Étape | « Presque » | Ce qui est jugé dans une phrase |
| --- | --- | --- |
| CI-CP | compte comme réussi | le mot clé seul |
| CE1-CE2 | compte comme réussi, Pio redit le modèle une fois | les mots clés |
| CM1-CM2 | demande un essai de plus, puis compte comme réussi | toute la structure |

Les seuils chiffrés du juge sont un premier réglage, à ajuster sur de vrais
enregistrements. Point de départ : ceux de l'arabe (`PRONUNCIATION_OK = 0.7`,
`PRONUNCIATION_CLOSE = 0.4`, `convex/arabic/matching.ts`).

### L'aide qui monte à chaque essai

La même échelle que le module arabe :

1. **Premier essai manqué** : « Parle un peu plus fort, près du micro », et Pio
   redit le mot.
2. **Deuxième essai manqué** : Pio redit le mot lentement, découpé (« hel-lo »),
   et donne le conseil du son.
3. **Troisième essai** : « Tu progresses, on le redira plus tard. » L'enfant
   continue. Le mot part dans la liste des mots à revoir.

Les étoiles se comptent sur le premier essai, comme pour l'arabe. Un essai
manqué ne bloque jamais la leçon.

### Les conseils de Pio

Un catalogue fermé de conseils courts, dits en français, un seul par essai. Ce
sont les pièges des francophones déjà listés pour la matière
(`docs/programme-anglais-v2.md`, section 6) :

- le h de « hello », « house », « hat » : on souffle, comme sur une vitre ;
- les noms des lettres : A se dit « eï », E « i », I « aï », G « djî », J
  « djeï », R « ar », U « you », W « double you », Y « waï » ;
- le th de « three », « thank you », « mother » : la langue entre les dents.
  Ce conseil ne sort qu'en CM ; avant, « tree » pour « three » vaut « presque »
  sans commentaire ;
- le s du pluriel qu'on entend : « two brothers ».

### Quand il n'y a pas de micro

Le module marche sans micro. Les étapes de parole deviennent un entraînement :
l'enfant s'enregistre, réécoute sa voix, puis écoute Pio. Rien n'est noté. Le
jeu 11 remplace l'épellation à voix haute. L'enfant finit la leçon ; seuls les
autocollants dorés, gagnés au micro, ne tombent pas.

### La voix de l'enfant

Même règle que pour l'arabe : l'audio part en transcription et n'est gardé
nulle part, la transcription non plus. La base garde la date, l'exercice et le
verdict. Un plafond de transcriptions par enfant et par jour borne la dépense
(80 pour l'arabe).

## 8. Revoir sans s'ennuyer

**La leçon de fête** reprend les mots « pas encore » de son bloc.

**Les mots reviennent.** Chaque mot appris porte un échelon, comme les sourates
du module arabe : il revient après 1, 3, 7, 16 puis 35 jours. Une réussite le
fait monter, un échec le fait descendre d'un cran, jamais à zéro. Les mots dus
ouvrent la leçon du jour, sous la forme d'un jeu de ballons de 30 secondes.

**L'album « My word book ».** Chaque mot appris y devient un autocollant :
l'image, le mot, la voix. L'enfant peut feuilleter et réécouter. Les
autocollants dorés sont ceux des mots dits « Bravo » au micro.

**L'économie du jeu.** Le module verse des étoiles et des cauris par les mêmes
règles que les paliers (`convex/economyRules.ts`). Une leçon finie compte pour le
coffre du jour.

## 9. Le programme, étape par étape

Chaque étape se joue en deux tours. Le premier tour correspond à la première
année de l'étape (CI, CE1, CM1), le deuxième à la seconde (CP, CE2, CM2). Le
deuxième tour reprend les mêmes thèmes avec le contenu de la seconde année, comme
le fait le ministère. La colonne « Leçons » donne le nombre de leçons du premier
tour, puis du deuxième.

Les mots et les structures sont ceux des documents du ministère. Ils forment une
liste fermée : une leçon n'emploie rien d'autre que les mots de son thème et des
thèmes précédents.

### Étape 1 : CI-CP, en Gambie avec Lamin

Pas d'écrit à lire : la voix et l'image. Les lettres se reconnaissent et se
récitent, elles ne s'épellent pas encore.

| # | Thème | Premier tour (CI) | Deuxième tour (CP) | Leçons |
| --- | --- | --- | --- | --- |
| 1 | Le contact social | Hello, Hi, Good morning, Good afternoon ; How are you? I'm fine ; My name is…, I'm… ; This is + prénom ; Goodbye, Bye, See you | + Good evening ; I'm fine, good, well, okay, And you? ; Nice to meet you (too) ; I live in… ; See you later | 3 + 3 |
| 2 | Les consignes | listen, stand up, sit down | + come here, open, close, be quiet | 1 + 1 |
| 3 | L'alphabet | de A à M, puis de N à Z ; la chanson ; reconnaître une lettre à l'oreille | + dire une lettre qu'on voit ; la première lettre d'un mot connu | 2 + 2 |
| | **Fête 1** : la rentrée à l'école de Lamin | | | 1 + 1 |
| 4 | Le cadre scolaire | school, classroom, door, window, chair, table, pen | + board, desk, pencil | 1 + 1 |
| 5 | Le cadre familial | house, room, bedroom, kitchen, toilets | + living room ; In the bedroom, in the kitchen | 1 + 2 |
| | **Fête 2** : visite chez Lamin | | | 1 + 1 |
| 6 | Le corps humain | head, arms, legs | + eyes, ears, nose, hands, fingers | 1 + 1 |
| 7 | Les nombres | de 0 à 10, puis de 10 à 20 | de 0 à 20, puis de 20 à 50 | 2 + 2 |
| 8 | La famille | How old are you? I'm 6 ; mother, father, sister, brother ; My mother's… | + Who's your father? ; My sister's… | 2 + 2 |
| | **Fête 3** : l'anniversaire de Lamin | | | 1 + 1 |
| 9 | Le temps | les sept jours ; Today is… ; morning, afternoon, night ; It's hot, It's cold | + What's the day today? ; There are 7 days in the week ; sunny, windy ; What's the weather like? | 2 + 2 |
| 10 | Les couleurs | black, white, green, yellow, red, blue | + pink, brown, orange | 1 + 1 |
| | **Fête 4** : la course de pirogues | | | 1 + 1 |
| 11 | Les sentiments | I'm happy ; I love my dad, my mum ; I'm hungry, I'm thirsty | + sad, angry ; I eat, I drink | 2 + 2 |
| 12 | La nourriture | breakfast, lunch, dinner ; rice, corn, couscous ; water, milk ; I like bananas, oranges, mangoes | + fish, meat ; juice, coffee ; I have breakfast in the morning ; I don't like lemons | 3 + 3 |
| | **Grande fête** : le marché de Banjul | | | 1 + 1 |

Total : 26 leçons au premier tour, 27 au deuxième.

### Étape 2 : CE1-CE2, au Ghana avec Ama

L'écrit arrive avec l'épellation : l'enfant voit les mots qu'il sait déjà dire.

| # | Thème | Premier tour (CE1) | Deuxième tour (CE2) | Leçons |
| --- | --- | --- | --- | --- |
| 1 | Le contact social | Hello, Good morning, afternoon, evening ; My name is…, How are you? ; This is…, he is my friend, she is my friend ; Nice to meet you ; Where do you live? I live in… ; Goodbye, See you, Good night | les mêmes, en dialogue plus long | 2 + 2 |
| 2 | La courtoisie | Thanks, Thank you, You're welcome, No problem ; I'm sorry, Sorry, Please | + Thank you too | 1 + 1 |
| | **Fête 1** : Ama arrive à l'école | | | 1 + 1 |
| 3 | L'alphabet et l'épellation | les 26 lettres, dites et reconnues ; épeler son prénom et des prénoms courts | épeler des mots connus (cat, red, rice, milk…) ; How do you spell…? | 2 + 2 |
| 4 | Les consignes | open, close your book, the door, the window ; listen ; be quiet, stop talking ; repeat, again ; stand up, sit down ; raise your hand | + l'enfant donne la consigne à Pio, qui l'exécute | 1 + 1 |
| | **Fête 2** : « Ama says », le grand jeu des consignes | | | 1 + 1 |
| 5 | Le cadre scolaire et familial | classroom, school, schoolyard, toilets ; book, notebook, pen, pencil, board, desk, chalk, bucket, sponge, bag ; behind, next to, between, in ; house, bedroom, living room, kitchen ; This is a…, It's a… | + eraser, ruler, pencil sharpener ; on, under ; I'm in the classroom | 3 + 3 |
| 6 | Les nombres | de 21 à 30 ; How many… are there? There are… ; What is number 23? | de 31 à 50 | 2 + 2 |
| 7 | La famille | boy, girl, woman, man ; I'm a boy, I'm a girl ; How old are you? I'm 8 ; He is…, She is… ; father, mother, sister, brother ; How many brothers do you have? I have… | + cousin, aunt, uncle | 2 + 2 |
| | **Fête 3** : la famille d'Ama | | | 1 + 1 |
| 8 | Le temps | les jours ; How many days are there in a week? ; morning, afternoon, evening, at night ; hot, cold, sunny, windy ; yesterday, today, tomorrow ; the weekend | + cloudy, rainy ; What day was it yesterday? ; What days do you go to school? | 3 + 3 |
| | **Fête 4** : la semaine d'Ama | | | 1 + 1 |
| 9 | Les sentiments et états | How are you? How do you feel? ; I'm fine, I'm not very well, I'm sick, sad, tired ; happy, glad, angry ; You are kind, nice, smart, Thank you ; I love my brother ; hungry, thirsty | + beautiful, handsome, pretty, intelligent | 3 + 3 |
| 10 | Les couleurs | green, yellow, red, black, white, blue, pink, brown ; What colour is…? It's… ; I have a blue pen | + purple, grey ; What's your favourite colour? | 1 + 1 |
| | **Fête 5** : la fête des couleurs | | | 1 + 1 |
| 11 | Les aliments | rice, corn, bread, peanuts, fish, chicken, meat, eggs, porridge ; milk, coffee, water, tea ; What do you have for breakfast? ; What food do you like? I like…, I don't like… | + What's your favourite food? ; cookies | 3 + 3 |
| | **Grande fête** : le marché d'Accra | | | 1 + 1 |

Total : 29 leçons par tour.

### Étape 3 : CM1-CM2, au Nigeria avec Tunde, puis à Londres

Le programme vise à préparer le passage en 6e. L'enfant parle plus longtemps,
pose les questions lui-même et joue des rôles. Le ministère ne sépare pas le
CM1 du CM2 : le deuxième tour reprend les mêmes thèmes avec des scènes plus
longues, où l'enfant parle davantage que Pio.

| # | Thème | Contenu (les deux tours) | Leçons |
| --- | --- | --- | --- |
| 1 | Le contact social | My name is…, I'm… ; How are you? I'm fine, good, well, okay ; Nice to meet you ; This is… ; Where do you live? I live in Thiès ; Good morning, afternoon, evening ; Goodbye, See you, Good night | 2 + 2 |
| 2 | L'alphabet | letters, alphabet, vowels, consonants ; épeler des mots et des noms de villes ; ranger trois mots par ordre alphabétique | 2 + 2 |
| | **Fête 1** : la carte de membre du club de Tunde (nom, ville, âge, épelés) | | 1 + 1 |
| 3 | Les consignes | listen, stand up, sit down, come, go, open, close, clean, raise, keep quiet ; I stand up, I sit down (dire ce qu'on fait) ; l'enfant mène le jeu « Pio says » | 1 + 1 |
| 4 | Le cadre scolaire et familial | in, at, on, under, behind, next to, between, in front of ; room, house, bedroom, living room, kitchen, bathroom ; board, chair, table, desk, window, door, sponge, chalk, pen, pencil, ruler, notebook, computer, smartphone, tablet ; I have got, I've got ; Who has got…? ; Where is…? Where are…? It is…, They are… ; I'm at home, I'm at school ; My school is in… | 3 + 3 |
| | **Fête 2** : chercher le cartable perdu de Tunde | | 1 + 1 |
| 5 | Les nombres | de 0 à 100, puis à rebours de 100 à 0 ; How many…? There is…, There are… ; What is number four? | 2 + 2 |
| 6 | La famille | How old are you? I'm 12 ; parents, father, dad, mother, mum, brother, sister, son, daughter ; How many sisters do you have? ; What's your father's name? | 2 + 2 |
| 7 | Le temps | les jours ; morning, afternoon, evening, night ; yesterday, today, tomorrow ; What time is it? It's twelve o'clock ; What's the weather like? hot, cold, rainy, windy, cloudy | 4 + 4 |
| | **Fête 3** : le programme de la semaine de Tunde | | 1 + 1 |
| 8 | Les couleurs | What colour is…? It's… ; I have a blue pen ; green, yellow, red, black, white, blue, pink, brown | 1 + 1 |
| 9 | Les sentiments et états | happy, sad, glad, angry ; You are beautiful, smart ; You're welcome ; I love my dad ; I'm hungry, I'm thirsty | 2 + 2 |
| | **Fête 4** : la lettre d'amitié (dire trois phrases sur soi) | | 1 + 1 |
| 10 | Les aliments | rice, millet, maize, bread ; breakfast, lunch, dinner ; water, milk, coffee, juice ; What do you have for breakfast? ; What's your favourite food? My favourite food is… ; I have lunch at midday ; I like…, I don't like… | 3 + 3 |
| | **Grande fête** : le voyage à Londres, toute l'étape en une journée | | 1 + 1 |

Total : 27 leçons par tour.

### En tout

| Étape | Leçons | Durée de jeu, à 6 minutes la leçon |
| --- | --- | --- |
| CI-CP | 53 | 5 h 18 |
| CE1-CE2 | 58 | 5 h 48 |
| CM1-CM2 | 54 | 5 h 24 |
| **Total** | **165** | **16 h 30** |

Ces durées ne comptent ni les révisions ni les leçons rejouées.

### Qui commence où

Un enfant commence au début de l'étape de sa classe : un CE2 commence au premier
tour de l'étape 2. Comme le ministère, on part du principe qu'il découvre
l'anglais. Il peut redescendre dans une étape précédente, et il peut finir son
étape et passer à la suivante sans attendre l'année d'après. Un maître pourra,
comme pour l'arabe, ouvrir le parcours plus loin pour un élève qui sait déjà ;
ouvrir ne valide aucune leçon.

## 10. Ce qu'il faut vérifier avant d'écrire le code

1. **La transcription des voix d'enfants.** Le juge de l'arabe n'a jamais été
   mesuré sur des voix d'enfants qui parlent anglais. Il faut une vingtaine
   d'enregistrements d'enfants (mots, phrases, lettres épelées), avec l'accord
   écrit des parents, et mesurer ce que `scribe_v2` en anglais renvoie. Les noms
   de lettres sont le point le plus risqué : un clip d'une syllabe est souvent
   mal transcrit (le module arabe l'a vu avec « Jim » pour جِيم).
2. **Les noms de lettres dits par Pio.** Ils sont déjà réglés pour la matière
   (`LETTER_NAMES`, `convex/voice/tiles.ts`). Le R seul et D, E, G, M, N, S, T
   seuls restent à écouter (`docs/programme-anglais-v2.md`, section 15).
3. **Les images.** Les mots du module doivent tous avoir leur image. Dans le
   catalogue `lib/item-images.ts` :
   - dix-neuf ont déjà leur image et n'attendent que leur nom anglais :
     table, window, head, arms, legs, eyes, ears, nose, hands, fingers, pen,
     meat, milk, coffee, orange, classroom, afternoon, peanuts, bag ;
   - trente-six n'ont pas d'image : door, school,
     board, desk, chalk, sponge, eraser, pencil sharpener, bedroom, kitchen,
     toilets, living room, bathroom, les membres de la famille (mother, father,
     sister, brother, boy, girl, woman, man, aunt, uncle, cousin), bread, corn,
     couscous, juice, tea, porridge, cookies, smartphone, tablet, breakfast,
     lunch, dinner.

   La règle du projet tient : on fabrique l'image d'abord, on écrit la leçon
   ensuite.
4. **Les chansons.** Le guide du ministère s'appuie sur des vidéos YouTube, qu'on
   ne peut pas reprendre. La voix de synthèse chante mal. Il faut soit faire
   enregistrer les chansons par une personne, soit les remplacer par des
   comptines rythmées, dites et non chantées. Les airs choisis doivent être
   libres de droits (celui de l'alphabet, « Head, shoulders, knees and toes »).
5. **Le prénom de l'enfant.** « Can you spell your name? » compare ce que dit
   l'enfant à son prénom inscrit. Le prénom ne quitte pas notre serveur ; seule
   la voix part en transcription, comme pour tout le reste du module.

## 11. Décisions à prendre

1. **Le module et la matière.** Le module s'ajoute à la matière « Anglais »,
   qui reste telle quelle. Faut-il, à terme, que la matière suive elle aussi
   l'ordre du ministère ? Aujourd'hui elle suit une progression française et
   Cambridge, et va plus loin au CM2 (passé, comparatifs).
2. **Allumé par école ou pour tous.** Tranché le 4 décembre 2026 : ouvert à
   tout élève qui a accès à l'espace élève, sans interrupteur d'école, pour
   qu'un abonnement familial l'ait aussi (section 15).
3. **Le voyage de Pio.** La Gambie, le Ghana, le Nigeria puis Londres, avec
   Lamin, Ama et Tunde : à valider, ou à remplacer par un autre décor.
4. **Les chansons** : voix humaine enregistrée, ou comptines dites.
5. **La sévérité du juge par étape** (section 7) : ce réglage convient-il,
   avant qu'on le mesure sur de vrais enfants ?
6. **La relecture** : un professeur d'anglais, et la Direction de
   l'enseignement élémentaire pour les textes officiels.
7. **La piste « sons »** (section 13, point 4) : l'ajouter au programme
   officiel, ou s'en tenir aux noms des lettres.
8. **La conversation libre avec Pio au CM** (section 13, point 5) : avec un
   modèle de langage, ou avec des dialogues écrits à l'avance.
9. **Le temps de jeu visé** : 10 à 15 minutes par jour, cinq jours sur sept,
   et donc des histoires et des révisions en plus des 165 leçons.

## 12. La suite, si le programme est validé

Ce chantier touche la voix des enfants et le micro : il passera par le parcours
complet (conception, spécification, tickets) avant le code. L'ordre proposé :

1. **Mesurer la transcription** sur des voix d'enfants (section 10, point 1).
   Si les lettres épelées passent mal, le jeu 10 attendra, et le jeu 11 le
   remplacera au début.
2. **Le moteur** : la clé `anglais` dans `moduleCatalog.ts`, le juge anglais
   (formes courtes, mots clés, partie libre, lettres), l'échelle d'aide reprise
   de `pronounce-coach.tsx`, le chemin et l'album repris de l'arabe.
3. **Le premier tour de l'étape 1** (26 leçons) et ses images.
4. Le reste de l'étape 1, puis les étapes 2 et 3.

## 13. Pour un vrai niveau : les recommandations pédagogiques

Le propriétaire veut que l'enfant finisse avec un bon niveau, à l'oral comme en
compréhension. Le programme des sections 3 à 9 suit le ministère, mais il ne
suffit pas pour cela. Voici ce que je recommande, du plus important au moins
important.

### 1. Le temps passé en anglais compte plus que tout le reste

Selon Cambridge English, il faut environ 180 à 200 heures d'enseignement guidé
pour atteindre le niveau A2 en partant de zéro
([source](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours)).
Les 165 leçons du module font 16 h 30. Même ajoutées aux deux séances de 30
minutes par semaine prévues en classe, cela reste loin du compte.

Je recommande de viser **10 à 15 minutes par jour, cinq jours sur sept**, soit
30 à 45 heures par an dans le module. Pour que l'enfant ait de quoi remplir ce
temps sans finir le programme en un mois, le module doit offrir du contenu qui
ne fait pas avancer sur le chemin : les histoires (point 3), la révision du jour
(point 6), les chansons et la conversation avec Pio (point 5). La leçon du jour
reste courte ; le reste se joue autour.

### 2. Comprendre beaucoup, parler tous les jours

Un enfant comprend bien avant de savoir dire. Il faut donc lui faire entendre
beaucoup d'anglais qu'il comprend presque entièrement : des scènes, des
histoires, Pio qui commente ce qui se passe. Mais l'oral ne vient pas tout seul.
Chaque leçon doit le faire parler souvent : **au moins dix prises de parole par
leçon**, courtes. C'est un chiffre à suivre dans les statistiques du module,
comme le temps de jeu.

### 3. Une bibliothèque d'histoires

Une histoire illustrée par thème, lue par Pio, avec le mot lu surligné (écran
« Story time » de la maquette). Chaque histoire n'emploie que des mots déjà vus,
plus un ou deux mots nouveaux que l'image explique. Une question de compréhension
à la fin, avec des images comme réponses. L'enfant peut relire une histoire
autant qu'il veut : c'est la meilleure source de temps d'écoute en plus.

### 4. Les sons des lettres, pas seulement leurs noms

Le programme du ministère enseigne le nom des lettres (A se dit « eï »). Ce nom
sert à épeler, pas à lire : pour lire « cat », il faut le son de chaque lettre.
Le programme du préscolaire parle bien de phonologie (trouver un son au début,
au milieu ou à la fin d'un mot), mais rien ne la poursuit à l'élémentaire.

Je recommande d'ajouter, à partir du CP, une piste « sons » : un son par leçon,
dans l'ordre classique des méthodes britanniques (s, a, t, p, i, n, puis la
suite), et des mots de trois lettres à lire dès que l'enfant connaît leurs sons.
C'est ce qui lui permettra de lire seul en CM. C'est un ajout au programme
officiel : à faire valider par le professeur qui relira le module.

### 5. Corriger en reformulant

Pour l'oral libre, la correction la plus douce est aussi l'une des plus utiles :
Pio redit la phrase juste dans sa réponse, sans signaler l'erreur. L'enfant dit
« I have eleven years », Pio répond « Oh, you are eleven! Me too! ». Une petite
étiquette montre ce que Pio a redit (écran « Talk with Pio » de la maquette).

La correction explicite (section 7) reste pour ce qu'on travaille précisément :
la prononciation d'un mot répété et l'épellation. Une seule chose à la fois.

À partir du CM, je recommande une **conversation libre avec Pio** sur le thème
du moment. Elle demande un modèle de langage, ce qui pose trois questions à
régler avant le code : les données des enfants (rien de personnel envoyé, rien
de gardé), la sécurité (Pio ne parle que des thèmes appris et refuse le reste),
et le coût. En attendant, la même expérience peut se faire avec des dialogues
écrits à l'avance qui acceptent plusieurs réponses.

### 6. Revoir un peu chaque jour

Les mots appris reviennent à intervalles qui s'allongent (section 8). La révision
du jour dure moins d'une minute et ouvre la leçon. C'est ce qui empêche un enfant
d'oublier en juin ce qu'il a appris en octobre.

### 7. Entendre plusieurs voix

Si l'enfant n'entend que Pio, il ne comprendra que Pio. Je recommande une voix
par ami, avec l'accent de son pays : Lamin parle l'anglais de Gambie, Ama celui
du Ghana, Tunde celui du Nigeria, et les personnages de Londres l'anglais
britannique. C'est l'anglais que ces enfants entendront autour d'eux en Afrique
de l'Ouest. Le juge, lui, accepte tous les accents.

### 8. Mesurer le niveau, sans examen

Le passeport (écran « Mon passeport ») liste ce que l'enfant sait faire, sous la
forme « I can… », sur le modèle des descripteurs du CECRL. Chaque pays se finit
par un défi court qui mêle écoute, parole et épellation, et qui donne le tampon.
Les objectifs que je propose, pour un enfant qui joue régulièrement :

| Fin de | Niveau visé |
| --- | --- |
| CP | pré-A1 : comprendre et dire les mots et les phrases des thèmes |
| CE2 | A1 : se présenter, poser des questions simples, comprendre une petite histoire |
| CM2 | A1 solide, premiers pas en A2 |

Promettre plus serait malhonnête avec le temps disponible. Un enfant qui joue
tous les jours pendant six ans peut aller au-delà ; le module le laissera faire.

### 9. Associer les parents et le maître

Beaucoup de parents ne parlent pas anglais. Un résumé de la semaine (« Awa a
appris à dire bonjour et à compter jusqu'à 10 »), avec des boutons pour écouter
les mots, leur permet de suivre et d'encourager sans savoir la langue. Le maître
doit voir, pour sa classe, quels mots et quels sons bloquent : c'est le tableau
de classe qui manque déjà au module arabe.

### 10. Ce qui ne doit pas changer

Rien de tout cela ne doit allonger la leçon ni la rendre plus dure. La règle de
la section 4 tient : cinq mots nouveaux au plus, cinq à huit minutes, jamais
« faux ». Le temps en plus vient des histoires, des révisions et de la
conversation, autour de la leçon.

## 14. La maquette

La maquette est la page « Pio in English » du canevas « Monde de Pio : maquette
du jeu » : https://claude.ai/artifact/BF9QdoEHv2mknrsRee6dbp#page-anglais. Elle
montre neuf écrans cliquables :

1. le voyage de Pio, la carte de l'étape 1 ;
2. la scène avec Lamin, avec les sous-titres en français à la demande ;
3. « À toi de parler », avec les trois verdicts ;
4. « Can you spell it? », à la voix ou en touchant les lettres ;
5. « Pio says », avec le piège de la consigne sans « Pio says » ;
6. « Story time », l'histoire lue avec le mot surligné et une question ;
7. « Talk with Pio », la conversation du CM avec reformulation ;
8. « My word book », l'album des mots et la révision du jour ;
9. le passeport, ses tampons et ses « I can ».

Pio est le Pio animé de toute l'appli (`components/student/pio.tsx`), et non plus le
portrait de voyageur à casquette des maquettes : un même personnage d'une matière
à l'autre (14 décembre 2026, « une seule DA »). Lamin est un jeune hippopotame, pour rester dans un monde d'animaux comme celui
de Pio. Ces personnages et les décors ont été générés pour la maquette : ils
sont à reprendre avant toute mise en production.

## 15. Ce qui est codé (4 décembre 2026)

Le propriétaire a validé le programme et demandé l'implémentation, avec une
règle en plus : **pouvoir choisir le niveau, pas seulement la classe**, pour
qu'un parent qui prend l'abonnement place son enfant selon ce qu'il sait déjà.

### Le niveau, choisi par un adulte

Trois niveaux, un par étape : « Je découvre l'anglais » (Gambie, programme du
CI-CP), « Je me débrouille » (Ghana, CE1-CE2), « Je parle déjà » (Nigeria,
CM1-CM2). Sans choix, la classe décide. Le niveau est un point de départ : il
ouvre le chemin jusqu'au début de son étape, tout ce qui précède reste ouvert,
et il ne valide aucune leçon.

Qui choisit : le parent (lien `studentGuardians`), le maître de la classe, le
directeur de l'école, l'admin. Jamais l'élève. À la différence de l'arabe, le
parent a ce droit, même quand l'enfant est dans une classe. Où : la page « Mes
enfants » de l'espace parent, et la fiche de l'élève dans l'espace professeur.

### Où vit le code

| Fichier | Ce qu'il porte |
| --- | --- |
| `convex/english/matching.ts` | Le juge : phrase (mots clés, cases libres, formes courtes, pièges h et th) et épellation lettre par lettre. Pur, testé. |
| `convex/english/levels.ts`, `levelValidator.ts` | Les trois niveaux, le niveau par la classe, qui peut choisir. Pur, testé. |
| `convex/english/progressRules.ts` | L'ouverture des leçons (plancher du niveau) et la révision espacée des mots (1, 3, 7, 16, 35 jours). |
| `convex/english/words.ts`, `curriculum.ts`, `stage1.ts`, `stage2.ts`, `stage3.ts` | Le dictionnaire fermé et les 165 leçons, avec scènes et répliques de l'enfant. |
| `convex/english/coach.ts` | Ce que dit Pio, en français et en anglais (l'immersion). |
| `convex/english/access.ts` | Ouvert à tout élève qui a accès ; le personnel parcourt sans écrire. |
| `convex/english/level.ts` | Lire et poser le niveau, avec la garde du serveur. |
| `convex/english/lessons.ts` | Le chemin, les tentatives, la fin de leçon (étoiles, album, cauris), la révision. |
| `convex/english/voice.ts`, `db.ts` | La voix (cache partagé avec l'arabe) et l'écoute du micro, transcription en anglais. La voix de l'enfant n'est gardée nulle part. |
| `lib/english/session.ts`, `world.ts`, `journey.ts`, `cinema.ts` | Le déroulé d'une leçon, le décor de chaque pays, l'étape du jour, quand jouer un film. |
| `components/english/camp-scene.tsx`, `journey-map.tsx`, `cinematics.tsx` | Le décor du camp et ses lieux à toucher ; le décor du chemin ; les films du voyage. |
| `convex/english/keyterms.ts`, `pioSays.ts` | Les mots-indices et les deux écoutes ; l'ordre de « Pio says », un seul texte pour l'écran et la voix. |
| `components/english/*` | Le micro, la voix côté écran (avec la synthèse du navigateur en secours), les jeux, le choix du niveau. |
| `app/(student)/student/anglais/*` | Le camp d'anglais (l'entrée), le chemin (`chemin/`), la leçon, l'album, le passeport. |
| `public/images/anglais/` | Pio voyageur, Lamin, Ama, Tunde, les décors, le médaillon. |
| `public/objets/` | 18 images ajoutées au catalogue des tuiles (porte, école, famille, repas…), pour la règle du CI. |

Tables : `englishLevels`, `englishLessonProgress`, `englishAttempts`,
`englishWords`, `englishVoiceUsage`. Une fin de leçon verse des cauris une fois
par leçon, avec le plafond quotidien des paliers.

### Ce qui a été vérifié

Les tests (juge, niveaux, ouverture, programme, déroulé, catalogue d'images),
les types et le lint. Puis, sur un serveur Convex local de test avec une école
de démonstration : le médaillon sur l'accueil, le voyage (un élève de CM1 part
du Nigeria), une leçon jouée jusqu'au bout (3 étoiles, 8 cauris, 3 mots dans
l'album), le passeport, le refus du micro géré, et le niveau posé par le
maître depuis la fiche de l'élève.

### Ce qui n'est pas vérifié

- **Des voix d'enfants.** Le juge a été mesuré sur la vraie transcription,
  mais avec des voix de synthèse, pas avec des enfants (section 10).
- **Le micro sur un téléphone.** Il a été essayé dans Chrome sur ordinateur
  (ci-dessous), pas encore sur un téléphone ni dans l'application.
- **Le hors-ligne de l'application.** Le module lit Convex en direct, comme le
  web ; il ne télécharge pas encore ses sons pour jouer sans réseau.
- **Le choix du niveau par un parent** : la même garde que pour le maître, mais
  l'écran parent n'a pas été joué (il faut un compte parent invité).
- **Les chansons** (section 10, point 4) et la conversation libre du CM
  (section 13, point 5) ne sont pas codées.

### Essai de la vraie voix et de la vraie écoute (4 décembre 2026)

Avec la clé ElevenLabs du propriétaire, sur le serveur local de test :

- **La voix de Pio** : les sons sont fabriqués et mis en cache (la consigne
  française avec `eleven_v4`, l'anglais avec `eleven_multilingual_v2`).
- **L'écoute** : 18 enregistrements faits avec les voix du Mac (une voix
  anglaise et une voix française qui parle anglais, pour l'accent d'un
  francophone), envoyés à `scribe_v2` en anglais, puis au juge.

| Ce qui a été dit | Ce que la transcription a écrit | Verdict |
| --- | --- | --- |
| « Hello, Pio! » (accent français) | Hello, Pio | Bravo |
| « Ello, Pio! » (sans le h) | Hello, Pio | Bravo : la transcription corrige seule |
| « My name is Fatou. » | My name is Fatou | Bravo |
| « This is my sister. » attendu « …brother » | This is my sister | Pas encore |
| « Tree mangoes. » (accent français) | Très mango | Presque |
| « Good morning, Lamin! » (accent français) | Good morning, la main | Presque |
| « I live in Dakar. » (accent très français) | Il a eu vie Dakar | Pas encore |
| L, A, M, I, N (les deux voix) | L-A-M-I-N | Bravo |
| « Lamin » dit d'un bloc | Lemon | Pas encore : « dis ses lettres » |
| B, W, H dits seuls | B, W, Age | Bravo |

Ce que l'essai a corrigé dans le juge : une lettre seule bien dite était prise
pour « le mot dit au lieu de l'épeler » ; « Age » se lit maintenant comme H ;
un mot dit d'un bloc et mal transcrit (« Lemon ») est reconnu comme tel ; les
accents d'une transcription en français ne font plus échouer un mot.

Ce que l'essai apprend : la transcription corrige d'elle-même les petites
erreurs (« Ello » devient « Hello »). Le juge est donc souple par nature, et le
conseil du h sortira rarement. Le vrai risque est l'inverse : un accent très
marqué que la transcription écrit en français. Le juge rend alors « presque »
ou « pas encore », jamais « faux », et l'aide prend le relais.

### Essai du micro par le propriétaire (4 décembre 2026)

Le propriétaire a joué une leçon entière au micro, dans Chrome sur ordinateur
(« Bonjour le matin, bonjour l'après-midi », étape 2 de la Gambie) : 3 étoiles, 3 mots dorés dans
l'album. Un premier essai n'a rien donné (micro trop faible, transcription
vide) : l'écran dit maintenant « Pio n'a rien entendu de clair » et propose de
recommencer, au lieu d'un « presque » qui ne voulait rien dire.

Ce que l'essai a montré : « See you, Lamin! » rendait « presque » trois fois de
suite, parce que la transcription écrit le prénom « la main » ou « Lemon ». Les
prénoms des personnages (Pio, Lamin, Ama, Tunde et les autres) ne sont plus
notés : un enfant n'a pas à épeler juste un nom propre qu'il entend pour la
première fois. Un vrai mot en début de phrase reste noté (« Goodbye » dit
« Hello » rend toujours « pas encore »).

### Le camp et le chemin (4 décembre 2026)

La première version ouvrait le module sur une seule image de carte, avec un
sentier dessiné par-dessus. Le propriétaire l'a refusée : rien à voir avec le
camp de Pio. Le module s'ouvre maintenant sur un **camp d'anglais** construit
comme le camp de l'accueil :

- une scène peinte qui mélange l'Afrique anglophone et une touche de Londres :
  baobab, cabine téléphonique rouge, bus à impériale peint en kente et devenu
  bibliothèque, fanions kente, pirogue sur le fleuve (une image debout pour le
  téléphone, une couchée dès la tablette) ;
- Pio grandeur nature au milieu, qui change de pose et répond au doigt, en
  anglais avec le français dessous ; l'ami du pays à côté de lui (Lamin, Ama
  ou Tunde selon l'étape), qui se présente en anglais quand on le touche ;
- trois lieux accrochés à la peinture : le panneau mène au chemin, l'étage du
  bus à l'album des mots (avec le nombre de mots à revoir), la cabine au
  passeport ;
- un seul gros bouton qui reprend la leçon du jour.

Le **chemin** (`/student/anglais/chemin`) passe sur la même carte de jeu que
les matières et le Coran : Pio marche d'étape en étape, on zoome, on fait
glisser, la fiche de l'étape se lève en bas. Le sol change avec le pays
(fleuve et cases en Gambie, cacaoyers et étals en kente au Ghana, maisons
colorées et minibus jaunes au Nigeria), et Londres attend en haut, au bout du
voyage. Les images sont du studio, sans aucun texte peint.

Vérifié dans Chrome, en format téléphone et en format large. Pas vérifié : un
appareil « lite » (le décor y est un dégradé), un vrai téléphone, et la carte
entière dézoomée, où 165 étapes donnent une colonne étroite.

### Module complété (4 décembre 2026)

Ce qui manquait à la première version est maintenant codé :

- **La révision du jour ouvre la leçon.** Les mots de l'album dont la date est
  passée (quatre au plus, les plus en retard d'abord) reviennent en ballons
  avant le bonjour. Un mot trouvé du premier coup monte d'un cran ; sinon il
  revient le lendemain (`reviewRounds`, `recordReview`).
- **Écoute l'épellation (jeu 12)**, à partir du CE1 : Pio dit les lettres d'un
  mot de la leçon, l'enfant touche le bon mot.
- **Les lettres à toucher (jeu 11)**, à partir du CE1 : Pio épelle, l'enfant
  touche les lettres dans l'ordre parmi quelques leurres. C'est l'épellation
  sans micro ; elle vient avant l'épellation au micro.
- **« What is it? » au micro (jeu 7)**, dans le petit défi de 82 leçons : une
  chose de la leçon s'affiche sans son nom, l'enfant la nomme. Le nom et la
  voix de Pio n'arrivent qu'en aide ou après un premier essai.
- **Le directeur choisit le niveau** depuis la liste des élèves d'une classe
  (bouton « Niveau d'anglais » sur chaque élève, aussi pour le maître).
- **Deux ballons n'ont jamais le même dessin.** Hello, hi, goodbye et bye
  avaient tous 👋 : un enfant de CI ne pouvait choisir qu'en lisant. Chaque
  mot a maintenant son dessin, et le tirage écarte un leurre au même dessin.

### Les cinématiques (4 décembre 2026)

Le voyage se joue comme un film à quatre moments (`components/english/
cinematics.tsx`, règles dans `lib/english/cinema.ts`) :

- **Le vol.** Avant la première leçon d'un pays, Pio s'envole dans son petit
  avion sur une carte peinte de l'Afrique de l'Ouest ; la caméra le suit, un
  trajet en pointillés se dessine derrière lui, un tampon tombe à l'arrivée et
  l'ami du pays dit « Welcome to Ghana! » à voix haute. Sénégal → Gambie,
  Gambie → Ghana, Ghana → Nigeria, Nigeria → Londres. Une fois par appareil.
- **Le générique** de chaque leçon : la scène zoome, le numéro d'étape et le
  titre arrivent, Pio et l'ami entrent de chaque côté. Un toucher le passe.
- **Le tampon** à la dernière leçon d'un pays : le passeport s'ouvre et prend
  le tampon du pays, avec la prochaine escale.
- **La finale** à la toute dernière leçon : Londres au soir, feu d'artifice,
  Pio qui traverse le ciel en avion.

Tout se passe au doigt (« Passer »), et `prefers-reduced-motion` saute à la
dernière image. `/dev/anglais` rejoue chaque film sans compte.

### L'écoute, vérifiée sur tout le programme (4 décembre 2026)

- **Un audit automatique des 165 leçons** (`englishContentAudit.test.ts`) :
  chaque chose à répéter se réussit quand elle est bien dite, chaque réponse
  libre accepte un autre prénom ou un autre âge, chaque épellation se réussit
  lettre par lettre, un autre mot ne vaut jamais « bravo », chaque jeu a trois
  choix distincts avec la bonne réponse, chaque leçon a son petit défi.
- **Ce que l'audit a trouvé** : « in » et « on », répétés seuls, ne pouvaient
  jamais être réussis (des petits mots que le juge ne notait pas). Corrigé.
- **La vraie transcription sur 180 essais** (une voix anglaise et une voix
  française de synthèse qui parle anglais, plus des réponses volontairement
  fausses) : la voix anglaise réussit 49 fois sur 50.
- **Les mots-indices.** Avec l'accent francophone, un mot dit seul était mal
  transcrit (« door » devenait « No »). La transcription reçoit maintenant le
  vocabulaire de la leçon en indice (`keyterms.ts`) : la voix accentuée passe
  de 17 à 29 réussites sur 50, et un autre mot de la leçon reste refusé.
- **Deux écoutes.** Les indices tirent parfois un son flou vers le mot attendu
  (4 fois sur 38 réponses fausses). Le serveur écoute donc deux fois, sans
  indices et avec : seule l'écoute sans indices peut donner « bravo » ; si
  seuls les indices ont trouvé le mot, c'est « presque ».
- **La voix de synthèse française** n'est pas un enfant : elle déforme
  l'anglais bien plus qu'un enfant de CE. Ses échecs mesurent une limite haute,
  pas le vrai taux. Il faut encore des voix d'enfants (section 10).

### Vérifié dans l'application iOS (simulateur, 4 décembre 2026)

Export statique, `cap sync ios`, compilation Xcode et lancement sur un iPhone
17 simulé, avec l'élève de démonstration : le camp d'anglais, les lieux à
toucher, le chemin sur la carte de jeu, le générique et la révision du jour.
Deux défauts trouvés et corrigés : le bloc du bas du camp captait les touchers
destinés au panneau « Journey », et le bouton de zoom du chemin passait sous
la barre d'état. La phrase d'autorisation du micro parle maintenant de
l'anglais aussi.

### La relecture des jeux et des films (4 décembre 2026)

Une relecture indépendante n'a trouvé aucun blocage de leçon. Corrigé à sa
suite :

- un double toucher sur « Finir la leçon » sautait le tampon ou la finale :
  les films ignorent les touchers pendant 600 ms, et un bouton encore
  invisible n'en prend pas ;
- si le petit défi n'avait pas pu s'écrire (réseau coupé), « Finir la leçon »
  restait bloqué : l'enfant est ramené au défi pour le rejouer ;
- « Pio says » ne comptait pas le premier geste comme les autres jeux, et un
  toucher pendant la sortie du dernier tour comptait deux fois ;
- un ballon trouvé au second essai écrivait deux lignes d'essai ;
- la fenêtre « Niveau d'anglais » d'un adulte sans droit restait vide : elle
  dit maintenant qui choisit.

### Les quatre derniers jeux (4 décembre 2026)

- **Écoute et range (jeu 3)** : Pio dit un mot, l'enfant le met dans le bon
  panier (les couleurs, les choses, les gestes, le temps qu'il fait…). Dans
  les 26 leçons qui mêlent deux familles de mots ; le premier geste est noté.
- **L'histoire en ordre (jeu 4)** : Pio raconte trois répliques de la scène,
  l'enfant les remet dans l'ordre (first, after, last), à l'oreille. Dans les
  fêtes et au CM (44 leçons). Rien n'est noté.
- **Le jeu de rôle (jeu 8)** : dans les fêtes à partir du CE, l'enfant dit au
  micro les répliques de l'ami du pays ; Pio lui donne la réplique. Ces
  répliques sont des items du programme (`r:`), jugées comme les autres.
- **Chante avec Pio (jeu 9)** : des comptines dites en rythme sur un tambour
  joué par l'appareil (`convex/english/chants.ts`) : l'alphabet, « Head,
  shoulders, knees and toes », « One, two, buckle my shoe », les jours de la
  semaine. Textes traditionnels du domaine public ou écrits pour le module.
  Rien n'est noté.

Les douze jeux du catalogue (section 5) sont maintenant tous codés.

### Vérifié sur Android (émulateur, 4 décembre 2026)

APK de débogage compilé (Java 21 exigé par Capacitor 8), installé sur un
émulateur Android 15 : connexion, camp d'anglais, générique de leçon, étape
« Hello, Pio! », puis le micro : Android demande l'autorisation
d'enregistrer, l'enregistrement part, et le micro muet de l'émulateur donne
bien « Je n'entends rien du tout ». L'émulateur se range en appareil « lite » :
le camp y montre le décor en dégradé, les lieux restent à leur place.

Pour joindre le serveur Convex LOCAL (`http://127.0.0.1:3210`), l'APK d'essai
a dû autoriser le trafic non chiffré (`usesCleartextTraffic`,
`allowMixedContent`), plus `adb reverse tcp:3210 tcp:3210`. Ce réglage n'est
pas dans le dépôt : le vrai serveur est en https.

### L'écoute avec des voix d'enfants simulées (5 décembre 2026)

288 extraits passés par la vraie transcription, avec les deux écoutes du
serveur. Chiffres du dernier passage, sur le juge corrigé. Trois voix de synthèse rendues enfantines : la voix plus aiguë et
plus lente, et un bruit de classe en fond. Deux voix françaises qui parlent
anglais (une fille, un garçon) et une voix anglaise. Les phrases viennent de
21 leçons des trois étapes : réponses, mots, épellations. S'y ajoutent des
réponses fausses : un autre mot de la leçon, un mot hors leçon, une réponse
dite à moitié.

- **Aucune réponse fausse acceptée** : 141 sur 141 refusées.
- **La voix anglaise d'enfant** passe 46 fois sur 49 (« bravo » ou
  « presque »).
- **Les voix françaises** passent 43 fois sur 98. Elles lisent
  l'anglais avec les règles du français (« I live in Thies » devient
  « Easy peasy ») et épellent avec les noms français des lettres. Le juge
  refuse alors à raison.
- **Deux défauts trouvés et corrigés.** Une réponse qui n'est qu'un nombre
  (« fifteen ») n'avait aucun mot-indice. Les cases libres en donnent
  maintenant, après le vocabulaire de la leçon : les nombres, les âges
  d'enfant (3 à 16 ans, ceux qu'accepte la case), les villes du Sénégal et les
  étapes du voyage. La case acceptait déjà ces nombres, ces âges et ces lieux :
  les indices ne font passer aucune erreur. Et un mot trouvé par la seule
  écoute avec indices reste « presque », jamais « bravo ». Second défaut :
  l'épellation comparait les lettres place par place, donc une lettre perdue au
  milieu (« M-O-N-I-N-G ») faisait tomber toute la suite. Les lettres sont
  maintenant alignées (distance d'édition) : le R manque, le reste est juste,
  et c'est « presque ».
- **L'épellation reste stricte.** Une lettre redite tout de suite pour se
  corriger ne compte pas. Une lettre en trop au milieu donne « presque », et
  Pio montre la lettre qui devait venir. Des lettres justes noyées dans des
  lettres parasites (l'alphabet entier pour BOY) restent « pas encore ».

Le script d'essai n'est pas dans le dépôt (il appelle le service payant de
transcription). Ces voix restent des voix de synthèse : seuls de vrais enfants
diront le vrai taux de réussite.

### Ce qui reste

- **La conversation libre du CM** (section 13, point 5) : la version en
  dialogues écrits existe (« Talk with Pio », section 16). Une conversation
  vraiment libre demande un modèle de langue, donc un fournisseur tiers qui
  reçoit ce que dit l'enfant : c'est une décision du propriétaire.
- **Le hors-ligne de l'application** : le module lit Convex en direct.
- **Des voix d'enfants réels** pour régler le juge, et un essai du micro sur
  un vrai téléphone : ni l'un ni l'autre ne se fait depuis un ordinateur.

### Ce que les relectures ont corrigé (4 décembre 2026)

- Un jeu ne peut plus noter une réplique à dire au micro, et une leçon ne se
  clôt qu'après son petit défi : un client ne peut plus finir une leçon d'un
  seul toucher.
- La transcription vérifie que la leçon est ouverte avant de prendre le quota.
- Un mot ne se révise qu'à son échéance.
- Les étoiles comptent le premier essai, et le verdict du micro plutôt que la
  note brute du juge : parler ne coûte jamais d'étoile.
- À l'écran : un double toucher ne saute plus d'étape, le micro ne s'ouvre
  qu'une fois et fait taire Pio avant d'écouter, la scène ne joue qu'un
  déroulé à la fois, la révision ne saute plus de mots.

## 16. Revenir chaque jour (10 décembre 2026)

Le propriétaire a demandé que l'enfant ait envie de revenir, d'apprendre et de
progresser. Le chemin ne suffit pas : une leçon finie n'avait plus rien à
offrir. Quatre ajouts, autour du chemin, sans le faire avancer
(`convex/english/dailyRules.ts`) :

- **Le défi du jour.** Au camp, un bouton « Défi du jour » ouvre une courte
  manche sur les mots de l'album, la même toute la journée (graine du jour).
  Elle donne des étoiles, et 2 cauris une fois par jour.
- **S'entraîner.** Le bouton voisin ouvre une manche nouvelle à chaque fois,
  sans cauris. Les deux manches font rejouer cinq mots (les mots dus à la
  révision d'abord, et leur réponse fait avancer leur révision), deux mots
  épelés à partir du CE1, puis une chose à nommer au micro, jugée dans une
  leçon finie qui la contient (`lib/english/practice.ts`, écran
  `app/(student)/student/anglais/entrainement/`). Il faut trois mots dans
  l'album.
- **Le feu de camp.** Une pastille dans l'en-tête du camp : sept bûches, une
  par jour de la semaine, et un feu qui grandit avec les jours joués (grand feu
  à cinq jours sur sept, l'objectif de la section 13). Une leçon, une manche ou
  le défi allument le jour (table `englishDays`) et font avancer la série de
  l'espace élève (`streak.ts`), que le parent peut couper. Un jour manqué
  laisse une bûche éteinte, sans reproche. Une leçon d'anglais finie prépare
  aussi le coffre du jour (`economy.playedOn`), comme le disait la section 8.
- **Une voix par ami.** Les répliques de Lamin, Ama et Tunde dans les scènes,
  et ce qu'ils disent au camp, prennent leur propre voix ElevenLabs :
  `ELEVENLABS_LAMIN_VOICE_ID`, `ELEVENLABS_AMA_VOICE_ID`,
  `ELEVENLABS_TUNDE_VOICE_ID` (`convex/english/speakers.ts`). Sans ces
  variables, l'ami garde la voix de Pio. Sans voix serveur, la voix du
  navigateur change de hauteur pour l'ami. Les mots et les modèles à répéter
  restent dits par Pio : l'enfant garde un seul modèle de prononciation.

À faire par le propriétaire : choisir trois voix dans la bibliothèque
ElevenLabs (idéalement avec l'accent de Gambie, du Ghana et du Nigeria),
`npx convex run arabic/voice:listVoices` pour leurs identifiants, puis poser les
trois variables sur le déploiement.

### Les histoires de Pio (10 et 11 décembre 2026)

La bibliothèque de la section 13, point 3 : `convex/english/stories.ts`, une
histoire par thème et par étape, soit 33 histoires.

- **CI-CP, avec Lamin en Gambie** : 12 histoires (salutations, consignes,
  école, alphabet, nombres, maison, corps, famille, temps, couleurs,
  sentiments, nourriture). Une phrase courte par page.
- **CE1-CE2, avec Ama au Ghana** : 11 histoires, une par thème de l'étape 2
  (contact, courtoisie, épellation, consignes, cadre, nombres de 21 à 30,
  famille, semaine, sentiments, couleurs, aliments). Des phrases un peu plus
  longues, deux idées par page au plus.
- **CM1-CM2, avec Tunde au Nigeria** : 10 histoires, une par thème de l'étape 3
  (le club d'anglais, l'ordre alphabétique, « Tunde says », la chambre, le
  marché de Lagos, la famille, la semaine et la météo, les drapeaux, la lettre
  d'amitié, les trois repas). Des liens (and, but, because), comme en 6e.

Les règles, tenues par `lib/english/__tests__/stories.test.ts` :

- chaque histoire s'ouvre quand la première leçon de son thème (premier tour)
  est finie, ou d'emblée pour un enfant qui commence à une étape plus haute ;
- chaque thème du premier tour de chaque étape a son histoire ;
- l'ami du pays lit ses pages avec SA voix (`speakers.ts`), Pio les siennes ;
- chaque mot montré en image existe, est dit dans la phrase, et les trois
  réponses de la question ont trois images différentes ; la bonne réponse est
  montrée dans l'histoire.

La bibliothèque (`/student/anglais/histoires`) montre l'étape de l'enfant
d'abord, puis celles d'avant ; le personnel voit tout. La phrase s'allume mot
après mot à un rythme estimé (430 ms par mot), la traduction est à la demande,
une erreur à la question la fait réentendre, jamais « faux ». Finir une
histoire allume le feu de camp du jour, sans cauris. Aucune image neuve : le
décor du pays, Pio, l'ami et les images du dictionnaire.

À faire : faire relire tous les textes par le professeur d'anglais.

### « Talk with Pio » : la conversation du CM (11 décembre 2026)

La section 13, point 5, en **dialogues écrits à l'avance** :
`convex/english/talks.ts`, huit conversations de trois ou quatre questions
(faire connaissance, la famille, les jours et la météo, les repas, les
couleurs, les sentiments, l'école, les nombres). Le modèle de langage reste une
décision du propriétaire (section 11, point 8) ; rien ici ne l'exige.

- Pio pose une question sur l'enfant. L'enfant répond au micro comme il veut :
  « eleven », « I'm 11 », « I am eleven years old »…
- Chaque question attend UNE information, prise dans un vocabulaire fermé
  (un nombre dans des bornes, une ville du Sénégal ou de la région, un aliment,
  une couleur, un jour, un sentiment, la météo, un membre de la famille, oui ou
  non, un prénom). `hearTalk` la cherche dans la transcription.
- Trouvée : Pio la REDIT dans une phrase juste (« Oh, you're eleven! Nice! »),
  et une étiquette montre la phrase complète (« Pio a redit : I'm eleven. »).
  Si l'enfant l'a déjà dite en entier : « Phrase complète, bravo ! ». Jamais
  d'erreur signalée : c'est la correction par reformulation du point 5.
- Pas trouvée : Pio dit « Sorry? You can say: … » et un modèle ; au deuxième
  essai manqué, il dit le modèle et on continue. Le bouton « Une idée ? »
  montre le modèle à tout moment.
- Sans micro ou sans clé : l'enfant entend la question et le modèle, le répète,
  et passe. Rien n'est noté ; finir allume le feu du jour (`finishPractice`,
  mode « talk »), sans cauris.

Ce qui garde la voix du serveur fermée : `answerTalk` (`voice.ts`) prend le même
chemin que `verify` (même quota, même transcription, rien de gardé, une ligne de
journal sans contenu) ; la réponse de Pio n'insère qu'une valeur du vocabulaire
de la question (`isTalkValue`), et un prénom n'est jamais dit par la voix,
seulement écrit sur l'étiquette. `lib/english/__tests__/talks.test.ts` vérifie
que chaque modèle est entendu comme complet et que rien d'autre ne se dit.

Ouverte aux élèves de l'étape 3 (bouton « Talk with Pio » au camp) et au
personnel, conversation par conversation après la leçon de son thème.
