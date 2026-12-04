#!/usr/bin/env node
/**
 * LE PARCOURS DE « CODE AVEC PIO » REJOUÉ DANS UN VRAI CHROME, SON COMPRIS.
 *
 * Les tests unitaires ne voient ni le son réel ni le mouvement. Ce script
 * ouvre `/dev/code/` dans Chrome, touche les boutons comme un enfant, et
 * relève tout ce que le navigateur JOUE (voix, bruitages, vidéos) dans
 * l'ordre. Il vérifie :
 *   - que chaque écran dit sa phrase, puis quel bouton toucher ;
 *   - que les cinématiques jouent avec le son, sous-titres à l'heure ;
 *   - que Bitou GLISSE d'une case à l'autre (positions intermédiaires) ;
 *   - la leçon « Oups ! » (la carte fausse se remplace à sa place), le « Pas
 *     à pas », le Gardien, puis la réparation « Debout ! ».
 *
 * Le serveur de développement doit déjà tourner (`pnpm dev`), et Chrome être
 * installé (le script prend le Chrome du poste, pas celui de Playwright).
 *
 * USAGE
 *   node scripts/verify-code-module.mjs [--base http://localhost:3000] [--out <dossier>]
 *
 *   --out <dossier>   où poser les captures ; défaut : un dossier temporaire.
 *                     JAMAIS dans le dépôt.
 *
 * Il sort en erreur si une vérification échoue, et écrit le rapport en JSON.
 */
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const arg = (name, fallback) => {
  const rank = process.argv.indexOf(`--${name}`);
  return rank > 0 ? process.argv[rank + 1] : fallback;
};
const SHOTS = arg("out", null) ?? mkdtempSync(join(tmpdir(), "code-avec-pio-"));
mkdirSync(SHOTS, { recursive: true });
const URL = `${arg("base", "http://localhost:3000").replace(/\/$/, "")}/dev/code/`;
const KEY = "jotna.code.progress.v1";
const log = [];        // tout ce qui a joué, dans l'ordre
const errors = [];
const report = {};
const short = (src) => src.replace(/^.*\/(voix-code|sounds\/code|videos\/code)\//, "$1:").replace(/\.(mp3|mp4)$/, "").replace("voix-code:", "").replace("sounds/code:", "sfx:").replace("videos/code:", "video:");

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
  await page.exposeFunction("__rec", (kind, src) => { log.push({ kind, key: short(src), t: Date.now() }); });
  await page.addInitScript(() => {
    const seen = new WeakSet();
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!seen.has(this)) {
        seen.add(this);
        for (const kind of ["playing", "ended", "error"]) {
          this.addEventListener(kind, () => window.__rec(kind, this.currentSrc || this.src));
        }
      }
      return original.apply(this, arguments);
    };
  });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const sleep = (ms) => page.waitForTimeout(ms);
  const mark = () => log.length;
  const ended = async (key, from, timeout = 15000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      if (log.slice(from).some((e) => e.kind === "ended" && e.key === key)) return true;
      await sleep(100);
    }
    return false;
  };
  const heard = (from) => log.slice(from).filter((e) => e.kind === "ended").map((e) => e.key);
  const started = (from) => log.slice(from).filter((e) => e.kind === "playing").map((e) => e.key);
  const phase = () => page.evaluate(() => document.querySelector("[data-phase]")?.dataset.phase ?? null);
  const screen = () => page.evaluate(() => document.querySelector("[data-screen]")?.dataset.screen ?? document.querySelector("[data-cinematic]")?.dataset.cinematic ?? null);
  const bitouX = () => page.evaluate(() => { const r = document.querySelector("[data-testid=bitou-cell] img").getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; });
  const sample = async (count, every) => { const out = []; for (let i = 0; i < count; i++) { out.push((await bitouX()).join(",")); await sleep(every); } return new Set(out).size; };
  const seed = async (progress) => { await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(progress)]); await page.reload(); };
  const shot = (name) => page.screenshot({ path: `${SHOTS}/${name}.png` });

  // ───────── A. Premier lancement : camp, deux cinématiques, leçon 1, Bitou ─────────
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(800);
  let m = mark();
  await page.mouse.click(195, 60); // un premier toucher, ailleurs que sur un bouton
  report.A1_camp = { ok: (await ended("camp.decouverte", m)) && (await ended("bouton.orange", m)), heard: heard(m) };

  m = mark();
  await btn("Réparer Bitou").click();
  await sleep(3000);
  const v1 = await page.evaluate(() => { const v = document.querySelector("video"); return { t: v.currentTime, paused: v.paused, muted: v.muted, volume: v.volume }; });
  await shot("A2-cine-decouverte");
  const caps = [];
  for (const wait of [0, 3500, 5000]) { await sleep(wait); caps.push(await page.evaluate(() => document.querySelector("[data-testid=cinematic-caption]").dataset.caption)); }
  await page.waitForSelector("[data-cinematic-phase=end]", { timeout: 12000 });
  await sleep(300);
  // L'écran de fin tient sur la dernière image claire, pas sur le noir du fondu.
  const endFrame = await page.evaluate(() => { const v = document.querySelector("video"); return +(v.duration - v.currentTime).toFixed(2); });
  await shot("A2-cine-fin");
  report.A2_decouverte = { video: v1, captions: caps, endFrame, endedNaturally: true, started: started(m), ok: (await ended("bouton.orange", m)) };

  m = mark();
  await btn("Aider Bitou").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: 12000 });
  const okPile = (await ended("cine.pile.pouvoir", m)) && (await ended("bouton.vert", m));
  await shot("A3-reveal-pile");
  report.A3_premiere_pile = { ok: okPile, started: started(m) };

  m = mark();
  await btn("Continuer").click();
  await sleep(500);
  report.A4_path = { screen: await screen(), ok: (await ended("chemin.accueil", m)) && (await ended("chemin.bitou", m)), heard: heard(m) };
  await shot("A4-path");

  m = mark();
  await page.getByRole("button", { name: /Leçon 1, .*à jouer/ }).click();
  await sleep(300);
  report.A5_story = { screen: await screen(), ok: (await ended("histoire.l1", m)) && (await ended("bouton.vert", m)), heard: heard(m) };

  const direct = async (consigne, moves, tag) => {
    const from = mark();
    const said = await ended(consigne, from);
    for (const move of moves) { await btn(`Flèche vers ${move}`).click(); await sleep(420); }
    await sleep(300);
    const won = await phase();
    // L'éclat de la réussite : anneau, étoiles et pièces, puis les confettis.
    const burst = await page.evaluate(() => document.querySelectorAll(".gk-reward > div span, .gk-reward > div svg").length);
    await shot(`${tag}-eclat`);
    // Les confettis arrivent après l'éclat, par un module chargé à la demande :
    // on leur laisse deux secondes, pas une durée fixe.
    let confetti = 0;
    for (let wait = 0; wait < 2000 && confetti === 0; wait += 100) {
      await sleep(100);
      confetti = await page.evaluate(() => document.querySelectorAll("canvas").length);
    }
    const vert = await ended("bouton.vert", from);
    await shot(tag);
    const out = { said, won, vert, burst, confetti, heard: heard(from) };
    await btn("Continuer").click();
    await sleep(350);
    return out;
  };
  await btn("C'est parti").click();
  await sleep(300);
  report.A6_defi1 = await direct("defi.monte", ["le haut"], "A6-defi1");
  report.A6_defi2 = await direct("defi.droite", ["la droite", "la droite"], "A6-defi2");
  report.A6_defi3 = await direct("defi.direct", ["la gauche", "la gauche", "le haut", "le haut"], "A6-defi3");
  m = mark() - 0;
  await sleep(150);
  await shot("A7-reward-eclat");
  const starDelays = await page.evaluate(() => [...document.querySelectorAll("[data-screen=reward] [data-star-earned]")].map((star) => getComputedStyle(star).animationDelay));
  report.A7_reward = { starDelays, screen: await screen(), ok: (await ended("recolte.lecon", 0)) && (await ended("bouton.vert", m - 1 < 0 ? 0 : m - 1)) };
  await shot("A7-reward");
  m = mark();
  await btn("Continuer").click();
  await sleep(500);
  report.A8_back = { screen: await screen(), node2: await page.evaluate(() => document.querySelector('[data-node="n1-l2"]')?.dataset.nodeState) };
  await btn("Retour au camp").click();
  await sleep(400);
  m = mark();
  await btn("Jouer avec Bitou").click();
  await sleep(300);
  const idle = (await ended("bitou.idle", m)) && (await ended("bitou.fiche", m)) && (await ended("fiche.boutons", m, 20000));
  const before = await page.evaluate(() => ({ energy: document.querySelector("[data-testid=energy]").textContent, piles: document.querySelector("[data-testid=piles]").textContent }));
  const m2 = mark();
  await btn("Faire danser Bitou").click();
  await sleep(250);
  const pose = await page.evaluate(() => document.querySelector("[data-bitou-pose]")?.dataset.bitouPose);
  await shot("A9-bitou-danse");
  const danse = await ended("bitou.danse", m2);
  await btn("Donner une pile à Bitou").click();
  await sleep(600);
  const after = await page.evaluate(() => ({ energy: document.querySelector("[data-testid=energy]").textContent, piles: document.querySelector("[data-testid=piles]").textContent }));
  report.A9_bitou = { idle, pose, danse, before, after, heard: heard(m) };

  // ───────── B. La leçon « Oups ! » : la carte fausse, remplacée à sa place ─────────
  const done = (ids) => Object.fromEntries(ids.map((id) => [id, { stars: 3 }]));
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: false }, lessons: done(["n1-l1", "n1-l2", "n1-l3", "n1-l5"]), piles: 2, energy: 2, cauris: 32 });
  await sleep(500);
  m = mark();
  await btn("Réparer Bitou").click();
  await page.getByRole("button", { name: /Leçon 6, .*à jouer/ }).click();
  await sleep(300);
  const story6 = await ended("histoire.l6", m);
  await btn("C'est parti").click();
  await sleep(300);
  m = mark();
  const bug = await ended("defi.bug", m, 20000);
  await btn("Lancer le programme").click();
  const moving = await sample(30, 50);
  const choc = await ended("retour.choc", m, 12000);
  const afterRun = await phase();
  await shot("B1-oups-apres-lancer");
  await page.getByRole("button", { name: /carte 3\./ }).click();
  await sleep(250);
  const hole = await page.evaluate(() => document.querySelectorAll("[data-hole=true]").length);
  await shot("B2-oups-trou");
  await btn("Flèche vers la droite").click();
  await sleep(250);
  const cards = await page.getByRole("button", { name: /, carte \d/ }).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label").split(",")[0]));
  await btn("Lancer le programme").click();
  await page.waitForSelector("[data-phase=won]", { timeout: 9000 });
  const vertB = await ended("bouton.vert", m, 15000);
  report.B_oups = { story6, bug, choc, vertB, moving, afterRun, hole, cards, won: await phase(), sfx: [...new Set(started(m).filter((k) => k.startsWith("sfx:")))], heard: heard(m) };
  await shot("B3-oups-gagne");
  // « Pas à pas » sur le défi suivant
  await btn("Continuer").click();
  await sleep(600);
  const p0 = await bitouX();
  await btn("Pas à pas").click();
  await sleep(700);
  const p1 = await bitouX();
  await btn("Pas à pas").click();
  await sleep(700);
  const p2 = await bitouX();
  report.B_pas_a_pas = { p0, p1, p2, active: await page.evaluate(() => document.querySelectorAll("[data-active=true]").length) };
  await shot("B4-pas-a-pas");

  // ───────── C. Le Gardien, puis la cinématique « Debout ! » ─────────
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: false }, lessons: done(["n1-l1", "n1-l2", "n1-l3", "n1-l5", "n1-l6", "n1-l7"]), piles: 3, energy: 3, cauris: 48 });
  await sleep(500);
  await btn("Réparer Bitou").click();
  m = mark();
  await page.getByRole("button", { name: /Le Gardien, .*à jouer/ }).click();
  await sleep(300);
  const storyG = await ended("histoire.gardien", m, 20000);
  await btn("C'est parti").click();
  await sleep(300);
  m = mark();
  const consigneG = await ended("defi.gardien", m, 20000);
  for (const name of ["Flèche vers la droite", "Flèche vers la droite", "Carte ramasse", "Flèche vers le haut", "Carte ramasse", "Flèche vers le haut", "Carte ramasse", "Flèche vers la droite"]) { await btn(name).click(); await sleep(120); }
  await shot("C1-gardien-programme");
  await btn("Lancer le programme").click();
  await sleep(700);
  await shot("C2-gardien-en-course");
  const movingG = await sample(40, 60);
  await page.waitForSelector("[data-phase=won]", { timeout: 9000 });
  const vertG = await ended("bouton.vert", m);
  report.C1_gardien = { storyG, consigneG, movingG, vertG, sfx: [...new Set(started(m).filter((k) => k.startsWith("sfx:")))], heard: heard(m) };
  m = mark();
  await btn("Continuer").click();
  await sleep(400);
  const rewardG = { screen: await screen(), ok: (await ended("recolte.gardien", m)) && (await ended("bouton.vert", m)) };
  await shot("C3-recolte-gardien");
  m = mark();
  await btn("Continuer").click();
  await sleep(2500);
  const v3 = await page.evaluate(() => { const v = document.querySelector("video"); return v ? { src: v.currentSrc.split("/").pop(), t: +v.currentTime.toFixed(1), paused: v.paused, muted: v.muted } : null; });
  await shot("C4-cine-debout");
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: 12000 });
  const pouvoir = (await ended("cine.debout.pouvoir", m)) && (await ended("bouton.vert", m));
  await shot("C5-reveal-debout");
  await btn("Continuer").click();
  await sleep(700);
  report.C2_debout = { rewardG, video: v3, pouvoir, screenAfter: await screen(), stage: await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage), stored: await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).seen, KEY) };
  await shot("C6-apres-reparation");

  report.frames500ms = await page.evaluate(() => new Promise((r) => { let c = 0; const t0 = performance.now(); const f = () => { c++; if (performance.now() - t0 > 500) r(c); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  report.mediaErrors = log.filter((e) => e.kind === "error").map((e) => e.key);
  report.distinctVoices = [...new Set(log.filter((e) => e.kind === "ended" && !e.key.includes(":")).map((e) => e.key))].length;
  report.errors = errors;
  await browser.close();

  // Ce qui doit être vrai. Tout le reste du rapport est là pour comprendre.
  const r = report;
  const expectations = {
    "le camp dit sa phrase puis le bouton, après un premier toucher": r.A1_camp.ok,
    "« L'étoile tombée » joue avec le son": !r.A2_decouverte.video.paused && !r.A2_decouverte.video.muted && r.A2_decouverte.video.t > 1,
    "ses trois sous-titres se suivent": r.A2_decouverte.captions.join() === "cine.decouverte.1,cine.decouverte.2,cine.decouverte.3",
    "la fin de la cinématique dit quel bouton toucher": r.A2_decouverte.ok,
    "l'écran de fin tient sur la dernière image claire": Math.abs(r.A2_decouverte.endFrame - 1) < 0.15,
    "« La première pile » dit le nouveau pouvoir": r.A3_premiere_pile.ok,
    "le chemin parle": r.A4_path.ok,
    "l'histoire de la leçon 1 est dite": r.A5_story.ok,
    "les trois défis de la leçon 1 sont dits et gagnés": [r.A6_defi1, r.A6_defi2, r.A6_defi3].every((d) => d.said && d.won === "won" && d.vert),
    "la récolte parle": r.A7_reward.ok,
    "une réussite fait jaillir l'éclat du jeu et ses confettis": [r.A6_defi1, r.A6_defi2, r.A6_defi3].every((d) => d.burst > 3 && d.confetti > 0),
    "à la récolte, les étoiles se posent une à une": new Set(r.A7_reward.starDelays).size === 3,
    "la leçon 2 s'ouvre": r.A8_back.node2 === "current",
    "Bitou parle, danse et prend une pile": r.A9_bitou.idle && r.A9_bitou.danse && r.A9_bitou.pose === "danse" && r.A9_bitou.after.energy !== r.A9_bitou.before.energy,
    "« Oups ! » : le choc est dit, la carte se remplace à sa place, le défi se gagne": r.B_oups.choc && r.B_oups.hole === 1 && r.B_oups.won === "won" && r.B_oups.vertB,
    "Bitou glisse entre les cases": r.B_oups.moving >= 6 && r.C1_gardien.movingG >= 6,
    "le « Pas à pas » avance d'une case par toucher": r.B_pas_a_pas.p1[0] > r.B_pas_a_pas.p0[0] && r.B_pas_a_pas.p2[0] > r.B_pas_a_pas.p1[0],
    "le Gardien est dit et battu": r.C1_gardien.storyG && r.C1_gardien.consigneG && r.C1_gardien.vertG,
    "« Debout ! » joue avec le son, puis répare Bitou": r.C2_debout.rewardG.ok && !r.C2_debout.video.paused && !r.C2_debout.video.muted && r.C2_debout.pouvoir && r.C2_debout.stage === "2" && r.C2_debout.stored.guardian1,
    "aucun fichier son ou vidéo en erreur": r.mediaErrors.length === 0,
    "aucune erreur dans la console": r.errors.length === 0,
  };
  const failed = Object.entries(expectations).filter(([, ok]) => !ok).map(([name]) => name);
  console.log(JSON.stringify({ ...report, captures: SHOTS, failed }, null, 1));
  for (const [name, ok] of Object.entries(expectations)) console.error(`${ok ? "ok   " : "ÉCHEC"} ${name}`);
  if (failed.length > 0) process.exit(1);
})().catch((e) => { console.log(JSON.stringify(report, null, 1)); console.error("ÉCHEC", String(e).slice(0, 500)); console.error("derniers sons", JSON.stringify(log.slice(-6))); process.exit(1); });
