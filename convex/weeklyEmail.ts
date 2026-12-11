"use node";

import { v } from "convex/values";
import { Resend } from "resend";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { EMAIL_FROM } from "../lib/email-brand";
import {
  generateWeeklyEmailHtml,
  weeklyEmailSubject,
} from "../lib/weekly-email-template";
import { shouldSendWeeklyEmail, wantsWeeklySummary } from "./weeklyRules";

/**
 * LE RÉSUMÉ DU DIMANCHE (`crons.ts`, dimanche 18 h UTC = 18 h à Dakar).
 *
 * Une page de cinquante parents par exécution, puis la suite se planifie
 * elle-même : aucune action ne lit toute la table des profils d'un coup.
 *
 * Qui reçoit : un parent qui a une adresse, qui n'a pas décoché la case
 * (`weeklyRules.wantsWeeklySummary`, absent vaut oui) et dont au moins un
 * enfant a joué cette semaine ou la précédente
 * (`weeklyRules.shouldSendWeeklyEmail`).
 *
 * Sans `RESEND_API_KEY` (déploiement de développement), rien ne part et la
 * boucle s'arrête proprement.
 */

const SITE_URL = process.env.PUBLIC_SITE_URL ?? "https://jotnaschool.com";

export const sendPage = internalAction({
  args: {
    cursor: v.union(v.string(), v.null()),
    now: v.number(),
    sent: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { sent: 0, skipped: "no_api_key" as const };
    const resend = new Resend(apiKey);

    const page = await ctx.runQuery(internal.weekly.parentPage, {
      cursor: args.cursor,
    });
    let sent = args.sent ?? 0;

    for (const parentId of page.parentIds) {
      const digest = await ctx.runQuery(internal.weekly.parentDigest, {
        parentId,
        now: args.now,
      });
      if (!digest || !digest.email) continue;
      if (!wantsWeeklySummary(digest.preferences)) continue;
      if (
        !shouldSendWeeklyEmail(
          digest.children.map((c) => ({
            thisWeekActiveDays: c.week.activeDays,
            lastWeekActive: c.lastWeekActive,
          })),
        )
      ) {
        continue;
      }

      const html = generateWeeklyEmailHtml({
        logoUrl: process.env.EMAIL_LOGO_URL,
        parentName: digest.parentName,
        children: digest.children,
        dashboardUrl: `${SITE_URL}/parent/dashboard`,
        settingsUrl: `${SITE_URL}/parent/settings`,
      });
      try {
        await resend.emails.send({
          from: EMAIL_FROM,
          to: digest.email,
          subject: weeklyEmailSubject(digest.children),
          html,
        });
        sent++;
      } catch (error) {
        // Une adresse refusée ne doit pas priver les parents suivants.
        console.error("weekly summary email failed", parentId, error);
      }
    }

    if (!page.isDone) {
      await ctx.scheduler.runAfter(0, internal.weeklyEmail.sendPage, {
        cursor: page.continueCursor,
        now: args.now,
        sent,
      });
    }
    return { sent };
  },
});

/** Le point d'entrée du cron : fige l'instant pour toutes les pages. */
export const start = internalAction({
  args: {},
  handler: async (ctx) => {
    await ctx.scheduler.runAfter(0, internal.weeklyEmail.sendPage, {
      cursor: null,
      now: Date.now(),
    });
  },
});
