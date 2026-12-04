/**
 * QUI ENTRE DANS LE MODULE « ANGLAIS ».
 *
 * L'ANGLAIS EST OUVERT À TOUT ÉLÈVE QUI A ACCÈS À L'ESPACE ÉLÈVE, sans
 * interrupteur d'école. C'est une différence voulue avec l'arabe : l'arabe est
 * un enseignement religieux qu'une école choisit ; l'anglais est au programme
 * officiel sénégalais depuis janvier 2025, et un parent qui prend l'abonnement
 * familial doit l'avoir sans dépendre d'une école (demande du 4 décembre 2026).
 *
 *   - l'ÉLÈVE : le paywall seul (`checkAccess`), école ou famille ;
 *   - le PERSONNEL (`professeur`, `directeur`) et l'`admin` : ouvert, pour
 *     parcourir le module et préparer une classe, sans rien écrire ;
 *   - le PARENT : pas d'espace de leçons. Il choisit le niveau (`level.ts`).
 */

import type { Doc } from "../_generated/dataModel";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import { checkAccess } from "../access";

export interface EnglishAccess {
  enabled: boolean;
  reason: "ok" | "not_authenticated" | "no_access";
}

export async function englishAccessForProfile(
  ctx: QueryCtx | MutationCtx,
  profile: Doc<"profiles"> | null,
): Promise<EnglishAccess> {
  if (!profile) return { enabled: false, reason: "not_authenticated" };
  if (profile.role === "admin" || profile.role === "professeur" || profile.role === "directeur") {
    return { enabled: true, reason: "ok" };
  }
  if (profile.role !== "student") return { enabled: false, reason: "no_access" };
  const access = await checkAccess(ctx, profile);
  return access.ok ? { enabled: true, reason: "ok" } : { enabled: false, reason: "no_access" };
}
