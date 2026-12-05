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

export const PILOT_FALLBACK_VARIANT_KEY = "sunbaked-patio-sprint__dry-flat";

export function getTrackPackByVariantKey(variantKey) {
  return TRACK_MANIFEST[variantKey] || null;
}
