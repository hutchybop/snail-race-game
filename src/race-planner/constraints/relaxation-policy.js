const RELAXATION_STEP = {
  SOFTEN_ADJACENCY_HEURISTICS: "softenAdjacencyHeuristics",
  SOFTEN_DIVERSITY_WEIGHTS: "softenDiversityWeights",
  ALLOW_ZERO_DOMINANT_RACES: "allowZeroDominantRaces",
  ALLOW_ZERO_LOW_ODDS_RACES: "allowZeroLowOddsRaces",
};

const DEFAULT_RELAXED_RUNTIME = {
  selectors: {
    avoidImmediateCourseRepeat: true,
    avoidImmediateSnailRepeat: true,
  },
  softScoring: {
    relaxedDiversityWeightScale: 1,
  },
};

const getRelaxationSteps = (generationConfig) =>
  [...(generationConfig?.relaxationOrder ?? [])].filter((step) =>
    Object.values(RELAXATION_STEP).includes(step)
  );

const getAppliedRelaxationSteps = (generationConfig, completedRelaxationCount) => {
  const steps = getRelaxationSteps(generationConfig);
  const boundedCount = Math.max(0, Math.min(steps.length, completedRelaxationCount));
  return steps.slice(0, boundedCount);
};

const applyRelaxationPolicy = (
  plannerConfig,
  { completedRelaxationCount = 0 } = {}
) => {
  const appliedSteps = getAppliedRelaxationSteps(
    plannerConfig.generation,
    completedRelaxationCount
  );

  const nextConfig = {
    ...plannerConfig,
    constraints: { ...plannerConfig.constraints },
    diversity: { ...plannerConfig.diversity },
    runtime: JSON.parse(JSON.stringify(DEFAULT_RELAXED_RUNTIME)),
  };

  appliedSteps.forEach((step) => {
    if (step === RELAXATION_STEP.SOFTEN_ADJACENCY_HEURISTICS) {
      nextConfig.runtime.selectors.avoidImmediateCourseRepeat = false;
      nextConfig.runtime.selectors.avoidImmediateSnailRepeat = false;
      return;
    }

    if (step === RELAXATION_STEP.SOFTEN_DIVERSITY_WEIGHTS) {
      nextConfig.runtime.softScoring.relaxedDiversityWeightScale = 0.45;
      return;
    }

    if (step === RELAXATION_STEP.ALLOW_ZERO_DOMINANT_RACES) {
      nextConfig.constraints.dominantTargetMin = 0;
      return;
    }

    if (step === RELAXATION_STEP.ALLOW_ZERO_LOW_ODDS_RACES) {
      nextConfig.constraints.lowOddsTargetMin = 0;
    }
  });

  return {
    appliedSteps,
    config: nextConfig,
    bounded: appliedSteps.length === completedRelaxationCount
      || appliedSteps.length === getRelaxationSteps(plannerConfig.generation).length,
  };
};

module.exports = {
  RELAXATION_STEP,
  getRelaxationSteps,
  getAppliedRelaxationSteps,
  applyRelaxationPolicy,
};
