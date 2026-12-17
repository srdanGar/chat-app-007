import { describe, it, expect } from "vitest";
import bank from "../src/data/questions.json";
import {
  matchesAnswer,
  pointsFor,
  hintFor,
  demoQuestions,
  roomCode,
} from "../src/quiz";
describe("quiz rules", () => {
  it("normalizes accents, punctuation, articles and spacing", () => {
    expect(matchesAnswer(" THE  blue whale! ", demoQuestions[2])).toBe(true);
    expect(matchesAnswer("Páris", demoQuestions[0])).toBe(true);
  });
  it("accepts small typos but not short guesses or incorrect numbers", () => {
    expect(matchesAnswer("Prais", demoQuestions[0])).toBe(true);
    expect(matchesAnswer("Mar", demoQuestions[1])).toBe(false);
    expect(matchesAnswer("1991", { ...demoQuestions[0], answer: "1990" })).toBe(
      false,
    );
    expect(matchesAnswer("London", demoQuestions[0])).toBe(false);
  });
  it("awards 50–100 points over the full 20 seconds", () => {
    expect([0, 4000, 10000, 16000, 20000].map(pointsFor)).toEqual([
      100, 90, 75, 60, 50,
    ]);
  });
  it("only reveals the first letter of each answer word initially", () => {
    expect(hintFor("Blue whale")).toBe("B _ _ _   w _ _ _ _");
  });
  it("leaves 1–3 letters missing in the final hint and preserves earlier letters", () => {
    for (const answer of ["Paris", "Blue whale", "Cocker Spaniel", "Io"]) {
      const first = hintFor(answer),
        final = hintFor(answer, 2);
      expect((final.match(/_/g) ?? []).length).toBeGreaterThan(0);
      expect((final.match(/_/g) ?? []).length).toBeLessThanOrEqual(3);
      expect((final.match(/_/g) ?? []).length).toBeLessThanOrEqual(
        (first.match(/_/g) ?? []).length,
      );
      [...first].forEach((letter, i) => {
        if (letter !== "_") expect(final[i]).toBe(letter);
      });
    }
  });
  it("allows only the two fixed rooms", () => {
    expect(roomCode("Demo")).toBe("DEMO");
    expect(roomCode("QuizRoom")).toBe("QUIZROOM");
    expect(roomCode(null)).toBe("QUIZROOM");
    expect(roomCode("FRIDAY")).toBe(null);
  });
  it("ships 1,200 unique short-answer questions with dedicated regional categories", () => {
    expect(bank).toHaveLength(1200);
    const categoryCounts = new Map<string, number>();
    for (const { category } of bank) {
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }
    expect(Object.fromEntries(categoryCounts)).toEqual({
      animals: 130,
      croatia: 40,
      europe: 60,
      general: 300,
      geography: 130,
      history: 110,
      "science technology": 150,
      serbia: 40,
      world: 240,
    });
    for (const q of bank) {
      expect(hintFor(q.answer)).toContain("_");
      const missing = (hintFor(q.answer, 2).match(/_/g) ?? []).length;
      expect(missing).toBeGreaterThan(0);
      expect(missing).toBeLessThanOrEqual(3);
    }
    expect(new Set(bank.map((q) => q.question.toLowerCase())).size).toBe(
      bank.length,
    );
    expect(bank.every((q) => q.answer && q.question && q.category)).toBe(true);
    expect(
      bank.every(
        (q) => q.answer.split(/\s+/).length <= 3 && q.answer.length <= 24,
      ),
    ).toBe(true);
    expect(
      bank.filter((q) => q.answer.split(/\s+/).length === 1).length,
    ).toBeGreaterThan(500);
  });
  it("accepts local spellings and common transliterations in regional answers", () => {
    const gorge = bank.find((q) => q.id === "curated-serbia-19");
    const cathedral = bank.find((q) => q.id === "curated-croatia-11");
    expect(gorge && matchesAnswer("Djerdap", gorge)).toBe(true);
    expect(cathedral && matchesAnswer("Sibenik", cathedral)).toBe(true);
  });
});
