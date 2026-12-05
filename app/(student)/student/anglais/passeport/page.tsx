"use client";

/**
 * MON PASSEPORT — ce que l'enfant sait faire, sans examen.
 *
 * Un tampon par pays, quand toutes ses leçons sont finies ; et la liste des
 * « I can… » (sur le modèle des descripteurs du CECRL), un par thème dont toutes
 * les leçons de l'étape sont faites. C'est ce qu'un parent lit pour savoir où
 * en est son enfant (docs/module-anglais.md, section 13, point 8).
 */

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft, Check } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { LEVEL_INFO } from "@/convex/english/levels";
import { CAN_DO, WORLD } from "@/lib/english/world";

export default function PassportPage() {
  const path = useQuery(api.english.lessons.getPath);
  const completed = useMemo(
    () => new Set((path?.progress ?? []).filter((p) => p.status === "completed").map((p) => p.lessonKey)),
    [path],
  );

  const stamps = ([1, 2, 3] as const).map((stage) => {
    const lessons = ENGLISH_CURRICULUM.filter((l) => l.stage === stage);
    const done = lessons.filter((l) => completed.has(l.key)).length;
    return { stage, done, total: lessons.length, full: done === lessons.length };
  });

  const canDo = ([1, 2, 3] as const).flatMap((stage) => {
    const themes = [...new Set(ENGLISH_CURRICULUM.filter((l) => l.stage === stage && !l.party).map((l) => l.themeKey))];
    return themes
      .filter((theme) => CAN_DO[theme])
      .map((theme) => {
        const lessons = ENGLISH_CURRICULUM.filter((l) => l.stage === stage && l.themeKey === theme);
        const done = lessons.filter((l) => completed.has(l.key)).length;
        return { key: `${stage}-${theme}`, stage, ...CAN_DO[theme], state: done === lessons.length ? "ok" : done > 0 ? "doing" : "todo" };
      });
  });

  return (
    <div className="min-h-dvh bg-red-900 px-3 pb-16 pt-4">
      <div className="mx-auto max-w-xl">
        <header className="mb-3 flex items-center gap-3">
          <Link href="/student/anglais" aria-label="Retour au voyage" className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow">
            <ArrowLeft className="h-5 w-5 text-amber-900" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-black text-amber-200">Mon passeport</h1>
            {path && <p className="text-sm text-red-100">{path.name} · {LEVEL_INFO[path.level].title}</p>}
          </div>
        </header>

        <div className="rounded-3xl bg-[#fffaf0] p-4 shadow-2xl ring-8 ring-amber-200">
          <h2 className="mb-3 font-display text-sm font-black tracking-widest text-red-900">LES TAMPONS</h2>
          <div className="grid grid-cols-3 gap-3">
            {stamps.map((s) => (
              <div
                key={s.stage}
                className={`flex aspect-square flex-col items-center justify-center rounded-full border-4 text-center font-display font-black ${s.full ? "-rotate-6" : s.done > 0 ? "border-dashed" : "border-dotted opacity-60"}`}
                style={{ borderColor: WORLD[s.stage].color, color: WORLD[s.stage].color }}
              >
                <span className="text-sm leading-tight" lang="en">{WORLD[s.stage].country}</span>
                <span className="text-xs">{s.done} / {s.total}</span>
                {s.full && <Check className="h-5 w-5" />}
              </div>
            ))}
          </div>

          <h2 className="mb-2 mt-5 font-display text-sm font-black tracking-widest text-red-900">CE QUE JE SAIS FAIRE</h2>
          <ul className="flex flex-col gap-2">
            {canDo.map((c) => (
              <li key={c.key} className="flex items-center gap-3 rounded-2xl border-2 border-amber-100 bg-white px-3 py-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.state === "ok" ? "bg-green-600" : c.state === "doing" ? "bg-amber-400" : "bg-slate-200"}`}>
                  {c.state === "ok" && <Check className="h-4 w-4 text-white" />}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-amber-950" lang="en">{c.en}</span>
                  <span className="block text-xs text-amber-800">{c.fr} · <span lang="en">{WORLD[c.stage].country}</span></span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
