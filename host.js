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
const scoreboardEl = document.getElementById("scoreboard");
const nextBtn = document.getElementById("next-btn");

const finalScoreboardEl = document.getElementById("final-scoreboard");
const resetBtn = document.getElementById("reset-btn");

let players = {};
let allAnswers = {};
let currentState = "lobby";
let currentQuestionIndex = 0;
let currentGuessActualValue = 0;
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

  update();
  timerIntervalId = setInterval(update, 100);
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
  if (!current || current.type !== "guess" || !current.knownAges) {
    guessHelperEl.classList.add("hidden");
    guessHelperEl.innerHTML = "";
    return;
  }
  guessHelperEl.classList.remove("hidden");
  guessHelperEl.innerHTML = "";

  const hint = document.createElement("p");
  hint.textContent = "Wer ist heute dabei?";
  guessHelperEl.appendChild(hint);

  const list = document.createElement("div");
  list.className = "checkbox-list";
  const sumEl = document.createElement("p");
  sumEl.className = "guess-sum";

  function recomputeSum() {
    let sum = 0;
    Object.entries(current.knownAges).forEach(([name, age]) => {
      const cb = document.getElementById(`age-cb-${name}`);
      if (cb && cb.checked) sum += age;
    });
    currentGuessActualValue = sum;
    sumEl.textContent = `Summe: ${sum} Jahre`;
  }

  Object.entries(current.knownAges).forEach(([name, age]) => {
    const label = document.createElement("label");
    label.className = "checkbox-label";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = `age-cb-${name}`;
    cb.checked = true;
    cb.addEventListener("change", recomputeSum);
    label.appendChild(cb);
    label.append(` ${name} (${age})`);
    list.appendChild(label);
  });

  guessHelperEl.appendChild(list);
  guessHelperEl.appendChild(sumEl);
  recomputeSum();
}

gameRef.child("players").on("value", (snap) => {
  players = snap.val() || {};
  const names = Object.values(players);
  playerCountEl.textContent = names.length;
  playerListEl.innerHTML = "";
  names.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${p.name}</span>`;
    playerListEl.appendChild(li);
  });
  startBtn.disabled = names.length === 0;
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
});

gameRef.child("state").on("value", (snap) => {
  currentState = snap.val() || "lobby";
  showSection(currentState);
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
  if (currentState === "question") startTimerBar(questionStartedAt);
});

gameRef.child("currentQuestionIndex").on("value", (snap) => {
  currentQuestionIndex = snap.val() || 0;
  updateQuestionDisplay();
});

gameRef.child("questionOrder").on("value", (snap) => {
  questionOrder = snap.val() || [];
  updateQuestionDisplay();
});

function updateQuestionDisplay() {
  const current = getCurrentQuestion();
  if (!current) return;
  questionCounter.textContent = `Frage ${currentQuestionIndex + 1} von ${QUESTIONS.length}`;
  questionEmoji.textContent = current.emoji || "";
  questionText.textContent = current.question;
  renderGuessHelper(current);
}

gameRef.child("questionStartedAt").on("value", (snap) => {
  questionStartedAt = snap.val();
  if (currentState === "question") startTimerBar(questionStartedAt);
});

gameRef.child("answers").on("value", (snap) => {
  allAnswers = snap.val() || {};
  const answeredForCurrent = allAnswers[currentQuestionIndex] || {};
  const answeredCount = Object.keys(answeredForCurrent).filter((k) => !k.startsWith("_")).length;
  const playerCount = Object.keys(players).length;
  answeredCountEl.textContent = `${answeredCount} von ${playerCount} haben geantwortet`;
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
});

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
  revealInProgress = true;
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  const current = getCurrentQuestion();
  const answersSnap = await gameRef.child(`answers/${currentQuestionIndex}`).once("value");
  const answers = answersSnap.val() || {};
  const updates = {};
  let winners = [];
  let revealText = "";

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
    const names = winners.map((id) => (players[id] ? players[id].name : "?")).join(", ");
    revealText = winners.length ? `Die meisten Stimmen bekommt: ${names} (${maxVotes} Stimmen)` : "Niemand hat abgestimmt.";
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
    revealText = `Die tatsächliche Summe: ${actualValue} Jahre`;
    updates[`answers/${currentQuestionIndex}/_actualValue`] = actualValue;
  } else {
    winners = Object.entries(answers)
      .filter(([, a]) => a.answerIndex === current.correct)
      .map(([playerId]) => playerId);
    revealText = `Richtige Antwort: ${current.answers[current.correct]}`;
  }

  winners.forEach((playerId) => {
    const prevScore = (players[playerId] && players[playerId].score) || 0;
    updates[`players/${playerId}/score`] = prevScore + 1;
  });
  updates[`answers/${currentQuestionIndex}/_winners`] = winners;
  updates["state"] = "reveal";
  await gameRef.update(updates);

  correctAnswerText.textContent = revealText;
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
