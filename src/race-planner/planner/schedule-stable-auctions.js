const scheduleStableAuctions = (races, auctionCount, rng = Math.random) => {
  if (!Number.isInteger(auctionCount) || auctionCount < 0 || auctionCount > races.length) {
    throw new RangeError("Stable auction count must be an integer between zero and the number of races.");
  }

  // Partially shuffle the race slots to sample without replacement.
  const slots = races.map((_, index) => index);
  for (let index = 0; index < auctionCount; index += 1) {
    const pick = index + Math.floor(rng() * (slots.length - index));
    [slots[index], slots[pick]] = [slots[pick], slots[index]];
  }
  const selectedSlots = new Set(slots.slice(0, auctionCount));

  return races.map((race, index) => ({
    ...race,
    stableAuction: {
      ...race.stableAuction,
      appears: selectedSlots.has(index),
    },
  }));
};

module.exports = { scheduleStableAuctions };
