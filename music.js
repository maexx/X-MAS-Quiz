const TRACKS = [
  "Musik/lilex-snowlight-serenade-451021.mp3",
  "Musik/leberch-we-wish-you-a-merry-christmas-437018.mp3",
  "Musik/leberch-christmas-437016.mp3",
  "Musik/gregorquendel-we-wish-you-a-merry-christmas-arranged-for-strings-182924.mp3",
  "Musik/bernhard_schuermann-leise-rieselt-der-schnee-128570.mp3",
  "Musik/alexgrohl-christmas-music-21048.mp3",
];

let playlist = [];
let currentTrackIndex = 0;
let musicEnabled = false;
const audio = new Audio();
audio.volume = 0.15;

function shuffleTracks() {
  playlist = [...TRACKS];
  for (let i = playlist.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [playlist[i], playlist[randomIndex]] = [playlist[randomIndex], playlist[i]];
  }
  currentTrackIndex = 0;
}

function playCurrentTrack() {
  if (!musicEnabled) return;
  audio.src = playlist[currentTrackIndex];
  audio.play().catch(() => {
    musicEnabled = false;
    updateMusicButton();
  });
}

function updateMusicButton() {
  const btn = document.getElementById("music-toggle-btn");
  if (btn) btn.textContent = musicEnabled ? "🔊" : "🔇";
}

function toggleMusic() {
  musicEnabled = !musicEnabled;

  if (musicEnabled) {
    if (playlist.length === 0) shuffleTracks();
    playCurrentTrack();
  } else {
    audio.pause();
  }

  updateMusicButton();
}

audio.addEventListener("ended", () => {
  currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
  playCurrentTrack();
});

document.getElementById("music-toggle-btn")?.addEventListener("click", toggleMusic);
