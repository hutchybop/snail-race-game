class RaceSlatePlanningError extends Error {
  constructor(message, { code, details = {}, cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = "RaceSlatePlanningError";
    this.code = code || "RACE_SLATE_PLANNING_ERROR";
    this.details = details;
  }
}

const toRaceSlatePlanningError = (error, fallback = {}) => {
  if (error instanceof RaceSlatePlanningError) return error;
  return new RaceSlatePlanningError(
    fallback.message || error?.message || "Race slate planning failed.",
    {
      code: fallback.code || error?.code,
      details: fallback.details || error?.details || {},
      cause: error,
    }
  );
};

module.exports = {
  RaceSlatePlanningError,
  toRaceSlatePlanningError,
};
