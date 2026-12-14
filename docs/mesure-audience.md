# Mesure d'audience de la vitrine (PostHog)

But : voir comment les parents et les écoles parcourent la page d'accueil, où ils
décrochent et ce qu'ils cliquent, pour l'améliorer.

## Ce qui est mesuré, et où

- **La vitrine seulement** : `/` et `/legal/*`. `SiteAnalytics`
  (`components/analytics/site-analytics.tsx`) n'est posé que là, et `before_send`
  (`lib/analytics/posthog.ts`) jette tout événement né sur une autre page.
  Jamais dans l'espace élève, les espaces adultes ni l'application iOS/Android.
- **Rien avant « Accepter »** : le paquet `posthog-js` n'est téléchargé qu'après
  l'accord. Un refus ne charge rien. Le choix est gardé six mois
  (`lib/analytics/consent.ts`), puis redemandé. Le lien « Gérer les cookies » du
  pied de page rouvre la bannière.
- **Champs masqués** dans les replays : tous les `<input>`, et tout élément
  `data-ph-mask` (formulaire de devis).
- **Visiteurs anonymes** : `person_profiles: "never"`, pas d'`identify`.
- Région **UE** (`eu.i.posthog.com`).

Les textes légaux (`lib/legal/docs.ts`, pages Cookies et Confidentialité) disent la
même chose. Si un de ces points change, changer les textes avec.

## Mise en service

1. Créer un projet sur PostHog **EU Cloud** (https://eu.posthog.com).
2. Copier la « Project API key » (commence par `phc_`). Elle est publique par nature.
3. Vercel, projet jotna-school, Settings, Environment Variables :
   `NEXT_PUBLIC_POSTHOG_KEY = phc_…` (Production, et Preview si voulu).
   Optionnel : `NEXT_PUBLIC_POSTHOG_HOST` (défaut `https://eu.i.posthog.com`).
4. Redéployer : l'export statique lit la clé **au build**.
5. Dans PostHog, Settings du projet : activer Session replay et Heatmaps,
   et ajouter `jotnaschool.com` aux domaines autorisés (Authorized URLs).

Sans clé, rien ne s'affiche et rien ne part : ni bannière, ni événement.

## Les événements

PostHog capte seul `$pageview`, `$pageleave` (avec la profondeur de défilement),
les clics (autocapture), les clics morts et les rage clicks. En plus :

| Événement | Propriétés | Quand |
| --- | --- | --- |
| `section_viewed` | `section`, `order` | une section passe au milieu de l'écran (une fois par visite) |
| `signup_cta_clicked` | `section`, `label`, `signup_role` | un bouton d'inscription (`SignupLink`) |
| `launch_popup_opened` | `signup_role` | la pop-up « Lancement prochainement » s'ouvre |
| `invitation_code_accepted` | `signup_role` | un code d'invitation est accepté dans la pop-up |
| `login_clicked` | `section` | un lien « Se connecter » |
| `nav_clicked` | `section`, `target` | un lien d'ancre (menu, « Voir comment s'inscrire »…) |
| `hero_role_selected` | `role` | Parent / Professeur / École dans le haut de page |
| `module_tab_selected` | `module` | un onglet de la section Modules |
| `audience_tab_selected` | `audience` | un onglet de « Pour qui » |
| `exercise_catalog_opened` | | « Voir tous les exercices » |
| `quick_play_completed` | `errors` | le mini-jeu est fini |
| `quick_play_replayed` | | « Rejouer » |
| `quote_request_opened` | | « Demander un devis » |
| `quote_request_sent` | `school_type` | devis envoyé (rien de ce que la personne a écrit) |
| `faq_toggled` | `question` | une question de la FAQ s'ouvre ou se ferme |

Ajouter un événement : poser `data-track="nom"` (et des `data-track-xxx`) sur le
bouton, ou appeler `track()` de `lib/analytics/posthog.ts`.

## Tableaux conseillés dans PostHog

- **Entonnoir de lecture** : `section_viewed` filtré par `section` = accueil, jouer,
  matieres, modules, pour-qui, prix, faq, commencer. Montre où les visiteurs
  arrêtent de descendre.
- **Entonnoir d'inscription** : `$pageview` → `signup_cta_clicked` →
  `launch_popup_opened` → `invitation_code_accepted`.
- **Entonnoir école** : `$pageview` → `section_viewed (prix)` →
  `quote_request_opened` → `quote_request_sent`.
- **Tendance** `signup_cta_clicked` ventilé par `section` : quels boutons servent.
- **Heatmap** et **replays** de la page `/`, filtrés sur mobile.
