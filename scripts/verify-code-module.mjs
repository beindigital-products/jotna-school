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
 *     à pas », le Gardien, puis la réparation « Debout ! » ;
 *   - les défis sans grille : ranger le matin (leçon 4), la musique (leçon 8),
 *     l'atelier où Bitou danse, la capsule « Citoyen du numérique » ; et
 *     chacun sur un petit écran (360 × 640) ;
 *   - pays par pays (sections E à I) : chaque pays se joue jusqu'à son
 *     Gardien, chaque réparation fait passer Bitou à l'état suivant, et la
 *     station finit sur le chef-d'œuvre puis le diplôme.
 *
 * Le serveur de développement doit déjà tourner (`pnpm dev`), et Chrome être
 * installé (le script prend le Chrome du poste, pas celui de Playwright).
 *
 * USAGE
 *   node scripts/verify-code-module.mjs [--base http://localhost:3000] [--out <dossier>] [--from <A…J>] [--android <série>] [--slow <facteur>]
 *
 *   --out <dossier>   où poser les captures ; défaut : un dossier temporaire.
 *                     JAMAIS dans le dépôt.
 *   --android <série> rejoue tout dans Chrome sur un émulateur Android (même
 *                     moteur que la WebView de l'application), par exemple
 *                     `--android emulator-5570`. Le port du serveur est
 *                     renvoyé vers l'émulateur (`adb reverse`).
 *   --slow <facteur>  multiplie les délais d'attente (2 par défaut sur Android) ;
 *   --from <lettre>   reprend à une section (chacune pose sa progression) ;
 *                     une attente qui ne lit qu'une section sautée est
 *                     « sautée ». Une section qui a tourné compte toujours.
 *
 * Il sort en erreur si une vérification échoue, et écrit le rapport en JSON.
 */
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { _android, chromium } from "@playwright/test";

const arg = (name, fallback) => {
  const rank = process.argv.indexOf(`--${name}`);
  return rank > 0 ? process.argv[rank + 1] : fallback;
};
const SHOTS = arg("out", null) ?? mkdtempSync(join(tmpdir(), "code-avec-pio-"));
mkdirSync(SHOTS, { recursive: true });
// Sur un poste chargé, l'émulateur joue vidéos et voix plus lentement : les
// délais d'attente se multiplient (`--slow 3`). Par défaut 1, ou 2 sur Android.
const SLOW = Number(arg("slow", process.argv.includes("--android") ? "2" : "1"));
const T = (ms) => Math.round(ms * SLOW);
const URL = `${arg("base", "http://localhost:3000").replace(/\/$/, "")}/dev/code/`;
const KEY = "jotna.code.progress.v1";
const log = [];        // tout ce qui a joué, dans l'ordre
const errors = [];
const report = {};
const short = (src) => src.replace(/^.*\/(voix-code|sounds\/code|videos\/code)\//, "$1:").replace(/\.(mp3|mp4)$/, "").replace("voix-code:", "").replace("sounds/code:", "sfx:").replace("videos/code:", "video:");

(async () => {
  const serial = arg("android", null);
  let browser;
  let page;
  let device = null;
  if (serial) {
    // Le serveur de développement du poste, vu depuis l'émulateur à la même adresse.
    const port = new globalThis.URL(URL).port || "80";
    execFileSync("adb", ["-s", serial, "reverse", `tcp:${port}`, `tcp:${port}`]);
    device = (await _android.devices()).find((d) => d.serial() === serial) ?? null;
    if (!device) throw new Error(`Appareil Android introuvable : ${serial}`);
    await device.shell("pm clear com.android.chrome");
    browser = await device.launchBrowser();
    page = await browser.newPage();
    report.device = { serial, model: device.model(), viewport: await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]) };
  } else {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  }
  // Aucune action ne doit attendre sans fin : 30 s par action, 25 min pour tout
  // le parcours (multipliés par --slow).
  page.setDefaultTimeout(T(30000));
  setTimeout(() => {
    console.error(`ÉCHEC le parcours a dépassé ${T(25)} minutes ; dernier écran :`, log.slice(-3).map((e) => e.key).join(", "));
    process.exit(2);
  }, T(25 * 60 * 1000)).unref();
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
    while (Date.now() - t0 < T(timeout)) {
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
  // Après le rechargement, attendre qu'un écran du module soit dessiné : sur un
  // émulateur lent, la page « chargée » n'avait pas encore son camp.
  const seed = async (progress) => {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(progress)]);
    await page.reload();
    await page.waitForSelector("[data-screen]", { timeout: T(30000) });
    await sleep(300);
  };
  const shot = (name) => page.screenshot({ path: `${SHOTS}/${name}.png` });

  // Les sections se relancent seules : --from G saute A à F (chacune pose sa progression).
  const FROM = String(arg("from", "A")).toUpperCase();
  let m = 0;
  const done = (ids) => Object.fromEntries(ids.map((id) => [id, { stars: 3 }]));
  const L = (ids) => done(ids);
  const ALL8 = ["n1-l1", "n1-l2", "n1-l3", "n1-l4", "n1-l5", "n1-l6", "n1-l7", "n1-l8"];
  const PLACES = { 1: "Le camp", 2: "Le marché", 3: "Le fleuve", 4: "La forêt", 5: "La ville", 6: "La station" };
  const openStep = async (pattern, story, country = null) => {
    // Depuis le camp (après une graine) ou déjà sur le chemin (après une récolte).
    if (await btn("Réparer Bitou").count()) {
      await btn("Réparer Bitou").click();
      await sleep(400);
    }
    // Un pays déjà passé : on y retourne par la carte des pays.
    if (country) {
      const banner = await page.evaluate(() => document.querySelector("[data-screen=path] h1")?.parentElement?.textContent ?? "");
      if (!banner.includes(PLACES[country])) {
        await btn("Voir les pays de Bitou").click();
        await sleep(500);
        await page.getByRole("button", { name: new RegExp(`Pays ${country}, `) }).dispatchEvent("click");
        await sleep(2500);
        if (await btn("Y aller").count()) await btn("Y aller").click();
        await sleep(500);
      }
    }
    const from = mark();
    await page.getByRole("button", { name: pattern }).click();
    await sleep(300);
    const told = await ended(story, from, 20000);
    await btn("C'est parti").click();
    await sleep(300);
    return told;
  };
  /** La carte et le socle tiennent-ils dans l'écran, sans se chevaucher ? */
  const fits = () => page.evaluate(() => {
    const card = document.querySelector("[data-question-scene]")?.getBoundingClientRect();
    const dock = document.querySelector("[data-code-dock]")?.getBoundingClientRect();
    return { cardBottom: Math.round(card?.bottom ?? 0), dockTop: Math.round(dock?.top ?? 9999), height: innerHeight, overlap: !!card && !!dock && card.bottom > dock.top + 2 };
  });
  const small = async (name) => {
    // Sur l'émulateur, l'écran est celui du téléphone : on le mesure tel quel.
    if (serial) {
      const box = await fits();
      await shot(`${name}-android`);
      return box;
    }
    await page.setViewportSize({ width: 360, height: 640 });
    await sleep(400);
    const box = await fits();
    await shot(`${name}-360`);
    await page.setViewportSize({ width: 390, height: 844 });
    await sleep(200);
    return box;
  };
  const N1 = [...ALL8, "n1-gardien"];
  const n2 = (n) => Array.from({ length: n }, (_, i) => `n2-l${i + 1}`);
  const seen2 = { discovery: true, firstPile: true, guardian1: true };
  const N2 = [...n2(8), "n2-gardien"];
  const n3 = (n) => Array.from({ length: n }, (_, i) => `n3-l${i + 1}`);
  const seen3 = { ...seen2, guardian2: true };
  const N3 = [...n3(8), "n3-gardien"];
  const n4 = (n) => Array.from({ length: n }, (_, i) => `n4-l${i + 1}`);
  const seen4 = { ...seen3, guardian3: true };
  const N4 = [...n4(8), "n4-gardien"];
  const n5 = (n) => Array.from({ length: n }, (_, i) => `n5-l${i + 1}`);
  const seen5 = { ...seen4, guardian4: true };
  const N5 = [...n5(8), "n5-gardien"];
  const n6 = (n) => Array.from({ length: n }, (_, i) => `n6-l${i + 1}`);
  const seen6 = { ...seen5, guardian5: true };

  // ───────── A. Premier lancement : camp, deux cinématiques, leçon 1, Bitou ─────────
  if (FROM > "A") {
    // Section sautée : on ouvre quand même la page, et un premier toucher libère le son.
    await page.goto(URL);
    await sleep(800);
    await page.mouse.click(195, 60);
  }
  if (FROM <= "A") {
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(800);
  m = mark();
  await page.mouse.click(195, 60); // un premier toucher, ailleurs que sur un bouton
  report.A1_camp = { ok: (await ended("camp.decouverte", m)) && (await ended("bouton.orange", m)), heard: heard(m) };

  m = mark();
  await btn("Réparer Bitou").click();
  // Les sous-titres se relèvent à chaque changement jusqu'à l'écran de fin :
  // des relevés à heure fixe en manquaient un sur un poste chargé.
  const caps = [];
  let v1 = null;
  const capStart = Date.now();
  while (Date.now() - capStart < T(30000)) {
    const c = await page.evaluate(() => document.querySelector("[data-testid=cinematic-caption]")?.dataset.caption ?? null);
    if (c && caps.at(-1) !== c) caps.push(c);
    if (!v1 && Date.now() - capStart > 3000) {
      v1 = await page.evaluate(() => { const v = document.querySelector("video"); return { t: v.currentTime, paused: v.paused, muted: v.muted, volume: v.volume }; });
    }
    if (await page.locator("[data-cinematic-phase=end]").count()) break;
    await sleep(150);
  }
  await page.waitForSelector("[data-cinematic-phase=end]", { timeout: T(12000) });
  await sleep(300);
  // L'écran de fin tient sur la dernière image claire, pas sur le noir du fondu.
  const endFrame = await page.evaluate(() => { const v = document.querySelector("video"); return +(v.duration - v.currentTime).toFixed(2); });
  await shot("A2-cine-fin");
  report.A2_decouverte = { video: v1, captions: caps, endFrame, endedNaturally: true, started: started(m), ok: (await ended("bouton.orange", m)) };

  m = mark();
  await btn("Aider Bitou").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(12000) });
  const okPile = (await ended("cine.pile.pouvoir", m)) && (await ended("bouton.vert", m));
  await shot("A3-reveal-pile");
  report.A3_premiere_pile = { ok: okPile, started: started(m) };

  m = mark();
  await btn("Continuer").click();
  await sleep(500);
  report.A4_path = { screen: await screen(), ok: (await ended("chemin.accueil", m)) && (await ended("chemin.bitou", m)), heard: heard(m) };
  await shot("A4-path");

  m = mark();
  await page.getByRole("button", { name: /Leçon 1, .*en cours/ }).click();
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
    for (let wait = 0; wait < T(2000) && confetti === 0; wait += 100) {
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
  }

  // ───────── B. La leçon « Oups ! » : la carte fausse, remplacée à sa place ─────────
  if (FROM <= "B") {
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: false }, lessons: done(["n1-l1", "n1-l2", "n1-l3", "n1-l4", "n1-l5"]), piles: 2, energy: 2, cauris: 32 });
  await sleep(500);
  m = mark();
  await btn("Réparer Bitou").click();
  await page.getByRole("button", { name: /Leçon 6, .*en cours/ }).click();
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
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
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
  }

  // ───────── C. Le Gardien, puis la cinématique « Debout ! » ─────────
  if (FROM <= "C") {
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: false }, lessons: done(["n1-l1", "n1-l2", "n1-l3", "n1-l4", "n1-l5", "n1-l6", "n1-l7", "n1-l8"]), piles: 3, energy: 3, cauris: 48 });
  await sleep(500);
  await btn("Réparer Bitou").click();
  m = mark();
  await page.getByRole("button", { name: /Le Gardien, .*en cours/ }).click();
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
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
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
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(12000) });
  const pouvoir = (await ended("cine.debout.pouvoir", m)) && (await ended("bouton.vert", m));
  await shot("C5-reveal-debout");
  await btn("Continuer").click();
  await sleep(700);
  report.C2_debout = { rewardG, video: v3, pouvoir, screenAfter: await screen(), stage: await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage), stored: await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).seen, KEY) };
  await shot("C6-apres-reparation");
  }

  // ───────── D. Les défis sans grille, l'atelier, la capsule ─────────
  if (FROM <= "D") {

  // D1. Leçon 4 : ranger le matin de Bitou
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: true }, lessons: L(["n1-l1", "n1-l2", "n1-l3"]), piles: 2, energy: 2, cauris: 24 });
  await sleep(500);
  const story4 = await openStep(/Leçon 4, .*en cours/, "histoire.l4");
  m = mark();
  const consigne4 = await ended("defi.ordre", m, 20000);
  const box4 = await small("D1-ordre");
  for (const name of ["Le matin, Bitou se réveille.", "Bitou recharge sa pile."]) {
    const from = mark();
    await btn(name).click();
    await ended(name === "Bitou recharge sa pile." ? "routine.2" : "routine.1", from);
  }
  await btn("Il se lave.").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  await shot("D1-ordre-gagne");
  const vert4a = (await ended("retour.bravo.ordre", m)) && (await ended("bouton.vert", m));
  await btn("Continuer").click();
  await sleep(400);
  m = mark();
  // Un essai dans le désordre : Pio encourage, le début juste reste posé.
  for (const name of ["Le matin, Bitou se réveille.", "Il part se promener.", "Bitou recharge sa pile.", "Il se lave."]) { await btn(name).click(); await sleep(250); }
  const retry4 = await ended("retour.ordre", m, 15000);
  await sleep(1600);
  const kept4 = await page.evaluate(() => [...document.querySelectorAll("[data-slot][data-item]")].map((e) => e.dataset.item));
  for (const name of ["Bitou recharge sa pile.", "Il se lave.", "Il part se promener."]) { await btn(name).click(); await sleep(250); }
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  const vert4b = await ended("bouton.vert", m, 15000);
  await btn("Continuer").click();
  await sleep(500);
  report.D1_ordre = { story4, consigne4, vert4a, retry4, kept4, vert4b, box4, screen: await screen(), heard: heard(m) };
  await btn("Continuer").click();
  await sleep(500);

  // D2. Leçon 8 : la musique de Bitou
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: true }, lessons: L(ALL8.slice(0, 7)), piles: 2, energy: 2, cauris: 60 });
  await sleep(500);
  const story8 = await openStep(/Leçon 8, .*en cours/, "histoire.l8");
  m = mark();
  const consigne8 = await ended("defi.motif", m, 20000);
  await sleep(3200);
  const intro8 = started(m).filter((k) => k.startsWith("sfx:note-")).map((k) => k.slice(9));
  const box8 = await small("D2-motif");
  let m8 = mark();
  await btn("Perle bleue").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(8000) });
  await shot("D2-motif-gagne");
  const vert8a = (await ended("retour.bravo.motif", m8)) && (await ended("bouton.vert", m8));
  const melody8 = started(m8).filter((k) => k.startsWith("sfx:note-")).map((k) => k.slice(9));
  await btn("Continuer").click();
  await sleep(4500);
  m8 = mark();
  await btn("Perle rouge").click();
  const retry8 = await ended("retour.motif", m8, 15000);
  await sleep(1600);
  await btn("Perle jaune").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(8000) });
  await btn("Continuer").click();
  await sleep(5000);
  await btn("Perle bleue").click();
  await btn("Perle jaune").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
  await btn("Continuer").click();
  await sleep(500);
  report.D2_motif = { story8, consigne8, intro8, melody8, vert8a, retry8, box8, screen: await screen() };
  await btn("Continuer").click();
  await sleep(500);

  // D3. L'atelier : poser un boulon, faire danser Bitou
  await seed({ v: 1, seen: { discovery: true, firstPile: true, guardian1: true }, lessons: L([...ALL8, "n1-gardien"]), piles: 2, energy: 2, cauris: 80 });
  await sleep(500);
  const storyA = await openStep(/L'atelier, .*en cours/, "histoire.atelier", 1);
  m = mark();
  const consigneA = await ended("atelier.boutons", m, 20000);
  await btn("Case 5, 3 : vide. Toucher pour changer").click();
  for (const name of ["Flèche vers la droite", "Flèche vers la droite", "Carte ramasse", "Flèche vers le haut"]) { await btn(name).click(); await sleep(120); }
  const boxA = await small("D3-atelier");
  await btn("Lancer le programme").click();
  let dancing = false;
  for (let wait = 0; wait < T(4000) && !dancing; wait += 100) { await sleep(100); dancing = await page.evaluate(() => !!document.querySelector("[data-dancing]")); }
  await shot("D3-atelier-danse");
  const finiA = await ended("atelier.fini", m, 15000);
  await sleep(1500);
  await page.getByRole("button", { name: /J'ai fini/ }).click();
  await sleep(500);
  const rewardA = await page.evaluate(() => document.querySelector("[data-spoken-line]")?.dataset.spokenLine);
  report.D3_atelier = { storyA, consigneA, dancing, finiA, rewardA, boxA, screen: await screen() };
  await btn("Continuer").click();
  await sleep(500);

  // D4. La capsule « Citoyen du numérique »
  const storyC = await openStep(/Citoyen du numérique, .*en cours/, "histoire.citoyen1", 1);
  m = mark();
  const consigneC = await ended("defi.citoyen1", m, 20000);
  const boxC = await small("D4-citoyen");
  await btn("Ici, Pio est tout seul, la nuit.").click();
  const nonC = (await ended("citoyen1.b", m, 10000)) && (await ended("retour.citoyen1.non", m, 15000));
  m = mark();
  await btn("Ici, Pio est avec sa maman.").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  const bonC = (await ended("retour.citoyen1.bon", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("D4-citoyen-gagne");
  await btn("Continuer").click();
  await sleep(500);
  const rewardC = await page.evaluate(() => document.querySelector("[data-spoken-line]")?.dataset.spokenLine);
  report.D4_citoyen = { storyC, consigneC, nonC, bonC, rewardC, boxC };
  }

  // ───────── E. Le marché (niveau 2) : la carte des pays, la carte « répète », les dessins, la réparation ─────────
  if (FROM <= "E") {
  await seed({ v: 1, seen: seen2, lessons: L(N1), piles: 2, energy: 2, cauris: 90 });
  await sleep(500);
  await btn("Réparer Bitou").click();
  await sleep(500);
  const marketTitle = await page.evaluate(() => document.querySelector("[data-screen=path] h1")?.parentElement?.textContent ?? "");
  m = mark();
  await btn("Voir les pays de Bitou").click();
  await sleep(500);
  const worldSaid = await ended("monde.accueil", m);
  const states = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-country]")].map((e) => [e.dataset.country, e.dataset.countryState])));
  await shot("E1-pays");
  m = mark();
  // Le pays 6 est en haut de la carte, hors du cadre : on le touche sans faire défiler la carte.
  // Il est écrit, mais fermé tant que la ville n'est pas réparée : Pio le dit.
  await page.getByRole("button", { name: /Pays 6, .*fermé/ }).dispatchEvent("click");
  const soon = await ended("monde.ferme", m);
  await page.getByRole("button", { name: /Pays 2, / }).dispatchEvent("click");
  await sleep(300);
  await btn("Y aller").click().catch(() => {});
  await sleep(500);
  report.E1_pays = { marketTitle, worldSaid, states, soon, screen: await screen() };

  // E2. La carte « répète » (leçon 3) : une boucle, quatre tours, deux cartes.
  await seed({ v: 1, seen: seen2, lessons: L([...N1, ...n2(2)]), piles: 2, energy: 2, cauris: 95 });
  await sleep(500);
  const story3 = await openStep(/Leçon 3, .*en cours/, "histoire.n2.l3");
  m = mark();
  const consigneR = await ended("defi.n2.repete", m, 20000);
  const obstacle = await page.evaluate(() => [...document.querySelectorAll("[data-cell] img[alt]")].map((img) => img.getAttribute("alt")).find((alt) => alt !== "La pile" && !alt.startsWith("Bitou")));
  await btn("Carte répète").click();
  await btn("Flèche vers le haut").click();
  await btn("Un tour de plus").click();
  await btn("Un tour de plus").click();
  const times = await page.evaluate(() => document.querySelector("[data-times]")?.dataset.times);
  await shot("E2-repete");
  await btn("Lancer le programme").click();
  const movingR = await sample(25, 60);
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
  const vertR = await ended("bouton.vert", m, 15000);
  await shot("E2-repete-gagne");
  report.E2_repete = { story3, consigneR, obstacle, times, movingR, vertR };

  // E3. Compter les flèches (leçon 2), puis un dessin secret (leçon 7).
  await seed({ v: 1, seen: seen2, lessons: L([...N1, "n2-l1"]), piles: 2, energy: 2, cauris: 95 });
  await sleep(500);
  await openStep(/Leçon 2, .*en cours/, "histoire.n2.l2");
  m = mark();
  await ended("defi.n2.compte", m, 20000);
  await btn("Trois.").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  const compte = (await ended("nombre.3", m)) && (await ended("retour.compte.bon", m)) && (await ended("bouton.vert", m));
  await shot("E3-compte");
  await seed({ v: 1, seen: seen2, lessons: L([...N1, ...n2(6)]), piles: 2, energy: 2, cauris: 120 });
  await sleep(500);
  await openStep(/Leçon 7, .*en cours/, "histoire.n2.l7");
  m = mark();
  await ended("defi.pixel.symboles", m, 20000);
  const heart = [".#.#.", "#####", "#####", ".###.", "..#.."];
  for (const [row, line] of heart.entries()) for (const [col, mark2] of [...line].entries()) if (mark2 === "#") await page.locator(`[data-pixel="${row},${col}"]`).click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  const pixel = (await ended("retour.bravo.pixel", m)) && (await ended("bouton.vert", m));
  await shot("E3-pixel");
  const boxP = await small("E3-pixel");
  report.E3_mini = { compte, pixel, boxP };

  // E4. L'atelier musique : chaque pas joue une note.
  await seed({ v: 1, seen: seen2, lessons: L([...N1, ...n2(8), "n2-gardien"]), piles: 2, energy: 2, cauris: 160 });
  await sleep(500);
  // Le Gardien du marché battu, la réparation pas encore vue : « Réparer Bitou » la joue d'abord.
  m = mark();
  await btn("Réparer Bitou").click();
  await sleep(2500);
  const v4 = await page.evaluate(() => { const v = document.querySelector("video"); return v ? { src: v.currentSrc.split("/").pop(), t: +v.currentTime.toFixed(1), paused: v.paused, muted: v.muted } : null; });
  await shot("E4-cine-bras");
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(12000) });
  const pouvoirB = (await ended("cine.bras.pouvoir", m)) && (await ended("bouton.vert", m));
  await shot("E4-reveal-bras");
  await btn("Continuer").click();
  await sleep(700);
  const stage3 = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  await openStep(/L'atelier, .*en cours/, "histoire.n2.atelier", 2);
  m = mark();
  await ended("atelier.musique", m, 20000);
  for (const name of ["Flèche vers le haut", "Flèche vers la droite", "Flèche vers le bas", "Flèche vers la gauche"]) { await btn(name).click(); await sleep(120); }
  const m4 = mark();
  await btn("Lancer le programme").click();
  await ended("atelier.fini", m4, 15000);
  const notes4 = started(m4).filter((k) => k.startsWith("sfx:note-")).map((k) => k.slice(9));
  report.E4_bras_atelier = { video: v4, pouvoirB, stage3, notes4 };
  }

  // ───────── F. Le fleuve (niveau 3) : prédire, réagir, deux programmes, sauter, la coque réparée ─────────
  if (FROM <= "F") {
  await seed({ v: 1, seen: seen3, lessons: L([...N1, ...N2, "n3-l1"]), piles: 2, energy: 3, cauris: 200 });
  await sleep(500);
  await openStep(/Leçon 2, .*en cours/, "histoire.n3.l2");
  m = mark();
  await ended("defi.predict", m, 20000);
  await btn("Case 3, 3").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
  const predict = (await ended("retour.bravo.predict", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("F1-predire");
  const boxF1 = await small("F1-predire");

  await seed({ v: 1, seen: seen3, lessons: L([...N1, ...N2, ...n3(4)]), piles: 2, energy: 3, cauris: 220 });
  await sleep(500);
  await openStep(/Leçon 5, .*en cours/, "histoire.n3.l5");
  m = mark();
  await ended("defi.event.1", m, 20000);
  await btn("Il saute.").click();
  await btn("Il plonge.").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(6000) });
  await btn("Toucher le poisson").click();
  await sleep(200);
  const dive = await page.evaluate(() => document.querySelector('[data-actor="poisson"] [data-moving]')?.dataset.moving);
  const event = (await ended("retour.bravo.event", m)) && dive === "dive";
  await shot("F2-evenement");

  await seed({ v: 1, seen: seen3, lessons: L([...N1, ...N2, ...n3(5)]), piles: 2, energy: 3, cauris: 240 });
  await sleep(500);
  await openStep(/Leçon 6, .*en cours/, "histoire.n3.l6");
  m = mark();
  await ended("defi.duo", m, 20000);
  for (let n = 0; n < 3; n++) await btn("Carte avance").click();
  await page.getByRole("tab", { name: /Le poisson/ }).click();
  for (let n = 0; n < 3; n++) await btn("Carte avance").click();
  await shot("F3-duo");
  await btn("Lancer les deux programmes").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(9000) });
  const duo = await ended("retour.bravo.duo", m, 15000);
  const boxF3 = await small("F3-duo");

  // Le Gardien du fleuve : sauter par-dessus les crocodiles.
  await seed({ v: 1, seen: seen3, lessons: L([...N1, ...N2, ...n3(8)]), piles: 2, energy: 3, cauris: 300 });
  await sleep(500);
  await openStep(/Le Gardien, .*en cours/, "histoire.n3.gardien");
  m = mark();
  await ended("defi.n3.gardien", m, 20000);
  for (const name of ["Carte saute", "Carte saute", "Carte tourne à gauche", "Carte saute", "Carte saute", "Carte tourne à gauche", "Carte saute", "Carte saute"]) { await btn(name).click(); await sleep(100); }
  await btn("Lancer le programme").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(12000) });
  const guardian3 = await ended("bouton.vert", m, 15000);
  await shot("F4-gardien-fleuve");
  await btn("Continuer").click();
  await sleep(500);
  m = mark();
  await btn("Continuer").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(15000) });
  const bosse = (await ended("cine.bosse.pouvoir", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("F5-reveal-bosse");
  await btn("Continuer").click();
  await sleep(700);
  const stage4 = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  report.F_fleuve = { predict, event, duo, guardian3, bosse, stage4, boxF1, boxF3 };
  }

  // ───────── G. La forêt (niveau 4) : plusieurs forêts, les tapis, le premier jeu, le Gardien général ─────────
  if (FROM <= "G") {
  await seed({ v: 1, seen: seen4, lessons: L([...N1, ...N2, ...N3, "n4-l1"]), piles: 2, energy: 3, cauris: 320 });
  await sleep(500);
  await openStep(/Leçon 2, .*en cours/, "histoire.n4.l2");
  m = mark();
  await ended("defi.n4.jusqua", m, 20000);
  await btn("Carte répète jusqu'à la pile").click();
  await btn("Carte avance").click();
  await btn("Lancer le programme").click();
  let forests = new Set();
  for (let wait = 0; wait < T(12000); wait += 150) {
    await sleep(150);
    const f = await page.evaluate(() => document.querySelector("[data-forest]")?.dataset.forest);
    if (f) forests.add(f);
    if ((await phase()) === "won") break;
  }
  const variants = (await phase()) === "won" && forests.size === 3 && (await ended("retour.variante.suivante", m));
  await shot("G1-forets");

  await seed({ v: 1, seen: seen4, lessons: L([...N1, ...N2, ...N3, ...n4(7)]), piles: 2, energy: 3, cauris: 340 });
  await sleep(500);
  await openStep(/Leçon 8, .*en cours/, "histoire.n4.l8");
  m = mark();
  await ended("defi.catch", m, 20000);
  await btn("Il disparaît.").click();
  await btn("On entend un son.").click();
  await sleep(300);
  await shot("G2-jeu");
  // Bitou suit chaque boulon : on lit sa colonne dans la page.
  for (let wait = 0; wait < T(40000) && (await phase()) !== "won"; wait += 120) {
    const target = await page.evaluate(() => {
      const bolt = document.querySelector("[data-catch-cell] img");
      const me = document.querySelector("[data-catcher]")?.parentElement?.dataset.catchCell;
      return bolt ? [Number(bolt.parentElement.dataset.catchCell.split(",")[1]), Number(me?.split(",")[1])] : null;
    });
    if (target && target[0] !== target[1]) await btn(target[0] > target[1] ? "Bitou va à droite" : "Bitou va à gauche").click();
    await sleep(120);
  }
  const catchWon = (await phase()) === "won" && (await ended("retour.bravo.catch", m, 15000));
  await shot("G2-jeu-gagne");

  // Le Gardien de la forêt : « jusqu'à la pile : si la voie est libre, avance, sinon tourne à gauche ».
  await seed({ v: 1, seen: seen4, lessons: L([...N1, ...N2, ...N3, ...n4(8)]), piles: 2, energy: 3, cauris: 380 });
  await sleep(500);
  await openStep(/Le Gardien, .*en cours/, "histoire.n4.gardien");
  m = mark();
  await ended("defi.n4.gardien", m, 20000);
  await btn("Carte répète jusqu'à la pile").click();
  await btn("Carte si la voie libre devant, sinon").click();
  await btn("Carte avance").click();
  await page.getByRole("button", { name: /Poser les cartes ici : Si sinon/ }).click();
  await btn("Carte tourne à gauche").click();
  await shot("G3-gardien-programme");
  const boxG = await small("G3-gardien");
  await btn("Lancer le programme").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(30000) });
  const guardian4 = await ended("bouton.vert", m, 15000);
  await btn("Continuer").click();
  await sleep(500);
  m = mark();
  await btn("Continuer").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(15000) });
  const couleurs = (await ended("cine.couleurs.pouvoir", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("G4-reveal-couleurs");
  await btn("Continuer").click();
  await sleep(700);
  const stage5 = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  report.G_foret = { variants, forests: [...forests], catchWon, guardian4, couleurs, stage5, boxG };
  }

  // ───────── H. La ville (niveau 5) : la tortue dessine, puis « Prêt à décoller » répare Bitou ─────────
  if (FROM <= "H") {
  await seed({ v: 1, seen: seen5, lessons: L([...N1, ...N2, ...N3, ...N4, ...n5(4)]), piles: 2, energy: 3, cauris: 420 });
  await sleep(500);
  await openStep(/Leçon 5, .*en cours/, "histoire.n5.l5", 5);
  m = mark();
  const consigneT = await ended("defi.tortue.carre", m, 20000);
  await btn("Carte avance 50").click();
  await btn("Carte tourne 90°").click();
  for (let n = 0; n < 3; n++) await btn("Un tour de plus").click();
  const boxH1 = await small("H1-tortue");
  await btn("Lancer la tortue").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(30000) });
  const turtle = consigneT && (await ended("retour.bravo.tortue", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("H1-tortue-gagne");

  // Le Gardien de la ville est battu (sa solution est vérifiée par les tests unitaires) : la réparation part du camp.
  await seed({ v: 1, seen: seen5, lessons: L([...N1, ...N2, ...N3, ...N4, ...N5]), piles: 2, energy: 3, cauris: 480 });
  await sleep(500);
  m = mark();
  await btn("Réparer Bitou").click();
  await sleep(2500);
  const v5 = await page.evaluate(() => { const v = document.querySelector("video"); return v ? { src: v.currentSrc.split("/").pop(), paused: v.paused, muted: v.muted } : null; });
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(20000) });
  const decollage = (await ended("cine.decollage.pouvoir", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("H2-reveal-decollage");
  await btn("Continuer").click();
  await sleep(700);
  const stage6 = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  report.H_ville = { turtle, boxH1, video: v5, decollage, stage6 };
  }

  // ───────── I. La station (niveau 6) : polygone, listes, deviner, plus court chemin, texte, IA, Gardien final, diplôme ─────────
  if (FROM <= "I") {
  const won = async (bravo, from, timeout = 30000) => {
    await page.waitForSelector("[data-phase=won]", { timeout });
    return ended(bravo, from, 15000);
  };
  const station = (lessons) => seed({ v: 1, seen: seen6, lessons: L([...N1, ...N2, ...N3, ...N4, ...N5, ...lessons]), piles: 2, energy: 3, cauris: 520 });

  // I1. Le bloc polygone : trois figures, puis la récolte.
  await station([]);
  await sleep(500);
  await openStep(/Leçon 1, .*en cours/, "histoire.n6.l1", 6);
  const polygons = [];
  let boxI1 = null;
  for (const [consigne, sides] of [["defi.polygone.6", 6], ["defi.polygone.5", 5], ["defi.polygone.8", 8]]) {
    m = mark();
    await ended(consigne, m, 20000);
    for (let n = 3; n < sides; n++) await btn("Un côté de plus").click();
    if (!boxI1) boxI1 = await small("I1-polygone");
    await btn("Lancer la tortue").click();
    polygons.push((await won("retour.bravo.tortue", m)) && (await ended("polygone.trace", m, 1000)));
    await shot(`I1-polygone-${sides}`);
    await btn("Continuer").click();
    await sleep(500);
  }
  m = mark();
  const rewardI = (await screen()) === "reward" || (await page.locator("[data-screen=reward]").count()) > 0;
  await btn("Continuer").click();
  await sleep(500);

  // I2. Les listes : ajouter dans l'ordre, Bitou parcourt.
  await station(n6(1));
  await sleep(500);
  await openStep(/Leçon 2, .*en cours/, "histoire.n6.l2", 6);
  m = mark();
  await ended("defi.liste.1", m, 20000);
  for (const name of ["Ajouter l'eau", "Ajouter la lampe", "Ajouter la pomme"]) await btn(name).click();
  const boxI2 = await small("I2-liste");
  // C'est l'enfant qui demande à Bitou de parcourir la liste.
  await btn("Parcourir la liste").click();
  const list = (await ended("liste.parcours", m, 10000)) && (await won("retour.bravo.liste", m));
  await shot("I2-liste-gagne");

  // I3. Devine le nombre : couper en deux.
  await station(n6(2));
  await sleep(500);
  await openStep(/Leçon 3, .*en cours/, "histoire.n6.l3", 6);
  m = mark();
  await ended("defi.devine", m, 20000);
  await btn("50").click();
  const moins = await ended("devine.moins", m, 10000);
  await btn("25").click();
  const plus = await ended("devine.plus", m, 10000);
  await btn("37").click();
  const guess = moins && plus && (await won("retour.bravo.devine", m));
  await shot("I3-devine");

  // I4. Le plus court chemin : le piège de la route la plus courte au départ.
  await station(n6(3));
  await sleep(500);
  await openStep(/Leçon 4, .*en cours/, "histoire.n6.l4", 6);
  m = mark();
  await ended("defi.reseau", m, 20000);
  const village = (name) => page.getByRole("button", { name: `Village ${name}` }).dispatchEvent("click");
  for (const name of ["C", "F", "E"]) await village(name);
  const long1 = await ended("retour.bravo.reseau", m, 8000);
  if (long1) await btn("Continuer").click();
  m = mark();
  await ended("defi.reseau", m, 20000);
  const boxI4 = await small("I4-reseau");
  for (const name of ["C", "D", "E"]) await village(name);
  const trap = await ended("retour.reseau.long", m, 10000);
  for (const name of ["B", "D", "E"]) await village(name);
  const network = long1 && trap && (await won("retour.bravo.reseau", m));
  await shot("I4-reseau-gagne");

  // I5. Des blocs au texte : toucher le texte pour le changer.
  await station(n6(4));
  await sleep(500);
  await openStep(/Leçon 5, .*en cours/, "histoire.n6.l5", 6);
  m = mark();
  await ended("defi.texte.change", m, 20000);
  const line = (rank) => page.getByRole("button", { name: new RegExp(`^Ligne ${rank} : `) }).click();
  await line(1); await line(1); await line(2); await line(3); await line(3);
  const codeI5 = await page.evaluate(() => document.querySelector("[data-code]")?.dataset.code);
  const boxI5 = await small("I5-texte");
  await btn("Lancer le programme").click();
  const text = codeI5 === "avance(3);tourne(gauche);avance(3)" && (await won("retour.bravo.texte", m));
  await shot("I5-texte-gagne");

  // I6. Mes premières lignes : le clavier de mots, sauter l'obstacle.
  await station(n6(5));
  await sleep(500);
  await openStep(/Leçon 6, .*en cours/, "histoire.n6.l6", 6);
  m = mark();
  await ended("defi.texte.ecris", m, 20000);
  for (const name of ["Écrire avance(3)", "Écrire tourne(gauche)", "Écrire avance(3)"]) await btn(name).click();
  await btn("Lancer le programme").click();
  const compose = await won("retour.bravo.texte", m);
  await shot("I6-ecrire");

  // I7. Apprendre à une machine : un chat mal étiqueté la trompe, puis elle apprend.
  await station(n6(6));
  await sleep(500);
  await openStep(/Leçon 7, .*en cours/, "histoire.n6.l7", 6);
  m = mark();
  await ended("defi.train", m, 20000);
  for (let n = 0; n < 4; n++) await btn("Ce n'est pas un chat.").click();
  const boxI7 = await small("I7-machine");
  await btn("Entraîner la machine").click();
  const fooled = (await ended("train.essai", m, 10000)) && (await ended("retour.train.non", m, 15000));
  await shot("I7-machine-trompee");
  await page.waitForSelector("[data-example=chat]", { timeout: T(10000) });
  await page.locator("[data-example=chat]").click();
  await btn("C'est un chat.").click();
  m = mark();
  await btn("Entraîner la machine").click();
  const learned = fooled && (await won("retour.bravo.train", m));
  await shot("I7-machine-apprend");

  // I8. Vrai ou faux sur Internet.
  await station(n6(7));
  await sleep(500);
  await openStep(/Leçon 8, .*en cours/, "histoire.n6.l8", 6);
  m = mark();
  await ended("defi.infox.1", m, 20000);
  await btn("Je le partage vite à tout le monde.").click();
  const infoxNon = await ended("retour.infox.non", m, 10000);
  await btn("Je vérifie avec un adulte.").click();
  const infox = infoxNon && (await won("retour.infox.bon", m));

  // I9. Le Gardien final : un bloc à moi, une condition, une boucle ; trois chemins. Puis le cœur, puis le diplôme.
  await station(n6(8));
  await sleep(500);
  await openStep(/Le Gardien, .*en cours/, "histoire.n6.gardien", 6);
  m = mark();
  await ended("defi.n6.gardien", m, 20000);
  await btn("Carte répète jusqu'à la pile").click();
  await btn("Carte si un obstacle devant, sinon").click();
  await btn("Mon bloc vole").click();
  await page.getByRole("button", { name: /Poser les cartes ici : Si sinon/ }).click();
  await btn("Carte avance").click();
  const boxI9 = await small("I9-gardien");
  await btn("Lancer le programme").click();
  const guardianGrid = await won("bouton.vert", m, 60000);
  await shot("I9-gardien-gagne");
  await btn("Continuer").click();
  // La deuxième mission du Gardien : la liste du retour.
  m = mark();
  await ended("defi.n6.gardien.liste", m, 20000);
  await btn("Retirer le premier").click();
  for (const name of ["Ajouter la lampe", "Ajouter l'étoile", "Ajouter la pomme"]) await btn(name).click();
  await btn("Parcourir la liste").click();
  const guardian6 = guardianGrid && (await won("retour.bravo.liste", m));
  await btn("Continuer").click();
  await sleep(500);
  m = mark();
  await btn("Continuer").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(20000) });
  const coeur = (await ended("cine.coeur.pouvoir", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("I10-reveal-coeur");
  await btn("Continuer").click();
  await sleep(700);
  // Bitou est complet ; le chef-d'œuvre vient avant le diplôme (§3).
  const pathAfterCoeur = await screen();
  await openStep(/L'atelier, .*en cours/, "histoire.n6.projet", 6);
  m = mark();
  const chef = await ended("atelier.chefdoeuvre", m, 20000);
  for (const name of ["Flèche vers la droite", "Flèche vers le haut"]) { await btn(name).click(); await sleep(120); }
  await btn("Lancer le programme").click();
  await page.getByRole("button", { name: /J'ai fini/ }).click({ timeout: T(20000) });
  await sleep(500);
  m = mark();
  await btn("Continuer").click();
  await page.waitForSelector("[data-screen=diploma]", { timeout: T(10000) });
  const diploma = chef && pathAfterCoeur === "path" && (await ended("diplome", m, 15000)) && (await ended("diplome.imprimer", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("I11-diplome");
  const boxDiploma = await page.evaluate(() => {
    const card = document.querySelector("[data-screen=diploma] ol")?.getBoundingClientRect();
    const buttons = document.querySelector("[data-screen=diploma] [data-spoken-line=diplome]")?.getBoundingClientRect();
    return { listBottom: Math.round(card?.bottom ?? 0), buttonsTop: Math.round(buttons?.top ?? 9999), overlap: !!card && !!buttons && card.bottom > buttons.top };
  });
  await btn("Continuer").click();
  await sleep(700);
  const stage7 = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  report.I_station = { polygons, rewardI, list, guess, network, text, compose, fooled, learned, infox, guardian6, coeur, diploma, stage7, boxes: { boxI1, boxI2, boxI4, boxI5, boxI7, boxI9 }, boxDiploma };
  }

  // ───────── J. La passerelle 1-4 : un élève de CM1 entré à la ville, sa dernière étape, puis Bitou réparé ─────────
  if (FROM <= "J") {
  const P14 = ["p14-l1", "p14-l2", "p14-l3", "p14-l4", "p14-l5"];
  await seed({ v: 1, seen: { discovery: true, firstPile: true }, lessons: L(P14), piles: 2, energy: 3, cauris: 60, placed: 5 });
  await sleep(500);
  m = mark();
  await btn("Réparer Bitou").click();
  await sleep(600);
  const bannerJ = await page.evaluate(() => document.querySelector("[data-screen=path] h1")?.parentElement?.textContent ?? "");
  const nodes = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-node]")].map((n) => [n.dataset.node, n.dataset.nodeState])));
  const pathJ = bannerJ.includes("La ville") && (await ended("chemin.passerelle", m, 15000)) && nodes["p14-l6"] === "current" && nodes["n5-l1"] === "locked";
  await shot("J1-passerelle-chemin");
  await openStep(/Passerelle 6, .*en cours/, "histoire.p14.l6");
  m = mark();
  await ended("defi.n4.jusqua", m, 20000);
  await btn("Carte répète jusqu'à la pile").click();
  await btn("Carte avance").click();
  await btn("Lancer le programme").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(30000) });
  await sleep(400);
  await page.getByRole("button", { name: /Continuer/ }).last().click();
  m = mark();
  await ended("defi.n4.jusqua2", m, 20000);
  await page.getByRole("button", { name: /Carte répète jusqu'à un obstacle/ }).click();
  await btn("Carte avance").click();
  await page.getByRole("button", { name: /Poser les cartes ici : le programme/ }).click();
  await btn("Carte tourne à droite").click();
  await btn("Carte répète jusqu'à la pile").click();
  await btn("Carte avance").click();
  await sleep(500);
  // Programme long, grille au plus petit : la pastille de direction doit
  // rester petite devant Bitou (sur iPhone, elle le cachait tout entier).
  const badgeJ = await page.evaluate(() => {
    const cell = document.querySelector("[data-testid=bitou-cell]")?.parentElement?.getBoundingClientRect();
    const badge = document.querySelector("[data-testid=bitou-cell] [data-heading]")?.getBoundingClientRect();
    const robot = document.querySelector("[data-testid=bitou-cell] img")?.getBoundingClientRect();
    if (!cell || !badge || !robot) return null;
    return { cell: Math.round(cell.width), badge: Math.round(badge.width), robot: Math.round(robot.height) };
  });
  await shot("J1b-grille-petite");
  await btn("Lancer le programme").click();
  await page.waitForSelector("[data-phase=won]", { timeout: T(30000) });
  await sleep(400);
  m = mark();
  await page.getByRole("button", { name: /Continuer/ }).last().click();
  await page.waitForSelector("[data-screen=reward]", { timeout: T(15000) });
  const rewardJ = (await ended("recolte.passerelle", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("J2-passerelle-recolte");
  m = mark();
  await btn("Continuer").click();
  await page.waitForSelector("[data-cinematic-phase=reveal]", { timeout: T(20000) });
  const repairJ = (await ended("cine.couleurs.pouvoir", m, 15000)) && (await ended("bouton.vert", m, 15000));
  await shot("J3-passerelle-reparation");
  await btn("Continuer").click();
  await sleep(800);
  const stageJ = await page.evaluate(() => document.querySelector("[data-bitou-stage]")?.dataset.bitouStage);
  const cityOpen = await page.evaluate(() => document.querySelector("[data-node=n5-l1]")?.dataset.nodeState);
  const storedJ = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}"), KEY);
  await shot("J4-ville-ouverte");
  report.J_passerelle = { pathJ, nodes: { p6: nodes["p14-l6"], n5: nodes["n5-l1"] }, badgeJ, rewardJ, repairJ, stageJ, cityOpen, bridgeSeen: storedJ.seen?.bridge5 === true };
  }

  report.frames500ms = await page.evaluate(() => new Promise((r) => { let c = 0; const t0 = performance.now(); const f = () => { c++; if (performance.now() - t0 > 500) r(c); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  report.mediaErrors = log.filter((e) => e.kind === "error").map((e) => e.key);
  report.distinctVoices = [...new Set(log.filter((e) => e.kind === "ended" && !e.key.includes(":")).map((e) => e.key))].length;
  report.errors = errors;
  await browser.close();
  // La liaison avec l'appareil Android garde Node en vie : on la ferme.
  if (device) await device.close();

  // Ce qui doit être vrai. Tout le reste du rapport est là pour comprendre.
  const r = report;
  const expectations = {
    "le camp dit sa phrase puis le bouton, après un premier toucher": () => r.A1_camp.ok,
    "« L'étoile tombée » joue avec le son": () => !r.A2_decouverte.video.paused && !r.A2_decouverte.video.muted && r.A2_decouverte.video.t > 1,
    "ses trois sous-titres se suivent": () => r.A2_decouverte.captions.join() === "cine.decouverte.1,cine.decouverte.2,cine.decouverte.3",
    "la fin de la cinématique dit quel bouton toucher": () => r.A2_decouverte.ok,
    "l'écran de fin tient sur la dernière image claire": () => Math.abs(r.A2_decouverte.endFrame - 1) < 0.15,
    "« La première pile » dit le nouveau pouvoir": () => r.A3_premiere_pile.ok,
    "le chemin parle": () => r.A4_path.ok,
    "l'histoire de la leçon 1 est dite": () => r.A5_story.ok,
    "les trois défis de la leçon 1 sont dits et gagnés": () => [r.A6_defi1, r.A6_defi2, r.A6_defi3].every((d) => d.said && d.won === "won" && d.vert),
    "la récolte parle": () => r.A7_reward.ok,
    "une réussite fait jaillir l'éclat du jeu et ses confettis": () => [r.A6_defi1, r.A6_defi2, r.A6_defi3].every((d) => d.burst > 3 && d.confetti > 0),
    "à la récolte, les étoiles se posent une à une": () => new Set(r.A7_reward.starDelays).size === 3,
    "la leçon 2 s'ouvre": () => r.A8_back.node2 === "current",
    "Bitou parle, danse et prend une pile": () => r.A9_bitou.idle && r.A9_bitou.danse && r.A9_bitou.pose === "danse" && r.A9_bitou.after.energy !== r.A9_bitou.before.energy,
    "« Oups ! » : le choc est dit, la carte se remplace à sa place, le défi se gagne": () => r.B_oups.choc && r.B_oups.hole === 1 && r.B_oups.won === "won" && r.B_oups.vertB,
    "Bitou glisse entre les cases": () => r.B_oups.moving >= 6 && r.C1_gardien.movingG >= 6,
    "le « Pas à pas » avance d'une case par toucher": () => r.B_pas_a_pas.p1[0] > r.B_pas_a_pas.p0[0] && r.B_pas_a_pas.p2[0] > r.B_pas_a_pas.p1[0],
    "le Gardien est dit et battu": () => r.C1_gardien.storyG && r.C1_gardien.consigneG && r.C1_gardien.vertG,
    "« Debout ! » joue avec le son, puis répare Bitou": () => r.C2_debout.rewardG.ok && !r.C2_debout.video.paused && !r.C2_debout.video.muted && r.C2_debout.pouvoir && r.C2_debout.stage === "2" && r.C2_debout.stored.guardian1,
    "leçon 4 : l'énoncé, chaque image, la fête, puis le bouton vert": () => r.D1_ordre.story4 && r.D1_ordre.consigne4 && r.D1_ordre.vert4a && r.D1_ordre.vert4b,
    "leçon 4 : un essai dans le désordre encourage et garde le début juste": () => r.D1_ordre.retry4 && r.D1_ordre.kept4.join() === "reveil",
    "leçon 8 : la musique joue après l'énoncé, puis la frise entière avec la bonne perle": () => r.D2_motif.consigne8 && r.D2_motif.intro8.join() === "r,b,r,b,r" && r.D2_motif.melody8.join() === "b,r,b,r,b,r,b" && r.D2_motif.vert8a,
    "leçon 8 : une mauvaise couleur est dite sans gronder": () => r.D2_motif.retry8 && r.D2_motif.screen === "reward",
    "l'atelier : Bitou danse, Pio le dit, la récolte donne une pile": () => r.D3_atelier.consigneA && r.D3_atelier.dancing && r.D3_atelier.finiA && r.D3_atelier.rewardA === "recolte.atelier",
    "la capsule : chaque image est dite, puis le verdict, puis la récolte": () => r.D4_citoyen.consigneC && r.D4_citoyen.nonC && r.D4_citoyen.bonC && r.D4_citoyen.rewardC === "recolte.citoyen",
    [serial ? "sur le téléphone, la carte ne passe pas sous le socle" : "sur un écran de 360 × 640, la carte ne passe pas sous le socle"]: () => [r.D1_ordre.box4, r.D2_motif.box8, r.D3_atelier.boxA, r.D4_citoyen.boxC].every((b) => !b.overlap),
    "pays : la carte des pays parle, le marché est ouvert, la station est fermée et Pio le dit": () => r.E1_pays.worldSaid && r.E1_pays.states["2"] === "current" && r.E1_pays.states["1"] === "done" && r.E1_pays.states["6"] === "locked" && r.E1_pays.soon,
    "marché : la carte « répète » fait quatre tours, la charrette ferme les cases": () => r.E2_repete.consigneR && r.E2_repete.times === "4" && r.E2_repete.obstacle === "La charrette" && r.E2_repete.vertR && r.E2_repete.movingR >= 4,
    "marché : compter les flèches et colorier le dessin secret se fêtent": () => r.E3_mini.compte && r.E3_mini.pixel && !r.E3_mini.boxP.overlap,
    "« Le bras retrouvé » joue avec le son, Bitou passe à l'état 3, l'atelier joue ses notes": () => !r.E4_bras_atelier.video.paused && !r.E4_bras_atelier.video.muted && r.E4_bras_atelier.pouvoirB && r.E4_bras_atelier.stage3 === "3" && r.E4_bras_atelier.notes4.join() === "y,b,r,g",
    "fleuve : prédire l'arrivée, donner les réactions, deux programmes ensemble": () => r.F_fleuve.predict && r.F_fleuve.event && r.F_fleuve.duo && !r.F_fleuve.boxF1.overlap && !r.F_fleuve.boxF3.overlap,
    "fleuve : le Gardien se passe en sautant, « Plus une bosse » répare Bitou (état 4)": () => r.F_fleuve.guardian3 && r.F_fleuve.bosse && r.F_fleuve.stage4 === "4",
    "forêt : un seul programme traverse les trois forêts, l'une après l'autre": () => r.G_foret.variants,
    "forêt : mon premier jeu se règle puis se gagne en attrapant les boulons": () => r.G_foret.catchWon,
    "forêt : le Gardien général passe ses trois chemins, « Les couleurs » répare Bitou (état 5)": () => r.G_foret.guardian4 && r.G_foret.couleurs && r.G_foret.stage5 === "5" && !r.G_foret.boxG.overlap,
    "ville : la tortue refait le carré, « Prêt à décoller » répare Bitou (état 6)": () => r.H_ville.turtle && !r.H_ville.boxH1.overlap && !r.H_ville.video.paused && !r.H_ville.video.muted && r.H_ville.decollage && r.H_ville.stage6 === "6",
    "station : le bloc polygone dessine les trois figures, puis la récolte": () => r.I_station.polygons.length === 3 && r.I_station.polygons.every(Boolean) && r.I_station.rewardI,
    "station : la liste, le nombre deviné, le plus court chemin et son piège": () => r.I_station.list && r.I_station.guess && r.I_station.network,
    "station : le texte se change, puis s'écrit au clavier de mots": () => r.I_station.text && r.I_station.compose,
    "station : la machine se trompe avec un mauvais exemple, puis apprend": () => r.I_station.fooled && r.I_station.learned,
    "station : vrai ou faux sur Internet, sans gronder": () => r.I_station.infox,
    "station : le Gardien final (trois chemins, puis la liste) est battu, le cœur répare Bitou (état 7), le chef-d'œuvre, puis le diplôme parle": () => r.I_station.guardian6 && r.I_station.coeur && r.I_station.diploma && r.I_station.stage7 === "7" && !r.I_station.boxDiploma.overlap,
    [serial ? "station : sur le téléphone, rien ne passe sous le socle" : "station : sur un écran de 360 × 640, rien ne passe sous le socle"]: () => Object.values(r.I_station.boxes).every((b) => !b.overlap),
    "passerelle : l'élève entré à la ville commence par la passerelle, Pio la présente, la ville attend": () => r.J_passerelle.pathJ,
    "grille rétrécie : la pastille de direction reste petite et Bitou reste visible dans sa case": () =>
      !!r.J_passerelle.badgeJ && r.J_passerelle.badgeJ.badge <= r.J_passerelle.badgeJ.cell * 0.45 && r.J_passerelle.badgeJ.robot >= r.J_passerelle.badgeJ.cell * 0.6,
    "passerelle : la dernière étape se gagne, se récolte, puis « Les couleurs » met Bitou à l'état 5 et ouvre la ville": () =>
      r.J_passerelle.rewardJ && r.J_passerelle.repairJ && r.J_passerelle.stageJ === "5" && r.J_passerelle.cityOpen === "current" && r.J_passerelle.bridgeSeen,
    "aucun fichier son ou vidéo en erreur": () => r.mediaErrors.length === 0,
    "aucune erreur dans la console": () => r.errors.length === 0,
  };
  // Une attente qui lit une section sautée (--from) ne compte pas : elle est
  // « sautée ». On le sait en relisant la fonction : elle ne nomme que des
  // clés du rapport absentes. Une erreur dans une section jouée reste un échec.
  const sectionsOf = (check) => [...String(check).matchAll(/r\.([A-Z]\d?_?\w*)/g)].map((match) => match[1]);
  const verdicts = Object.entries(expectations).map(([name, check]) => {
    try {
      return [name, check() ? "ok" : "fail"];
    } catch (error) {
      const read = sectionsOf(check);
      const skipped = FROM > "A" && read.length > 0 && read.some((key) => !(key in report));
      return [name, skipped ? "skip" : `fail (${String(error).slice(0, 80)})`];
    }
  });
  const failed = verdicts.filter(([, verdict]) => verdict.startsWith("fail")).map(([name]) => name);
  console.log(JSON.stringify({ ...report, captures: SHOTS, failed }, null, 1));
  for (const [name, verdict] of verdicts) console.error(`${verdict === "ok" ? "ok   " : verdict === "skip" ? "saut " : "ÉCHEC"} ${name}`);
  process.exit(failed.length > 0 ? 1 : 0);
})().catch((e) => { console.log(JSON.stringify(report, null, 1)); console.error("ÉCHEC", String(e).slice(0, 500)); console.error("derniers sons", JSON.stringify(log.slice(-6))); process.exit(1); });
