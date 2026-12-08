// Im Solo-Modus nur klassische Multiple-Choice-Fragen verwenden.
const questions = QUESTIONS.filter((q) => !q.type || q.type === "mc");

let currentIndex = 0;
let score = 0;

const questionCounter = document.getElementById("question-counter");
const questionEmoji = document.getElementById("question-emoji");
const questionText = document.getElementById("question-text");
const answersEl = document.getElementById("answers");
const progressBar = document.getElementById("progress-bar");
const quizSection = document.getElementById("quiz");
const resultSection = document.getElementById("result");
const scoreText = document.getElementById("score-text");
const restartBtn = document.getElementById("restart-btn");

function loadQuestion() {
  const current = questions[currentIndex];
  questionCounter.textContent = `Frage ${currentIndex + 1} von ${questions.length}`;
  questionEmoji.textContent = current.emoji || "";
  questionText.textContent = current.question;
  progressBar.style.width = `${(currentIndex / questions.length) * 100}%`;

  answersEl.innerHTML = "";
  current.answers.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = answer;
    btn.addEventListener("click", () => selectAnswer(index));
    answersEl.appendChild(btn);
  });
}

function selectAnswer(index) {
  const current = questions[currentIndex];
  const buttons = answersEl.querySelectorAll(".answer-btn");

  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === current.correct) {
      btn.classList.add("correct");
    } else if (i === index) {
      btn.classList.add("wrong");
    }
  });

  if (index === current.correct) {
    score++;
  }

  setTimeout(() => {
    currentIndex++;
    if (currentIndex < questions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  }, 900);
}

function showResult() {
  progressBar.style.width = "100%";
  quizSection.classList.add("hidden");
  resultSection.classList.remove("hidden");
  scoreText.textContent = `Du hast ${score} von ${questions.length} Fragen richtig beantwortet! 🎄`;
}

function restartQuiz() {
  currentIndex = 0;
  score = 0;
  resultSection.classList.add("hidden");
  quizSection.classList.remove("hidden");
  loadQuestion();
}

restartBtn.addEventListener("click", restartQuiz);

loadQuestion();
