const $ = (id) => document.getElementById(id);
const narrowScreen = window.matchMedia("(max-width: 700px)");
const answerInput = $("answer-input");
let ws,
  state,
  offset = 0,
  retry,
  board = "game",
  previousRound = "",
  lastChat = "";
let token = localStorage.getItem("branci-player");
if (!token) {
  token = crypto.randomUUID();
  localStorage.setItem("branci-player", token);
}
const params = new URLSearchParams(location.search);
$("nickname").value = localStorage.getItem("branci-name") || "";
$("room-code").value =
  params.get("room")?.toUpperCase() === "DEMO" ? "DEMO" : "QUIZROOM";
function toast(text) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($("toast").hidden = true), 4000);
}
function send(data) {
  if (ws?.readyState !== WebSocket.OPEN) {
    toast("Reconnecting. Please try again in a moment.");
    return false;
  }
  ws.send(JSON.stringify(data));
  return true;
}
function connect() {
  clearTimeout(retry);
  $("connection").textContent = "Connecting…";
  $("connection").classList.remove("online");
  ws = new WebSocket(
    `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}/api/room?room=${encodeURIComponent($("room-code").value)}`,
  );
  ws.onopen = () => send({ type: "join", token, name: $("nickname").value });
  ws.onmessage = (e) => {
    const data = JSON.parse(e.data);
    if (data.type === "error") {
      toast(data.message);
      return;
    }
    if (data.type === "feedback") {
      if (data.round !== state?.round) return;
      $("feedback").textContent = data.accepted
        ? "Correct! Your points will appear after the buzzer."
        : "Not quite. Try another guess.";
      $("feedback").classList.toggle("success", data.accepted);
      if (data.accepted) {
        $("answer-input").disabled = true;
        $("answer-button").disabled = true;
      } else answerInput.focus({ preventScroll: true });
      return;
    }
    if (data.type === "state") {
      state = data;
      offset = data.serverNow - Date.now();
      $("connection").textContent = "Connected";
      $("connection").classList.add("online");
      $("join-panel").hidden = true;
      $("game").hidden = false;
      $("chat-panel").hidden = false;
      $("copy").disabled = false;
      render();
    }
  };
  ws.onclose = () => {
    $("connection").textContent = "Reconnecting…";
    $("connection").classList.remove("online");
    $("answer-input").disabled = true;
    $("answer-button").disabled = true;
    $("start").disabled = true;
    retry = setTimeout(connect, 2000);
  };
  ws.onerror = () => ws.close();
}
$("join-form").onsubmit = (e) => {
  e.preventDefault();
  $("room-code").value = $("room-code").value.trim().toUpperCase();
  localStorage.setItem("branci-name", $("nickname").value.trim());
  history.replaceState(
    null,
    "",
    `?room=${encodeURIComponent($("room-code").value)}`,
  );
  connect();
};
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    toast("Room link copied. Invite a friend!");
  } catch {
    toast(location.href);
  }
};
$("start").onclick = () =>
  send({
    type: "start",
    count: Number($("length").value),
  });
$("answer-form").onsubmit = (e) => {
  e.preventDefault();
  if (!state || state.phase !== "question") return;
  if (
    send({
      type: "guess",
      round: state.round,
      text: $("answer-input").value.trim(),
    })
  )
    $("answer-input").value = "";
};

function keepAnswerInView() {
  if (!narrowScreen.matches || document.activeElement !== answerInput) return;

  const viewport = window.visualViewport;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportHeight = viewport?.height ?? window.innerHeight;
  const viewportBottom = viewportTop + viewportHeight;
  const questionTop = $("question").getBoundingClientRect().top;
  const timerTop = document
    .querySelector(".question-meta")
    .getBoundingClientRect().top;
  const answerBottom = $("answer-form").getBoundingClientRect().bottom;
  const visibleTop =
    answerBottom - timerTop + 16 <= viewportHeight ? timerTop : questionTop;
  const scrollForQuestion = visibleTop - viewportTop - 8;
  const scrollForAnswer = answerBottom - viewportBottom + 8;

  // Keep the question above the answer field when both fit above the keyboard.
  if (scrollForAnswer > scrollForQuestion) return;
  const adjustment = Math.min(Math.max(0, scrollForAnswer), scrollForQuestion);
  if (Math.abs(adjustment) > 1) window.scrollBy(0, adjustment);
}

answerInput.addEventListener("focus", () =>
  requestAnimationFrame(keepAnswerInView),
);
(window.visualViewport ?? window).addEventListener("resize", () =>
  requestAnimationFrame(keepAnswerInView),
);
$("chat-form").onsubmit = (e) => {
  e.preventDefault();
  if (send({ type: "chat", text: $("chat-input").value.trim() }))
    $("chat-input").value = "";
};
$("game-tab").onclick = () => {
  board = "game";
  renderBoard();
};
$("alltime-tab").onclick = () => {
  board = "alltime";
  renderBoard();
};
function node(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}
function renderBoard() {
  if (!state) return;
  $("game-tab").classList.toggle("selected", board === "game");
  $("alltime-tab").classList.toggle("selected", board === "alltime");
  const players = [...state.players].sort(
    (a, b) =>
      (board === "game"
        ? b.score - a.score
        : (b.totalScore || 0) - (a.totalScore || 0)) ||
      a.name.localeCompare(b.name),
  );
  $("player-count").textContent = `${players.filter((p) => p.online).length} online`;
  $("players").replaceChildren();
  if (!players.length) {
    $("players").append(node("p", "No saved players yet.", "empty"));
  }
  players.forEach((p, i) => {
    const row = node("div", "", "player" + (p.id === state.me.id ? " me" : ""));
    row.append(
      node("span", String(i + 1).padStart(2, "0"), "rank"),
      node("span", p.name.slice(0, 2).toUpperCase(), "avatar"),
    );
    const name = node(
      "div",
      p.name + (p.id === state.me.id ? " (you)" : ""),
      "player-name",
    );
    const presence = p.online ? "Online" : "Offline";
    name.append(
      node(
        "small",
        board === "alltime"
          ? `${p.correctAnswers || 0} correct · ${presence}`
          : presence,
      ),
    );
    row.append(
      name,
      node(
        "span",
        String(board === "game" ? p.score : p.totalScore || 0),
        "score",
      ),
    );
    $("players").append(row);
  });
  $("board-note").textContent =
    board === "game"
      ? "Scores for the current set."
      : "Saved totals for everyone who has joined this room.";
}
function render() {
  const r = state,
    active = r.phase === "question" || r.phase === "results",
    answering = r.phase === "question";
  document.body.classList.toggle("round-active", active);
  const demo = r.room === "DEMO";
  $("room-label").textContent = `ROOM / ${demo ? "Demo" : "QuizRoom"}`;
  $("other-room").href = `?room=${demo ? "QUIZROOM" : "DEMO"}`;
  $("other-room").textContent = `Switch to ${demo ? "QuizRoom" : "Demo"}`;
  $("length-label").hidden = demo;
  $("round-label").textContent =
    r.phase === "lobby" ? "Lobby" : `Question ${r.round} / ${r.total}`;
  $("waiting").hidden = active;
  $("active-round").hidden = !active;
  $("settings").hidden = false;
  $("start").disabled = false;
  if (r.phase === "finished") {
    const best = Math.max(...r.players.map((p) => p.score)),
      winners = r.players.filter((p) => p.score === best);
    $("waiting-title").textContent =
      best > 0
        ? `${winners.map((p) => p.name).join(" & ")} ${winners.length > 1 ? "win" : "wins"}!`
        : "That’s a wrap.";
    $("waiting-description").textContent =
      `${r.total} questions down. Your score: ${r.players.find((p) => p.id === r.me.id)?.score || 0}. All-time points are saved.`;
    $("start").textContent = "Play again →";
  }
  const key = `${r.round}-${r.phase}`;
  if (key !== previousRound) {
    $("feedback").textContent = "";
    $("feedback").classList.remove("success");
    $("answer-input").value = "";
    if (answering) {
      requestAnimationFrame(() => {
        if (narrowScreen.matches) $("game").scrollIntoView({ block: "start" });
        else answerInput.focus({ preventScroll: true });
      });
    }
    previousRound = key;
  }
  if (active) {
    $("category").textContent = r.question.category.toUpperCase();
    $("question").textContent = r.question.text;
    $("hint-label").textContent = answering
      ? r.hint
        ? r.hintStage === 2
          ? "FINAL HINT · ONLY A FEW LETTERS MISSING"
          : "FIRST HINT"
        : "First hint at 5 seconds · final hint at 13 seconds"
      : "";
    $("hint").replaceChildren();
    if (answering && r.hint) {
      r.hint.split("   ").forEach((word) => {
        const group = node("span", "", "hint-word");
        word
          .split(" ")
          .forEach((letter) =>
            group.append(node("span", letter, "hint-letter")),
          );
        $("hint").append(group);
      });
    }
    $("answer-form").hidden = !answering;
    $("reveal").hidden = answering;
    $("answer-input").disabled = !answering || r.me.accepted;
    $("answer-button").disabled = !answering || r.me.accepted;
    if (answering && r.me.accepted) {
      $("feedback").textContent =
        "Correct! Your points will appear after the buzzer.";
      $("feedback").classList.add("success");
    }
    if (!answering) {
      $("correct-answer").textContent = r.answer;
      $("round-results").replaceChildren();
      const correct = r.players.filter((p) => p.correct),
        fastest = Math.min(...correct.map((p) => p.elapsed));
      r.players
        .filter((p) => p.online)
        .forEach((p) => {
          const row = node("div", "", "result" + (p.correct ? " good" : ""));
          row.append(
            node(
              "span",
              `${p.correct ? "✓" : "—"} ${p.name}${p.correct && p.elapsed === fastest ? " · fastest" : ""}`,
            ),
            node("span", `+${p.points} pts`),
          );
          $("round-results").append(row);
        });
    }
  }
  $("chat-input").disabled = answering;
  $("chat-button").disabled = answering;
  $("chat-input").placeholder = answering
    ? "Chat opens after the answer reveal…"
    : "Say hello to the room…";
  const chatKey = JSON.stringify(r.chat);
  if (chatKey !== lastChat || !$("messages").children.length) {
    $("messages").replaceChildren();
    if (!r.chat.length)
      $("messages").append(
        node("p", "Say hello. Your guesses always stay private.", "empty"),
      );
    r.chat.forEach((m) => {
      const el = node("div", "", "message");
      el.append(node("b", m.name), document.createTextNode(m.text));
      $("messages").append(el);
    });
    $("messages").scrollTop = $("messages").scrollHeight;
    lastChat = chatKey;
  }
  renderBoard();
  tick();
  if (answering) requestAnimationFrame(keepAnswerInView);
}
function tick() {
  if (!state?.deadline) return;
  const ms = Math.max(0, state.deadline - (Date.now() + offset)),
    seconds = Math.ceil(ms / 1000);
  $("timer").textContent = `${seconds}s`;
  $("progress").style.width =
    `${(ms / (state.phase === "question" ? state.answerDuration : state.resultsDuration)) * 100}%`;
  $("next").textContent =
    state.phase === "results"
      ? `${state.round === state.total ? "Final standings" : "Next question"} in ${seconds}s`
      : "Your answer is visible only to you.";
  if (ms === 0 && state.phase === "question") {
    $("answer-input").disabled = true;
    $("answer-button").disabled = true;
  }
}
setInterval(tick, 100);
