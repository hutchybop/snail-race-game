import { RACE_MOTION_TUNING } from "../config/motion-tuning";

const DEFAULT_KEYFRAME_STEP_MS = 100;
const DEFAULT_STAT_INFLUENCE = RACE_MOTION_TUNING.defaultStatInfluence;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const lerp = (a, b, t) => a + (b - a) * t;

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

const toUnit = (value, min, max) => clamp((value - min) / (max - min), 0, 1);

function getGroundSuitabilityForCourse(snail, courseLabel) {
  const key = String(courseLabel || "").toLowerCase();
  return snail?.groundSuitability?.[key] ?? 5;
}

function createDeterministicEventWindow({ rng, finishTimeMs, startMin, startMax, durationMin, durationMax }) {
  const safeFinishTimeMs = Math.max(1, finishTimeMs);
  const startRatio = lerp(startMin, startMax, rng());
  const durationRatio = lerp(durationMin, durationMax, rng());
  const startMs = Math.round(safeFinishTimeMs * startRatio);
  const endMs = Math.round(Math.min(safeFinishTimeMs, startMs + safeFinishTimeMs * durationRatio));
  if (endMs <= startMs) return null;
  return { startMs, endMs };
}

function createMotionEvents({ raceSeed, snail, finishPlanEntry }) {
  const seeded = createSeededRng(`${raceSeed}:${snail.id}:events`);
  const accelUnit = toUnit(snail.stats.accel, 1, 15);
  const tempUnit = toUnit(snail.stats.temp, 1, 15);

  const plannedEvents = finishPlanEntry?.events || {};

  let surge = plannedEvents.surge || null;
  if (!surge) {
    const surgeChance =
      RACE_MOTION_TUNING.surgeChanceBase +
      accelUnit * RACE_MOTION_TUNING.surgeChanceAccelMultiplier;
    if (seeded() < surgeChance) {
      surge = createDeterministicEventWindow({
        rng: seeded,
        finishTimeMs: finishPlanEntry.finishTimeMs,
        startMin: 0.2,
        startMax: 0.72,
        durationMin: 0.06,
        durationMax: 0.12,
      });
    }
  }

  let stumble = plannedEvents.stumble || null;
  if (!stumble) {
    const stumbleChance =
      RACE_MOTION_TUNING.stumbleChanceBase +
      (1 - tempUnit) * RACE_MOTION_TUNING.stumbleChanceLowTempMultiplier;
    if (seeded() < stumbleChance) {
      stumble = createDeterministicEventWindow({
        rng: seeded,
        finishTimeMs: finishPlanEntry.finishTimeMs,
        startMin: 0.25,
        startMax: 0.85,
        durationMin: 0.03,
        durationMax: 0.08,
      });
    }
  }

  return { surge, stumble };
}

function buildCurvePoints({ payload, snail, finishPlanEntry, statInfluence, keyframeStepMs }) {
  const rng = createSeededRng(`${payload.raceSeed}:${snail.id}:curve`);
  const finishTimeMs = finishPlanEntry.finishTimeMs;
  const stepCount = Math.max(2, Math.ceil(finishTimeMs / keyframeStepMs));
  const velocities = [];

  const speedUnit = toUnit(snail.stats.speed, 1, 15);
  const staminaUnit = toUnit(snail.stats.stamina, 1, 15);
  const accelUnit = toUnit(snail.stats.accel, 1, 15);
  const agilityUnit = toUnit(snail.stats.agility, 1, 15);
  const tempUnit = toUnit(snail.stats.temp, 1, 15);

  const bendsUnit = toUnit(payload.course.raw.bends, 1, 10);
  const weatherUnit = toUnit(payload.conditions.raw.weather, 1, 10);
  const obstacleUnit = toUnit(payload.conditions.raw.obstacle, 1, 10);
  const suitabilityUnit = toUnit(
    getGroundSuitabilityForCourse(snail, payload.course.labels.groundType),
    1,
    10
  );

  const events = createMotionEvents({ raceSeed: payload.raceSeed, snail, finishPlanEntry });
  const wobbleIntensity = (1 - tempUnit) * RACE_MOTION_TUNING.wobbleCoefficient;

  for (let i = 0; i < stepCount; i += 1) {
    const u = (i + 0.5) / stepCount;
    const accelBurst = accelUnit * Math.exp(-Math.pow((u - 0.16) / 0.14, 2));
    const lateFade = (1 - staminaUnit) * Math.pow(u, 2.2);
    const bendRetention = agilityUnit * (1 - bendsUnit) * 0.8;
    const suitabilityBoost = suitabilityUnit * 0.95;
    const conditionDrag = (weatherUnit * 0.45 + obstacleUnit * 0.55) * (1 - suitabilityUnit * 0.35);
    const paceBase = speedUnit * 0.5 + staminaUnit * 0.3 + accelUnit * 0.2;

    let velocity =
      1 +
      statInfluence *
        (0.65 * accelBurst + 0.5 * bendRetention + 0.55 * suitabilityBoost + 0.5 * paceBase) -
      statInfluence * (0.7 * lateFade + 0.5 * conditionDrag);

    const tMs = Math.round(u * finishTimeMs);
    if (events.surge && tMs >= events.surge.startMs && tMs <= events.surge.endMs) {
      velocity *=
        RACE_MOTION_TUNING.surgeBoostBase +
        accelUnit * RACE_MOTION_TUNING.surgeBoostAccelMultiplier;
    }

    if (events.stumble && tMs >= events.stumble.startMs && tMs <= events.stumble.endMs) {
      velocity *=
        RACE_MOTION_TUNING.stumbleHitBase +
        tempUnit * RACE_MOTION_TUNING.stumbleHitTempMultiplier;
    }

    const jitter = (rng() * 2 - 1) * wobbleIntensity;
    velocity += jitter;

    velocities.push(Math.max(0.18, velocity));
  }

  const cumulative = [0];
  for (let i = 0; i < velocities.length; i += 1) {
    cumulative.push(cumulative[cumulative.length - 1] + velocities[i]);
  }

  const total = cumulative[cumulative.length - 1] || 1;
  return {
    points: cumulative.map((value) => value / total),
    events,
  };
}

function sampleProgress(points, normalizedTime) {
  if (normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;
  const maxIndex = points.length - 1;
  const scaled = normalizedTime * maxIndex;
  const leftIndex = Math.floor(scaled);
  const rightIndex = Math.min(maxIndex, leftIndex + 1);
  const t = scaled - leftIndex;
  return lerp(points[leftIndex], points[rightIndex], t);
}

function buildKeyframes({ payload, finishPlanEntry, points, keyframeStepMs }) {
  const keyframes = [];
  for (let t = 0; t <= payload.durationMs; t += keyframeStepMs) {
    const normalized = clamp(t / finishPlanEntry.finishTimeMs, 0, 1);
    keyframes.push({
      t,
      progress: sampleProgress(points, normalized),
    });
  }

  if (keyframes[keyframes.length - 1]?.t !== payload.durationMs) {
    keyframes.push({ t: payload.durationMs, progress: 1 });
  }

  return keyframes;
}

export function getProgressAt(keyframes, elapsedMs) {
  if (!Array.isArray(keyframes) || keyframes.length === 0) return 0;
  if (elapsedMs <= keyframes[0].t) return keyframes[0].progress;
  if (elapsedMs >= keyframes[keyframes.length - 1].t) return keyframes[keyframes.length - 1].progress;

  const upperIndex = keyframes.findIndex((frame) => frame.t >= elapsedMs);
  if (upperIndex <= 0) return keyframes[0].progress;
  const lower = keyframes[upperIndex - 1];
  const upper = keyframes[upperIndex];
  const span = Math.max(upper.t - lower.t, 1);
  const t = (elapsedMs - lower.t) / span;
  return lerp(lower.progress, upper.progress, t);
}

export function buildMotionTimeline(payload, options = {}) {
  const keyframeStepMs = options.keyframeStepMs || DEFAULT_KEYFRAME_STEP_MS;
  const statInfluence = clamp(
    options.statInfluence ?? DEFAULT_STAT_INFLUENCE,
    0,
    1
  );
  const snailById = new Map(payload.snails.map((snail) => [snail.id, snail]));

  const snails = payload.finishPlan.map((finishPlanEntry) => {
    const snail = snailById.get(finishPlanEntry.snailId);
    if (!snail) {
      throw new Error(`Missing snail for finishPlan entry: ${finishPlanEntry.snailId}`);
    }
    const { points, events } = buildCurvePoints({
      payload,
      snail,
      finishPlanEntry,
      statInfluence,
      keyframeStepMs,
    });

    return {
      snailId: finishPlanEntry.snailId,
      lane: finishPlanEntry.lane,
      finishTimeMs: finishPlanEntry.finishTimeMs,
      events,
      keyframes: buildKeyframes({
        payload,
        finishPlanEntry,
        points,
        keyframeStepMs,
      }),
    };
  });

  return {
    durationMs: payload.durationMs,
    keyframeStepMs,
    statInfluence,
    snails,
  };
}
