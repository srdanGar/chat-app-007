import bank from "./data/questions.json";
import {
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
  host?: string;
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
  private chooseHost() {
    const online = this.connected();
    if (!this.room.host || !online.has(this.room.host))
      this.room.host = Object.keys(this.room.players).find((t) =>
        online.has(t),
      );
  }
  private async save() {
    await this.ctx.storage.put("room", this.room);
  }
  private broadcast() {
    this.chooseHost();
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
            ? r.started + 10000
            : r.phase === "results"
              ? r.started + 20000
              : null,
        hintAt: r.started + 5000,
        question:
          q && r.phase !== "lobby"
            ? { category: q.category, text: q.question }
            : null,
        hint:
          r.phase === "question" && now >= r.started + 5000
            ? hintFor(q.answer)
            : null,
        answer:
          r.phase === "results" || r.phase === "finished" ? q?.answer : null,
        me: { id: me.id, name: me.name, accepted: me.correctAt !== undefined },
        isHost: r.host === token,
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
    if (r.phase === "question" && now >= r.started + 10000) {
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
    if (r.phase === "results" && now >= r.started + 20000) {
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
        r.started + (now < r.started + 5000 ? 5000 : 10000),
      );
    else if (r.phase === "results")
      await this.ctx.storage.setAlarm(r.started + 20000);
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
            throw new Error("Room full. Create another room.");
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
          ws.serializeAttachment({ token });
          this.chooseHost();
        }
        const me = this.room.players[token];
        if (!me) throw new Error("Join the room first.");
        const r = this.room;
        if (msg.type === "start") {
          this.chooseHost();
          if (r.host !== token)
            throw new Error("Only the host can start the quiz.");
          if (r.phase === "question" || r.phase === "results")
            throw new Error("A quiz is already in progress.");
          const count = Number(msg.count);
          if (![3, 10, 20, 50].includes(count))
            throw new Error("Choose a valid quiz length.");
          const shuffled = [...bank] as Question[];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          r.deck = msg.demo === true ? demoQuestions : shuffled.slice(0, count);
          r.round = 0;
          r.started = Date.now();
          r.phase = "question";
          for (const p of Object.values(r.players)) {
            p.score = 0;
            delete p.correctAt;
            delete p.points;
          }
          await this.ctx.storage.setAlarm(r.started + 5000);
        } else if (msg.type === "guess") {
          if (
            r.phase !== "question" ||
            msg.round !== r.round + 1 ||
            Date.now() >= r.started + 10000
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
      this.chooseHost();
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
      const room = url.searchParams.get("room")?.toUpperCase() ?? "LOBBY";
      if (!/^[A-Z0-9-]{3,32}$/.test(room))
        return new Response("Invalid room code", { status: 400 });
      return env.QUIZ.get(env.QUIZ.idFromName(room)).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
