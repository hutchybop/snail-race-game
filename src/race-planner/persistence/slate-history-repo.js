const mongoose = require("mongoose");
const { Game } = require("../../../models/Game");
const { UsedSlate } = require("../../../models/UsedSlate");
const { computeSlateSignature } = require("./compute-slate-signature");
const {
  RaceSlatePlanningError,
  toRaceSlatePlanningError,
} = require("../planner/race-slate-planning-error");

const DUPLICATE_KEY_ERROR_CODE = 11000;

const isDuplicateSlateSignatureError = (error) =>
  Boolean(
    error?.code === DUPLICATE_KEY_ERROR_CODE &&
      (error?.keyPattern?.signature ||
        error?.keyValue?.signature ||
        String(error?.message ?? "").includes("signature"))
  );

const withTransactionIfAvailable = async ({ startSession, run }) => {
  const session = await startSession();
  try {
    if (typeof session.withTransaction === "function") {
      let result;
      await session.withTransaction(async () => {
        result = await run(session);
      });
      return result;
    }
    return run(session);
  } finally {
    if (typeof session.endSession === "function") await session.endSession();
  }
};

const reserveSlateAndReplaceGameAtomic = async (
  {
    signature,
    planningVersion,
    metrics = null,
    gameDoc,
  },
  {
    GameModel = Game,
    UsedSlateModel = UsedSlate,
    startSession = () => mongoose.startSession(),
  } = {}
) =>
  withTransactionIfAvailable({
    startSession,
    run: async (session) => {
      await UsedSlateModel.create(
        [
          {
            signature,
            planningVersion,
            metrics,
          },
        ],
        { session }
      );

      await GameModel.deleteMany({}, { session });
      const [createdGame] = await GameModel.create(
        [
          {
            ...gameDoc,
            planningVersion,
            slateSignature: signature,
            slateMetrics: metrics,
          },
        ],
        { session }
      );
      return createdGame;
    },
  });

const createUniqueGameFromPlanner = async (
  {
    buildSlate,
    buildGameDoc,
    planningVersion,
    outcomeConfig,
    maxSignatureCollisionRetries,
  },
  {
    reserveSlateAndReplaceGame = reserveSlateAndReplaceGameAtomic,
    signatureFn = computeSlateSignature,
  } = {}
) => {
  let collisions = 0;

  while (collisions <= maxSignatureCollisionRetries) {
    const plannerResult = await buildSlate();
    const races = plannerResult?.races ?? plannerResult;
    const metrics = plannerResult?.slateMetrics ?? plannerResult?.hardCheck?.metrics ?? null;
    const signature = signatureFn({
      races,
      planningVersion,
      outcome: outcomeConfig,
    });

    try {
      const game = await reserveSlateAndReplaceGame({
        signature,
        planningVersion,
        metrics,
        gameDoc: buildGameDoc({
          races,
          plannerResult,
          signature,
        }),
      });

      return {
        game,
        signature,
        plannerResult,
        collisions,
      };
    } catch (error) {
      if (!isDuplicateSlateSignatureError(error)) throw error;
      collisions += 1;
      if (collisions > maxSignatureCollisionRetries) {
        throw new RaceSlatePlanningError(
          "Unable to reserve a unique slate signature within collision retry budget.",
          {
            code: "RACE_SLATE_SIGNATURE_COLLISION_RETRY_EXHAUSTED",
            details: {
              collisions,
              maxSignatureCollisionRetries,
            },
          }
        );
      }
    }
  }

  throw new Error("Unexpected planner uniqueness retry loop termination.");
};

const createUniqueGameFromPlannerSafe = async (args, deps) => {
  try {
    return await createUniqueGameFromPlanner(args, deps);
  } catch (error) {
    throw toRaceSlatePlanningError(error, {
      message: "Failed while creating game with unique race-slate signature.",
      code: error?.code || "RACE_SLATE_PERSISTENCE_FAILED",
      details: error?.details,
    });
  }
};

module.exports = {
  createUniqueGameFromPlanner,
  createUniqueGameFromPlannerSafe,
  reserveSlateAndReplaceGameAtomic,
  isDuplicateSlateSignatureError,
};
