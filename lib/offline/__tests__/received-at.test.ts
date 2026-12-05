import { describe, expect, it } from "vitest";
import { receivedAtFor } from "../engine";

/**
 * QUAND UNE ENTRÉE DU JOURNAL PEUT S'OUBLIER : quand le paquet qui la reflète
 * est arrivé après son accusé de réception. Une leçon de « Code avec Pio »
 * compte dans deux paquets (le module, et la mission du jour du paquet
 * principal) : elle attend les deux.
 */
describe("receivedAtFor", () => {
  const data = { arabicReceivedAt: 10, codingReceivedAt: 300, snapshotReceivedAt: 200 };

  it("une leçon de code attend le plus ancien des deux paquets", () => {
    expect(receivedAtFor("codingLesson", data)).toBe(200);
    expect(receivedAtFor("codingLesson", { ...data, snapshotReceivedAt: 500 })).toBe(300);
  });

  it("une cinématique vue ou une pile donnée ne dépendent que du paquet du module", () => {
    expect(receivedAtFor("codingSeen", data)).toBe(300);
    expect(receivedAtFor("codingPile", data)).toBe(300);
  });

  it("l'arabe suit son paquet, le reste le paquet principal", () => {
    expect(receivedAtFor("arabicAttempt", data)).toBe(10);
    expect(receivedAtFor("soundEnabled", data)).toBe(200);
  });
});
