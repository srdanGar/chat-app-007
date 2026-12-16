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
      answer.length > 55 ||
      question.length > 220 ||
      answer.length < 3 ||
      /which of|following|these|pictured|shown|this (?:photo|picture)|all of|none of|above|true or false|when was|what year|current|today|as of|finish the|complete the|lyrics|this song|this word/i.test(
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
  groups.push(items);
  console.log(category, items.length);
}
const result = [];
for (let i = 0; result.length < 1000; i++) {
  let added = false;
  for (const group of groups)
    if (group[i] && result.length < 1000) {
      result.push(group[i]);
      added = true;
    }
  if (!added) throw new Error("Insufficient questions");
}
await writeFile(
  "src/data/questions.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(`Saved ${result.length} unique questions.`);
