"use client";

/**
 * LE GARAGE DE L'ATELIER : les robots réussis, qu'on peint et qu'on décore
 * d'autocollants gagnés en jouant (`lib/robotics/garage.ts`). Rien ne s'achète.
 */

import dynamic from "next/dynamic";
import { StageBackdrop } from "@/components/student/game-kit";
import { Scene2D } from "./scene2d";
import { ArrowLeft, Volume2, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import type { Part } from "@/lib/robotics/engine";
import { GARAGE_ROBOTS, MAX_STICKERS, PAINTS, toggleSticker, type GarageRobot, type GarageState, type Sticker } from "@/lib/robotics/garage";
import { CHANTIERS, pathOfChantier, type ChantierId } from "@/lib/robotics/missions";
import { stateAt } from "@/lib/robotics/playback";
import { COMMON_LINES } from "@/lib/robotics/voice";
import type { SceneProps } from "./scene3d";

const RoboticsScene = dynamic<SceneProps>(() => import("./scene3d").then((m) => m.RoboticsScene), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-amber-900/80">Bitou ouvre le garage…</div>,
});

const THEME_OF: Record<ChantierId, SceneProps["theme"]> = {
  ci: "jardin",
  cp: "marche",
  ce1: "fleuve",
  ce2: "champs",
  cm1: "ville",
  cm2: "tri",
};

/** Les pièces du robot fini : celles du dernier défi de son niveau. */
function finishedParts(chantier: ChantierId): readonly Part[] {
  const defis = pathOfChantier(chantier).filter((m) => m.defi);
  return defis.at(-1)?.solutionParts ?? ["roues", "pile"];
}

const EMPTY_WORLD = { rows: ["R"], goals: [] };

export function GarageScreen({
  robots,
  stickers,
  state,
  flat,
  onChange,
  onBack,
  say,
}: {
  robots: readonly GarageRobot[];
  /** Les autocollants gagnés. */
  stickers: readonly Sticker[];
  state: GarageState;
  /** Pas de WebGL : le robot est dessiné à plat. */
  flat: boolean;
  onChange: (next: GarageState) => void;
  onBack: () => void;
  say: (key: string) => void;
}) {
  const [chosen, setChosen] = useState<ChantierId | null>(robots[0]?.chantier ?? null);
  const robot = robots.find((r) => r.chantier === chosen) ?? null;
  const worldState = useMemo(() => stateAt(EMPTY_WORLD, [], 0), []);
  const byId = useMemo(() => new Map(stickers.map((s) => [s.id, s])), [stickers]);
  const posed = robot ? (state.stickers[robot.chantier] ?? []).filter((id) => byId.has(id)) : [];
  const paint = robot ? state.paint[robot.chantier] : undefined;

  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] pb-16">
      <header className="flex items-center gap-3 px-4 pt-4">
        <button type="button" onClick={onBack} className="rounded-full bg-[#fff8e6] p-2 text-amber-900 shadow" aria-label="Retour">
          <ArrowLeft className="size-6" />
        </button>
        <h1 className="font-display text-2xl font-extrabold text-amber-950">Mon garage</h1>
        <span className="ml-auto flex items-center gap-1 rounded-full border-2 border-amber-200 bg-[#fff8e6] px-3 py-1 font-display font-extrabold text-amber-950 shadow">
          <Wrench className="size-5 text-amber-700" /> {state.repaired}
        </span>
      </header>

      <section className="mx-4 mt-4 flex items-start gap-3 rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-3 shadow-lg">
        <p className="flex-1 text-sm text-[#3d4a63]">{COMMON_LINES[robots.length > 0 ? "garage.bienvenue" : "garage.vide"]}</p>
        <button
          type="button"
          onClick={() => say(robots.length > 0 ? "garage.bienvenue" : "garage.vide")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-savanna-sky-deep text-white"
          aria-label="Écouter"
        >
          <Volume2 className="size-5" />
        </button>
      </section>

      <nav className="mx-4 mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Les places du garage">
        {GARAGE_ROBOTS.map((r) => {
          const here = robots.some((x) => x.chantier === r.chantier);
          return (
            <button
              key={r.chantier}
              type="button"
              disabled={!here}
              onClick={() => setChosen(r.chantier)}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-b-4 p-2 text-center font-display text-xs font-extrabold leading-tight shadow ${
                chosen === r.chantier ? "border-amber-500 bg-savanna-sun text-amber-950" : "border-amber-200 bg-[#fff8e6] text-amber-950"
              } ${here ? "" : "opacity-40"}`}
            >
              <span
                className="mb-1 size-4 rounded-full border border-black/10"
                style={{ background: here ? (state.paint[r.chantier] ?? "#d6c8a8") : "#e5e0d4" }}
                aria-hidden
              />
              {here ? r.name : "Place libre"}
            </button>
          );
        })}
      </nav>

      {robot && (
        <section className="mx-4 mt-4 rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-3 shadow-lg">
          <p className="font-display text-lg font-extrabold text-amber-950">{robot.name}</p>
          <p className="text-xs font-bold uppercase tracking-wide text-sky-600">{CHANTIERS[robot.chantier].title}</p>
          <div className="relative mt-2 h-64 overflow-hidden rounded-2xl">
            {/* Le décor du camp derrière le robot, comme sur l'écran de mission. */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <StageBackdrop className="h-full" horizon={34} />
            </div>
            {flat ? (
              <Scene2D
                rows={EMPTY_WORLD.rows}
                theme={THEME_OF[robot.chantier]}
                model={robot.model}
                parts={finishedParts(robot.chantier)}
                state={worldState}
                stepKey={0}
                camera="dessus"
                workbench
                paint={paint}
              />
            ) : (
              <RoboticsScene
                rows={EMPTY_WORLD.rows}
                theme={THEME_OF[robot.chantier]}
                model={robot.model}
                parts={finishedParts(robot.chantier)}
                state={worldState}
                stepKey={0}
                camera="dessus"
                workbench
                paint={paint}
              />
            )}
            {/* Les autocollants posés, sur le côté de l'image. */}
            <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1 text-3xl">
              {posed.map((id) => (
                <span key={id} className="drop-shadow" aria-label={byId.get(id)?.label}>
                  {byId.get(id)?.emoji}
                </span>
              ))}
            </div>
          </div>

          <h2 className="mt-4 font-display text-base font-extrabold text-amber-950">La peinture</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {PAINTS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onChange({ ...state, paint: { ...state.paint, [robot.chantier]: color } })}
                className={`size-11 rounded-full border-4 shadow ${paint === color ? "border-amber-950" : "border-white"}`}
                style={{ background: color }}
                aria-label="Peindre de cette couleur"
                aria-pressed={paint === color}
              />
            ))}
          </div>

          <h2 className="mt-4 font-display text-base font-extrabold text-amber-950">
            Mes autocollants <span className="text-sm text-amber-800">({posed.length}/{MAX_STICKERS} posés)</span>
          </h2>
          {stickers.length === 0 ? (
            <p className="mt-1 text-sm text-[#3d4a63]">Réussis des défis ou répare des pannes pour en gagner.</p>
          ) : (
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {stickers.map((s) => {
                const on = posed.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChange(toggleSticker(state, robot.chantier, s.id))}
                    aria-pressed={on}
                    className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-b-4 p-2 text-center shadow ${
                      on ? "border-amber-500 bg-savanna-sun" : "border-amber-200 bg-white"
                    }`}
                  >
                    <span className="text-3xl" aria-hidden>
                      {s.emoji}
                    </span>
                    <span className="mt-1 text-[11px] font-bold leading-tight text-amber-950">{s.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
