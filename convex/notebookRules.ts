/**
 * LE CARNET DE COMPÉTENCES — ce qu'un enfant sait faire, thématique par
 * thématique, dans le vocabulaire d'un cahier d'école : acquis, en cours,
 * à revoir, pas encore commencé.
 *
 * Fonctions pures (voir l'en-tête de `profileRules.ts` pour la raison du
 * découpage). L'enveloppe est `notebook.ts`.
 *
 * LA RÈGLE D'ÉTAT, une seule pour le parent et pour le professeur :
 * - « acquis » : la thématique est franchie (`completedAt`) ;
 * - « à revoir » : commencée, au moins dix réponses, moins d'une sur deux
 *   juste — l'enfant y bute, un adulte peut aider ;
 * - « en cours » : commencée, sans plus ;
 * - « à venir » : rien encore.
 * Dix réponses parce qu'un palier en compte dix : moins, c'est trop tôt pour
 * dire qu'un enfant bute.
 */

export type CompetenceStatus = "acquired" | "in_progress" | "struggling" | "not_started";

export const STATUS_LABELS: Record<CompetenceStatus, string> = {
  acquired: "Acquis",
  in_progress: "En cours",
  struggling: "À revoir",
  not_started: "À venir",
};

export type TopicProgressLike = {
  completedExercises: number;
  correctExercises: number;
  completedAt?: number | null;
  starsEarned?: number | null;
};

export const STRUGGLE_MIN_ANSWERS = 10;
export const STRUGGLE_RATE = 0.5;

export function competenceStatus(
  progress: TopicProgressLike | null | undefined,
): CompetenceStatus {
  if (!progress) return "not_started";
  if (progress.completedAt != null) return "acquired";
  if (progress.completedExercises <= 0) return "not_started";
  if (
    progress.completedExercises >= STRUGGLE_MIN_ANSWERS &&
    progress.correctExercises / progress.completedExercises < STRUGGLE_RATE
  ) {
    return "struggling";
  }
  return "in_progress";
}

export type NotebookTopic = {
  topicId: string;
  name: string;
  status: CompetenceStatus;
  /** 0..1, la part de réponses justes ; null sans réponse. */
  correctRate: number | null;
  stars: number;
};

export type NotebookSubject = {
  subjectId: string;
  name: string;
  color: string;
  topics: NotebookTopic[];
  counts: Record<CompetenceStatus, number>;
};

export function emptyCounts(): Record<CompetenceStatus, number> {
  return { acquired: 0, in_progress: 0, struggling: 0, not_started: 0 };
}

export function buildNotebookSubject(
  subject: { _id: string; name: string; color: string },
  topics: { _id: string; name: string }[],
  progressByTopic: Map<string, TopicProgressLike>,
): NotebookSubject {
  const counts = emptyCounts();
  const rows = topics.map((topic) => {
    const progress = progressByTopic.get(topic._id) ?? null;
    const status = competenceStatus(progress);
    counts[status]++;
    return {
      topicId: topic._id,
      name: topic.name,
      status,
      correctRate:
        progress && progress.completedExercises > 0
          ? progress.correctExercises / progress.completedExercises
          : null,
      stars: progress?.starsEarned ?? 0,
    };
  });
  return {
    subjectId: subject._id,
    name: subject.name,
    color: subject.color,
    topics: rows,
    counts,
  };
}

// ---------------------------------------------------------------------------
// Le tableau de la classe, pour le professeur
// ---------------------------------------------------------------------------

export type ClassStudentSignal = {
  studentId: string;
  name: string;
  activeDays: number;
  answers: number;
  correctRate: number | null;
  acquired: number;
  struggling: string[];
};

export type HelpReason = "inactive" | "low_accuracy" | "struggling_topic";

/**
 * Pourquoi un élève mérite un regard du professeur cette semaine, du plus
 * urgent au moins urgent. Vide : tout va bien.
 */
export function helpReasons(student: ClassStudentSignal): HelpReason[] {
  const reasons: HelpReason[] = [];
  if (student.activeDays === 0) reasons.push("inactive");
  if (
    student.answers >= STRUGGLE_MIN_ANSWERS &&
    student.correctRate !== null &&
    student.correctRate < STRUGGLE_RATE
  ) {
    reasons.push("low_accuracy");
  }
  if (student.struggling.length > 0) reasons.push("struggling_topic");
  return reasons;
}

export function helpReasonText(reason: HelpReason, student: ClassStudentSignal): string {
  switch (reason) {
    case "inactive":
      return "N'a pas joué cette semaine";
    case "low_accuracy":
      return "Moins d'une réponse sur deux juste cette semaine";
    case "struggling_topic":
      return `Bute sur : ${student.struggling.slice(0, 2).join(", ")}`;
  }
}

/** Les élèves à aider d'abord : le plus de raisons, puis le moins actif. */
export function sortForHelp(students: ClassStudentSignal[]): ClassStudentSignal[] {
  return [...students]
    .map((s) => ({ s, n: helpReasons(s).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.s.activeDays - b.s.activeDays || a.s.name.localeCompare(b.s.name, "fr"))
    .map((x) => x.s);
}

/** La part de la classe qui a acquis chaque thématique : où en est le groupe. */
export function classTopicCoverage(
  topics: { _id: string; name: string }[],
  statusByStudent: Map<string, Map<string, CompetenceStatus>>,
): { topicId: string; name: string; counts: Record<CompetenceStatus, number> }[] {
  return topics.map((topic) => {
    const counts = emptyCounts();
    for (const statuses of statusByStudent.values()) {
      counts[statuses.get(topic._id) ?? "not_started"]++;
    }
    return { topicId: topic._id, name: topic.name, counts };
  });
}
