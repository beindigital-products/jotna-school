"use client";

/**
 * LES BRIQUES DES APERÇUS D'ESPACES ADULTES, sur la page d'accueil.
 *
 * Chaque aperçu (parent, professeur, école) reprend la coque des vrais espaces
 * (`components/dashboard/shell.tsx`) : menu latéral sur grand écran, barre
 * d'onglets en bas sur téléphone, la même couleur d'accent par rôle, les mêmes
 * cartes, chiffres clés et pastilles de note (`components/dashboard/ui.tsx`).
 *
 * MAIS RIEN N'Y EST BRANCHÉ : pas de Convex, pas de lien, pas de compte. Les
 * vues changent dans un état local et toutes les données sont inventées. Le
 * cadre le dit (« Exemple d'écran ») et le dit aux lecteurs d'écran.
 *
 * Les briques sont redessinées ici plutôt qu'importées du kit des espaces :
 * celui-ci tire Convex, shadcn et le routeur, trop lourds pour la vitrine.
 */

import { useEffect, useRef } from "react";
import { ArrowLeft, ChevronRight, type LucideIcon } from "lucide-react";

import { Brand } from "@/components/landing/brand";
import { cn } from "@/lib/utils";

export type Accent = { strong: string; soft: string };

/** Les accents des vrais espaces (layouts de `app/(parent|teacher|school)`). */
export const ACCENTS = {
  parent: { strong: "#2f7a23", soft: "#edf7e9" },
  teacher: { strong: "#b45309", soft: "#fff4e0" },
  school: { strong: "#0369a1", soft: "#e8f4fd" },
} satisfies Record<string, Accent>;

export type PreviewNavItem = {
  id: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
};

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong) focus-visible:ring-offset-1";

/**
 * La coque : menu, zone de contenu à hauteur fixe (l'aperçu ne saute pas d'un
 * onglet à l'autre), barre d'onglets sur téléphone. `viewKey` remonte la zone
 * de contenu en haut à chaque changement de vue.
 */
export function PreviewShell({
  roleLabel,
  accent,
  nav,
  current,
  onNavigate,
  viewKey,
  children,
}: {
  roleLabel: string;
  accent: Accent;
  nav: PreviewNavItem[];
  current: string;
  onNavigate: (id: string) => void;
  viewKey: string;
  children: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [viewKey]);

  const menu = (variant: "side" | "tabs") => (
    <ul className={variant === "side" ? "space-y-0.5" : "flex"}>
      {nav.map((item) => {
        const active = item.id === current;
        const Icon = item.icon;
        return (
          <li key={item.id} className={variant === "tabs" ? "min-w-0 flex-1" : undefined}>
            <button
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
              className={cn(
                FOCUS,
                "w-full cursor-pointer transition-colors",
                variant === "side"
                  ? cn(
                      "flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-left text-[13px] font-medium",
                      active
                        ? "bg-(--dash-soft) font-semibold text-(--dash-strong)"
                        : "text-stone-700 hover:bg-stone-100",
                    )
                  : cn(
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium",
                      active ? "text-(--dash-strong)" : "text-stone-600",
                    ),
              )}
            >
              {variant === "side" ? (
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
              ) : (
                <span
                  className={cn(
                    "flex h-6 w-10 items-center justify-center rounded-full",
                    active && "bg-(--dash-soft)",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              )}
              <span className="max-w-full truncate">
                {variant === "side" ? item.label : (item.shortLabel ?? item.label)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className="flex overflow-hidden rounded-[14px] bg-stone-50 text-left text-stone-900"
      style={{ "--dash-strong": accent.strong, "--dash-soft": accent.soft } as React.CSSProperties}
    >
      <div className="hidden w-44 shrink-0 flex-col border-r border-stone-200 bg-white sm:flex">
        <div className="flex h-12 items-center gap-1.5 px-2.5" aria-hidden>
          <Brand asImage size="sm" className="h-7" />
          <span className="ml-auto rounded-full bg-(--dash-soft) px-2 py-0.5 text-[10px] font-semibold text-(--dash-strong)">
            {roleLabel}
          </span>
        </div>
        <nav aria-label={`Menu de l'aperçu ${roleLabel.toLowerCase()}`} className="px-2 py-1">
          {menu("side")}
        </nav>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-11 items-center gap-2 border-b border-stone-200 bg-white px-3 sm:hidden" aria-hidden>
          <Brand asImage size="sm" className="h-6" />
          <span className="rounded-full bg-(--dash-soft) px-2 py-0.5 text-[10px] font-semibold text-(--dash-strong)">
            {roleLabel}
          </span>
        </div>
        <div
          ref={scroller}
          className="h-[400px] overflow-y-auto overscroll-contain px-3 py-4 text-sm sm:h-[440px] sm:px-5"
        >
          <div key={viewKey} className="space-y-5 motion-safe:animate-[preview-in_200ms_ease-out]">
            {children}
          </div>
        </div>
        <nav
          aria-label={`Onglets de l'aperçu ${roleLabel.toLowerCase()}`}
          className="border-t border-stone-200 bg-white sm:hidden"
        >
          {menu("tabs")}
        </nav>
      </div>
    </div>
  );
}

export function PreviewHeader({
  title,
  description,
  onBack,
  backLabel,
  action,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="space-y-1.5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className={cn(FOCUS, "-ml-1 inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md px-1 text-xs font-medium text-stone-600 hover:text-stone-900")}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          {backLabel}
        </button>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <p className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl">{title}</p>
          {description && <p className="text-xs text-stone-600 sm:text-sm">{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function PreviewCard({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: React.ReactNode;
  as?: "div" | "li" | "section";
}) {
  return (
    <Tag className={cn("rounded-xl border border-stone-200 bg-white shadow-xs", className)}>
      {children}
    </Tag>
  );
}

export function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm font-semibold text-stone-900">{children}</p>
      {action}
    </div>
  );
}

export function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: React.ReactNode }) {
  return (
    <PreviewCard className="p-2.5 sm:p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-stone-600 sm:text-xs">
        <Icon className="h-3.5 w-3.5 shrink-0 text-(--dash-strong)" aria-hidden />
        <span className="min-w-0 truncate">{label}</span>
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums text-stone-900">{value}</p>
    </PreviewCard>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-stone-200"
    >
      <div
        className="h-full rounded-full bg-(--dash-strong) motion-safe:transition-[width] motion-safe:duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

/** Les seuils de `scoreTone` (`components/dashboard/ui.tsx`). */
export function scoreTone(percent: number) {
  if (percent >= 80) return { pill: "bg-emerald-50 text-emerald-800", text: "text-emerald-700", word: "Acquis" };
  if (percent >= 50) return { pill: "bg-amber-50 text-amber-800", text: "text-amber-700", word: "En cours" };
  return { pill: "bg-red-50 text-red-800", text: "text-red-700", word: "À revoir" };
}

export function ScorePill({ percent }: { percent: number }) {
  const tone = scoreTone(percent);
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", tone.pill)}>
      <span className="tabular-nums">{percent} %</span>
      <span aria-hidden>·</span>
      <span>{tone.word}</span>
    </span>
  );
}

const AVATAR_TONES = ["bg-amber-100 text-amber-900", "bg-sky-100 text-sky-900", "bg-rose-100 text-rose-900", "bg-emerald-100 text-emerald-900", "bg-violet-100 text-violet-900"];

export function Initials({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const letters = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const tone = AVATAR_TONES[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        tone,
        size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-11 w-11 text-base" : "h-9 w-9 text-xs",
      )}
    >
      {letters}
    </span>
  );
}

/** Une ligne cliquable de liste (rapport, élève, classe), avec son chevron. */
export function RowButton({
  onClick,
  children,
  label,
}: {
  onClick: () => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left outline-none hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--dash-strong)"
    >
      {children}
      <ChevronRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
    </button>
  );
}

export function SmallButton({
  onClick,
  children,
  variant = "secondary",
  className,
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        FOCUS,
        "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition",
        variant === "primary"
          ? "bg-(--dash-strong) text-white hover:brightness-110"
          : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Le détail d'un rapport de thématique, comme `ReportDetail`. */
export type DemoReport = {
  id: string;
  topic: string;
  subject: string;
  student: string;
  day: string;
  percent: number;
  strengths: string[];
  toImprove: string[];
  frequentErrors: string[];
};

export function ReportRows({ reports, onOpen, withStudent = false }: { reports: DemoReport[]; onOpen: (id: string) => void; withStudent?: boolean }) {
  return (
    <PreviewCard className="overflow-hidden">
      <ul className="divide-y divide-stone-100">
        {reports.map((r) => (
          <li key={r.id}>
            <RowButton onClick={() => onOpen(r.id)}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-stone-900">{r.topic}</span>
                <span className="block truncate text-xs text-stone-600">
                  {[withStudent ? r.student : null, r.subject, r.day].filter(Boolean).join(" · ")}
                </span>
              </span>
              <ScorePill percent={r.percent} />
            </RowButton>
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

export function ReportView({ report, onBack, backLabel }: { report: DemoReport; onBack: () => void; backLabel: string }) {
  const tone = scoreTone(report.percent);
  const lists = [
    { title: "Points forts", items: report.strengths, color: "text-emerald-600", mark: "✓" },
    { title: "Points à améliorer", items: report.toImprove, color: "text-amber-600", mark: "!" },
    { title: "Erreurs fréquentes", items: report.frequentErrors, color: "text-red-600", mark: "×" },
  ].filter((list) => list.items.length > 0);
  return (
    <>
      <PreviewHeader
        onBack={onBack}
        backLabel={backLabel}
        title={report.topic}
        description={`${report.student} · ${report.subject} · ${report.day}`}
      />
      <PreviewCard className="p-4 text-center">
        <p className="text-xs font-medium text-stone-600">Note</p>
        <p className={cn("text-4xl font-bold tabular-nums", tone.text)}>{report.percent} %</p>
        <p className="text-xs font-semibold text-stone-700">{tone.word}</p>
      </PreviewCard>
      {lists.map((list) => (
        <PreviewCard key={list.title} as="section" className="p-3.5">
          <p className="text-sm font-semibold text-stone-900">{list.title}</p>
          <ul className="mt-2 space-y-1.5">
            {list.items.map((item) => (
              <li key={item} className="flex gap-2 text-xs text-stone-800 sm:text-sm">
                <span aria-hidden className={cn("w-3 shrink-0 text-center font-bold", list.color)}>
                  {list.mark}
                </span>
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </PreviewCard>
      ))}
    </>
  );
}
