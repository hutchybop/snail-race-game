const { randomUUID } = require("node:crypto");

const parseCookieHeader = (cookieHeader = "") =>
  String(cookieHeader)
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((acc, pair) => {
      const separatorIndex = pair.indexOf("=");
      if (separatorIndex <= 0) return acc;
      const key = pair.slice(0, separatorIndex).trim();
      const value = pair.slice(separatorIndex + 1).trim();
      acc[key] = decodeURIComponent(value);
      return acc;
    }, {});

const readCookie = (req, key) => parseCookieHeader(req?.headers?.cookie || "")[key] ?? null;

const encodeFlashPayload = (payload) =>
  Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");

const decodeFlashPayload = (encoded) => {
  try {
    const decoded = Buffer.from(String(encoded), "base64url").toString("utf8");
    return JSON.parse(decoded);
  } catch (_error) {
    return null;
  }
};

const readPlannerFlash = (req, overrideConfig) => {
  const encoded = readCookie(req, overrideConfig.plannerFlashCookieName);
  if (!encoded) return null;
  return decodeFlashPayload(encoded);
};

const setPlannerFlash = (res, flashPayload, overrideConfig) => {
  res.cookie(
    overrideConfig.plannerFlashCookieName,
    encodeFlashPayload(flashPayload),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    }
  );
};

const clearPlannerFlash = (res, overrideConfig) => {
  res.clearCookie(overrideConfig.plannerFlashCookieName, {
    path: "/",
  });
};

const readRelaxedOverrideToken = (req, overrideConfig) =>
  readCookie(req, overrideConfig.relaxedOverrideTokenCookieName);

const setRelaxedOverrideToken = (res, token, overrideConfig) => {
  res.cookie(overrideConfig.relaxedOverrideTokenCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: overrideConfig.relaxedOverrideTokenTtlMs,
  });
};

const clearRelaxedOverrideToken = (res, overrideConfig) => {
  res.clearCookie(overrideConfig.relaxedOverrideTokenCookieName, {
    path: "/",
  });
};

const consumePlannerFlash = (req, res, overrideConfig) => {
  const flash = readPlannerFlash(req, overrideConfig);
  if (flash) clearPlannerFlash(res, overrideConfig);
  return flash;
};

const issuePlannerFailureFlash = (
  res,
  {
    allowRelaxedOverride = false,
    planningFailureCode,
    auctionFrequency,
  },
  overrideConfig
) => {
  const flashPayload = {
    level: "danger",
    message:
      "Could not start a new game because the race-slate planner failed to build a valid slate.",
    planningFailureCode: planningFailureCode || "RACE_SLATE_PLANNING_ERROR",
    auctionFrequency,
    allowRelaxedOverride: Boolean(allowRelaxedOverride),
    relaxedOverrideActionLabel: allowRelaxedOverride
      ? "Start anyway (relaxed planner)"
      : null,
  };
  setPlannerFlash(res, flashPayload, overrideConfig);

  if (!allowRelaxedOverride) return null;
  const token = randomUUID();
  setRelaxedOverrideToken(res, token, overrideConfig);
  return token;
};

module.exports = {
  parseCookieHeader,
  readPlannerFlash,
  consumePlannerFlash,
  issuePlannerFailureFlash,
  readRelaxedOverrideToken,
  clearRelaxedOverrideToken,
};
