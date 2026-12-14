const test = require("node:test");
const assert = require("node:assert/strict");

const { createStartGameHandler } = require("../../../src/race-planner/http/start-game-handler");
const { STABLE_AUCTION_CONFIG } = require("../../../config/stable-auction");
const { PLANNING_MODE } = require("../../../src/race-planner/types");
const { RaceSlatePlanningError } = require("../../../src/race-planner/planner/race-slate-planning-error");

const createMockRes = () => {
  const redirects = [];
  return {
    redirects,
    redirect: (...args) => {
      redirects.push(args);
      return null;
    },
  };
};

test("strict planning failure returns explicit 503 redirect with override-enabled flash", async () => {
  const flashCalls = [];
  const failureRedirects = [];
  const handler = createStartGameHandler({
    startGamePlanner: async () => {
      throw new RaceSlatePlanningError("no valid slate", {
        code: "RACE_SLATE_BUILD_FAILED",
      });
    },
    readRelaxedOverrideToken: () => null,
    clearRelaxedOverrideToken: () => {},
    issuePlannerFailureFlash: (_res, payload) => flashCalls.push(payload),
    sendFailureRedirect: (_res, payload) => failureRedirects.push(payload),
    logger: {
      error: () => {},
      warn: () => {},
      info: () => {},
    },
  });

  const req = { body: { auctionFrequency: "high" } };
  const res = createMockRes();
  await handler(req, res, () => {});

  assert.deepEqual(failureRedirects[0], { statusCode: 503, path: "/" });
  assert.equal(flashCalls[0].allowRelaxedOverride, true);
  assert.equal(flashCalls[0].planningFailureCode, "RACE_SLATE_BUILD_FAILED");
  assert.equal(flashCalls[0].auctionFrequency, "high");
});

test("invalid relaxed override token returns explicit 400 redirect", async () => {
  const flashCalls = [];
  const failureRedirects = [];
  const handler = createStartGameHandler({
    startGamePlanner: async () => ({ collisions: 0 }),
    readRelaxedOverrideToken: () => "expected-token",
    clearRelaxedOverrideToken: () => {},
    issuePlannerFailureFlash: (_res, payload) => flashCalls.push(payload),
    sendFailureRedirect: (_res, payload) => failureRedirects.push(payload),
    logger: {
      error: () => {},
      warn: () => {},
      info: () => {},
    },
  });

  const req = {
    body: {
      planningMode: PLANNING_MODE.RELAXED_OVERRIDE,
      overrideToken: "wrong-token",
    },
  };
  const res = createMockRes();
  await handler(req, res, () => {});

  assert.deepEqual(failureRedirects[0], { statusCode: 400, path: "/" });
  assert.equal(flashCalls[0].allowRelaxedOverride, false);
  assert.equal(flashCalls[0].planningFailureCode, "RACE_SLATE_OVERRIDE_TOKEN_INVALID");
});

test("explicit relaxed override success is marked and redirected to betting", async () => {
  let cleared = false;
  let receivedMode = null;
  let receivedFrequency = null;
  const warns = [];

  const handler = createStartGameHandler({
    startGamePlanner: async ({ planningMode, auctionFrequency }) => {
      receivedMode = planningMode;
      receivedFrequency = auctionFrequency;
      return {
        collisions: 1,
        signature: "sig-1",
      };
    },
    readRelaxedOverrideToken: () => "token-123",
    clearRelaxedOverrideToken: () => {
      cleared = true;
    },
    issuePlannerFailureFlash: () => {},
    logger: {
      error: () => {},
      warn: (message, payload) => warns.push({ message, payload }),
    },
  });

  const req = {
    body: {
      planningMode: PLANNING_MODE.RELAXED_OVERRIDE,
      overrideToken: "token-123",
      auctionFrequency: "high",
    },
  };
  const res = createMockRes();
  await handler(req, res, () => {});

  assert.equal(cleared, true);
  assert.equal(receivedMode, PLANNING_MODE.RELAXED_OVERRIDE);
  assert.equal(receivedFrequency, "high");
  assert.deepEqual(res.redirects[0], ["/betting"]);
  assert.equal(
    warns.some((entry) => entry.message.includes("relaxed override")),
    true
  );
});

test("starts in strict mode with the default auction frequency when no options are sent", async () => {
  let receivedOptions = null;
  const handler = createStartGameHandler({
    startGamePlanner: async (options) => {
      receivedOptions = options;
      return { collisions: 0 };
    },
    readRelaxedOverrideToken: () => null,
    clearRelaxedOverrideToken: () => {},
    issuePlannerFailureFlash: () => {},
    logger: {
      error: () => {},
      warn: () => {},
      info: () => {},
    },
  });

  const req = { body: {} };
  const res = createMockRes();
  await handler(req, res, () => {});

  assert.deepEqual(receivedOptions, {
    planningMode: PLANNING_MODE.STRICT,
    auctionFrequency: STABLE_AUCTION_CONFIG.defaultFrequency,
  });
  assert.deepEqual(res.redirects[0], ["/betting"]);
});

test("a successful strict start does not log the planned slate metrics", async () => {
  const messages = [];
  const recordLog = (message) => messages.push(message);
  const handler = createStartGameHandler({
    startGamePlanner: async () => ({
      collisions: 0,
      signature: "sig-telemetry",
      plannerResult: {
        slateMetrics: { raceCount: 10 },
      },
    }),
    readRelaxedOverrideToken: () => null,
    clearRelaxedOverrideToken: () => {},
    issuePlannerFailureFlash: () => {},
    logger: {
      error: recordLog,
      warn: recordLog,
      info: recordLog,
      log: recordLog,
    },
  });

  const req = { body: {} };
  const res = createMockRes();
  await handler(req, res, () => {});

  assert.deepEqual(res.redirects[0], ["/betting"]);
  assert.deepEqual(messages, []);
});
