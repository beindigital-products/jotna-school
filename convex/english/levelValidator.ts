import { v } from "convex/values";

/** Les trois niveaux du module (`levels.ts`), fermés au schéma. */
export const englishLevelValidator = v.union(
  v.literal("decouverte"),
  v.literal("debrouille"),
  v.literal("parle"),
);
