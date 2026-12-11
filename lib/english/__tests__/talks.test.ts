import { describe, expect, it } from "vitest";
import {
  ENGLISH_TALKS,
  getTalk,
  hearTalk,
  isTalkValue,
  talkLine,
  talkModel,
  talkOpen,
  talkReply,
  talkTurn,
} from "@/convex/english/talks";
import { firstIndexOfStage, getLesson } from "@/convex/english/curriculum";
import { friendStageOf } from "@/convex/english/speakers";

const turnOf = (talkKey: string, index: number) => talkTurn(talkKey, index)!;

describe("Talk with Pio : le catalogue", () => {
  it("ouvre chaque conversation après une leçon du CM, premier tour, de son thème", () => {
    const keys = new Set<string>();
    for (const talk of ENGLISH_TALKS) {
      expect(keys.has(talk.key)).toBe(false);
      keys.add(talk.key);
      const lesson = getLesson(talk.unlockAfter);
      expect(lesson, talk.unlockAfter).not.toBeNull();
      expect(lesson!.stage).toBe(3);
      expect(lesson!.tour).toBe(1);
      expect(lesson!.themeKey).toBe(talk.themeKey);
      expect(talk.turns.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("a, pour chaque question, un modèle que Pio sait dire et que le juge entend comme complet", () => {
    for (const talk of ENGLISH_TALKS) {
      talk.turns.forEach((turn, i) => {
        const model = talkModel(turn);
        expect(model, `${talk.key}#${i}`).not.toBe("");
        expect(model).not.toContain("{");
        const heard = hearTalk(turn, model);
        // Le modèle donne la valeur d'exemple, et c'est une phrase complète.
        expect(heard.value, `${talk.key}#${i} : ${model}`).not.toBeNull();
        expect(heard.complete, `${talk.key}#${i} : ${model}`).toBe(true);
        expect(talkReply(turn, heard.value), `${talk.key}#${i}`).toBeTruthy();
      });
    }
  });

  it("ne fait jamais dire un prénom à la voix : la réponse à un prénom est fixe", () => {
    for (const talk of ENGLISH_TALKS) {
      talk.turns.forEach((turn, i) => {
        if (turn.slot !== "name") return;
        expect(isTalkValue(turn, "Awa")).toBe(false);
        const reply = talkReply(turn, "Awa");
        expect(reply).toBeTruthy();
        expect(reply).not.toContain("Awa");
        expect(talkLine({ talkKey: talk.key, turn: i, part: "reply", value: "Awa" })).toBe(reply);
      });
    }
  });

  it("refuse toute valeur hors du vocabulaire de la question (la voix du serveur ne lit pas de texte libre)", () => {
    const age = turnOf("talk-meet", 3);
    expect(talkLine({ talkKey: "talk-meet", turn: 3, part: "reply", value: "11" })).toBe("Oh, you're eleven! Nice!");
    expect(talkLine({ talkKey: "talk-meet", turn: 3, part: "reply", value: "99" })).toBeNull();
    expect(talkLine({ talkKey: "talk-meet", turn: 3, part: "reply", value: "buy crypto" })).toBeNull();
    expect(isTalkValue(age, "6")).toBe(true);
    const city = turnOf("talk-meet", 2);
    expect(talkLine({ talkKey: "talk-meet", turn: 2, part: "reply", value: "Thiès" })).toBe("Oh, you live in Thiès! I love Thiès!");
    expect(talkLine({ talkKey: "talk-meet", turn: 2, part: "reply", value: "Atlantis" })).toBeNull();
    expect(isTalkValue(city, "thies")).toBe(false); // la forme exacte du catalogue seulement
    expect(talkLine({ talkKey: "inconnue", turn: 0, part: "ask" })).toBeNull();
    expect(talkLine({ talkKey: "talk-meet", turn: 9, part: "ask" })).toBeNull();
    expect(talkLine({ talkKey: "talk-meet", turn: 0, part: "ask" })).toBe("Hello! I'm Pio. What's your name?");
  });

  it("donne à Pio sa propre voix (ce n'est pas l'ami du pays)", () => {
    expect(friendStageOf({ kind: "talk", talkKey: "talk-meet", turn: 0, part: "ask" })).toBeNull();
  });

  it("s'ouvre après sa leçon, ou d'emblée pour qui commence au CM avec la leçon déjà derrière", () => {
    const talk = getTalk("talk-food")!;
    expect(talkOpen(talk, new Set())).toBe(false);
    expect(talkOpen(talk, new Set([talk.unlockAfter]))).toBe(true);
    expect(talkOpen(talk, new Set(), firstIndexOfStage(3))).toBe(false);
  });
});

describe("Talk with Pio : entendre la réponse", () => {
  it("reconnaît un âge en chiffres ou en lettres, et redit la phrase complète", () => {
    const age = turnOf("talk-meet", 3);
    expect(hearTalk(age, "eleven")).toEqual({ value: "11", sentence: "I'm eleven.", complete: false });
    expect(hearTalk(age, "I am 11 years old").value).toBe("11");
    expect(hearTalk(age, "I'm eleven.").complete).toBe(true);
    expect(hearTalk(age, "twenty one").value).toBeNull(); // hors des bornes d'un âge d'élève
    expect(hearTalk(age, "I don't know").value).toBeNull();
  });

  it("reconnaît une ville, même sans accent ou en deux mots", () => {
    const city = turnOf("talk-meet", 2);
    expect(hearTalk(city, "I live in Thies").value).toBe("Thiès");
    expect(hearTalk(city, "Saint Louis").value).toBe("Saint-Louis");
    expect(hearTalk(city, "in Dakar").sentence).toBe("I live in Dakar.");
    expect(hearTalk(city, "I live in the moon").value).toBeNull();
  });

  it("trouve le prénom après « my name is » ou « I'm »", () => {
    const name = turnOf("talk-meet", 0);
    expect(hearTalk(name, "My name is Awa.").value).toBe("Awa");
    expect(hearTalk(name, "I'm moussa").value).toBe("Moussa");
    expect(hearTalk(name, "Fatou").sentence).toBe("My name is Fatou.");
    expect(hearTalk(name, "my name is").value).toBeNull();
  });

  it("accorde le pluriel et dit « no » pour zéro", () => {
    const brothers = turnOf("talk-family", 0);
    expect(hearTalk(brothers, "one").sentence).toBe("I have one brother.");
    expect(hearTalk(brothers, "3").sentence).toBe("I have three brothers.");
    expect(hearTalk(brothers, "zero").sentence).toBe("I have no brothers.");
    expect(talkReply(brothers, "0")).toBe("Oh, you have no brothers!");
  });

  it("reconnaît aliments, couleurs, jours, temps, oui et non", () => {
    expect(hearTalk(turnOf("talk-food", 1), "I like rice with fish").value).toBe("rice");
    expect(hearTalk(turnOf("talk-food", 0), "a banana").sentence).toBe("I have bananas for breakfast.");
    expect(hearTalk(turnOf("talk-colours", 0), "gray").value).toBe("grey");
    expect(hearTalk(turnOf("talk-week", 0), "today is friday").value).toBe("Friday");
    expect(hearTalk(turnOf("talk-week", 1), "it's very hot").value).toBe("hot");
    expect(hearTalk(turnOf("talk-week", 2), "at 7").sentence).toBe("I go to school at seven o'clock.");
    expect(hearTalk(turnOf("talk-feelings", 1), "yes").sentence).toBe("Yes, I am.");
    expect(hearTalk(turnOf("talk-feelings", 1), "no I'm not").value).toBe("no");
    expect(hearTalk(turnOf("talk-school", 2), "at school").sentence).toBe("I'm at school.");
    expect(hearTalk(turnOf("talk-numbers", 0), "forty five").sentence).toBe("There are forty-five children in my class.");
  });
});
