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
const questionText = document.getElementById("question-text");
const answeredCountEl = document.getElementById("answered-count");
const revealBtn = document.getElementById("reveal-btn");

const correctAnswerText = document.getElementById("correct-answer-text");
const scoreboardEl = document.getElementById("scoreboard");
const nextBtn = document.getElementById("next-btn");

const finalScoreboardEl = document.getElementById("final-scoreboard");
const resetBtn = document.getElementById("reset-btn");

let players = {};
let currentState = "lobby";
let currentQuestionIndex = 0;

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
  const sorted = Object.values(players).sort((a, b) => (b.score || 0) - (a.score || 0));
  targetEl.innerHTML = "";
  sorted.forEach((player) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${player.name}</span><span class="badge">${player.score || 0}</span>`;
    targetEl.appendChild(li);
  });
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
});

gameRef.child("currentQuestionIndex").on("value", (snap) => {
  currentQuestionIndex = snap.val() || 0;
  const current = QUESTIONS[currentQuestionIndex];
  if (!current) return;
  questionCounter.textContent = `Frage ${currentQuestionIndex + 1} von ${QUESTIONS.length}`;
  questionText.textContent = current.question;
});

gameRef.child("answers").on("value", (snap) => {
  const answers = snap.val() || {};
  const answeredForCurrent = answers[currentQuestionIndex] || {};
  const answeredCount = Object.keys(answeredForCurrent).length;
  const playerCount = Object.keys(players).length;
  answeredCountEl.textContent = `${answeredCount} von ${playerCount} haben geantwortet`;
});

startBtn.addEventListener("click", () => {
  gameRef.update({ state: "question", currentQuestionIndex: 0 });
});

revealBtn.addEventListener("click", async () => {
  const current = QUESTIONS[currentQuestionIndex];
  const answersSnap = await gameRef.child(`answers/${currentQuestionIndex}`).once("value");
  const answers = answersSnap.val() || {};

  const updates = {};
  Object.entries(answers).forEach(([playerId, answer]) => {
    if (answer.answerIndex === current.correct) {
      const prevScore = (players[playerId] && players[playerId].score) || 0;
      updates[`players/${playerId}/score`] = prevScore + 1;
    }
  });
  updates["state"] = "reveal";
  await gameRef.update(updates);

  correctAnswerText.textContent = `Richtige Antwort: ${current.answers[current.correct]}`;
});

nextBtn.addEventListener("click", () => {
  const nextIndex = currentQuestionIndex + 1;
  if (nextIndex >= QUESTIONS.length) {
    gameRef.update({ state: "finished" });
  } else {
    gameRef.update({ state: "question", currentQuestionIndex: nextIndex });
  }
});

resetBtn.addEventListener("click", () => {
  if (!confirm("Neues Spiel starten? Alle Mitspieler und Punkte werden gelöscht.")) return;
  gameRef.set({ state: "lobby", currentQuestionIndex: 0, players: {}, answers: {} });
});
