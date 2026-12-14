"use client";

/**
 * LE MONDE EN 2D : pour un appareil sans WebGL (revue du 13 décembre 2026,
 * P1-18). Il montre la même grille, le même robot et les mêmes objets que la
 * scène 3D, avec des pictogrammes, pour que l'enfant ne reste jamais devant un
 * écran vide.
 */

import { cellKey } from "@/lib/robotics/playback";
import type { SceneProps } from "./scene3d";

const GLYPH: Record<string, string> = {
  G: "🚩",
  S: "🪨",
  m: "🥭",
  u: "🪣",
  n: "🫘",
  f: "🥅",
  x: "🔥",
  h: "⛰️",
  p: "🕳️",
  w: "🌱",
  K: "🧺",
  H: "🏠",
  "*": "⭐",
  v: "🟩",
  A: "🧱",
  k: "⬛",
  B: "🚧",
  Q: "⛽",
  C: "🗜️",
  b: "🧴",
  c: "🥤",
  o: "🥫",
  j: "📰",
  e: "🫙",
  d: "🛍️",
};

const TURN = { right: 0, down: 90, left: 180, up: 270 } as const;

export function Scene2D({ rows, state, ghost, onCellTap, chosenCell }: SceneProps) {
  const width = rows[0]?.length ?? 1;
  const ghosts = new Set((ghost ?? []).map((c) => cellKey(c)));
  return (
    <div className="flex h-full items-center justify-center p-3">
      <div
        className="grid gap-1 rounded-2xl border-4 border-amber-300 bg-[#f6dfa4] p-2 shadow-lg"
        style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 3.2rem))` }}
        role="img"
        aria-label="Le monde du robot, vu du dessus"
      >
        {rows.flatMap((row, r) =>
          [...row].map((ch, c) => {
            const key = `${r},${c}`;
            const here = state.pose.at.row === r && state.pose.at.col === c;
            const dropped = state.dropped.get(key);
            const gone = state.taken.has(key);
            const glyph =
              ch === "R" || ch === "." ? "" : gone && (ch === "m" || ch === "u" || ch === "n" || ch === "f") ? "" : (GLYPH[ch] ?? "");
            const picked = chosenCell && chosenCell.row === r && chosenCell.col === c;
            return (
              <button
                key={key}
                type="button"
                disabled={!onCellTap}
                onClick={() => onCellTap?.({ row: r, col: c })}
                className={`relative flex aspect-square min-h-11 items-center justify-center rounded-lg text-2xl ${
                  ghosts.has(key) ? "bg-[#fff3c4]" : "bg-[#7cc45a]"
                } ${picked ? "ring-4 ring-[#ffa000]" : ""}`}
              >
                <span aria-hidden>{dropped ? "🧺" : glyph}</span>
                {state.sorted.has(key) && (
                  <span aria-hidden className="absolute bottom-0 right-0 text-sm">
                    {state.sorted.get(key)!.right ? "✅" : "❌"}
                  </span>
                )}
                {state.operated.has(key) && (
                  <span aria-hidden className="absolute bottom-0 right-0 text-sm">
                    ✅
                  </span>
                )}
                {state.watered.has(key) && (
                  <span aria-hidden className="absolute bottom-0 right-0 text-sm">
                    💧
                  </span>
                )}
                {here && (
                  <span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center text-3xl"
                    style={{ transform: `rotate(${TURN[state.pose.heading]}deg)` }}
                  >
                    🤖
                  </span>
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
