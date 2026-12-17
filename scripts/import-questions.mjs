import { writeFile } from "node:fs/promises";
import { curatedQuestions } from "./curated-questions.mjs";

const categoryCounts = {
  animals: 130,
  general: 250,
  geography: 130,
  history: 110,
  "science-technology": 150,
  world: 240,
};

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

const excludedUsTopics = [
  /\b(?:U\.?\s*S\.?\s*A?\.?|USA)(?![\w])/,
  /\b(?:united states|white house|state of the union|state capitals?|state flag|state motto|state dinosaur|state gemstone|state park|interstate highway|lower 48|all 50 states|federal agencies|federal reserve|federal holidays?|nasa|cape canaveral|pentagon|supreme court justices?|democratic party|republican party|american revolution|confederate states?|civil war amendments?|constitutional amendment|ivy league|united airlines)\b/i,
  /(?<!north |south |central |latin )\bamericans?\b/i,
  /\bamerica(?:['’]s|s)?\b(?<!north america|south america|central america|latin america)/i,
  /\b(?:alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|wisconsin|wyoming|puerto rico|guam)\b/i,
  /\b(?:los angeles|san francisco|san diego|san jose|las vegas|chicago|philadelphia|houston|miami|orlando|seattle|boston|new orleans|detroit|denver|dallas|atlanta|brooklyn|manhattan|bronx|hollywood|wall street|silicon valley|capitol hill|central park|statue of liberty|mount rushmore|grand canyon|yellowstone|yosemite|area 51|everglades|golden gate(?: bridge)?|hoover dam|great salt lake|graceland|disneyland|gettysburg|pearl harbor|ellis island|carnegie hall|route 66|rockefeller center|empire state building)\b/i,
  /\b(?:george washington|john adams|thomas jefferson|james madison|james monroe|john quincy adams|andrew jackson|van buren|william henry harrison|john tyler|james polk|zachary taylor|millard fillmore|franklin pierce|james buchanan|(?:abraham )?lincoln|andrew johnson|ulysses(?: s\.)? grant|rutherford(?: b\.)? hayes|chester arthur|grover cleveland|benjamin harrison|william mckinley|(?:theodore|franklin) roosevelt|woodrow wilson|warren harding|calvin coolidge|herbert hoover|(?:harry(?: s\.)? )?truman|eisenhower|(?:john|robert)(?: [fF]\.)? kennedy|lyndon johnson|richard nixon|gerald ford|jimmy carter|ronald reagan|george(?: w\.)? bush|(?:bill|hillary|william) clinton|barack obama|donald trump|joe biden|benjamin franklin|thomas edison|martin luther king|rosa parks|harriet tubman|garrett morgan)\b/i,
  /\b(?:fbi|cia|federal agents|federal institution|apollo (?:missions?|1[1-7])|space shuttle|moon landing|eagle lunar module|harrison(?: h\.?)? schmitt|tupperware|earl tupper|levi spear parmly|j\.?\s*p\.?\s*morgan|wall street|john dillinger|bounty paper towels|quicker picker[ -]?upper|avis|irish spring|bulova|harvard|colgate university|ivy league|sundback|sylvan goldman|thompson submachine gun|tommy gun|joshua lionel cowen|fred waring|john proctor|antietam|battle of trenton|battle of bunker hill|chancellorsville|stonewall jackson|george mcclellan|robert(?: e\.?)? lee|wright brothers|alexander graham bell|john f\.? kennedy|ended reconstruction|san antonio|tucson|milwaukee|oakland|st\.? louis|baltimore|albuquerque|cincinnati|pittsburgh)\b/i,
  /\b(?:princeton(?: university)?|hendrix college|yale(?: university)?|west point|bull run|confederate|henry house|lawrence welk|frisbee|walter morrison|betsy ross|davy crockett|oj simpson|o\.?\s*j\.?\s*simpson|oval office|secret service agent|suffrage amendment|wounded knee|independence hall|proctors corner)\b/i,
  /,\s*(?:AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|IA|ID|IL|IN|KS|KY|LA|MA|MD|ME|MI|MN|MO|MS|MT|NC|ND|NE|NH|NJ|NM|NV|NY|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VA|VT|WA|WI|WV|WY)\b/,
];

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
const questionKey = (question) =>
  question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const seen = new Set(
    curatedQuestions.map(({ question }) => questionKey(question)),
  ),
  groups = [];
for (const [category, count] of Object.entries(categoryCounts)) {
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
      excludedUsTopics.some((topic) => topic.test(`${question} ${answer}`)) ||
      /\b(?:TV|spider[ -]?man|judy garland|gold record|zeppo marx|h\.?\s*g\.? wells)\b/i.test(
        `${question} ${answer}`,
      ) ||
      nicheDetails.test(question) ||
      /\b(?:on|in|from) this list\b/i.test(question) ||
      /^which\b[^?]*\b(?:is|are|was|were|has|have|did) not\b/i.test(question) ||
      seen.has(questionKey(question))
    )
      continue;
    seen.add(questionKey(question));
    items.push({
      id: `${category}-${items.length + 1}`,
      category: category.replace(/-/g, " "),
      question,
      answer,
    });
  }
  items.sort((a, b) => questionPriority(a) - questionPriority(b));
  if (items.length < count)
    throw new Error(`${category}: insufficient questions`);
  groups.push(items.slice(0, count));
  console.log(category, items.length);
}
const result = [...curatedQuestions, ...groups.flat()];
await writeFile(
  "src/data/questions.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(`Saved ${result.length} unique questions.`);
