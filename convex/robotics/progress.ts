/**
 * LES ÉTOILES DE ROBOTIQUE D'UN ENFANT, GARDÉES SUR LE SERVEUR.
 *
 * Revue du 13 décembre 2026 (P1-9) : la progression vivait sous une clé unique
 * du stockage local, partagée par tous les enfants d'une même tablette. Elle est
 * maintenant celle de l'élève (une ligne par enfant), et l'écran la lit d'abord
 * sur l'appareil (clé propre à l'élève) puis la fusionne avec le serveur.
 *
 * Les étoiles ne valent ni cauris ni classement : rien ne s'achète avec, donc le
 * serveur vérifie la FORME (mission connue, 0 à 3, meilleur résultat gardé) et
 * ne rejoue pas les programmes.
 */

import { v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { callerProfile } from "../access";
import { MISSIONS } from "../../lib/robotics/missions";
import { effectiveLevel } from "../../lib/robotics/levels";

const KNOWN = new Set(MISSIONS.map((m) => m.id));
const MAX_MISSIONS = 200;

function toRecord(rows: readonly { missionId: string; stars: number }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of rows) out[row.missionId] = row.stars;
  return out;
}

/** Les étoiles de l'élève connecté. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    if (!profile || profile.role !== "student") return null;
    const row = await ctx.db
      .query("roboticsProgress")
      .withIndex("by_student", (q) => q.eq("studentId", profile._id))
      .unique();
    return { stars: toRecord(row?.stars ?? []) };
  },
});

/** Garde le meilleur nombre d'étoiles d'une mission. */
export const record = mutation({
  args: { missionId: v.string(), stars: v.number() },
  handler: async (ctx, args) => {
    const profile = await callerProfile(ctx);
    if (!profile || profile.role !== "student") return null;
    if (!KNOWN.has(args.missionId) || !Number.isInteger(args.stars) || args.stars < 0 || args.stars > 3) return null;
    const row = await ctx.db
      .query("roboticsProgress")
      .withIndex("by_student", (q) => q.eq("studentId", profile._id))
      .unique();
    const stars = toRecord(row?.stars ?? []);
    if ((stars[args.missionId] ?? 0) >= args.stars) return { stars, level: effectiveLevel(1, stars) };
    stars[args.missionId] = args.stars;
    const list = Object.entries(stars)
      .slice(0, MAX_MISSIONS)
      .map(([missionId, value]) => ({ missionId, stars: value }));
    if (row) await ctx.db.patch(row._id, { stars: list, updatedAt: Date.now() });
    else await ctx.db.insert("roboticsProgress", { studentId: profile._id, stars: list, updatedAt: Date.now() });
    return { stars, level: effectiveLevel(1, stars) };
  },
});

/** Les étoiles et le niveau à jouer, pour un enfant : lus par `placement.myLevel`. */
export async function starsOf(
  ctx: { db: import("../_generated/server").QueryCtx["db"] },
  studentId: import("../_generated/dataModel").Id<"profiles">,
): Promise<Record<string, number>> {
  const row = await ctx.db
    .query("roboticsProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .unique();
  return toRecord(row?.stars ?? []);
}
