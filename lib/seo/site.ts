/**
 * CE QUE LE SITE DIT DE LUI-MÊME AUX MOTEURS DE RECHERCHE ET AUX IA.
 *
 * Les métadonnées (`app/layout.tsx`), les données structurées
 * (`components/seo/structured-data.tsx`), `robots.txt`, `sitemap.xml` et
 * `/llms.txt` lisent ces constantes. Un fait qui change (domaine, adresse de
 * contact, liste des matières) se corrige ici, une fois.
 *
 * RÈGLE : rien ici ne promet ce que l'application ne fait pas. Les IA
 * (ChatGPT, Perplexity, Google AI Overviews) répètent ces phrases mot pour mot
 * à des parents ; une phrase fausse devient une réponse fausse.
 */

export const SITE_URL = "https://jotnaschool.com";
export const SITE_NAME = "Jotna School";
export const CONTACT_EMAIL = "contact@jotnaschool.com";

// Elles s'adressent aux parents, qui choisissent et paient, pas à l'enfant.
// Ce sont elles que Google et WhatsApp affichent quand un lien est partagé.
export const SITE_TITLE = "Jotna School : le programme du CI au CM2 en jeu";
export const SITE_DESCRIPTION =
  "Votre enfant s'exerce sur le programme officiel sénégalais du CI au CM2 en jouant avec Pio. Vous suivez ses progrès, chapitre par chapitre.";

/**
 * La définition en une phrase. C'est elle qu'une IA reprend quand un parent
 * demande « c'est quoi Jotna School ? » : le nom, la catégorie, le pays, les
 * classes et la preuve, dans cet ordre.
 */
export const SITE_DEFINITION =
  "Jotna School est une application d'exercices en jeu pour les élèves du primaire au Sénégal, du CI au CM2 : l'enfant pratique les sept matières du programme officiel sénégalais et l'anglais avec Pio, son guide, et ses parents suivent ses progrès chapitre par chapitre.";

/** Les sept matières du programme officiel, dans l'ordre de la vitrine. */
export const SUBJECTS = [
  "Français",
  "Mathématiques",
  "Éveil scientifique",
  "Histoire",
  "Géographie",
  "Instruction civique",
  "Éducation artistique",
] as const;

export const GRADES = ["CI", "CP", "CE1", "CE2", "CM1", "CM2"] as const;

/** Les espaces privés et les pages de travail : rien à indexer. */
export const PRIVATE_PATHS = [
  "/admin/",
  "/parent/",
  "/school/",
  "/teacher/",
  "/student/",
  "/classe/",
  "/post-auth/",
  "/login/",
  "/register/",
  "/forgot-password/",
  "/reset-password/",
  "/dev/",
];
