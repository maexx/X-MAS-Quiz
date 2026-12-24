// Shared question pool used by the solo quiz and the multiplayer mode.
const QUESTIONS = [
  {
    question: "Wenn Jule 2004 geboren wäre, wie viele Buchstaben hätte ihr Vorname dann gehabt?",
    answers: ["5", "6", "7", "8"],
    correct: 3,
    emoji: "🤔",
  },
  {
    question: "Wie hoch liegt der Check-In vom Camping San Martino?",
    answers: ["180 HM", "235 HM", "285 HM", "410 HM"],
    correct: 2,
    emoji: "⛺",
  },
  {
    question: "Wie heißt der berühmte Weihnachtsbaum-Platz in New York?",
    answers: ["Times Square", "Central Park", "Rockefeller Center", "Brooklyn Bridge"],
    correct: 2,
    emoji: "🗽",
    backgroundImage: "Bilder/image-1797339881142.png",
    explanation: "Der große Weihnachtsbaum steht am Rockefeller Center in Manhattan und wird jedes Jahr feierlich beleuchtet.",
  },
  {
    question: "In welchem Land ist es Tradition, an Weihnachten bei KFC zu essen?",
    answers: ["Japan", "USA", "China", "Südkorea"],
    correct: 0,
    emoji: "🍗",
    explanation: "Eine erfolgreiche KFC-Werbekampagne in den 1970er-Jahren machte Brathähnchen in Japan zu einem beliebten Weihnachtsessen.",
  },
  {
    question: "Welche Farbe haben die Beeren eines Mistelzweigs?",
    answers: ["Rot", "Weiß", "Grün", "Gelb"],
    correct: 1,
    emoji: "🌿",
    explanation: "Die bei uns heimische Weißbeerige Mistel trägt weiße, klebrige Beeren.",
  },
  {
    question: "In welchem Land wurde „Stille Nacht, heilige Nacht“ erstmals aufgeführt?",
    answers: ["Deutschland", "Österreich", "Schweiz", "Italien"],
    correct: 1,
    emoji: "🎶",
    explanation: "Das Lied wurde 1818 in der Kirche St. Nikola in Oberndorf bei Salzburg zum ersten Mal aufgeführt.",
  },
  {
    question: "Welches Land schenkt London jedes Jahr einen Weihnachtsbaum für den Trafalgar Square?",
    answers: ["Schweden", "Norwegen", "Dänemark", "Finnland"],
    correct: 1,
    emoji: "🌲",
    explanation: "Norwegen schenkt London den Baum als Dank für die britische Unterstützung im Zweiten Weltkrieg.",
  },
  {
    question: "Wie heißt der Weihnachtsmann in Finnland?",
    answers: ["Joulupukki", "Julenissen", "Jultomten", "Father Frost"],
    correct: 0,
    emoji: "🎅",
    explanation: "Joulupukki ist der finnische Name des Weihnachtsmanns und bedeutet ursprünglich Weihnachtsbock.",
  },
  {
    question: "Sind die Rentiere des Weihnachtsmanns mit ihrem Geweih im Dezember eher männlich oder weiblich?",
    answers: ["Männlich", "Weiblich", "Beide gleich wahrscheinlich", "Keine haben im Dezember ein Geweih"],
    correct: 1,
    emoji: "🦌",
    explanation: "Bei Rentieren tragen beide Geschlechter ein Geweih. Erwachsene Männchen werfen es meist im Spätherbst oder frühen Winter ab; Weibchen behalten es häufig bis ins Frühjahr. Deshalb sind Rentiere mit Geweih im Dezember eher weiblich – Ausnahmen sind möglich.",
  },
  {
    question: "Wohin fliegt Kevins Familie im ersten Teil von „Kevin – Allein zu Haus“?",
    answers: ["Paris", "London", "Miami", "New York"],
    correct: 0,
    emoji: "🏠",
    explanation: "Die Familie McCallister fliegt über Weihnachten nach Paris und lässt Kevin versehentlich zu Hause zurück.",
  },
  {
    question: "In welchem Jahr erschien „Last Christmas“ von Wham!?",
    answers: ["1982", "1984", "1986", "1988"],
    correct: 1,
    emoji: "🎵",
    explanation: "Wham! veröffentlichten „Last Christmas“ im Dezember 1984.",
  },
  {
    question: "Wie heißt der Hund des Grinch?",
    answers: ["Max", "Rex", "Buddy", "Rudolph"],
    correct: 0,
    emoji: "🐶",
    explanation: "Max ist der treue Hund des Grinch und muss sogar als Rentier beim Geschenke-Klau mithelfen.",
  },
  {
    question: "Wie viele Haselnüsse bekommt Aschenbrödel im berühmten Weihnachtsfilm?",
    answers: ["Eine", "Zwei", "Drei", "Vier"],
    correct: 2,
    emoji: "🌰",
    explanation: "In „Drei Haselnüsse für Aschenbrödel“ enthalten die drei Nüsse besondere Kleider für Aschenbrödel.",
  },
  {
    question: "Wer singt „All I Want for Christmas Is You“?",
    answers: ["Mariah Carey", "Whitney Houston", "Celine Dion", "Wham!"],
    correct: 0,
    emoji: "🎤",
    explanation: "Mariah Carey veröffentlichte den Weihnachtshit 1994 auf ihrem Album „Merry Christmas“.",
  },
  {
    question: "Welches Tier wird in Schweden zur Weihnachtszeit als riesige Strohfigur aufgestellt?",
    answers: ["Ziegenbock", "Elch", "Rentier", "Bär"],
    correct: 0,
    emoji: "🐐",
    explanation: "Der berühmte Gävlebock ist eine riesige Version des schwedischen Julbocks aus Stroh.",
  },
  {
    question: "Aus welchem Land stammt der Panettone?",
    answers: ["Italien", "Frankreich", "Spanien", "Deutschland"],
    correct: 0,
    emoji: "🍞",
    explanation: "Panettone ist ein süßes italienisches Hefegebäck aus Mailand, oft mit Rosinen und kandierten Früchten.",
  },
  {
    question: "Welcher Weihnachtsfilm ist hier als Emoji-Rätsel dargestellt?",
    emoji: "👸👠🌰🌰🌰",
    answers: ["Drei Haselnüsse für Aschenbrödel", "Die Eiskönigin", "Der Polarexpress", "Kevin – Allein zu Haus"],
    correct: 0,
    explanation: "Die Prinzessin, der Schuh und die drei Haselnüsse stehen für „Drei Haselnüsse für Aschenbrödel“.",
  },
  {
    question: "Welcher Weihnachtsfilm ist hier als Emoji-Rätsel dargestellt?",
    emoji: "🚂❄️🎅🔔",
    answers: ["Der Polarexpress", "Die Eiskönigin", "Der Grinch", "Kevin – Allein zu Haus"],
    correct: 0,
    explanation: "Der Zug fährt im Film durch die Winternacht zum Nordpol; eine Glocke spielt dort eine besondere Rolle.",
  },
  {
    question: "Welcher Weihnachtsfilm ist hier als Emoji-Rätsel dargestellt?",
    emoji: "👫⛄❄️👑",
    answers: ["Die Eiskönigin", "Der Polarexpress", "Der Grinch", "Drei Haselnüsse für Aschenbrödel"],
    correct: 0,
    explanation: "Die Schwestern Anna und Elsa, Schnee und der Schneemann Olaf stehen für „Die Eiskönigin“.",
  },
  {
    type: "vote",
    question: "Wer würde am ehesten Weihnachten verschlafen?",
    emoji: "😴",
  },
  {
    type: "vote",
    question: "Wer würde bei „Wer wird Millionär?“ am weitesten kommen?",
    emoji: "💰",
  },
  {
    type: "vote",
    question: "Wer würde am ehesten heimlich die Weihnachtsplätzchen vor Heiligabend aufessen?",
    emoji: "🍪",
  },
  {
    type: "guess",
    question: "Wie alt sind alle angemeldeten Mitspieler zusammengerechnet?",
    emoji: "🎂",
    knownAges: {
      "Marlen/Lenchen": 20,
      Jule: 18,
      Papa: 58,
      Niki: 57,
      Linus: 20,
      Levin: 19,
    },
  },
  {
    question: "Wann wurde mit dem Bau des Rottenburger Doms St. Martin begonnen?",
    answers: ["1424", "1484", "1526", "1586"],
    correct: 0,
    emoji: "⛪",
    backgroundImage: "Bilder/image-1797340616071.png",
    explanation: "Mit dem Bau des Rottenburger Doms St. Martin wurde 1424 begonnen.",
  },
  {
    question: "Wie hoch liegt die Wurmlinger Kapelle?",
    answers: ["474 m", "516 m", "628 m", "714 m"],
    correct: 0,
    emoji: "🏔️",
    backgroundImage: "Bilder/image-1797340550664.png",
    explanation: "Die Wurmlinger Kapelle liegt auf 474 Metern Höhe.",
  },
  {
    question: "Wie viele Zacken hat der Stern?",
    answers: ["10", "12", "14", "16"],
    correct: 1,
    emoji: "⭐",
    image: "Bilder/stern-quiz.jpg",
    imageAlt: "Ein beleuchteter Stern auf einem Kreisverkehr",
    explanation: "Der Stern hat 12 Zacken.",
  },
];

function setQuestionImage(question) {
  const image = document.getElementById("question-image");
  if (question && question.image) {
    image.src = question.image;
    image.alt = question.imageAlt;
    image.classList.remove("hidden");
  } else {
    image.classList.add("hidden");
    image.removeAttribute("src");
    image.alt = "";
  }
}

function setQuestionBackground(question) {
  if (question && question.backgroundImage) {
    document.body.style.setProperty("--question-image", `url("${question.backgroundImage}")`);
  } else {
    document.body.style.removeProperty("--question-image");
  }
}
