"use node";

/**
 * LA VOIX DU MODULE « ANGLAIS » — faire entendre, et écouter l'enfant.
 *
 *   - `speak` rend l'URL d'un son du programme (un mot, une réplique, une
 *     lettre, une consigne du catalogue `coach.ts`). On ne synthétise QUE ce
 *     que le programme contient : une référence, jamais un texte libre. Le son
 *     est mis en cache (la table de cache audio partagée avec l'arabe et le
 *     lecteur de consignes), donc payé une fois pour tous les enfants ;
 *   - `verify` reçoit quelques secondes de micro, les fait transcrire en
 *     anglais, juge (`matching.ts`) et écrit la tentative.
 *
 * LA VOIX DE L'ENFANT N'EST GARDÉE NULLE PART : les octets arrivent en
 * argument, partent en transcription, disparaissent avec l'action. La
 * transcription est rendue à l'écran (l'enfant voit ce qui a été entendu) et
 * n'est écrite ni en base ni dans un journal. Même règle que le module arabe.
 *
 * SANS CLÉ, RIEN NE CASSE : les deux actions rendent « indisponible », et
 * l'écran laisse l'enfant continuer sans son ni micro.
 */

import { v } from "convex/values";
import { action } from "../_generated/server";
import { internal } from "../_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "../_generated/dataModel";
import { API_BASE, clipCacheKey, friendVoiceFor, synthesize, voiceConfig, voiceFor, type VoiceConfig } from "../voice/elevenlabs";
import { LETTER_NAMES } from "../voice/tiles";
import { getLesson, lessonItem } from "./curriculum";
import { getWord } from "./words";
import { coachText, isCoachKey } from "./coach";
import { pioSaysOrder } from "./pioSays";
import { chantLine } from "./chants";
import { friendStageOf } from "./speakers";
import { storyLine } from "./stories";
import { getTalk, hearTalk, talkKeyterms, talkLine, talkTurn } from "./talks";
import { combineHearings, sttKeyterms } from "./keyterms";
import { judgeSpeech, judgeSpelling, type LetterMark, type TipKey, type Verdict, type WordMark } from "./matching";

const MAX_AUDIO_BYTES = 2_000_000;
/** La transcription en anglais : ISO-639-3, comme `ara` pour l'arabe. */
const STT_LANGUAGE = "eng";

const ALLOWED_MIME: Readonly<Record<string, string>> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};

const refValidator = v.union(
  v.object({ kind: v.literal("item"), lessonKey: v.string(), itemKey: v.string() }),
  v.object({ kind: v.literal("line"), lessonKey: v.string(), index: v.number() }),
  v.object({ kind: v.literal("word"), wordKey: v.string() }),
  v.object({ kind: v.literal("letter"), letter: v.string() }),
  v.object({ kind: v.literal("coach"), key: v.string(), lang: v.union(v.literal("fr"), v.literal("en")) }),
  v.object({ kind: v.literal("pioSays"), lessonKey: v.string(), wordKey: v.string(), trap: v.boolean() }),
  v.object({ kind: v.literal("chant"), chantKey: v.string(), line: v.number() }),
  v.object({ kind: v.literal("story"), storyKey: v.string(), index: v.number() }),
  v.object({
    kind: v.literal("talk"),
    talkKey: v.string(),
    turn: v.number(),
    part: v.union(v.literal("ask"), v.literal("model"), v.literal("reply")),
    value: v.optional(v.string()),
  }),
);

type Ref =
  | { kind: "item"; lessonKey: string; itemKey: string }
  | { kind: "line"; lessonKey: string; index: number }
  | { kind: "word"; wordKey: string }
  | { kind: "letter"; letter: string }
  | { kind: "coach"; key: string; lang: "fr" | "en" }
  | { kind: "pioSays"; lessonKey: string; wordKey: string; trap: boolean }
  | { kind: "chant"; chantKey: string; line: number }
  | { kind: "story"; storyKey: string; index: number }
  | { kind: "talk"; talkKey: string; turn: number; part: "ask" | "model" | "reply"; value?: string };

/** Le nom anglais d'une lettre, tel que la voix le dit bien (réglé pour la matière). */
function letterSpeech(letter: string): string | null {
  const upper = letter.toUpperCase();
  return LETTER_NAMES[upper] ?? null;
}

/** Ce qu'une référence fait dire, et dans quelle langue. `null` : inconnue. */
function resolve(ref: Ref): { text: string; lang: "fr" | "en" } | null {
  switch (ref.kind) {
    case "item": {
      const item = lessonItem(ref.lessonKey, ref.itemKey);
      if (!item) return null;
      if (item.kind === "letter") {
        const name = letterSpeech(item.en);
        return name ? { text: name, lang: "en" } : null;
      }
      if (item.kind === "spell") {
        // Le modèle d'épellation : « el, ei, em, eye, en ».
        const names = item.expected.toUpperCase().split("").map(letterSpeech);
        return names.every(Boolean) ? { text: names.join(", "), lang: "en" } : null;
      }
      return { text: item.en, lang: "en" };
    }
    case "line": {
      const line = getLesson(ref.lessonKey)?.scene[ref.index];
      return line ? { text: line[1], lang: "en" } : null;
    }
    case "word": {
      const word = getWord(ref.wordKey);
      if (!word) return null;
      if (word.kind === "letter") {
        const name = letterSpeech(word.en);
        return name ? { text: name, lang: "en" } : null;
      }
      return { text: word.en, lang: "en" };
    }
    case "letter": {
      const name = letterSpeech(ref.letter);
      return name ? { text: name, lang: "en" } : null;
    }
    case "coach":
      return isCoachKey(ref.key) ? coachText(ref.key, ref.lang) : null;
    case "pioSays":
      return pioSaysText(ref);
    case "chant": {
      // Une ligne du catalogue fermé des comptines (`chants.ts`), rien d'autre.
      const text = chantLine(ref.chantKey, ref.line);
      return text ? { text, lang: "en" } : null;
    }
    case "story": {
      // Une page ou la question d'une histoire du catalogue fermé (`stories.ts`).
      const line = storyLine(ref.storyKey, ref.index);
      return line ? { text: line.text, lang: "en" } : null;
    }
    case "talk": {
      // La conversation du CM (`talks.ts`) : la réponse de Pio n'insère
      // qu'une valeur du vocabulaire fermé de la question, jamais un prénom.
      const text = talkLine(ref);
      return text ? { text, lang: "en" } : null;
    }
  }
}

/**
 * L'ordre du jeu « Pio says », pour un mot de la leçon seulement : « Pio says:
 * touch your nose! », ou, pour le piège, « Touch your nose! ».
 */
export function pioSaysText(ref: { lessonKey: string; wordKey: string; trap: boolean }): { text: string; lang: "en" } | null {
  const lesson = getLesson(ref.lessonKey);
  const word = lesson?.words.find((w) => w.key === ref.wordKey);
  if (!lesson || !word || lesson.game !== "pioSays") return null;
  return { text: pioSaysOrder(word, ref.trap), lang: "en" };
}

type SpeakResult =
  | { status: "ready"; url: string }
  | { status: "unavailable"; reason: "not_configured" | "not_allowed" | "unknown_text" | "provider_error" };

export const speak = action({
  args: { ref: refValidator },
  handler: async (ctx, args): Promise<SpeakResult> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { status: "unavailable", reason: "not_allowed" };
    const caller = await ctx.runQuery(internal.english.db.callerContext, { userId: userId as string });
    if (!caller.enabled || !caller.profileId) return { status: "unavailable", reason: "not_allowed" };

    const speech = resolve(args.ref as Ref);
    if (!speech) return { status: "unavailable", reason: "unknown_text" };
    const config = voiceConfig();
    if (!config) return { status: "unavailable", reason: "not_configured" };
    // L'ami du pays parle avec SA voix (`speakers.ts`) ; tout le reste, avec celle de Pio.
    const friendStage = speech.lang === "en" ? friendStageOf(args.ref as Ref) : null;
    const voice = friendStage ? friendVoiceFor(config, friendStage) : voiceFor(config, speech.lang);
    const cacheKey = clipCacheKey(voice.voiceId, voice.modelId, speech.text);

    const cached = await ctx.runQuery(internal.arabic.db.findClip, { cacheKey });
    if (cached) {
      const url = await ctx.storage.getUrl(cached.storageId);
      if (url) return { status: "ready", url };
    }

    let audio: Blob;
    try {
      audio = await synthesize(speech.text, config, voice);
    } catch (error) {
      console.error("[anglais] synthèse vocale en échec", error);
      return { status: "unavailable", reason: "provider_error" };
    }
    const storageId = await ctx.storage.store(audio);
    const saved: { storageId: Id<"_storage"> } = await ctx.runMutation(internal.arabic.db.saveClip, {
      cacheKey,
      text: speech.text,
      voiceId: voice.voiceId,
      modelId: voice.modelId,
      storageId,
      bytes: audio.size,
    });
    if (caller.isStudent) {
      await ctx.runMutation(internal.english.db.addTtsChars, { studentId: caller.profileId, chars: speech.text.length });
    }
    const url = await ctx.storage.getUrl(saved.storageId);
    return url ? { status: "ready", url } : { status: "unavailable", reason: "provider_error" };
  },
});

export type VerifyResult =
  | {
      status: "judged";
      verdict: Verdict;
      score: number;
      heard: string;
      marks: WordMark[];
      letters: LetterMark[];
      firstWrong: number | null;
      saidWord: boolean;
      tip: TipKey | null;
      remaining: number;
    }
  | { status: "quota_reached" }
  | {
      status: "unavailable";
      reason: "not_configured" | "not_allowed" | "unknown_text" | "provider_error" | "unsupported_format" | "audio_too_large";
    };

export const verify = action({
  args: {
    lessonKey: v.string(),
    itemKey: v.string(),
    audio: v.bytes(),
    mimeType: v.string(),
    peakLevel: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<VerifyResult> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { status: "unavailable", reason: "not_allowed" };
    const caller = await ctx.runQuery(internal.english.db.callerContext, { userId: userId as string });
    if (!caller.enabled || !caller.profileId || !caller.isStudent) {
      return { status: "unavailable", reason: "not_allowed" };
    }

    const mime = args.mimeType.split(";")[0].trim().toLowerCase();
    const extension = ALLOWED_MIME[mime];
    if (!extension) return { status: "unavailable", reason: "unsupported_format" };
    if (args.audio.byteLength > MAX_AUDIO_BYTES) return { status: "unavailable", reason: "audio_too_large" };

    const lesson = getLesson(args.lessonKey);
    const item = lessonItem(args.lessonKey, args.itemKey);
    if (!lesson || !item) return { status: "unavailable", reason: "unknown_text" };

    const config = voiceConfig();
    if (!config) return { status: "unavailable", reason: "not_configured" };

    const open = await ctx.runQuery(internal.english.db.lessonOpen, { studentId: caller.profileId, lessonKey: args.lessonKey });
    if (!open) return { status: "unavailable", reason: "not_allowed" };

    const quota = await ctx.runMutation(internal.english.db.consumeSttQuota, { studentId: caller.profileId });
    if (!quota.allowed) return { status: "quota_reached" };

    // Deux écoutes en parallèle, sans indices et avec le vocabulaire de la
    // leçon (`keyterms.ts`) ; une épellation n'en a qu'une.
    const keyterms = sttKeyterms(lesson, item);
    let transcript: string;
    let biasedTranscript: string | null = null;
    try {
      const [plain, biased] = await Promise.all([
        transcribe(args.audio, mime, extension, config, []),
        keyterms.length > 0 ? transcribe(args.audio, mime, extension, config, keyterms) : Promise.resolve(null),
      ]);
      transcript = plain;
      biasedTranscript = biased;
    } catch (error) {
      console.error("[anglais] transcription en échec", error);
      return { status: "unavailable", reason: "provider_error" };
    }

    // Une lettre seule ou un mot à épeler : jugés lettre par lettre. Le reste :
    // la phrase, au degré d'exigence de l'étape de la LEÇON.
    let result: Omit<Extract<VerifyResult, { status: "judged" }>, "status" | "remaining">;
    if (item.kind === "spell" || item.kind === "letter") {
      const judged = judgeSpelling({ word: item.expected, transcript });
      result = {
        verdict: judged.verdict,
        score: judged.score,
        heard: transcript.trim().slice(0, 120),
        marks: [],
        letters: judged.letters,
        firstWrong: judged.firstWrong,
        saidWord: item.kind === "spell" && judged.saidWord,
        tip: null,
      };
    } else {
      const plain = judgeSpeech({ expected: item.expected, transcript, stage: lesson.stage });
      const judged =
        biasedTranscript === null
          ? plain
          : combineHearings(plain, judgeSpeech({ expected: item.expected, transcript: biasedTranscript, stage: lesson.stage }));
      result = {
        verdict: judged.verdict,
        score: judged.score,
        heard: judged.heard,
        marks: judged.marks,
        letters: [],
        firstWrong: null,
        saidWord: false,
        tip: judged.tip,
      };
    }

    // Une ligne technique par essai, jamais le contenu de ce qui a été dit.
    console.log(
      `[anglais] essai ${item.kind} : ${args.audio.byteLength} o, ${mime}, crête ` +
        `${args.peakLevel === undefined ? "inconnue" : args.peakLevel.toFixed(3)}, ` +
        `${transcript.trim().length} caractères, verdict ${result.verdict}`,
    );

    const activity =
      item.kind === "hello" ? "hello" : item.kind === "answer" ? "answer" : item.kind === "spell" ? "spell" : "repeat";
    await ctx.runMutation(internal.english.db.recordServerAttempt, {
      studentId: caller.profileId,
      lessonKey: args.lessonKey,
      activity,
      itemKey: args.itemKey,
      score: result.score,
      verdict: result.verdict,
    });

    return { status: "judged", ...result, remaining: quota.remaining };
  },
});

async function transcribe(
  audio: ArrayBuffer,
  mimeType: string,
  extension: string,
  config: VoiceConfig,
  keyterms: readonly string[],
): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: mimeType }), `voix.${extension}`);
  form.append("model_id", config.sttModel);
  form.append("language_code", STT_LANGUAGE);
  form.append("tag_audio_events", "false");
  form.append("diarize", "false");
  // Le vocabulaire de la leçon en indice : l'accent d'un enfant francophone
  // est mieux transcrit (`keyterms.ts`).
  for (const term of keyterms) form.append("keyterms", term);
  const response = await fetch(`${API_BASE}/speech-to-text`, {
    method: "POST",
    headers: { "xi-api-key": config.apiKey },
    body: form,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`elevenlabs stt ${response.status}: ${detail.slice(0, 200)}`);
  }
  const payload = (await response.json()) as { text?: unknown };
  return typeof payload.text === "string" ? payload.text : "";
}

// ---------------------------------------------------------------------------
// « Talk with Pio » : la conversation du CM
// ---------------------------------------------------------------------------

export type TalkResult =
  | {
      status: "heard";
      heard: string;
      /** La valeur reconnue (`talks.ts`), ou `null` : Pio redemande avec un modèle. */
      value: string | null;
      /** La phrase complète avec la valeur de l'enfant, pour l'étiquette « Pio a redit ». */
      sentence: string | null;
      complete: boolean;
      remaining: number;
    }
  | { status: "quota_reached" }
  | { status: "unavailable"; reason: "not_configured" | "not_allowed" | "unknown_text" | "provider_error" | "unsupported_format" | "audio_too_large" };

/**
 * Une réponse libre à une question de Pio. Même chemin que `verify` (même
 * quota, même transcription, rien de gardé), mais on ne note pas : on cherche
 * l'information attendue pour que Pio la redise dans une phrase juste.
 */
export const answerTalk = action({
  args: {
    talkKey: v.string(),
    turn: v.number(),
    audio: v.bytes(),
    mimeType: v.string(),
    peakLevel: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<TalkResult> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { status: "unavailable", reason: "not_allowed" };
    const caller = await ctx.runQuery(internal.english.db.callerContext, { userId: userId as string });
    if (!caller.enabled || !caller.profileId || !caller.isStudent) {
      return { status: "unavailable", reason: "not_allowed" };
    }

    const mime = args.mimeType.split(";")[0].trim().toLowerCase();
    const extension = ALLOWED_MIME[mime];
    if (!extension) return { status: "unavailable", reason: "unsupported_format" };
    if (args.audio.byteLength > MAX_AUDIO_BYTES) return { status: "unavailable", reason: "audio_too_large" };

    const talk = getTalk(args.talkKey);
    const turn = talkTurn(args.talkKey, args.turn);
    if (!talk || !turn) return { status: "unavailable", reason: "unknown_text" };

    const config = voiceConfig();
    if (!config) return { status: "unavailable", reason: "not_configured" };

    const open = await ctx.runQuery(internal.english.db.lessonOpen, { studentId: caller.profileId, lessonKey: talk.unlockAfter });
    if (!open) return { status: "unavailable", reason: "not_allowed" };

    const quota = await ctx.runMutation(internal.english.db.consumeSttQuota, { studentId: caller.profileId });
    if (!quota.allowed) return { status: "quota_reached" };

    // Deux écoutes, comme `verify` : sans indices, puis avec le vocabulaire
    // de la question (les noms de villes surtout).
    let plain: string;
    let biased: string | null = null;
    const keyterms = talkKeyterms(turn).slice(0, 50);
    try {
      [plain, biased] = await Promise.all([
        transcribe(args.audio, mime, extension, config, []),
        keyterms.length > 0 ? transcribe(args.audio, mime, extension, config, keyterms) : Promise.resolve(null),
      ]);
    } catch (error) {
      console.error("[anglais] transcription en échec (conversation)", error);
      return { status: "unavailable", reason: "provider_error" };
    }
    const first = hearTalk(turn, plain);
    const hearing = first.value === null && biased ? hearTalk(turn, biased) : first;
    const heard = (first.value === null && biased && hearing.value !== null ? biased : plain).trim().slice(0, 120);

    // Une ligne technique, jamais ce qui a été dit.
    console.log(
      `[anglais] conversation ${talk.key}#${args.turn} : ${args.audio.byteLength} o, ${mime}, ` +
        `${plain.trim().length} caractères, ${hearing.value === null ? "rien reconnu" : "valeur reconnue"}`,
    );

    return { status: "heard", heard, ...hearing, remaining: quota.remaining };
  },
});
