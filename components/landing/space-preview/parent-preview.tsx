"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileBarChart,
  LayoutDashboard,
  ListChecks,
  Target,
  Users,
  X,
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
  SectionLabel,
  SmallButton,
  Stat,
  type DemoReport,
  type PreviewNavItem,
} from "./kit";

/**
 * L'APERÇU DE L'ESPACE PARENT : accueil (`app/(parent)/parent/dashboard`),
 * mes enfants, progression d'un enfant (`components/dashboard/student-overview.tsx`)
 * et rapports. Noms et chiffres inventés.
 */

type Child = {
  id: string;
  name: string;
  classLabel: string;
  code: string;
  exercises: number;
  topics: number;
  badges: { icon: string; name: string }[];
  time: string;
  success: number;
  subjects: { name: string; done: number; total: number; correct: number; answered: number }[];
  recent: { ok: boolean; text: string; when: string }[];
};

const CHILDREN: Child[] = [
  {
    id: "awa",
    name: "Awa Diop",
    classLabel: "CE2 A · École Les Baobabs",
    code: "AWA-4821",
    exercises: 142,
    topics: 9,
    badges: [
      { icon: "🧮", name: "Petit matheux" },
      { icon: "📚", name: "Lectrice assidue" },
      { icon: "🔥", name: "Série de 5 jours" },
      { icon: "⭐", name: "Première étoile" },
    ],
    time: "6 h 20",
    success: 81,
    subjects: [
      { name: "Mathématiques", done: 6, total: 9, correct: 58, answered: 70 },
      { name: "Français", done: 4, total: 8, correct: 41, answered: 48 },
      { name: "Sciences", done: 2, total: 6, correct: 12, answered: 16 },
      { name: "Anglais", done: 1, total: 5, correct: 6, answered: 8 },
    ],
    recent: [
      { ok: true, text: "Les fractions · Additionner un demi et un quart", when: "Aujourd'hui, 17 h 42" },
      { ok: true, text: "Le passé composé · Conjuguer « aller »", when: "Aujourd'hui, 17 h 38" },
      { ok: false, text: "Les fractions · Comparer deux tiers et trois quarts", when: "Hier, 18 h 05" },
    ],
  },
  {
    id: "modou",
    name: "Modou Diop",
    classLabel: "CP · École Les Baobabs",
    code: "MOD-1937",
    exercises: 64,
    topics: 3,
    badges: [
      { icon: "🔥", name: "Série de 5 jours" },
      { icon: "⭐", name: "Première étoile" },
    ],
    time: "2 h 45",
    success: 72,
    subjects: [
      { name: "Français", done: 2, total: 7, correct: 23, answered: 32 },
      { name: "Mathématiques", done: 1, total: 6, correct: 23, answered: 32 },
    ],
    recent: [
      { ok: true, text: "Lire les syllabes · « ma », « mi », « mo »", when: "Aujourd'hui, 16 h 10" },
      { ok: false, text: "Compter jusqu'à 20 · Le nombre après 14", when: "Aujourd'hui, 16 h 04" },
    ],
  },
];

const REPORTS: DemoReport[] = [
  {
    id: "r1",
    topic: "Les fractions simples",
    subject: "Mathématiques",
    student: "Awa Diop",
    day: "8 déc. 2026",
    percent: 84,
    strengths: ["Reconnaît un demi et un quart sur un dessin", "Range les fractions de même dénominateur"],
    toImprove: ["Comparer des fractions de dénominateurs différents"],
    frequentErrors: ["Croit que 1/4 est plus grand que 1/3, car 4 est plus grand que 3"],
  },
  {
    id: "r2",
    topic: "Lire les syllabes",
    subject: "Français",
    student: "Modou Diop",
    day: "7 déc. 2026",
    percent: 58,
    strengths: ["Lit sans erreur les syllabes avec « a » et « i »"],
    toImprove: ["Les syllabes avec « ou » et « on »"],
    frequentErrors: ["Confond « b » et « d » en début de syllabe"],
  },
  {
    id: "r3",
    topic: "Le passé composé",
    subject: "Français",
    student: "Awa Diop",
    day: "5 déc. 2026",
    percent: 46,
    strengths: ["Choisit le bon auxiliaire avec « avoir »"],
    toImprove: ["Les verbes qui se conjuguent avec « être »", "L'accord du participe passé"],
    frequentErrors: ["Écrit « il a allé » au lieu de « il est allé »"],
  },
];

const NAV: PreviewNavItem[] = [
  { id: "home", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { id: "children", label: "Mes enfants", shortLabel: "Enfants", icon: Users },
  { id: "reports", label: "Rapports", icon: FileBarChart },
];

type Tab = "home" | "children" | "reports";
type View =
  | { name: Tab }
  | { name: "child"; id: string; from: "home" | "children" }
  | { name: "report"; id: string; from: "home" | "reports" };

export function ParentPreview() {
  const [view, setView] = useState<View>({ name: "home" });
  const [toast, setToast] = useState(false);

  // La notification de badge arrive peu après l'ouverture, comme sur le téléphone du parent.
  useEffect(() => {
    const timer = setTimeout(() => setToast(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const current =
    view.name === "child" ? view.from : view.name === "report" ? (view.from === "home" ? "home" : "reports") : view.name;
  const viewKey = "id" in view ? `${view.name}-${view.id}` : view.name;
  const openChild = (id: string, from: "home" | "children") => setView({ name: "child", id, from });
  const openReport = (id: string, from: "home" | "reports") => setView({ name: "report", id, from });

  return (
    <PreviewShell
      roleLabel="Parent"
      accent={ACCENTS.parent}
      nav={NAV}
      current={current}
      onNavigate={(id) => setView({ name: id as Tab })}
      viewKey={viewKey}
    >
      {view.name === "home" && (
        <>
          <PreviewHeader title="Bonjour, Fatou" description="Où en sont vos enfants cette semaine." />
          {toast && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 motion-safe:animate-[preview-in_300ms_ease-out]"
            >
              <span aria-hidden className="text-xl leading-none">🧮</span>
              <div className="min-w-0 flex-1 text-xs text-emerald-900 sm:text-sm">
                <p className="font-semibold">Awa a gagné le badge « Petit matheux »</p>
                <p>10 exercices de fractions réussis d&apos;affilée.</p>
              </div>
              <button
                type="button"
                onClick={() => setToast(false)}
                aria-label="Fermer la notification"
                className="-m-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-900 outline-none hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
          <SectionLabel>Mes enfants</SectionLabel>
          <ul className="grid gap-3 md:grid-cols-2">
            {CHILDREN.map((child) => (
              <ChildSummary key={child.id} child={child} onOpen={() => openChild(child.id, "home")} />
            ))}
          </ul>
          <SectionLabel>Derniers rapports</SectionLabel>
          <ReportRows reports={REPORTS} withStudent onOpen={(id) => openReport(id, "home")} />
        </>
      )}

      {view.name === "children" && (
        <>
          <PreviewHeader title="Mes enfants" description="Chaque enfant se connecte dans l'application avec son code." />
          <ul className="space-y-3">
            {CHILDREN.map((child) => (
              <PreviewCard key={child.id} as="li" className="flex flex-wrap items-center gap-3 p-3.5">
                <Initials name={child.name} />
                <div className="min-w-0 flex-1 basis-32">
                  <p className="font-semibold text-stone-900">{child.name}</p>
                  <p className="text-xs text-stone-600">{child.classLabel}</p>
                </div>
                <span className="rounded-lg border border-stone-200 bg-white px-2 py-1 font-mono text-xs font-semibold tracking-wider text-stone-900">
                  <span className="sr-only">Code de connexion : </span>
                  {child.code}
                </span>
                <SmallButton onClick={() => openChild(child.id, "children")}>
                  Progression
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </SmallButton>
              </PreviewCard>
            ))}
          </ul>
        </>
      )}

      {view.name === "child" && <ChildProgress child={CHILDREN.find((c) => c.id === view.id)!} onBack={() => setView({ name: view.from })} backLabel={view.from === "home" ? "Tableau de bord" : "Mes enfants"} />}

      {view.name === "reports" && (
        <>
          <PreviewHeader title="Rapports" description="Un rapport à chaque thématique terminée." />
          <ReportRows reports={REPORTS} withStudent onOpen={(id) => openReport(id, "reports")} />
        </>
      )}

      {view.name === "report" && (
        <ReportView
          report={REPORTS.find((r) => r.id === view.id)!}
          onBack={() => setView({ name: view.from })}
          backLabel={view.from === "home" ? "Tableau de bord" : "Rapports"}
        />
      )}
    </PreviewShell>
  );
}

function ChildSummary({ child, onOpen }: { child: Child; onOpen: () => void }) {
  const figures = [
    { icon: BookOpen, label: "Exercices", value: child.exercises },
    { icon: ListChecks, label: "Thématiques", value: child.topics },
    { icon: Award, label: "Badges", value: child.badges.length },
    { icon: Clock, label: "Temps", value: child.time },
  ];
  return (
    <PreviewCard as="li" className="flex flex-col p-3.5">
      <div className="flex items-center gap-2.5">
        <Initials name={child.name} />
        <div className="min-w-0">
          <p className="font-semibold text-stone-900">{child.name}</p>
          <p className="truncate text-xs text-stone-600">{child.classLabel}</p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-1.5">
        {figures.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-lg bg-stone-50 px-2.5 py-1.5">
            <dt className="flex items-center gap-1 text-[11px] text-stone-600">
              <Icon className="h-3 w-3 text-(--dash-strong)" aria-hidden />
              {label}
            </dt>
            <dd className="text-base font-bold tabular-nums text-stone-900">{value}</dd>
          </div>
        ))}
      </dl>
      <SmallButton onClick={onOpen} className="mt-3 w-full">
        Voir la progression
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </SmallButton>
    </PreviewCard>
  );
}

function ChildProgress({ child, onBack, backLabel }: { child: Child; onBack: () => void; backLabel: string }) {
  return (
    <>
      <PreviewHeader
        onBack={onBack}
        backLabel={backLabel}
        title={
          <span className="flex items-center gap-2.5">
            <Initials name={child.name} size="lg" />
            {child.name}
          </span>
        }
        description={child.classLabel}
      />
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat icon={BookOpen} label="Exercices faits" value={child.exercises} />
        <Stat icon={Target} label="Réussite" value={`${child.success} %`} />
        <Stat icon={Clock} label="Temps passé" value={child.time} />
        <Stat icon={Award} label="Badges" value={child.badges.length} />
      </div>
      <SectionLabel>Progression par matière</SectionLabel>
      <div className="grid gap-2 md:grid-cols-2">
        {child.subjects.map((s) => {
          const percent = Math.round((s.done / s.total) * 100);
          return (
            <PreviewCard key={s.name} className="p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-stone-900">{s.name}</span>
                <span className="text-xs font-semibold tabular-nums text-stone-700">{percent} %</span>
              </div>
              <div className="mt-1.5">
                <Bar value={percent} label={`Progression en ${s.name}`} />
              </div>
              <p className="mt-1.5 text-[11px] text-stone-600">
                {s.done} sur {s.total} thématiques terminées · {s.correct} bonnes réponses sur {s.answered}
              </p>
            </PreviewCard>
          );
        })}
      </div>
      <SectionLabel>Badges gagnés</SectionLabel>
      <ul className="flex flex-wrap gap-1.5">
        {child.badges.map((b) => (
          <li key={b.name} className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-800">
            <span aria-hidden>{b.icon}</span>
            {b.name}
          </li>
        ))}
      </ul>
      <SectionLabel>Dernières réponses</SectionLabel>
      <PreviewCard className="overflow-hidden">
        <ul className="divide-y divide-stone-100">
          {child.recent.map((a) => (
            <li key={a.text} className="flex items-start gap-2.5 px-3 py-2.5 text-xs sm:text-sm">
              {a.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
              )}
              <div className="min-w-0">
                <p className="text-stone-800">
                  <span className="sr-only">{a.ok ? "Bonne réponse : " : "Mauvaise réponse : "}</span>
                  {a.text}
                </p>
                <p className="text-[11px] text-stone-500">{a.when}</p>
              </div>
            </li>
          ))}
        </ul>
      </PreviewCard>
    </>
  );
}
