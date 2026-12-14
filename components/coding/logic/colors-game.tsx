"use client";

/**
 * « LES COULEURS DES RÉGIONS » : LE CARTOGRAPHE ET SES POTS.
 *
 * Une carte (des champs autour du camp, les étals du marché, les régions du
 * Sénégal) ou, en CM2, le graphe des classes qui veulent la salle de code.
 * On touche un pot de peinture, puis une zone : elle se peint, avec une
 * éclaboussure. Toucher encore la zone avec le même pot l'efface. Deux
 * voisines de la même couleur : leur frontière clignote doucement en orange,
 * et Pio le dit. Aucun minuteur : on réfléchit autant qu'on veut.
 *
 * L'aide monte d'un cran : Pio redit la règle, puis fait briller la zone par
 * où commencer (celle qui a le plus de voisins, ou une zone en conflit), puis
 * peint lui-même une zone de la bonne couleur.
 *
 * Le verdict vient des fonctions pures de `lib/coding/logic/colors.ts`.
 */

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CONSIGNES, type PioConsigneKey } from "@/lib/coding/consignes";
import {
  POTS,
  checkColors,
  conflicts,
  mapBorders,
  solveColors,
  type ColorsChallenge,
  type ColorsPaint,
  type ColorsPoly,
} from "@/lib/coding/logic/colors";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

const THEME = {
  champs: { ground: "#9cc35f", blank: "#e2c98f", border: "#6b4a1f" },
  marche: { ground: "#e3bd7e", blank: "#f6ead0", border: "#7a4f22" },
  carte: { ground: "#8fd0ee", blank: "#f4e7c5", border: "#5b4024" },
  salles: { ground: "#fff7e6", blank: "#ffffff", border: "#7c5a2e" },
} as const;

const points = (poly: ColorsPoly) => poly.map(([x, y]) => `${x},${y}`).join(" ");

/** Un pot de peinture dessiné. */
function Pot({ hex, dark }: { hex: string; dark: string }) {
  return (
    <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
      <ellipse cx="24" cy="42" rx="15" ry="3.5" fill="rgba(80,40,0,0.18)" />
      <path d="M10 16 L38 16 L35 40 Q24 44 13 40Z" fill="#e9eef5" stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M11 22 L37 22 L35 40 Q24 44 13 40Z" fill={hex} />
      <ellipse cx="24" cy="16" rx="14" ry="4.5" fill={hex} stroke={dark} strokeWidth="1.5" />
      <path d="M30 15 Q34 24 31 30" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M14 24 Q15 32 16 37" stroke="#ffffff88" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function ColorsGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<ColorsChallenge>) {
  const { regions, edges } = challenge;
  const graph = challenge.theme === "salles";
  const theme = THEME[challenge.theme];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [paint, setPaint] = useState<ColorsPaint>(() => regions.map((_, i) => challenge.fixed?.[i] ?? null));
  const [pot, setPot] = useState<number | null>(null);
  const [potNudge, setPotNudge] = useState(0);
  const [glow, setGlow] = useState<number | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [splash, setSplash] = useState<{ at: number; n: number } | null>(null);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const borders = useMemo(() => (graph ? [] : mapBorders(regions)), [graph, regions]);
  const degree = useMemo(() => regions.map((_, i) => edges.filter(([a, b]) => a === i || b === i).length), [edges, regions]);
  const clash = useMemo(() => conflicts(edges, paint), [edges, paint]);
  const clashKeys = useMemo(() => new Set(clash.map(([a, b]) => `${a}-${b}`)), [clash]);
  const clashRegions = useMemo(() => new Set(clash.flat()), [clash]);
  const isFixed = (i: number) => challenge.fixed?.[i] != null;
  const limit = challenge.target ?? challenge.pots;

  const win = () => {
    setWon(true);
    setGlow(null);
    setShown(null);
    setCelebration((count) => (count ?? 0) + 1);
    playSfx("reussite");
    buzz([12, 40, 12]);
    say(challenge.bravo, { then: ["bouton.vert"] });
  };

  /** Après chaque coup de pinceau : un voisin de même couleur, trop de couleurs, ou la victoire. */
  const judge = (next: ColorsPaint, touched: number) => {
    const verdict = checkColors(challenge, next);
    const fresh = next[touched] != null && verdict.conflicts.some(([a, b]) => a === touched || b === touched);
    if (fresh) {
      attempts.current++;
      buzz(40);
      say(graph ? "colors.voisins.salles" : "colors.voisins");
      return;
    }
    if (verdict.won) {
      win();
      return;
    }
    if (verdict.tooMany) {
      attempts.current++;
      buzz(40);
      const key = `colors.moins.${limit}`;
      say((key in CONSIGNES ? key : "colors.aide.1") as PioConsigneKey);
    }
  };

  const tapRegion = (i: number) => {
    if (won) return;
    buzz(8);
    if (isFixed(i)) {
      say("colors.fixe");
      return;
    }
    if (pot === null) {
      setPotNudge((count) => count + 1);
      say(regions[i].voice ?? "colors.choisis.pot");
      return;
    }
    const color = paint[i] === pot ? null : pot;
    const next = paint.map((value, j) => (j === i ? color : value));
    setPaint(next);
    if (color !== null) setSplash({ at: i, n: (splash?.n ?? 0) + 1 });
    if (glow === i) setGlow(null);
    if (shown === i) setShown(null);
    playSfx(color === null ? "carte" : "lancer");
    judge(next, i);
  };

  const keyRegion = (event: KeyboardEvent, i: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      tapRegion(i);
    }
  };

  const choosePot = (color: number) => {
    if (won) return;
    buzz(8);
    playSfx("bip");
    setPot(color);
    say(`colors.pot.${POTS[color].id}` as PioConsigneKey);
  };

  /** La zone par où commencer : un conflit d'abord, sinon la zone vide qui a le plus de voisins. */
  const regionToLook = (current: ColorsPaint) => {
    const inClash = [...clashRegions].find((i) => !isFixed(i));
    if (inClash !== undefined) return inClash;
    let best = -1;
    current.forEach((color, i) => {
      if (color === null && (best < 0 || degree[i] > degree[best])) best = i;
    });
    return best;
  };

  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) {
      say(graph ? "colors.aide.1.salles" : "colors.aide.1");
      return;
    }
    if (level === 2) {
      const at = regionToLook(paint);
      setGlow(at >= 0 ? at : null);
      say(clashRegions.size > 0 ? "colors.aide.2.conflit" : "colors.aide.2");
      return;
    }
    // Pio peint lui-même : il efface d'abord les zones en conflit, puis pose la bonne couleur.
    const target = glow !== null && (paint[glow] === null || clashRegions.has(glow)) ? glow : regionToLook(paint);
    const clean = paint.map((color, i) => (clashRegions.has(i) && !isFixed(i) ? null : color));
    const solution = solveColors(challenge, clean);
    const at = target >= 0 ? target : clean.findIndex((color) => color === null);
    if (!solution || at < 0) {
      say("colors.aide.1");
      return;
    }
    const next = clean.map((color, i) => (i === at ? solution[at] : color));
    setPaint(next);
    setPot(solution[at]);
    setGlow(null);
    setShown(at);
    setSplash({ at, n: (splash?.n ?? 0) + 1 });
    playSfx("lancer");
    const verdict = checkColors(challenge, next);
    if (verdict.won) {
      win();
      return;
    }
    say("colors.aide.3");
  };

  const fill = (i: number) => (paint[i] === null ? `url(#blank-${uid})` : POTS[paint[i]!].hex);
  const used = new Set(paint.filter((color) => color !== null)).size;

  /** Ce qui fait d'une zone un bouton (carte ou graphe). */
  const regionProps = (i: number) => ({
    role: "button" as const,
    tabIndex: won ? -1 : 0,
    "aria-label": `${regions[i].name ?? `Zone ${i + 1}`}${paint[i] !== null ? `, ${POTS[paint[i]!].id}` : ""}`,
    "data-region": regions[i].id,
    "data-color": paint[i] === null ? "none" : POTS[paint[i]!].id,
    "data-conflict": clashRegions.has(i) ? "yes" : undefined,
    onClick: () => tapRegion(i),
    onKeyDown: (event: KeyboardEvent) => keyRegion(event, i),
    className: `cursor-pointer outline-none focus-visible:[&>*]:stroke-sky-500 ${won ? "motion-safe:animate-[gk-pop_0.6s_ease-out]" : ""}`,
    style: {
      transformBox: "fill-box" as const,
      transformOrigin: "center",
      animationDelay: won ? `${i * 80}ms` : undefined,
    },
  });

  return (
    <Frame
      id={challenge.id}
      kind="colors"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : clash.length > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : clash.length > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col items-center gap-2" data-won={won ? "yes" : "no"} data-used={used}>
        <svg
          viewBox={`0 0 ${challenge.width} ${challenge.height}`}
          className="h-auto w-full max-w-[360px] touch-manipulation select-none rounded-3xl border-[3px] border-white shadow-[0_4px_0_#b8862f]"
          style={{ background: theme.ground }}
          aria-label={graph ? "Les classes et la salle de code" : "La carte à colorier"}
        >
          <defs>
            <pattern id={`blank-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <rect width="8" height="8" fill={theme.blank} />
              {challenge.theme === "champs" && <path d="M0 4 H8" stroke="#c9ab6b" strokeWidth="1.6" />}
              {challenge.theme === "marche" && <circle cx="4" cy="4" r="0.9" fill="#d8bf8f" />}
            </pattern>
          </defs>

          {graph ? (
            <>
              {edges.map(([a, b]) => {
                const hot = clashKeys.has(`${a}-${b}`);
                const [x1, y1] = regions[a].at;
                const [x2, y2] = regions[b].at;
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    data-edge={`${a}-${b}`}
                    data-conflict={hot ? "yes" : undefined}
                    stroke={hot ? "#f97316" : theme.border}
                    strokeWidth={hot ? 6 : 3.5}
                    strokeLinecap="round"
                    className={hot ? "motion-safe:animate-pulse" : undefined}
                  />
                );
              })}
              {regions.map((region, i) => (
                <g key={region.id} {...regionProps(i)}>
                  {(glow === i || shown === i) && (
                    <circle cx={region.at[0]} cy={region.at[1]} r={31} fill="none" stroke="#fbbf24" strokeWidth={5} className="motion-safe:animate-pulse" />
                  )}
                  <circle
                    cx={region.at[0]}
                    cy={region.at[1]}
                    r={25}
                    fill={paint[i] === null ? theme.blank : POTS[paint[i]!].hex}
                    stroke={clashRegions.has(i) ? "#f97316" : theme.border}
                    strokeWidth={3}
                  />
                  <text
                    x={region.at[0]}
                    y={region.at[1] + 5}
                    textAnchor="middle"
                    className="pointer-events-none font-display"
                    fontSize={region.name && region.name.length > 3 ? 12 : 15}
                    fontWeight={900}
                    fill="#3b2208"
                    stroke="#ffffff"
                    strokeWidth={3}
                    paintOrder="stroke"
                  >
                    {region.name}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              {regions.map((region, i) => (
                <g key={region.id} {...regionProps(i)}>
                  {(region.polys ?? []).map((poly, p) => (
                    <polygon
                      key={p}
                      points={points(poly)}
                      fill={fill(i)}
                      stroke={paint[i] === null ? "none" : POTS[paint[i]!].hex}
                      strokeWidth={1}
                      style={{ transition: "fill 180ms ease-out" }}
                    />
                  ))}
                </g>
              ))}
              {challenge.decor?.map((decor) => (
                <g
                  key={decor.name}
                  role="button"
                  tabIndex={0}
                  aria-label={decor.name}
                  data-decor={decor.name}
                  onClick={() => say(decor.voice)}
                  onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && say(decor.voice)}
                  className="cursor-pointer outline-none"
                >
                  {decor.polys.map((poly, p) => (
                    <polygon key={p} points={points(poly)} fill="#b9c7cf" stroke="#b9c7cf" strokeWidth={0.8} />
                  ))}
                  <text x={decor.at[0]} y={decor.at[1] + 3} textAnchor="middle" fontSize={8} fontStyle="italic" fill="#475569" className="pointer-events-none">
                    {decor.name}
                  </text>
                </g>
              ))}
              {/* Les frontières : celles en conflit clignotent doucement. */}
              <g className="pointer-events-none">
                {borders.map((border, b) => {
                  const hot = border.b >= 0 && clashKeys.has(`${border.a}-${border.b}`);
                  return (
                    <line
                      key={b}
                      x1={border.p[0]}
                      y1={border.p[1]}
                      x2={border.q[0]}
                      y2={border.q[1]}
                      data-border={border.b >= 0 ? `${border.a}-${border.b}` : undefined}
                      data-conflict={hot ? "yes" : undefined}
                      stroke={hot ? "#f97316" : theme.border}
                      strokeWidth={hot ? 4.5 : border.b < 0 ? 3 : 2}
                      strokeLinecap="round"
                      className={hot ? "motion-safe:animate-pulse" : undefined}
                    />
                  );
                })}
              </g>
              {/* La zone à regarder (l'aide), et les zones déjà peintes au départ (une épingle). */}
              <g className="pointer-events-none">
                {regions.map((region, i) =>
                  glow === i || shown === i ? (
                    <g key={region.id} className="motion-safe:animate-pulse">
                      {(region.polys ?? []).map((poly, p) => (
                        <polygon key={p} points={points(poly)} fill="#fde68a66" stroke="none" />
                      ))}
                      <circle cx={region.at[0]} cy={region.at[1]} r={9} fill="none" stroke="#f59e0b" strokeWidth={3} />
                    </g>
                  ) : null,
                )}
                {regions.map((region, i) =>
                  isFixed(i) ? <circle key={region.id} cx={region.at[0]} cy={region.at[1] - (region.name ? 9 : 0)} r={3.5} fill="#ffffff" stroke="#3b2208" strokeWidth={1.5} /> : null,
                )}
                {regions.map((region) =>
                  region.name ? (
                    <text
                      key={region.id}
                      x={region.at[0]}
                      y={region.at[1] + 3}
                      textAnchor="middle"
                      fontSize={region.name.length > 8 ? 6.3 : 7.5}
                      fontWeight={800}
                      fill="#3b2208"
                      stroke="#ffffff"
                      strokeWidth={2.2}
                      paintOrder="stroke"
                    >
                      {region.name}
                    </text>
                  ) : null,
                )}
              </g>
            </>
          )}

          {/* L'éclaboussure du pinceau. */}
          {splash && paint[splash.at] !== null && (
            <circle
              key={splash.n}
              cx={regions[splash.at].at[0]}
              cy={regions[splash.at].at[1]}
              r={graph ? 30 : 14}
              fill="none"
              stroke={POTS[paint[splash.at]!].hex}
              strokeWidth={4}
              className="pointer-events-none motion-safe:animate-ping"
              style={{ transformBox: "fill-box", transformOrigin: "center", animationIterationCount: 1 }}
            />
          )}
        </svg>

        {challenge.target && (
          <div aria-hidden className="flex items-center gap-1.5" data-target={challenge.target}>
            {POTS.slice(0, challenge.pots).map((p, c) => (
              <span
                key={p.id}
                className={`size-4 rounded-full border-2 border-white shadow-[0_2px_0_#b8862f] ${paint.includes(c) ? "" : "opacity-25"}`}
                style={{ background: p.hex }}
              />
            ))}
          </div>
        )}
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div
            role="group"
            aria-label="Les pots de peinture"
            key={potNudge}
            className={`flex justify-center gap-3 ${potNudge > 0 && pot === null ? "motion-safe:animate-[gk-shake-soft_0.45s_ease-in-out_1]" : ""}`}
          >
            {POTS.slice(0, challenge.pots).map((p, c) => (
              <button
                key={p.id}
                type="button"
                onClick={() => choosePot(c)}
                aria-label={`Pot ${p.id}`}
                aria-pressed={pot === c}
                data-pot={p.id}
                className={`gk-focus flex size-16 items-center justify-center rounded-2xl border-[3px] transition-transform ${
                  pot === c
                    ? "-translate-y-1.5 border-white bg-white shadow-[0_6px_0_#b8862f,0_0_0_4px_rgba(56,189,248,0.6)]"
                    : "border-white/70 bg-[#fff6e3] shadow-[0_3px_0_#b8862f]"
                }`}
              >
                <Pot hex={p.hex} dark={p.dark} />
              </button>
            ))}
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}
