const test = require("node:test");
const assert = require("node:assert/strict");

const { RACE_PLANNER_OVERRIDE } = require("../../../config/race-planner-override");
const {
  parseCookieHeader,
  issuePlannerFailureFlash,
  readPlannerFlash,
  readRelaxedOverrideToken,
  consumePlannerFlash,
  clearRelaxedOverrideToken,
} = require("../../../src/race-planner/http/planner-flash");

const createMockRes = () => {
  const cookies = [];
  const cleared = [];
  return {
    cookies,
    cleared,
    cookie: (name, value, options) => {
      cookies.push({ name, value, options });
    },
    clearCookie: (name, options) => {
      cleared.push({ name, options });
    },
  };
};

test("parseCookieHeader returns cookie key-value map", () => {
  const cookies = parseCookieHeader("alpha=1; beta=two%20words");
  assert.deepEqual(cookies, {
    alpha: "1",
    beta: "two words",
  });
});

test("planner failure flash sets one-time override token when allowed", () => {
  const res = createMockRes();
  issuePlannerFailureFlash(
    res,
    {
      allowRelaxedOverride: true,
      planningFailureCode: "RACE_SLATE_BUILD_FAILED",
      auctionFrequency: "high",
    },
    RACE_PLANNER_OVERRIDE
  );

  const flashCookie = res.cookies.find(
    (cookie) => cookie.name === RACE_PLANNER_OVERRIDE.plannerFlashCookieName
  );
  const tokenCookie = res.cookies.find(
    (cookie) => cookie.name === RACE_PLANNER_OVERRIDE.relaxedOverrideTokenCookieName
  );

  assert.ok(flashCookie);
  assert.ok(tokenCookie);
  assert.equal(tokenCookie.options.maxAge, RACE_PLANNER_OVERRIDE.relaxedOverrideTokenTtlMs);

  const req = {
    headers: {
      cookie: `${flashCookie.name}=${encodeURIComponent(flashCookie.value)}; ${tokenCookie.name}=${encodeURIComponent(tokenCookie.value)}`,
    },
  };
  const flash = readPlannerFlash(req, RACE_PLANNER_OVERRIDE);
  const token = readRelaxedOverrideToken(req, RACE_PLANNER_OVERRIDE);

  assert.equal(flash.allowRelaxedOverride, true);
  assert.equal(flash.planningFailureCode, "RACE_SLATE_BUILD_FAILED");
  assert.equal(flash.auctionFrequency, "high");
  assert.equal(typeof token, "string");
  assert.equal(token.length > 0, true);
});

test("consumePlannerFlash clears flash cookie and token can be cleared separately", () => {
  const res = createMockRes();
  issuePlannerFailureFlash(
    res,
    {
      allowRelaxedOverride: false,
      planningFailureCode: "RACE_SLATE_BUILD_FAILED",
    },
    RACE_PLANNER_OVERRIDE
  );
  const flashCookie = res.cookies.find(
    (cookie) => cookie.name === RACE_PLANNER_OVERRIDE.plannerFlashCookieName
  );

  const req = {
    headers: {
      cookie: `${flashCookie.name}=${encodeURIComponent(flashCookie.value)}`,
    },
  };
  const consumed = consumePlannerFlash(req, res, RACE_PLANNER_OVERRIDE);
  clearRelaxedOverrideToken(res, RACE_PLANNER_OVERRIDE);

  assert.equal(consumed.planningFailureCode, "RACE_SLATE_BUILD_FAILED");
  assert.equal(
    res.cleared.some((entry) => entry.name === RACE_PLANNER_OVERRIDE.plannerFlashCookieName),
    true
  );
  assert.equal(
    res.cleared.some(
      (entry) => entry.name === RACE_PLANNER_OVERRIDE.relaxedOverrideTokenCookieName
    ),
    true
  );
});
