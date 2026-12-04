type SoundName = "click" | "match" | "warning" | "ambience";

const soundFiles: Record<SoundName, string> = {
  click: "/sounds/mouse-click.mp3",
  match: "/sounds/correct-match.mp3",
  warning: "/sounds/bug-warning.mp3",
  ambience: "/sounds/lock-ambience.mp3",
};

const audioPlayers = new Map<SoundName, HTMLAudioElement>();
const shortEffects: SoundName[] = ["click", "match", "warning"];

const createPlayer = (name: SoundName) => {
  const player = new Audio();
  player.preload = "auto";
  player.volume = name === "click" ? 0.2 : name === "ambience" ? 0.28 : 0.42;
  player.loop = name === "ambience";
  player.src = soundFiles[name];
  audioPlayers.set(name, player);
  player.load();
  return player;
};

// Load the short effects while the visitor is reading the intro, so their
// first button press does not also have to fetch and decode an MP3.
if (typeof window !== "undefined") {
  shortEffects.forEach(createPlayer);
}

export function portfolioSoundsEnabled() {
  return window.localStorage.getItem("portfolio-sounds") !== "off";
}

export function setPortfolioSoundsEnabled(enabled: boolean) {
  window.localStorage.setItem("portfolio-sounds", enabled ? "on" : "off");
}

export function playPortfolioSound(name: SoundName) {
  if (typeof window === "undefined" || !portfolioSoundsEnabled()) return;
  const player = audioPlayers.get(name) ?? createPlayer(name);

  // Do not leave a sound queued while its file is still downloading. That can
  // make it play well after the click that caused it.
  if (player.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;

  if (name !== "ambience") {
    player.pause();
    player.currentTime = 0;
  } else if (!player.paused) {
    return;
  }

  void player.play().catch((error: unknown) => {
    if (name !== "ambience") {
      console.warn(`Portfolio sound "${name}" could not play.`, error);
    }
  });
}

export function stopPortfolioSound(name: SoundName) {
  const player = audioPlayers.get(name);
  if (!player) return;
  player.pause();
  player.currentTime = 0;
}
