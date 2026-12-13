import type { Challenge, LogicChallenge } from "../curriculum";

/** Les genres des jeux de logique (étape 4). */
export const LOGIC_KINDS = new Set<string>(["deduce", "colors", "valves", "parity", "crane", "hanoi", "boxes", "automaton", "sortnet", "rhythm", "plan"]);

export const isLogicChallenge = (challenge: Challenge): challenge is LogicChallenge => LOGIC_KINDS.has(challenge.kind);
