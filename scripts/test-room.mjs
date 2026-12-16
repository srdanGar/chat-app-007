import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base = process.env.QUIZ_URL || "http://127.0.0.1:8787";
const room = "TEST-" + randomUUID().slice(0, 8).toUpperCase();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function client(name, token = randomUUID(), code = room) {
  const ws = new WebSocket(
      base.replace("http", "ws") + "/api/room?room=" + code,
    ),
    events = [];
  const c = {
    ws,
    events,
    token,
    get state() {
      return events.filter((e) => e.type === "state").at(-1);
    },
    send: (data) => ws.send(JSON.stringify(data)),
  };
  ws.addEventListener("open", () => c.send({ type: "join", name, token }));
  ws.addEventListener("message", (e) => events.push(JSON.parse(e.data)));
  return c;
}
async function until(fn, label, timeout = 14000) {
  const start = Date.now();
  while (!fn()) {
    if (Date.now() - start > timeout) throw new Error("Timed out: " + label);
    await pause(30);
  }
}
const a = client("Alice"),
  b = client("Bob"),
  other = client("Other", randomUUID(), room + "-OTHER");
try {
  await until(() => a.state && b.state && other.state, "joins");
  a.send({ type: "start", count: 3, demo: true });
  await until(
    () => a.state.phase === "question" && b.state.phase === "question",
    "start",
  );
  assert.equal(other.state.phase, "lobby");
  assert.equal(a.state.answer, null);
  assert.equal(a.state.hint, null);
  b.send({ type: "start", count: 3, demo: true });
  await until(
    () => b.events.some((e) => e.type === "error"),
    "nonhost rejected",
  );
  a.send({ type: "guess", round: 1, text: "Prais" });
  await until(() => a.state.me.accepted, "private acceptance");
  assert.equal(b.state.me.accepted, false);
  assert.equal(b.state.players.find((p) => p.name === "Alice").score, 0);
  assert.equal(
    b.state.players.find((p) => p.name === "Alice").correct,
    undefined,
  );
  assert(!JSON.stringify(b.events).includes("Prais"));
  a.send({ type: "guess", round: 1, text: "Paris" });
  b.send({ type: "guess", round: 1, text: "London" });
  await until(
    () => b.events.some((e) => e.type === "feedback" && !e.accepted),
    "retry feedback",
  );
  await until(() => b.state.hint, "hint");
  assert.equal(b.state.phase, "question");
  assert.equal(b.state.answer, null);
  console.log(
    "PASS room isolation, host permissions, typo matching, private guesses, hint at 5s",
  );
  await until(() => a.state.phase === "results", "reveal");
  assert.equal(a.state.answer, "Paris");
  const p = a.state.players.find((p) => p.name === "Alice");
  assert(p.score >= 50 && p.score <= 100);
  assert.equal(p.totalScore, p.score);
  assert.equal(p.correctAnswers, 1);
  assert.equal(a.state.players.find((p) => p.name === "Bob").points, 0);
  const total = p.totalScore;
  a.ws.close();
  await pause(150);
  const rejoined = client("Alice", a.token);
  await until(() => rejoined.state, "reconnect");
  assert.equal(
    rejoined.state.players.find((p) => p.name === "Alice").totalScore,
    total,
  );
  await until(
    () => b.state.phase === "question" && b.state.round === 2,
    "next round",
  );
  assert.equal(
    b.state.players.find((p) => p.name === "Alice").totalScore,
    total,
  );
  b.send({ type: "guess", round: 1, text: "Paris" });
  await until(
    () =>
      b.events.some((e) => e.type === "error" && e.message.includes("closed")),
    "stale guess rejected",
  );
  await until(
    () => b.state.phase === "question" && b.state.round === 3,
    "third round",
    24000,
  );
  await until(() => b.state.phase === "finished", "finish", 24000);
  assert.equal(
    b.state.players.find((p) => p.name === "Alice").totalScore,
    total,
  );
  b.send({ type: "start", count: 3, demo: true });
  await until(
    () => b.state.phase === "question" && b.state.round === 1,
    "new game",
  );
  assert.equal(b.state.players.find((p) => p.name === "Alice").score, 0);
  assert.equal(
    b.state.players.find((p) => p.name === "Alice").totalScore,
    total,
  );
  rejoined.ws.close();
  console.log(
    "PASS timed reveal, no duplicate awards, reconnect, auto rounds, final standings and lifetime score persistence across games",
  );
} finally {
  a.ws.close();
  b.ws.close();
  other.ws.close();
}
