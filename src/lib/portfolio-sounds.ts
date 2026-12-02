type SoundName = "click" | "match" | "warning" | "ambience";

const soundFiles: Record<SoundName, string> = {
  click: "/sounds/mouse-click.mp3",
  match: "/sounds/correct-match.mp3",
  warning: "/sounds/bug-warning.mp3",
  ambience: "/sounds/lock-ambience.mp3",
};

const audioPlayers = new Map<SoundName, HTMLAudioElement>();

export function portfolioSoundsEnabled() {
  return window.localStorage.getItem("portfolio-sounds") !== "off";
}

export function setPortfolioSoundsEnabled(enabled: boolean) {
  window.localStorage.setItem("portfolio-sounds", enabled ? "on" : "off");
}

export function playPortfolioSound(name: SoundName) {
  if (typeof window === "undefined" || !portfolioSoundsEnabled()) return;
  let player = audioPlayers.get(name);
  if (!player) {
    player = new Audio(soundFiles[name]);
    player.preload = "auto";
    player.volume = name === "click" ? 0.2 : name === "ambience" ? 0.28 : 0.42;
    player.loop = name === "ambience";
    audioPlayers.set(name, player);
  }
  if (name !== "ambience" || player.paused) {
    player.pause();
    player.currentTime = 0;
  }
  void player.play().catch(() => undefined);
}

export function stopPortfolioSound(name: SoundName) {
  const player = audioPlayers.get(name);
  if (!player) return;
  player.pause();
  player.currentTime = 0;
}
