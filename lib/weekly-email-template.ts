import { emailBrandHtml } from "./email-brand";
import type { WeeklySummary } from "../convex/weeklyRules";

/**
 * LE RÉSUMÉ DU DIMANCHE, pour les parents.
 *
 * Un bloc par enfant : la frise des sept jours, une phrase, les modules
 * travaillés, ce qui a été gagné, puis UNE chose à faire ce soir. Pas de
 * pourcentage nu : un parent lit une phrase, pas un tableau de bord.
 * CSS en ligne pour les clients de messagerie (Gmail, Outlook).
 */

export type WeeklyEmailData = {
  logoUrl?: string;
  parentName: string;
  children: { name: string; week: WeeklySummary }[];
  /** L'adresse du tableau de bord parent, pour le bouton. */
  dashboardUrl: string;
  /** L'adresse des paramètres, pour se désabonner. */
  settingsUrl: string;
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function daysHtml(week: WeeklySummary): string {
  return week.days
    .map((d) => {
      const bg = d.active ? "#0d9488" : "#e5e7eb";
      const fg = d.active ? "#ffffff" : "#6b7280";
      return `<td align="center" style="padding:2px;"><div style="width:36px;height:36px;line-height:36px;border-radius:18px;background:${bg};color:${fg};font-size:12px;font-weight:700;">${escapeHtml(d.weekday)}</div></td>`;
    })
    .join("");
}

function wordForRate(rate: number | null): string {
  if (rate === null) return "";
  if (rate >= 0.85) return "très sûr";
  if (rate >= 0.6) return "en progrès";
  return "à consolider";
}

function childBlock(child: { name: string; week: WeeklySummary }): string {
  const { week } = child;
  const modules = week.modules
    .map((m) => {
      const detail =
        m.answers > 0
          ? `${m.answers} réponse${m.answers > 1 ? "s" : ""}${m.correctRate !== null ? ` · ${wordForRate(m.correctRate)}` : ""}`
          : "une leçon";
      return `<li style="margin:0 0 4px;color:#374151;">${escapeHtml(m.label)} : ${escapeHtml(detail)}</li>`;
    })
    .join("");
  const wins = [
    ...week.topicsCompleted.map((t) => `Thématique terminée : ${t}`),
    ...week.badges.map((b) => `Badge gagné : ${b}`),
  ]
    .slice(0, 6)
    .map((w) => `<li style="margin:0 0 4px;color:#15803d;">★ ${escapeHtml(w)}</li>`)
    .join("");

  return `
  <div style="margin:0 0 28px;padding:20px;border:1px solid #e5e7eb;border-radius:12px;">
    <h2 style="margin:0 0 8px;color:#111827;font-size:18px;">${escapeHtml(child.name)}</h2>
    <p style="margin:0 0 12px;color:#374151;font-size:15px;">${escapeHtml(week.headline)}</p>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>${daysHtml(week)}</tr></table>
    ${modules ? `<ul style="margin:14px 0 0;padding:0 0 0 18px;font-size:14px;">${modules}</ul>` : ""}
    ${wins ? `<ul style="margin:10px 0 0;padding:0;list-style:none;font-size:14px;">${wins}</ul>` : ""}
    <div style="margin:16px 0 0;padding:12px 14px;background:#fffbeb;border-radius:8px;color:#92400e;font-size:14px;">
      <strong>Ce soir :</strong> ${escapeHtml(week.tip)}
    </div>
  </div>`;
}

export function weeklyEmailSubject(children: { name: string }[]): string {
  const names = children.map((c) => c.name.trim().split(/\s+/)[0]).filter(Boolean);
  if (names.length === 0) return "[Jotna School] La semaine de vos enfants";
  if (names.length === 1) return `[Jotna School] La semaine de ${names[0]}`;
  const last = names.pop();
  return `[Jotna School] La semaine de ${names.join(", ")} et ${last}`;
}

export function generateWeeklyEmailHtml(data: WeeklyEmailData): string {
  const firstName = data.parentName.trim().split(/\s+/)[0] ?? "";
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>La semaine sur Jotna School</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:#f3f4f6;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#0d9488;padding:24px 32px;">
              ${emailBrandHtml({ subtitle: "Le résumé de la semaine", logoUrl: data.logoUrl })}
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 20px;color:#111827;font-size:16px;">Bonjour${firstName ? ` ${escapeHtml(firstName)}` : ""},</p>
              ${data.children.map(childBlock).join("")}
              <p style="margin:8px 0 0;text-align:center;">
                <a href="${escapeHtml(data.dashboardUrl)}" style="display:inline-block;padding:12px 20px;background:#0d9488;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:700;">Voir le détail</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;">
              <p style="margin:0;color:#6b7280;font-size:12px;text-align:center;">Vous recevez ce résumé chaque dimanche. <a href="${escapeHtml(data.settingsUrl)}" style="color:#0d9488;">Ne plus le recevoir</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
