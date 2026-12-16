import { describe, it, expect } from "vitest";
import bank from "../src/data/questions.json";
import { matchesAnswer, pointsFor, hintFor, demoQuestions } from "../src/quiz";
describe("quiz rules", () => {
  it("normalizes accents, punctuation, articles and spacing", () => {
    expect(matchesAnswer(" THE  blue whale! ", demoQuestions[2])).toBe(true);
    expect(matchesAnswer("Páris", demoQuestions[0])).toBe(true);
  });
  it("accepts small typos and transpositions but not short guesses or numbers", () => {
    expect(matchesAnswer("Prais", demoQuestions[0])).toBe(true);
    expect(matchesAnswer("Mar", demoQuestions[1])).toBe(false);
    expect(matchesAnswer("1991", { ...demoQuestions[0], answer: "1990" })).toBe(
      false,
    );
    expect(matchesAnswer("London", demoQuestions[0])).toBe(false);
  });
  it("awards 50–100 points based on elapsed time", () => {
    expect([0, 2000, 5000, 8000, 10000].map(pointsFor)).toEqual([
      100, 90, 75, 60, 50,
    ]);
  });
  it("only reveals the first letter of each answer word", () =>
    expect(hintFor("Blue whale")).toBe("B _ _ _   w _ _ _ _"));
  it("ships 1,000 unique questions", () => {
    expect(bank).toHaveLength(1000);
    expect(new Set(bank.map((q) => q.question.toLowerCase())).size).toBe(1000);
    expect(bank.every((q) => q.answer && q.question && q.category)).toBe(true);
  });
});
