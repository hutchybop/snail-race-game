const test = require("node:test");
const assert = require("node:assert/strict");

const { STABLE_AUCTION_CONFIG } = require("../../../config/stable-auction");
const { scheduleStableAuctions } = require("../../../src/race-planner/planner/schedule-stable-auctions");
const { makeSeededRng } = require("../helpers/catalog-fixture");

const buildRaces = () =>
  Array.from({ length: 10 }, (_, index) => ({
    raceNumber: index + 1,
    stableAuction: { appears: false, enhancement: 3, applied: false },
  }));

const auctionRaceNumbers = (races) =>
  races.filter((race) => race.stableAuction.appears).map((race) => race.raceNumber);

test("schedules exactly the configured number of auctions without changing the race order or inputs", () => {
  const races = buildRaces();

  for (const count of Object.values(STABLE_AUCTION_CONFIG.counts)) {
    const scheduled = scheduleStableAuctions(races, count, makeSeededRng(42));
    assert.equal(auctionRaceNumbers(scheduled).length, count);
    assert.deepEqual(scheduled.map((race) => race.raceNumber), races.map((race) => race.raceNumber));
    assert.ok(scheduled.every((race) => race.stableAuction.enhancement === 3));
  }

  assert.deepEqual(races, buildRaces());
});

test("auction positions vary by seed, and consecutive races are allowed", () => {
  const races = buildRaces();
  const positions = (seed) => auctionRaceNumbers(scheduleStableAuctions(races, 4, makeSeededRng(seed)));

  assert.deepEqual(positions(42), positions(42));
  assert.notDeepEqual(positions(42), positions(99));
  assert.deepEqual(auctionRaceNumbers(scheduleStableAuctions(races, 2, () => 0)), [1, 2]);
});

test("handles zero or all races and rejects a count larger than the slate", () => {
  const races = buildRaces();
  assert.deepEqual(auctionRaceNumbers(scheduleStableAuctions(races, 0)), []);
  assert.equal(auctionRaceNumbers(scheduleStableAuctions(races, races.length)).length, races.length);
  assert.throws(() => scheduleStableAuctions(races, races.length + 1), RangeError);
});
