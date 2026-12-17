# Branci Quiz Room

A realtime multiplayer quiz on Cloudflare Workers and SQLite-backed Durable Objects. The question bank is bundled locally; no AI account or trivia API is needed to play.

## Run locally

```sh
npm ci
npm run dev
```

Open http://localhost:8787/?room=DEMO, enter a nickname, join, then click **Start quiz**. The Demo room has three questions (Paris, Mars, Blue whale). Open the same room in an incognito window to test a second player. QuizRoom games randomly select 10, 20 or 50 questions from the 1,000-question bank.

## Rules

- Each question has a server-timed 20-second answering window: 0–5 seconds without a hint, 5–13 seconds with the first-letter hint, and 13–20 seconds with a final hint leaving at most three letters missing.
- Guesses are private. Players can retry until correct; accepted answers lock the input. Matching ignores capitalization, accents, punctuation, articles and extra spaces, with conservative typo/transposition tolerance. Numbers and short answers must match exactly.
- Correct answers earn `round(100 - 2.5 * elapsedSeconds)` points, bounded to 50–100. The first accepted answer determines the score.
- At the buzzer, the answer, correct players, fastest response and round points are revealed. Scores update together, then results remain for ten seconds before the next question.
- There are exactly two independent rooms: Demo (three sample questions) and QuizRoom (10, 20 or 50 questions). Anyone can start a game in the lobby or after a set finishes; a game in progress cannot be restarted. Chat is available in the lobby and between questions to keep answers private during play.

## Saved scores and identity

The **This game** leaderboard resets when anyone starts a new quiz. The **All time** leaderboard stores cumulative points and correct-answer counts for each room across games. Both are saved in Durable Object storage, including accepted answers and current round state. Server alarms drive rounds even without browser timers.

A random secret player token in localStorage restores identity and scores when the same browser reconnects to a room. Nicknames are labels, not login credentials. Clearing browser data or switching browsers creates a new identity. No cross-device accounts are implemented. Each room supports up to 100 saved players/connections.

## Validation

```sh
npm test -- --run
npm run check
# While the local server is running:
npm run test:room
```

The live integration test checks two players, separate rooms, private guesses, timed hints and reveals, retry/typo matching, duplicate prevention, reconnection, all three rounds, final standings and lifetime points across games. It takes about 90 seconds and should run against a local test instance with idle rooms. Set `QUIZ_URL` to test another local instance.

## Cloudflare

`wrangler.jsonc` is the single configuration for assets and the `QUIZ` Durable Object, with a SQLite migration. Existing automatic deployment can continue using `npm run deploy`. No deployment is required for local testing. The former conflicting `wrangler.toml` has been removed. The new QuizRoom is independent of the old chat object's data.

## Questions

Question data is adapted from [OpenTriviaQA](https://github.com/uberspot/OpenTriviaQA) by uberspot and contributors, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Selection, filtering and JSON conversion are documented in [src/data/ATTRIBUTION.md](src/data/ATTRIBUTION.md); the data remains under that license. The three demo questions were written for this app. Source questions are community-contributed and have not been independently fact-checked.

All answers contain at most three words and 24 characters. The importer prioritizes short answers and fills the bank back to 1,000 questions.

Regenerate the bank with `npm run questions:import` (network required).
