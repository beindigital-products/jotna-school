# Référencement : Google et les moteurs de réponse IA

La vitrine (`app/page.tsx`) vise deux lecteurs : les moteurs de recherche
(Google, Bing) et les assistants qui répondent aux parents (ChatGPT,
Perplexity, Claude, Google AI Overviews, Copilot). Mis en place le
14 décembre 2026.

## Où vit chaque chose

| Fichier | Rôle |
| --- | --- |
| `lib/seo/site.ts` | Domaine, nom, titre, description, définition en une phrase, matières, chemins privés. La source unique. |
| `components/landing/offer.ts` | Les libellés de prix, lus par la page, la FAQ, le JSON-LD et `/llms.txt`. |
| `components/landing/faq-items.ts` | Les questions fréquentes, hors du composant client. |
| `components/seo/structured-data.tsx` | JSON-LD : Organization, WebSite, WebApplication (offre famille), FAQPage. |
| `app/robots.ts` | Tout est ouvert sauf les espaces privés ; les robots IA sont nommés un par un. |
| `app/sitemap.ts` | L'accueil et les pages légales. |
| `app/llms.txt/route.ts` | La vitrine en Markdown pour les IA, construite au build depuis les mêmes sources. |
| `app/opengraph-image.png`, `app/twitter-image.png` | L'image de partage 1 200 × 630 (WhatsApp, réseaux). |

## Règles

- **Rien de faux.** Une IA répète ces phrases à des parents. Pas de promesse
  que le code ne tient pas : le hors-ligne est dans l'application (à venir),
  pas sur le site ; la robotique est « bientôt » ; l'offre n'a pas
  d'`availability` tant que la création de compte demande une invitation.
- **Réponse d'abord.** Dans `faq-items.ts`, la première phrase de chaque
  réponse se suffit : un moteur de réponse la cite souvent seule.
- **Le JSON-LD reprend la page mot pour mot.** La FAQPage est générée depuis
  `FAQ_ITEMS` ; ne pas y écrire de question absente de la page.
- **Les réponses restent dans le HTML.** L'accordéon de la FAQ utilise
  `hiddenUntilFound` : une réponse fermée est dans la page exportée. Sans lui,
  les robots qui n'exécutent pas le JavaScript ne lisaient aucune réponse.
- **Canonique par page.** L'accueil déclare `/` dans `app/page.tsx`, les pages
  légales la leur dans `legalMetadata`. Ne pas la remonter dans
  `app/layout.tsx` : chaque page s'y déclarerait copie de l'accueil.

`lib/seo/__tests__/seo.test.ts` casse si un robot IA est fermé, si un espace
privé entre au sitemap, ou si le JSON-LD et `/llms.txt` s'écartent de la FAQ.

## Hors du code, à faire par le propriétaire

- Déclarer le site dans Google Search Console et Bing Webmaster Tools, puis y
  soumettre `https://jotnaschool.com/sitemap.xml`. Bing alimente aussi
  ChatGPT et Copilot.
- Vérifier que l'hébergeur ou le pare-feu (Cloudflare notamment) ne bloque pas
  les robots IA par défaut.
- Créer une fiche Google Business Profile et obtenir des mentions sur des
  sites sénégalais (presse, écoles partenaires) : les IA citent ce que
  d'autres sites disent de Jotna, pas seulement ce que Jotna dit de lui-même.
