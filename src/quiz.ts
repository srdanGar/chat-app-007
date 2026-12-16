export interface Question {
  id: string;
  category: string;
  question: string;
  answer: string;
  aliases?: string[];
}

export const ANSWER_MS = 20_000;
export const RESULTS_MS = 10_000;
export const FIRST_HINT_MS = 5_000;
export const SECOND_HINT_MS = 15_000;
export function roomCode(value: string | null): "DEMO" | "QUIZROOM" | null {
  const code = (value ?? "QUIZROOM").toUpperCase();
  return code === "DEMO" || code === "QUIZROOM" ? code : null;
}

export const demoQuestions: Question[] = [
  {
    id: "demo-1",
    category: "Geography",
    question: "What is the capital of France?",
    answer: "Paris",
  },
  {
    id: "demo-2",
    category: "Science",
    question: "Which planet is known as the Red Planet?",
    answer: "Mars",
  },
  {
    id: "demo-3",
    category: "Nature",
    question: "What is the largest animal on Earth?",
    answer: "Blue whale",
    aliases: ["the blue whale"],
  },
];

export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/^(the|a|an)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Small, conservative edit tolerance. Numbers and short answers must match exactly.
export function matchesAnswer(guess: string, question: Question): boolean {
  const input = normalize(guess);
  return [question.answer, ...(question.aliases ?? [])].some((answer) => {
    const target = normalize(answer);
    if (input === target) return true;
    if (Math.min(input.length, target.length) < 5 || /\d/.test(input + target))
      return false;
    const limit = target.length >= 12 ? 2 : 1;
    if (Math.abs(input.length - target.length) > limit) return false;
    const rows = Array.from({ length: input.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= target.length; j++) rows[0][j] = j;
    for (let i = 1; i <= input.length; i++)
      for (let j = 1; j <= target.length; j++) {
        rows[i][j] = Math.min(
          rows[i - 1][j] + 1,
          rows[i][j - 1] + 1,
          rows[i - 1][j - 1] + (input[i - 1] === target[j - 1] ? 0 : 1),
        );
        if (
          i > 1 &&
          j > 1 &&
          input[i - 1] === target[j - 2] &&
          input[i - 2] === target[j - 1]
        )
          rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    return rows[input.length][target.length] <= limit;
  });
}

export const pointsFor = (elapsedMs: number) =>
  Math.max(50, Math.min(100, Math.round(100 - (50 * elapsedMs) / ANSWER_MS)));
export function hintFor(answer: string, stage: 1 | 2 = 1): string {
  const words = answer.trim().split(/\s+/);
  const chars = [...words.join(" ")];
  const candidates = chars.flatMap((c, i) =>
    /[\p{L}\p{N}]/u.test(c) && i > 0 && chars[i - 1] !== " " ? [i] : [],
  );
  const missing = Math.min(
    3,
    Math.max(1, Math.ceil(candidates.length / 5)),
    candidates.length,
  );
  const hidden = new Set(
    Array.from(
      { length: missing },
      (_, i) =>
        candidates[Math.floor(((i + 0.5) * candidates.length) / missing)],
    ),
  );
  let position = 0;
  return words
    .map((word) => {
      const hint = [...word]
        .map((c, i) => {
          const index = position++;
          return stage === 2
            ? hidden.has(index)
              ? "_"
              : c
            : i === 0 || !/[\p{L}\p{N}]/u.test(c)
              ? c
              : "_";
        })
        .join(" ");
      position++;
      return hint;
    })
    .join("   ");
}
