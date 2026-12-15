const getBaseCourseKey = (course) =>
  String(
    course?.baseCourseKey ??
      course?.baseCourse?.key ??
      course?.courseKey ??
      course?.key ??
      course?.name ??
      ""
  ).trim();

const countBaseCourses = (races = []) => {
  const counts = new Map();
  races.forEach((race) => {
    const key = getBaseCourseKey(race?.course ?? race);
    if (!key) return;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return counts;
};

const drawWeighted = (candidates, getWeight, rng = Math.random) => {
  const weighted = candidates.map((candidate) => ({
    candidate,
    weight: Math.max(0, Number(getWeight(candidate)) || 0),
  }));
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (total <= 0) return candidates[0] ?? null;

  let draw = rng() * total;
  for (const item of weighted) {
    draw -= item.weight;
    if (draw <= 0) return item.candidate;
  }
  return weighted[weighted.length - 1]?.candidate ?? null;
};

const pickCourse = (
  courses,
  {
    plannedRaces = [],
    requiredDistinctBaseCourses,
    maxPerBaseCourse,
    avoidImmediateCourseRepeat = true,
    rng = Math.random,
  }
) => {
  const baseCourseCounts = countBaseCourses(plannedRaces);
  const allBaseCourseKeys = new Set(courses.map((course) => getBaseCourseKey(course)));
  const distinctUsed = new Set(baseCourseCounts.keys());

  const underCap = courses.filter((course) => {
    const key = getBaseCourseKey(course);
    if (!key) return false;
    return (baseCourseCounts.get(key) ?? 0) < maxPerBaseCourse;
  });
  if (!underCap.length) return null;

  const distinctStillNeeded = Math.max(
    0,
    requiredDistinctBaseCourses - Math.min(distinctUsed.size, allBaseCourseKeys.size)
  );
  const unseenPreferred =
    distinctStillNeeded > 0
      ? underCap.filter((course) => !distinctUsed.has(getBaseCourseKey(course)))
      : [];

  let candidates = unseenPreferred.length ? unseenPreferred : underCap;

  if (avoidImmediateCourseRepeat && plannedRaces.length > 0 && candidates.length > 1) {
    const lastCourseKey = getBaseCourseKey(plannedRaces[plannedRaces.length - 1]?.course);
    const nonRepeat = candidates.filter((course) => getBaseCourseKey(course) !== lastCourseKey);
    if (nonRepeat.length) candidates = nonRepeat;
  }

  return drawWeighted(
    [...candidates].sort((a, b) => getBaseCourseKey(a).localeCompare(getBaseCourseKey(b))),
    (course) => {
      const key = getBaseCourseKey(course);
      const currentCount = baseCourseCounts.get(key) ?? 0;
      return 1 / (1 + currentCount);
    },
    rng
  );
};

module.exports = {
  pickCourse,
  getBaseCourseKey,
  countBaseCourses,
};
