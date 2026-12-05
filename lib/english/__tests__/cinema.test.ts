import { describe, expect, it } from "vitest";
import { ENGLISH_CURRICULUM, getLesson } from "@/convex/english/curriculum";
import { endsStage, travelBefore } from "../cinema";

describe("les cinématiques du voyage", () => {
  it("fait voler Pio de chez lui à la Gambie avant la toute première leçon", () => {
    expect(travelBefore(ENGLISH_CURRICULUM[0])).toEqual({ from: "home", to: 1 });
  });

  it("fait voler Pio d'un pays au suivant à la première leçon d'une étape", () => {
    const ghana = ENGLISH_CURRICULUM.find((lesson) => lesson.stage === 2);
    const nigeria = ENGLISH_CURRICULUM.find((lesson) => lesson.stage === 3);
    expect(travelBefore(ghana!)).toEqual({ from: 1, to: 2 });
    expect(travelBefore(nigeria!)).toEqual({ from: 2, to: 3 });
  });

  it("emmène à Londres avant la fête de Londres, et nulle part ailleurs au milieu d'une étape", () => {
    expect(travelBefore(getLesson("en3-2-fete-londres")!)).toEqual({ from: 3, to: "london" });
    expect(travelBefore(getLesson("en3-1-fete-londres")!)).toEqual({ from: 3, to: "london" });
    expect(travelBefore(ENGLISH_CURRICULUM[5])).toBeNull();
  });

  it("pose un tampon à la dernière leçon d'un pays, et la finale à la toute dernière", () => {
    const lastOfGambia = ENGLISH_CURRICULUM.filter((lesson) => lesson.stage === 1).at(-1)!;
    expect(endsStage(lastOfGambia)).toBe("stamp");
    expect(endsStage(ENGLISH_CURRICULUM.at(-1)!)).toBe("finale");
    expect(endsStage(ENGLISH_CURRICULUM[3])).toBeNull();
  });
});
