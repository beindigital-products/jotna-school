"use client";

/**
 * « PRÉPARE L'ATTAYA » : des tâches reliées par des flèches « doit venir
 * avant » (tri topologique, Bebras « Party Guests »).
 *
 * En haut, les flèches (deux images et une flèche entre elles). Au milieu,
 * les tâches à poser. En bas, la frise : toucher une tâche, puis une case.
 * Toutes les frises qui respectent les flèches gagnent.
 *
 * Au CM (`duo`), deux aides travaillent en même temps : deux couloirs, une
 * colonne par tour, et un drapeau au tour le plus court possible.
 *
 * En CI, chaque tâche est une chose du catalogue : son image ET son nom écrit.
 */

import { ArrowRight, Check, Flag } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  bestSchedule,
  brokenEdges,
  countOrders,
  judgeSchedule,
  occupancy,
  topoOrder,
  type PlanChallenge,
  type PlanEdge,
  type PlanPlacement,
  type PlanTask,
} from "@/lib/coding/logic/plan";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, PictureName, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

/** L'image d'une tâche : le catalogue, ou un émoji (hors CI). */
function TaskPicture({ task, className = "" }: { task: PlanTask; className?: string }) {
  if (task.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/objets/${task.image}.webp`} alt="" draggable={false} className={`aspect-square rounded-lg bg-white object-contain ${className}`} />;
  }
  return (
    <span aria-hidden className={`flex aspect-square items-center justify-center rounded-lg bg-white leading-none ${className}`}>
      <span className="text-[min(2rem,8vw)]">{task.emoji}</span>
    </span>
  );
}

const edgeKey = ([a, b]: PlanEdge) => `${a}>${b}`;
const turnsOf = (task: PlanTask) => task.turns ?? 1;

export function PlanGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<PlanChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const byId = useMemo(() => new Map(challenge.tasks.map((task) => [task.id, task])), [challenge.tasks]);
  const duo = challenge.mode === "duo";
  const columns = challenge.columns ?? challenge.tasks.length;
  const n = challenge.tasks.length;

  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const [broken, setBroken] = useState<readonly string[]>([]);
  const [slow, setSlow] = useState(false);
  const [glowEdge, setGlowEdge] = useState<string | null>(null);
  const attempts = useRef(0);

  const [selected, setSelected] = useState<string | null>(null);
  /** Mode `order` : la tâche de chaque case. */
  const [slots, setSlots] = useState<(string | null)[]>(() => new Array(n).fill(null));
  /** Mode `duo` : où commence chaque tâche. */
  const [placement, setPlacement] = useState<PlanPlacement>({});

  const placedIds = duo ? Object.keys(placement) : slots.filter((id): id is string => id !== null);
  const pool = challenge.tasks.filter((task) => !placedIds.includes(task.id));
  const full = pool.length === 0;
  const cells = useMemo(() => (duo ? occupancy(challenge, placement, columns) : []), [challenge, placement, columns, duo]);

  const reset = () => {
    setBroken([]);
    setSlow(false);
  };

  const win = (key: PioConsigneKey) => {
    setWon(true);
    setSelected(null);
    setBroken([]);
    setSlow(false);
    setGlowEdge(null);
    playSfx("reussite");
    buzz([12, 40, 12]);
    setCelebration((count) => (count ?? 0) + 1);
    say(key, { then: ["bouton.vert"] });
  };

  const miss = (key: PioConsigneKey) => {
    attempts.current++;
    buzz(40);
    say(key);
  };

  const pickTask = (task: PlanTask) => {
    if (won) return;
    buzz(8);
    playSfx("bip");
    setSelected(selected === task.id ? null : task.id);
    say(task.voice);
  };

  // ---- la frise d'un seul aide --------------------------------------------------

  const tapSlot = (slot: number) => {
    if (won) return;
    reset();
    const there = slots[slot];
    if (!selected) {
      if (there) {
        // Une tâche posée retourne avec les autres.
        buzz(8);
        setSlots(slots.map((id, k) => (k === slot ? null : id)));
      } else say("plan.choose");
      return;
    }
    buzz(8);
    playSfx("carte");
    const next = slots.map((id, k) => (k === slot ? selected : id === selected ? null : id));
    setSlots(next);
    setSelected(null);
    if (!next.includes(null)) say("plan.ready");
  };

  // ---- la frise à deux aides ----------------------------------------------------

  const tapCell = (lane: number, column: number) => {
    if (won) return;
    reset();
    const there = cells[lane][column];
    if (!selected) {
      if (there) {
        buzz(8);
        setPlacement(Object.fromEntries(Object.entries(placement).filter(([id]) => id !== there)));
      } else say("plan.choose");
      return;
    }
    const task = byId.get(selected)!;
    if (column + turnsOf(task) > columns) {
      say("plan.two.turns");
      return;
    }
    buzz(8);
    playSfx("carte");
    // Les tâches sous la nouvelle retournent avec les autres.
    const under = new Set<string>();
    for (let k = 0; k < turnsOf(task); k++) {
      const id = cells[lane][column + k];
      if (id && id !== selected) under.add(id);
    }
    const next: Record<string, { lane: number; start: number }> = {};
    for (const [id, at] of Object.entries(placement)) if (!under.has(id) && id !== selected) next[id] = at;
    next[selected] = { lane, start: column };
    setPlacement(next);
    setSelected(null);
    if (Object.keys(next).length === n) say("plan.ready");
  };

  // ---- vérifier -----------------------------------------------------------------

  const check = () => {
    if (won || !full) return;
    if (!duo) {
      const order = slots as string[];
      const bad = brokenEdges(order, challenge.edges);
      if (bad.length === 0) {
        win(countOrders(challenge.tasks, challenge.edges) > 1 ? "plan.right.many" : "plan.right");
        return;
      }
      setBroken(bad.map(edgeKey));
      miss("plan.miss");
      return;
    }
    const verdict = judgeSchedule(challenge, placement);
    if (verdict.broken.length > 0) {
      setBroken(verdict.broken.map(edgeKey));
      miss("plan.duo.miss");
      return;
    }
    if (verdict.makespan > (challenge.best ?? Infinity)) {
      setSlow(true);
      miss("plan.duo.slow");
      return;
    }
    win("plan.duo.right");
  };

  // ---- l'aide -------------------------------------------------------------------

  const hint = () => {
    if (won) return;
    const level = Math.min(hints + 1, 3);
    setHints((count) => count + 1);
    if (level === 1) {
      say(duo ? "plan.help.duo" : "plan.help");
      return;
    }
    if (level === 2) {
      const order = duo ? [] : slots.filter((id): id is string => id !== null);
      const bad = duo ? judgeSchedule(challenge, placement).broken : brokenEdges(order, challenge.edges);
      const lit = bad[0] ?? challenge.edges.find(([a]) => !placedIds.includes(a)) ?? challenge.edges[0];
      if (lit) setGlowEdge(edgeKey(lit));
      say("plan.help.look");
      return;
    }
    reset();
    if (!duo) {
      const first = topoOrder(challenge.tasks, challenge.edges)?.[0];
      if (first) setSlots(slots.map((id, k) => (k === 0 ? first : id === first ? null : id)));
    } else {
      const best = bestSchedule(challenge.tasks, challenge.edges).placement;
      setPlacement(Object.fromEntries(Object.entries(best).filter(([, at]) => at.start === 0)));
    }
    setSelected(null);
    say("plan.help.first");
  };

  // ---- le dessin ------------------------------------------------------------------

  const tile = (task: PlanTask, size: "pool" | "slot") => (
    <span className="flex w-full min-w-0 flex-col items-center">
      <TaskPicture task={task} className={size === "pool" ? "w-full max-w-[64px]" : "w-full max-w-[52px]"} />
      <PictureName text={task.name} />
      {duo && turnsOf(task) > 1 && size === "pool" && (
        <span className="mt-0.5 flex gap-0.5" aria-hidden>
          {Array.from({ length: turnsOf(task) }, (_, k) => (
            <span key={k} className="size-2 rounded-full bg-violet-500" />
          ))}
        </span>
      )}
    </span>
  );

  return (
    <Frame
      id={challenge.id}
      kind="plan"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : broken.length || slow ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : broken.length || slow ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2.5" data-mode={challenge.mode}>
        {/* Les flèches « doit venir avant ». */}
        <ul aria-label="Les flèches" className="flex flex-wrap justify-center gap-1.5">
          {challenge.edges.map((edge) => {
            const key = edgeKey(edge);
            const bad = broken.includes(key);
            const lit = glowEdge === key;
            const [a, b] = [byId.get(edge[0])!, byId.get(edge[1])!];
            return (
              <li
                key={key}
                data-edge={key}
                data-state={bad ? "broken" : lit ? "glow" : undefined}
                className={`flex items-center gap-1 rounded-2xl border-[3px] p-1 ${
                  bad
                    ? "animate-[gk-shake-soft_0.45s_ease-in-out_2] border-orange-400 bg-orange-50"
                    : lit
                      ? "border-sky-400 bg-sky-50 shadow-[0_0_0_4px_rgba(56,189,248,0.3)]"
                      : "border-white bg-white/80"
                }`}
              >
                <TaskPicture task={a} className="w-9" />
                <ArrowRight className={`size-5 ${bad ? "text-orange-500" : "text-amber-900"}`} strokeWidth={3} aria-hidden />
                <TaskPicture task={b} className="w-9" />
              </li>
            );
          })}
        </ul>

        {/* Les tâches à poser. */}
        <div
          role="group"
          aria-label="Les tâches"
          className="grid min-h-[72px] gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/35 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
          style={{ gridTemplateColumns: `repeat(${Math.min(n, 4)}, minmax(0, 1fr))` }}
        >
          {pool.map((task) => (
            <button
              key={task.id}
              type="button"
              disabled={won}
              onClick={() => pickTask(task)}
              aria-label={task.name}
              aria-pressed={selected === task.id}
              data-task={task.id}
              data-state={selected === task.id ? "selected" : "rest"}
              className={`gk-focus flex min-h-[64px] flex-col items-center rounded-2xl border-[3px] bg-gradient-to-b from-white to-[#fff1cc] p-1 shadow-[0_3px_0_#b8862f] transition ${
                selected === task.id ? "-translate-y-1 border-sky-400 shadow-[0_6px_0_#0284c7]" : "border-white"
              }`}
            >
              {tile(task, "pool")}
            </button>
          ))}
        </div>

        {/* La frise d'un seul aide. */}
        {!duo && (
          <div role="group" aria-label="La frise" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {slots.map((id, slot) => {
              const task = id ? byId.get(id) : undefined;
              const bad = id !== null && broken.some((key) => key.split(">").includes(id));
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={won}
                  onClick={() => tapSlot(slot)}
                  aria-label={`Case ${slot + 1}`}
                  data-slot={slot}
                  data-item={id ?? undefined}
                  className={`gk-focus relative flex min-h-[76px] min-w-0 flex-col items-center justify-center rounded-2xl border-[3px] p-1 ${
                    won ? "border-green-500 bg-green-50" : bad ? "border-orange-400 bg-orange-50" : task ? "border-white bg-white/90" : selected ? "border-dashed border-sky-400 bg-sky-50/80" : "border-dashed border-amber-400 bg-white/50"
                  }`}
                >
                  <span className="absolute left-1 top-0.5 font-display text-[11px] font-extrabold text-amber-900/50" aria-hidden>
                    {slot + 1}
                  </span>
                  {task && tile(task, "slot")}
                </button>
              );
            })}
          </div>
        )}

        {/* La frise à deux aides. */}
        {duo && (
          <div role="group" aria-label="La frise des deux aides" className="flex flex-col gap-1">
            {[0, 1].map((lane) => (
              <div key={lane} className="flex items-stretch gap-1">
                <span className="flex w-7 shrink-0 items-center justify-center rounded-xl bg-white/80 text-xl" aria-hidden>
                  {lane === 0 ? "🧒🏾" : "🤖"}
                </span>
                <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                  {Array.from({ length: columns }, (_, column) => {
                    const id = cells[lane][column];
                    const task = id ? byId.get(id) : undefined;
                    const head = task !== undefined && placement[task.id]?.start === column;
                    const late = slow && column >= (challenge.best ?? columns);
                    const bad = id !== null && broken.some((key) => key.split(">").includes(id));
                    return (
                      <button
                        key={column}
                        type="button"
                        disabled={won}
                        onClick={() => tapCell(lane, column)}
                        aria-label={`Aide ${lane + 1}, tour ${column + 1}`}
                        data-cell={`${lane}:${column}`}
                        data-item={id ?? undefined}
                        className={`gk-focus relative flex min-h-[64px] min-w-0 items-center justify-center rounded-xl border-[3px] p-0.5 ${
                          won
                            ? "border-green-500 bg-green-50"
                            : bad
                              ? "border-orange-400 bg-orange-50"
                              : late && id
                                ? "border-orange-300 bg-orange-50"
                                : task
                                  ? head
                                    ? "border-white bg-white/90"
                                    : "border-violet-300 bg-violet-50"
                                  : column >= (challenge.best ?? columns)
                                    ? "border-dashed border-amber-900/20 bg-amber-900/10"
                                    : "border-dashed border-amber-400 bg-white/50"
                        }`}
                      >
                        {task && head && tile(task, "slot")}
                        {task && !head && <span className="h-2 w-3/4 rounded-full bg-violet-400" aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {/* Le drapeau : finir à ce tour ou avant. */}
            <div className="flex gap-1" aria-hidden>
              <span className="w-7 shrink-0" />
              <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {Array.from({ length: columns }, (_, column) => (
                  <span key={column} className="flex justify-center font-display text-xs font-extrabold text-amber-900/60">
                    {column + 1 === challenge.best ? <Flag className="size-5 fill-red-500 text-red-700" strokeWidth={2.5} /> : column + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {!won && full && (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={check} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Vérifier
          </ActionButton3D>
        </CodeDock>
      )}
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}
