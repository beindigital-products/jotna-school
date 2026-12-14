import { PRICE_LABEL, SCHOOL_PRICE_LABEL } from "./offer";
import { SITE_DEFINITION, SUBJECTS } from "@/lib/seo/site";

/**
 * LES QUESTIONS FRÉQUENTES, HORS DU COMPOSANT.
 *
 * Trois lecteurs : l'accordéon de la page (`faq.tsx`), les données
 * structurées FAQPage (`components/seo/structured-data.tsx`) et `/llms.txt`.
 * Ce fichier n'est pas un module client : une route serveur peut le lire.
 *
 * ÉCRIRE POUR LES PARENTS ET POUR LES IA (référencement IA, 14 décembre 2026) :
 * la première phrase de chaque réponse répond seule à la question, sans le
 * titre autour, car un moteur de réponse la cite souvent seule. Les détails
 * viennent après. Une question est posée comme un parent la taperait.
 *
 * Rien ici ne promet ce que le code ne fait pas (voir `lib/seo/site.ts`).
 */
export type FaqItem = { q: string; a: string };

const subjectsSentence = `${SUBJECTS.slice(0, -1).join(", ").toLowerCase()} et ${SUBJECTS[SUBJECTS.length - 1].toLowerCase()}`;

export const FAQ_ITEMS: FaqItem[] = [
  // Avant le lancement : la première question que pose un visiteur qui vient
  // de lire « Lancement prochainement ». Elle reste en tête (test
  // `launch-announcement.test.tsx`).
  {
    q: "Quand Jotna School sera-t-il disponible ?",
    a: "Très bientôt : le lancement est en cours. D'ici là, seules les personnes qui ont reçu un code d'invitation peuvent créer un compte.",
  },
  {
    q: "Qu'est-ce que Jotna School ?",
    a: `${SITE_DEFINITION} Chaque exercice est relu par un professeur avant publication.`,
  },
  {
    q: "Jotna School suit-il le programme officiel sénégalais ?",
    a: `Oui. Les exercices suivent le programme officiel sénégalais du CI au CM2, dans sept matières : ${subjectsSentence}. L'anglais s'y ajoute, avec une partie à l'oral.`,
  },
  {
    q: "Combien coûte Jotna School ?",
    a: `Pour une famille : ${PRICE_LABEL}. L'élève accède à tous les exercices de sa classe. Pour une école : ${SCHOOL_PRICE_LABEL}.`,
  },
  {
    q: "À quel âge s'adresse Jotna ?",
    a: "Jotna s'adresse aux enfants du CI au CM2, de 6 à 11 ans environ. Certains chapitres conviennent aussi aux élèves de 6e en révision.",
  },
  {
    q: "Mon enfant ne sait pas encore lire : peut-il utiliser Jotna ?",
    a: "Oui. Au CI, chaque réponse qui nomme une chose (un animal, un fruit, un objet) montre son image à côté du mot, et Pio lit les consignes à voix haute au CI et au CP.",
  },
  {
    q: "Qu'y a-t-il en plus des matières ?",
    a: "L'anglais à l'oral, inclus dans l'anglais : un défi du jour, des histoires lues à voix haute et, au CM, une conversation avec Pio. Une école peut aussi activer des modules pour ses élèves : « Code avec Pio », pour apprendre à programmer du CI au CM2, et « Arabe & Coran ». « Les robots de Bitou », un atelier de robotique en 3D, arrive bientôt.",
  },
  {
    q: "Jotna School marche-t-il sans internet ?",
    a: "Dans l'application iOS et Android, oui : une fois l'enfant connecté sur l'appareil, il joue ses exercices sans réseau et ses progrès s'envoient au retour de la connexion. Sur le site web, une connexion est nécessaire. L'application est à venir.",
  },
  {
    q: "Peut-on utiliser Jotna sur tablette ou mobile ?",
    a: "Oui, le site s'adapte à l'ordinateur, à la tablette et au téléphone. Une application iOS et Android est à venir.",
  },
  {
    q: "Qui crée le compte de l'enfant ?",
    a: "Son parent, depuis son espace parent, ou son professeur, depuis l'une de ses classes. L'enfant reçoit un code de connexion qu'il saisit sur le site pour se connecter.",
  },
  {
    q: "Comment mon enfant rejoint-il la classe de son professeur ?",
    a: "Dans votre espace parent, chaque enfant a un code élève (il commence par ELV-). Donnez-le au professeur : il le saisit, et votre enfant apparaît dans sa classe. Vous gardez l'accès à son suivi.",
  },
  {
    q: "Mon enfant a besoin d'une adresse email ?",
    a: "Non. L'adulte qui crée son compte reçoit un code de connexion personnel, et ce code suffit pour se connecter.",
  },
  {
    q: "Jotna remplace-t-il le professeur ?",
    a: "Non. Jotna fait pratiquer chaque jour ce que l'enfant apprend en classe. Le professeur qui l'utilise avec sa classe suit les progrès de chacun de ses élèves.",
  },
  {
    q: "Comment sont conçus les exercices ?",
    a: "Les exercices sont rédigés à partir de supports pédagogiques puis relus par un professeur avant publication. Aucun contenu n'est diffusé sans validation humaine.",
  },
  {
    q: "Quelles données sont collectées sur mon enfant ?",
    a: "Uniquement les informations nécessaires au suivi de progression : exercices réalisés, temps passé, score. Aucune donnée n'est vendue ou partagée, et Jotna n'affiche aucune publicité.",
  },
];
