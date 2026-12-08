const questions = [
  {
    question: "In welchem Monat feiern wir traditionell Weihnachten?",
    answers: ["November", "Dezember", "Januar", "Oktober"],
    correct: 1,
  },
  {
    question: "Wie heißt der Weihnachtsmann in den USA?",
    answers: ["Santa Claus", "Papa Noel", "Sinterklaas", "Father Frost"],
    correct: 0,
  },
  {
    question: "Welches Tier zieht traditionell den Schlitten des Weihnachtsmanns?",
    answers: ["Pferde", "Elche", "Rentiere", "Hunde"],
    correct: 2,
  },
  {
    question: "An welchem Tag wird in Deutschland der Heiligabend gefeiert?",
    answers: ["23. Dezember", "24. Dezember", "25. Dezember", "26. Dezember"],
    correct: 1,
  },
  {
    question: "Wie heißt der berühmte Weihnachtsbaum-Platz in New York?",
    answers: ["Times Square", "Central Park", "Rockefeller Center", "Brooklyn Bridge"],
    correct: 2,
  },
  {
    question: "Welche Farbe hat traditionell der Weihnachtsmann-Anzug?",
    answers: ["Grün", "Blau", "Rot", "Gold"],
    correct: 2,
  },
  {
    question: "Was bringt der Nikolaus am 6. Dezember in die Schuhe?",
    answers: ["Geschenke", "Süßigkeiten und kleine Gaben", "Kohle", "Geld"],
    correct: 1,
  },
  {
    question: "Wie viele Rentiere zieht der Schlitten des Weihnachtsmanns klassischerweise?",
    answers: ["6", "8", "10", "12"],
    correct: 1,
  },
];

let currentIndex = 0;
let score = 0;

const questionCounter = document.getElementById("question-counter");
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
