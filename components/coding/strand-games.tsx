"use client";

/**
 * LES JEUX DES NOUVEAUX FILS (programme CI–CM2, étape 2).
 *
 * - `ClassifyGame` : ranger une chose à la fois dans le bon panier
 *   (machine ou pas, entrées et sorties, les capteurs du téléphone, et les
 *   machines qui apprennent de leurs exemples) ;
 * - `CipherGame` : déchiffrer un message secret (code de César, CM2) ;
 * - `TallyGame` : compter et faire un graphique (toucher chaque chose, elle
 *   monte dans sa colonne ; ou monter des barres d'après des votes), puis
 *   lire le graphique.
 *
 * Même coque et mêmes règles que les autres défis sans grille
 * (`mini-games.tsx`) : tout est dit, aucune phrase ne dit « faux », l'aide
 * monte d'un cran. En CI, chaque chose montre son image ET son nom écrit.
 */

import { Check, Minus, Plus } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { ActionButton3D, Tile3D } from "@/components/student/game-kit";
import { consigneText } from "@/lib/coding/consignes";
import type { CipherChallenge, ClassifyChallenge, TallyChallenge, Thing } from "@/lib/coding/curriculum";
import { caesar, classifyQueue, tallyCounts, wrongBars } from "@/lib/coding/games";
import { buzz, playSfx } from "./audio";
import { CodeDock } from "./stage";
import { ContinueButton, Frame, useLine, type GameProps } from "./mini-games";

/** L'image d'une chose (le catalogue), ou son émoji. */
function ThingPicture({
  thing,
  className = "",
  emojiClass = "text-[min(3.2rem,11vw)]",
}: {
  thing: Thing;
  className?: string;
  /** La taille de l'émoji, à régler sur la case qui le porte. */
  emojiClass?: string;
}) {
  if (thing.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={thing.image} alt="" draggable={false} className={`aspect-square rounded-xl bg-white object-contain ${className}`} />;
  }
  return (
    <span aria-hidden className={`flex aspect-square items-center justify-center leading-none ${className}`}>
      <span className={emojiClass}>{thing.emoji}</span>
    </span>
  );
}

/** Le nom écrit sous l'image : l'adulte le lit, l'enfant l'entend. */
function ThingName({ thing, className = "" }: { thing: Thing; className?: string }) {
  return <span className={`block text-center font-display font-extrabold leading-tight ${className}`}>{thing.name}</span>;
}

// ---------------------------------------------------------------------------
// Ranger dans des paniers
// ---------------------------------------------------------------------------

export function ClassifyGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<ClassifyChallenge>) {
  const queue = useMemo(() => classifyQueue(challenge.items, challenge.examples), [challenge]);
  const { line, say, status, replay } = useLine(challenge.consigne, queue[0] ? [queue[0].voice] : []);
  const [placed, setPlaced] = useState<readonly string[]>(challenge.examples ?? []);
  const [rank, setRank] = useState(0);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const current = queue[rank] ?? null;
  const won = current === null;

  const press = (bin: Thing) => {
    if (!current) return;
    buzz(8);
    if (current.bin !== bin.id) {
      attempts.current++;
      buzz(40);
      setWrongBin(bin.id);
      say("retour.panier.non", { first: bin.voice, then: ["retour.panier.non"] });
      return;
    }
    playSfx("carte");
    setWrongBin(null);
    setPlaced((list) => [...list, current.id]);
    const next = queue[rank + 1];
    setRank(rank + 1);
    if (next) {
      say(next.voice);
      return;
    }
    playSfx("reussite");
    setCelebration((count) => (count ?? 0) + 1);
    say(challenge.bravo, { then: ["bouton.vert"] });
  };

  const hint = () => {
    if (!current) return;
    setHints((count) => count + 1);
    say(challenge.help, { then: [current.voice] });
  };
  // Après deux aides, le bon panier se soulève.
  const showBin = hints >= 2 && current ? current.bin : null;
  const columns = challenge.bins.length;

  return (
    <Frame
      id={challenge.id}
      kind="classify"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrongBin ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrongBin ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col items-center gap-3">
        {current && (
          <button
            type="button"
            key={current.id}
            data-current={current.id}
            onClick={() => say(current.voice)}
            aria-label={consigneText(current.voice)}
            className="gk-focus flex w-[min(42vw,170px)] animate-[gk-pop_0.35s_ease-out] flex-col items-center gap-1 rounded-3xl border-[3px] border-white bg-gradient-to-b from-white to-[#fff1cc] p-2 shadow-[0_5px_0_#b8862f]"
          >
            <ThingPicture thing={current} className="w-full" />
            <ThingName thing={current} className="text-lg text-amber-950" />
          </button>
        )}
        <div
          role="group"
          aria-label="Les paniers"
          className="grid w-full gap-2.5"
          style={{ gridTemplateColumns: `repeat(${columns > 3 ? 2 : columns}, minmax(0, 1fr))` }}
        >
          {challenge.bins.map((bin, rankBin) => {
            const inside = challenge.items.filter((item) => item.bin === bin.id && placed.includes(item.id));
            return (
              <Tile3D
                key={bin.id}
                tone={rankBin}
                align="center"
                size="md"
                state={wrongBin === bin.id ? "fausse" : showBin === bin.id ? "choisie" : "repos"}
                disabled={won}
                onPress={() => press(bin)}
                aria-label={consigneText(bin.voice)}
                data-bin={bin.id}
                className="[&_.gk-face-light]:!p-1.5"
              >
                <span className="flex flex-col items-center gap-1">
                  <span className="flex items-center gap-1.5">
                    <ThingPicture thing={bin} className="w-10 shrink-0" emojiClass="text-3xl" />
                    <ThingName thing={bin} className="text-[15px]" />
                  </span>
                  <span className="flex min-h-9 flex-wrap justify-center gap-1" data-inside={inside.map((item) => item.id).join(" ")}>
                    {inside.map((item) => (
                      <span
                        key={item.id}
                        title={item.name}
                        className={`size-9 overflow-hidden rounded-lg border-2 ${
                          challenge.examples?.includes(item.id) ? "border-dashed border-sky-500" : "border-white"
                        } bg-white`}
                      >
                        <ThingPicture thing={item} className="size-full !rounded-none" emojiClass="text-xl" />
                      </span>
                    ))}
                  </span>
                </span>
              </Tile3D>
            );
          })}
        </div>
      </div>
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Compter et faire un graphique
// ---------------------------------------------------------------------------

type TallyPhase = "count" | "ask" | "won";

export function TallyGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<TallyChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const counts = useMemo(() => tallyCounts(challenge.categories, challenge.items), [challenge]);
  const top = Math.max(...Object.values(counts), 1);
  const scale = challenge.mode === "bars" ? Math.max(top + 2, 6) : top;
  const [taken, setTaken] = useState<readonly number[]>([]);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<TallyPhase>("count");
  const [shaking, setShaking] = useState<readonly string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const byId = (id: string) => challenge.categories.find((category) => category.id === id);

  // Ce que montre chaque colonne : les choses touchées, ou la hauteur réglée.
  const shown = (id: string) =>
    challenge.mode === "collect" ? taken.filter((rank) => challenge.items[rank] === id).length : (heights[id] ?? 0);

  const ask = () => {
    setPhase("ask");
    say(challenge.question.consigne);
  };

  const take = (rank: number) => {
    if (phase !== "count" || taken.includes(rank)) return;
    const category = byId(challenge.items[rank]);
    if (!category) return;
    buzz(8);
    playSfx("carte");
    const next = [...taken, rank];
    setTaken(next);
    if (next.length === challenge.items.length) ask();
    else say(category.voice);
  };

  const adjust = (id: string, delta: number) => {
    if (phase !== "count") return;
    buzz(6);
    playSfx("bip");
    setShaking([]);
    setHeights((current) => ({ ...current, [id]: Math.max(0, Math.min(scale, (current[id] ?? 0) + delta)) }));
  };

  const check = () => {
    const wrong = wrongBars(heights, counts);
    if (wrong.length === 0) {
      playSfx("ramasse");
      ask();
      return;
    }
    attempts.current++;
    buzz(40);
    setShaking(wrong);
    say("retour.barres.non");
  };

  const answer = (id: string) => {
    if (phase !== "ask") return;
    const category = byId(id);
    if (!category) return;
    setPicked(id);
    if (id === challenge.question.answer) {
      setPhase("won");
      playSfx("reussite");
      setCelebration((count) => (count ?? 0) + 1);
      say(challenge.question.right, { first: category.voice, then: [challenge.question.right, "bouton.vert"] });
      return;
    }
    attempts.current++;
    buzz(40);
    say(challenge.question.wrong, { first: category.voice, then: [challenge.question.wrong] });
  };

  const hint = () => {
    if (phase === "won") return;
    setHints((count) => count + 1);
    say(phase === "ask" ? challenge.question.consigne : challenge.help);
  };

  const won = phase === "won";
  return (
    <Frame
      id={challenge.id}
      kind="tally"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : picked || shaking.length ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : shaking.length ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-3" data-phase={phase}>
        {/* Les données : la scène à ranger, ou la liste des votes. */}
        <ul
          aria-label={challenge.mode === "collect" ? "Les choses à ranger" : "Les votes"}
          className="flex flex-wrap justify-center gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/35 p-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
        >
          {challenge.items.map((id, rank) => {
            const category = byId(id);
            if (!category) return null;
            const gone = challenge.mode === "collect" && taken.includes(rank);
            return (
              <li key={rank}>
                <button
                  type="button"
                  data-item={rank}
                  disabled={challenge.mode !== "collect" || gone || phase !== "count"}
                  onClick={() => (challenge.mode === "collect" ? take(rank) : say(category.voice))}
                  aria-label={consigneText(category.voice)}
                  className={`gk-focus block overflow-hidden rounded-xl border-2 border-white bg-white shadow-[0_3px_0_#b8862f] transition-opacity ${
                    challenge.mode === "bars" ? "size-10" : "size-12 sm:size-14"
                  } ${
                    gone ? "pointer-events-none opacity-20" : ""
                  }`}
                >
                  <ThingPicture thing={category} className="size-full !rounded-none" emojiClass="text-2xl" />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Le graphique : une colonne par chose. */}
        <div
          role="group"
          aria-label="Le graphique"
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${challenge.categories.length}, minmax(0, 1fr))` }}
        >
          {challenge.categories.map((category) => {
            const n = shown(category.id);
            const isPicked = picked === category.id;
            const right = isPicked && category.id === challenge.question.answer;
            return (
              <div key={category.id} className="flex min-w-0 flex-col items-center gap-1" data-column={category.id} data-count={n}>
                <button
                  type="button"
                  onClick={() => answer(category.id)}
                  disabled={phase !== "ask"}
                  aria-label={consigneText(category.voice)}
                  className={`gk-focus relative flex h-[clamp(100px,22svh,180px)] w-full flex-col-reverse items-center gap-0.5 rounded-2xl border-[3px] p-1 transition ${
                    right
                      ? "border-green-500 bg-green-50"
                      : isPicked
                        ? "border-orange-400 bg-orange-50"
                        : phase === "ask"
                          ? "border-sky-400 bg-white/90 shadow-[0_0_0_4px_rgba(56,189,248,0.25)]"
                          : "border-white/80 bg-white/70"
                  } ${shaking.includes(category.id) ? "animate-[gk-shake-soft_0.45s_ease-in-out_2]" : ""}`}
                >
                  {challenge.mode === "collect" ? (
                    Array.from({ length: n }, (_, k) => (
                      <span key={k} className="aspect-square w-[min(100%,2.6rem)] shrink overflow-hidden rounded-md">
                        <ThingPicture thing={category} className="size-full !rounded-md" emojiClass="text-xl" />
                      </span>
                    ))
                  ) : (
                    <>
                      {Array.from({ length: scale }, (_, k) => (
                        <span
                          key={k}
                          aria-hidden
                          className="pointer-events-none absolute inset-x-1 border-t border-dashed border-amber-900/15"
                          style={{ bottom: `calc(0.25rem + ${((k + 1) / scale) * 100}% - ${((k + 1) / scale) * 0.5}rem)` }}
                        />
                      ))}
                      <span
                        className="w-3/4 rounded-t-lg bg-gradient-to-t from-sky-600 to-sky-400 transition-[height] duration-200"
                        style={{ height: `${(n / scale) * 100}%` }}
                      />
                    </>
                  )}
                </button>
                <span className="flex w-full min-w-0 flex-col items-center">
                  <ThingPicture thing={category} className="w-8" emojiClass="text-2xl" />
                  <ThingName thing={category} className="w-full truncate text-xs text-amber-950" />
                </span>
                <span className="font-display text-lg font-extrabold leading-none text-amber-950" aria-label={`${n}`}>
                  {n}
                </span>
                {challenge.mode === "bars" && phase === "count" && (
                  <span className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => adjust(category.id, -1)}
                      aria-label={`Moins de ${category.name}`}
                      className="gk-focus flex size-8 items-center justify-center rounded-full border-2 border-white bg-orange-400 text-white shadow-[0_3px_0_#c2410c]"
                    >
                      <Minus className="size-4" strokeWidth={3} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(category.id, 1)}
                      aria-label={`Plus de ${category.name}`}
                      className="gk-focus flex size-8 items-center justify-center rounded-full border-2 border-white bg-green-500 text-white shadow-[0_3px_0_#15803d]"
                    >
                      <Plus className="size-4" strokeWidth={3} aria-hidden />
                    </button>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {challenge.mode === "bars" && phase === "count" && (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={check} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            J&apos;ai fini
          </ActionButton3D>
        </CodeDock>
      )}
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Le message secret (code de César)
// ---------------------------------------------------------------------------

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function CipherGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<CipherChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const secret = useMemo(() => caesar(challenge.plain, challenge.shift), [challenge]);
  const [found, setFound] = useState("");
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const won = found.length === challenge.plain.length;
  const want = challenge.plain[found.length] ?? "";

  const press = (letter: string) => {
    if (won) return;
    buzz(8);
    if (letter !== want) {
      attempts.current++;
      buzz(40);
      setWrongKey(letter);
      say("retour.cesar.non");
      return;
    }
    playSfx("carte");
    setWrongKey(null);
    const next = found + letter;
    setFound(next);
    if (next.length === challenge.plain.length) {
      playSfx("reussite");
      setCelebration((count) => (count ?? 0) + 1);
      say(challenge.bravo, { then: ["bouton.vert"] });
    }
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    say("aide.cesar");
  };
  // Après deux aides, la lettre chiffrée et sa lettre en clair s'allument sur la roue.
  const lit = hints >= 2 && !won ? secret[found.length] : null;

  return (
    <Frame
      id={challenge.id}
      kind="cipher"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrongKey ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrongKey ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-3">
        {/* La roue, dépliée : l'alphabet du message secret, et sous chaque lettre, la vraie. */}
        <div aria-label={`Chaque lettre a avancé de ${challenge.shift}`} className="rounded-2xl bg-[#5b3516]/35 p-1.5">
          <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-0.5 font-mono text-[13px] font-bold">
            {[...ALPHABET].map((plain) => {
              const code = caesar(plain, challenge.shift);
              const on = lit === code;
              return (
                <span key={plain} className={`flex flex-col items-center rounded ${on ? "bg-amber-300" : "bg-white/85"}`}>
                  <span className="text-rose-700">{code}</span>
                  <span className="text-[10px] text-amber-900/60">↓</span>
                  <span className="text-sky-800">{plain}</span>
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5" data-secret={secret} data-found={found}>
          <span className="flex gap-1.5">
            {[...secret].map((letter, rank) => (
              <span key={rank} className="flex size-10 items-center justify-center rounded-xl bg-rose-100 font-mono text-xl font-extrabold text-rose-700">
                {letter}
              </span>
            ))}
          </span>
          <span className="flex gap-1.5">
            {[...challenge.plain].map((_, rank) => (
              <span
                key={rank}
                className={`flex size-10 items-center justify-center rounded-xl border-2 font-mono text-xl font-extrabold ${
                  rank < found.length ? "border-green-500 bg-green-50 text-green-800" : rank === found.length ? "border-sky-400 bg-white" : "border-dashed border-amber-300 bg-white/60"
                }`}
              >
                {found[rank] ?? ""}
              </span>
            ))}
          </span>
        </div>
        {!won && (
          <div role="group" aria-label="Le clavier" className="grid grid-cols-7 gap-1.5">
            {[...ALPHABET].map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => press(letter)}
                data-key={letter}
                className={`gk-focus h-10 rounded-xl border-2 border-white font-mono text-lg font-extrabold shadow-[0_3px_0_#b8862f] ${
                  wrongKey === letter ? "bg-orange-200 text-orange-900" : "bg-gradient-to-b from-white to-[#fff1cc] text-amber-950"
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        )}
      </div>
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}
