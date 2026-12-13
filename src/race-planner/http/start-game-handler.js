const { PLANNING_MODE } = require("../types");
const { RaceSlatePlanningError, toRaceSlatePlanningError } = require("../planner/race-slate-planning-error");
const { sendStatusRedirect } = require("./status-redirect");
const { summarizeSlateMetricsForLog } = require("../telemetry/compute-slate-metrics");

const createStartGameHandler = ({
  startGamePlanner,
  readRelaxedOverrideToken,
  clearRelaxedOverrideToken,
  issuePlannerFailureFlash,
  sendFailureRedirect = sendStatusRedirect,
  logger = console,
}) => async (req, res, next) => {
  const logInfo =
    typeof logger.info === "function"
      ? logger.info.bind(logger)
      : typeof logger.log === "function"
        ? logger.log.bind(logger)
        : () => {};

  const requestedMode =
    req?.body?.planningMode === PLANNING_MODE.RELAXED_OVERRIDE
      ? PLANNING_MODE.RELAXED_OVERRIDE
      : PLANNING_MODE.STRICT;

  if (requestedMode === PLANNING_MODE.RELAXED_OVERRIDE) {
    const providedToken = String(req?.body?.overrideToken || "").trim();
    const expectedToken = String(readRelaxedOverrideToken(req) || "").trim();
    if (!providedToken || !expectedToken || providedToken !== expectedToken) {
      issuePlannerFailureFlash(res, {
        allowRelaxedOverride: false,
        planningFailureCode: "RACE_SLATE_OVERRIDE_TOKEN_INVALID",
      });
      return sendFailureRedirect(res, { statusCode: 400, path: "/" });
    }
    clearRelaxedOverrideToken(res);
  }

  try {
    const result = await startGamePlanner({ planningMode: requestedMode });
    const slateMetrics =
      result?.plannerResult?.slateMetrics ??
      result?.plannerResult?.hardCheck?.metrics ??
      result?.game?.slateMetrics ??
      null;
    const plannerSummary = summarizeSlateMetricsForLog(slateMetrics);

    logInfo("[race-planner] game started with planned slate metrics", {
      planningMode: requestedMode,
      slateSignature: result?.signature ?? result?.game?.slateSignature ?? null,
      plannerSummary,
    });

    if (result?.collisions > 0) {
      logger.warn("[race-planner] unique signature collisions recovered", {
        collisions: result.collisions,
        planningMode: requestedMode,
      });
    }
    if (requestedMode === PLANNING_MODE.RELAXED_OVERRIDE) {
      logger.warn("[race-planner] game started via relaxed override", {
        planningMode: PLANNING_MODE.RELAXED_OVERRIDE,
        slateSignature: result?.signature,
      });
    }

    return res.redirect("/betting");
  } catch (error) {
    const normalizedError =
      error instanceof RaceSlatePlanningError
        ? error
        : toRaceSlatePlanningError(error, {
            message: "Failed to start game via race-slate planner.",
          });

    issuePlannerFailureFlash(res, {
      allowRelaxedOverride: requestedMode === PLANNING_MODE.STRICT,
      planningFailureCode: normalizedError.code,
    });

    logger.error("[race-planner] start-game planning failed", {
      code: normalizedError.code,
      details: normalizedError.details,
      planningMode: requestedMode,
      configSnapshot: normalizedError.details?.configSnapshot || null,
    });

    return sendFailureRedirect(res, { statusCode: 503, path: "/" });
  }
};

module.exports = {
  createStartGameHandler,
};
