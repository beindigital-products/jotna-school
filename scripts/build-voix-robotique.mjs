/**
 * LES VOIX DE PIO POUR « LES ROBOTS DE BITOU ».
 *
 * Lit les phrases (`lib/robotics/voice.ts` : phrases communes, consignes et
 * bravos des missions) et écrit `public/voix-robotique/<clé>.mp3` pour chaque
 * phrase qui n'a pas encore son fichier. Même voix que Pio
 * (`convex/voice/elevenlabs.ts`, DEFAULT_VOICE_ID), par le Vercel AI Gateway.
 * Chaque fichier est ensuite ramené à −19 LUFS, en mono 96 kb/s, comme les
 * voix de « Code avec Pio » (`scripts/level-code-voices.py`).
 *
 * Le paquet `ai` n'est pas une dépendance du site : l'installer à part.
 *
 *     mkdir -p /tmp/voix && (cd /tmp/voix && npm i ai @ai-sdk/gateway)
 *     NODE_PATH=/tmp/voix/node_modules AI_GATEWAY_API_KEY=... node scripts/build-voix-robotique.mjs
 *     ... node scripts/build-voix-robotique.mjs --redo ci-1-1.consigne    refait une phrase
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(process.env.NODE_PATH ?? root, "x.js"));
const { generateSpeech } = require("ai");
const { gateway } = require("@ai-sdk/gateway");
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const { allLines } = await jiti.import(join(root, "lib/robotics/voice.ts"));

const VOICE = "jfEwztGDkpbpy89xeku6";
const OUT = join(root, "public/voix-robotique");
mkdirSync(OUT, { recursive: true });

const redo = process.argv.includes("--redo") ? process.argv[process.argv.indexOf("--redo") + 1] : null;
const lines = Object.entries(allLines()).filter(([key]) => (redo ? key === redo : !existsSync(join(OUT, `${key}.mp3`))));
console.log(`${lines.length} phrase(s) à enregistrer`);

for (const [key, text] of lines) {
  const result = await generateSpeech({ model: gateway.speechModel("elevenlabs/eleven-v4"), text, voice: VOICE, language: "fr" });
  const raw = join(OUT, `${key}.raw.mp3`);
  writeFileSync(raw, result.audio.uint8Array);
  execFileSync("ffmpeg", [
    "-nostdin", "-y", "-hide_banner", "-loglevel", "error", "-i", raw,
    "-af", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-19:TP=-1.5:LRA=11",
    "-ac", "1", "-b:a", "96k", "-ar", "44100", join(OUT, `${key}.mp3`),
  ]);
  unlinkSync(raw);
  console.log(`✓ ${key}`);
}
