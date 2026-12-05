export const TRACK_MANIFEST = {
  "sunbaked-patio-sprint__dry-flat": {
    name: "Sunbaked Patio Sprint / Dry + Flat (Golden Pilot)",
    lanesPath: "/assets/race/tracks/sunbaked-patio-sprint__dry-flat/lanes.json",
    backgroundImagePath:
      "/assets/race/tracks/sunbaked-patio-sprint__dry-flat/sunbaked-patio-sprint_dry_flat.png",
    trackImagePath: null,
    fxImagePath: null,
  },
};

export function getTrackPackByVariantKey(variantKey) {
  if (typeof variantKey !== "string" || !variantKey) return null;
  return TRACK_MANIFEST[variantKey] || null;
}
