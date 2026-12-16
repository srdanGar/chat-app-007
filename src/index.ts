import bank from "./data/questions.json";
import {
  ANSWER_MS,
  RESULTS_MS,
  FIRST_HINT_MS,
  SECOND_HINT_MS,
  roomCode,
  demoQuestions,
  hintFor,
  matchesAnswer,
  pointsFor,
  type Question,
} from "./quiz";
interface Env {
  ASSETS: Fetcher;
  QUIZ: DurableObjectNamespace;
}
interface Player {
  id: string;
  name: string;
  score: number;
  totalScore: number;
  correctAnswers: number;
  correctAt?: number;
  points?: number;
}
interface Room {
  players: Record<string, Player>;
  phase: "lobby" | "question" | "results" | "finished";
  deck: Question[];
  round: number;
  started: number;
  chat: { name: string; text: string }[];
}
export class QuizRoom {
  private room!: Room;
  constructor(
    private ctx: DurableObjectState,
    _env: Env,
  ) {
    ctx.blockConcurrencyWhile(async () => {
      this.room = (await ctx.storage.get<Room>("room")) ?? {
        players: {},
        phase: "lobby",
        deck: [],
        round: 0,
        started: 0,
        chat: [],
      };
    });
  }
  async fetch(request: Request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response("WebSocket required", { status: 426 });
    const origin = request.headers.get("Origin");
    if (origin && origin !== new URL(request.url).origin)
      return new Response("Invalid origin", { status: 403 });
    if (this.ctx.getWebSockets().length >= 100)
      return new Response("Room full", { status: 429 });
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({
      room: roomCode(new URL(request.url).searchParams.get("room")),
    });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  private send(ws: WebSocket, data: unknown) {
    try {
      ws.send(JSON.stringify(data));
    } catch {}
  }
  private connected() {
    return new Set(
      this.ctx
        .getWebSockets()
        .map((ws) => ws.deserializeAttachment()?.token as string)
        .filter(Boolean),
    );
  }
  private async save() {
    await this.ctx.storage.put("room", this.room);
  }
  private broadcast() {
    const now = Date.now(),
      r = this.room,
      q = r.deck[r.round],
      online = this.connected();
    for (const ws of this.ctx.getWebSockets()) {
      const token = ws.deserializeAttachment()?.token as string,
        me = r.players[token];
      if (!me) continue;
      this.send(ws, {
        type: "state",
        phase: r.phase,
        serverNow: now,
        round: r.round + 1,
        total: r.deck.length,
        deadline:
          r.phase === "question"
            ? r.started + ANSWER_MS
            : r.phase === "results"
              ? r.started + ANSWER_MS + RESULTS_MS
              : null,
        answerDuration: ANSWER_MS,
        resultsDuration: RESULTS_MS,
        room: ws.deserializeAttachment()?.room,
        hintStage:
          now >= r.started + SECOND_HINT_MS
            ? 2
            : now >= r.started + FIRST_HINT_MS
              ? 1
              : 0,
        hintAt: r.started + FIRST_HINT_MS,
        question:
          q && r.phase !== "lobby"
            ? { category: q.category, text: q.question }
            : null,
        hint:
          r.phase === "question" && now >= r.started + FIRST_HINT_MS
            ? hintFor(q.answer, now >= r.started + SECOND_HINT_MS ? 2 : 1)
            : null,
        answer:
          r.phase === "results" || r.phase === "finished" ? q?.answer : null,
        me: { id: me.id, name: me.name, accepted: me.correctAt !== undefined },
        bankSize: bank.length,
        players: Object.entries(r.players)
          .map(([key, p]) => ({
            id: p.id,
            name: p.name,
            score: p.score,
            totalScore: p.totalScore ?? 0,
            correctAnswers: p.correctAnswers ?? 0,
            online: online.has(key),
            ...(r.phase === "results" || r.phase === "finished"
              ? {
                  points: p.points ?? 0,
                  correct: p.correctAt !== undefined,
                  elapsed:
                    p.correctAt === undefined ? null : p.correctAt - r.started,
                }
              : {}),
          }))
          .sort((a, b) => b.score - a.score),
        chat: r.chat,
      });
    }
  }
  private async advance() {
    const r = this.room,
      now = Date.now();
    if (r.phase === "question" && now >= r.started + ANSWER_MS) {
      r.phase = "results";
      for (const p of Object.values(r.players)) {
        p.points =
          p.correctAt === undefined ? 0 : pointsFor(p.correctAt - r.started);
        p.score += p.points;
        p.totalScore = (p.totalScore ?? 0) + p.points;
        if (p.correctAt !== undefined)
          p.correctAnswers = (p.correctAnswers ?? 0) + 1;
      }
    }
    if (r.phase === "results" && now >= r.started + ANSWER_MS + RESULTS_MS) {
      if (r.round + 1 === r.deck.length) r.phase = "finished";
      else {
        r.round++;
        r.started = now;
        r.phase = "question";
        for (const p of Object.values(r.players)) {
          delete p.correctAt;
          delete p.points;
        }
      }
    }
    if (r.phase === "question")
      await this.ctx.storage.setAlarm(
        r.started +
          (now < r.started + FIRST_HINT_MS
            ? FIRST_HINT_MS
            : now < r.started + SECOND_HINT_MS
              ? SECOND_HINT_MS
              : ANSWER_MS),
      );
    else if (r.phase === "results")
      await this.ctx.storage.setAlarm(r.started + ANSWER_MS + RESULTS_MS);
    await this.save();
  }
  async alarm() {
    await this.ctx.blockConcurrencyWhile(async () => {
      await this.advance();
      this.broadcast();
    });
  }
  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    await this.ctx.blockConcurrencyWhile(async () => {
      try {
        if (typeof raw !== "string" || raw.length > 2000)
          throw new Error("Message too large.");
        const msg = JSON.parse(raw);
        await this.advance();
        let token = ws.deserializeAttachment()?.token as string;
        if (msg.type === "join") {
          if (
            typeof msg.token !== "string" ||
            !/^[a-f0-9-]{36}$/.test(msg.token)
          )
            throw new Error("Invalid player session.");
          token = msg.token;
          if (
            !this.room.players[token] &&
            Object.keys(this.room.players).length >= 100
          )
            throw new Error("This room has reached its player limit.");
          const name =
            typeof msg.name === "string" ? msg.name.trim().slice(0, 24) : "";
          if (!name) throw new Error("Enter a nickname.");
          this.room.players[token] ??= {
            id: crypto.randomUUID(),
            name,
            score: 0,
            totalScore: 0,
            correctAnswers: 0,
          };
          this.room.players[token].name = name;
          ws.serializeAttachment({ ...ws.deserializeAttachment(), token });
        }
        const me = this.room.players[token];
        if (!me) throw new Error("Join the room first.");
        const r = this.room;
        if (msg.type === "start") {
          if (r.phase === "question" || r.phase === "results")
            throw new Error("A quiz is already in progress.");
          const demo = ws.deserializeAttachment()?.room === "DEMO";
          const count = demo ? 3 : Number(msg.count);
          if (!demo && ![10, 20, 50].includes(count))
            throw new Error("Choose a valid quiz length.");
          const shuffled = [...bank] as Question[];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          r.deck = demo ? demoQuestions : shuffled.slice(0, count);
          r.round = 0;
          r.started = Date.now();
          r.phase = "question";
          for (const p of Object.values(r.players)) {
            p.score = 0;
            delete p.correctAt;
            delete p.points;
          }
          await this.ctx.storage.setAlarm(r.started + FIRST_HINT_MS);
        } else if (msg.type === "guess") {
          if (
            r.phase !== "question" ||
            msg.round !== r.round + 1 ||
            Date.now() >= r.started + ANSWER_MS
          )
            throw new Error("This answering window has closed.");
          if (typeof msg.text !== "string" || msg.text.length > 200)
            throw new Error("Answer must be under 200 characters.");
          if (
            me.correctAt === undefined &&
            matchesAnswer(msg.text, r.deck[r.round])
          )
            me.correctAt = Date.now();
          this.send(ws, {
            type: "feedback",
            accepted: me.correctAt !== undefined,
            round: r.round + 1,
          });
        } else if (msg.type === "chat") {
          if (r.phase === "question")
            throw new Error("Chat opens after the answer reveal.");
          if (typeof msg.text !== "string" || !msg.text.trim())
            throw new Error("Enter a message.");
          r.chat.push({ name: me.name, text: msg.text.trim().slice(0, 300) });
          r.chat = r.chat.slice(-50);
        }
        await this.save();
        this.broadcast();
      } catch (e) {
        this.send(ws, {
          type: "error",
          message: e instanceof Error ? e.message : "Invalid message.",
        });
        this.broadcast();
      }
    });
  }
  async webSocketClose(ws: WebSocket) {
    await this.ctx.blockConcurrencyWhile(async () => {
      try {
        ws.close();
      } catch {}
      await this.save();
      this.broadcast();
    });
  }
  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
  }
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/room") {
      const room = roomCode(url.searchParams.get("room"));
      if (!room) return new Response("Invalid room code", { status: 400 });
      return env.QUIZ.get(env.QUIZ.idFromName(room)).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
