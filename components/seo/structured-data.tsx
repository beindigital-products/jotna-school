import { FAQ_ITEMS } from "@/components/landing/faq-items";
import { FAMILY_PRICE, PRICE_LABEL } from "@/components/landing/offer";
import {
  CONTACT_EMAIL,
  GRADES,
  SITE_DEFINITION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  SUBJECTS,
} from "@/lib/seo/site";

/**
 * LES DONNÉES STRUCTURÉES DE LA PAGE D'ACCUEIL (JSON-LD, schema.org).
 *
 * Google, Bing et les moteurs de réponse (ChatGPT, Perplexity, AI Overviews)
 * les lisent pour savoir, sans deviner, qui édite le site, ce qu'il vend, à
 * quel prix et pour qui. Un seul graphe, quatre nœuds liés par `@id` :
 *
 *   - Organization : l'éditeur, son logo, son adresse de contact ;
 *   - WebSite : le site, en français du Sénégal ;
 *   - WebApplication : le produit, ses classes, ses matières, son prix ;
 *   - FAQPage : les questions fréquentes, MOT POUR MOT celles de la page
 *     (`faq-items.ts`). Google exige que le balisage reprenne le texte visible.
 *
 * L'offre n'a pas d'`availability` : avant le lancement, personne ne peut
 * acheter (`docs/comptes-et-acces.md`). Dire « en stock » serait faux.
 *
 * Composant serveur : le script est écrit dans le HTML exporté, lisible par un
 * robot qui n'exécute pas le JavaScript.
 */
export function StructuredData() {
  const org = `${SITE_URL}/#organization`;
  const site = `${SITE_URL}/#website`;
  const app = `${SITE_URL}/#app`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/jotna-logo.png`,
        email: CONTACT_EMAIL,
        description: SITE_DEFINITION,
        areaServed: { "@type": "Country", name: "Sénégal" },
        knowsLanguage: ["fr"],
        contactPoint: {
          "@type": "ContactPoint",
          email: CONTACT_EMAIL,
          contactType: "customer support",
          availableLanguage: ["French"],
        },
      },
      {
        "@type": "WebSite",
        "@id": site,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "fr-SN",
        publisher: { "@id": org },
      },
      {
        "@type": "WebApplication",
        "@id": app,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DEFINITION,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        inLanguage: "fr",
        publisher: { "@id": org },
        audience: [
          {
            "@type": "EducationalAudience",
            educationalRole: "student",
            audienceType: `Élèves du primaire au Sénégal (${GRADES.join(", ")})`,
          },
          { "@type": "EducationalAudience", educationalRole: "parent" },
          { "@type": "EducationalAudience", educationalRole: "teacher" },
        ],
        about: [...SUBJECTS, "Anglais"].map((name) => ({ "@type": "Thing", name })),
        offers: {
          "@type": "Offer",
          name: "Abonnement famille",
          description: PRICE_LABEL,
          price: FAMILY_PRICE.amount,
          priceCurrency: FAMILY_PRICE.currency,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: FAMILY_PRICE.amount,
            priceCurrency: FAMILY_PRICE.currency,
            billingDuration: FAMILY_PRICE.period,
            referenceQuantity: {
              "@type": "QuantitativeValue",
              value: 1,
              unitText: "enfant",
            },
          },
          eligibleRegion: { "@type": "Country", name: "Sénégal" },
          seller: { "@id": org },
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        isPartOf: { "@id": site },
        inLanguage: "fr",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // `<` échappé : une réponse qui contiendrait « </script> » ne doit pas
      // pouvoir fermer la balise.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
