"use client";

import { useState } from "react";

import { SEGMENT, SEGMENT_ITEM, WOOD } from "./landing-style";
import { ParentPreview } from "./space-preview/parent-preview";
import { SchoolPreview } from "./space-preview/school-preview";
import { TeacherPreview } from "./space-preview/teacher-preview";

/**
 * TROIS ESPACES D'ADULTE, UN ONGLET CHACUN : parent, professeur, école. L'école
 * a le sien, comme les deux autres : c'est elle qui partage le code école et
 * active les modules.
 *
 * L'APERÇU EST UNE MAQUETTE INTERACTIVE de l'espace choisi
 * (`components/landing/space-preview/`) : même coque, mêmes couleurs et mêmes
 * écrans que l'application, mais avec des noms et des chiffres inventés, sans
 * compte ni serveur. Il reste étiqueté « Exemple d'écran ».
 */
type Space = { id: string; label: string; title: string; points: string[]; hint: string; Preview: () => React.ReactNode };

const SPACES: Space[] = [
  {
    id: "parent",
    label: "Parent",
    title: "Suivre sans surveiller",
    points: [
      "Un seul compte pour tous vos enfants",
      "Des rapports clairs, chapitre par chapitre",
      "Un résumé de la semaine par e-mail, le dimanche",
      "Un carnet de compétences : acquis, en cours, à revoir",
      "Un défi à faire en famille chaque semaine, qui rapporte des cauris",
      "Une notification quand un badge est gagné",
      "Un temps d'écran maîtrisé",
    ],
    hint: "Ouvrez la progression d'un enfant ou un rapport.",
    Preview: ParentPreview,
  },
  {
    id: "professeur",
    label: "Professeur",
    title: "Guider toute la classe",
    points: [
      "Vos classes créées en quelques clics",
      "Un élève ajouté avec son code élève",
      "Le suivi de chaque élève, avec son carnet de compétences",
      "Le mode classe : une seule tablette, chaque élève touche son prénom et joue",
      "Les difficultés qui reviennent, repérées pour vous",
      "Des contenus validés avant publication",
    ],
    hint: "Ouvrez une classe, cherchez un élève, lisez un rapport.",
    Preview: TeacherPreview,
  },
  {
    id: "ecole",
    label: "École",
    title: "Voir toute l'école",
    points: [
      "Votre établissement inscrit par le directeur",
      "Un code école à partager avec les professeurs",
      "Toutes les classes sur un seul écran",
      "Chaque classe confiée à un professeur",
      "Des modules à activer : Code avec Pio, Arabe & Coran",
    ],
    hint: "Confiez la classe de CM2 B à un professeur, ouvrez les élèves d'une classe.",
    Preview: SchoolPreview,
  },
];

export function ForWhom() {
  const [selected, setSelected] = useState(SPACES[0].id);
  const space = SPACES.find((s) => s.id === selected) ?? SPACES[0];

  return (
    <section id="pour-qui" className="bg-[#e3f1d6]">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a5602c]">Pour les adultes</p>
          <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-[1.1] text-[#2b1d0e] sm:text-[42px]">
            L&apos;enfant joue. Vous suivez ses progrès.
          </h2>
          <p className="mt-4 text-base leading-7 text-[#6b563f] sm:text-lg">
            Chaque rôle dispose de son espace.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <div role="group" aria-label="Espace" className={`${SEGMENT} bg-savanna-leaf-deep/15`}>
            {SPACES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === selected}
                onClick={() => setSelected(s.id)}
                data-track="audience_tab_selected"
                data-track-audience={s.id}
                className={`${SEGMENT_ITEM} cursor-pointer text-[#2b1d0e] ${
                  s.id === selected ? "bg-savanna-sun" : "hover:bg-savanna-leaf-deep/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#2b1d0e] sm:text-3xl">{space.title}</h3>
            <ul className="mt-4 space-y-2.5 text-base leading-6 text-[#2b1d0e]">
              {space.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1 size-4 flex-none rounded-full bg-savanna-leaf-deep shadow-[inset_0_0_0_4px_#e3f1d6,0_0_0_2px_#3f8a2f]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <figure className="min-w-0">
            <div className={WOOD}>
              <div className="mb-2 flex items-center gap-2 px-1.5 pt-0.5 text-[#fff1d6]">
                <span aria-hidden className="flex gap-1">
                  <span className="size-2.5 rounded-full bg-[#fff1d6]/35" />
                  <span className="size-2.5 rounded-full bg-[#fff1d6]/35" />
                  <span className="size-2.5 rounded-full bg-[#fff1d6]/35" />
                </span>
                <span className="ml-auto rounded-md border border-dashed border-[#fff1d6]/70 px-2 py-0.5 text-[11px] font-medium">
                  Exemple d&apos;écran
                </span>
              </div>
              <section aria-label={`Aperçu interactif de l'espace ${space.label.toLowerCase()}, avec des données d'exemple`}>
                <space.Preview key={space.id} />
              </section>
            </div>
            <figcaption className="mt-3 text-center text-sm text-[#6b563f]">
              <span className="font-semibold text-[#2b1d0e]">Essayez :</span> {space.hint} Noms et chiffres inventés.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
