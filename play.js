const gameRef = db.ref("game");

const joinSection = document.getElementById("join-section");
const waitingSection = document.getElementById("waiting-section");
const questionSection = document.getElementById("question-section");
const revealSection = document.getElementById("reveal-section");
const finishedSection = document.getElementById("finished-section");

const nameInput = document.getElementById("name-input");
const joinBtn = document.getElementById("join-btn");
const joinErrorEl = document.getElementById("join-error");
const playerNameDisplay = document.getElementById("player-name-display");
const playerCountEl = document.getElementById("player-count");
const playerListEl = document.getElementById("player-list");
const switchPlayerEl = document.getElementById("switch-player");
const currentPlayerNameEl = document.getElementById("current-player-name");
const switchPlayerBtn = document.getElementById("switch-player-btn");

const questionCounter = document.getElementById("question-counter");
const questionEmoji = document.getElementById("question-emoji");
const questionText = document.getElementById("question-text");
const timerBarEl = document.getElementById("timer-bar");
const answersEl = document.getElementById("answers");
const answeredHint = document.getElementById("answered-hint");

const revealHeadline = document.getElementById("reveal-headline");
const correctAnswerText = document.getElementById("correct-answer-text");
const scoreboardEl = document.getElementById("scoreboard");
const finalScoreboardEl = document.getElementById("final-scoreboard");

let playerId = localStorage.getItem("xmasQuizPlayerId");
let playerName = localStorage.getItem("xmasQuizPlayerName");
let players = {};
let allAnswers = {};
let currentQuestionIndex = 0;
let hasAnsweredCurrent = false;
let timeExpired = false;
let lastKnownState = "lobby";
let questionStartedAt = null;
let questionOrder = [];
let timerIntervalId = null;
const ANSWER_TIME_MS = 10000;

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
      timeExpired = true;
      if (lastKnownState === "question") renderQuestion();
    }
  }

  update();
  timerIntervalId = setInterval(update, 100);
}

function showSection(state) {
  const joined = !!playerId;
  joinSection.classList.toggle("hidden", joined);
  switchPlayerEl.classList.toggle("hidden", !joined);
  if (joined) currentPlayerNameEl.textContent = playerName || "";
  waitingSection.classList.toggle("hidden", !joined || state !== "lobby");
  questionSection.classList.toggle("hidden", !joined || state !== "question");
  revealSection.classList.toggle("hidden", !joined || state !== "reveal");
  finishedSection.classList.toggle("hidden", !joined || state !== "finished");
}

function renderScoreboard(targetEl) {
  // Nur bereits ausgewertete Fragen fließen in die Balkenanzeige ein.
  const maxRevealedIndex = lastKnownState === "question" ? currentQuestionIndex - 1 : currentQuestionIndex;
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

async function joinGame() {
  const name = nameInput.value.trim();
  if (!name) return;
  joinErrorEl.classList.add("hidden");
  joinBtn.disabled = true;
  try {
    const newPlayerRef = gameRef.child("players").push();
    await newPlayerRef.set({ name, score: 0 });
    playerId = newPlayerRef.key;
    playerName = name;
    localStorage.setItem("xmasQuizPlayerId", playerId);
    localStorage.setItem("xmasQuizPlayerName", playerName);
    playerNameDisplay.textContent = playerName;
    showSection(lastKnownState);
  } catch (err) {
    joinErrorEl.textContent = `Beitreten fehlgeschlagen: ${err.message}`;
    joinErrorEl.classList.remove("hidden");
  } finally {
    joinBtn.disabled = false;
  }
}

joinBtn.addEventListener("click", joinGame);
nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") joinGame();
});

switchPlayerBtn.addEventListener("click", () => {
  if (!confirm("Als andere Person beitreten? Deine aktuelle Punktzahl geht dabei verloren.")) return;
  if (playerId) gameRef.child(`players/${playerId}`).remove();
  localStorage.removeItem("xmasQuizPlayerId");
  localStorage.removeItem("xmasQuizPlayerName");
  playerId = null;
  playerName = null;
  nameInput.value = "";
  showSection(lastKnownState);
});

function renderQuestion() {
  const current = getCurrentQuestion();
  if (!current) return;
  questionCounter.textContent = `Frage ${currentQuestionIndex + 1} von ${QUESTIONS.length}`;
  questionEmoji.textContent = current.emoji || "";
  questionText.textContent = current.question;
  answersEl.innerHTML = "";
  answeredHint.classList.toggle("hidden", !hasAnsweredCurrent);
  const locked = hasAnsweredCurrent || timeExpired;

  if (current.type === "vote") {
    Object.entries(players).forEach(([targetId, player]) => {
      const btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.textContent = player.name;
      btn.disabled = locked;
      btn.addEventListener("click", () => submitVote(targetId));
      answersEl.appendChild(btn);
    });
  } else if (current.type === "guess") {
    const input = document.createElement("input");
    input.type = "number";
    input.className = "text-input";
    input.placeholder = "Deine Schätzung";
    input.disabled = locked;
    answersEl.appendChild(input);

    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = "Absenden";
    btn.disabled = locked;
    btn.addEventListener("click", () => {
      const value = parseInt(input.value, 10);
      if (!Number.isNaN(value)) submitGuess(value);
    });
    answersEl.appendChild(btn);
  } else {
    current.answers.forEach((answer, index) => {
      const btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.textContent = answer;
      btn.disabled = locked;
      btn.addEventListener("click", () => submitAnswer(index));
      answersEl.appendChild(btn);
    });
  }
}

async function submitAnswer(index) {
  if (hasAnsweredCurrent || !playerId) return;
  hasAnsweredCurrent = true;
  await gameRef.child(`answers/${currentQuestionIndex}/${playerId}`).set({
    answerIndex: index,
    time: Date.now(),
  });
  renderQuestion();
}

async function submitVote(targetPlayerId) {
  if (hasAnsweredCurrent || !playerId) return;
  hasAnsweredCurrent = true;
  await gameRef.child(`answers/${currentQuestionIndex}/${playerId}`).set({
    votedForPlayerId: targetPlayerId,
    time: Date.now(),
  });
  renderQuestion();
}

async function submitGuess(value) {
  if (hasAnsweredCurrent || !playerId) return;
  hasAnsweredCurrent = true;
  await gameRef.child(`answers/${currentQuestionIndex}/${playerId}`).set({
    guessValue: value,
    time: Date.now(),
  });
  renderQuestion();
}

gameRef.child("players").on("value", (snap) => {
  players = snap.val() || {};
  playerCountEl.textContent = Object.keys(players).length;
  playerListEl.innerHTML = "";
  Object.values(players).forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${p.name}</span>`;
    playerListEl.appendChild(li);
  });
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);

  // Falls der Raum zurückgesetzt wurde, erneut beitreten lassen.
  if (playerId && !players[playerId]) {
    playerId = null;
    localStorage.removeItem("xmasQuizPlayerId");
    localStorage.removeItem("xmasQuizPlayerName");
  }
  showSection(lastKnownState);
});

gameRef.child("answers").on("value", (snap) => {
  allAnswers = snap.val() || {};
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
});

gameRef.child("state").on("value", (snap) => {
  lastKnownState = snap.val() || "lobby";
  if (lastKnownState === "question") {
    hasAnsweredCurrent = false;
    timeExpired = false;
  }
  showSection(lastKnownState);
  if (lastKnownState === "question") {
    renderQuestion();
    startTimerBar(questionStartedAt);
  }
  if (lastKnownState === "reveal") renderReveal();
  renderScoreboard(scoreboardEl);
  renderScoreboard(finalScoreboardEl);
});

gameRef.child("currentQuestionIndex").on("value", (snap) => {
  currentQuestionIndex = snap.val() || 0;
  gameRef.child(`answers/${currentQuestionIndex}/${playerId}`).once("value").then((answerSnap) => {
    hasAnsweredCurrent = answerSnap.exists();
    if (lastKnownState === "question") renderQuestion();
  });
});

gameRef.child("questionOrder").on("value", (snap) => {
  questionOrder = snap.val() || [];
  if (lastKnownState === "question") renderQuestion();
});

gameRef.child("questionStartedAt").on("value", (snap) => {
  questionStartedAt = snap.val();
  if (lastKnownState === "question") startTimerBar(questionStartedAt);
});

async function renderReveal() {
  const current = getCurrentQuestion();
  if (!current || !playerId) return;
  const roundSnap = await gameRef.child(`answers/${currentQuestionIndex}`).once("value");
  const round = roundSnap.val() || {};
  const winnersRaw = round._winners || [];
  const winners = Array.isArray(winnersRaw) ? winnersRaw : Object.values(winnersRaw);
  const iWon = winners.includes(playerId);

  if (current.type === "vote") {
    const myAnswer = round[playerId];
    const myVoteName = myAnswer && players[myAnswer.votedForPlayerId] ? players[myAnswer.votedForPlayerId].name : "niemanden";
    const winnerNames = winners.map((id) => (players[id] ? players[id].name : "?")).join(", ");
    revealHeadline.textContent = iWon ? "🏆 Du hast die meisten Stimmen bekommen!" : "📊 Ergebnis";
    correctAnswerText.textContent = `Du hast für ${myVoteName} gestimmt. ${
      winnerNames ? `Die meisten Stimmen bekommt: ${winnerNames}` : "Niemand hat abgestimmt."
    }`;
  } else if (current.type === "guess") {
    const myAnswer = round[playerId];
    revealHeadline.textContent = iWon ? "🎯 Du warst am nächsten dran!" : "📊 Ergebnis";
    correctAnswerText.textContent = `Deine Schätzung: ${myAnswer ? myAnswer.guessValue : "-"} Jahre — Tatsächliche Summe: ${round._actualValue} Jahre`;
  } else {
    const myAnswer = round[playerId];
    const myAnswerText = myAnswer ? current.answers[myAnswer.answerIndex] : "keine Antwort abgegeben";
    const wasCorrect = myAnswer && myAnswer.answerIndex === current.correct;
    revealHeadline.textContent = wasCorrect ? "✅ Richtig!" : "❌ Leider falsch";
    correctAnswerText.textContent = `Deine Antwort: ${myAnswerText} — Richtige Antwort: ${current.answers[current.correct]}`;
  }
  } else if (current.type === "guess") {
    const myAnswer = round[playerId];
    revealHeadline.textContent = iWon ? "🎯 Du warst am nächsten dran!" : "📊 Ergebnis";
    correctAnswerText.textContent = `Tatsächliche Summe: ${round._actualValue} Jahre${
      myAnswer ? ` (deine Schätzung: ${myAnswer.guessValue})` : ""
    }`;
  } else {
    const myAnswer = round[playerId];
    const wasCorrect = myAnswer && myAnswer.answerIndex === current.correct;
    revealHeadline.textContent = wasCorrect ? "✅ Richtig!" : "❌ Leider falsch";
    correctAnswerText.textContent = `Richtige Antwort: ${current.answers[current.correct]}`;
  }
}

if (playerId) {
  playerNameDisplay.textContent = playerName || "";
}
