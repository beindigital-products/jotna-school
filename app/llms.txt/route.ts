import { FAQ_ITEMS } from "@/components/landing/faq-items";
import { PRICE_LABEL, SCHOOL_PRICE_LABEL } from "@/components/landing/offer";
import { LEGAL_DOCS } from "@/lib/legal/docs";
import {
  CONTACT_EMAIL,
  SITE_DEFINITION,
  SITE_NAME,
  SITE_URL,
  SUBJECTS,
} from "@/lib/seo/site";

// Export statique (`next.config.ts`) : le fichier `out/llms.txt` est écrit au build.
export const dynamic = "force-static";

/**
 * `/llms.txt` : LA VITRINE EN TEXTE, POUR LES IA (proposition llmstxt.org).
 *
 * Un assistant qui répond à un parent (« une application pour réviser le CE1
 * au Sénégal ? ») lit mieux un texte court et rangé qu'une page pleine
 * d'animations. Ce fichier dit l'essentiel en Markdown : définition, public,
 * matières, modules, prix, disponibilité, puis les questions fréquentes.
 *
 * Il est CONSTRUIT à partir des mêmes sources que la page (`faq-items.ts`,
 * `offer.ts`, `lib/seo/site.ts`) : un prix ou une réponse qui change sur la
 * page change ici au build suivant, sans seconde copie à tenir.
 */
export function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DEFINITION}`,
    "",
    "## En bref",
    "",
    "- Pour qui : les enfants du CI au CM2 (6 à 11 ans environ), leurs parents, leurs professeurs et leurs écoles, au Sénégal.",
    `- Matières : les sept matières du programme officiel sénégalais (${SUBJECTS.join(", ")}) et l'anglais.`,
    "- Comment : l'enfant progresse dans un monde de jeu avec Pio, son guide. Chaque exercice est relu par un professeur avant publication.",
    "- Enfants qui ne lisent pas encore : au CI, les réponses qui nomment une chose montrent son image ; au CI et au CP, Pio lit les consignes à voix haute.",
    "- Suivi : le parent suit les progrès de son enfant chapitre par chapitre dans son espace parent ; le professeur suit sa classe.",
    "- Modules : l'anglais à l'oral (inclus) ; « Code avec Pio » (programmation, du CI au CM2) et « Arabe & Coran », activés par l'école ; « Les robots de Bitou » (robotique en 3D) arrive bientôt.",
    "- Sans internet : l'application iOS et Android, à venir, se joue sans réseau une fois l'enfant connecté sur l'appareil. Le site web demande une connexion.",
    `- Prix : famille, ${PRICE_LABEL} ; école, ${SCHOOL_PRICE_LABEL}.`,
    "- Disponibilité : lancement prochain. Avant le lancement, la création d'un compte demande un code d'invitation.",
    "- Données : seules les informations utiles au suivi sont collectées ; aucune donnée n'est vendue, aucune publicité n'est affichée.",
    "",
    "## Pages",
    "",
    `- [Page d'accueil](${SITE_URL}/) : présentation, démonstration jouable, matières, modules, prix et questions fréquentes.`,
    `- [Les prix](${SITE_URL}/#prix)`,
    `- [Questions fréquentes](${SITE_URL}/#faq)`,
    "",
    "## Questions fréquentes",
    "",
    ...FAQ_ITEMS.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    "## Informations légales",
    "",
    ...LEGAL_DOCS.map((doc) => `- [${doc.label}](${SITE_URL}/legal/${doc.slug}/)`),
    "",
    "## Contact",
    "",
    `- ${CONTACT_EMAIL}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
