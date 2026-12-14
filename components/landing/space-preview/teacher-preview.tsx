"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileBarChart,
  LayoutDashboard,
  PenTool,
  School,
  Search,
  Target,
  Users,
  XCircle,
} from "lucide-react";

import {
  ACCENTS,
  Bar,
  Initials,
  PreviewCard,
  PreviewHeader,
  PreviewShell,
  ReportRows,
  ReportView,
  RowButton,
  ScorePill,
  SectionLabel,
  Stat,
  type DemoReport,
  type PreviewNavItem,
} from "./kit";

/**
 * L'APERÇU DE L'ESPACE PROFESSEUR : tableau de bord
 * (`app/(teacher)/teacher/dashboard`), mes classes et le détail d'une classe
 * (`components/classroom/class-detail.tsx`), mes élèves avec la recherche,
 * la fiche d'un élève et les rapports. Noms et chiffres inventés.
 */

type Student = {
  id: string;
  name: string;
  classId: string;
  family: boolean;
  lastTopic: string;
  lastScore: number;
  exercises: number;
  time: string;
  math: number;
  french: number;
};

const CLASSES = [
  { id: "ce2a", name: "CE2 A", school: "École Les Baobabs", count: 31 },
  { id: "cm1b", name: "CM1 B", school: "École Les Baobabs", count: 28 },
];

const STUDENTS: Student[] = [
  { id: "s1", name: "Cheikh Ba", classId: "ce2a", family: true, lastTopic: "Les fractions simples", lastScore: 91, exercises: 156, time: "7 h 05", math: 78, french: 64 },
  { id: "s2", name: "Awa Diop", classId: "ce2a", family: true, lastTopic: "Les fractions simples", lastScore: 84, exercises: 142, time: "6 h 20", math: 67, french: 50 },
  { id: "s3", name: "Fatou Ndiaye", classId: "ce2a", family: true, lastTopic: "Le passé composé", lastScore: 67, exercises: 98, time: "4 h 10", math: 44, french: 62 },
  { id: "s4", name: "Aïssatou Fall", classId: "ce2a", family: false, lastTopic: "Les fractions simples", lastScore: 55, exercises: 71, time: "3 h 15", math: 33, french: 50 },
  { id: "s5", name: "Moussa Gueye", classId: "ce2a", family: true, lastTopic: "Les fractions simples", lastScore: 38, exercises: 64, time: "2 h 50", math: 22, french: 38 },
  { id: "s6", name: "Ibrahima Sarr", classId: "ce2a", family: false, lastTopic: "Les fractions simples", lastScore: 22, exercises: 40, time: "1 h 55", math: 11, french: 25 },
  { id: "s7", name: "Mariama Sow", classId: "cm1b", family: true, lastTopic: "Les nombres décimaux", lastScore: 76, exercises: 120, time: "5 h 30", math: 56, french: 60 },
  { id: "s8", name: "Ousmane Diallo", classId: "cm1b", family: true, lastTopic: "Le complément d'objet", lastScore: 61, exercises: 88, time: "3 h 40", math: 40, french: 45 },
  { id: "s9", name: "Khady Faye", classId: "cm1b", family: false, lastTopic: "Les nombres décimaux", lastScore: 44, exercises: 52, time: "2 h 20", math: 30, french: 36 },
];

const REPORTS: DemoReport[] = [
  {
    id: "t1",
    topic: "Les fractions simples",
    subject: "Mathématiques",
    student: "Ibrahima Sarr",
    day: "8 déc. 2026",
    percent: 22,
    strengths: ["Reconnaît un demi sur un dessin"],
    toImprove: ["Additionner deux fractions simples", "Lire une fraction écrite en chiffres"],
    frequentErrors: ["Additionne les numérateurs et les dénominateurs : 1/2 + 1/4 = 2/6", "Croit que 1/4 est plus grand que 1/3"],
  },
  {
    id: "t2",
    topic: "Les fractions simples",
    subject: "Mathématiques",
    student: "Cheikh Ba",
    day: "8 déc. 2026",
    percent: 91,
    strengths: ["Additionne un demi et un quart", "Compare des fractions de dénominateurs différents"],
    toImprove: [],
    frequentErrors: [],
  },
  {
    id: "t3",
    topic: "Le passé composé",
    subject: "Français",
    student: "Fatou Ndiaye",
    day: "6 déc. 2026",
    percent: 67,
    strengths: ["Conjugue les verbes du premier groupe avec « avoir »"],
    toImprove: ["Les verbes qui se conjuguent avec « être »"],
    frequentErrors: ["Écrit « elle a venu » au lieu de « elle est venue »"],
  },
];

/** Chaque élève a au moins son dernier rapport : ceux du haut, sinon un rapport court. */
const ALL_REPORTS: DemoReport[] = [
  ...REPORTS,
  ...STUDENTS.filter((s) => !REPORTS.some((r) => r.student === s.name)).map((s) => ({
    id: `last-${s.id}`,
    topic: s.lastTopic,
    subject: s.lastTopic.includes("nombres") || s.lastTopic.includes("fractions") ? "Mathématiques" : "Français",
    student: s.name,
    day: "7 déc. 2026",
    percent: s.lastScore,
    strengths: ["Termine la thématique sans abandonner"],
    toImprove: s.lastScore < 80 ? ["Refaire les exercices manqués de la thématique"] : [],
    frequentErrors: [],
  })),
];

const RECENT = [
  { ok: true, who: "Cheikh Ba", what: "Les fractions simples · Additionner un demi et un quart", when: "Aujourd'hui, 10 h 12" },
  { ok: false, who: "Ibrahima Sarr", what: "Les fractions simples · Additionner un demi et un quart", when: "Aujourd'hui, 10 h 09" },
  { ok: false, who: "Moussa Gueye", what: "Les fractions simples · Comparer un tiers et un quart", when: "Aujourd'hui, 10 h 03" },
  { ok: true, who: "Mariama Sow", what: "Les nombres décimaux · Ranger 2,5 ; 2,05 ; 2,55", when: "Hier, 16 h 40" },
];

const NAV: PreviewNavItem[] = [
  { id: "home", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { id: "classes", label: "Mes classes", shortLabel: "Classes", icon: School },
  { id: "students", label: "Mes élèves", shortLabel: "Élèves", icon: Users },
  { id: "reports", label: "Rapports", icon: FileBarChart },
];

type Tab = "home" | "classes" | "students" | "reports";
type View =
  | { name: Tab }
  | { name: "class"; id: string }
  | { name: "student"; id: string; back: View }
  | { name: "report"; id: string; back: View };

function tabOf(view: View): Tab {
  if (view.name === "class") return "classes";
  if (view.name === "student" || view.name === "report") return tabOf(view.back);
  return view.name;
}

function backLabel(view: View): string {
  if (view.name === "class") return CLASSES.find((c) => c.id === view.id)?.name ?? "Classe";
  if (view.name === "student") return STUDENTS.find((s) => s.id === view.id)?.name ?? "Élève";
  if (view.name === "report") return "Rapport";
  return NAV.find((n) => n.id === tabOf(view))?.label ?? "Retour";
}

export function TeacherPreview() {
  const [view, setView] = useState<View>({ name: "home" });
  const [query, setQuery] = useState("");

  const viewKey = "id" in view ? `${view.name}-${view.id}` : view.name;
  const openStudent = (id: string) => setView({ name: "student", id, back: view });
  const openReport = (id: string) => setView({ name: "report", id, back: view });
  const struggling = STUDENTS.filter((s) => s.classId === "ce2a" && s.lastTopic === "Les fractions simples" && s.lastScore < 60);

  return (
    <PreviewShell
      roleLabel="Professeur"
      accent={ACCENTS.teacher}
      nav={NAV}
      current={tabOf(view)}
      onNavigate={(id) => setView({ name: id as Tab })}
      viewKey={viewKey}
    >
      {view.name === "home" && (
        <>
          <PreviewHeader title="Bonjour, Mariama" description="Vos classes, vos élèves et leurs derniers résultats." />
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Stat icon={School} label="Classes" value={CLASSES.length} />
            <Stat icon={Users} label="Élèves" value={CLASSES.reduce((n, c) => n + c.count, 0)} />
            <Stat icon={FileBarChart} label="Rapports" value={34} />
            <Stat icon={PenTool} label="Exercices" value={12} />
          </div>
          <PreviewCard as="section" className="border-amber-200 bg-amber-50 p-3.5">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              Difficulté qui revient en CE2 A
            </p>
            <p className="mt-1 text-xs text-amber-900 sm:text-sm">
              {struggling.length} élèves additionnent numérateurs et dénominateurs : 1/2 + 1/4 = 2/6.
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {struggling.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => openStudent(s.id)}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 bg-white px-2.5 text-xs font-medium text-amber-900 outline-none hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-700"
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </PreviewCard>
          <SectionLabel>Dernières réponses de vos élèves</SectionLabel>
          <PreviewCard className="overflow-hidden">
            <ul className="divide-y divide-stone-100">
              {RECENT.map((a) => (
                <li key={a.who + a.when} className="flex items-start gap-2.5 px-3 py-2.5 text-xs sm:text-sm">
                  {a.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-stone-900">
                      <span className="sr-only">{a.ok ? "Bonne réponse de " : "Mauvaise réponse de "}</span>
                      {a.who}
                    </p>
                    <p className="text-stone-600">{a.what}</p>
                    <p className="text-[11px] text-stone-500">{a.when}</p>
                  </div>
                </li>
              ))}
            </ul>
          </PreviewCard>
        </>
      )}

      {view.name === "classes" && (
        <>
          <PreviewHeader title="Mes classes" description="Vos classes et leurs élèves." />
          <PreviewCard className="overflow-hidden">
            <p className="border-b border-stone-100 px-3 py-2 text-xs font-semibold text-stone-600">École Les Baobabs</p>
            <ul className="divide-y divide-stone-100">
              {CLASSES.map((c) => (
                <li key={c.id}>
                  <RowButton onClick={() => setView({ name: "class", id: c.id })}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--dash-soft) text-(--dash-strong)">
                      <School className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-stone-900">{c.name}</span>
                      <span className="block text-xs text-stone-600">{c.count} élèves</span>
                    </span>
                  </RowButton>
                </li>
              ))}
            </ul>
          </PreviewCard>
        </>
      )}

      {view.name === "class" && (() => {
        const c = CLASSES.find((x) => x.id === view.id)!;
        const list = STUDENTS.filter((s) => s.classId === c.id);
        const average = Math.round(list.reduce((n, s) => n + s.lastScore, 0) / list.length);
        return (
          <>
            <PreviewHeader onBack={() => setView({ name: "classes" })} backLabel="Mes classes" title={c.name} description={`${c.school} · ${c.count} élèves`} />
            <div className="grid grid-cols-3 gap-2">
              <Stat icon={Users} label="Élèves" value={c.count} />
              <Stat icon={Target} label="Moyenne" value={`${average} %`} />
              <Stat icon={AlertTriangle} label="À revoir" value={list.filter((s) => s.lastScore < 50).length} />
            </div>
            <PreviewCard as="section" className="overflow-hidden">
              <ul className="divide-y divide-stone-100">
                {list.map((s) => (
                  <li key={s.id}>
                    <RowButton onClick={() => openStudent(s.id)}>
                      <Initials name={s.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-stone-900">{s.name}</span>
                        <span className="block truncate text-[11px] text-stone-600">
                          {s.family ? "Famille connectée" : "Pas encore de parent lié"} · {s.lastTopic}
                        </span>
                      </span>
                      <ScorePill percent={s.lastScore} />
                    </RowButton>
                  </li>
                ))}
              </ul>
              <p className="border-t border-stone-100 px-3 py-2 text-[11px] text-stone-500">
                Et {c.count - list.length} autres élèves.
              </p>
            </PreviewCard>
          </>
        );
      })()}

      {view.name === "students" && (() => {
        const q = query.trim().toLowerCase();
        const list = STUDENTS.filter((s) => s.name.toLowerCase().includes(q));
        return (
          <>
            <PreviewHeader title="Mes élèves" description={`${CLASSES.reduce((n, c) => n + c.count, 0)} élèves dans vos classes.`} />
            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Chercher un élève"
                aria-label="Chercher un élève par son nom"
                className="h-9 w-full rounded-lg border border-stone-300 bg-white pl-8 pr-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong) sm:text-sm"
              />
            </div>
            <p role="status" className="text-xs text-stone-600">
              {list.length === 0 ? "Aucun élève ne porte ce nom." : `${list.length} élève${list.length > 1 ? "s" : ""}`}
            </p>
            {list.length > 0 && (
              <PreviewCard className="overflow-hidden">
                <ul className="divide-y divide-stone-100">
                  {list.map((s) => (
                    <li key={s.id}>
                      <RowButton onClick={() => openStudent(s.id)}>
                        <Initials name={s.name} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-stone-900">{s.name}</span>
                          <span className="block text-[11px] text-stone-600">
                            {CLASSES.find((c) => c.id === s.classId)?.name} · {s.exercises} exercices
                          </span>
                        </span>
                      </RowButton>
                    </li>
                  ))}
                </ul>
              </PreviewCard>
            )}
          </>
        );
      })()}

      {view.name === "student" && (() => {
        const s = STUDENTS.find((x) => x.id === view.id)!;
        return (
          <>
            <PreviewHeader
              onBack={() => setView(view.back)}
              backLabel={backLabel(view.back)}
              title={
                <span className="flex items-center gap-2.5">
                  <Initials name={s.name} size="lg" />
                  {s.name}
                </span>
              }
              description={CLASSES.find((c) => c.id === s.classId)?.name}
            />
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              <Stat icon={BookOpen} label="Exercices faits" value={s.exercises} />
              <Stat icon={Target} label="Réussite" value={`${s.lastScore} %`} />
              <Stat icon={Clock} label="Temps passé" value={s.time} />
              <Stat icon={Award} label="Badges" value={s.lastScore >= 80 ? 4 : s.lastScore >= 50 ? 2 : 1} />
            </div>
            <SectionLabel>Progression par matière</SectionLabel>
            <div className="grid gap-2 md:grid-cols-2">
              {[
                { name: "Mathématiques", value: s.math },
                { name: "Français", value: s.french },
              ].map((subject) => (
                <PreviewCard key={subject.name} className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-stone-900">{subject.name}</span>
                    <span className="text-xs font-semibold tabular-nums text-stone-700">{subject.value} %</span>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={subject.value} label={`Progression en ${subject.name}`} />
                  </div>
                </PreviewCard>
              ))}
            </div>
            <SectionLabel>Rapports par thématique</SectionLabel>
            <ReportRows reports={ALL_REPORTS.filter((r) => r.student === s.name)} onOpen={openReport} />
          </>
        );
      })()}

      {view.name === "reports" && (
        <>
          <PreviewHeader title="Rapports" description="Un rapport à chaque thématique terminée par un élève." />
          <ReportRows reports={REPORTS} withStudent onOpen={openReport} />
        </>
      )}

      {view.name === "report" && (
        <ReportView report={ALL_REPORTS.find((r) => r.id === view.id)!} onBack={() => setView(view.back)} backLabel={backLabel(view.back)} />
      )}
    </PreviewShell>
  );
}
