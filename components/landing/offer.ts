/**
 * LES PRIX, EN UN SEUL ENDROIT (demande du propriétaire, 24 novembre 2026) :
 *
 *   - une famille paie 7 000 F CFA par mois et par enfant ;
 *   - une école demande un devis.
 *
 * Ces libellés sont lus par la section des prix (`pricing.tsx`), les questions
 * fréquentes (`faq-items.ts`), les données structurées de la page d'accueil
 * (`components/seo/structured-data.tsx`) et `/llms.txt`. Ce module ne contient
 * aucun composant : un fichier serveur (route, métadonnées) peut l'importer
 * sans tirer de code React.
 */
export const PRICE_LABEL = "7 000 F CFA par mois et par enfant";
export const SCHOOL_PRICE_LABEL = "sur devis";

/** Le prix famille en chiffres, pour les données structurées (schema.org). */
export const FAMILY_PRICE = { amount: 7000, currency: "XOF", period: "P1M" } as const;
