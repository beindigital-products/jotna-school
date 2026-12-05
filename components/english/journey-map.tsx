"use client";

/**
 * LE CHEMIN DU VOYAGE EN ANGLAIS — le décor et les repères de la carte.
 *
 * Même carte de jeu que les matières et le Coran (`components/student/world/
 * game-map.tsx`) : Pio marche d'étape en étape, on zoome, on fait glisser. Le
 * sentier MONTE vers son but, Londres, qu'on voit briller en haut.
 *
 * Le sol change avec le pays de l'étape : la Gambie (fleuve, pirogues, cases),
 * le Ghana (cacaoyers, étals en kente), le Nigeria (maisons colorées, minibus
 * jaunes). Ce sont des tuiles peintes au studio, vues d'en haut, le milieu
 * dégagé pour le sentier tracé en code (`public/images/anglais/zone-*.jpg`).
 * AUCUN TEXTE n'est peint : les noms des pays sont du vrai texte, à l'écran.
 */

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { DeviceTier } from "@/hooks/use-device-tier";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import {
  trailPointAt,
  trailWorldHeight,
  type TrailLayout,
} from "@/components/student/world/trail-geometry";
import { GOAL_LONDON, WORLD, type StageWorld } from "@/lib/english/world";

/**
 * 165 étapes, plus serrées que les trente du Coran : la carte reste longue,
 * mais on voit plusieurs étapes à la fois. `topPad` couvre le ciel et Londres
 * jusqu'à sa place ; `bottomPad` laisse la place à la carte d'étape en bas.
 */
export const ENGLISH_TRAIL: TrailLayout = {
  worldWidth: 420,
  rowHeight: 112,
  topPad: 420,
  bottomPad: 440,
  swing: 94,
  direction: "up",
};

/** Londres est le dernier point du sentier, après toutes les leçons. */
export const LONDON_INDEX = ENGLISH_CURRICULUM.length;
export const JOURNEY_POINTS = LONDON_INDEX + 1;
/** La place de l'horloge : Pio y arrive, au centre, devant l'illustration. */
export const LONDON_POINT = { x: ENGLISH_TRAIL.worldWidth / 2, y: ENGLISH_TRAIL.topPad };

const WORLD_HEIGHT = trailWorldHeight(JOURNEY_POINTS, ENGLISH_TRAIL);
/** 860 × 712 : Londres, à la largeur du monde ; la place est à 78 % de sa hauteur. */
const LONDON_HEIGHT = Math.round((ENGLISH_TRAIL.worldWidth * 712) / 860);
const LONDON_TOP = ENGLISH_TRAIL.topPad - Math.round(LONDON_HEIGHT * 0.78);
/** 860 × 1290 : une tuile de paysage, à la largeur du monde. */
const TILE_HEIGHT = Math.round((ENGLISH_TRAIL.worldWidth * 1290) / 860);
/** Deux tuiles voisines se chevauchent et se fondent sur cette hauteur. */
const TILE_OVERLAP = 100;

export function journeyPointY(index: number): number {
  return trailPointAt(index, JOURNEY_POINTS, ENGLISH_TRAIL).y;
}

/** Le pays d'une hauteur-monde : on change de paysage entre deux étapes. */
function worldAt(y: number): StageWorld {
  const firstOf = (stage: 2 | 3) => ENGLISH_CURRICULUM.findIndex((lesson) => lesson.stage === stage);
  const boundary = (index: number) => (journeyPointY(index) + journeyPointY(index - 1)) / 2;
  if (y < boundary(firstOf(3))) return WORLD[3];
  if (y < boundary(firstOf(2))) return WORLD[2];
  return WORLD[1];
}

/**
 * Le sol du chemin : des tuiles peintes empilées, chacune fondue dans la
 * précédente, retournées en miroir une fois sur deux pour ne pas se répéter.
 * En haut, le ciel du soir et Londres.
 */
export function JourneyBackdrop({ tier }: { tier: DeviceTier }) {
  const step = TILE_HEIGHT - TILE_OVERLAP;
  const count = Math.max(1, Math.ceil((WORLD_HEIGHT - TILE_OVERLAP) / step));
  const perWorld = new Map<number, number>();
  const tiles = Array.from({ length: count }, (_, k) => {
    const top = k * step;
    const world = worldAt(top + TILE_HEIGHT / 2);
    const j = perWorld.get(world.stage) ?? 0;
    perWorld.set(world.stage, j + 1);
    return { top, world, mirrored: j % 2 === 1 };
  });
  const fade = `linear-gradient(to bottom, transparent 0px, black ${TILE_OVERLAP}px)`;

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[#e9b44c]">
      {tiles.map((tile, k) =>
        tier === "full" ? (
          // eslint-disable-next-line @next/next/no-img-element -- décor peint ; `next/image` n'apporte rien sous export statique
          <img
            key={k}
            src={tile.world.zone}
            alt=""
            draggable={false}
            loading={k < count - 3 ? "lazy" : undefined}
            className="absolute left-0 w-full object-cover"
            style={{
              top: tile.top,
              height: TILE_HEIGHT,
              transform: tile.mirrored ? "scaleX(-1)" : undefined,
              ...(k > 0 ? { WebkitMaskImage: fade, maskImage: fade } : {}),
            }}
          />
        ) : (
          <div
            key={k}
            className="absolute left-0 w-full"
            style={{
              top: tile.top,
              height: TILE_HEIGHT,
              background: tile.world.zoneLite,
              ...(k > 0 ? { WebkitMaskImage: fade, maskImage: fade } : {}),
            }}
          />
        ),
      )}

      {/* Le ciel du soir au-dessus de Londres. */}
      <div
        className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#3b2a6b] via-[#8a5aa8] to-[#f2a65e]"
        style={{ height: LONDON_TOP + 60 }}
      />
      {tier === "full" && (
        // eslint-disable-next-line @next/next/no-img-element -- illustration fixe du monde
        <img
          src={GOAL_LONDON}
          alt=""
          draggable={false}
          className="absolute left-0 w-full object-cover"
          style={{
            top: LONDON_TOP,
            height: LONDON_HEIGHT,
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 84%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 84%, transparent 100%)",
          }}
        />
      )}
    </div>
  );
}

/**
 * L'entrée dans un pays : un ruban avec l'ami du pays, posé à côté de la
 * première étape, du côté où le sentier laisse de la place.
 */
export function CountryRibbon({ world, x, y }: { world: StageWorld; x: number; y: number }) {
  const center = ENGLISH_TRAIL.worldWidth / 2;
  const left = x < center ? center + 92 : center - 92;
  return (
    <div aria-hidden className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left, top: y }}>
      <div
        className="flex w-[180px] items-center gap-2 rounded-2xl border-[3px] border-white py-1 pl-1 pr-2.5 text-white shadow-lg"
        style={{ background: `linear-gradient(135deg, ${world.color}, ${world.color}d0)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- l'ami du pays */}
        <img src={world.friendImage} alt="" className="h-12 w-10 shrink-0 object-contain" />
        <span className="min-w-0">
          <span lang="en" className="text-outline block truncate font-display text-base font-extrabold leading-tight">
            {world.country}
          </span>
          <span className="block font-display text-[11px] font-extrabold opacity-90">
            avec {world.friend} · {world.classes}
          </span>
        </span>
      </div>
    </div>
  );
}

/** Le départ, sous la première étape : le camp de Pio. */
export function StartMark({ y }: { y: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute z-10 -translate-x-1/2" style={{ left: ENGLISH_TRAIL.worldWidth / 2, top: y + 78 }}>
      <span className="flex items-center gap-2 rounded-full border-[3px] border-white bg-amber-950 px-4 py-1.5 font-display text-sm font-extrabold text-white shadow-lg">
        <span aria-hidden>🏁</span> Départ
      </span>
    </div>
  );
}

/** Londres, au bout du chemin. Un but, jamais grisé : on dit combien d'étapes restent. */
export function LondonNode({
  reached,
  remaining,
  selected,
  onSelect,
}: {
  reached: boolean;
  remaining: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <>
      {reached && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.7)_0%,rgba(253,230,138,0.25)_45%,rgba(253,230,138,0)_70%)] mix-blend-screen"
          style={{ left: LONDON_POINT.x, top: LONDON_POINT.y - 120, width: 300, height: 300 }}
          animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <button
        type="button"
        onClick={onSelect}
        aria-label={reached ? "Londres : tu as fait tout le voyage" : `Londres, au bout du voyage : encore ${remaining} étapes`}
        aria-pressed={selected}
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
        style={{ left: LONDON_POINT.x, top: LONDON_POINT.y - 110, width: 220, height: 200 }}
      />
      {!reached && (
        <div aria-hidden className="pointer-events-none absolute z-10 -translate-x-1/2" style={{ left: LONDON_POINT.x, top: LONDON_POINT.y + 18 }}>
          <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full border-[3px] border-amber-200 bg-indigo-950/85 px-3.5 py-1 font-display text-xs font-extrabold text-amber-100 shadow-lg">
            <Lock className="h-3.5 w-3.5" aria-hidden />
            <span lang="en">London</span> · encore {remaining} étape{remaining > 1 ? "s" : ""}
          </span>
        </div>
      )}
    </>
  );
}
