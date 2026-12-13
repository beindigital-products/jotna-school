"use client";

/**
 * « QUI EST QUI ? » : LA GRILLE DU DÉTECTIVE.
 *
 * En haut, les indices de Pio : chacun est un petit dessin qu'on lit sans
 * savoir lire (le visage d'Awa, un signe, l'image de la mangue) et une phrase
 * dite quand on le touche. En bas, la grille : une colonne par enfant (assis
 * de gauche à droite, sur leur banc), une ligne par chose. Toucher une case
 * la fait passer de vide à ✓ (oui), puis ✗ (non), puis vide. Un ✓ éteint de
 * lui-même les autres cases de sa ligne et de sa colonne (un ✗ pâle) : chaque
 * enfant n'a qu'une chose de chaque sorte.
 *
 * Le bouton vert vérifie. Les cases cochées à tort deviennent orange (jamais
 * rouge, jamais « faux »), et Pio encourage. L'aide monte d'un cran : Pio redit
 * la règle, puis fait briller un indice, puis coche lui-même une bonne case.
 *
 * Le verdict vient des fonctions pures de `lib/coding/logic/deduce.ts`.
 */

import { Check, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import { CONSIGNES, type PioConsigneKey } from "@/lib/coding/consignes";
import {
  BOUBOU_COLOR,
  KID_NAME,
  VALUE_ATTR,
  VALUE_NAME,
  cellKey,
  checkDeduce,
  clueKey,
  clueText,
  genericClueKey,
  nextYesCell,
  valueImage,
  type DeduceChallenge,
  type DeduceClue,
  type DeduceColor,
  type DeduceKid,
  type DeduceMark,
  type DeduceValue,
} from "@/lib/coding/logic/deduce";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

/** La phrase d'un indice : la sienne si elle existe, sinon celle de son type. */
export function clueVoice(clue: DeduceClue): PioConsigneKey {
  const own = clueKey(clue);
  return (own in CONSIGNES ? own : genericClueKey(clue)) as PioConsigneKey;
}

// ---------------------------------------------------------------------------
// Les dessins : les visages, les boubous, les choses
// ---------------------------------------------------------------------------

/** L'onglet d'une sorte : son nom (pour les lecteurs d'écran) et son image. */
const ATTR_LABEL = { fruit: "Les fruits", animal: "Les animaux", boubou: "Les boubous" } as const;
const ATTR_ICON = { fruit: "mangue", animal: "chevre", boubou: "bleu" } as const;

const KID_LOOK: Record<DeduceKid, { ring: string; skin: string }> = {
  awa: { ring: "#a855f7", skin: "#8d5524" },
  moussa: { ring: "#0d9488", skin: "#6b3f1d" },
  fatou: { ring: "#ec4899", skin: "#a0673a" },
  ibou: { ring: "#f97316", skin: "#7a4a22" },
};

/** Le visage d'un enfant : chacun sa coiffure et sa couleur, reconnaissable sans lire. */
export function KidFace({ kid, size = 40 }: { kid: DeduceKid; size?: number }) {
  const { ring, skin } = KID_LOOK[kid];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0 drop-shadow-[0_2px_0_rgba(120,70,10,0.25)]">
      <circle cx="24" cy="24" r="23" fill={ring} />
      <circle cx="24" cy="24" r="20" fill="#fff7e6" />
      {kid === "awa" && (
        <>
          <circle cx="13" cy="12" r="7" fill="#1f1308" />
          <circle cx="35" cy="12" r="7" fill="#1f1308" />
        </>
      )}
      {kid === "fatou" && <path d="M7 24 Q8 6 24 6 Q40 6 41 24 Q36 14 24 14 Q12 14 7 24Z" fill={ring} />}
      <circle cx="24" cy="27" r="13" fill={skin} />
      {kid === "awa" && <path d="M11 24 Q12 13 24 13 Q36 13 37 24 Q32 18 24 18 Q16 18 11 24Z" fill="#1f1308" />}
      {kid === "moussa" && <path d="M11 22 Q11 9 24 9 Q37 9 37 22Z" fill={ring} stroke="#fff" strokeWidth="1.5" />}
      {kid === "fatou" && <path d="M10 22 Q12 12 24 12 Q36 12 38 22 Q31 17 24 17 Q17 17 10 22Z" fill={ring} />}
      {kid === "ibou" && <path d="M11 24 Q11 13 24 13 Q37 13 37 24 Q34 19 24 19 Q14 19 11 24Z" fill="#1f1308" />}
      <circle cx="19" cy="27" r="2" fill="#1f1308" />
      <circle cx="29" cy="27" r="2" fill="#1f1308" />
      <path d="M18.5 32.5 Q24 37 29.5 32.5" stroke="#1f1308" strokeWidth="2" fill="none" strokeLinecap="round" />
      {kid === "ibou" && (
        <g stroke="#1f1308" strokeWidth="1.6" fill="none">
          <circle cx="19" cy="27" r="4" />
          <circle cx="29" cy="27" r="4" />
          <path d="M23 27h2" />
        </g>
      )}
    </svg>
  );
}

/** Un boubou de couleur. */
function Boubou({ color, size }: { color: DeduceColor; size: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      <path
        d="M17 6 L31 6 L45 16 L40 24 L35 21 L37 44 L11 44 L13 21 L8 24 L3 16Z"
        fill={BOUBOU_COLOR[color]}
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M19 6 Q24 13 29 6" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M18 30 h12 M20 35 h8" stroke="#ffffffaa" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** L'image d'une chose (le catalogue) ou son boubou, et son nom écrit dessous. */
function ValuePicture({ value, size = 36, named = true }: { value: DeduceValue; size?: number; named?: boolean }) {
  const image = valueImage(value);
  return (
    <span className="flex min-w-0 flex-col items-center">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" draggable={false} width={size} height={size} className="rounded-lg bg-white object-contain" style={{ width: size, height: size }} />
      ) : (
        <Boubou color={value as DeduceColor} size={size} />
      )}
      {named && (
        <span className="mt-0.5 block max-w-[64px] truncate text-center font-display text-[11px] font-extrabold leading-tight text-amber-950">
          {VALUE_NAME[value]}
        </span>
      )}
    </span>
  );
}

function KidBadge({ kid, size = 30 }: { kid: DeduceKid; size?: number }) {
  return (
    <span className="flex flex-col items-center">
      <KidFace kid={kid} size={size} />
      <span className="mt-0.5 font-display text-[11px] font-extrabold leading-tight text-amber-950">{KID_NAME[kid]}</span>
    </span>
  );
}

/** Un signe rond entre deux dessins (=, ≠, ←, ↔, ⇒). */
function Sign({ children, tone }: { children: ReactNode; tone: "green" | "orange" | "sky" | "violet" }) {
  const color = {
    green: "bg-emerald-500",
    orange: "bg-orange-500",
    sky: "bg-sky-500",
    violet: "bg-violet-500",
  }[tone];
  return (
    <span aria-hidden className={`flex size-7 shrink-0 items-center justify-center rounded-full ${color} font-display text-base font-black leading-none text-white shadow-[0_2px_0_rgba(0,0,0,0.2)]`}>
      {children}
    </span>
  );
}

/** Le dessin d'un indice : lisible sans savoir lire. */
function CluePicture({ clue }: { clue: DeduceClue }) {
  switch (clue.type) {
    case "is":
      return (
        <>
          <KidBadge kid={clue.kid} />
          <Sign tone="green">=</Sign>
          <ValuePicture value={clue.value} size={32} />
        </>
      );
    case "not":
      return (
        <>
          <KidBadge kid={clue.kid} />
          <Sign tone="orange">≠</Sign>
          <ValuePicture value={clue.value} size={32} />
        </>
      );
    case "left":
      return (
        <>
          <ValuePicture value={clue.value} size={32} />
          <Sign tone="sky">◀</Sign>
          <KidBadge kid={clue.kid} />
        </>
      );
    case "next":
      return (
        <>
          <ValuePicture value={clue.value} size={32} />
          <Sign tone="sky">↔</Sign>
          <KidBadge kid={clue.kid} />
        </>
      );
    case "if":
      return (
        <>
          <span aria-hidden className="font-display text-sm font-black text-violet-700">si</span>
          <KidBadge kid={clue.kid} size={26} />
          <ValuePicture value={clue.value} size={26} />
          <Sign tone="violet">⇒</Sign>
          <KidBadge kid={clue.then.kid} size={26} />
          <ValuePicture value={clue.then.value} size={26} />
        </>
      );
  }
}

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

export function DeduceGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<DeduceChallenge>) {
  const { kids, attrs, clues } = challenge;
  const { line, say, status, replay } = useLine(challenge.consigne, clues.length <= 2 ? clues.map(clueVoice) : []);
  const [marks, setMarks] = useState<Readonly<Record<string, DeduceMark>>>({});
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [glow, setGlow] = useState<number | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [spoken, setSpoken] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  // Beaucoup de lignes (CM1, CM2) : une sorte de chose à la fois, par onglets.
  const tabbed = attrs.length * kids.length > 6;
  const [tab, setTab] = useState(0);
  const tabOf = (key: string) => Number(key.split(":")[0]);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Les cases éteintes d'office : une autre case de la ligne ou de la colonne est ✓. */
  const auto = useMemo(() => {
    const off = new Set<string>();
    attrs.forEach(({ values }, a) => {
      kids.forEach((_, k) => {
        for (const value of values) {
          const key = cellKey(a, k, value);
          if (marks[key]) continue;
          const rowYes = values.some((other) => other !== value && marks[cellKey(a, k, other)] === "yes");
          const colYes = kids.some((__, j) => j !== k && marks[cellKey(a, j, value)] === "yes");
          if (rowYes || colYes) off.add(key);
        }
      });
    });
    return off;
  }, [attrs, kids, marks]);

  const tapCell = (key: string) => {
    if (won) return;
    buzz(8);
    const now = marks[key];
    const next: DeduceMark | undefined = now === undefined ? "yes" : now === "yes" ? "no" : undefined;
    playSfx(next === "yes" ? "bip" : "carte");
    setMarks((current) => {
      const copy = { ...current };
      if (next) copy[key] = next;
      else delete copy[key];
      return copy;
    });
    if (wrong.has(key)) setWrong((set) => new Set([...set].filter((other) => other !== key)));
    if (shown === key) setShown(null);
  };

  const tapClue = (at: number) => {
    setSpoken(at);
    say(clueVoice(clues[at]));
  };

  const verify = () => {
    if (won) return;
    const verdict = checkDeduce(challenge, marks);
    if (verdict.won) {
      setWon(true);
      setWrong(new Set());
      setGlow(null);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      buzz([12, 40, 12]);
      say(challenge.bravo, { then: ["bouton.vert"] });
      return;
    }
    attempts.current++;
    buzz(40);
    if (verdict.wrong.length > 0) {
      setWrong(new Set(verdict.wrong));
      setTab(tabOf(verdict.wrong[0]));
      say("deduce.presque");
    } else {
      say("deduce.pas.fini");
    }
  };

  /** L'indice à regarder : le premier dont la grille ne dit pas encore ce qu'il dit tout droit. */
  const clueToLook = () => {
    for (let i = 0; i < clues.length; i++) {
      const clue = clues[i];
      if (clue.type !== "is" && clue.type !== "not") continue;
      const a = attrs.findIndex((entry) => entry.attr === VALUE_ATTR[clue.value]);
      const key = cellKey(a, kids.indexOf(clue.kid), clue.value);
      if (clue.type === "is" && marks[key] !== "yes") return i;
      if (clue.type === "not" && marks[key] !== "no" && !auto.has(key)) return i;
    }
    return clues.findIndex((clue) => clue.type !== "is" && clue.type !== "not") >= 0
      ? clues.findIndex((clue) => clue.type !== "is" && clue.type !== "not")
      : 0;
  };

  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) {
      say("deduce.aide.1");
      return;
    }
    if (level === 2) {
      const at = clueToLook();
      setGlow(at);
      say("deduce.aide.2", { then: [clueVoice(clues[at])] });
      return;
    }
    // Pio coche lui-même une bonne case, et retire les ✓ qui la contredisent.
    const key = nextYesCell(challenge, marks);
    if (!key) {
      say("deduce.aide.1");
      return;
    }
    const [a, k, value] = key.split(":");
    setMarks((current) => {
      const copy = { ...current };
      for (const other of Object.keys(copy)) {
        const [oa, ok, ov] = other.split(":");
        if (oa === a && (ok === k || ov === value) && copy[other] === "yes") delete copy[other];
      }
      copy[key] = "yes";
      return copy;
    });
    setWrong((set) => new Set([...set].filter((other) => other !== key)));
    setShown(key);
    setTab(tabOf(key));
    playSfx("bip");
    say("deduce.aide.3");
  };

  const cell = kids.length >= 4 ? "size-12" : "size-[52px]";
  const groupTone = ["from-amber-50", "from-sky-50", "from-rose-50"];

  return (
    <Frame
      id={challenge.id}
      kind="deduce"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong.size > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrong.size > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col items-center gap-3" data-won={won ? "yes" : "no"}>
        {/* Les indices de Pio : un dessin, et sa phrase quand on le touche. */}
        <ul aria-label="Les indices" className="flex w-full flex-wrap justify-center gap-2">
          {clues.map((clue, at) => (
            <li key={at}>
              <button
                type="button"
                data-clue={at}
                data-glow={glow === at ? "yes" : undefined}
                onClick={() => tapClue(at)}
                aria-label={`Indice ${at + 1} : ${clueText(clue)}`}
                className={`gk-focus flex min-h-[52px] items-center gap-1.5 rounded-2xl border-[3px] px-2 py-1 transition ${
                  glow === at
                    ? "animate-pulse border-amber-400 bg-amber-100 shadow-[0_0_0_4px_rgba(251,191,36,0.45)]"
                    : spoken === at
                      ? "border-sky-300 bg-white shadow-[0_3px_0_#b8862f]"
                      : "border-white bg-gradient-to-b from-white to-[#fff1cc] shadow-[0_3px_0_#b8862f]"
                }`}
              >
                <CluePicture clue={clue} />
              </button>
            </li>
          ))}
        </ul>

        {tabbed && (
          <div role="tablist" aria-label="Les sortes de choses" className="flex w-full justify-center gap-2">
            {attrs.map(({ attr, values }, a) => {
              const done = kids.every((_, k) => values.some((value) => marks[cellKey(a, k, value)] === "yes"));
              return (
                <button
                  key={attr}
                  type="button"
                  role="tab"
                  aria-selected={tab === a}
                  aria-label={ATTR_LABEL[attr]}
                  data-tab={attr}
                  onClick={() => {
                    playSfx("carte");
                    setTab(a);
                    say(`deduce.sorte.${attr}` as PioConsigneKey);
                  }}
                  className={`gk-focus relative flex min-h-[48px] min-w-[64px] items-center justify-center gap-1 rounded-2xl border-[3px] px-2 transition-transform ${
                    tab === a ? "-translate-y-1 border-sky-300 bg-white shadow-[0_5px_0_#b8862f]" : "border-white/70 bg-[#fff6e3] shadow-[0_3px_0_#b8862f]"
                  }`}
                >
                  <ValuePicture value={ATTR_ICON[attr]} size={28} named={false} />
                  {done && (
                    <span aria-hidden className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="size-3.5" strokeWidth={4} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* La grille : une colonne par enfant, assis sur leur banc de gauche à droite. */}
        <div className="max-w-full overflow-x-auto pb-1">
          <table className="border-separate border-spacing-1" aria-label="La grille du détective">
            <thead>
              <tr>
                <th aria-hidden />
                {kids.map((kid, k) => (
                  <th key={kid} scope="col" className="px-0.5 align-bottom">
                    <button
                      type="button"
                      onClick={() => say(`deduce.enfant.${kid}` as PioConsigneKey)}
                      aria-label={KID_NAME[kid]}
                      data-kid={kid}
                      className={`gk-focus mx-auto flex min-h-[44px] flex-col items-center rounded-xl px-1 ${
                        won ? "motion-safe:animate-bounce" : ""
                      }`}
                      style={won ? { animationDelay: `${k * 120}ms`, animationIterationCount: 3 } : undefined}
                    >
                      <KidFace kid={kid} size={36} />
                      <span className="font-display text-[12px] font-extrabold leading-tight text-amber-950">{KID_NAME[kid]}</span>
                    </button>
                  </th>
                ))}
              </tr>
              <tr aria-hidden>
                <td />
                <td colSpan={kids.length}>
                  {/* Le banc. */}
                  <div className="h-2 rounded-full bg-gradient-to-b from-[#c98a45] to-[#8a5321] shadow-[0_2px_0_#5c3612]" />
                </td>
              </tr>
            </thead>
            {attrs.map(({ attr, values }, a) => (
              <tbody key={attr} data-attr={attr} hidden={tabbed && tab !== a}>
                {values.map((value, v) => (
                  <tr key={value}>
                    <th scope="row" className={`rounded-xl bg-gradient-to-r ${groupTone[a % 3]} to-transparent px-1 ${v === 0 && a > 0 && !tabbed ? "pt-2" : ""}`}>
                      <button
                        type="button"
                        onClick={() => say(`deduce.valeur.${value}` as PioConsigneKey)}
                        aria-label={VALUE_NAME[value]}
                        data-value={value}
                        className="gk-focus flex min-h-[44px] w-[60px] items-center justify-center rounded-xl"
                      >
                        <ValuePicture value={value} size={30} />
                      </button>
                    </th>
                    {kids.map((kid, k) => {
                      const key = cellKey(a, k, value);
                      const mark = marks[key];
                      const isWrong = wrong.has(key);
                      const isAuto = !mark && auto.has(key);
                      const state = mark ?? (isAuto ? "auto" : "empty");
                      const solved = won && challenge.solution[a][k] === value;
                      return (
                        <td key={kid} className={v === 0 && a > 0 && !tabbed ? "pt-2" : ""}>
                          <button
                            type="button"
                            data-cell={key}
                            data-state={state}
                            data-wrong={isWrong ? "yes" : undefined}
                            disabled={won}
                            onClick={() => tapCell(key)}
                            aria-label={`${KID_NAME[kid]} et ${VALUE_NAME[value]} : ${
                              mark === "yes" ? "oui" : mark === "no" ? "non" : isAuto ? "non, d'office" : "vide"
                            }`}
                            className={`gk-focus flex ${cell} items-center justify-center rounded-xl border-[3px] transition-transform active:scale-95 ${
                              isWrong
                                ? "motion-safe:animate-[gk-shake-soft_0.45s_ease-in-out_2] border-orange-400 bg-orange-100"
                                : solved
                                  ? "motion-safe:animate-[gk-pop_0.5s_ease-out] border-emerald-400 bg-emerald-100"
                                  : shown === key
                                    ? "motion-safe:animate-pulse border-amber-400 bg-amber-100"
                                    : mark === "yes"
                                      ? "border-emerald-300 bg-emerald-50 shadow-[0_3px_0_#059669]"
                                      : mark === "no"
                                        ? "border-white bg-[#fff6e3] shadow-[0_3px_0_#b8862f]"
                                        : "border-white bg-white/80 shadow-[0_3px_0_#d9b77a]"
                            }`}
                            style={solved ? { animationDelay: `${(a * kids.length + k) * 70}ms` } : undefined}
                          >
                            {mark === "yes" && <Check className="size-8 text-emerald-600" strokeWidth={4} aria-hidden />}
                            {mark === "no" && <X className="size-7 text-orange-500" strokeWidth={4} aria-hidden />}
                            {isAuto && <X className="size-5 text-amber-900/20" strokeWidth={3} aria-hidden />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={verify} ariaLabel="Vérifier" icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Vérifier
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}
