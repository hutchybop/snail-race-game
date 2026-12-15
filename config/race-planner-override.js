/**
 * Planner override + operator-failure controls for Phase 6.6.
 *
 * These values tune host-visible failure handling and one-time override flow.
 */
const RACE_PLANNER_OVERRIDE = {
  /**
   * Cookie key used for short-lived planner failure flash payloads.
   * Lower impact of changing this: existing flash cookies become unreadable.
   * Higher impact of changing this: same as lower (name-only toggle).
   * starter range: stable string key
   * baseline: "planner_flash"
   * active value: "planner_flash"
   * category: generation heuristic
   */
  plannerFlashCookieName: "planner_flash",

  /**
   * Cookie key used for one-time relaxed-override authorization tokens.
   * Lower impact of changing this: existing override tokens become unreadable.
   * Higher impact of changing this: same as lower (name-only toggle).
   * starter range: stable string key
   * baseline: "planner_override_token"
   * active value: "planner_override_token"
   * category: generation heuristic
   */
  relaxedOverrideTokenCookieName: "planner_override_token",

  /**
   * Time window for using the one-time "Start anyway (relaxed planner)" action.
   * Lower => tighter safety window, more chance token expires before use.
   * Higher => more host convenience, wider token validity window.
   * starter range: 120000 - 1800000 ms (2m - 30m)
   * baseline: 600000 ms (10m)
   * active value: 600000 ms (10m)
   * category: generation heuristic
   */
  relaxedOverrideTokenTtlMs: 10 * 60 * 1000,
};

module.exports = {
  RACE_PLANNER_OVERRIDE,
};
