/**
 * LA TRADUCTION EN TOUCHES DE BEE-BOT.
 *
 * Revue du 13 décembre 2026 (P0-3) : écrire « comme un Bee-Bot, mêmes flèches »
 * était faux. Sur un Bee-Bot, ← et → font PIVOTER sur place d'un quart de tour,
 * et seul ↑ avance (↓ recule) ; il n'a ni pince ni arrosoir. Les cartes
 * absolues du rover (« en haut », « à droite ») se traduisent donc en pivots
 * puis en ↑, et chaque « prends », « pose », « arrose » devient une « Pause » :
 * un enfant fait le geste à la place du robot.
 *
 * Pur, testé : la carte « Refais-le en vrai » montre exactement ces touches.
 */

import type { Block, Dir } from "./engine";

export type BeebotKey = "↑" | "↓" | "←" | "→" | "Pause";

const RIGHT_OF: Record<Dir, Dir> = { up: "right", right: "down", down: "left", left: "up" };
const LEFT_OF: Record<Dir, Dir> = { up: "left", left: "down", down: "right", right: "up" };
const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

export interface BeebotProgram {
  /** Le côté vers lequel poser le Bee-Bot au départ. */
  startFacing: Dir;
  keys: BeebotKey[];
}

/**
 * Les touches pour un programme de blocs. `null` si le programme lit le monde
 * (« jusqu'à », « si ») : un Bee-Bot n'a pas de capteur, on ne ment pas.
 */
export function beebotKeys(blocks: readonly Block[], heading: Dir = "up"): BeebotProgram | null {
  const keys: BeebotKey[] = [];
  let facing = heading;
  const walk = (list: readonly Block[]): boolean => {
    for (const block of list) {
      switch (block.kind) {
        case "move": {
          if (block.dir === facing) keys.push("↑");
          else if (block.dir === OPPOSITE[facing]) keys.push("↓");
          else {
            keys.push(block.dir === RIGHT_OF[facing] ? "→" : "←", "↑");
            facing = block.dir;
          }
          break;
        }
        case "forward":
          keys.push("↑");
          break;
        case "turn":
          keys.push(block.side === "left" ? "←" : "→");
          facing = block.side === "left" ? LEFT_OF[facing] : RIGHT_OF[facing];
          break;
        case "pick":
        case "drop":
        case "water":
          keys.push("Pause");
          break;
        case "light":
          break;
        case "repeat":
          for (let i = 0; i < block.times; i++) if (!walk(block.body)) return false;
          break;
        default:
          return false;
      }
    }
    return true;
  };
  return walk(blocks) ? { startFacing: heading, keys } : null;
}
