import { ConvexError, v } from "convex/values";
import {
  action,
  internalMutation,
  mutation,
  type MutationCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { api, internal } from "./_generated/api";
import { createAccount, getAuthUserId } from "@convex-dev/auth/server";
import { decideLinkChild } from "./linkRules";
import { normalizeCode } from "./importCodes";
import {
  INVITATION_REFUSALS,
  normalizeInvitationCode,
  SELF_SIGNUP_INVITATION_FIELD,
} from "./invitationRules";
import { lockMessage } from "./attemptLimitRules";
import { attemptStatus, clearAttempts, recordAttemptFailure } from "./attemptLimits";

// ---------------------------------------------------------------------------
// RATTACHEMENT D'UN PARENT PAR CODE — spec §6.3.
//
// POURQUOI PAS `linkRequests`. Le mécanisme existant part du PARENT, cherche
// l'élève par son adresse de courriel, et lui envoie un jeton de 48 h. Rien de
// cela ne marche ici : un élève créé par une école n'a pas d'adresse — son
// identifiant est un code de connexion — et le SENS est inversé. C'est l'école
// qui pré-autorise, en imprimant un code sur le billet remis à la famille ; le
// parent ne demande pas, il consomme.
//
// CE QU'ON N'A PAS EU À ÉCRIRE. La consommation insère un `studentGuardians`
// de relation `parent` — le lien que tout l'espace parent lit déjà. Tableau de
// bord, bulletins, sélecteur d'enfant : rien n'a besoin d'être touché.
//
// L'AUTORISATION EST LE CODE LUI-MÊME, et c'est ce qui distingue ce chemin de
// `profiles.linkChild`, resté interne au plan 1/3 faute de preuve de droit.
// Ici la preuve existe : un secret de 148 millions de valeurs, remis en main
// propre par l'école, à usage unique et daté. `decideLinkChild` reste consulté
// par-dessus — elle dit QUI peut déclarer QUELLE relation, question que le code
// ne tranche pas.
// ---------------------------------------------------------------------------

/** Liens lus pour un tuteur — au-delà, la question du doublon change d'échelle. */
const GUARDIAN_LINKS_LIMIT = 200;

/** Ce que rendent `checkCode` et `redeemCode` : jamais une exception pour un code faux. */
export type TicketResult =
  | { ok: true; studentName: string }
  | { ok: false; message: string; tone: "error" | "warning" };

const LINKED_REFUSALS = {
  unknown:
    "Ce code n'existe pas. Vérifiez les caractères du billet — il ne " +
    "contient ni O ni I ni zéro, que des lettres et des chiffres nets.",
  expired: "Ce code a expiré. L'école peut en imprimer un nouveau.",
  redeemed:
    "Ce code a déjà été utilisé par un autre adulte de la famille. " +
    "Demandez-en un nouveau à l'école si vous devez y accéder aussi.",
  redeemedBySelf:
    "Vous avez déjà utilisé ce code : cet enfant figure dans votre espace.",
  notStudent: "Ce code ne désigne plus un élève.",
  notParent: "Seul un compte parent peut rattacher un enfant.",
} as const;

/**
 * Ce compte peut-il rattacher un enfant comme parent ? Demandé AVANT de lire le
 * billet : sinon un compte élève ou professeur devinerait des billets et lirait
 * des prénoms.
 */
function mayLinkAsParent(role: string): boolean {
  return decideLinkChild({ guardianRole: role, relation: "parent", targetRole: "student" }).ok;
}

/**
 * Compte un billet refusé pour ce parent, et rend le refus à afficher, avec
 * le blocage s'il vient d'être posé.
 */
async function refuseTicket(
  ctx: MutationCtx,
  guardianId: Id<"profiles">,
  message: string,
  tone: "error" | "warning",
  now: number,
): Promise<TicketResult> {
  const { lockedUntil } = await recordAttemptFailure(
    ctx,
    "parentTicketLinked",
    guardianId,
    now,
  );
  return {
    ok: false,
    tone: lockedUntil !== null ? "error" : tone,
    message: lockedUntil !== null ? `${message} ${lockMessage(lockedUntil, now)}` : message,
  };
}

/** Le parent connecté, ou une exception (pas de compte, pas de profil). */
async function linkedGuardian(ctx: MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) throw new ConvexError("Non authentifié");
  const guardian = await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  if (!guardian) throw new ConvexError("Profil introuvable");
  return guardian;
}

/**
 * Regarde un billet sans le consommer, pour que l'écran confirme AVANT d'agir.
 *
 * Un parent qui tape un code veut voir le prénom de son enfant s'afficher avant
 * de valider : c'est ce qui rattrape une faute de frappe qui tomberait par
 * malchance sur un code valide d'un autre élève. Le rattachement est
 * difficilement réversible — rien dans le dépôt ne défait un `studentGuardians`
 * — donc la confirmation n'est pas du confort.
 *
 * UNE MUTATION, ET NON PLUS UNE REQUÊTE. La requête `previewCode` répondait
 * sans limite (100 billets en 25 ms, campagne QA du 24 novembre 2026,
 * CON-001) : une requête ne peut rien écrire, donc rien compter. Chaque
 * billet refusé compte ici contre le parent (`attemptLimits`, portée
 * `parentTicketLinked` : 5 en 15 minutes, puis 30 minutes de blocage), et le
 * refus est RENDU, pas levé, pour que le compte soit écrit.
 *
 * ELLE NE REND QUE LE PRÉNOM, jamais l'identifiant de l'élève ni sa classe.
 */
export const checkCode = mutation({
  args: { code: v.string() },
  handler: async (ctx, args): Promise<TicketResult> => {
    const guardian = await linkedGuardian(ctx);
    if (!mayLinkAsParent(guardian.role)) {
      return { ok: false, tone: "error", message: LINKED_REFUSALS.notParent };
    }
    const now = Date.now();
    const gate = await attemptStatus(ctx, "parentTicketLinked", guardian._id, now);
    if (!gate.allowed) {
      return { ok: false, tone: "error", message: lockMessage(gate.retryAt, now) };
    }

    const normalized = normalizeCode(args.code);
    if (normalized === "") {
      return { ok: false, tone: "error", message: "Saisissez le code inscrit sur le billet." };
    }
    const link = await ctx.db
      .query("parentLinkCodes")
      .withIndex("by_code", (q) => q.eq("code", normalized))
      .first();
    if (!link) {
      return refuseTicket(ctx, guardian._id, LINKED_REFUSALS.unknown, "error", now);
    }
    if (link.redeemedBy) {
      return link.redeemedBy === guardian._id
        ? { ok: false, tone: "warning", message: LINKED_REFUSALS.redeemedBySelf }
        : refuseTicket(ctx, guardian._id, LINKED_REFUSALS.redeemed, "warning", now);
    }
    if (link.expiresAt <= now) {
      return refuseTicket(ctx, guardian._id, LINKED_REFUSALS.expired, "warning", now);
    }
    const student = await ctx.db.get(link.studentId);
    if (!student || student.role !== "student") {
      return refuseTicket(ctx, guardian._id, LINKED_REFUSALS.notStudent, "error", now);
    }
    return { ok: true, studentName: student.name };
  },
});

/**
 * Consomme un code et crée le lien — usage unique, dans UNE transaction.
 *
 * `redeemedBy` et `redeemedAt` sont posés dans la même transaction que
 * l'insertion du lien, jamais après : les écrire ensuite ouvrirait la fenêtre
 * où deux parents consomment le même code, et Convex sérialise les
 * transactions précisément pour qu'on n'ait pas à y penser.
 *
 * LES REFUS SE DISTINGUENT, à dessein : retaper, demander à l'autre parent,
 * en redemander un à l'école sont trois gestes différents. Ils sont RENDUS et
 * comptés, comme dans `checkCode` : sans ce frein, un compte connecté essayait
 * 100 billets en 278 ms (CON-001).
 */
export const redeemCode = mutation({
  args: { code: v.string() },
  handler: async (ctx, args): Promise<TicketResult> => {
    const guardian = await linkedGuardian(ctx);
    if (!mayLinkAsParent(guardian.role)) {
      return { ok: false, tone: "error", message: LINKED_REFUSALS.notParent };
    }
    const now = Date.now();
    const gate = await attemptStatus(ctx, "parentTicketLinked", guardian._id, now);
    if (!gate.allowed) {
      return { ok: false, tone: "error", message: lockMessage(gate.retryAt, now) };
    }

    const normalized = normalizeCode(args.code);
    if (normalized === "") {
      return { ok: false, tone: "error", message: "Saisissez le code inscrit sur le billet." };
    }

    const link = await ctx.db
      .query("parentLinkCodes")
      .withIndex("by_code", (q) => q.eq("code", normalized))
      .unique();
    if (!link) {
      return refuseTicket(ctx, guardian._id, LINKED_REFUSALS.unknown, "error", now);
    }
    if (link.redeemedBy) {
      return link.redeemedBy === guardian._id
        ? { ok: false, tone: "warning", message: LINKED_REFUSALS.redeemedBySelf }
        : refuseTicket(ctx, guardian._id, LINKED_REFUSALS.redeemed, "warning", now);
    }
    if (link.expiresAt <= now) {
      return refuseTicket(ctx, guardian._id, LINKED_REFUSALS.expired, "warning", now);
    }

    const student = await ctx.db.get(link.studentId);

    // La règle de rattachement reste celle du dépôt : elle dit qui peut
    // déclarer quelle relation, question que la possession du code ne tranche
    // pas. Un compte élève qui taperait le code de son voisin est refusé ici.
    const decision = decideLinkChild({
      guardianRole: guardian.role,
      relation: "parent",
      targetRole: student?.role ?? null,
    });
    if (!decision.ok) {
      return {
        ok: false,
        tone: "error",
        message:
          decision.reason === "target_not_student"
            ? LINKED_REFUSALS.notStudent
            : LINKED_REFUSALS.notParent,
      };
    }

    const existing = await ctx.db
      .query("studentGuardians")
      .withIndex("by_guardianId", (q) => q.eq("guardianId", guardian._id))
      .take(GUARDIAN_LINKS_LIMIT);
    if (existing.some((l) => l.studentId === link.studentId)) {
      // Le code est bon et le lien existe déjà : on le consomme quand même,
      // sinon il resterait utilisable par un tiers alors qu'il a servi.
      await ctx.db.patch(link._id, { redeemedBy: guardian._id, redeemedAt: now });
      return {
        ok: false,
        tone: "warning",
        message: "Cet enfant figure déjà dans votre espace. Ce billet ne peut plus servir.",
      };
    }

    await ctx.db.insert("studentGuardians", {
      studentId: link.studentId,
      guardianId: guardian._id,
      relation: "parent",
    });
    await ctx.db.patch(link._id, { redeemedBy: guardian._id, redeemedAt: now });
    await clearAttempts(ctx, "parentTicketLinked", guardian._id);

    return { ok: true, studentName: student?.name ?? "" };
  },
});

// ---------------------------------------------------------------------------
// ENTRÉE D'UN PARENT QUI N'A PAS ENCORE DE COMPTE — le seul chemin restant.
//
// `redeemCode` plus haut suppose une session : elle rattache un enfant DE PLUS
// à un parent déjà entré. Elle ne peut donc pas servir la première fois, et
// depuis que `Password.profile()` refuse `flow: "signUp"`, il n'existe plus
// aucun formulaire qui crée un compte parent. Sans ce qui suit, une famille
// tenant un billet n'aurait littéralement aucune porte.
//
// AVANT LE LANCEMENT, LE BILLET NE SUFFIT PLUS : IL FAUT AUSSI UN CODE
// D'INVITATION. Règle du propriétaire (12 novembre 2026) : personne ne crée de
// compte sans un code émis dans `/admin/invitations`. Ce chemin y faisait
// exception (« le billet en tient lieu »), et la campagne QA du 24 novembre
// 2026 a montré ce que cela coûtait (SEC-001@1853) : sans session ni frein, un
// script essayait 1 500 billets par seconde, et un billet deviné donnait le
// compte parent d'un enfant, puis son code de connexion. Le propriétaire a
// choisi d'exiger les deux le même jour.
//
// LE CODE D'INVITATION SE CONSOMME DANS LA TRANSACTION QUI CRÉE LE COMPTE.
// Il voyage dans le profil sous `SELF_SIGNUP_INVITATION_FIELD`, comme pour
// une inscription publique : `auth.ts` (`createOrUpdateUser`) le consomme ou
// annule la création. Aucun compte ne naît sans place comptée.
//
// LE FREIN PORTE SUR LE CODE D'INVITATION (`attemptLimits`, portée
// `parentTicket`) : 5 billets faux par code d'invitation en 15 minutes, puis
// 15 minutes de blocage. Une action n'a pas d'adresse IP à freiner ; le code
// d'invitation est la seule clé que l'attaquant ne peut pas changer à volonté,
// et un mauvais billet ne le consomme pas.
//
// LE JOUR DU LANCEMENT, en rouvrant l'inscription (`docs/comptes-et-acces.md`),
// retirer aussi l'exigence d'invitation ici, et garder un frein.
//
// LES MESSAGES DE REFUS RESTENT DISTINCTS, comme dans `redeemCode` : retaper,
// demander à l'autre parent, ou en redemander un à l'école sont trois gestes
// différents, et une famille bloquée devant « code invalide » appelle l'école
// pour rien.
// ---------------------------------------------------------------------------

/**
 * Le billet est-il consommable ? — avec le frein, DANS UNE SEULE TRANSACTION.
 *
 * Lire le blocage, lire le billet et compter l'échec se faisaient en trois
 * appels séparés depuis l'action : 200 appels simultanés évaluaient 44
 * billets au lieu de 5 (campagne QA du 24 novembre 2026, CON-002). Une
 * mutation Convex est sérialisable : deux essais sur le même code
 * d'invitation lisent et écrivent la même ligne `attemptLimits`, donc l'un
 * des deux rejoue après l'autre.
 *
 * Le refus est rendu, pas levé : une mutation qui lève annulerait le
 * comptage.
 */
export const claimForSignup = internalMutation({
  args: { code: v.string(), invitationCode: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<{ ok: true; studentName: string } | { ok: false; message: string }> => {
    const now = Date.now();
    const gate = await attemptStatus(ctx, "parentTicket", args.invitationCode, now);
    if (!gate.allowed) return { ok: false, message: lockMessage(gate.retryAt, now) };

    const link = await ctx.db
      .query("parentLinkCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();
    const student = link ? await ctx.db.get(link.studentId) : null;
    const reason = !link
      ? "unknown"
      : link.redeemedBy
        ? "redeemed"
        : link.expiresAt <= now
          ? "expired"
          : !student || student.role !== "student"
            ? "not_student"
            : null;
    if (reason !== null) {
      const { lockedUntil } = await recordAttemptFailure(
        ctx,
        "parentTicket",
        args.invitationCode,
        now,
      );
      return {
        ok: false,
        message:
          lockedUntil !== null
            ? `${CLAIM_REFUSALS[reason]} ${lockMessage(lockedUntil, now)}`
            : CLAIM_REFUSALS[reason],
      };
    }
    return { ok: true, studentName: student!.name };
  },
});

/** La phrase que lit la famille, pour chaque motif de refus. */
const CLAIM_REFUSALS: Record<string, string> = {
  unknown:
    "Ce code n'existe pas. Vérifiez les caractères du billet — il ne " +
    "contient ni O ni I ni zéro, que des lettres et des chiffres nets.",
  redeemed:
    "Ce code a déjà été utilisé. Si c'est l'autre parent qui s'en est " +
    "servi, demandez-lui de vous ajouter, ou demandez un nouveau code à " +
    "l'école.",
  expired: "Ce code a expiré. L'école peut en imprimer un nouveau.",
  not_student: "Ce code ne désigne plus un élève.",
};

/**
 * Consomme le code et pose le lien, pour un parent qui vient d'être créé.
 *
 * ELLE REVÉRIFIE TOUT. Entre la lecture faite par l'action et cette écriture,
 * un autre adulte a pu consommer le même code : sans ce second contrôle, deux
 * parents entreraient sur un billet à usage unique. Convex sérialise les
 * transactions, donc le perdant lève ici plutôt que d'écrire.
 */
export const attachGuardianByCode = internalMutation({
  args: { code: v.string(), guardianUserId: v.id("users") },
  handler: async (ctx, args) => {
    const guardian = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.guardianUserId))
      .unique();
    if (!guardian) throw new ConvexError("Profil introuvable");

    const link = await ctx.db
      .query("parentLinkCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (!link) throw new ConvexError(CLAIM_REFUSALS.unknown);
    if (link.redeemedBy) throw new ConvexError(CLAIM_REFUSALS.redeemed);

    const now = Date.now();
    if (link.expiresAt <= now) throw new ConvexError(CLAIM_REFUSALS.expired);

    const student = await ctx.db.get(link.studentId);
    const decision = decideLinkChild({
      guardianRole: guardian.role,
      relation: "parent",
      targetRole: student?.role ?? null,
    });
    if (!decision.ok) throw new ConvexError(CLAIM_REFUSALS.not_student);

    await ctx.db.insert("studentGuardians", {
      studentId: link.studentId,
      guardianId: guardian._id,
      relation: "parent",
    });
    await ctx.db.patch(link._id, {
      redeemedBy: guardian._id,
      redeemedAt: now,
    });

    return { studentName: student?.name ?? "" };
  },
});

/**
 * Crée le compte parent, puis consomme le code — dans cet ordre.
 *
 * L'ORDRE EST IMPOSÉ, PAS CHOISI. `createAccount` n'existe que dans une
 * `action` (même contrainte que `profiles.createChildAccount`), et une action
 * ne porte pas de transaction : les deux écritures ne peuvent pas être
 * atomiques. On crée donc le compte d'abord, et la mutation qui suit
 * revérifie le code.
 *
 * SI LA SECONDE ÉTAPE ÉCHOUE, le compte parent existe sans enfant rattaché.
 * C'est une dégradation lisible, et non une impasse : la personne se connecte
 * et saisit un autre code depuis `/parent/children/code`, écran qui existe
 * déjà. L'inverse — consommer le code avant de savoir si le compte peut être
 * créé — brûlerait le billet d'une famille sur une adresse déjà prise.
 */
export const signUpWithCode = action({
  args: {
    code: v.string(),
    invitationCode: v.string(),
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args): Promise<{ studentName: string }> => {
    const normalized = normalizeCode(args.code);
    if (normalized === "") {
      throw new ConvexError("Saisissez le code inscrit sur le billet.");
    }
    const invitationCode = normalizeInvitationCode(args.invitationCode);
    if (invitationCode === "") {
      throw new ConvexError(INVITATION_REFUSALS.missing);
    }
    if (args.name.trim() === "") {
      throw new ConvexError("Le nom est obligatoire.");
    }
    if (args.password.length < 6) {
      throw new ConvexError(
        "Le mot de passe doit contenir au moins 6 caractères.",
      );
    }

    const email = args.email.trim().toLowerCase();
    if (email === "") {
      throw new ConvexError("L'adresse de courriel est obligatoire.");
    }

    // L'invitation d'abord : sans elle, on ne regarde même pas le billet.
    const invitation = await ctx.runQuery(api.invitations.check, {
      code: invitationCode,
    });
    if (!invitation.ok) throw new ConvexError(invitation.message);

    // On refuse sur le billet AVANT de créer quoi que ce soit : inutile de
    // fabriquer un compte pour découvrir ensuite que le billet est périmé.
    // Chaque billet refusé compte contre le code d'invitation.
    const claim = await ctx.runMutation(internal.parentLink.claimForSignup, {
      code: normalized,
      invitationCode,
    });
    if (!claim.ok) throw new ConvexError(claim.message);

    let user;
    try {
      ({ user } = await createAccount(ctx, {
        provider: "password",
        account: { id: email, secret: args.password },
        profile: {
          email,
          name: args.name.trim(),
          role: "parent",
          // Consommé par `createOrUpdateUser` dans la transaction qui crée
          // le compte : place prise, ou compte annulé.
          [SELF_SIGNUP_INVITATION_FIELD]: invitationCode,
        } as unknown as Parameters<typeof createAccount>[1]["profile"],
      }));
    } catch (error) {
      // L'invitation a pu être prise entre la vérification et la création
      // (dernière place) : on dit laquelle des deux portes a refusé.
      const message =
        error instanceof ConvexError && typeof error.data === "string" ? error.data : "";
      if ((Object.values(INVITATION_REFUSALS) as string[]).includes(message)) {
        throw new ConvexError(message);
      }
      // `createAccount` lève aussi pour d'autres raisons, mais l'adresse déjà
      // prise est la seule que la personne devant l'écran peut corriger, et
      // de loin la plus fréquente.
      throw new ConvexError(
        "Cette adresse est déjà utilisée. Connectez-vous, puis saisissez " +
          "le code depuis votre espace.",
      );
    }

    const attached = await ctx.runMutation(internal.parentLink.attachGuardianByCode, {
      code: normalized,
      guardianUserId: user._id,
    });
    await ctx.runMutation(internal.attemptLimits.clear, {
      scope: "parentTicket",
      subject: invitationCode,
    });
    return attached;
  },
});
