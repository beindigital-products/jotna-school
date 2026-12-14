"use client";

import { useState } from "react";

import { SEGMENT, SEGMENT_ITEM, WOOD } from "./landing-style";

/**
 * EN PLUS DES MATIÈRES : l'anglais à l'oral, « Code avec Pio », « Les robots de
 * Bitou » et « Arabe & Coran », un onglet chacun.
 *
 * CE QUE DIT CHAQUE ONGLET EST CE QUE FAIT L'APPLICATION (vérifié le 14 décembre
 * 2026), et rien de plus :
 *
 *   - l'anglais à l'oral fait partie de la matière : toute école abonnée l'a
 *     (`docs/module-anglais.md`, §16 : défi du jour, s'entraîner, feu de camp,
 *     33 histoires, « Talk with Pio » pour l'étape 3) ;
 *   - « Code avec Pio » et « Arabe & Coran » sont des modules qu'une école
 *     allume (`convex/moduleCatalog.ts`), éteints par défaut ;
 *   - « Les robots de Bitou » est construit (six niveaux, 126 missions,
 *     `docs/module-robotique.md`, §8) mais pas encore ouvert depuis l'accueil de
 *     l'élève : l'onglet dit « Bientôt ». Le jour où le module s'allume et se lie,
 *     changer son étiquette ici.
 *
 * LES IMAGES SONT DE VRAIES CAPTURES de l'application (`public/images/vitrine/`),
 * prises sur un téléphone de 390 points de large : la robotique et le code sur
 * leurs pages de démonstration (`/dev/robotique`, `/dev/code`), l'anglais dans
 * l'espace élève d'un compte de test. Les refaire quand l'écran change.
 */
type Status = "inclus" | "ecole" | "bientot";

type ModuleTab = {
  id: string;
  label: string;
  status: Status;
  title: string;
  pitch: string;
  points: string[];
  /** Une capture d'écran de téléphone, ou l'illustration ronde du module. */
  image: { src: string; width: number; height: number; position?: string; round?: boolean };
  caption: string;
};

const STATUS_LABEL: Record<Status, string> = {
  inclus: "Inclus dans l'anglais",
  ecole: "Module à activer par l'école",
  bientot: "Bientôt",
};

const STATUS_STYLE: Record<Status, string> = {
  inclus: "bg-[#e3f1d6] text-savanna-leaf-deep",
  ecole: "bg-[#dcefee] text-[#0f5e58]",
  bientot: "bg-[#fdeecb] text-[#a5602c]",
};

const MODULES: ModuleTab[] = [
  {
    id: "anglais",
    label: "Anglais à l'oral",
    status: "inclus",
    title: "L'anglais, à voix haute",
    pitch:
      "En plus des exercices écrits, Pio part en voyage avec l'enfant : en Gambie avec Lamin, au Ghana avec Ama, au Nigeria avec Tunde, puis à Londres. L'enfant écoute, répète et répond au micro. Pio corrige sa prononciation sans jamais dire « faux ».",
    points: [
      "Un défi du jour, et des manches pour revoir les mots déjà appris",
      "33 histoires illustrées, lues à voix haute, une par thème",
      "Au CM, « Talk with Pio » : l'enfant répond à Pio, qui redit sa phrase correctement",
      "Un feu de camp qui grandit avec les jours joués, sans reproche pour un jour manqué",
    ],
    image: { src: "/images/vitrine/anglais.webp", width: 780, height: 1328, position: "50% 100%" },
    caption: "Capture de l'application : le camp de l'anglais au CM.",
  },
  {
    id: "code",
    label: "Code avec Pio",
    status: "ecole",
    title: "Apprendre à programmer en réparant Bitou",
    pitch:
      "Un petit robot est tombé du ciel. Pour le réparer, l'enfant apprend à lui parler : des flèches au CI, puis les boucles, les conditions, les fonctions et le texte au CM2. Tout est dit à voix haute.",
    points: [
      "Un parcours pour chaque classe, du CI au CM2",
      "11 jeux de logique et 56 étapes : déduction, circuits ET et OU, la grue du port, les tours de Mame",
      "Une erreur n'est jamais une faute : Bitou fait « oups », et l'enfant corrige son programme",
      "Des capsules « Citoyen du numérique » pour comprendre les écrans, les données et l'IA",
    ],
    image: { src: "/images/vitrine/code.webp", width: 780, height: 1688, position: "50% 100%" },
    caption: "Capture de l'application : Pio et Bitou au camp.",
  },
  {
    id: "robotique",
    label: "Les robots de Bitou",
    status: "bientot",
    title: "Construire son robot et le programmer, en 3D",
    pitch:
      "Bitou ouvre l'atelier des robots. L'enfant choisit les pièces de son robot, le programme, puis le regarde rouler pour aider les gens du village : récolter les mangues du jardin, porter les paniers du marché, éteindre un feu.",
    points: [
      "Six niveaux qui ne dépendent pas de la classe : l'adulte choisit le départ, l'enfant monte en réussissant les défis",
      "126 missions courtes, avec une seule idée nouvelle à chaque fois",
      "Aux premiers niveaux, une carte « En vrai » donne les touches du Bee-Bot pour refaire la mission en classe",
      "En 3D, et en 2D sur les téléphones plus modestes",
    ],
    image: { src: "/images/vitrine/robotique.webp", width: 780, height: 1688, position: "50% 55%" },
    caption: "Capture de l'application : une mission du premier niveau.",
  },
  {
    id: "arabe",
    label: "Arabe & Coran",
    status: "ecole",
    title: "Lire l'arabe, de l'alphabet aux sourates",
    pitch:
      "Un parcours en six niveaux pour apprendre à lire l'arabe, de l'alphabet jusqu'aux premières sourates. Chaque niveau prépare le suivant.",
    points: [
      "L'alphabet : écouter, reconnaître, prononcer, écrire du doigt",
      "Les voyelles et les premières syllabes, puis les premiers mots",
      "Les premières sourates, verset par verset",
      "Mémoriser, avec des révisions espacées",
    ],
    image: { src: "/images/coran/medallion.jpg", width: 512, height: 512, round: true },
    caption: "Les élèves d'une école qui ne l'a pas demandé ne voient pas ce module.",
  },
];

export function Modules() {
  const [selected, setSelected] = useState(MODULES[0].id);
  const current = MODULES.find((m) => m.id === selected) ?? MODULES[0];

  return (
    <section id="modules" className="bg-[#fdeecb]">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a5602c]">En plus des matières</p>
          <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-[1.1] text-[#2b1d0e] sm:text-[42px]">
            Parler anglais, coder, construire des robots.
          </h2>
          <p className="mt-4 text-base leading-7 text-[#6b563f] sm:text-lg">
            L&apos;anglais à l&apos;oral fait partie de la matière. Les autres modules, une école les active pour
            ses élèves.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <div
            role="group"
            aria-label="Module"
            className={`${SEGMENT} flex-wrap justify-center gap-y-1 bg-[#8a4b1f]/12`}
          >
            {MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === selected}
                onClick={() => setSelected(m.id)}
                data-track="module_tab_selected"
                data-track-module={m.id}
                className={`${SEGMENT_ITEM} cursor-pointer text-[#2b1d0e] ${
                  m.id === selected ? "bg-savanna-sun" : "hover:bg-[#8a4b1f]/10"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]" aria-live="polite">
          <div className="min-w-0">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] ${STATUS_STYLE[current.status]}`}
            >
              {STATUS_LABEL[current.status]}
            </span>
            <h3 className="mt-3 text-balance font-display text-2xl font-bold text-[#2b1d0e] sm:text-3xl">
              {current.title}
            </h3>
            <p className="mt-3 text-base leading-7 text-[#2b1d0e]">{current.pitch}</p>
            <ul className="mt-4 space-y-2.5 text-base leading-6 text-[#2b1d0e]">
              {current.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1 size-4 flex-none rounded-full bg-savanna-sun shadow-[inset_0_0_0_4px_#fdeecb,0_0_0_2px_#c97f00]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <figure className="mx-auto w-full max-w-[300px] sm:max-w-[320px]">
            {current.image.round ? (
              // eslint-disable-next-line @next/next/no-img-element -- illustration ronde ; `next/image` n'apporte rien sous export statique
              <img
                key={current.id}
                src={current.image.src}
                alt=""
                width={current.image.width}
                height={current.image.height}
                loading="lazy"
                className="mx-auto aspect-square h-auto w-full max-w-[260px] rounded-full border-[6px] border-[#fffdf7] object-cover shadow-[0_6px_0_#ecd9ac]"
              />
            ) : (
              <div className={WOOD}>
                {/* eslint-disable-next-line @next/next/no-img-element -- capture d'écran ; `next/image` n'apporte rien sous export statique */}
                <img
                  key={current.id}
                  src={current.image.src}
                  alt={current.caption}
                  width={current.image.width}
                  height={current.image.height}
                  loading="lazy"
                  style={{ objectPosition: current.image.position }}
                  className="aspect-[9/16] h-auto w-full rounded-[16px] object-cover"
                />
              </div>
            )}
            <figcaption className="mt-3 text-center text-sm leading-6 text-[#6b563f]">{current.caption}</figcaption>
          </figure>
        </div>

        <p className="mt-10 text-center text-sm leading-6 text-[#6b563f]">
          À venir : l&apos;espagnol, l&apos;italien et d&apos;autres modules, au fur et à mesure.
        </p>
      </div>
    </section>
  );
}
