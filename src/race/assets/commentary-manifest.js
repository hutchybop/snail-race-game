const pad2 = (value) => String(value).padStart(2, "0");

function makeClip(category, index, triggerType) {
  const number = pad2(index);
  return {
    id: `commentary-${category}-${number}`,
    key: `commentary-${category}-${number}`,
    category,
    triggerType,
    path: `/assets/race/commentary/${category}/${number}.mp3`,
  };
}

function makeClips(category, indexes, triggerType) {
  return indexes.map((index) => makeClip(category, index, triggerType));
}

// Pass A = generic-safe pools only (no overtake/event-specific lines yet).
export const COMMENTARY_PASS_A = {
  raceStart: makeClips(
    "race-start",
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    "start"
  ),
  earlyRace: makeClips("early-race", [1, 2, 3, 4, 5, 7, 9, 11, 13, 14, 15], "phase"),
  midRace: makeClips("mid-race", [1, 6, 7, 8, 9, 10, 14, 20, 22, 23, 25, 30], "phase"),
  finalStretch: makeClips("final-stretch", [1, 2, 4, 5, 8, 9, 10, 13, 14], "phase"),
  raceWinner: makeClips(
    "race-winner",
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    "winner"
  ),
  funny: makeClips(
    "funny",
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    "filler"
  ),
};

export function getPassACommentaryClips() {
  return Object.values(COMMENTARY_PASS_A).flat();
}
