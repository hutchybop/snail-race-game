#!/usr/bin/env node

/**
 * Run race outcome simulations using the live app routes (no duplicated race logic).
 *
 * Usage:
 *   node utils/snail-odds-place.js <number_of_races>
 *
 * Output:
 *   - Log file: utils/snail-odds-place.log
 *     - "=====" separators between runs
 *     - "-----" separators between races in one run
 *     - favorite-win percentage across all simulated races (joint favorites count)
 */

const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const LOG_PATH = path.join(__dirname, "snail-odds-place.log");
const PORT = Number(process.env.PORT) || 3010;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const appendLogBlock = (lines) => {
  fs.appendFileSync(LOG_PATH, `${lines.join("\n")}\n`, "utf8");
};

const countArgument = process.argv[2] ?? "";
const raceCount = Number(countArgument);
if (!/^\d+$/.test(countArgument) || !Number.isSafeInteger(raceCount) || raceCount <= 0) {
  appendLogBlock([
    `Invalid usage at ${new Date().toISOString()}.`,
    "Usage: node utils/snail-odds-place.js <number_of_races>",
    "",
  ]);
  process.exit(1);
}

const RUN_SEPARATOR = "============================================================";
const RACE_SEPARATOR = "------------------------------------------------------------";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWithTimeout = async (url, options = {}, timeoutMs = 8_000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const isServerUp = async () => {
  try {
    const response = await fetchWithTimeout(`${BASE_URL}/health`, {}, 2_500);
    return response.ok;
  } catch {
    return false;
  }
};

const waitForServer = async (timeoutMs = 20_000) => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (await isServerUp()) return true;
    await sleep(400);
  }
  return false;
};

const startServerIfNeeded = async () => {
  if (await isServerUp()) {
    return { startedByScript: false, child: null };
  }

  const child = spawn("node", ["app.js"], {
    cwd: ROOT_DIR,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.on("data", () => {});
  child.stderr.on("data", () => {});

  const ready = await waitForServer();
  if (!ready) {
    child.kill("SIGTERM");
    throw new Error("Could not start app server at /health.");
  }

  return { startedByScript: true, child };
};

const post = async (route, body = null, headers = {}) => {
  const options = {
    method: "POST",
    redirect: "manual",
    headers,
  };
  if (body !== null) options.body = body;
  return fetchWithTimeout(`${BASE_URL}${route}`, options);
};

const expectRedirect = (response, routeName, ...expectedPaths) => {
  const location = response.headers.get("location");
  if (![301, 302, 303, 307, 308].includes(response.status) || !expectedPaths.includes(location)) {
    throw new Error(`${routeName} returned status ${response.status} with redirect ${location ?? "(none)"}; expected ${expectedPaths.join(" or ")}.`);
  }
  return location;
};

const extractAnimationPayload = (html) => {
  const match = html.match(
    /<script id="animation-payload" type="application\/json">([\s\S]*?)<\/script>/
  );
  if (!match) throw new Error("Missing animation payload script in /race response.");
  return JSON.parse(match[1]);
};

const startNewGame = async () => {
  const response = await post("/game/start");
  if (response.status >= 500 || response.headers.get("location") === "/") {
    throw new Error(
      "POST /game/start failed. Planner may have failed to build a strict slate (check app logs/home flash)."
    );
  }
  expectRedirect(response, "POST /game/start", "/betting");
};

const getRaceOutcomeFromApp = async () => {
  const bettingNext = await post("/betting/next");
  const nextLocation = expectRedirect(bettingNext, "POST /betting/next", "/auction", "/race");

  if (nextLocation === "/auction") {
    const auctionResponse = await post(
      "/auction/next",
      "intent=skip",
      { "Content-Type": "application/x-www-form-urlencoded" }
    );
    expectRedirect(auctionResponse, "POST /auction/next", "/race");
  }

  const raceResponse = await fetchWithTimeout(`${BASE_URL}/race`, { redirect: "manual" });
  if (!raceResponse.ok) {
    throw new Error(`GET /race failed with status ${raceResponse.status}.`);
  }

  const html = await raceResponse.text();
  const payload = extractAnimationPayload(html);
  const placements = [...(payload?.outcome?.placements || [])].sort((a, b) => a.place - b.place);

  if (!placements.length) {
    throw new Error("No placements found in race payload outcome.");
  }

  return {
    raceNumber: payload.raceNumber,
    placements,
  };
};

const advanceAfterRace = async () => {
  expectRedirect(await post("/race/next"), "POST /race/next", "/results");
  const resultsNextLocation = expectRedirect(
    await post("/results/next"), "POST /results/next", "/betting", "/finished"
  );
  return {
    reachedFinished: resultsNextLocation === "/finished",
  };
};

const formatRaceLines = (raceIndex, race) => {
  const lines = [];
  const maxNameLength = Math.max(...race.placements.map((placing) => placing.snailName.length));
  const formattedOdds = race.placements.map((placing) => placing.displayOddsDecimal.toFixed(2));
  const maxOddsLength = Math.max(...formattedOdds.map((odds) => odds.length));

  lines.push(`Race ${raceIndex + 1} (game race ${race.raceNumber})`);
  race.placements.forEach((placing, index) => {
    const name = placing.snailName.padEnd(maxNameLength, " ");
    const odds = formattedOdds[index].padStart(maxOddsLength, " ");
    lines.push(`${name}: ${odds} - ${placing.placeLabel}`);
  });
  return lines;
};

async function main() {
  let server = null;
  let favoriteWins = 0;
  try {
    server = await startServerIfNeeded();

    const runHeader = `${RUN_SEPARATOR}
Run at ${new Date().toISOString()} | races: ${raceCount}
${RUN_SEPARATOR}`;
    appendLogBlock([runHeader]);

    let needsNewGame = true;
    for (let i = 0; i < raceCount; i += 1) {
      if (needsNewGame) {
        await startNewGame();
        needsNewGame = false;
      }

      const race = await getRaceOutcomeFromApp();
      const lines = formatRaceLines(i, race);

      appendLogBlock(lines);
      const favoriteOdds = Math.min(
        ...race.placements.map((placing) => Number(placing.displayOddsDecimal))
      );
      if (Number(race.placements[0].displayOddsDecimal) === favoriteOdds) {
        favoriteWins += 1;
      }

      const { reachedFinished } = await advanceAfterRace();
      if (reachedFinished) needsNewGame = true;

      if (i < raceCount - 1) {
        appendLogBlock([RACE_SEPARATOR]);
      }
    }

    const favoriteWinPercentage = ((favoriteWins / raceCount) * 100).toFixed(2);
    appendLogBlock([
      RACE_SEPARATOR,
      `Favorite wins (including joint favorites): ${favoriteWins}/${raceCount} races (${favoriteWinPercentage}%).`,
      "",
    ]);
  } catch (error) {
    appendLogBlock([`Simulation failed: ${error.message}`, ""]);
    process.exitCode = 1;
  } finally {
    if (server?.startedByScript && server.child && !server.child.killed) {
      server.child.kill("SIGTERM");
    }
  }
}

main();
