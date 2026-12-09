"use client";

import { useEffect, useId, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Save,
  School,
  Settings,
  Smartphone,
  UserPlus,
  Users,
} from "lucide-react";

import {
  ACCENTS,
  Initials,
  PreviewCard,
  PreviewHeader,
  PreviewShell,
  SectionLabel,
  SmallButton,
  Stat,
  type PreviewNavItem,
} from "./kit";

/**
 * L'APERÇU DE L'ESPACE ÉCOLE : « Mon école » (`app/(school)/school/dashboard`)
 * avec le code école, la liste des classes et le choix de leur professeur,
 * puis la page « Professeurs » (`app/(school)/school/teachers`). Tout reste
 * dans l'état local : le code « copié » n'est que celui de l'exemple.
 */

type Teacher = { id: string; name: string; pending?: boolean };
type SchoolClass = { id: string; name: string; students: number; teacherId: string | null };

const NAV: PreviewNavItem[] = [
  { id: "home", label: "Mon école", shortLabel: "École", icon: LayoutDashboard },
  { id: "teachers", label: "Professeurs", icon: GraduationCap },
  { id: "settings", label: "Paramètres", shortLabel: "Réglages", icon: Settings },
];

/** Les premiers élèves d'une classe : le reste est résumé en « Et N autres ». */
const FIRST_NAMES = ["Aminata", "Babacar", "Coumba", "Djibril", "Fatou", "Lamine", "Ndeye", "Omar", "Rokhaya", "Saliou"];
const LAST_NAMES = ["Ba", "Cissé", "Diouf", "Faye", "Gueye", "Kane", "Mbengue", "Ndour", "Sarr", "Thiam"];

function demoStudents(classId: string, count: number) {
  const seed = [...classId].reduce((n, c) => n + c.charCodeAt(0), 0);
  return Array.from({ length: Math.min(count, 5) }, (_, i) => {
    const first = FIRST_NAMES[(seed + i * 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(seed + i * 7) % LAST_NAMES.length];
    return {
      id: `${classId}-${i}`,
      name: `${first} ${last}`,
      code: `${first.slice(0, 3).toUpperCase()}-${String(1000 + ((seed * 37 + i * 911) % 9000)).slice(0, 4)}`,
      family: (seed + i) % 3 !== 0,
    };
  });
}

const NO_TEACHER = "none";
/** Les classes que « Nouvelle classe » ajoute, l'une après l'autre. */
const NEW_CLASSES = [
  { name: "CE1 A", students: 0 },
  { name: "CM2 C", students: 0 },
];
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)];
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

export function SchoolPreview() {
  const [tab, setTab] = useState("home");
  const [openClass, setOpenClass] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, { id: string; name: string; code: string; family: boolean }[]>>({});
  const [schoolName, setSchoolName] = useState("École Les Baobabs");
  const [city, setCity] = useState("Dakar, Sicap Liberté");
  const [draft, setDraft] = useState({ name: "École Les Baobabs", city: "Dakar, Sicap Liberté" });
  const [saved, setSaved] = useState(false);
  const [code, setCode] = useState("BAO-7K2");
  const [copied, setCopied] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([
    { id: "t1", name: "Mariama Ndiaye" },
    { id: "t2", name: "Abdoulaye Fall" },
    { id: "t3", name: "Seynabou Diallo" },
    { id: "t4", name: "Pape Mbaye" },
  ]);
  const [classes, setClasses] = useState<SchoolClass[]>([
    { id: "c1", name: "CI A", students: 28, teacherId: "t3" },
    { id: "c2", name: "CP A", students: 30, teacherId: "t4" },
    { id: "c3", name: "CE2 A", students: 31, teacherId: "t1" },
    { id: "c4", name: "CM1 B", students: 28, teacherId: "t1" },
    { id: "c5", name: "CM2 B", students: 33, teacherId: null },
  ]);
  const [inviting, setInviting] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteError, setInviteError] = useState(false);
  const selectId = useId();

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const active = teachers.filter((t) => !t.pending);
  const withoutTeacher = classes.filter((c) => !c.teacherId).length;
  const teachersWithoutClass = active.filter((t) => !classes.some((c) => c.teacherId === t.id)).length;
  const studentTotal = classes.reduce((n, c) => n + c.students, 0);

  function assign(classId: string, value: string) {
    setClasses((list) => list.map((c) => (c.id === classId ? { ...c, teacherId: value === NO_TEACHER ? null : value } : c)));
  }

  function navigate(id: string) {
    setOpenClass(null);
    setTab(id);
  }

  function addStudent(classId: string) {
    setAdded((all) => {
      const list = all[classId] ?? [];
      const n = list.length + 1;
      return { ...all, [classId]: [...list, { id: `${classId}-new-${n}`, name: `Nouvel élève ${n}`, code: newCode(), family: false }] };
    });
    setClasses((list) => list.map((c) => (c.id === classId ? { ...c, students: c.students + 1 } : c)));
  }

  function addClass() {
    const next = NEW_CLASSES.find((n) => !classes.some((c) => c.name === n.name));
    if (next) setClasses((list) => [...list, { id: `n${list.length + 1}`, name: next.name, students: next.students, teacherId: null }]);
  }

  function invite(e: React.FormEvent) {
    e.preventDefault();
    const name = inviteName.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name)) {
      setInviteError(true);
      return;
    }
    setInviteError(false);
    setTeachers((list) => [...list, { id: `p${list.length + 1}`, name, pending: true }]);
    setInviteName("");
    setInviting(false);
  }

  return (
    <PreviewShell
      roleLabel="École"
      accent={ACCENTS.school}
      nav={NAV}
      current={tab}
      onNavigate={navigate}
      viewKey={openClass ? `class-${openClass}` : tab}
    >
      {tab === "home" && openClass && (() => {
        const c = classes.find((x) => x.id === openClass)!;
        const teacher = active.find((t) => t.id === c.teacherId);
        const list = [...demoStudents(c.id, c.students - (added[c.id]?.length ?? 0)), ...(added[c.id] ?? [])];
        return (
          <>
            <PreviewHeader
              onBack={() => setOpenClass(null)}
              backLabel="Mon école"
              title={c.name}
              description={[schoolName, teacher ? `Professeur : ${teacher.name}` : "Sans professeur", `${c.students} élèves`].join(" · ")}
              action={
                <SmallButton variant="primary" onClick={() => addStudent(c.id)}>
                  <UserPlus className="h-3.5 w-3.5" aria-hidden />
                  Ajouter un élève
                </SmallButton>
              }
            />
            <PreviewCard as="section" className="overflow-hidden">
              <p className="flex items-start gap-2 border-b border-stone-100 p-3 text-xs text-stone-700">
                <Smartphone className="mt-px h-4 w-4 shrink-0 text-(--dash-strong)" aria-hidden />
                Chaque élève se connecte dans l&apos;application avec son code de connexion.
              </p>
              <ul className="divide-y divide-stone-100">
                {list.map((st) => (
                  <li key={st.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5">
                    <div className="min-w-0 flex-1 basis-32">
                      <p className="truncate font-medium text-stone-900">{st.name}</p>
                      <p className="text-[11px] text-stone-600">{st.family ? "Famille connectée" : "Pas encore de parent lié"}</p>
                    </div>
                    <span className="rounded-lg border border-stone-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold tracking-wider text-stone-900">
                      <span className="sr-only">Code de connexion de {st.name} : </span>
                      {st.code}
                    </span>
                  </li>
                ))}
              </ul>
              {c.students > list.length && (
                <p className="border-t border-stone-100 px-3 py-2 text-[11px] text-stone-500">Et {c.students - list.length} autres élèves.</p>
              )}
            </PreviewCard>
          </>
        );
      })()}

      {tab === "home" && !openClass && (
        <>
          <PreviewHeader title={schoolName} description={city || undefined} />
          <div className="grid grid-cols-3 gap-2">
            <Stat icon={GraduationCap} label="Professeurs" value={active.length} />
            <Stat icon={School} label="Classes" value={classes.length} />
            <Stat icon={Users} label="Élèves" value={studentTotal} />
          </div>

          {withoutTeacher > 0 || teachersWithoutClass > 0 ? (
            <p role="status" className="flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>
                <strong>À compléter :</strong>{" "}
                {[
                  withoutTeacher > 0 && `${withoutTeacher} classe${withoutTeacher > 1 ? "s" : ""} sans professeur`,
                  teachersWithoutClass > 0 && `${teachersWithoutClass} professeur${teachersWithoutClass > 1 ? "s" : ""} sans classe`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                .
              </span>
            </p>
          ) : (
            <p role="status" className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
              <Check className="h-3.5 w-3.5" aria-hidden />
              Chaque classe a son professeur.
            </p>
          )}

          <SectionLabel
            action={
              NEW_CLASSES.some((n) => !classes.some((c) => c.name === n.name)) && (
                <SmallButton onClick={addClass}>
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Nouvelle classe
                </SmallButton>
              )
            }
          >
            Classes
          </SectionLabel>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
              {classes.map((c) => (
                <PreviewCard as="li" key={c.id} className={`space-y-1.5 p-2.5 ${c.teacherId ? "" : "border-amber-300 bg-amber-50/40"}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-stone-900">{c.name}</p>
                    <p className="text-[11px] text-stone-600">{c.students} élèves</p>
                  </div>
                  <label htmlFor={`${selectId}-${c.id}`} className="sr-only">
                    Professeur de la classe {c.name}
                  </label>
                  <select
                    id={`${selectId}-${c.id}`}
                    value={c.teacherId ?? NO_TEACHER}
                    onChange={(e) => assign(c.id, e.target.value)}
                    className={`h-9 w-full cursor-pointer rounded-lg border bg-white px-1.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong) ${
                      c.teacherId ? "border-stone-300 text-stone-800" : "border-amber-400 font-semibold text-amber-900"
                    }`}
                  >
                    <option value={NO_TEACHER}>Sans professeur</option>
                    {active.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setOpenClass(c.id)}
                    aria-label={`Élèves de la classe ${c.name}`}
                    className="flex min-h-8 w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-800 outline-none hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-(--dash-strong)"
                  >
                    Élèves
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </PreviewCard>
              ))}
          </ul>

          <PreviewCard as="section" className="p-3.5">
            <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--dash-soft) text-(--dash-strong)">
                <School className="h-4 w-4" aria-hidden />
              </span>
              Code école
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Donnez ce code à vos professeurs : ils le saisissent dans « Mes classes » pour rejoindre l&apos;école.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white pl-2.5">
                <span className="font-mono text-lg font-semibold tracking-wider text-stone-900">{code}</span>
                <button
                  type="button"
                  onClick={() => setCopied(true)}
                  aria-label={copied ? "Code copié" : "Copier le code école"}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-stone-600 outline-none hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-(--dash-strong)"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                </button>
              </span>
              <SmallButton onClick={() => setCode(newCode())}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                Changer le code
              </SmallButton>
            </div>
          </PreviewCard>

          <PreviewCard className="flex flex-wrap items-center gap-2.5 p-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--dash-soft) text-(--dash-strong)">
              <GraduationCap className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 basis-32">
              <p className="font-semibold text-stone-900">{active.length} professeurs</p>
              <p className="text-xs text-stone-600">Inviter un professeur, lui attribuer une classe.</p>
            </div>
            <SmallButton onClick={() => navigate("teachers")}>
              Gérer les professeurs
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </SmallButton>
          </PreviewCard>
        </>
      )}

      {tab === "teachers" && (
        <>
          <PreviewHeader
            title="Professeurs"
            description="Les professeurs de l'école et leurs classes."
            action={
              !inviting && (
                <SmallButton variant="primary" onClick={() => setInviting(true)}>
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Inviter un professeur
                </SmallButton>
              )
            }
          />
          {inviting && (
            <PreviewCard as="section" className="p-3.5">
              <form onSubmit={invite} noValidate className="space-y-2">
                <label htmlFor={`${selectId}-invite`} className="block text-xs font-semibold text-stone-800">
                  Adresse e-mail du professeur
                </label>
                <input
                  id={`${selectId}-invite`}
                  autoFocus
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  type="email"
                  aria-invalid={inviteError || undefined}
                  aria-describedby={inviteError ? `${selectId}-invite-error` : undefined}
                  placeholder="awa.sene@exemple.sn"
                  maxLength={60}
                  className="h-9 w-full rounded-lg border border-stone-300 bg-white px-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong) sm:text-sm"
                />
                {inviteError && (
                  <p id={`${selectId}-invite-error`} role="alert" className="text-xs font-medium text-red-700">
                    Saisissez une adresse e-mail complète.
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-9 cursor-pointer items-center rounded-lg bg-(--dash-strong) px-3 text-xs font-semibold text-white outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-(--dash-strong) focus-visible:ring-offset-1"
                  >
                    Envoyer l&apos;invitation
                  </button>
                  <SmallButton onClick={() => setInviting(false)}>Annuler</SmallButton>
                </div>
              </form>
            </PreviewCard>
          )}
          <PreviewCard className="overflow-hidden">
            <ul className="divide-y divide-stone-100">
              {teachers.map((t) => {
                const own = classes.filter((c) => c.teacherId === t.id);
                return (
                  <li key={t.id} className="flex items-center gap-2.5 px-3 py-2.5">
                    <Initials name={t.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-stone-900">{t.name}</p>
                      <p className="truncate text-[11px] text-stone-600">
                        {t.pending
                          ? "Invitation envoyée, en attente de réponse"
                          : own.length > 0
                            ? own.map((c) => c.name).join(", ")
                            : "Aucune classe pour le moment"}
                      </p>
                    </div>
                    {t.pending ? (
                      <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">En attente</span>
                    ) : own.length === 0 ? (
                      <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Sans classe</span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-(--dash-soft) px-2 py-0.5 text-[11px] font-semibold text-(--dash-strong)">
                        {own.length} classe{own.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </PreviewCard>
        </>
      )}
      {tab === "settings" && (
        <>
          <PreviewHeader title="Paramètres" description="Votre compte et les informations de l'école." />
          <PreviewCard as="section" className="p-3.5">
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setSchoolName(draft.name.trim() || schoolName);
                setCity(draft.city.trim());
                setSaved(true);
              }}
            >
              <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--dash-soft) text-(--dash-strong)">
                  <School className="h-4 w-4" aria-hidden />
                </span>
                Mon école
              </p>
              <p className="text-xs text-stone-600">Ces informations s&apos;affichent aux professeurs et aux parents.</p>
              {(
                [
                  ["name", "École"],
                  ["city", "Ville (facultatif)"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <label htmlFor={`${selectId}-${key}`} className="block text-xs font-semibold text-stone-800">
                    {label}
                  </label>
                  <input
                    id={`${selectId}-${key}`}
                    value={draft[key]}
                    maxLength={80}
                    onChange={(e) => {
                      setDraft((d) => ({ ...d, [key]: e.target.value }));
                      setSaved(false);
                    }}
                    className="h-9 w-full rounded-lg border border-stone-300 bg-white px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong)"
                  />
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-(--dash-strong) px-3 text-xs font-semibold text-white outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-(--dash-strong) focus-visible:ring-offset-1"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden />
                  Enregistrer
                </button>
                {saved && (
                  <p role="status" className="text-xs font-medium text-emerald-700">
                    Enregistré : voyez « Mon école ».
                  </p>
                )}
              </div>
            </form>
          </PreviewCard>
        </>
      )}
    </PreviewShell>
  );
}
