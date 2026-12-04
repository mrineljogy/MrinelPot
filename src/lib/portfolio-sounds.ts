type SoundName = "click" | "match" | "warning" | "ambience";
type EffectName = Exclude<SoundName, "ambience">;

const soundFiles: Record<SoundName, string> = {
  click: "/sounds/mouse-click.mp3",
  match: "/sounds/correct-match.mp3",
  warning: "/sounds/bug-warning.mp3",
  ambience: "/sounds/lock-ambience.mp3",
};

const effectNames: EffectName[] = ["click", "match", "warning"];
const effectBuffers = new Map<EffectName, AudioBuffer>();
const effectLoads = new Map<EffectName, Promise<AudioBuffer>>();
const audioPlayers = new Map<SoundName, HTMLAudioElement>();
const maximumEffectDelayMs = 350;
let audioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  audioContext ??= new AudioContext();
  return audioContext;
};

const loadEffect = (name: EffectName) => {
  const cached = effectBuffers.get(name);
  if (cached) return Promise.resolve(cached);

  const loading = effectLoads.get(name);
  if (loading) return loading;

  const context = getAudioContext();
  if (!context) return Promise.reject(new Error("Web Audio is unavailable."));

  const request = fetch(soundFiles[name])
    .then((response) => {
      if (!response.ok) throw new Error(`Could not load ${soundFiles[name]}.`);
      return response.arrayBuffer();
    })
    .then((data) => context.decodeAudioData(data))
    .then((buffer) => {
      effectBuffers.set(name, buffer);
      return buffer;
    })
    .catch((error: unknown) => {
      effectLoads.delete(name);
      throw error;
    });

  effectLoads.set(name, request);
  return request;
};

const resumeAudio = () => {
  const context = getAudioContext();
  if (context?.state === "suspended") {
    void context.resume().catch(() => undefined);
  }
};

if (typeof window !== "undefined") {
  effectNames.forEach((name) => {
    void loadEffect(name).catch((error: unknown) => {
      console.warn(`Portfolio sound "${name}" could not preload.`, error);
    });
  });
  window.addEventListener("pointerdown", resumeAudio, { passive: true });
  window.addEventListener("keydown", resumeAudio);
}

export function portfolioSoundsEnabled() {
  return typeof window !== "undefined" && window.localStorage.getItem("portfolio-sounds") !== "off";
}

export function setPortfolioSoundsEnabled(enabled: boolean) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("portfolio-sounds", enabled ? "on" : "off");
  }
}

const playBuffer = (name: EffectName, buffer: AudioBuffer) => {
  const context = getAudioContext();
  if (!context) return;

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  gain.gain.value = name === "click" ? 0.2 : 0.42;
  source.connect(gain);
  gain.connect(context.destination);

  const start = () => {
    if (portfolioSoundsEnabled() && context.state === "running") {
      source.start();
    }
  };

  if (context.state === "running") {
    start();
  } else {
    void context.resume().then(start).catch((error: unknown) => {
      console.warn(`Portfolio sound "${name}" could not play.`, error);
    });
  }
};

const createAudioPlayer = (name: SoundName) => {
  const player = new Audio(soundFiles[name]);
  player.preload = "auto";
  player.volume = name === "ambience" ? 0.28 : name === "click" ? 0.2 : 0.42;
  player.loop = name === "ambience";
  audioPlayers.set(name, player);
  player.load();
  return player;
};

export function playPortfolioSound(name: SoundName) {
  if (!portfolioSoundsEnabled()) return;

  if (name === "ambience") {
    const player = audioPlayers.get(name) ?? createAudioPlayer(name);
    if (!player.paused) return;
    void player.play().catch((error: unknown) => {
      console.warn("Portfolio ambience could not play.", error);
    });
    return;
  }

  const context = getAudioContext();
  if (!context) {
    const player = audioPlayers.get(name) ?? createAudioPlayer(name);
    if (player.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    player.pause();
    player.currentTime = 0;
    void player.play().catch(() => undefined);
    return;
  }

  const requestedAt = performance.now();
  const buffer = effectBuffers.get(name);
  if (buffer) {
    playBuffer(name, buffer);
    return;
  }

  void loadEffect(name)
    .then((loadedBuffer) => {
      // Drop an effect if decoding took too long, so it never fires late.
      if (performance.now() - requestedAt <= maximumEffectDelayMs) {
        playBuffer(name, loadedBuffer);
      }
    })
    .catch((error: unknown) => {
      console.warn(`Portfolio sound "${name}" could not play.`, error);
    });
}

export function stopPortfolioSound(name: SoundName) {
  const player = audioPlayers.get(name);
  if (!player) return;
  player.pause();
  player.currentTime = 0;
}
