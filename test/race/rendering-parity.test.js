const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { buildSync } = require("esbuild");
const short = require("../../design/phaser_update/baseline/short.json");
const medium = require("../../design/phaser_update/baseline/medium.json");
const long = require("../../design/phaser_update/baseline/long.json");

const root = path.resolve(__dirname, "../..");
const { outputFiles } = buildSync({
  absWorkingDir: root,
  stdin: {
    contents: `
      export { TRACK_MANIFEST } from "./src/race/assets/track-manifest";
      export { computeTrackCameraFit } from "./src/race/systems/camera-fit";
      export { buildMotionTimeline, getProgressAt } from "./src/race/systems/motion-model";
    `,
    resolveDir: root,
  },
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
const bundled = { exports: {} };
new Function("module", outputFiles[0].text)(bundled);
const { TRACK_MANIFEST, computeTrackCameraFit, buildMotionTimeline, getProgressAt } = bundled.exports;

const courses = [
  "sunbaked-patio-sprint", "clover-meadow-dash", "mossy-garden-switchbacks",
  "damp-compost-circuit", "swamp-hollow-bog", "terracotta-hairpin-loop",
];
const conditions = [
  "dry-flat", "rain-puddles", "windy-uneven", "dry-loose", "windy-puddles", "rain-uneven",
];
const lanes = [1, 2, 3, 4, 5, 6, 7, 8];
const readAsset = (url) => readFileSync(path.join(root, "public", url));

test("all 36 manifest pairs have a PNG and matching eight-lane geometry", () => {
  const keys = courses.flatMap((course) => conditions.map((condition) => `${course}__${condition}`));
  assert.deepEqual(Object.keys(TRACK_MANIFEST).sort(), keys.sort());

  for (const [key, pack] of Object.entries(TRACK_MANIFEST)) {
    const png = readAsset(pack.backgroundImagePath);
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", key);
    assert.equal(png.toString("ascii", 12, 16), "IHDR", key);
    const geometry = JSON.parse(readAsset(pack.lanesPath));
    const { minX, minY, maxX, maxY } = geometry.bounds;
    assert.deepEqual([minX, minY, maxX, maxY], [0, 0, png.readUInt32BE(16), png.readUInt32BE(20)], key);
    assert.deepEqual(geometry.lanes.map(({ lane }) => lane), lanes, key);
    for (const { lane, points } of geometry.lanes) {
      assert.ok(points.length >= 8, `${key} lane ${lane}`);
    }

    for (const [width, height] of [[740, 560], [888, 678], [1440, 760]]) {
      const { transform, renderFrame } = computeTrackCameraFit(geometry, { width, height });
      assert.ok(Math.abs(renderFrame.x) < 1e-8 && Math.abs(renderFrame.y) < 1e-8, key);
      assert.ok(Math.abs(renderFrame.width - width) < 1e-8, key);
      assert.ok(Math.abs(renderFrame.height - height) < 1e-8, key);
      const points = geometry.lanes.flatMap((lane) => lane.points).concat(
        geometry.startLine.a, geometry.startLine.b, geometry.finishLine.a, geometry.finishLine.b,
      );
      for (const { x, y } of points) {
        const px = transform.offsetX + x * transform.scaleX;
        const py = transform.offsetY + y * transform.scaleY;
        assert.ok(px >= -1e-8 && px <= width + 1e-8 && py >= -1e-8 && py <= height + 1e-8, key);
      }
    }
  }
});

for (const [payload, duration] of [[short, 20_000], [medium, 30_000], [long, 50_000]]) {
  test(`${duration / 1000}s timeline preserves eight lanes and saved finish times`, () => {
    const timeline = buildMotionTimeline(payload);
    assert.equal(timeline.durationMs, duration);
    assert.deepEqual(timeline, buildMotionTimeline(payload));
    assert.deepEqual(timeline.snails.map(({ lane }) => lane).sort((a, b) => a - b), lanes);

    for (const { snailId, lane, finishTimeMs, keyframes } of timeline.snails) {
      const scheduled = payload.finishPlan.find((entry) => entry.snailId === snailId);
      assert.equal(lane, scheduled.lane);
      assert.equal(finishTimeMs, scheduled.finishTimeMs);
      const placement = payload.outcome.placements.find((entry) => entry.snailId === snailId);
      assert.equal(finishTimeMs, placement.finishAtMs);
      assert.equal(getProgressAt(keyframes, 0), 0);
      // Interpolation can land just after a saved finish between keyframes.
      assert.ok(getProgressAt(keyframes, finishTimeMs - timeline.keyframeStepMs) < 1);
      assert.equal(getProgressAt(keyframes, finishTimeMs + timeline.keyframeStepMs), 1);
      let previous = 0;
      for (const { progress } of keyframes) {
        assert.ok(progress >= previous && progress <= 1, `${snailId}: ${previous} → ${progress}`);
        previous = progress;
      }
    }
  });
}
