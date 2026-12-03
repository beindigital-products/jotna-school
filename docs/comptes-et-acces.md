# Comment on obtient un compte

Jotna School n'est pas encore lancé. Le site annonce « Lancement
prochainement », et **personne ne crée de compte de sa propre initiative sans
un code d'invitation** remis par l'équipe. Les autres chemins partent tous de
quelqu'un qui a déjà un compte, et chacun fait son propre contrôle avant de
créer quoi que ce soit.

## Avant le lancement : l'inscription se fait sur invitation

Demande du propriétaire, 12 novembre 2026.

**Ce que voit un visiteur.** Les boutons d'inscription sont toujours là. Sur la
page d'accueil et sur l'écran de connexion, ils ouvrent la pop-up « Lancement
prochainement » (`components/launch/signup-gate.tsx`) : le projet n'est pas
encore en ligne, il est en cours de lancement. La page `/register` affiche la
même annonce à qui y arrive par son adresse. Les deux proposent de saisir un
code d'invitation ; avec un code reconnu, le formulaire habituel s'ouvre.

**Ce que fait l'équipe.** L'écran `/admin/invitations` émet un code
(`JOTNA-7C4K-2MQX`) pour une personne ou pour un groupe, donne le lien qui le
porte (`/register/?code=…`, la personne n'a alors rien à taper), le désactive,
et montre qui s'en est servi.

**Ce qui ferme vraiment la porte.** Un écran se contourne : les fonctions
Convex sont une API publique. Le refus est donc au serveur, à deux endroits de
`convex/auth.ts`.

1. `Password.profile()` refuse `flow: "signUp"` quand aucun code n'est joint.
   Il ne lit pas la base : le fournisseur l'appelle sans l'attendre.
2. `createOrUpdateUser` consomme le code (`invitations.redeemInvitation`) dans
   la mutation qui crée le compte. Code inconnu, désactivé ou épuisé : la
   mutation lève, et Convex n'écrit rien, ni compte ni place comptée. Deux
   inscriptions simultanées sur la dernière place n'entrent pas toutes les
   deux.

`createOrUpdateUser` est commun à tous les chemins, provisionnements compris.
Il reconnaît une inscription publique au champ que `profile()` joint au profil
(`SELF_SIGNUP_INVITATION_FIELD`) : `profile()` n'est appelé que par les flux du
fournisseur `Password`, jamais par `createAccount`, donc un provisionnement ne
porte pas ce champ et ne demande pas de code. Seule exception avant le
lancement : l'inscription par billet parent, qui le joint elle-même (voir plus
bas).

Les règles (forme du code, motifs de refus, phrases) sont dans
`convex/invitationRules.ts`, pures et testées ; les fonctions dans
`convex/invitations.ts`.

**Sur un déploiement neuf**, il n'y a pas encore d'administrateur, donc
personne pour ouvrir la console. Une mutation interne émet un code depuis la
ligne de commande :

```bash
npx convex run invitations:issue '{"label":"Équipe Jotna","maxUses":1}'
```

**Le jour du lancement**, pour rouvrir l'inscription à tous :

- au serveur, retirer le contrôle du code dans `Password.profile()` et l'appel
  à `redeemInvitation` dans `createOrUpdateUser` (`convex/auth.ts`) ;
- dans `parentLink.signUpWithCode`, retirer l'exigence du code d'invitation et
  le champ « Code d'invitation » de `/register/code`, en gardant un frein
  d'essais ratés (aujourd'hui posé sur le code d'invitation) ;
- sur le site, retirer `SignupGateProvider` de `app/page.tsx` et de
  `app/(auth)/layout.tsx` (les boutons redeviennent de simples liens), retirer
  l'étape du code dans `app/(auth)/register/page.tsx`, et reprendre les textes
  qui annoncent le lancement (`components/launch/launch-copy.ts`, la section
  « Commencer », la première question de la FAQ).

Les codes et leur historique peuvent rester en base : ils ne gênent rien.

## Qui crée quel compte

| Rôle | Qui crée le compte | Ce qui autorise |
| --- | --- | --- |
| `parent`, `professeur`, `directeur` | La personne, sur `/register` | Un code d'invitation, avant le lancement. Le rôle est filtré (`decideSelfSignupRole`) : jamais `student`, jamais `admin` |
| `parent` | La famille, sur `/register/code` | Un billet émis par l'école pour son enfant (`PIO-…`) ET, avant le lancement, un code d'invitation |
| `student` | Un parent, un professeur ou un directeur connecté | `studentAccounts.creationRights` : son enfant, ou une de ses classes |
| `student` | L'école, par import de sa liste d'élèves | Lien : le personnel n'importe que dans son école |
| `directeur`, `professeur` | L'équipe Jotna, depuis la fiche de l'école | `callerIsAdmin` |
| `admin` | Personne | Se pose sur le déploiement, hors de l'application |

Les deux premières lignes demandent un code d'invitation avant le lancement.
Le billet d'une école en tenait lieu jusqu'au 24 novembre 2026 ; la campagne QA
de ce jour a montré qu'un billet se devinait sans session (SEC-001@1853), et le
propriétaire a choisi d'exiger les deux.

## Comment chacun se connecte

**Un élève** saisit le code imprimé sur son billet, comme identifiant **et**
comme mot de passe. Un enfant de huit ans ne retient pas deux choses. Le champ
de connexion accepte donc du texte libre, pas seulement une adresse : avec
`type="email"`, le navigateur refusait la saisie avant même d'appeler le
serveur, et aucun élève ne pouvait entrer.

Un élève à code ne peut pas se dépanner seul, et c'est voulu : il n'a pas
d'adresse, donc « mot de passe oublié » ne mène nulle part. Un adulte de son
école réinitialise son code.

**Un parent, un professeur ou une école** qui s'est inscrit sur `/register` se
connecte avec l'adresse et le mot de passe qu'il a choisis.

**Un parent qui tient un billet de l'école** active son espace sur
`/register/code`, puis se connecte de la même façon. Ce code désigne un enfant,
sert une fois et expire.

**Un directeur ou un professeur créé par l'équipe Jotna** reçoit d'elle son
adresse et son mot de passe initial, et le change ensuite par « mot de passe
oublié ».

## Ouvrir une nouvelle école

Une école invitée s'inscrit elle-même sur `/register`, avec son code
d'invitation. L'équipe peut aussi l'ouvrir pour elle, depuis la console :

1. Créer l'école dans `/admin/ecoles`.
2. Enregistrer son contrat, sans quoi ses élèves seront bloqués par le
   contrôle d'accès.
3. Sur la fiche de l'école, section Personnel, créer le compte du directeur.
4. Le directeur crée ses classes, puis importe sa liste d'élèves.
5. L'import produit un billet par élève : un code de connexion pour l'enfant,
   un code de rattachement pour sa famille.

Le formulaire « Rattacher » de la même section sert un autre cas : une
personne qui a **déjà** un compte, par exemple un professeur qui enseigne dans
deux établissements. Lui créer un second compte lui donnerait deux identités.

## Lier un professeur à une école

Un professeur peut travailler seul, avec ses propres classes, ou faire partie
d'une ou de plusieurs écoles. Le lien est une ligne `schoolStaff`, et deux
chemins y mènent :

| Qui commence | Comment | Fonction |
| --- | --- | --- |
| Le professeur | Il saisit le code école (ECO-…) dans « Mes classes » | `classrooms.joinSchoolWithCode` |
| L'école | La direction saisit l'adresse e-mail d'un compte professeur dans « Mon école ». Le professeur voit l'invitation dans son espace et l'accepte ou la refuse | `schoolInvitations.inviteTeacher`, puis `schoolInvitations.respond` |

Dans une école, un professeur est lié à une classe (`schoolClasses.teacherId`).
L'invitation nomme donc sa classe dès que l'école en a : elle lui est attribuée
quand il accepte. Un professeur entré par le code école arrive sans classe ;
« Mon école » le signale (« Sans classe », « Sans professeur ») et la direction
attribue la classe depuis la liste des professeurs ou celle des classes.

Les cours particuliers du professeur restent à lui. Ses propres classes vivent
dans son espace personnel (une école de `kind: "personal"`), et rejoindre une
école ne les déplace pas : la direction ne voit que les classes de l'école.
Dans « Mes classes », le professeur a un groupe « Mes cours particuliers » et
un groupe par école ; à la création d'une classe, il choisit à qui elle est
(`classrooms.createMyClass`, argument `schoolId`).

Le professeur doit accepter l'invitation : une direction ne lie personne sans
son accord. Une invitation
sans réponse tombe au bout de trente jours, et la direction peut l'annuler.

L'invitation vise un compte professeur qui existe déjà. Un professeur sans
compte reçoit le code école et le saisit après son inscription.

La direction gère ses professeurs sur la page « Professeurs »
(`/school/teachers`) : liste, classe de chacun, invitations, anciens professeurs.

Retirer un professeur lui coupe l'accès tout de suite : sa ligne `schoolStaff`
passe à `removed`, et il est détaché des classes de l'école, donc de leurs
élèves, rapports compris. La ligne garde qui a défait le lien (`removedBy`) :
un professeur retiré par l'école ne revient pas avec le code école
(`joinSchoolWithCode` le refuse), seulement sur une nouvelle invitation. Celui
qui est parti de lui-même peut revenir par le code.

Pour défaire le lien : la direction retire le professeur (« Professeurs »), ou le
professeur quitte l'école (« Mes classes », `classrooms.leaveSchool`). Dans les
deux cas, les classes de l'école y restent, sans professeur, et la direction
leur en attribue un autre. Ses cours particuliers ne changent pas.

## Les codes sont à usage unique ou freinés

Après la campagne de tests du 24 novembre 2026 (`qa-report/2026-11-24-1649`) :

- **Code élève (ELV-)** : il sert une fois. Quand un professeur ajoute l'enfant
  à sa classe, un nouveau code remplace l'ancien (`classrooms.addStudentByCode`),
  et la famille le retrouve sur « Mes enfants ». Un professeur retiré ne peut
  donc plus rejouer un code qu'il connaissait.
- **Essais de codes élèves** : la vérification est une mutation
  (`classrooms.checkStudentCode`) qui compte les codes inexistants. Au-delà de
  dix par dix minutes, un professeur est freiné (`convex/codeAttempts.ts`).
  L'ancienne requête de lecture, qu'on balayait à 2 000 essais par seconde,
  n'existe plus.
- **Code de connexion de l'élève** : six chiffres pour tout compte créé ou
  réinitialisé (quatre avant, soit 9 000 valeurs par prénom). Les codes à
  quatre chiffres déjà donnés restent valables jusqu'au « nouveau code ».
  Restent à faire : une limite globale d'essais de connexion, que la
  bibliothèque d'authentification ne fournit que par identifiant, et le
  renouvellement des codes de connexion quand un professeur quitte une école.

## Ce qui a été retiré, et ce qui l'a remplacé

`profiles.createChildAccount` laissait n'importe quel compte authentifié
fabriquer un compte élève, à l'adresse et au mot de passe de son choix, puis
se déclarer son tuteur. Cette action et l'écran `/parent/children/add` ont
disparu ensemble.

`studentAccounts.createStudent` la remplace, avec une garde de LIEN
(`creationRights`) : un parent ne crée que le compte de son enfant, un
professeur ou un directeur que dans une de ses classes. Le compte n'a ni
adresse ni mot de passe choisi : son identifiant et son mot de passe sont le
code de connexion engendré pour l'enfant.

## Faiblesse connue

`parentLink.signUpWithCode` est publique et non authentifiée : elle ne peut
pas l'être autrement, son appelant n'a pas encore de compte. Depuis le 24
novembre 2026, elle exige un code d'invitation, et chaque billet refusé compte
contre ce code : 5 billets faux en 15 minutes bloquent le code d'invitation 15
minutes (`attemptLimits`, portée `parentTicket`). Une action n'a pas d'adresse
IP à freiner ; le code d'invitation est la clé que l'attaquant ne choisit pas.

Les codes promo sont freinés de la même façon, par compte (`coupons.redeem`,
5 essais ratés en 15 minutes) ; un appel sans session est refusé sans lire le
code. Règles : `convex/attemptLimitRules.ts`.

Un parent connecté qui saisit un billet (`/parent/children/code`) passe par
deux mutations freinées par compte : `parentLink.checkCode` (aperçu du prénom)
et `redeemCode` (rattachement), 5 billets refusés en 15 minutes puis 30
minutes de blocage. L'ancienne requête `previewCode`, qui ne pouvait rien
compter, est supprimée. Le frein de l'inscription par billet lit et compte
dans une seule mutation (`parentLink.claimForSignup`), pour que des appels
simultanés ne le dépassent pas.

Limite assumée : le frein de l'inscription par billet porte sur le code
d'invitation. Cinq billets faux bloquent donc 15 minutes toutes les familles
qui partagent ce code d'invitation. Préférer des codes d'invitation à peu de
places pour les familles.

Reste sans frein : `invitations.check` (huit symboles, voir ci-dessous).

`invitations.check` est dans le même cas : la pop-up l'appelle sans session,
pour dire tout de suite si un code d'invitation est bon. Les codes d'invitation
ont donc huit symboles tirés au sort et non six (209 milliards de valeurs,
`invitationRules.buildInvitationCode`), et un code compromis se désactive
depuis `/admin/invitations`.

## Jeu de données de test

`convex/testSeedsSchool.ts` crée une école complète sur le déploiement de
développement : contrat actif, directeur, deux professeurs, deux classes et
huit élèves. Il refuse de s'exécuter si l'appelant ne nomme pas le déploiement
visé.

```bash
npx convex run testSeedsSchool:seedTestSchool '{"confirmDeployment":"<nom-du-deploiement>"}'
```

Il passe par le vrai pipeline d'import pour les élèves, plutôt que de recréer
des comptes à la main : un jeu de test qui contourne le chemin de production
ne teste que lui-même. Il rend tous les identifiants en sortie.
