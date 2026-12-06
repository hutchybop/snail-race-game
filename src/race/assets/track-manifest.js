function createTrackPack({ variantKey, name, imageFileName, trackImagePath = null, fxImagePath = null }) {
  const [courseSlug, conditionSlug] = String(variantKey || "").split("__");
  if (!courseSlug || !conditionSlug) {
    throw new Error(`Invalid track variant key "${variantKey}" in TRACK_MANIFEST.`);
  }

  const basePath = `/assets/race/tracks/${courseSlug}/${conditionSlug}`;
  return {
    name,
    lanesPath: `${basePath}/lanes.json`,
    backgroundImagePath: `${basePath}/${imageFileName}`,
    trackImagePath,
    fxImagePath,
  };
}

export const TRACK_MANIFEST = {
  "sunbaked-patio-sprint__dry-flat": createTrackPack({
    variantKey: "sunbaked-patio-sprint__dry-flat",
    name: "Sunbaked Patio Sprint / Dry + Flat (Golden Pilot)",
    imageFileName: "sunbaked-patio-sprint__dry-flat.png",
  }),
  "sunbaked-patio-sprint__rain-puddles": createTrackPack({
    variantKey: "sunbaked-patio-sprint__rain-puddles",
    name: "Sunbaked Patio Sprint / Rain + Puddles",
    imageFileName: "sunbaked-patio-sprint__rain-puddles.png",
  }),
  "sunbaked-patio-sprint__windy-uneven": createTrackPack({
    variantKey: "sunbaked-patio-sprint__windy-uneven",
    name: "Sunbaked Patio Sprint / Windy + Uneven",
    imageFileName: "sunbaked-patio-sprint__windy-uneven.png",
  }),
  "sunbaked-patio-sprint__dry-loose": createTrackPack({
    variantKey: "sunbaked-patio-sprint__dry-loose",
    name: "Sunbaked Patio Sprint / Dry + Loose",
    imageFileName: "sunbaked-patio-sprint__dry-loose.png",
  }),
  "sunbaked-patio-sprint__windy-puddles": createTrackPack({
    variantKey: "sunbaked-patio-sprint__windy-puddles",
    name: "Sunbaked Patio Sprint / Windy + Puddles",
    imageFileName: "sunbaked-patio-sprint__windy-puddles.png",
  }),
  "sunbaked-patio-sprint__rain-uneven": createTrackPack({
    variantKey: "sunbaked-patio-sprint__rain-uneven",
    name: "Sunbaked Patio Sprint / Rain + Uneven",
    imageFileName: "sunbaked-patio-sprint__rain-uneven.png",
  }),
};

export function getTrackPackByVariantKey(variantKey) {
  if (typeof variantKey !== "string" || !variantKey) return null;
  return TRACK_MANIFEST[variantKey] || null;
}
