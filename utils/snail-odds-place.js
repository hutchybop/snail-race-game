#!/usr/bin/env node

/**
 * Run race outcome simulations using the live app routes (no duplicated race logic).
 *
 * Usage:
 *   node utils/snail-odds-place.js <number_of_races>
 *
 * Output:
 *   - Console: race results in winner-first order as "snail_name: odds - place"
 *   - Log file: utils/snail-odds-place.log
 *     - "=====" separators between runs
 *     - "-----" separators between races in one run
 */

const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const raceCount = Number.parseInt(process.argv[2] || "", 10);
if (!Number.isInteger(raceCount) || raceCount <= 0) {
  console.error("Usage: node utils/snail-odds-place.js <number_of_races>");
  process.exit(1);
}

const ROOT_DIR = path.resolve(__dirname, "..");
const LOG_PATH = path.join(__dirname, "snail-odds-place.log");
const PORT = Number(process.env.PORT) || 3010;
const BASE_URL = `http://127.0.0.1:${PORT}`;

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

const extractAnimationPayload = (html) => {
  const match = html.match(
    /<script id="animation-payload" type="application\/json">([\s\S]*?)<\/script>/
  );
  if (!match) throw new Error("Missing animation payload script in /race response.");
  return JSON.parse(match[1]);
};

const getRaceOutcomeFromApp = async () => {
  await post("/game/start");

  const bettingNext = await post("/betting/next");
  const nextLocation = bettingNext.headers.get("location") || "";

  if (nextLocation.includes("/auction")) {
    await post(
      "/auction/next",
      "intent=skip",
      { "Content-Type": "application/x-www-form-urlencoded" }
    );
  }

  const raceResponse = await fetchWithTimeout(`${BASE_URL}/race`);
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

const formatRaceLines = (raceIndex, race) => {
  const lines = [];
  const maxNameLength = Math.max(...race.placements.map((placing) => placing.snailName.length));
  const maxOddsLength = Math.max(
    ...race.placements.map((placing) => String(placing.displayOddsDecimal).length)
  );

  lines.push(`Race ${raceIndex + 1} (game race ${race.raceNumber})`);
  race.placements.forEach((placing) => {
    const name = placing.snailName.padEnd(maxNameLength, " ");
    const odds = String(placing.displayOddsDecimal).padStart(maxOddsLength, " ");
    lines.push(`${name}: ${odds} - ${placing.placeLabel}`);
  });
  return lines;
};

const appendLogBlock = (lines) => {
  fs.appendFileSync(LOG_PATH, `${lines.join("\n")}\n`, "utf8");
};

async function main() {
  let server = null;
  try {
    server = await startServerIfNeeded();

    const runHeader = `${RUN_SEPARATOR}
Run at ${new Date().toISOString()} | races: ${raceCount}
${RUN_SEPARATOR}`;
    console.log(runHeader);
    appendLogBlock([runHeader]);

    for (let i = 0; i < raceCount; i += 1) {
      const race = await getRaceOutcomeFromApp();
      const lines = formatRaceLines(i, race);

      console.log(lines.join("\n"));
      appendLogBlock(lines);

      if (i < raceCount - 1) {
        console.log(RACE_SEPARATOR);
        appendLogBlock([RACE_SEPARATOR]);
      }
    }

    console.log("");
    appendLogBlock([""]);
  } catch (error) {
    console.error("Simulation failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (server?.startedByScript && server.child && !server.child.killed) {
      server.child.kill("SIGTERM");
    }
  }
}

main();
