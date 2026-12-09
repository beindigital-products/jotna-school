import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BITOU_STAGES,
  BOLT_SRC,
  CINEMATICS,
  PILE_SRC,
  SFX_NAMES,
  STONE_SRC,
  bitouSrc,
  captionAt,
  sfxSrc,
} from "@/lib/coding/assets";
import {
  CONSIGNE_KEYS,
  bravoKey,
  consigneAudioSrc,
  consigneText,
  isBitouLine,
} from "@/lib/coding/consignes";

/** Le fichier du site derrière une adresse `/…`. */
const file = (src: string) => path.join(process.cwd(), "public", src);

/** Un fichier présent ET non vide : un son de zéro octet se « joue » en silence. */
function expectAsset(src: string) {
  expect(existsSync(file(src)), `${src} manque`).toBe(true);
  expect(statSync(file(src)).size, `${src} est vide`).toBeGreaterThan(500);
}

describe("la voix : aucune phrase sans son fichier", () => {
  it.each(CONSIGNE_KEYS)("%s a son fichier son", (key) => {
    expect(consigneText(key).length).toBeGreaterThan(3);
    expectAsset(consigneAudioSrc(key));
  });

  it("sépare les phrases de Bitou de celles de Pio", () => {
    expect(isBitouLine("bitou.joie")).toBe(true);
    expect(isBitouLine("bitou.fiche")).toBe(false);
    expect(isBitouLine("defi.programme")).toBe(false);
  });

  it("fait tourner les bravos sans hasard", () => {
    expect([0, 1, 2, 3].map(bravoKey)).toEqual([
      "retour.bravo.1",
      "retour.bravo.2",
      "retour.bravo.3",
      "retour.bravo.1",
    ]);
  });
});

describe("les images et les bruitages", () => {
  it("chaque état de Bitou a son image", () => {
    for (const stage of BITOU_STAGES) expectAsset(bitouSrc(stage));
  });

  it("les poses de jeu existent pour l'état du niveau 1, et retombent sur l'image debout ailleurs", () => {
    for (const pose of ["joie", "curieux", "danse"] as const) {
      expectAsset(bitouSrc(1, pose));
      expect(bitouSrc(2, pose)).toBe(bitouSrc(2));
    }
    expect(bitouSrc(1, "joie")).not.toBe(bitouSrc(1));
  });

  it("la pile, le boulon et la pierre ont leur image", () => {
    for (const src of [PILE_SRC, BOLT_SRC, STONE_SRC]) expectAsset(src);
  });

  it.each(SFX_NAMES)("le bruitage %s existe", (name) => {
    expectAsset(sfxSrc(name));
  });
});

describe("les cinématiques", () => {
  it.each(Object.values(CINEMATICS))(
    "$id a sa vidéo, son affiche et des sous-titres parlés",
    (cinematic) => {
      expectAsset(cinematic.video);
      expectAsset(cinematic.poster);
      expect(cinematic.captions[0].at).toBe(0);
      for (const caption of cinematic.captions) {
        expectAsset(consigneAudioSrc(caption.key));
      }
      if (cinematic.reveal) {
        expectAsset(consigneAudioSrc(cinematic.reveal.power));
        expect(cinematic.reveal.after).toBe(cinematic.reveal.before + 1);
      }
    },
  );

  it("choisit le sous-titre selon la seconde de la vidéo", () => {
    const discovery = CINEMATICS.decouverte;

    expect(captionAt(discovery, 0)).toBe("cine.decouverte.1");
    expect(captionAt(discovery, 4.9)).toBe("cine.decouverte.1");
    expect(captionAt(discovery, 5)).toBe("cine.decouverte.2");
    expect(captionAt(discovery, 14)).toBe("cine.decouverte.3");
  });
});
