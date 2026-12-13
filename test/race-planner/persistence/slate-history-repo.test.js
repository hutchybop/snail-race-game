const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createUniqueGameFromPlanner,
  reserveSlateAndReplaceGameAtomic,
  isDuplicateSlateSignatureError,
} = require("../../../src/race-planner/persistence/slate-history-repo");

const clone = (value) => JSON.parse(JSON.stringify(value));

const duplicateSignatureError = (signature) => {
  const error = new Error("E11000 duplicate key error collection: usedslates signature");
  error.code = 11000;
  error.keyPattern = { signature: 1 };
  error.keyValue = { signature };
  return error;
};

const createFakePersistenceDeps = ({ failGameCreate = false } = {}) => {
  const state = {
    usedSlates: [],
    games: [],
  };
  let transactionQueue = Promise.resolve();

  const startSession = async () => ({
    withTransaction: (callback) => {
      const run = async () => {
        const snapshot = clone(state);
        try {
          return await callback();
        } catch (error) {
          state.usedSlates = snapshot.usedSlates;
          state.games = snapshot.games;
          throw error;
        }
      };

      const pending = transactionQueue.then(run, run);
      transactionQueue = pending.catch(() => {});
      return pending;
    },
    endSession: async () => {},
  });

  const UsedSlateModel = {
    create: async (docs) => {
      const [doc] = docs;
      await Promise.resolve();
      if (state.usedSlates.some((used) => used.signature === doc.signature)) {
        throw duplicateSignatureError(doc.signature);
      }

      state.usedSlates.push(clone(doc));
      return docs;
    },
  };

  const GameModel = {
    deleteMany: async () => {
      state.games = [];
    },
    create: async (docs) => {
      if (failGameCreate) {
        throw new Error("GAME_WRITE_FAILED");
      }

      state.games.push(...clone(docs));
      return clone(docs);
    },
  };

  return {
    state,
    deps: {
      GameModel,
      UsedSlateModel,
      startSession,
    },
  };
};

test("reserveSlateAndReplaceGameAtomic writes UsedSlate reservation and game metadata", async () => {
  const { state, deps } = createFakePersistenceDeps();

  await reserveSlateAndReplaceGameAtomic(
    {
      signature: "sig-a",
      planningVersion: "phase-06-race-slate-planner/v1",
      metrics: { lowOddsTotalCount: 2 },
      gameDoc: {
        status: "active",
        currentRaceNumber: 1,
        currentStage: "betting",
        races: [{ raceNumber: 1 }],
      },
    },
    deps
  );

  assert.equal(state.usedSlates.length, 1);
  assert.equal(state.usedSlates[0].signature, "sig-a");
  assert.equal(state.games.length, 1);
  assert.equal(state.games[0].slateSignature, "sig-a");
  assert.equal(state.games[0].planningVersion, "phase-06-race-slate-planner/v1");
});

test("concurrent reservation attempts allow only one winner for identical signature", async () => {
  const { state, deps } = createFakePersistenceDeps();
  const payload = {
    signature: "sig-concurrent",
    planningVersion: "phase-06-race-slate-planner/v1",
    gameDoc: {
      status: "active",
      currentRaceNumber: 1,
      currentStage: "betting",
      races: [{ raceNumber: 1 }],
    },
  };

  const [first, second] = await Promise.allSettled([
    reserveSlateAndReplaceGameAtomic(payload, deps),
    reserveSlateAndReplaceGameAtomic(payload, deps),
  ]);

  const fulfilled = [first, second].filter((result) => result.status === "fulfilled");
  const rejected = [first, second].filter((result) => result.status === "rejected");

  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(isDuplicateSlateSignatureError(rejected[0].reason), true);
  assert.equal(state.usedSlates.length, 1);
  assert.equal(state.games.length, 1);
});

test("transaction rollback leaves no partial slate reservation when game write fails", async () => {
  const { state, deps } = createFakePersistenceDeps({ failGameCreate: true });
  state.games = [{ slateSignature: "existing", status: "active" }];
  state.usedSlates = [{ signature: "existing" }];

  await assert.rejects(
    reserveSlateAndReplaceGameAtomic(
      {
        signature: "sig-rolls-back",
        planningVersion: "phase-06-race-slate-planner/v1",
        gameDoc: {
          status: "active",
          currentRaceNumber: 1,
          currentStage: "betting",
          races: [{ raceNumber: 1 }],
        },
      },
      deps
    ),
    /GAME_WRITE_FAILED/
  );

  assert.deepEqual(state.usedSlates, [{ signature: "existing" }]);
  assert.deepEqual(state.games, [{ slateSignature: "existing", status: "active" }]);
});

test("createUniqueGameFromPlanner retries on duplicate signature and then succeeds", async () => {
  let buildCalls = 0;
  let reserveCalls = 0;

  const result = await createUniqueGameFromPlanner(
    {
      planningVersion: "phase-06-race-slate-planner/v1",
      outcomeConfig: { oddsTemperature: 10, placingProbabilityGamma: 1.6 },
      maxSignatureCollisionRetries: 2,
      buildSlate: async () => {
        buildCalls += 1;
        return {
          races: [{ raceNumber: 1, course: { baseCourseKey: "A" }, conditions: {}, snails: [] }],
          hardCheck: { metrics: { attempts: buildCalls } },
        };
      },
      buildGameDoc: ({ races }) => ({
        status: "active",
        currentRaceNumber: 1,
        currentStage: "betting",
        races,
      }),
    },
    {
      signatureFn: ({ planningVersion }) => `sig-${planningVersion}`,
      reserveSlateAndReplaceGame: async (payload) => {
        reserveCalls += 1;
        if (reserveCalls === 1) {
          throw duplicateSignatureError(payload.signature);
        }
        return {
          _id: "game-1",
          ...payload.gameDoc,
        };
      },
    }
  );

  assert.equal(buildCalls, 2);
  assert.equal(reserveCalls, 2);
  assert.equal(result.collisions, 1);
  assert.equal(result.game._id, "game-1");
});
