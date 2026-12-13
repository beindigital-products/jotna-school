/**
 * LA SEMAINE D'UN ENFANT, racontée à ses parents.
 *
 * Fonctions pures, sans import Convex, comme `reportRules` ou `profileRules` :
 * vitest tourne en jsdom et ce dépôt n'utilise pas `convex-test`, donc la
 * décision vit ici et l'enveloppe (`weekly.ts`) ne fait que lire et rendre.
 *
 * LA FENÊTRE est glissante : les sept jours qui finissent aujourd'hui, jours
 * en UTC (le Sénégal est en UTC+0, comme `dailyMissions.dayKey`). Le courriel
 * part le dimanche soir et l'écran se lit n'importe quel jour : une semaine
 * « lundi-dimanche » montrerait un tableau vide chaque lundi matin.
 *
 * LE PARENT N'EST PAS UN ENSEIGNANT. Le texte dit ce qui s'est passé et UNE
 * chose à faire ce soir, jamais un pourcentage brut sans phrase autour, jamais
 * un reproche. Un enfant qui n'a pas joué n'est pas « en retard » : on propose
 * dix minutes, pas un rattrapage.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEK_DAYS = 7;

/** Les quatre familles d'activité qu'un parent reconnaît. */
export type WeeklyModuleKey = "school" | "english" | "arabic" | "coding";

export const MODULE_LABELS: Record<WeeklyModuleKey, string> = {
  school: "Matières de l'école",
  english: "Anglais",
  arabic: "Arabe",
  coding: "Code avec Pio",
};

/** Une réponse donnée, quel que soit le module. */
export type WeeklyAnswer = {
  module: WeeklyModuleKey;
  at: number;
  correct: boolean;
  /** Absent hors matières de l'école : seul `attempts` mesure le temps. */
  timeSpentMs?: number;
};

export type WeeklyInput = {
  now: number;
  answers: WeeklyAnswer[];
  /** La dernière leçon de code finie (`codingProgress.lastLessonAt`). */
  codingLastLessonAt?: number | null;
  /** Les thématiques franchies, avec leur date. */
  topicsCompleted: { name: string; at: number }[];
  /** Les badges gagnés, avec leur date. */
  badges: { name: string; at: number }[];
  /** Les leçons finies hors matières (anglais, arabe), avec leur date. */
  lessonsCompleted: { at: number }[];
};

export type WeeklyDay = {
  dayKey: string;
  /** « lun », « mar »… pour la frise. */
  weekday: string;
  active: boolean;
  answers: number;
};

export type WeeklyModule = {
  key: WeeklyModuleKey;
  label: string;
  answers: number;
  /** 0..1, ou null sans réponse. */
  correctRate: number | null;
};

export type WeeklySummary = {
  since: number;
  days: WeeklyDay[];
  activeDays: number;
  answers: number;
  correctRate: number | null;
  minutes: number;
  modules: WeeklyModule[];
  topicsCompleted: string[];
  badges: string[];
  lessonsCompleted: number;
  /** Une phrase qui dit la semaine. */
  headline: string;
  /** Une seule chose que le parent peut faire, ce soir. */
  tip: string;
};

const WEEKDAYS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

export function dayKeyOf(at: number): string {
  return new Date(at).toISOString().slice(0, 10);
}

/** Minuit UTC du jour de `at`. */
function startOfDay(at: number): number {
  return Math.floor(at / DAY_MS) * DAY_MS;
}

/** Le premier instant compté : minuit, six jours avant aujourd'hui. */
export function weekStart(now: number): number {
  return startOfDay(now) - (WEEK_DAYS - 1) * DAY_MS;
}

function rate(correct: number, total: number): number | null {
  return total === 0 ? null : correct / total;
}

/** Un prénom pour la phrase : le premier mot du nom, ou « votre enfant ». */
export function firstNameOf(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first && first.length > 0 ? first : "votre enfant";
}

export function buildWeeklySummary(
  input: WeeklyInput,
  childName: string,
): WeeklySummary {
  const since = weekStart(input.now);
  const inWeek = (at: number) => at >= since && at <= input.now;

  const days: WeeklyDay[] = [];
  for (let i = 0; i < WEEK_DAYS; i++) {
    const at = since + i * DAY_MS;
    days.push({
      dayKey: dayKeyOf(at),
      weekday: WEEKDAYS[new Date(at).getUTCDay()],
      active: false,
      answers: 0,
    });
  }
  const dayIndex = new Map(days.map((d, i) => [d.dayKey, i]));
  const markActive = (at: number, answers: number) => {
    const i = dayIndex.get(dayKeyOf(at));
    if (i === undefined) return;
    days[i].active = true;
    days[i].answers += answers;
  };

  const perModule = new Map<WeeklyModuleKey, { total: number; correct: number }>();
  let correct = 0;
  let total = 0;
  let timeMs = 0;
  for (const answer of input.answers) {
    if (!inWeek(answer.at)) continue;
    total++;
    if (answer.correct) correct++;
    // Une réponse de plus de dix minutes est une page restée ouverte, pas du
    // travail : on la borne pour ne pas annoncer des heures fictives.
    timeMs += Math.min(answer.timeSpentMs ?? 0, 10 * 60 * 1000);
    const m = perModule.get(answer.module) ?? { total: 0, correct: 0 };
    m.total++;
    if (answer.correct) m.correct++;
    perModule.set(answer.module, m);
    markActive(answer.at, 1);
  }

  const codingThisWeek =
    input.codingLastLessonAt != null && inWeek(input.codingLastLessonAt);
  if (codingThisWeek) markActive(input.codingLastLessonAt as number, 0);

  const lessonsCompleted = input.lessonsCompleted.filter((l) => inWeek(l.at));
  for (const lesson of lessonsCompleted) markActive(lesson.at, 0);

  const modules: WeeklyModule[] = (
    ["school", "english", "arabic", "coding"] as WeeklyModuleKey[]
  )
    .map((key) => {
      const m = perModule.get(key) ?? { total: 0, correct: 0 };
      return {
        key,
        label: MODULE_LABELS[key],
        answers: m.total,
        correctRate: rate(m.correct, m.total),
      };
    })
    .filter((m) => m.answers > 0 || (m.key === "coding" && codingThisWeek));

  const topicsCompleted = input.topicsCompleted
    .filter((t) => inWeek(t.at))
    .map((t) => t.name);
  const badges = input.badges.filter((b) => inWeek(b.at)).map((b) => b.name);
  const activeDays = days.filter((d) => d.active).length;
  const correctRate = rate(correct, total);
  const name = firstNameOf(childName);

  return {
    since,
    days,
    activeDays,
    answers: total,
    correctRate,
    minutes: Math.round(timeMs / 60000),
    modules,
    topicsCompleted,
    badges,
    lessonsCompleted: lessonsCompleted.length,
    headline: headlineFor(name, activeDays, total, topicsCompleted.length),
    tip: tipFor(name, activeDays, modules),
  };
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

export function headlineFor(
  name: string,
  activeDays: number,
  answers: number,
  topics: number,
): string {
  if (activeDays === 0) return `${name} n'a pas joué cette semaine.`;
  const parts = [`${name} a joué ${plural(activeDays, "jour", "jours")} sur 7`];
  if (answers > 0) parts.push(`répondu à ${plural(answers, "question", "questions")}`);
  if (topics > 0) parts.push(`terminé ${plural(topics, "thématique", "thématiques")}`);
  if (parts.length === 1) return `${parts[0]}.`;
  const last = parts.pop();
  return `${parts.join(", ")} et ${last}.`;
}

/** Le module le plus fragile, s'il y en a un qui mérite qu'on s'y arrête. */
function weakestModule(modules: WeeklyModule[]): WeeklyModule | null {
  const candidates = modules.filter(
    (m) => m.correctRate !== null && m.answers >= 10 && m.correctRate < 0.6,
  );
  candidates.sort((a, b) => (a.correctRate ?? 0) - (b.correctRate ?? 0));
  return candidates[0] ?? null;
}

export function tipFor(
  name: string,
  activeDays: number,
  modules: WeeklyModule[],
): string {
  if (activeDays === 0) {
    return `Proposez à ${name} dix minutes ce soir : une seule leçon suffit pour reprendre le fil.`;
  }
  const weak = weakestModule(modules);
  if (weak) {
    return `En ${weak.label.toLowerCase()}, les réponses hésitent encore. Asseyez-vous à côté de ${name} pour une séance et demandez-lui de vous expliquer.`;
  }
  if (activeDays < 3) {
    return `Trois petites séances valent mieux qu'une longue. Choisissez avec ${name} un moment fixe chaque jour, après le goûter par exemple.`;
  }
  return `Belle régularité. Demandez à ${name} de vous montrer ce qu'il ou elle a appris : expliquer, c'est retenir deux fois.`;
}

// ---------------------------------------------------------------------------
// Le courriel du dimanche
// ---------------------------------------------------------------------------

/**
 * Ce parent veut-il le résumé du dimanche ?
 *
 * ABSENT VAUT OUI, comme `receiveReports` (`profileRules.wantsReportEmail`) :
 * la case est affichée cochée tant que le parent ne l'a pas décochée, et seul
 * un `false` explicite arrête l'envoi. Une valeur abîmée compte pour oui.
 */
export function wantsWeeklySummary(preferences: unknown): boolean {
  if (typeof preferences !== "object" || preferences === null || Array.isArray(preferences)) {
    return true;
  }
  return (preferences as { receiveWeeklySummary?: unknown }).receiveWeeklySummary !== false;
}

/**
 * Écrire ou se taire ? On n'écrit que si AU MOINS un enfant a joué cette
 * semaine OU la semaine d'avant. Un parent dont les enfants n'ont jamais
 * ouvert l'application ne reçoit pas chaque dimanche un « rien cette
 * semaine » : au bout de deux semaines de silence, le courriel se tait aussi.
 */
export function shouldSendWeeklyEmail(
  children: { thisWeekActiveDays: number; lastWeekActive: boolean }[],
): boolean {
  return children.some((c) => c.thisWeekActiveDays > 0 || c.lastWeekActive);
}
