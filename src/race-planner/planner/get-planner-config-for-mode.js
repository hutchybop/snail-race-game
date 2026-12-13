const { PLANNING_MODE } = require("../types");

const RELAXED_OVERRIDE_HARD_CAP = Number.MAX_SAFE_INTEGER;

const getPlannerConfigForMode = (config, planningMode = PLANNING_MODE.STRICT) => {
  if (planningMode !== PLANNING_MODE.RELAXED_OVERRIDE) {
    return {
      ...config,
      constraints: { ...config.constraints },
      diversity: { ...config.diversity },
      generation: { ...config.generation },
      outcome: { ...config.outcome },
      override: { ...config.override },
    };
  }

  return {
    ...config,
    constraints: {
      ...config.constraints,
      // Relaxed mode may bypass fairness hard caps only when explicitly requested.
      lowOddsHardMax: RELAXED_OVERRIDE_HARD_CAP,
      dominantHardMax: RELAXED_OVERRIDE_HARD_CAP,
    },
    diversity: {
      ...config.diversity,
      // Relaxed mode may bypass strict snail diversity hard caps only.
      maxAppearancesPerSnail: RELAXED_OVERRIDE_HARD_CAP,
      minUniqueSnailsPerGameHard: 0,
    },
    generation: { ...config.generation },
    outcome: { ...config.outcome },
    override: { ...config.override },
  };
};

module.exports = {
  getPlannerConfigForMode,
};
