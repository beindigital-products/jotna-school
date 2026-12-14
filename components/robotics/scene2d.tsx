"use client";

/**
 * LE MONDE EN 2D, DANS LA DA DE L'APPLI : le plateau vu du dessus.
 *
 * Il sert quand la 3D n'est pas là : un appareil sans WebGL, ou un téléphone
 * modeste (niveau « lite », `robotics-module.tsx`). Ce n'est plus un repli en
 * émojis : c'est le même terrain que la scène 3D (`palette.ts`), posé dans le
 * décor du camp, avec les images du catalogue (`lib/item-images.ts`) pour les
 * choses qui en ont une, et le robot dessiné aux couleurs de son modèle (ou de
 * la peinture du garage), son avant marqué d'une flèche : c'est elle qui dit
 * où il regarde, la notion clé des virages.
 *
 * Des `div` et des images : rien ne tourne au repos, et l'enfant peut toucher
 * une case (mission « où va-t-il arriver ? ») comme dans la 3D.
 */

import { motion, useReducedMotion } from "framer-motion";
import {
  Cog,
  CupSoda,
  Droplets,
  Flame,
  Grid3x3,
  Milk,
  Newspaper,
  ShoppingBag,
  ShoppingBasket,
  Construction,
  Package,
  Wine,
  type LucideIcon,
} from "lucide-react";
import { itemImageSrc } from "@/lib/item-images";
import { cellKey } from "@/lib/robotics/playback";
import type { Part } from "@/lib/robotics/engine";
import type { Slot } from "@/lib/robotics/missions";
import { PART_LABEL, PartIcon } from "./part-icons";
import { BODY, THEME, TILE_COLOR } from "./palette";
import type { SceneProps } from "./scene3d";

/** Les choses du terrain qui ont leur image au catalogue. */
const PICTURE: Record<string, string> = {
  G: "drapeau",
  S: "pierre",
  m: "mangue",
  u: "seau",
  n: "graine",
  w: "plante",
  H: "maison",
  A: "ane",
  T: "arbre",
  "*": "etoile",
};

/** Les autres, dessinées (pas d'émoji : dans la vue web d'iOS, certains restent blancs). */
const ICON: Record<string, { icon: LucideIcon; color: string }> = {
  x: { icon: Flame, color: "#e8590c" },
  K: { icon: ShoppingBasket, color: "#a5602c" },
  f: { icon: Grid3x3, color: "#2f5fa8" },
  B: { icon: Construction, color: "#c0392b" },
  Q: { icon: Droplets, color: "#2f5fa8" },
  C: { icon: Cog, color: "#5a6270" },
  b: { icon: Milk, color: "#2f80d6" },
  c: { icon: CupSoda, color: "#7d8590" },
  o: { icon: Package, color: "#7d8590" },
  j: { icon: Newspaper, color: "#5a6270" },
  e: { icon: Wine, color: "#2e9b5f" },
  d: { icon: ShoppingBag, color: "#9aa3ad" },
};

const PICKABLE = new Set(["m", "u", "n", "f"]);

const TURN = { right: 0, down: 90, left: 180, up: 270 } as const;

function Thing({ ch }: { ch: string }) {
  const picture = PICTURE[ch];
  if (picture) {
    // eslint-disable-next-line @next/next/no-img-element -- image du catalogue, export statique
    return <img src={itemImageSrc(picture)} alt="" draggable={false} className="size-[74%] rounded-[22%] bg-white object-contain shadow-[0_2px_0_#d6c39a]" />;
  }
  const drawn = ICON[ch];
  if (drawn) {
    const Icon = drawn.icon;
    return (
      <span className="flex size-[70%] items-center justify-center rounded-full bg-[#fff8e6] shadow-[0_2px_0_#d6c39a]">
        <Icon className="size-[62%]" color={drawn.color} strokeWidth={2.4} />
      </span>
    );
  }
  if (ch === "p") return <span className="block h-[38%] w-[62%] rounded-[50%] bg-[#5b3a1e] shadow-inner" />;
  if (ch === "h") {
    // La rampe : un coin de terre, vu de côté.
    return <span className="block size-[70%] bg-[#a5602c] [clip-path:polygon(0_100%,100%_100%,100%_15%)]" />;
  }
  return null;
}

/** Le robot vu du dessus : sa caisse aux couleurs du modèle, deux roues, et la flèche de son avant. */
function RobotTop({ main, light, heading, still }: { main: string; light: string; heading: keyof typeof TURN; still: boolean }) {
  return (
    <motion.span
      aria-hidden
      className="absolute inset-[8%] flex items-center justify-center"
      initial={false}
      animate={{ rotate: TURN[heading] }}
      transition={still ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 20 }}
    >
      <span className="absolute inset-x-[14%] -top-[2%] h-[16%] rounded-full bg-[#2b2f36]" />
      <span className="absolute inset-x-[14%] -bottom-[2%] h-[16%] rounded-full bg-[#2b2f36]" />
      <span
        className="relative flex size-[78%] items-center justify-end rounded-[28%] border-2 border-white/80 pr-[6%] shadow-[0_3px_0_rgba(0,0,0,0.25)]"
        style={{ background: `linear-gradient(180deg, ${light} 0%, ${main} 100%)` }}
      >
        <span className="absolute left-[18%] top-1/2 size-[26%] -translate-y-1/2 rounded-full bg-[#7ef0e8] ring-2 ring-[#10202a]" />
        {/* L'avant du robot : la flèche regarde où il va. */}
        <span className="block size-0 border-y-[0.45rem] border-l-[0.6rem] border-y-transparent border-l-white" />
      </span>
    </motion.span>
  );
}

const SLOT_LABEL: Record<Slot, string> = { dessous: "En dessous", ventre: "Dans le ventre", avant: "À l'avant", dessus: "Sur le dessus" };

/** L'établi à plat : le robot en grand, ses pièces posées, les places encore vides qui brillent. */
function Workbench({ main, light, parts, emptySlots }: { main: string; light: string; parts: readonly Part[]; emptySlots: readonly Slot[] }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-3 p-4">
      <div className="relative size-40 rounded-full bg-[#a5602c] shadow-[0_8px_0_#7a4a23]">
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="flex size-24 items-center justify-center rounded-[28%] border-4 border-white/80 shadow-[0_4px_0_rgba(0,0,0,0.25)]"
            style={{ background: `linear-gradient(180deg, ${light} 0%, ${main} 100%)` }}
          >
            <span className="size-8 rounded-full bg-[#7ef0e8] ring-4 ring-[#10202a]" />
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2" aria-label="Les pièces du robot">
        {parts.map((part) => (
          <span key={part} className="flex items-center gap-1 rounded-2xl bg-[#fff8e6] px-2 py-1 text-xs font-extrabold text-amber-950 shadow-[0_3px_0_#d6c39a]">
            <PartIcon part={part} className="size-7" /> {PART_LABEL[part]}
          </span>
        ))}
        {emptySlots.map((slot) => (
          <span key={slot} className="rounded-2xl border-2 border-dashed border-[#ffb000] bg-[#fff3c4] px-2 py-1 text-xs font-extrabold text-amber-900">
            {SLOT_LABEL[slot]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Scene2D({ rows, theme, night, model, parts, paint, state, ghost, onCellTap, chosenCell, workbench, emptySlots, still: stillProp }: SceneProps) {
  const reduced = useReducedMotion();
  const still = Boolean(stillProp || reduced);
  const body = paint ? { ...BODY[model], main: paint } : BODY[model];
  if (workbench) return <Workbench main={body.main} light={body.light} parts={parts} emptySlots={emptySlots ?? []} />;

  const width = rows[0]?.length ?? 1;
  const colors = THEME[theme];
  const dark = Boolean(night || state.last?.dark);
  const ghosts = new Set((ghost ?? []).map((c) => cellKey(c)));
  return (
    <div className={`relative flex h-full items-center justify-center p-3 ${dark ? "bg-[#1e2a4a]" : ""}`}>
      <div
        className={`relative grid gap-1 rounded-2xl p-1.5 shadow-[0_6px_0_#7a4a23,0_14px_24px_-10px_rgba(60,30,0,0.5)] ${dark ? "brightness-[0.6]" : ""}`}
        style={{ gridTemplateColumns: `repeat(${width}, minmax(2.6rem, 3.4rem))`, background: theme === "fleuve" ? "#a0794a" : "#a5602c" }}
        role="img"
        aria-label="Le monde du robot, vu du dessus"
      >
        {rows.flatMap((row, r) =>
          [...row].map((ch, c) => {
            const key = `${r},${c}`;
            const here = state.pose.at.row === r && state.pose.at.col === c;
            const dropped = state.dropped.get(key);
            const gone = state.taken.has(key) && PICKABLE.has(ch);
            const picked = chosenCell && chosenCell.row === r && chosenCell.col === c;
            const tile = TILE_COLOR[ch] ?? ((r + c) % 2 === 0 ? colors.a : colors.b);
            const sorted = state.sorted.get(key);
            return (
              <button
                key={key}
                type="button"
                disabled={!onCellTap}
                onClick={() => onCellTap?.({ row: r, col: c })}
                className={`relative flex aspect-square items-center justify-center rounded-lg shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)] ${
                  picked ? "ring-4 ring-[#ffd23f]" : ""
                }`}
                style={{ background: picked ? "#ffd23f" : tile }}
              >
                {ghosts.has(key) && <span aria-hidden className="absolute size-3 rounded-full bg-white/80" />}
                {!gone && !(ch === "R" || ch === ".") && <Thing ch={ch} />}
                {dropped && !PICTURE[ch] && ch !== "K" && <Thing ch={ICON[ch] ? ch : "K"} />}
                {(sorted || state.operated.has(key) || state.watered.has(key)) && (
                  <span
                    aria-hidden
                    className={`absolute -right-1 -top-1 size-4 rounded-full border-2 border-white ${
                      sorted && !sorted.right ? "bg-[#f97316]" : state.watered.has(key) && !sorted ? "bg-[#38bdf8]" : "bg-[#4caf50]"
                    }`}
                  />
                )}
                {here && <RobotTop main={body.main} light={body.light} heading={state.pose.heading} still={still} />}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
