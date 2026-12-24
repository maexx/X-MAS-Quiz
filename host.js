const gameRef = db.ref("game");

const lobbySection = document.getElementById("lobby-section");
const questionSection = document.getElementById("question-section");
const revealSection = document.getElementById("reveal-section");
const finishedSection = document.getElementById("finished-section");

const joinUrlEl = document.getElementById("join-url");
const playerCountEl = document.getElementById("player-count");
const playerListEl = document.getElementById("player-list");
const startBtn = document.getElementById("start-btn");

const questionCounter = document.getElementById("question-counter");
const questionEmoji = document.getElementById("question-emoji");
const questionText = document.getElementById("question-text");
const timerBarEl = document.getElementById("timer-bar");
const guessHelperEl = document.getElementById("guess-helper");
const answeredCountEl = document.getElementById("answered-count");
const revealBtn = document.getElementById("reveal-btn");

const correctAnswerText = document.getElementById("correct-answer-text");
const explanationEl = document.getElementById("explanation");
const playerAnswersEl = document.getElementById("player-answers");
const scoreboardEl = document.getElementById("scoreboard");
const nextBtn = document.getElementById("next-btn");

const finalScoreboardEl = document.getElementById("final-scoreboard");
const resetBtn = document.getElementById("reset-btn");

let players = {};
let allAnswers = {};
let currentState = "lobby";
let currentQuestionIndex = 0;
let currentGuessActualValue = null;
let guessQuestionKey = null;
let guessPlayersKey = null;
let guessAges = new Map();
let questionStartedAt = null;
let questionOrder = [];
let timerIntervalId = null;
let revealInProgress = false;
const ANSWER_TIME_MS = 10000;

function shuffleIndices(length) {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getCurrentQuestion() {
  const idx = questionOrder[currentQuestionIndex];
  return QUESTIONS[idx !== undefined ? idx : currentQuestionIndex];
}

function startTimerBar(startedAt) {
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  if (!startedAt) {
    timerBarEl.style.width = "100%";
    return;
  }

  function update() {
    const elapsed = Date.now() - startedAt;
    const ratio = Math.max(0, Math.min(1, 1 - elapsed / ANSWER_TIME_MS));
    timerBarEl.style.width = `${ratio * 100}%`;
    if (ratio <= 0) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
      if (currentState === "question") revealAnswer();
    }
  }

  timerIntervalId = setInterval(update, 100);
  update();
}

// QR-Code zum Beitreten generieren
const joinUrl = new URL("play.html", window.location.href).toString();
joinUrlEl.textContent = joinUrl;
new QRCode(document.getElementById("qr-code"), { text: joinUrl, width: 220, height: 220 });

function showSection(state) {
  lobbySection.classList.toggle("hidden", state !== "lobby");
  questionSection.classList.toggle("hidden", state !== "question");
  revealSection.classList.toggle("hidden", state !== "reveal");
  finishedSection.classList.toggle("hidden", state !== "finished");
}

function renderScoreboard(targetEl) {
  // Nur bereits ausgewertete Fragen fließen in die Balkenanzeige ein.
  const maxRevealedIndex = currentState === "question" ? currentQuestionIndex - 1 : currentQuestionIndex;
  const showRank = targetEl === finalScoreboardEl;
  const sorted = Object.entries(players).sort((a, b) => (b[1].score || 0) - (a[1].score || 0));
  targetEl.innerHTML = "";
  sorted.forEach(([playerId, player], index) => {
    let barsHtml = "";
    for (let i = 0; i <= maxRevealedIndex; i++) {
      const winners = (allAnswers[i] && allAnswers[i]._winners) || [];
      const winnersArr = Array.isArray(winners) ? winners : Object.values(winners);
      const correct = winnersArr.includes(playerId);
      barsHtml += `<span class="bar ${correct ? "bar-correct" : "bar-wrong"}"></span>`;
    }
    const li = document.createElement("li");
    const rankHtml = showRank ? `<span class="rank">${index + 1}.</span>` : "";
    li.innerHTML = `${rankHtml}<span>${player.name}</span><span class="bars">${barsHtml}</span><span class="badge">${player.score || 0}</span>`;
    targetEl.appendChild(li);
  });
}

function renderGuessHelper(current) {
  if (!current || current.type !== "guess" || currentState !== "question") {
    guessHelperEl.classList.add("hidden");
    guessHelperEl.innerHTML = "";
    guessQuestionKey = null;
    guessPlayersKey = null;
    revealBtn.disabled = false;
    return;
  }

  const questionKey = `${currentQuestionIndex}:${questionStartedAt}`;
  if (guessQuestionKey !== questionKey) {
    guessQuestionKey = questionKey;
    guessPlayersKey = null;
    guessAges = new Map();
  }
  const playerEntries = Object.entries(players);
  const playersKey = JSON.stringify(playerEntries.map(([id, player]) => [id, player.name]));
  if (guessPlayersKey === playersKey) return;
  guessPlayersKey = playersKey;

  const playerIds = new Set(playerEntries.map(([id]) => id));
  for (const id of guessAges.keys()) {
    if (!playerIds.has(id)) guessAges.delete(id);
  }

  guessHelperEl.classList.remove("hidden");
  guessHelperEl.innerHTML = "";
  const hint = document.createElement("p");
  hint.textContent = "Alter der angemeldeten Mitspieler (bei Bedarf ändern):";
  const list = document.createElement("div");
  list.className = "guess-age-list";
  const sumEl = document.createElement("p");
  sumEl.className = "guess-sum";
  sumEl.setAttribute("aria-live", "polite");
  guessHelperEl.appendChild(hint);
  guessHelperEl.appendChild(list);
  guessHelperEl.appendChild(sumEl);

  function recomputeSum() {
    const ages = playerEntries.map(([id]) => guessAges.get(id));
    const valid = ages.length > 0 && ages.every((age) => age !== "" && Number.isInteger(Number(age)) && Number(age) >= 0);
    currentGuessActualValue = valid ? ages.reduce((sum, age) => sum + Number(age), 0) : null;
    sumEl.textContent = valid ? `Summe: ${currentGuessActualValue} Jahre` : "Bitte für alle angemeldeten Mitspieler ein gültiges Alter eintragen. Danach kann die Auswertung gezeigt werden.";
    revealBtn.disabled = !valid;
  }

  playerEntries.forEach(([id, player]) => {
    if (!guessAges.has(id)) {
      const name = (player.name || "").trim().toLocaleLowerCase("de");
      const match = Object.entries(current.knownAges || {}).find(([knownName]) =>
        knownName.split("/").some((alias) => alias.trim().toLocaleLowerCase("de") === name)
      );
      guessAges.set(id, match ? String(match[1]) : "");
    }
    const label = document.createElement("label");
    label.className = "guess-age-label";
    const nameEl = document.createElement("span");
    nameEl.textContent = player.name;
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.placeholder = "Alter";
    input.value = guessAges.get(id);
    input.addEventListener("input", () => {
      guessAges.set(id, input.value);
      recomputeSum();
    });
    label.append(nameEl, input);
    list.appendChild(label);
  });
  recomputeSum();
}

gameRef.on("value", (snap) => {
  const game = snap.val() || {};
  players = game.players || {};
  allAnswers = game.answers || {};
  questionOrder = game.questionOrder || [];
  const newState = game.state || "lobby";
  const newIndex = game.currentQuestionIndex || 0;
  const newStartedAt = game.questionStartedAt || null;

  const isNewQuestion =
    newState === "question" && (newState !== currentState || newIndex !== currentQuestionIndex || newStartedAt !== questionStartedAt);

  currentState = newState;
  currentQuestionIndex = newIndex;
  questionStartedAt = newStartedAt;
  document.body.classList.toggle("page-finished", currentState === "finished");
  setQuestionBackground(currentState === "question" || currentState === "reveal" ? getCurrentQuestion() : null);
  setQuestionImage(currentState === "question" ? getCurrentQuestion() : null);

  const names = Object.values(players);
  playerCountEl.textContent = names.length;
  playerListEl.innerHTML = "";
  names.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${p.name}</span>`;
    playerListEl.appendChild(li);
  });
  startBtn.disabled = names.length === 0;

  updateQuestionDisplay();

  const answeredForCurrent = allAnswers[currentQuestionIndex] || {};
  const answeredCount = Object.keys(answeredForCurrent).filter((k) => !k.startsWith("_")).length;
  answeredCountEl.textContent = `${answeredCount} von ${names.length} haben geantwortet`;

  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
  showSection(currentState);
  if (currentState === "reveal") renderReveal();
  if (isNewQuestion) startTimerBar(questionStartedAt);
});

function renderReveal() {
  const current = getCurrentQuestion();
  if (!current) return;
  const round = allAnswers[currentQuestionIndex] || {};
  const winners = Array.isArray(round._winners) ? round._winners : Object.values(round._winners || {});

  if (current.type === "vote") {
    const names = winners.map((id) => (players[id] ? players[id].name : "?")).join(", ");
    const maxVotes = Object.values(round).filter((answer) => answer && answer.votedForPlayerId === winners[0]).length;
    correctAnswerText.textContent = winners.length ? `Die meisten Stimmen bekommt: ${names} (${maxVotes} Stimmen)` : "Niemand hat abgestimmt.";
  } else if (current.type === "guess") {
    correctAnswerText.textContent = `Die tatsächliche Summe: ${round._actualValue} Jahre`;
  } else {
    correctAnswerText.textContent = `Richtige Antwort: ${current.answers[current.correct]}`;
  }
  explanationEl.textContent = current.explanation || "";
  explanationEl.classList.toggle("hidden", !current.explanation);

  playerAnswersEl.innerHTML = "";
  Object.entries(players).forEach(([playerId, player]) => {
    const answer = round[playerId];
    let answerText = "Keine Antwort";
    if (answer && current.type === "vote" && answer.votedForPlayerId) {
      answerText = players[answer.votedForPlayerId]?.name || "Unbekannter Mitspieler";
    } else if (answer && current.type === "guess" && typeof answer.guessValue === "number") {
      answerText = `${answer.guessValue} Jahre`;
    } else if (answer && (!current.type || current.type === "mc") && Number.isInteger(answer.answerIndex)) {
      answerText = current.answers[answer.answerIndex] ?? "Ungültige Antwort";
    }

    const item = document.createElement("li");
    const nameEl = document.createElement("span");
    const answerEl = document.createElement("span");
    nameEl.textContent = player.name;
    answerEl.textContent = answerText;
    item.append(nameEl, answerEl);
    playerAnswersEl.appendChild(item);
  });
}

function updateQuestionDisplay() {
  const current = getCurrentQuestion();
  if (!current) return;
  questionCounter.textContent = `Frage ${currentQuestionIndex + 1} von ${QUESTIONS.length}`;
  questionEmoji.textContent = current.emoji || "";
  questionText.textContent = current.question;
  renderGuessHelper(current);
}

startBtn.addEventListener("click", () => {
  gameRef.update({
    state: "question",
    currentQuestionIndex: 0,
    questionStartedAt: firebase.database.ServerValue.TIMESTAMP,
    questionOrder: shuffleIndices(QUESTIONS.length),
  });
});

revealBtn.addEventListener("click", revealAnswer);

async function revealAnswer() {
  if (revealInProgress || currentState !== "question") return;
  const current = getCurrentQuestion();
  if (!current || (current.type === "guess" && currentGuessActualValue === null)) return;
  revealInProgress = true;
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  const answersSnap = await gameRef.child(`answers/${currentQuestionIndex}`).once("value");
  const answers = answersSnap.val() || {};
  const updates = {};
  let winners = [];

  if (current.type === "vote") {
    const voteCounts = {};
    Object.values(answers).forEach((a) => {
      if (!a || !a.votedForPlayerId) return;
      voteCounts[a.votedForPlayerId] = (voteCounts[a.votedForPlayerId] || 0) + 1;
    });
    const maxVotes = Math.max(0, ...Object.values(voteCounts));
    winners = Object.entries(voteCounts)
      .filter(([, count]) => count === maxVotes && maxVotes > 0)
      .map(([id]) => id);
  } else if (current.type === "guess") {
    const actualValue = currentGuessActualValue;
    let minDiff = Infinity;
    Object.entries(answers).forEach(([, a]) => {
      if (typeof a.guessValue !== "number") return;
      const diff = Math.abs(a.guessValue - actualValue);
      if (diff < minDiff) minDiff = diff;
    });
    winners = Object.entries(answers)
      .filter(([, a]) => typeof a.guessValue === "number" && Math.abs(a.guessValue - actualValue) === minDiff)
      .map(([playerId]) => playerId);
    updates[`answers/${currentQuestionIndex}/_actualValue`] = actualValue;
  } else {
    winners = Object.entries(answers)
      .filter(([, a]) => a.answerIndex === current.correct)
      .map(([playerId]) => playerId);
  }

  winners.forEach((playerId) => {
    const prevScore = (players[playerId] && players[playerId].score) || 0;
    updates[`players/${playerId}/score`] = prevScore + 1;
  });
  updates[`answers/${currentQuestionIndex}/_winners`] = winners;
  updates["state"] = "reveal";
  await gameRef.update(updates);

  revealInProgress = false;
}

nextBtn.addEventListener("click", () => {
  const nextIndex = currentQuestionIndex + 1;
  if (nextIndex >= QUESTIONS.length) {
    gameRef.update({ state: "finished" });
  } else {
    gameRef.update({ state: "question", currentQuestionIndex: nextIndex, questionStartedAt: firebase.database.ServerValue.TIMESTAMP });
  }
});

resetBtn.addEventListener("click", () => {
  if (!confirm("Neues Spiel starten? Alle Mitspieler und Punkte werden gelöscht.")) return;
  gameRef.set({ state: "lobby", currentQuestionIndex: 0, players: {}, answers: {} });
});
