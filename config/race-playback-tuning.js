// Timing for the server payload. Client motion and audio tuning live in src/race.
const PLAYBACK_TUNING = {
  distanceDurationMs: {
    Short: 20_000,
    Medium: 30_000,
    Long: 50_000,
  },
  fallbackDurationMs: 30_000,
  // Minimum gap (180 ms) between adjacent placings.
  animationMinGapMs: 180,
  // Target window for all finishes, as a fraction of race duration.
  finishWindowRatio: 0.12,
};

module.exports = { PLAYBACK_TUNING };
