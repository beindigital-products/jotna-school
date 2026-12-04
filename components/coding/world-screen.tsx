"use client";

/**
 * LA CARTE DES PAYS DE BITOU : six pays, du camp à la station des étoiles.
 *
 * La même carte 3D que le chemin d'un pays (`GameMap`, `TrailNode`) : Pio y
 * marche d'un pays à l'autre, Bitou le suit avec l'état qu'il a gagné. Un pays
 * s'ouvre quand le Gardien d'avant est battu (ou quand l'élève y est placé) ;
 * toucher un pays fermé le fait dire non de la tête, et Pio dit pourquoi.
 */

import { useState, type CSSProperties } from "react";
import { GameMap, type MapNodeContext } from "@/components/student/world/game-map";
import { TrailNode } from "@/components/student/world/trail";
import { trailPointAt, type TrailLayout } from "@/components/student/world/trail-geometry";
import { typeset } from "@/components/landing/typeset";
import type { BitouStage } from "@/lib/coding/assets";
import { consigneText, type PioConsigneKey } from "@/lib/coding/consignes";
import { COUNTRIES, guardianOf, levelByNumber } from "@/lib/coding/curriculum";
import { currentLevel, isDone, isLevelOpen, type CodingProgress } from "@/lib/coding/progress";
import { buzz, useSpoken } from "./audio";
import { GameButton } from "@/components/student/game/game-button";
import { BackIcon, Bitou, PlayIcon, SpeakerButton } from "./parts";

const WORLD_TRAIL: TrailLayout = {
  worldWidth: 420,
  rowHeight: 190,
  topPad: 210,
  bottomPad: 400,
  swing: 110,
  direction: "up",
};

type CountryState = "done" | "current" | "locked" | "soon";

const SHAKE_MS = 450;

export function WorldScreen({
  progress,
  stage,
  onOpen,
  onBack,
  onDiploma,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  onOpen: (level: number) => void;
  onBack: () => void;
  /** Le diplôme se rouvre (et se réimprime) une fois le voyage fini ; absent avant. */
  onDiploma?: () => void;
}) {
  const here = currentLevel(progress).number;
  const [selected, setSelected] = useState(here);
  const [shaking, setShaking] = useState<number | null>(null);
  const [line, setLine] = useState<{ key: PioConsigneKey; nonce: number }>({ key: "monde.accueil", nonce: 0 });
  const spoken = useSpoken(line.key, line.nonce);

  const stateOf = (number: number): CountryState => {
    const level = levelByNumber(number);
    if (!level) return "soon";
    if (isDone(progress, guardianOf(level).id)) return "done";
    return isLevelOpen(progress, number) ? "current" : "locked";
  };
  const country = COUNTRIES.find((entry) => entry.number === selected) ?? COUNTRIES[0];
  const selectedState = stateOf(country.number);

  const refuse = (number: number, key: PioConsigneKey) => {
    setLine((current) => ({ key, nonce: current.nonce + 1 }));
    setShaking(number);
    window.setTimeout(() => setShaking(null), SHAKE_MS);
  };

  const select = (number: number, ctx: MapNodeContext) => {
    buzz(8);
    setSelected(number);
    const state = stateOf(number);
    if (state === "soon") return refuse(number, "monde.bientot");
    if (state === "locked") return refuse(number, "monde.ferme");
    if (ctx.isPioHere) return onOpen(number);
    ctx.walkTo();
  };

  const renderNode = (ctx: MapNodeContext) => {
    const entry = COUNTRIES[ctx.index];
    const state = stateOf(entry.number);
    return (
      <div key={entry.number} data-country={entry.number} data-country-state={state}>
        <TrailNode
          x={ctx.x}
          y={ctx.y}
          index={ctx.index}
          status={state === "done" ? "completed" : state === "current" ? "in_progress" : "locked"}
          stars={0}
          label={`Pays ${entry.number}, ${entry.place}, ${entry.grade}${state === "soon" ? ", bientôt" : state === "locked" ? ", fermé" : ""}`}
          selected={selected === entry.number}
          shaking={shaking === entry.number}
          onSelect={() => select(entry.number, ctx)}
        />
      </div>
    );
  };

  const focus = here - 1;
  const { x, y } = trailPointAt(focus, COUNTRIES.length, WORLD_TRAIL);
  const controlDepth = { "--btn-depth": "#c9a35a" } as CSSProperties;

  return (
    <div className="relative h-dvh overflow-hidden" data-screen="world">
      <GameMap
        layout={WORLD_TRAIL}
        count={COUNTRIES.length}
        initialPioIndex={focus}
        currentIndex={focus}
        onArrive={(index) => setSelected(COUNTRIES[index].number)}
        poseAt={(index) => (stateOf(COUNTRIES[index].number) === "done" ? "cheer" : "hello")}
        renderNode={renderNode}
        pioSize={112}
        className="h-full"
        worldExtras={
          <div className="pointer-events-none absolute z-10" style={{ left: x, top: y, transform: "translate(34%, -92%)" }}>
            <Bitou stage={stage} className="h-[96px] gk-motion animate-[world-bob_3s_ease-in-out_infinite]" />
          </div>
        }
        hud={
          <>
            <div className="pointer-events-none absolute left-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-20 flex max-w-[calc(100%-5rem)] items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour au camp"
                className="btn-chunky gk-focus pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-50 to-amber-200 text-amber-900"
                style={controlDepth}
              >
                <BackIcon />
              </button>
              <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-full border-[3px] border-white bg-[linear-gradient(135deg,#0f766e,#0f766ecc)] py-1 pl-1.5 pr-4 text-white shadow-lg">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/25 shadow-inner">
                  <Bitou stage={stage} alt="" className="h-9" />
                </span>
                <div className="min-w-0">
                  <h1 className="text-outline truncate font-display text-lg font-extrabold leading-tight">Les pays de Bitou</h1>
                  <p className="font-display text-xs font-bold opacity-95">Code avec Pio · {COUNTRIES.length} pays</p>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <div
                className="pointer-events-auto mx-auto flex max-w-lg flex-col gap-3 rounded-3xl border-[3px] border-teal-600 bg-white/95 p-4 shadow-xl"
                onPointerDown={(event) => event.stopPropagation()}
              >
                <div className="flex items-center gap-2.5" data-spoken-line={line.key}>
                  <p className="flex-1 font-display text-[15px] font-semibold leading-snug text-amber-950">
                    {typeset(consigneText(line.key))}
                  </p>
                  <SpeakerButton status={spoken.status} onPress={spoken.replay} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold uppercase tracking-wide text-teal-700">
                    Pays {country.number} · {country.grade}
                  </p>
                  <h2 className="truncate font-display text-xl font-extrabold leading-tight text-amber-950">
                    {country.place} : {country.title}
                  </h2>
                </div>
                {onDiploma && (
                  <GameButton tone="sky" size="md" onClick={onDiploma}>
                    Mon diplôme
                  </GameButton>
                )}
                {selectedState === "done" || selectedState === "current" ? (
                  <GameButton tone="green" size="lg" onClick={() => onOpen(country.number)} icon={<PlayIcon />}>
                    Y aller
                  </GameButton>
                ) : (
                  <div className="flex h-14 items-center justify-center rounded-2xl border-2 border-dashed border-[#b8a67c] font-display text-base font-semibold text-[#5b4a2a]">
                    {selectedState === "soon" ? "Bientôt" : "Fermé"}
                  </div>
                )}
              </div>
            </div>
          </>
        }
      />
    </div>
  );
}
