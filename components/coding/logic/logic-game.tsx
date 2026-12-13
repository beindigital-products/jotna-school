"use client";

/**
 * LES JEUX DE LOGIQUE (étape 4 du programme) : un aiguillage, du genre du
 * défi vers son jeu. Chaque jeu vit dans son fichier `<jeu>-game.tsx`, sa
 * logique pure dans `lib/coding/logic/<jeu>.ts`.
 */

import type { LogicChallenge } from "@/lib/coding/curriculum";
import type { GameProps } from "../mini-games";
import { DeduceGame } from "./deduce-game";
import { ColorsGame } from "./colors-game";
import { ValvesGame } from "./valves-game";
import { ParityGame } from "./parity-game";
import { CraneGame } from "./crane-game";
import { HanoiGame } from "./hanoi-game";
import { BoxesGame } from "./boxes-game";
import { AutomatonGame } from "./automaton-game";
import { SortnetGame } from "./sortnet-game";
import { RhythmGame } from "./rhythm-game";
import { PlanGame } from "./plan-game";

export function LogicGame({ challenge, ...rest }: GameProps<LogicChallenge>) {
  switch (challenge.kind) {
    case "deduce":
      return <DeduceGame {...rest} challenge={challenge} />;
    case "colors":
      return <ColorsGame {...rest} challenge={challenge} />;
    case "valves":
      return <ValvesGame {...rest} challenge={challenge} />;
    case "parity":
      return <ParityGame {...rest} challenge={challenge} />;
    case "crane":
      return <CraneGame {...rest} challenge={challenge} />;
    case "hanoi":
      return <HanoiGame {...rest} challenge={challenge} />;
    case "boxes":
      return <BoxesGame {...rest} challenge={challenge} />;
    case "automaton":
      return <AutomatonGame {...rest} challenge={challenge} />;
    case "sortnet":
      return <SortnetGame {...rest} challenge={challenge} />;
    case "rhythm":
      return <RhythmGame {...rest} challenge={challenge} />;
    case "plan":
      return <PlanGame {...rest} challenge={challenge} />;
  }
}
