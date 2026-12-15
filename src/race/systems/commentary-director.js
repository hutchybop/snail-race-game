import { COMMENTARY_PASS_A } from "../assets/commentary-manifest";

const DEFAULT_VOLUME = 0.95;
const MIN_GAP_BETWEEN_LINES_MS = 3200;
const DEFAULT_LINE_DURATION_MS = 4200;
const FINISH_START_GUARD_MS = 1400;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function hashSeedString(seedText) {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRng(seedText) {
  let state = hashSeedString(seedText) || 0x6d2b79f5;
  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleDeterministic(items, rng) {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function percentOf(durationMs, minRatio, maxRatio, rng) {
  const ratio = minRatio + (maxRatio - minRatio) * rng();
  return Math.round(durationMs * clamp(ratio, 0, 1));
}

export class CommentaryDirector {
  constructor(scene, { raceSeed, durationMs, finishTriggerTimeMs }) {
    this.scene = scene;
    this.seedText = `${raceSeed}:commentary:passA`;
    this.rng = createSeededRng(this.seedText);
    this.durationMs = durationMs;
    this.finishTriggerTimeMs = Number.isFinite(finishTriggerTimeMs) ? finishTriggerTimeMs : durationMs;
    this.activeSound = null;
    this.nextAllowedAtMs = 0;
    this.isPaused = true;
    this.winnerPlayed = false;
    this.pools = {};
    this.cues = [];
    this.initializeRunState();
  }

  buildCueTimeline(durationMs) {
    return [
      { atMs: Math.round(550 + this.rng() * 850), pool: "raceStart" },
      { atMs: percentOf(durationMs, 0.12, 0.24, this.rng), pool: "earlyRace" },
      { atMs: percentOf(durationMs, 0.36, 0.52, this.rng), pool: "midRace" },
      { atMs: percentOf(durationMs, 0.56, 0.7, this.rng), pool: "funny" },
      { atMs: percentOf(durationMs, 0.74, 0.84, this.rng), pool: "finalStretch" },
    ];
  }

  reset() {
    this.stopActiveSound();
    this.nextAllowedAtMs = 0;
    this.isPaused = true;
    this.winnerPlayed = false;
    this.initializeRunState();
  }

  initializeRunState() {
    this.rng = createSeededRng(this.seedText);
    this.pools = {
      raceStart: shuffleDeterministic(COMMENTARY_PASS_A.raceStart, this.rng),
      earlyRace: shuffleDeterministic(COMMENTARY_PASS_A.earlyRace, this.rng),
      midRace: shuffleDeterministic(COMMENTARY_PASS_A.midRace, this.rng),
      finalStretch: shuffleDeterministic(COMMENTARY_PASS_A.finalStretch, this.rng),
      raceWinner: shuffleDeterministic(COMMENTARY_PASS_A.raceWinner, this.rng),
      funny: shuffleDeterministic(COMMENTARY_PASS_A.funny, this.rng),
    };
    this.cues = this.buildCueTimeline(this.durationMs).sort((a, b) => a.atMs - b.atMs);
  }

  stopActiveSound() {
    if (!this.activeSound) return;
    this.activeSound.stop();
    this.activeSound.destroy();
    this.activeSound = null;
  }

  setPaused(paused) {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    if (!this.activeSound) return;
    if (paused && this.activeSound.isPlaying) this.activeSound.pause();
    if (!paused && this.activeSound.isPaused) this.activeSound.resume();
  }

  nextClipFrom(poolName) {
    const pool = this.pools[poolName];
    if (!pool || pool.length === 0) return null;
    return pool.shift() || null;
  }

  playFromPool(poolName, nowMs, options = {}) {
    const { force = false } = options;
    if (this.isPaused && !force) return false;
    if (nowMs < this.nextAllowedAtMs && !force) return false;
    if ((this.activeSound?.isPlaying || this.activeSound?.isPaused) && !force) return false;
    if (force) {
      this.stopActiveSound();
    }

    const clip = this.nextClipFrom(poolName);
    if (!clip || !this.scene.cache.audio.exists(clip.key)) return false;

    if (!force) {
      const safeWindowEndsAt = nowMs + DEFAULT_LINE_DURATION_MS + FINISH_START_GUARD_MS;
      if (safeWindowEndsAt >= this.finishTriggerTimeMs) {
        return false;
      }
    }

    const sound = this.scene.sound.add(clip.key, { volume: DEFAULT_VOLUME });
    sound.once("complete", () => {
      this.nextAllowedAtMs = Math.max(this.nextAllowedAtMs, nowMs + MIN_GAP_BETWEEN_LINES_MS);
      sound.destroy();
      if (this.activeSound === sound) {
        this.activeSound = null;
      }
    });
    this.activeSound = sound;
    sound.play();
    return true;
  }

  playWinner(nowMs) {
    if (this.winnerPlayed) return false;
    const didPlay = this.playFromPool("raceWinner", nowMs, { force: true });
    if (didPlay) {
      this.winnerPlayed = true;
    }
    return didPlay;
  }

  update(elapsedMs) {
    if (this.isPaused) return;
    if (this.activeSound?.isPlaying || this.activeSound?.isPaused) return;
    if (elapsedMs < this.nextAllowedAtMs) return;

    while (this.cues.length && elapsedMs >= this.cues[0].atMs) {
      const cue = this.cues.shift();
      if (!cue) break;
      if (this.playFromPool(cue.pool, elapsedMs)) {
        break;
      }
    }
  }
}
