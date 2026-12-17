import { writeFile } from "node:fs/promises";
const categories = [
  "animals",
  "general",
  "geography",
  "history",
  "science-technology",
  "world",
];

// Some items in the source are filed under broader, unrelated categories.
const excludedTopics = [
  /\b(?:games?|gaming|gamers?|arcade|consoles?|playstation|xbox|nintendo|sega|atari|pokemon|pokémon|pac[ -]?man|tetris|minecraft|fortnite|super mario|zelda|sonic the hedgehog|dungeons (?:and|&) dragons|chess|checkers|scrabble|monopoly|backgammon|bingo|poker|blackjack|solitaire|mahjong|dominoes|roulettes?|casinos?|lottery|crosswords?|sudoku|gambling|jeopardy)\b/i,
  /\b(?:olympics?|olympiads?|olympian|super bowl|world cup|fifa|uefa|nba|nfl|nhl|mlb|touchdowns?|quarterbacks?|home runs?|(?:base|foot|basket|volley|soft)ball|soccer|hockey|rugby|cricket matches?|tennis|golf|wimbledon|premier league|grand slam|hat tricks?|playoffs)\b/i,
  /\b(?:world series|little league|(?:major|minor|american|national) leagues?|pro bowl|heisman|professional (?:teams?|players?)|field goals?|linebackers?|wide receivers?|shortstops?|innings?|outfield|batting averages?|bases loaded|tampa bay (?:\(devil\) )?rays|(?:brooklyn|los angeles) dodgers|dodgers|yankees|red sox|white sox|steelers|packers|49ers|seahawks|babe ruth|jackie robinson|michael jordan|tom brady|joe montana|peyton manning|patrick mahomes)\b/i,
  /\b(?:literature|literary|novels?|novelists?|novellas?|fiction|fictional books?|books?|authors?|poems?|poets?|poetry|sonnets?|short stor(?:y|ies)|fairy tales?|storybooks?|playwrights?|fables?|comic strips?|comic books?|manga|shakespeare|sherlock holmes|harry potter|the hobbit|lord of the rings|snoopy|dr\.? seuss|austen|charles dickens|mark twain|hemingway|stephen king|tolkien|cervantes)\b/i,
  /\b(?:music(?:al|ians?|ally)?|songs?|songwriters?|singers?|singing|sang|sung|vocals?|vocalists?|albums?|singles chart|record labels?|grammys?|lyrics|orchestras?|symphon(?:y|ies)|composers?|concert(?:s|os?)?|opera(?:s|tic)?|choirs?|melod(?:y|ies)|hymns?|anthems?|rock bands?|pop bands?|jazz|hip[ -]?hop|music bands?|guitar(?:s|ists?)?|pianos?|pianists?|violins?|violinists?|beethoven|mozart|the beatles|elvis(?: presley)?)\b/i,
  /\b(?:dice|card decks?|decks? of cards|\d+[- ]card decks?|playing cards|billiards|snooker|sports?|athletes?|tournaments?|woodwinds?|flutes?|clarinets?|trumpets?|saxophones?|harmonicas?|played keyboards|soundtracks?|the beach boys|beach boys|hit singles?|top [01]?\d hits|bestsellers?|story of atlantis|round table|king arthur|the art of war|accord(?:ing|s) to the bible|the bibles?|old testament|new testament|lorax)\b/i,
  // Screen trivia can reintroduce adaptations, game characters, or music acts.
  /\b(?:movies?|cinema|sitcoms?|films?|television|tv (?:shows?|series)|cartoons?|looney tunes|disney|screenplays?|actors?|actress(?:es)?|animated series|super[ -]?hero(?:es)?|fictional|shakespearean|star trek|the terminator|batman|james bond|marvel comics|dc comics|rita mae brown)\b/i,
];

const nicheDetails =
  /\b(?:first name|middle name|maiden name|nickname|model (?:number|of)|serial numbers?|catalog(?:ue)? numbers?|release dates?|episodes?|the survey|according to a (?:survey|poll|study)|world statistics|special editions|how many times|maximum amount of memory|state (?:tree|bird|flower|motto)|fear of|odd one out)\b/i;

function questionPriority({ question, answer }) {
  // Favor concise prompts over exact figures or date-specific trivia.
  const numericAnswer = /^\W*\d/.test(answer) ? 70 : 0;
  const datedDetail = /\b(?:in|during|on) (?:18|19|20)\d{2}\b/i.test(question)
    ? 30
    : 0;
  return question.length + answer.length + numericAnswer + datedDetail;
}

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
      excludedTopics.some((topic) => topic.test(`${question} ${answer}`)) ||
      nicheDetails.test(question) ||
      /^which\b[^?]*\b(?:is|are|was|were|has|have|did) not\b/i.test(question) ||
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
  items.sort((a, b) => questionPriority(a) - questionPriority(b));
  // Give general knowledge 350 questions and each other category 130.
  const count = category === "general" ? 350 : 130;
  if (items.length < count)
    throw new Error(`${category}: insufficient questions`);
  groups.push(items.slice(0, count));
  console.log(category, items.length);
}
const result = groups.flat();
await writeFile(
  "src/data/questions.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(`Saved ${result.length} unique questions.`);
