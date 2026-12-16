import { writeFile } from "node:fs/promises";
const categories = [
  "animals",
  "general",
  "geography",
  "history",
  "literature",
  "music",
  "science-technology",
  "sports",
  "world",
  "video-games",
];
const clean = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]*>/g, "")
    .trim();
const seen = new Set(),
  groups = [];
for (const category of categories) {
  const response = await fetch(
    `https://raw.githubusercontent.com/uberspot/OpenTriviaQA/master/categories/${category}`,
  );
  if (!response.ok) throw new Error(`${category}: ${response.status}`);
  const items = [];
  for (const block of (await response.text()).split(/^#Q /m).slice(1)) {
    const lines = block.split(/\r?\n/),
      question = clean(lines[0]),
      answer = clean((lines.find((l) => l.startsWith("^ ")) ?? "").slice(2));
    if (
      !question.endsWith("?") ||
      question.length < 25 ||
      !answer ||
      answer.length > 24 ||
      answer.split(/\s+/).length > 3 ||
      question.length > 220 ||
      answer.length < 2 ||
      (answer.match(/[a-z0-9]/gi) ?? []).length < 2 ||
      answer
        .split(/\s+/)
        .every((word) => (word.match(/[a-z0-9]/gi) ?? []).length < 2) ||
      /which of|following|these|pictured|shown|this (?:photo|picture)|all of|none of|above|true or false|when was|what year|current|today|nowadays|as of|finish the|complete the|lyrics|this song|this word/i.test(
        question + " " + answer,
      ) ||
      /^(true|false|yes|no)$/i.test(answer) ||
      seen.has(question.toLowerCase())
    )
      continue;
    seen.add(question.toLowerCase());
    items.push({
      id: `${category}-${items.length + 1}`,
      category: category.replace(/-/g, " "),
      question,
      answer,
    });
  }
  // Prefer one- and two-word answers while retaining all ten categories.
  items.sort(
    (a, b) =>
      Math.min(a.answer.split(/\s+/).length, 2) -
        Math.min(b.answer.split(/\s+/).length, 2) ||
      a.answer.length - b.answer.length,
  );
  groups.push(items);
  console.log(category, items.length);
}
const result = [];
const quotas = { 1: 700, 2: 250, 3: 50 };
const counts = { 1: 0, 2: 0, 3: 0 };
for (let i = 0; result.length < 1000; i++) {
  let added = false;
  for (const group of groups)
    if (group[i] && result.length < 1000) {
      const words = group[i].answer.split(/\s+/).length;
      if (counts[words] < quotas[words]) {
        result.push(group[i]);
        counts[words]++;
      }
      added = true;
    }
  if (!added)
    throw new Error("Insufficient questions for the short-answer quotas");
}
await writeFile(
  "src/data/questions.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(`Saved ${result.length} unique questions.`);
