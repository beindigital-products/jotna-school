import type { Metadata, Viewport } from "next";
import { Poppins, Geist_Mono, Fredoka, Amiri } from "next/font/google";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { OfflineProvider } from "@/components/offline/offline-provider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo/site";

const poppins = Poppins({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// D16 — display font for kid surfaces (h1/h2 in /student/*).
// Variable axis = weight; only Latin subset (~40kb gzip).
const fredoka = Fredoka({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Module « Arabe & Coran » — la police du texte arabe et du Coran.
//
// AMIRI, ET PAS UNE POLICE SYSTÈME. L'arabe des polices d'interface place mal
// les voyelles brèves et écrase les points quand la lettre est attachée : sur
// un écran de téléphone, un enfant ne distingue plus بَ de بِ, qui est
// exactement ce que le niveau 2 lui demande de distinguer. Amiri est un naskh
// de tradition typographique, dessiné pour le texte vocalisé.
//
// `subsets: ["arabic"]` seulement : le latin de cette page vient de Poppins,
// et embarquer le latin d'Amiri doublerait le téléchargement pour rien.
//
// La variable `--font-arabic` est lue à deux endroits : la classe
// `.font-arabic` (app/globals.css) et le carré d'écriture, qui doit dessiner
// son modèle DANS LA MÊME POLICE que la lettre affichée, sans quoi la note du
// tracé jugerait contre un dessin que l'enfant n'a jamais vu
// (components/arabic/tracing-canvas.tsx).
const amiri = Amiri({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

// `viewportFit: "cover"` : dans l'application Capacitor, le webview dessine
// sous la barre d'état et l'îlot dynamique. Sans cette valeur,
// `env(safe-area-inset-top)` vaut zéro et rien ne peut s'en écarter — le HUD
// de l'espace élève passait sous l'horloge iOS. Sur le web, aucun effet.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// MÉTADONNÉES DU SITE : elles s'adressent aux parents, qui choisissent et
// paient, pas à l'enfant. Les textes vivent dans `lib/seo/site.ts`, lus aussi
// par les données structurées, `robots.txt`, `sitemap.xml` et `/llms.txt`.
// L'image de partage est `app/opengraph-image.png` (convention de fichier de
// Next : elle s'ajoute seule à `openGraph` et à `twitter`).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "programme officiel sénégalais",
    "exercices CI CP CE1 CE2 CM1 CM2",
    "soutien scolaire primaire Sénégal",
    "révision primaire en jeu",
    "application éducative Sénégal",
    "suivi scolaire parents",
    "arabe et Coran enfants",
    "apprendre à coder enfant",
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "fr_SN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${poppins.variable} ${geistMono.variable} ${fredoka.variable} ${amiri.variable} h-full antialiased`}
      style={{ colorScheme: "light" }}
    >
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <ConvexClientProvider>
          {/* L'espace élève se joue d'abord sur l'appareil (`docs/hors-ligne.md`).
              Sur le site web, ce fournisseur ne fait rien. */}
          <OfflineProvider>{children}</OfflineProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
