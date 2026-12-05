const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function getCourseSlug(course) {
  return slugify(course?.name);
}

export function getConditionSlug(conditions) {
  const weatherLabel =
    conditions?.labels?.weather || (Number.isFinite(conditions?.raw?.weather) ? `weather-${conditions.raw.weather}` : "weather");
  const obstacleLabel =
    conditions?.labels?.obstacle ||
    (Number.isFinite(conditions?.raw?.obstacle) ? `obstacle-${conditions.raw.obstacle}` : "obstacle");

  return `${slugify(weatherLabel)}-${slugify(obstacleLabel)}`;
}

export function getTrackVariantKey(payload) {
  const courseSlug = getCourseSlug(payload?.course);
  const conditionSlug = getConditionSlug(payload?.conditions);
  return `${courseSlug}__${conditionSlug}`;
}
