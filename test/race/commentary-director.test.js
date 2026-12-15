const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const { raceSeed } = require("../../design/phaser_update/baseline/short.json");

const { outputFiles } = buildSync({
  entryPoints: [require.resolve("../../src/race/systems/commentary-director.js")],
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
const bundled = { exports: {} };
new Function("module", outputFiles[0].text)(bundled);
const { CommentaryDirector } = bundled.exports;

test("missing regular and winner clips are skipped, while loaded cues still play after Replay", () => {
  const cached = new Set();
  const played = [];
  const scene = {
    cache: { audio: { exists: (key) => cached.has(key) } },
    sound: {
      add(key) {
        assert.ok(cached.has(key), `Audio key "${key}" not found in cache`);
        return { once() {}, play: () => played.push(key), stop() {}, destroy() {} };
      },
    },
  };
  const director = new CommentaryDirector(scene, { raceSeed, durationMs: 20000, finishTriggerTimeMs: 18286 });
  const startCue = director.cues[0];
  const startKey = director.pools.raceStart[0].key;
  const winnerKey = director.pools.raceWinner[0].key;

  director.setPaused(false);
  director.update(startCue.atMs);
  assert.equal(director.playWinner(18286), false);
  assert.deepEqual(played, []);

  cached.add(startKey);
  cached.add(winnerKey);
  director.reset();
  director.setPaused(false);
  director.update(startCue.atMs);
  assert.equal(director.playWinner(18286), true);
  assert.deepEqual(played, [startKey, winnerKey]);
});
