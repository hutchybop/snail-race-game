/**
 * Client-side race motion tuning.
 *
 * These values affect HOW the race feels visually (surges, stumbles, wobble),
 * not the authoritative winner/placings computed on the server.
 *
 * Starter ranges:
 * - conservative (steadier movement)
 * - medium (balanced variation)
 * - high chaos (more dramatic swings/comebacks)
 *
 * Testing
 * - In one terminal run: `npm run dev:race-client`
 * - In another run: `npm run dev`
 * 
 * - This will auto rebuild after each change
 * 
 * Rebuild with: `npm run build:race-client`
 *
 */

export const RACE_MOTION_TUNING = {
  /**
   * Global strength of stat-driven motion curve shaping (0..1 clamp in runtime).
   * Higher => movement more tied to stats and course fit.
   * Lower => more volatile/chaotic feel.
   * conservative: 0.8
   * medium: 0.6
   * high chaos: 0.5
   * baseline: 0.7
   * active value: 0.5 (high-chaos)
   */
  defaultStatInfluence: 0.62,

  /**
   * Surge event chance:
   * surgeChance = base + accelUnit * accelMultiplier
   * conservative: base 0.15, accelMultiplier 0.30
   * medium: base 0.24, accelMultiplier 0.48
   * high chaos: base 0.30, accelMultiplier 0.55
   * baseline: base 0.20, accelMultiplier 0.40
   * active value: base 0.30, accelMultiplier 0.55 (high-chaos)
   */
  surgeChanceBase: 0.22,
  surgeChanceAccelMultiplier: 0.50,

  /**
   * Stumble event chance:
   * stumbleChance = base + (1 - tempUnit) * lowTempMultiplier
   * conservative: base 0.08, lowTempMultiplier 0.30
   * medium: base 0.12, lowTempMultiplier 0.50
   * high chaos: base 0.16, lowTempMultiplier 0.60
   * baseline: base 0.10, lowTempMultiplier 0.45
   * active value: base 0.16, lowTempMultiplier 0.60 (high-chaos)
   */
  stumbleChanceBase: 0.15,
  stumbleChanceLowTempMultiplier: 0.52,

  /**
   * Surge boost multiplier:
   * velocity *= base + accelUnit * accelMultiplier
   * conservative: base 1.05, accelMultiplier 0.06
   * medium: base 1.11, accelMultiplier 0.10
   * high chaos: base 1.15, accelMultiplier 0.12
   * baseline: base 1.08, accelMultiplier 0.08
   * active value: base 1.15, accelMultiplier 0.12 (high-chaos)
   */
  surgeBoostBase: 1.12,
  surgeBoostAccelMultiplier: 0.11,

  /**
   * Stumble hit multiplier:
   * velocity *= base + tempUnit * tempMultiplier
   * Lower overall multiplier => harder stumble penalty.
   * conservative: base 0.82, tempMultiplier 0.08
   * medium: base 0.72, tempMultiplier 0.10
   * high chaos: base 0.64, tempMultiplier 0.08
   * baseline: base 0.76, tempMultiplier 0.10
   * active value: base 0.64, tempMultiplier 0.08 (high-chaos)
   */
  stumbleHitBase: 0.70,
  stumbleHitTempMultiplier: 0.09,

  /**
   * Random wobble noise intensity coefficient:
   * wobbleIntensity = (1 - tempUnit) * wobbleCoefficient
   * conservative: 0.06
   * medium: 0.11
   * high chaos: 0.14
   * baseline: 0.09
   * active value: 0.14 (high-chaos)
   */
  wobbleCoefficient: 0.12,
};
