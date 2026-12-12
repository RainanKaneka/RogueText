// Gerenciador de Áudio para RogueText

export type TrackName = "title" | "dungeon" | "boss";
export type SfxName =
  | "hover" | "parry" | "hit"
  | "critico" | "parryPerfeito" | "parryParcial" | "dano" | "debuff" | "pocao"
  | "bau" | "magia" | "forja" | "equipar" | "derrota";

const tracks: Record<TrackName, string> = {
  title: "/ost/xDeviruchi - Title Theme .wav",
  dungeon: "/ost/xDeviruchi - Mysterious Dungeon.wav",
  boss: "/ost/xDeviruchi - Decisive Battle.wav"
};

/** Sons com mais de um arquivo tocam uma variação aleatória a cada vez. */
export const sfxFiles: Record<SfxName, string | string[]> = {
  hover: "/ost/sounds/Menu Selection Click.wav",
  parry: "/ost/sounds/sd_0.wav",
  hit: "/ost/sounds/hit01.wav",
  critico: [1, 2, 3, 4, 5].map(n => `/ost/sounds/critico-${n}.wav`),
  parryPerfeito: "/ost/sounds/parry-perfeito.wav",
  parryParcial: "/ost/sounds/parry-perfeito.wav",
  dano: "/ost/sounds/jogador-dano.wav",
  debuff: "/ost/sounds/debuff.wav",
  pocao: "/ost/sounds/beber-pocao.wav",
  bau: "/ost/sounds/abrir-bau.wav",
  magia: "/ost/sounds/usar-magia.wav",
  forja: "/ost/sounds/forjar-arma.wav",
  equipar: "/ost/sounds/equipar-arma.wav",
  derrota: "/ost/sounds/perder-expedicao.wav",
};

export let musicVolume: number = 0.05;
export let sfxVolume: number = 0.5;

let currentAudio: HTMLAudioElement | null = null;
let currentTrackName: TrackName | null = null;
export let isMuted: boolean = true;

let heartbeatAudio: HTMLAudioElement | null = null;

// Tenta recuperar os volumes salvos
try {
  const savedMusic = localStorage.getItem("rt_music_vol");
  if (savedMusic !== null) musicVolume = parseFloat(savedMusic);
  
  const savedSfx = localStorage.getItem("rt_sfx_vol");
  if (savedSfx !== null) sfxVolume = parseFloat(savedSfx);
} catch (e) {}

export function initMusic() {
  const muteBtn = document.getElementById("mute-btn");
  if (muteBtn) {
    muteBtn.onclick = () => toggleMute();
    muteBtn.textContent = isMuted ? "🔇" : "🔊";
  }

  // Pre-load heartbeat
  heartbeatAudio = new Audio("/ost/sounds/heartbeat_slow_0.wav");
  heartbeatAudio.loop = true;
}

export function playMusic(track: TrackName) {
  if (currentTrackName === track) return; 

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  currentTrackName = track;
  currentAudio = new Audio(tracks[track]);
  currentAudio.loop = true;
  currentAudio.volume = musicVolume;

  if (isMuted) {
    currentAudio.muted = true;
  } else {
    currentAudio.play().catch((err) => {
      console.warn("Autoplay blocked by browser. Awaiting user interaction.", err);
    });
  }
}

/**
 * Ajuste por som, sobre o volume de efeitos do jogador. Os arquivos vêm de pacotes diferentes,
 * com volumes bem diferentes (medidos com ffmpeg volumedetect); isto os nivela.
 * `velocidade` < 1 deixa o som mais grave (o parry parcial é o perfeito, mais baixo e grave).
 */
const AJUSTE_SFX: Partial<Record<SfxName, { ganho: number; velocidade?: number }>> = {
  critico: { ganho: 0.6 },
  parryPerfeito: { ganho: 0.3 },
  parryParcial: { ganho: 0.22, velocidade: 0.8 },
  dano: { ganho: 0.3 },
  debuff: { ganho: 0.35 },
  pocao: { ganho: 0.5 },
  bau: { ganho: 0.6 },
  magia: { ganho: 0.45 },
  forja: { ganho: 0.3 },
  equipar: { ganho: 0.35 },
  derrota: { ganho: 0.45 },
};

const sfxInstances = Object.fromEntries(
  (Object.entries(sfxFiles) as [SfxName, string | string[]][]).map(([nome, arq]) => [nome, (Array.isArray(arq) ? arq : [arq]).map(a => new Audio(a))]),
) as Record<SfxName, HTMLAudioElement[]>;

/** Toca um efeito sonoro. `atrasoMs` evita que dois sons do mesmo instante se atropelem. */
export function playSfx(type: SfxName, atrasoMs = 0) {
  if (isMuted) return;
  if (atrasoMs > 0) { setTimeout(() => playSfx(type), atrasoMs); return; }
  const variacoes = sfxInstances[type];
  const sfx = variacoes[Math.floor(Math.random() * variacoes.length)]!;
  const ajuste = AJUSTE_SFX[type];
  sfx.volume = Math.min(1, sfxVolume * (ajuste?.ganho ?? 1));
  if (ajuste?.velocidade) { sfx.preservesPitch = false; sfx.playbackRate = ajuste.velocidade; }
  sfx.currentTime = 0;
  sfx.play().catch(() => {});
}

export function updateHeartbeat(ratio: number) {
  if (!heartbeatAudio) return;
  
  if (ratio <= 0.25 && ratio > 0) {
    if (heartbeatAudio.paused && !isMuted) {
      heartbeatAudio.volume = sfxVolume;
      heartbeatAudio.play().catch(() => {});
    }
  } else {
    if (!heartbeatAudio.paused) {
      heartbeatAudio.pause();
      heartbeatAudio.currentTime = 0;
    }
  }
}

export function setMusicVolume(v: number) {
  musicVolume = v;
  if (currentAudio) currentAudio.volume = v;
  localStorage.setItem("rt_music_vol", v.toString());
}

export function setSfxVolume(v: number) {
  sfxVolume = v;
  if (heartbeatAudio) heartbeatAudio.volume = v;
  localStorage.setItem("rt_sfx_vol", v.toString());
}

export function toggleMute() {
  isMuted = !isMuted;

  const muteBtn = document.getElementById("mute-btn");
  if (muteBtn) {
    muteBtn.textContent = isMuted ? "🔇" : "🔊";
  }

  if (currentAudio) {
    currentAudio.muted = isMuted;
    if (!isMuted && currentAudio.paused) {
      currentAudio.play().catch(console.error);
    }
  }
  
  if (heartbeatAudio) {
    heartbeatAudio.muted = isMuted;
  }
}
