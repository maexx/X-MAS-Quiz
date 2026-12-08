// Spielt eine per Web Audio API synthetisierte "Jingle Bells"-Melodie (gemeinfrei, 1857) als Endlosschleife.
const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25,
};

// [Note, Dauer in Sekunden] – Refrain von "Jingle Bells"
const MELODY = [
  ["E4", 0.3], ["E4", 0.3], ["E4", 0.6],
  ["E4", 0.3], ["E4", 0.3], ["E4", 0.6],
  ["E4", 0.3], ["G4", 0.3], ["C4", 0.3], ["D4", 0.3], ["E4", 0.9],
  ["F4", 0.3], ["F4", 0.3], ["F4", 0.3], ["F4", 0.3],
  ["F4", 0.3], ["E4", 0.3], ["E4", 0.3], ["E4", 0.15], ["E4", 0.15],
  ["E4", 0.3], ["D4", 0.3], ["D4", 0.3], ["E4", 0.3], ["D4", 0.6], ["G4", 0.9],
];

let audioCtx = null;
let musicEnabled = false;
let loopTimeoutId = null;

function playNote(freq, duration, startTime) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function scheduleLoop() {
  if (!musicEnabled) return;
  let t = audioCtx.currentTime + 0.1;
  MELODY.forEach(([note, duration]) => {
    playNote(NOTE_FREQ[note], duration * 0.9, t);
    t += duration;
  });
  const totalDuration = MELODY.reduce((sum, [, duration]) => sum + duration, 0);
  loopTimeoutId = setTimeout(() => scheduleLoop(), totalDuration * 1000);
}

function toggleMusic() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  musicEnabled = !musicEnabled;
  if (musicEnabled) {
    audioCtx.resume();
    scheduleLoop();
  } else if (loopTimeoutId) {
    clearTimeout(loopTimeoutId);
  }
  const btn = document.getElementById("music-toggle-btn");
  if (btn) btn.textContent = musicEnabled ? "🔊" : "🔇";
}

document.getElementById("music-toggle-btn")?.addEventListener("click", toggleMusic);
